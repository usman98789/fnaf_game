import { test, expect, type Page } from '@playwright/test';

// Deep soak (plan §13): drives real night scripts via the debug API.

test.describe.configure({ mode: 'serial' });
test.setTimeout(180_000);

interface Dbg {
  state: () => { app: string; night: number; phase: number; nikki: string; J: number; seqBusy: boolean };
  startNight: (n: number, p?: number) => void;
  advancePhase: () => void;
  setMeters: (D: number, J: number) => void;
  teleport: (x: number, z: number) => void;
}

async function boot(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto('/?debug=1');
  await page.click('#warnok');
  await page.click('#mi-new');
  await page.waitForTimeout(800);
  return errors;
}

const d = (page: Page, fn: string, ...args: unknown[]): Promise<unknown> =>
  page.evaluate(
    ([f, a]) => {
      const dbg = (window as never as { __debug: Record<string, (...x: unknown[]) => unknown> }).__debug;
      return dbg[f as string](...(a as unknown[]));
    },
    [fn, args] as const
  );

const setFlag = (page: Page, flag: string): Promise<unknown> =>
  page.evaluate((f) => {
    (window as never as { __debug: { g: { flags: Map<string, unknown> } } }).__debug.g.flags.set(f, true);
  }, flag);

async function waitState(page: Page, pred: string, timeoutMs: number): Promise<void> {
  await page.waitForFunction(
    (p) => {
      const s = (window as never as { __debug: Dbg }).__debug.state();
      // eslint-disable-next-line no-new-func
      return new Function('s', `return ${p}`)(s) as boolean;
    },
    pred,
    { timeout: timeoutMs }
  );
}

test('prologue plays start to finish on real flags', async ({ page }) => {
  const errors = await boot(page);
  await page.waitForTimeout(7000); // fade + card + intro subs
  await d(page, 'teleport', 4, 8); // "go inside"
  await page.waitForTimeout(2500);
  for (const f of ['foundSandy', 'buried', 'read_group_n0', 'boxOpen', 'snapped']) {
    await setFlag(page, f);
    await page.waitForTimeout(4500);
  }
  // wish beats: subs + snap + jingle + knock -> night 1
  await waitState(page, 's.night === 1', 45_000);
  expect(errors).toEqual([]);
});

test('every night phase enters and runs without errors', async ({ page }) => {
  const errors = await boot(page);
  const phaseCounts: Record<number, number> = { 1: 2, 2: 2, 3: 4, 4: 3, 5: 3 };
  for (const n of [1, 2, 3, 4] as const) {
    await d(page, 'startNight', n);
    await page.waitForTimeout(4000);
    for (let p = 1; p < phaseCounts[n]; p++) {
      await d(page, 'advancePhase');
      await page.waitForTimeout(4000);
    }
  }
  // N5 first two phases only (the third rolls credits — covered below)
  await d(page, 'startNight', 5);
  await page.waitForTimeout(4000);
  await d(page, 'advancePhase');
  await page.waitForTimeout(4000);
  const errs = errors.filter((e) => !e.includes('AudioContext'));
  expect(errs).toEqual([]);
});

test('J=100 triggers telegraph, catch, smother, and a fair retry', async ({ page }) => {
  const errors = await boot(page);
  await d(page, 'startNight', 2); // director-active evening
  await page.waitForTimeout(9000); // card + unlock
  await d(page, 'setMeters', 30, 100);
  // telegraph 1.8s -> catch -> she reaches the idle player -> smother -> failcard
  await waitState(page, "s.nikki === 'catch' || s.nikki === 'scripted'", 20_000);
  await expect(page.locator('#failcard')).toBeVisible({ timeout: 30_000 });
  // retry: fair meters, same phase, still playing
  await waitState(page, "s.app === 'playing' && s.J <= 60 && s.nikki !== 'catch'", 30_000);
  const errs = errors.filter((e) => !e.includes('AudioContext'));
  expect(errs).toEqual([]);
});

test('the skip-distressing ending reaches credits', async ({ page }) => {
  const errors = await boot(page);
  await page.evaluate(() => {
    (window as never as { __debug: { g: { settings: { skipDistressing: boolean } } } }).__debug.g.settings.skipDistressing = true;
  });
  await d(page, 'startNight', 5, 2); // bathroom phase directly
  await waitState(page, "s.app === 'credits'", 120_000);
  await expect(page.locator('#credits')).toBeVisible();
  const errs = errors.filter((e) => !e.includes('AudioContext'));
  expect(errs).toEqual([]);
});
