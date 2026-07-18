import { setFlag, type G } from '../core/types';
import { THREADS, type ThreadMsg } from '../data/dialogue';

// Cell-phone / journal / note overlay (plan §4.8). Retains pointer lock; world
// keeps running behind it — reading a betrayal thread flags 'secretActive'.
export class PhoneSystem {
  open: 'phone' | 'journal' | 'note' | null = null;
  private threadId: string | null = null;
  private battery = -1; // seconds; -1 = no timer
  private panel = document.getElementById('overlaypanel')!;
  private body = document.getElementById('overlaybody')!;
  private title = document.getElementById('overlaytitle')!;
  private batteryEl = document.getElementById('battery')!;

  openThread(g: G, threadId: string, batterySeconds = -1): void {
    const thread = THREADS[threadId];
    if (!thread) return;
    this.open = 'phone';
    this.threadId = threadId;
    this.battery = batterySeconds;
    this.title.textContent = `PHONE — ${thread.name}`;
    this.body.innerHTML = '';
    for (const m of thread.msgs) this.addMsg(m);
    this.panel.classList.add('on');
    this.batteryEl.style.display = batterySeconds > 0 ? 'block' : 'none';
    if (thread.betrayal) setFlag(g, 'secretActive');
    setFlag(g, `read_${threadId}`);
    this.body.scrollTop = this.body.scrollHeight;
  }

  openNote(g: G, title: string, text: string, flagId?: string): void {
    this.open = 'note';
    this.title.textContent = title;
    this.body.innerHTML = '';
    const d = document.createElement('div');
    d.style.color = '#d8ccae';
    d.style.fontStyle = 'italic';
    d.textContent = text;
    this.body.appendChild(d);
    this.panel.classList.add('on');
    this.batteryEl.style.display = 'none';
    if (flagId) setFlag(g, flagId);
  }

  openJournal(g: G): void {
    this.open = 'journal';
    this.title.textContent = 'JOURNAL';
    this.body.innerHTML = '';
    const obj = document.createElement('div');
    obj.innerHTML = `<span style="color:#8d8266;letter-spacing:2px">OBJECTIVE</span><br/>${g.ui.currentObjective || '—'}`;
    this.body.appendChild(obj);
    const pol = document.createElement('div');
    pol.className = 'meta';
    pol.textContent = `POLAROIDS FOUND: ${g.save.polaroids.length} / 11`;
    this.body.appendChild(pol);
    this.panel.classList.add('on');
    this.batteryEl.style.display = 'none';
  }

  private addMsg(m: ThreadMsg): void {
    const d = document.createElement('div');
    d.className = `msg ${m.me ? 'me' : 'them'}`;
    d.textContent = m.text;
    this.body.appendChild(d);
  }

  close(g: G): void {
    if (!this.open) return;
    this.open = null;
    this.threadId = null;
    this.battery = -1;
    this.panel.classList.remove('on');
    g.flags.delete('secretActive');
  }

  update(g: G, dt: number): void {
    if (!this.open) return;
    // key-scroll (pointer lock retained)
    if (g.input.down('KeyW')) this.body.scrollTop -= 260 * dt;
    if (g.input.down('KeyS')) this.body.scrollTop += 260 * dt;
    if (g.input.hit('Tab') || g.input.hit('KeyE')) this.close(g);
    if (this.battery > 0) {
      this.battery -= dt;
      this.batteryEl.textContent = `BATTERY CRITICAL — ${Math.ceil(this.battery)}s`;
      if (this.battery <= 0) {
        const tid = this.threadId;
        this.close(g);
        g.ui.subtitle('', '(the phone dies in your hand)');
        if (tid) setFlag(g, `dead_${tid}`);
      }
    }
  }
}
