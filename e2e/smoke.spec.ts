import { test, expect, type Page } from '@playwright/test';

// Smoke test (plan §13): runs against `vite preview` of the real build with ?debug=1.

async function boot(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto('/?debug=1');
  await expect(page.locator('#warning')).toBeVisible();
  await page.click('#warnok');
  await expect(page.locator('#menu')).toBeVisible();
  return errors;
}

test('boots to menu with no console errors', async ({ page }) => {
  const errors = await boot(page);
  expect(errors).toEqual([]);
  await expect(page.locator('h1')).toHaveText('STAY');
});

test('new game starts the prologue and the debug API works', async ({ page }) => {
  const errors = await boot(page);
  await page.click('#mi-new');
  await page.waitForTimeout(1500);
  const state = await page.evaluate(() => (window as never as { __debug: { state: () => unknown } }).__debug.state());
  expect((state as { app: string }).app).toBe('playing');
  expect((state as { night: number }).night).toBe(0);
  expect(errors).toEqual([]);
});

test('night select via debug API reaches every night without errors', async ({ page }) => {
  const errors = await boot(page);
  for (const n of [1, 2, 3, 4, 5]) {
    await page.evaluate((num) => {
      const d = (window as never as { __debug: { startNight: (n: number) => void } }).__debug;
      d.startNight(num);
    }, n);
    await page.waitForTimeout(2500);
    const state = await page.evaluate(() => (window as never as { __debug: { state: () => { night: number } } }).__debug.state());
    expect(state.night).toBe(n);
  }
  expect(errors).toEqual([]);
});

test('pause via Escape shows pause menu and resumes', async ({ page }) => {
  const errors = await boot(page);
  await page.click('#mi-new');
  await page.waitForTimeout(1200);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  await expect(page.locator('#pause')).toBeVisible();
  await page.click('#p-resume');
  await page.waitForTimeout(400);
  await expect(page.locator('#pause')).not.toBeVisible();
  expect(errors).toEqual([]);
});

test('settings screen toggles persist', async ({ page }) => {
  await boot(page);
  await page.click('#mi-settings');
  await expect(page.locator('#settings')).toBeVisible();
  const first = page.locator('.settingrow .val').first();
  const before = await first.textContent();
  await first.click();
  const after = await first.textContent();
  expect(after).not.toBe(before);
});
