import { flag, setFlag, type G } from '../core/types';

// Ambient dread scheduler (plan §4.6): budget-based, no repeats within a night,
// min gap, seeded RNG. Also owns attention-call timing and the SHADOW
// guarantee-break budget.

export interface DirectorConfig {
  eventGap: number; // seconds between ambient events
  callCount: number; // attention calls per evening
  callWindow: number; // seconds to answer
  shadowBudget: number; // SHADOW appearances this phase
  guaranteeBreaks: number; // stare-inversion budget (N3+)
}

type AmbientEvent = { id: string; weight: number; minJ: number; fire: (g: G) => void };

export class Director {
  active = false;
  cfg: DirectorConfig = { eventGap: 90, callCount: 2, callWindow: 25, shadowBudget: 2, guaranteeBreaks: 0 };
  private firedThisNight = new Set<string>();
  private nextEventIn = 30;
  private nextCallIn = 45;
  private callsLeft = 0;
  private shadowLeft = 0;
  guaranteeBreaksLeft = 0;
  private mealOffered = false;

  private events: AmbientEvent[] = [
    {
      id: 'light_off',
      weight: 2,
      minJ: 0,
      fire: (g) => {
        const lit = [...g.world.roomLights.entries()].filter(
          ([id, r]) => r.on && id !== g.world.roomAt(g.player.pos.x, g.player.pos.z)?.id
        );
        if (lit.length) {
          const [id] = lit[Math.floor(g.rng() * lit.length)];
          g.world.setRoomLight(id, false);
          g.audio.drawer();
        }
      },
    },
    {
      id: 'door_drift',
      weight: 2,
      minJ: 0,
      fire: (g) => {
        const closed = [...g.world.doors.values()].filter((d) => !d.open && !d.locked && !d.taped && d.id !== 'door_front');
        if (closed.length) {
          const d = closed[Math.floor(g.rng() * closed.length)];
          g.world.openDoorSilent(d.id, true);
          g.audio.doorCreak();
        }
      },
    },
    {
      id: 'tv_static',
      weight: 1.5,
      minJ: 20,
      fire: (g) => {
        g.audio.tvStatic(1.4);
      },
    },
    {
      id: 'photo_down',
      weight: 1,
      minJ: 20,
      fire: (g) => {
        const idx = Math.floor(g.rng() * 4);
        g.world.photoFaceDown(idx);
        g.save.persistentProps[`photo_down_${idx}`] = '1';
      },
    },
    {
      id: 'cat_bowl',
      weight: 1,
      minJ: 0,
      fire: (g) => {
        g.audio.drawer();
        g.ui.subtitle('', '(something scrapes across the kitchen floor)');
      },
    },
    {
      id: 'whisper',
      weight: 1.5,
      minJ: 30,
      fire: (g) => {
        g.audio.whisper(2, 1200);
        g.ui.subtitle('nikki', 'bear…');
      },
    },
    {
      id: 'breaker',
      weight: 1,
      minJ: 40,
      fire: (g) => {
        if (g.save.night < 4 || flag(g, 'breakerOff')) return;
        g.audio.breaker();
        g.world.allLights(false);
        setFlag(g, 'breakerOff');
        g.ui.subtitle('', '(the breaker trips — the house goes dark)');
        g.world.enable('breaker_prop', true);
      },
    },
    {
      id: 'meal',
      weight: 1.5,
      minJ: 0,
      fire: (g) => {
        if (this.mealOffered || g.save.night < 2 || g.nikki.state === 'scripted') return;
        this.mealOffered = true;
        g.nikki.offerMeal(g);
      },
    },
  ];

  start(cfg: Partial<DirectorConfig>): void {
    this.cfg = { ...this.cfg, ...cfg };
    this.active = true;
    this.callsLeft = this.cfg.callCount;
    this.shadowLeft = this.cfg.shadowBudget;
    this.guaranteeBreaksLeft = this.cfg.guaranteeBreaks;
    this.nextEventIn = this.cfg.eventGap * 0.5;
    this.nextCallIn = 30 + this.cfg.callWindow;
    this.mealOffered = false;
  }

  stop(): void {
    this.active = false;
  }

  newNight(): void {
    this.firedThisNight.clear();
    this.mealOffered = false;
  }

  update(g: G, dt: number): void {
    if (!this.active || g.seq.busy || g.nikki.state === 'scripted' || g.nikki.state === 'catch') return;

    this.nextEventIn -= dt;
    if (this.nextEventIn <= 0) {
      this.nextEventIn = this.cfg.eventGap * (0.8 + g.rng() * 0.5);
      const J = g.save.J;
      const pool = this.events.filter((e) => !this.firedThisNight.has(e.id) && J >= e.minJ);
      if (pool.length) {
        const total = pool.reduce((s, e) => s + e.weight, 0);
        let r = g.rng() * total;
        for (const e of pool) {
          r -= e.weight;
          if (r <= 0) {
            this.firedThisNight.add(e.id);
            e.fire(g);
            break;
          }
        }
      }
    }

    // attention calls — biased toward loaded moments (secretActive)
    this.nextCallIn -= dt * (flag(g, 'secretActive') ? 2.2 : 1);
    if (this.nextCallIn <= 0 && this.callsLeft > 0 && g.nikki.canCall()) {
      this.callsLeft--;
      this.nextCallIn = 55 + g.rng() * 40;
      g.nikki.startCall(g, this.cfg.callWindow);
    }

    // shadow appearances
    if (this.shadowLeft > 0 && g.nikki.canShadow() && g.rng() < dt * 0.02) {
      this.shadowLeft--;
      g.nikki.goShadow(g);
    }
  }
}
