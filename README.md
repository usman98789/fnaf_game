# Five Nights at Freddy's — Fan Tribute

A faithful browser remake of the original **Five Nights at Freddy's**, built from
scratch in vanilla HTML5 canvas + WebAudio. **Zero dependencies, zero asset
files** — every sprite is drawn procedurally in code and every sound (the fan
hum, the door slams, Freddy's laugh, the power-out music box, the jumpscare
screech) is synthesized at runtime.

![Office](screenshots/office.jpg)

## Play

Open `index.html` in any modern browser — that's it. Or serve it locally:

```bash
python3 -m http.server 8000
# → http://localhost:8000
```

Best played fullscreen, in the dark, with sound on.

## How it works

You are the night guard at Freddy Fazbear's Pizza, midnight to 6 AM.
Four animatronics roam the building. You have two doors, two lights,
eleven security cameras… and a limited supply of power.

| Control | Action |
| --- | --- |
| Mouse to screen edges / `←` `→` / drag | Look around the office |
| Bottom bar hover/click / `Space` | Raise & lower the camera monitor |
| `Q` / `E` | Toggle left / right door |
| `A` / `D` | Toggle left / right light |
| `M` / `P` | Mute / pause |

![Cameras](screenshots/cameras.jpg)

### Survival notes

- **Bonnie** hunts down the west side and shows up at your **left** door;
  **Chica** works the east side and the **right** door. Check the door lights.
- **Foxy** hides behind the curtain in Pirate Cove (CAM 1C). Ignore him too
  long and he'll sprint down the west hall — slam the left door, fast.
- **Freddy** only advances while you're buried in the cameras, and watching
  his camera stalls him. Never let him sit at the East Hall corner.
- Doors, lights and the monitor all drain **power**. At 0% the building goes
  dark, the doors spring open, and you get a short serenade before the end.
- If someone gets inside, the buttons stop working. Don't let them inside.

![Pirate Cove](screenshots/pirate-cove.jpg)

## Features

- All four classic animatronics with their original movement mechanics:
  timed "movement opportunities", per-character AI levels (0–20), the real
  night-by-night difficulty table, and the 2 AM / 3 AM / 4 AM AI bumps.
- 11-camera CCTV system with map, static bursts, camera pan and a
  disabled-video kitchen (audio only).
- Power management, escalating Foxy door-bangs, the full power-outage
  sequence (music box → darkness → …), and survivable blackouts.
- Nights 1–5, an unlockable Night 6, and a fully configurable Custom Night.
- Night 1 phone call, 6 AM chimes, paychecks, progress saved in
  `localStorage`.
- Procedural CRT post-processing: film grain, scanlines, rolling bands,
  vignette.

![Menu](screenshots/menu.jpg)

## Development

- `index.html` / `style.css` — page shell
- `audio.js` — WebAudio synth engine (all sound effects & music)
- `art.js` — procedural vector art: characters, rooms, the office
- `game.js` — game state, animatronic AI, rendering, input

Open the game with `#debug` in the URL (e.g. `index.html#debug`) to expose
`window.FNAF` with handy hooks: `warp(n)` time-scale, `hour(h)`, `power(p)`,
`place(who, room)`, `foxyStage(n)`, `startNight(n)`, `unlockAll()`.

## Credits & disclaimer

A non-commercial fan tribute to Scott Cawthon's *Five Nights at Freddy's*.
The FNAF characters and setting belong to Scott Cawthon / Scottgames.
All code, artwork and audio in this repository are original.
