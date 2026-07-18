import type { G } from '../core/types';
import type { Step } from './sequencer';
import { writeSave } from '../core/save';

// Night flow (plan §4.9): data-driven ordered phase lists, checkpoint at each
// phase start, retry restores the phase entry state via its enter() function.

export interface Phase {
  id: string;
  enter: (g: G) => void; // idempotent world/nikki setup for this phase (retry-safe)
  steps: (g: G) => Step[];
}

export interface NightDef {
  num: number;
  title: string;
  cardNote?: string;
  phases: Phase[];
}

export class NightManager {
  nights: NightDef[] = [];
  current: NightDef | null = null;
  phaseIdx = 0;

  constructor(private getG: () => G) {}

  startNight(num: number, phaseIdx = 0): void {
    const g = this.getG();
    const night = this.nights.find((n) => n.num === num);
    if (!night) {
      // finished all nights — safety net (N5 script normally rolls credits itself)
      g.ui.showCredits(g);
      return;
    }
    this.current = night;
    this.phaseIdx = Math.min(phaseIdx, night.phases.length - 1);
    g.save.night = num;
    g.save.phase = this.phaseIdx;
    g.director.newNight();
    g.flags.delete('breakerOff');
    this.runPhase();
  }

  private runPhase(): void {
    const g = this.getG();
    const night = this.current;
    if (!night) return;
    if (this.phaseIdx >= night.phases.length) {
      this.startNight(night.num + 1, 0);
      return;
    }
    const phase = night.phases[this.phaseIdx];
    g.save.phase = this.phaseIdx;
    this.saveCheckpoint();
    g.director.stop();
    g.seq.abort();
    g.ui.closeupHide();
    phase.enter(g);
    g.seq.run(phase.steps(g), () => {
      this.phaseIdx++;
      this.runPhase();
    });
  }

  saveCheckpoint(): void {
    const g = this.getG();
    writeSave(g.save);
  }

  retryFromCheckpoint(): void {
    const g = this.getG();
    // meter clamp on retry (plan 4.9)
    g.save.J = Math.min(g.save.J, 60);
    g.save.D = Math.max(g.save.D, 50);
    this.startNight(g.save.night, g.save.phase);
  }

  advancePhase(): void {
    // debug helper — jump to next phase
    const g = this.getG();
    g.seq.abort();
    this.phaseIdx++;
    this.runPhase();
  }
}
