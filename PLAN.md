# STAY — an unofficial fan game inspired by *Obsession* (2025)

## Design Document & Agent Build Plan (v1.1)

> **Agent mission.** Build a complete, single-player, first-person 3D horror game in the browser
> (Three.js + TypeScript + Vite) adapted from the film **Obsession (2025)**, written/directed by
> Curry Barker. The player is **Bear**; the horror antagonist is **Nikki**. The game is a
> contained, ~40–50 minute experience: a prologue, five "nights" in one house, and a scripted
> finale. Everything — geometry, textures, audio — is generated procedurally in code (no
> downloaded assets, no network calls at runtime). Work milestone-by-milestone (Section 11),
> committing at each milestone with the acceptance criteria met and the smoke test green.
>
> The game's title is **STAY**. It must always appear with the lockup *"an unofficial fan game
> inspired by Obsession (2025)"* — the film's title is used descriptively, never as our brand.
> This is an **unofficial, non-commercial fan work**. Do not copy dialogue, audio, or imagery
> from the film; write original material in its voice (Section 9, Section 14).
>
> v1.1 incorporates a three-lens adversarial review (buildability, horror design,
> fidelity/legal/content safety) of the v1.0 draft — 35 findings folded in.

---

## 1. Source material bible — the film (deep-research digest)

Everything in this section was researched and cross-verified from ~90 sources. The build agent
should treat it as the canon reference and must NOT need the internet.

### 1.1 Film identity

- **Obsession (2025)** — American supernatural horror, written, directed, and edited by
  **Curry Barker** (viral micro-budget horror *Milk & Serial*, sketch duo "That's a Bad Idea").
- Cast: **Michael Johnston** (Baron "Bear" Bailey), **Inde Navarrette** (Nikki Freeman),
  Cooper Tomlinson (Ian), Megan Lawless (Sarah Harper), Andy Richter (Carter Harper).
- World premiere: TIFF Midnight Madness, Sept 5, 2025; acquired by Focus Features; wide release
  May 15, 2026. 108 min, rated R (strong bloody violence, grisly images, sexual content,
  language). Micro-budget production, shot around the San Fernando Valley.
- (Reception/box-office figures from research are **unverified — for internal context only; do
  not republish any statistics in the README or credits**. The credit line needs only title,
  year, and Curry Barker.)

### 1.2 Plot spine (spoiler-complete)

1. Bear — a timid, cowardly music-store employee living alone in his dead grandmother's house
   with her leftover oxycodone and his cat **Sandy** — has a lifelong crush on his childhood
   friend and coworker Nikki. Sandy dies early, accidentally poisoned by the loose-lidded pills
   (Bear's negligence — thematic foreshadowing).
2. At a strip-mall crystal shop (buying Nikki a replacement **tiger's-eye necklace**) Bear buys
   the **One Wish Willow**, a kitschy boxed novelty toy. After Nikki point-blank asks whether he
   likes her and he panics, denies it, and calls her **"Freaky Nikki"** (a nickname she hates),
   he snaps the willow: *"I wish Nikki Freeman loved me more than anyone in the whole f---ing
   world."*
3. The wish takes effect **instantly, the same night**. Because "anyone" includes Nikki herself,
   she must love Bear more than her own life, needs, and self: an obsessive persona (fans call
   her **"Freaky Nikki"**) overwrites her while the **real Nikki remains conscious, imprisoned
   in her own body**, breaking through ~11 times across the film (screaming mid-kiss that
   something is "behind" Bear, a smuggled Polaroid scrawled **"NOT ME"**, begging Bear to kill
   her, screaming down a phone line).
4. Escalation order: same-night arrival with a fabricated "my dad is dying" story → dead-cat
   "memorial" arranged on the kitchen floor → "I was on MDMA" excuse → dating montage (days fly
   off a calendar) → Ian reveals Nikki had called Bear a "little brother" and that the dad story
   is a lie (Bear now *knows* the wish manufactured everything — and continues anyway; the film
   frames Bear as the true villain) → Nikki watching Bear sleep from the pitch-dark bedroom
   corner, face uncannily wrong → the front door duct-taped shut → told to "stay," she stands
   frozen at the door ALL DAY, smiling, soiling herself → she cooks Sandy into Bear's lunch
   sandwich (with a handwritten note; the "NOT ME" Polaroid hidden with it) → customer-service
   call (see 1.3) → Bear buys the shop's remaining willows (they will not snap for him — one
   wish per person) → a house party where she recites a grotesque incestuous Hansel-and-Gretel
   passage from "her book" and wounds her own face with a bottle, flip-flopping between laughter
   and screaming **"IT'S NOT ME!"** (the facial wounds persist for the rest of the film — a
   visible degradation meter).
5. Kills: **Sarah** — after texting Bear to meet privately in her car at night (she warns him
   about Nikki, reveals Nikki had been secretly hooking up with Ian, and starts confessing her
   own feelings), Nikki smashes through the driver's window **headfirst** and slams Sarah's face
   into a brick braced against the steering wheel **23 times**, the horn honking with impacts
   (this is graphic and on-screen in the film — the game deliberately converts it to
   heard-not-seen; see N4). She then sweetly tells the paralyzed Bear *"this is exactly what you
   wished for"* and makes him help with the body — Bear becomes an accomplice and never goes to
   the police. She implicitly steals boss Carter's **revolver** from the store safe.
   **Ian** — after Bear begs Ian to spend his one wish undoing the curse, disbelieving Ian
   sarcastically wishes for **a billion dollars** (cash rains from the ceiling — the film's
   dark-comedy centerpiece; the one fix is wasted); when Ian later comes to help, Nikki shoots
   him in the face the moment he walks in.
6. Finale: Bear finds Nikki has remade herself as Sarah — wearing Sarah's **scalped hair**,
   dress, and Sharpie-copied tattoos, beside Sarah's posed corpse (an altar-like display).
   Bear locks himself in the bathroom, can't pull the revolver's trigger, swallows a fistful of
   grandma's oxycodone, panics, tries to vomit — and hears the off-screen **SNAP + cheerful
   jingle**: Nikki has snapped her own willow (her wish's wording is never heard on screen).
   Bear calms, walks out blissful/compelled, kisses her, collapses, and dies in her arms.
7. His death ends his wish. Freed a beat before shooting herself, the **real Nikki wakes**,
   shoves his corpse away, and the film ends on her screaming amid the carnage. She survives —
   the final girl. No post-credits scene.

**Lore rule the game must never violate:** the wish makes Nikki incapable of harming Bear —
his death is the *only* thing that can end the wish, and the entire finale exists because she
cannot kill him. (See 4.10: the fail state is therefore never "Nikki kills Bear.")

### 1.3 The One Wish Willow — rules (game-critical lore)

A snappable willow twig in retro cream-and-burgundy joke-shop packaging ("Crack — you only get
ONE WISH"), maker **"TABI Cat Curiosities"** (cat logo). Rules established on screen:

1. Speak the wish aloud and snap the twig — a distinctive **snap + music-box jingle** plays.
2. The wish is granted **exactly as worded** — literal-genie logic; the horror is in the
   interpretation, not ironic add-ons.
3. **One wish per person, ever** — a willow physically refuses to snap for a repeat wisher.
4. Forbidden: time manipulation, resurrection, immortality, wishing for more wishes.
5. A wish cannot be altered or refunded and **ends only when the wisher dies**.
6. The box carries a **customer-service hotline**. The rep (voiced by Barker himself) has
   bored, minimum-wage-drone energy, already knows everything, refuses to help, and offers to
   "connect" Bear to the real Nikki — who screams from a void. Thesis line: *"Just because you
   chose this for her doesn't make it less real."*
7. Director-confirmed detail: willows Bear tries to re-snap play **darker variants of the
   jingle** (the toy warning him off); the willow Nikki snaps at the end plays the original
   cheerful jingle.

### 1.4 Characters

| Character | Role | Notes for the game |
|---|---|---|
| **Baron "Bear" Bailey** | Player character | Timid, self-pitying, cowardly; the film's actual villain — he never confesses, never calls the police, exploits the wish. The game keeps him silent (first-person) but the writing should never let him be a hero. |
| **Nikki Freeman** | The horror | Pre-wish: sarcastic-but-kind, aspiring writer, sees Bear as a little brother, hates "Freaky Nikki." Post-wish: the obsessive persona — smiles held too long, unblinking eye contact, voice snapping sweet→shrill, compulsive literal obedience, zero self-preservation. The real Nikki is trapped inside and leaks through. She is monster AND victim simultaneously — the game's scariest moments should also be its saddest. |
| **Ian** | Friend (texts/phone only) | Sardonic; secretly hooked up with Nikki pre-wish; wastes the saving wish on a billion dollars; shot in the finale. |
| **Sarah Harper** | Friend (texts/phone only) | Boss's daughter, secret crush on Bear; the car kill (heard, never seen, in-game). |
| **Carter Harper** | Boss (referenced) | Owns the music store and the revolver in the office safe. Survives. |
| **Hotline Rep** | Tutorial/lore voice | Deadpan bureaucratic dread; the game's "phone guy." |
| **Sandy** | Bear's cat (dead) | Grave in the backyard; memorial, sandwich beat, recurring cat motif. |

### 1.5 Locations (film) → what the game uses

Film: Bear's grandmother's house (main horror arena), music store, crystal shop, trivia bar,
Ian's house (party), Sarah's car at night, diner, restaurant date. Present-day anywhere-USA
suburbia; daytime scenes stay mundane-dreadful, all violence and apparitions happen at night.

**Game scope: ONE playable location — Bear's (grandmother's) house + porch/yard shells.** All
other locations are reached through phone calls, texts, audio-only cutaways, and window views
(Sarah's car parks on the street; Ian arrives by headlights). This is the single most important
scope decision — do not build a second walkable map.

### 1.6 Nikki's on-screen behavior catalog (the scare vocabulary)

Implement these as her in-game behavior set — they are what made the film work:

- **Corner-stand**: motionless in the darkest corner of the bedroom at night, watching Bear
  sleep, face subtly *wrong* (the film used highlight/shadow "uncanny valley makeup," no VFX).
- **Door-statue**: told to stay, she stands at a spot for hours, smiling, eyes tracking.
- **Head-track**: her head orients to Bear constantly, even when her body is doing other things.
- **Backwards-walk / reverse-glide**: the film shot her in reverse photography so she slinks
  unnaturally (viral "every time Nikki walks weird" meme); use reversed/retimed animation.
- **Rate-my-smile**: presents a huge forced smile and asks for feedback.
- **Literal obedience**: any imperative Bear speaks, she executes to self-destructive extremes.
- **Domestic devotion as horror**: cooking, gifts, packed lunches, shrines — love-as-service
  escalating into body horror (cat sandwich).
- **Jingle humming**: her audio telegraph; the toy's jingle recurs as her leitmotif.
- **Breakthroughs**: sudden twitching, tears over a smile, whispered "not me," reversed
  movement — the real Nikki fighting for motor control. Scary and heartbreaking at once.
- **Degradation meter**: her look worsens irreversibly across the story — pristine → unkempt →
  self-inflicted facial wounds → bloodstained. The player reads progress on her body.
- **The snap**: when jealousy peaks, sweet→shrill instantly; she rushes with wrong locomotion.

### 1.7 Tone & craft rules (from the film's makers — adopt as game direction)

- **Static, composed dread**: the film is nearly all locked-off wide shots, center composition,
  oppressive headroom, and big fields of underexposed darkness the eye must scan. Game
  translation: still camera moments, deep darkness with things *almost* visible, negative space.
- **Naturalistic warmth invaded**: rooms are lit to feel real and comfortable so the wrongness
  jars. Don't light like a haunted house; light like a home, then break it.
- **"Never point the camera at the joke"** (Barker): dark comedy lives at the edges — the
  hotline's bureaucratic deadpan, absurd texts — while dread stays center-frame.
- **Sound carries the horror**: an "uncanny valley" score — romantic material pitch-bent until
  it warps; weaponized silence before stingers (the film's signature stinger: pitch rise → dead
  silence → descending bass BOOM); the jingle as narrative device; **Nikki's voice as the main
  instrument** (sweet words, wrong delivery; off-screen shrieks; screaming down a phone line).
- **Escalation, not slow burn**: "a slow panic that swells at a constant rate." Every night
  must be measurably worse than the last. No relief valve at the end — grief, not triumph.
- Genre comparisons critics used: Fatal Attraction, Misery, The Monkey's Paw, Companion —
  possession-adjacent relationship horror, not a slasher.

### 1.8 Motifs & props to thread through the game

Cats (Sandy, decor, TABI logo, Nikki's cat-like devotion) • the tiger's-eye necklace • the
willow box + jingle variants • duct tape • Polaroids ("NOT ME") • handwritten notes • packed
lunches/food-as-love • family photos that change • the calendar shedding days • pills (grandma's
oxycodone) • the tiny silver revolver • the brick • doors/corners/shadows • skin/"wear you like
a sweater" foreshadowing (an AI-generated couple photo in the film) • the horn honking.

### 1.9 Canon ambiguities (design around, don't contradict)

- What the entity actually is (possession vs. construct) is deliberately unexplained — keep it
  unexplained in-game.
- Nikki's final wish wording is never heard — keep it unheard (snap + jingle off-screen only).
- Minor unresolved details (sandwich-note wording, willow packaging era, hit counts between
  cuts): free to stylize.

---

## 2. Game concept

### 2.1 Pitch

**STAY** — a first-person domestic horror game where the monster loves you.
You are Bear. You wished her into this. Nikki is not hunting you — she wants to be *near* you,
feed you, watch you sleep, and remove every reason you might leave. Survive five nights in your
grandmother's house by managing her devotion, hiding your betrayals, exploiting her compulsive
literal obedience ("STAY"), and finally doing the one thing that ends a wish.

### 2.2 Design pillars

1. **The monster loves you.** Threat comes from proximity, attention, and jealousy — not
   patrol-and-chase. Most of the game she must NOT be trying to catch you — and she can never
   kill you (the lore forbids it; see 4.10).
2. **Scan the dark.** Film-accurate scare grammar: warm rooms, deep shadows, negative space,
   silence, and a figure that was not there a second ago. The player must never be able to
   fully verify safety (see SHADOW rules, 4.3).
3. **Two-faced tension loop.** Every night the player juggles *performing the relationship*
   (rituals that keep her stable) against *secretly working to escape it* (objectives that
   enrage her if witnessed) — and the rituals themselves are scare delivery vehicles.
4. **She is the victim too.** Breakthrough moments are scripted, tragic, and mechanically
   helpful — the real Nikki is the game's only ally.
5. **Small, dense, finished.** One house. One NPC. Five nights. Procedural assets. Shippable.

### 2.3 Core loop (per night phase)

Explore/do objective → Nikki demands attention at the worst possible moment (director-timed) →
choose: break off and perform the ritual (forced close-up eye contact — the game's recurring
scare) or gamble on ignoring her → return to the objective before suspicion spikes → scripted
scare or breakthrough → phase ends at the bed (sleep = checkpoint) → 3AM setpiece → dawn.

Fail state at any point: her instability maxes → **the Smother** (4.10) — a non-lethal
overwhelming catch: her face fills the screen, jingle sped-up + shriek, smash to black, retry
from the phase checkpoint. Bear does not die; the night simply collapses on him.

### 2.4 Non-goals (scope guardrails — the agent must respect these)

- NO second walkable location (store/bar/party are audio + text only).
- NO other visible human NPCs (Ian/Sarah/Carter exist as texts, calls, silhouettes, sounds).
- NO skeletal-animation asset pipeline — Nikki is a code-rigged procedural model.
- NO voice acting / TTS — subtitled whispers, filtered "phone voice" gibberish, written notes.
- NO inventory management UI — a linear key-item flow with a simple journal.
- NO combat, no weapons usable by the player (the revolver appears only in the finale script).
- NO multiplayer, no open world, no procedural levels, no photorealism.

---

## 3. Structure — prologue, five nights, finale

Night phases are **data-driven, not hardcoded**: each night is an ordered list of phase
descriptors (each with its own checkpoint flag and script entry point) — the typical shape is
Evening → Bed → 3AM → Dawn, but N0 (no Nikki), N3 (morning start + work cutaway), and N5
(continuous) deviate, and `nightManager` must support that from M2 onward.

**Time budget (rebalanced after review):** N0 4–5 min, N1 4–5, N2 6–7, N3 8–9, N4 10–12
(with a mid-evening checkpoint), N5 7–8, credits ~2 → **~41–48 minutes** total.

### N0 — PROLOGUE: "One Wish" (~4–5 min, tutorial, golden-hour light)

- Beats: come home with a shopping bag (the willow box + necklace) → find **Sandy dead** beside
  the tipped pill bottle (quiet, no jump scare — tone-setter) → bury Sandy in the backyard
  (teaches interact/hold-interact) → evening: group text thread on Bear's phone dramatizes the
  humiliation (he denied liking her; "freaky Nikki" sent; she goes offline) → on the dark porch,
  the box in hand: hold-to-snap, Bear's wish subtitled (see 9) → SNAP + cheerful jingle → beat
  of silence → **knocking at the front door**. Title card.
- Teaches: move, look, interact, read notes/phone. No Nikki AI yet (she's at the door as N1
  opens). Built entirely on the sequencer (4.11) — this is its proving ground (M2).

### N1 — "Something Behind You" (Nikki: Stage 0 — pristine)

- Evening: let her in (scripted); she claims her dad is dying; objectives: make up the guest
  spot, fetch a blanket, say goodnight. During the blanket fetch, a scripted false-alarm: when
  the player turns around she is in the hallway doorway, half a step too close — the game's
  first "she was not there a second ago." First **attention-call** tutorial. Her behavior:
  sweet, slightly mistimed — smiles a half-second too long, stands a half-step too close.
- 3AM: wake → she's not on the couch → find her: she's arranged a **candle-lit memorial around
  Sandy's food bowl** in the kitchen, facing away, humming the jingle → she asks Bear to kneel
  with her and take her hand — a forced hold-interact with her face inches away (close-up
  overlay, 6.x) → mid-hold, the scripted kiss-recoil breakthrough (she whips around, terror,
  stares PAST the player: *"...it's behind you"*) → hard cut to bed. Dawn.
- Introduces: DOTING/CLINGY/SHADOW ambience, attention calls, the hum-as-telegraph.

### N2 — "Honeymoon" (Stage 0→1 — a hair unkempt)

- Card: calendar sheds days. She lives here now. Evening: domestic rituals (eat what she
  cooked; "rate my smile" prompt — every dialogue option is some flavor of wrong); secret
  objective: **find your hidden phone** (she "tidied" it away) — it's at 3% battery, and
  opening Ian's thread (the "little brother" + dad-lie reveal) starts a ~90s battery timer, so
  reading it is a timed stealth act she must not witness (first Jealousy play, under time
  pressure).
- 3AM: the **corner-stand**: wake cycles — each time you wake she's closer to the bed corner,
  never seen moving (moves only while your view swings away). Final wake: her face is inches
  away filling the dark (close-up overlay) — she whispers an apology-love-monologue;
  breakthrough tears. Dawn.
- Introduces: Jealousy/betrayal items, timed objectives, wake-scare cycles, unobserved-movement.

### N3 — "STAY" (Stage 1; the mechanic-unlock night)

- Morning-start variant (daylight dread): the **front door is duct-taped shut**, knives gone,
  your work shift starts — objective: find the box cutter (utility room) and cut the tape
  **quietly** (noise meter; she's asleep on the couch — each rip wakes her a level) → if she
  wakes: clingy gauntlet — three attention rituals back-to-back while the shift clock ticks;
  letting the clock expire is not a fail: it forces a third ritual and +15 J (you leave late,
  shaken).
- Leaving triggers the **work cutaway** (black screen, audio only): store chatter, lunchbox
  unzips, one bite, paper unfolds, a retch — you drive home. (The cat sandwich, heard not seen.)
- Evening return: she is a **door-statue** exactly where you left her (stain on the carpet
  below; tasteful), holding the empty lunchbox out. Inside: the **"NOT ME" Polaroid** — and a
  second note in different handwriting: *"she does what you say. tell her to stay. —n"* →
  **STAY command unlocked**. One evening objective (put Sandy's exhumed bowl-shrine back
  together before she "helps") is designed so STAY's spatial value is the intended solution.
- 3AM: first snap-catch tutorial (short, scripted, survivable by STAY or the wardrobe). If the
  player burns STAY's one-time in-catch freeze here, telegraph the spend loudly: dark-jingle
  sting + breakthrough whisper ("it only works once. —n"), and the dawn note repeats it.
- Introduces: noise meter, STAY, hiding spots, the catch loop.

### N4 — "Customer Service" (Stage 2 — facial wounds appear; hardest systemic night)

- Card: you both went to Ian's party. It went wrong. (Audio flashback over black: laughter
  dying, glass, her off-screen shriek, "IT'S NOT ME!") She returns wounded; she never explains.
- Evening centerpiece 1: **the hotline call** — the landline is in the living room; the cord
  tethers you to a 3m radius; she must not see OR hear you on the phone. While this objective
  is active, the director biases her anchors AWAY from the living room and has her announce
  readable "errands" (running a bath, cooking — each with distinct positional audio), creating
  legible 60–90s windows; her hum is the radar and the plan says so here explicitly. Hanging
  up softly pauses (doesn't reset) the call queue. The rep delivers the rules of 1.3 in
  deadpan (subtitled phone-voice gibberish), then: "Would you like to speak with her?" —
  distorted screaming from the handset while Nikki, across the house, lifts her head.
  **Mid-evening checkpoint fires when the call completes.**
- Evening centerpiece 2: find grandma's room key; inside: her untouched room + the **two spare
  willows** Bear bought. Try one: hold-to-snap → it refuses; a *darker* jingle variant plays;
  Nikki laughs somewhere in the house.
- 3AM: **the horn**. Headlights through the front window — Sarah's car idles at the curb, phone
  buzzing ("come outside. please."). The front door is taped again. You can only watch through
  the blinds as the dome light cuts out — then the horn: **23 honks, arrhythmic, ~2.5s apart,
  ~60s total**, each with a distant wet impact, muffled, from the direction of the car. Between
  honks: dead silence inside the house (no hum — the film's grammar; her hum is a radar and she
  is *out there*). Each time the player turns from the blinds, one more hallway light is dead —
  darkness advancing through the house; returning to the blinds is the only action. She
  re-enters at dawn, bloodstained (Stage 3), carrying a small silver revolver she doesn't hide.
- Dawn: Bear texts Ian everything, begging him to snap a spare willow to undo the wish. Ian's
  disbelieving reply ("sure man. watch this. i wish for a billion dollars") → **SNAP + a
  muffled avalanche of cash** on the line, his stunned silence, then: "…bear. i believe you.
  don't do anything. omw tomorrow." The one fix is gone — comedy at the edge of the frame,
  dread center, per the film's own rule. (This closes the "why doesn't someone else just wish
  it away?" hole before N5.)
- Introduces: phone-call stealth with readable windows, willow lore payoff, the darkest
  scripted sequence, Ian's wasted wish.

### N5 — "Til Death" (Stage 3 — finale, fully scripted pressure)

- **Just-in-time content note on the night card** (see 14): this chapter includes a sequence
  depicting suicide; a "skip distressing scene" option will be offered.
- Evening open — complicity, played not narrated: the laundry room has bloodied towels; she
  hands Bear a set of car keys, smiling ("I parked it behind the store, silly"); the phone
  objective forces him to delete Sarah's text thread. The player is made an accessory before
  the horror resumes.
- The living room is **the altar** (a seated silhouette, dress, long hair, candles — gore by
  implication only); family photos now all have Nikki's face. **Nikki's N5 variant reads as
  Sarah at silhouette distance** — hair shells swapped to Sarah-coded length/color, Sarah's
  dress color — implication only, compatible with reduced-gore (the "wear you like a sweater"
  motif's payoff). Ian's texts: *"i'm outside. i brought the box. we'll fix this."* → doorbell
  → through the peephole: Ian's shape → Nikki crosses frame → **pitch-rise, dead silence,
  descending BOOM** (heard, barely seen).
- Final gauntlet: reach the bathroom past her (she now uses reverse-glide freely; STAY duration
  is severely reduced and she *giggles* when it expires) → lock the door → medicine cabinet →
  **hold-to-swallow** the pills (deliberately long, uncomfortable hold as she pleads through
  the door, sweet→shrill→sweet) → panic beat: mash-to-vomit prompt appears — and mid-mash, from
  beyond the door: **SNAP. The cheerful jingle.** The vomit prompt dissolves. One by one the
  player's controls die: movement locks, then interaction, until only the view remains — then
  the camera stands, unlocks the door itself, and walks to her (sequencer camera-path). Embrace.
  Warmth. Slowing heartbeat. Black.
  - **Skip path (mandatory feature):** at the bathroom door, and in settings, "skip distressing
    scene" renders the entire bathroom sequence as audio-over-black (door lock, cabinet, her
    pleading, SNAP, jingle, heartbeat) and rejoins at the embrace. The ending is preserved.
- Over black: a beat of silence — then a raw, endless scream (the real Nikki, free). Title:
  **STAY**. Credits over a detuned music-box lullaby resolving, at the very end, into the
  clean jingle one last time.
- No player-facing "win/lose" framing at the end — it lands as the film does: grief, no triumph.

### Collectible thread — "NOT ME" (11 Polaroids)

Eleven hidden Polaroids across N1–N5 (mirroring the film's ~11 real-Nikki breakthroughs). Each
found Polaroid plays a 1-line whispered breakthrough, and **its handwritten back unlocks in the
"Her Side" gallery immediately** — the real Nikki's own words, progressive, not gated. Finding
all 11 adds only a final gallery entry. Dawn cards and the journal show per-night found/total
counts, and a **night-select unlocks on the main menu after first credits** so missed Polaroids
don't demand a full replay.

---

## 4. Systems design

### 4.1 Player controller & input lifecycle

- Pointer-lock mouse look (sens. setting), WASD walk 2.2 m/s, soft-sprint 3.4 m/s (no stamina
  bar; sprint is loud — see noise), crouch-toggle 1.1 m/s (quiet), eye height 1.7m, capsule
  radius 0.3m. No jump. Head-bob subtle (toggle). Interact `E` (tap) / hold-interact (radial
  fill). `Q` = STAY command (when unlocked & valid). Simple AABB/capsule collision vs. house
  colliders (no physics engine dependency; hand-rolled sweep is fine).
- **Pointer-lock rules (browser realities):** any `pointerlockchange` the game didn't initiate
  (Esc) opens the pause menu; all in-game overlays (phone, journal, notes) **retain pointer
  lock** and are navigated with keys/scroll only (N2's timed-read stealth depends on the world
  running behind the overlay); resuming from pause requires a click, which supplies the
  re-lock gesture (Chrome enforces a cooldown before relock). Smoke test must cover
  Esc → pause → resume → look still works.
- Characters never collide with animating doors (door panels are cosmetic while swinging; the
  doorway blocks until the open animation starts).

### 4.2 Interaction system

- Raycast from camera, 2.2m range, highlight + verb prompt ("Read", "Open", "Snap", "Reassure").
- Interactables: doors (animated yaw), drawers, notes/Polaroids (full-screen readable overlay),
  phone (text-thread UI), landline (call flow), light switches, bed (sleep), hiding spots
  (wardrobe/closet/under-bed: camera locks to slit view with breath audio), key items.
- Journal (Tab): current objective line + collected notes/Polaroids + per-night Polaroid count.

### 4.3 Nikki — model of threat (the heart of the game)

**Two meters drive everything:**

- **Devotion `D` (0–100, decays ~0.5/s):** her satisfaction with the relationship *right now*.
  Raised by rituals: answering attention calls (+25), eating her food (+20), accepting gifts
  (+15), staying in the same room (+1/s up to cap). **Low D has teeth:** below 40 she stops
  anchoring and *shadows the player room-to-room* — clinginess as anti-stealth pressure that
  shrinks the window for betrayal objectives. **High D pays out horribly:** above 80 she may
  "find" the key item the player is searching for and hand it over, smiling (helpful and
  wrong — the gift system, once per night max).
- **Instability `J` (0–100, near-permanent within a night):** how close Freaky Nikki is to
  snapping. Raised by: witnessed betrayal (reading Ian/Sarah texts in her sight, holding a
  betrayal item she can see, phone call seen/heard) +35–45; refusing food/gift +10; ignoring an
  attention call +15; waking her with noise +10; STAY expiring +10; fleeing her mid-approach +8.
  Decays 0.2/s only while D > 60. **Fairness caps:** no single J event may push J past 99 from
  below 70 — the final step to a snap must always be a *second* mistake; and any non-scripted
  snap is preceded by a **1.5–2s telegraph** (voice crack, head-snap, stinger pitch-rise)
  during which sprinting away or a valid STAY still works. Thresholds: **J≥40** darker ambient
  set, more SHADOW appearances; **J≥70** she shadows the player regardless of D; **J=100 →
  SNAP (catch mode)**.
- **Recovery valve:** once per night the player may **Apologize** — a long (5s), humiliating
  hold-interact at close range that refunds 20 J. Readable, on-theme, and unpleasant.

**State machine:**

| State | Behavior | Enter | Exit |
|---|---|---|---|
| `SCRIPTED` | Sequencer owns her; FSM suspended | Sequencer | Sequencer done |
| `DOTING` | Domestic anchors (kitchen, couch, window), hums jingle (positional audio), head tracks player through walls ±20° error | Default | Timer/calls/low-D |
| `CLINGY` | Seeks player, stops 1.5m away, stares; issues **attention call** if unanswered; at D<40 follows room-to-room | D low / director | Ritual done → DOTING |
| `SHADOW` | Relocates to a dark corner/doorway with LOS to player; perfectly still; **teleports only when unobserved** ≥1.5s and distance >7m; usually vanishes if stared at >4s — see the broken-guarantee rule below | Director / J≥40 | Timeout / stare |
| `STATUE` | STAY: frozen at spot; head yaw tracks; **full perception stays live** — betrayals she witnesses while frozen still add J (her eyes never stop; that's the point) | STAY cmd | Expiry → relocate out-of-view + J+10 |
| `BREAKTHROUGH` | Scripted: twitching, reversed micro-motion, whisper lines, drops/reveals a Polaroid | Script/collectible | Auto |
| `CATCH` (was HUNT) | Reverse-glide pursuit 3.8–4.4 m/s with lookahead steering; searches last-seen + hiding spots; catch = Smother (non-lethal, 4.10) | J=100 / script | See emergent-catch spec below |

**The SHADOW broken-guarantee rule (dread must not decay):** through N2, staring >4s always
despawns her (teaches the loop). From N3 on, the director may — at most **once per night**,
J-weighted — invert it: the stare instead makes her *smile and walk toward the player in full
view*, converting to CLINGY at full speed (the one-time inversion of the unobserved rule).
Additionally, ~30% of despawns kill that room's light as she goes. The player can never fully
verify safety again after N3.

**Emergent CATCH spec (not just the scripted N3 tutorial):** duration cap 60s. Search behavior:
go to last-seen point, then check the 2 nearest hiding spots. A hiding spot she *watched the
player enter* = caught. Entering unseen = she searches one wrong spot, then breaks off. End
state: J resets to 60, forced 30s SHADOW cooldown (she withdraws to a corner, shaking — a
breakthrough beat, not a victory lap). While the player blocks a doorway she body-pushes
through at 0.3 m/s with a scripted bark (no door-camping exploit).

**Perception:** vision cone 100°, 9m lit / 5m dark; a "witnessed betrayal" needs the player
centered in the cone within 7m for 0.5s. Hearing: event-based radii (walk 3m, sprint 7m, door
5m, tape-rip 9m or 4m if slow-ripped, phone voice 6m). While she sleeps (N3 morning), hearing
radii ×1.5 and vision off.

**Navigation:** hand-authored waypoint graph (~35 nodes) + A* with lookahead steering (seek the
next-next waypoint when within 0.5m — no robotic zigzags mid-scare); she opens doors and
**never closes them**. Teleportation is allowed *only* under the SHADOW unobserved rule — never
in the player's view. She is never spawned within 3m of the player, and the world-model keeps a
**0.6m minimum approach distance** (closer-than-that moments use the close-up overlay, 6.x).

**The unobserved-movement rule is global:** outside CATCH, Nikki prefers to move when the
player cannot see her. Implemented as: movement speed ×0.25 while in view during DOTING/CLINGY
(she drifts, uncanny), full reposition only off-view. In CATCH this inverts — she comes
straight at you, and that reversal is the scare.

### 4.4 The STAY command (signature mechanic — literal obedience)

- Unlocked N3. Valid when she's within 5m, in LOS, not in CATCH (in CATCH it works exactly
  **once per playthrough** — a scripted, chilling mid-lunge freeze; the spend is loudly
  telegraphed — dark-jingle sting + "it only works once. —n" — and after that she giggles
  through it).
- Effect: STATUE for T seconds (N3: 45s → N4: 30s → N5: 15s). Cooldown 90s, max 3 uses/night.
- Cost: **+10 J charged once, at expiry only** (re-commanding or scripted early release costs
  nothing) — worst case 30 J/night of self-inflicted instability.
- STATUE never blinds her (see FSM table): STAY buys **space and time, not privacy**. Its
  intended uses are spatial — crossing her sightline, surviving timed beats, reaching rooms —
  and at least one objective in each of N3–N5 is designed so STAY is the intended solution.
- Using it should feel powerful and gross — it is Bear doing to her exactly what the wish does.

### 4.5 Attention rituals (the interrupt system — also the scare delivery system)

- Calls are **director-scheduled at loaded moments** (mid tape-rip, mid phone-queue, while a
  betrayal item is in hand — plus a floor of D-driven calls), so answering vs. ignoring is
  always a gamble against something. Budget per night per the tuning table.
- She calls out ("Bear? ...Bear?") — audio cue + subtitle, no HUD timer. Window: 25s (N1) →
  15s (N5). Ignoring escalates: second call shriller; third is silence — and silence means
  she's moving to you.
- **The resolution is the scare:** answering soft-locks the camera into forced eye contact —
  a 2s hold on the close-up face overlay (stage-appropriate), with micro-twitches, wrong-note
  hums, and (rarely, director-budgeted) a mid-hold breakthrough whisper. Breaking the hold
  early = J+8.
- The ritual verb **rotates as she degrades**: Reassure (N1–2) / Rate-my-smile (N2+, choice
  prompt, every option wrong-feeling) / Accept-her-food (N2+). After N3's sandwich reveal,
  food rituals become involuntarily horrifying — N4–N5 lean into it: the plate is always
  "something new I made you," the hold-to-eat is longer, and the game never confirms what it
  is. This is deliberate.

### 4.6 Scare director (ambient dread scheduler)

- Budget-based scheduler: every 45–90s (night-scaled) pick one unheld ambient event weighted by
  J: adjacent-room light click-off • hum relocation • a door drifts open • TV static burst •
  photo frame now face-down (persistent!) • cat-bowl scrape • whisper ("bear…") • breaker trip
  (N4+: house lights die for 20s; switch in utility room). No event repeats within a night;
  minimum 45s gap; suppressed during sequencer setpieces. Also owns: attention-call timing
  (4.5), the SHADOW broken-guarantee budget (4.3), and hotline-window errand announcements
  (N4). Jump-scare stingers are RESERVED for scripted beats (film rule: don't spam; escalate).
- Director decisions use the seeded RNG (10) — reproducible runs.

### 4.7 Noise & light

- Noise meter (thin diegetic ring on reticle when relevant): actions emit noise events (4.3
  radii). Light: rooms have lamp states; darkness lowers her vision range but raises SHADOW
  frequency and player dread (deep fog + darker exposure). She sometimes turns lights off
  behind you (director event). Flashlight: none — the house's own lamps only (film grammar).

### 4.8 Phone & hotline systems

- **Cell phone** (readable overlay, world keeps running, pointer lock retained): scripted text
  threads per night (Ian, Sarah, group chat) — the game's narrative delivery. Reading specific
  threads flags the phone as a betrayal item while open. N2's thread is battery-timed (3).
- **Landline hotline** (N4 centerpiece): call queue with hold muzak (detuned jingle
  arrangement), rep lines subtitled over "phone-voice" (band-passed sawtooth gibberish,
  Peanuts-adult style). Hanging up pauses (doesn't reset) queue position. Being witnessed on
  the call = J+45. Director-provided errand windows make the sequence legible (see N4).

### 4.9 Night manager, saves, difficulty

- `NightConfig` = data objects (Section 12 table) with **ordered phase-descriptor lists** (each
  phase: id, script entry, checkpoint flag) — the four-phase shape is convention, not code.
- Checkpoints at phase boundaries + N4's mid-evening checkpoint. **Save payload (exhaustive):**
  night, phaseId, meters (D/J), collectibles, settings, `stayHuntUsed` (consumed across
  retries; reset only on New Game), `directorEventsFiredThisNight[]` (reset at dawn),
  `persistentPropStates{}` (photo frames, doors she opened, redress deltas — survive reload),
  `unlockedMechanics{}` (STAY, night-select). Save round-trip unit test covers every field.
- **Checkpoint fairness clamp:** on phase-boundary save AND on Smother retry, J clamps to ≤60
  and D to ≥50 — no save can be near-unwinnable. Retry never costs more than ~90s of progress.
- "Continue" + post-credits night-select on main menu. Single difficulty; tune for
  tense-but-clearable by a first-time player.

### 4.10 Fail state — the Smother (non-lethal, by lore)

- **Nikki can never kill Bear.** The wish forbids it — his death is the only thing that would
  end her wish, which is the entire finale's logic (1.2). The fail state is therefore an
  overwhelming *catch*, not a kill: a 1.2s scripted grab — her face fills the frame (close-up
  overlay, stage-appropriate), audio = jingle at 1.6× + layered shriek, smash to black. Framed
  as Bear breaking / the night collapsing; never "you died."
- Fail cards rotate (so the signature line isn't worn out): *"this is exactly what you wished
  for."* / *"she will never, ever leave."* / *"you don't get to be the victim here."* → Retry
  from checkpoint (with the 4.9 meter clamp).

### 4.11 Sequencer — the setpiece engine (build FIRST, in M2)

The game contains ~15 scripted setpieces (every night's beats, the wake cycles, the horn, the
finale camera-takeover). They all run on ONE data-driven sequencer — never ad-hoc script code:

- **Step vocabulary:** `wait(t)` • `waitForInteract(id)` • `waitForEnter(zone)` •
  `subtitle(line, dur)` • `audio(cueId)` • `moveNikki(node, gait)` • `nikkiState(s)` •
  `lockInput(mask)` / `unlockInput` • `cameraLookAt(target, blend)` •
  `cameraPath(points[], speed)` • `closeupFace(stage, params)` • `fade(dir, t)` •
  `setFlag(k,v)` / `branchOnFlag(k, steps[])` • `redress(id)` • `gotoPhase(id)`.
- Scripts are data in `data/nights.ts`. While a script runs, Nikki is in `SCRIPTED` (FSM
  suspended, restored on completion) and the director is suppressed.
- Runs on **sim time** (pause-safe). Player input suppressed only via explicit `lockInput`
  masks (the finale's one-by-one control death is a sequence of narrowing masks ending in a
  `cameraPath`).
- Per-script `skippable` flag → used by N5's distressing-scene skip (branch to the
  audio-over-black variant script).
- Interruption rule: setpieces are not interruptible by gameplay; pause is always allowed.
- **Milestone hooks:** M2 builds it and proves it with the whole prologue; M4 must prototype
  the finale camera-takeover (the hardest client) behind a debug flag — it cannot be
  first-attempted in M6.

---

## 5. Level design — the house

Single-story ~15m × 11m + porches. Warm, dated, grandmotherly: floral wallpaper, doilies, cat
figurines, wood paneling, an old TV. It should feel *loved* on Night 1 and desecrated by Night 5.

```
                        N
   +---------+--------------------+----------+
   | BACK    |  UTILITY/LAUNDRY   | GRANDMA'S|
   | PORCH   |  (breaker, box     | ROOM     |
   | (Sandy's|   cutter)          | (locked  |
   |  grave) |                    |  → N4)   |
   +--+------+--+------+----------+--+-------+
      |  KITCHEN + DINING |  HALLWAY    | BATH |
      |  (bowl, lunchbox, |  (photos,   | (med.|
      |   fridge, phone   |   closet*)  | cab.,|
      |   charger)        |             | lock)|
   +--+-------------------+--+----------+------+
   |  LIVING ROOM             | BEAR'S BEDROOM |
   |  (couch, TV, landline,   | (bed, desk,    |
   |   armchair, cat tree,    |  wardrobe*,    |
   |   street window ▣)       |  under-bed*)   |
   +------+-------------------+----------------+
          | FRONT PORCH (wish spot, door)
          ▣ = window to street (Sarah's car N4, headlights N5)
          * = hiding spot
```

- **Doors:** front (taped N3/N4), back (locked always — rattles), grandma's (key N4), bathroom
  (lockable, finale), interior doors free. Door panels never collide while animating (4.1).
- **Per-night redressing (cheap, high-impact):** N1 pristine → N2 her belongings creep in +
  one photo changed → N3 tape, knives gone, carpet stain → N4 shrine-clutter, willow debris,
  wounds-era mess → N5 the altar, all photos changed, candles. (Ian's money never enters the
  house; it exists in the N4 dawn audio only.)
- Waypoint graph, light per room (1–2 point lights each, cheap), fog density per phase.
- Sightline rule: every room has ≥1 dark corner viable for SHADOW and ≥2 exits except the
  bathroom (dead end by design — it's the finale's trap).

---

## 6. Art direction

- **Aesthetic: PS1-era survival horror** — low-poly, vertex-lit look, 320×240-ish internal
  render target upscaled with nearest-neighbor (toggleable "CRT/retro filter"), light dither,
  film grain, vignette. This style is achievable procedurally, reads as intentional, and
  matches the fixed-frame dread of the film.
- **Palette:** warm amber interiors (2700K lamps) against blue-black night windows; Nikki
  always a shade darker than the room (film detail: post-wish she's lit in shadow).
- **Textures:** generated on `<canvas>` at boot (wallpaper stripe/floral stamp, wood planks,
  carpet noise, tile, Polaroid frames, text props). Zero image files.
- **Nikki model (procedural, code-rigged):** group hierarchy `hips → torso → head / armL /
  armR / legL / legR` from primitives; long dark hair (flattened cone shells); simple sundress
  (flared cylinder); tiger's-eye pendant (small amber sphere — always visible, catching light).
  **Face = canvas texture** on the head sphere: pale, dark eyes, and the smile — four stage
  variants (Stage 0 pretty/normal → 1 unkempt + too-wide smile → 2 facial wounds + smeared →
  3 bloodstained + wrong). Eyes rendered as separate quads so they can track the camera
  independently (the single cheapest, creepiest feature — never disable head/eye tracking).
  **N5-only variant:** hair shells re-colored/lengthened and dress re-colored to read as Sarah
  at silhouette distance (implication only; reduced-gore-safe) — the payoff of the
  "wear you like a sweater" motif.
- **Close-up face overlay (required):** every sub-0.5m face beat — the Smother, ritual eye
  contact, N1 memorial hold, N2 final wake — renders as a **full-screen 2D canvas face drawing**
  (dedicated high-res art per stage, animated jitter/exposure flicker), never the 3D model
  (a low-poly sphere at 10cm is a texture on a ball, plus near-plane clipping). The 3D world
  enforces the 0.6m minimum approach distance (4.3).
- **Animation:** procedural — sine-based walk bob with per-stage distortion, idle sway,
  head-tilt curves, reach pose for rituals. **Reverse-glide** = walk cycle time-reversed +
  torso pitched 5° back + speed mismatch between bob and translation. No animation files.
- **Bear:** unseen (first-person; no body, no hands — scope).
- **Post FX:** grain, vignette, subtle chromatic pull during high-J, exposure dip when she's
  within 4m unseen (players learn to *feel* her).

## 7. Audio direction (100% Web Audio, synthesized at runtime)

- **Engine rules (build these in, not on):** the AudioContext is created/resumed on the
  content-warning acknowledgment click (autoplay policy — without a gesture the game is
  silent); `ctx.suspend()/resume()` is tied to pause state; a **lookahead scheduler** (~25ms
  tick scheduling ~100ms ahead) maps sim time → `ctx.currentTime`, so sequenced content (jingle
  phrases, the 23-honk pattern, the 0.8s dead-silence stinger gap, drone ramps) survives pause
  and tab-throttling without bunching.
- **The Jingle (leitmotif, an actual melody):** music-box timbre (sine + 2 detuned partials,
  fast attack, 1.2s decay). Motif (~110 BPM, C major): `C5 E5 G5 E5 | A5 G5 E5 C5 | F5 E5 D5
  C5` — cheerful, 4 seconds. Variants: *hum* (Nikki's positional idle — bandpassed, slow,
  occasional wrong note), *dark* (minor 3rd flattening + −35¢ drift + half-speed — the refused
  willows), *end* (clean original — Nikki's snap), *credits* (detuned lullaby resolving to
  clean).
- **Score beds:** per-phase drone — filtered brown noise + two slow-beating low sines; J-driven
  intensity (cutoff + beating rate rise with J). Silence is a deliberate state: the director
  cuts ALL beds for 8–20s before scripted scares (film rule).
- **Signature stinger** (film-accurate shape): 2s pitch-rise (band-passed saw) → **0.8s dead
  silence** → descending bass BOOM (80→30Hz sweep + noise burst). Reserve for: Ian's death,
  catch starts, the Smother.
- **SFX synth kit:** footsteps (filtered noise taps, surface-varied), door creaks (slow saw +
  formant filter), tape-rip (granular noise burst), knocks, drawer, car horn (two detuned
  squares — used exactly 23 times in N4, arrhythmic, muffled-exterior filtered), heartbeat
  (low sine thumps, finale), swallow/gag (pitched noise — restrained), the **SNAP** (short
  broadband crack + instant jingle), muffled cash-avalanche (N4 dawn, phone-filtered).
- **Voices:** no speech. Nikki = whisper-shaped noise (bandpass 1–3kHz, envelope-per-syllable)
  under subtitles; her *shriek* = inharmonic saw cluster with fast pitch-up. Rep = low sawtooth
  mumble bursts ("phone voice") under subtitles. All dialogue is subtitle-driven.
- **Mix rules:** positional audio for Nikki's hum/steps (the player's radar — and N4's horn
  sequence deliberately silences it while she's outside; the radar's absence IS the dread);
  master/music/SFX sliders; everything ducked under scripted stingers.

## 8. UI / UX

- **Boot:** content warning card (Section 14 text) → main menu (title over slow-zoom dark
  hallway render; New / Continue / Night Select (post-credits) / Her Side / Settings).
- **HUD:** near-zero — reticle dot, contextual verb, subtitle bar, objective toast on change,
  thin noise ring when acting. No visible meters for D/J — she IS the meter (behavior, voice,
  face stage, call frequency). (Accessibility toggle: "show tension indicators" adds subtle
  screen-edge glow.)
- **Overlays** (phone/journal/notes) retain pointer lock, key/scroll navigation, world keeps
  running (4.1).
- **Menus:** pause (resume/objective/settings/quit), settings (sensitivity, invert-Y, FOV
  70–90, master/music/sfx volume, brightness, subtitles size, retro-filter toggle, reduced-gore
  toggle, skip-distressing-scenes toggle, screen-shake toggle, head-bob toggle).
- **Subtitles:** default ON, speaker-tagged (`NIKKI:` italic for whispers), max 2 lines.

## 9. Writing guide

- **Voice, not quotes.** Do not reproduce the film's dialogue. Write ORIGINAL lines in the
  established voice: Nikki post-wish = saccharine maximalism with repetition ("so, so, so
  much"), zero self-preservation, literalism, occasional first-person cracks ("she— *I* made
  you lunch"). Real-Nikki breakthroughs = terse, urgent, lowercase ("not me. not me. run.").
  The rep = flat bureaucratic ("Alterations aren't something we offer. Is there anything else?").
  Ian = deflecting jokes that stop being funny. Sarah = warm, careful, a little sad.
- **Whitelisted homage lines (the ONLY near-verbatim allowances, chosen for brevity and
  centrality):** (1) the fail card *"this is exactly what you wished for."* (rotated with two
  original variants, 4.10); (2) *"...it's behind you"* (N1 breakthrough); (3) *"IT'S NOT ME!"*
  (N4 flashback audio). Bear's wish wording stays near-film-exact — it is the premise — with
  the expletive asterisked ("more than anyone in the whole f\*\*\*ing world"). Everything else:
  original writing in-voice.
- Bear never speaks aloud except the wish and the STAY command. He is not redeemed by the text.
  The final card before credits: none — the scream is the statement.

## 10. Tech architecture

- **Stack:** Vite + TypeScript (strict) + three.js (latest stable) + vitest + Playwright
  (Chromium is preinstalled in this environment — launch with
  `executablePath: '/opt/pw-browsers/chromium'` if the runner asks). ESLint + Prettier.
  No other runtime deps. Static build (`vite build`) deployable as a static bundle (set
  `base: './'`); see Section 14 before any public hosting.
- **Module map:**

```
src/
  main.ts                 // boot, canvas, loop
  core/    time.ts input.ts events.ts save.ts settings.ts rng.ts
  world/   houseBuilder.ts props.ts doors.ts lights.ts colliders.ts textures.ts
  player/  controller.ts interactor.ts noise.ts
  nikki/   model.ts face.ts closeup.ts animator.ts brain.ts perception.ts nav.ts barks.ts
  systems/ nightManager.ts sequencer.ts objectives.ts meters.ts director.ts
           phone.ts hotline.ts hiding.ts stay.ts subtitles.ts collectibles.ts
  audio/   engine.ts scheduler.ts jingle.ts drones.ts stingers.ts sfx.ts voice.ts
  fx/      post.ts grain.ts retro.ts
  ui/      menu.ts hud.ts journal.ts overlays.ts credits.ts warning.ts
  data/    nights.ts dialogue.ts floorplan.ts polaroids.ts
```

- **Patterns:** one global event bus (typed); finite state machines for game flow
  (`Boot→Menu→Prologue→Night(n,phase)→Credits`) and for Nikki (4.3); ALL setpieces via the
  sequencer (4.11); all tunables in `data/nights.ts`; zero `Date.now()` gameplay logic (use
  accumulated sim time so pause works; the audio scheduler bridges sim time → audio clock).
- **Debug API:** `window.__debug` (teleport, advancePhase, setMeters, nikkiState, freecam,
  waypoint overlay). Shipped in the production bundle **behind a `?debug=1` query flag** (UI
  hidden, API present) so the smoke suite runs against `vite preview` of the real build.
- **Performance budget:** ≤150 draw calls (merge static room geometry per-room), ≤120k tris,
  ≤1 shadow-casting light (prefer none — fake blob + baked-feel gradients), 60fps @1080p on
  integrated GPUs (the retro target resolution does most of the work).
- **Determinism aid:** seeded RNG for director choices (reproducible bug reports).

## 11. Milestones (execute in order; commit per milestone)

Each milestone ends with: `npm run lint && npm run test && npm run build` clean, the Playwright
smoke test green **against `vite preview` of the built bundle (`?debug=1`)**, and a commit
(`M<N>: <summary>`).

- **M0 — Scaffold.** Vite+TS+three+vitest+Playwright+ESLint; canvas boots; fog + placeholder
  floor; pointer-lock FPS controller with the 4.1 lifecycle rules; settings/save skeleton;
  audio engine shell with gesture-gated AudioContext + lookahead scheduler. *Accept:* page
  loads, canvas renders, zero console errors; Esc→pause→resume→look works in the smoke test.
  Update README (run/build instructions + fan-work disclaimer).
- **M1 — House.** `floorplan.ts` → geometry/colliders/doors/lights per Section 5; canvas
  textures; props pass 1; interactable framework (doors, switches, notes). *Accept:* every
  room reachable, collision solid (incl. door-swing rule), 60fps, screenshot per room.
- **M2 — Sequencer, flow & phone.** **Build `sequencer.ts` first** (full step vocabulary,
  4.11); night manager with data-driven phase lists + checkpoints + full save payload (4.9);
  objectives + journal + subtitle system; cell-phone overlay w/ N0 threads; prologue playable
  start-to-finish AS SEQUENCER DATA (Sandy burial, wish snap w/ jingle, knock). *Accept:* N0
  completable; reload resumes mid-night correctly; save round-trip unit test covers every
  payload field.
- **M3 — Nikki core.** Model + face stages + eye/head tracking + close-up overlay renderer;
  waypoint nav + A* + lookahead steering; perception; FSM: DOTING/CLINGY/SHADOW (+unobserved
  rule) + attention rituals + meters (with fairness caps) + Smother + telegraph. *Accept (a
  systems sandbox, NOT a night):* debug free-roam session in the house where DOTING, CLINGY,
  SHADOW, attention calls, and the Smother all fire organically via `?debug=1` controls; unit
  tests pass for FSM transitions, meter math, J-caps, and clamp rules; a 10-minute
  scripted-input soak run logs **zero witnessed teleports**.
- **M4 — Nights 1–2 + finale-tech prototype.** Full N1/N2 as sequencer data (false-alarm,
  memorial hold, kiss-recoil, corner-stand wake cycles, battery-timed phone stealth,
  rate-my-smile); director v1 ambient set; drone beds + hum. **Plus: prototype the N5
  camera-takeover (input-mask cascade + cameraPath) behind `?debug=1`.** *Accept:* N0–N2
  continuous play with correct checkpoints; finale-tech demo runs.
- **M5a — Threat systems.** Noise meter, STAY/STATUE (perception-live rule), hiding spots,
  CATCH v1 (emergent spec: search, caps, cooldown, body-push). *Accept (debug arena):*
  scripted-input bot survives a catch via STAY and separately via wardrobe; catch resolves
  within 10s when the bot stands still; zero witnessed teleports over a 15-min soak; unit
  tests for catch start/end and hide resolution.
- **M5b — Nights 3–4 content.** Tape-cutting, work cutaway, STAY unlock + telegraphed
  hunt-freeze spend, hotline system with director windows, grandma's room + willow refusal
  (dark jingle), the horn sequence (cadence spec), N4 dawn Ian's-wish beat, mid-evening
  checkpoint. *Accept:* N0–N4 continuous.
- **M6 — Night 5 + endings.** Complicity open, altar dressing + Nikki-as-Sarah variant, Ian
  stinger, final gauntlet, bathroom sequence + **skip-distressing-scene path**, control-death
  ending (on the M4 prototype), scream-over-black, credits w/ lullaby; Polaroid thread +
  progressive "Her Side" gallery + post-credits night-select. *Accept:* full game
  start-to-credits, with and without the skip, with and without 11/11.
- **M7 — Audio/FX/UI polish.** Full stinger/silence direction pass, SHADOW broken-guarantee +
  gift system + Apologize valve tuning, retro filter + grain + exposure-dip, menus + warning
  card + all settings live, reduced-gore audit, fail-card rotation, balance pass on Section 12.
  *Accept:* full playthrough at final quality; settings persist; measurable checks — no scare
  repeats within a night, catch-telegraph ≥1.5s in logs, retry loop <5s.
- **M8 — QA & ship.** Fresh-profile full run against the built bundle; fix-list burn-down;
  performance capture; final README (controls, content notes, credit line: "an unofficial fan
  game inspired by *Obsession* (2025), written & directed by Curry Barker — not affiliated;
  support the film"); tag `v1.0.0`.

## 12. Initial tuning tables (start here, then feel-tune)

| Param | N1 | N2 | N3 | N4 | N5 |
|---|---|---|---|---|---|
| Nikki walk (m/s) | 1.0 | 1.1 | 1.2 | 1.3 | 1.4 |
| CATCH glide (m/s) | — | — | 3.8 | 4.0 | 4.4 |
| Attention-call window (s) | 25 | 22 | 20 | 17 | 15 |
| Attention calls per evening | 2 | 3 | 3 | 4 | 5 |
| SHADOW appearances (3AM) | 2 | 3 | 3 | 4 | scripted |
| SHADOW guarantee-break budget | 0 | 0 | 1 | 1 | 1 |
| STAY duration (s) | — | — | 45 | 30 | 15 |
| D decay (per s) | 0.4 | 0.45 | 0.5 | 0.6 | 0.7 |
| J witnessed-betrayal | +35 | +35 | +40 | +45 | +45 |
| Director event gap (s) | 90 | 75 | 60 | 50 | scripted |
| Face/degradation stage | 0 | 0→1 | 1 | 2→3 | 3 |
| Night time budget (min) | 4–5 | 6–7 | 8–9 | 10–12 | 7–8 |

Player: walk 2.2, sprint 3.4, crouch 1.1 (m/s). Perception & noise radii per 4.3. J fairness
caps and checkpoint clamps per 4.3/4.9 (not per-night).

## 13. Testing & verification playbook

- `npm run test` — vitest: Nikki FSM transition table, meter math + J-caps + checkpoint
  clamps, save round-trip (every payload field, incl. `stayHuntUsed` and persistent props),
  night-config schema, A* pathing on the graph, director no-repeat rule, sequencer step
  execution order.
- `npm run smoke` — Playwright (preinstalled Chromium) against `vite preview` + `?debug=1`:
  boot → warning card click (must unlock audio) → menu → new game → prologue via `__debug` →
  phase transitions assert → Esc/pause/resume/look assert → zero console errors; screenshots
  of key beats to `shots/` (gitignored).
- Soak scripts (debug API): 10-min ambient soak (M3) and 15-min catch soak (M5a) asserting
  zero witnessed teleports and bounded catch durations.
- Manual feel checklist per milestone: 60fps, subtitle timing readable, fail-retry loop <5s,
  every fail preceded by a legible telegraph.

## 14. Legal, content & safety notes

- **Honest legal posture:** this is an **unofficial, non-commercial, derivative fan work** —
  a cross-medium adaptation that exists at the rights-holder's tolerance. Mitigations, all
  mandatory: the game's own mark is **STAY** (the film's title appears only descriptively in
  the lockup "an unofficial fan game inspired by *Obsession* (2025)"); no monetization, no
  storefront sales, no donations; no film footage, stills, audio, music, or script material
  beyond the three whitelisted lines (9); no actor likenesses (all characters are generic
  stylized low-poly figures — Nikki is NOT modeled on Inde Navarrette); prominent disclaimer
  in README, boot, and credits: "Unofficial fan game inspired by *Obsession* (2025), written
  and directed by Curry Barker. Not affiliated with or endorsed by the filmmakers, Focus
  Features, or NBCUniversal. Support the film." **Takedown-compliant by policy** — if the
  rights-holder objects, it comes down, no argument. Public hosting is the owner's decision,
  not the build agent's: the agent builds; the user decides where/whether to publish
  (recommend keeping distribution low-key while the film is in active theatrical/home-video
  marketing).
- **Content warning card at boot (mandatory, must be acknowledged; wording must be honest):**
  intense horror themes; stalking and coercive control; animal death (depicted, non-graphic)
  and implied harm to an animal's remains; blood; self-harm (aftermath only); **a sequence
  depicting suicide by overdose, partially player-controlled — a skip option is offered in
  chapter 5 and in settings**; loss of player control. Include a real helpline pointer ("If
  you or someone you know is struggling: call or text **988** (US) or your local crisis
  line"). N5's night card repeats a short just-in-time note (3).
- **Taste rules baked into the design:** the sexual-coercion element of the film is *excluded*
  entirely; Sarah's death is heard, never shown; Nikki's self-harm is aftermath-only (wound
  stages), never depicted as an act; the finale's overdose is stylized (no close-ups beyond
  the hold-prompt), skippable, and the "reduced gore" toggle removes blood decals and Stage-3
  blood texturing. No photosensitive strobing (all light changes ≥100ms eased).

## 15. Stretch goals (only after M8 ships) & explicit cut list

- Stretch: gamepad support; NG+ (SHADOW guarantee-break budget doubles, gift system inverts);
  speedrun timer.
- Cut (do not build): any second walkable location, visible Ian/Sarah models, player weapons,
  dynamic dialogue trees, TTS/voice acting, multiplayer, level randomizer, photoreal renderer
  swap, VR, and the previously-floated "Alternate Cut" ending (the film's scrapped darker
  ending is Nikki's suicide — reward-framing it is unacceptable; cut entirely).

---

*Plan version 1.1 — grounded in verified deep research on the film (Section 1) and revised
against a three-lens adversarial review (buildability, horror design, fidelity/legal/safety).
Canon ambiguities are flagged in 1.9; where the film is deliberately ambiguous, the game stays
ambiguous. The one inviolable lore rule: Nikki can never kill Bear (1.2, 4.10). Build order is
Section 11. Scope is law: Section 2.4 and Section 15.*
