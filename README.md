# STAY

**An unofficial fan game inspired by *Obsession* (2025), written & directed by Curry Barker.**
Not affiliated with or endorsed by the filmmakers, Focus Features, or NBCUniversal. Non-commercial,
takedown-compliant. **Support the film.**

A first-person domestic horror game where the monster loves you. You are Bear. You wished her
into this. Survive a prologue and five nights in your grandmother's house by managing Nikki's
devotion, hiding your betrayals, exploiting her compulsive literal obedience — and finally doing
the one thing that ends a wish.

Built from the design document in [`PLAN.md`](./PLAN.md): browser-native (Three.js + TypeScript +
Vite), with **100% procedural assets** — every texture, model, and sound is generated in code at
runtime. No downloads, no external assets, no network calls.

## Content warning

Intense horror themes; stalking and coercive control; animal death (depicted, non-graphic);
blood; self-harm (aftermath only); **a sequence depicting suicide by overdose, partially
player-controlled** — a skip option is offered in chapter 5 and in settings; loss of player
control. If you or someone you know is struggling: call or text **988** (US) or your local
crisis line.

## Play

```bash
npm install
npm run dev        # development server
# or
npm run build && npm run preview   # production build at http://localhost:4173
```

## Controls

| Input | Action |
|---|---|
| Mouse | Look |
| W A S D | Move (Shift = hurry — loud; C = crouch — quiet) |
| E | Interact / hold-interact / come out of hiding |
| Q | **"STAY."** (unlocked on Night 3 — she has to do what you say) |
| Tab | Journal / close phone |
| Esc | Pause |

There are no visible meters. She is the meter — her voice, her face, how often she calls for
you. Answer when she calls. Eat what she makes. Don't let her see what you're really doing.

## Development

```bash
npm run test     # vitest unit tests (meters math, A*, save round-trip, geometry)
npm run smoke    # Playwright e2e vs the built bundle (boot, nights, smother/retry, ending)
npm run lint     # typecheck (strict)
```

Debug API: append `?debug=1` and use `window.__debug` (startNight, advancePhase, setMeters,
teleport, state).

## Credits

- Fan game design & code: built by an AI coding agent from `PLAN.md`
- Inspired by *Obsession* (2025) — written, directed & edited by **Curry Barker**
- Please watch and support the original film.
