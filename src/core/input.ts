// Keyboard + pointer-lock mouse input. Pointer-lock lifecycle per plan 4.1:
// an Esc-initiated pointerlockchange opens the pause menu; overlays keep the lock.
export class Input {
  keys = new Set<string>();
  pressed = new Set<string>(); // cleared each frame
  mouseDX = 0;
  mouseDY = 0;
  locked = false;
  wantLock = false;
  onUnexpectedUnlock: (() => void) | null = null;
  private el: HTMLElement;

  constructor(el: HTMLElement) {
    this.el = el;
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      this.keys.add(e.code);
      this.pressed.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    document.addEventListener('mousemove', (e) => {
      if (!this.locked) return;
      this.mouseDX += e.movementX;
      this.mouseDY += e.movementY;
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.el;
      if (!this.locked && this.wantLock) {
        this.wantLock = false;
        this.onUnexpectedUnlock?.();
      }
    });
  }

  lock(): void {
    this.wantLock = true;
    if (document.pointerLockElement !== this.el) {
      try {
        const p = this.el.requestPointerLock?.() as unknown as Promise<void> | undefined;
        p?.catch?.(() => {
          /* headless / no-gesture environments: game remains playable without lock */
        });
      } catch {
        /* ignore */
      }
    }
  }

  unlock(): void {
    this.wantLock = false;
    if (document.pointerLockElement === this.el) document.exitPointerLock();
  }

  consumeMouse(): { dx: number; dy: number } {
    const r = { dx: this.mouseDX, dy: this.mouseDY };
    this.mouseDX = 0;
    this.mouseDY = 0;
    return r;
  }

  endFrame(): void {
    this.pressed.clear();
  }

  down(code: string): boolean {
    return this.keys.has(code);
  }
  hit(code: string): boolean {
    return this.pressed.has(code);
  }
}
