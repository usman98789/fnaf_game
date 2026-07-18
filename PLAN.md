# OBSESSION: STAY — First-Person Horror Fan Game

## Design Document & Agent Build Plan (v1.0)

> **Agent mission.** Build a complete, single-player, first-person 3D horror game in the browser
> (Three.js + TypeScript + Vite) adapted from the film **Obsession (2025)**, written/directed by
> Curry Barker. The player is **Bear**; the horror antagonist is **Nikki**. The game is a
> contained, ~35–50 minute experience: a prologue, five "nights" in one house, and a scripted
> finale. Everything — geometry, textures, audio — is generated procedurally in code (no
> downloaded assets, no network calls at runtime). Work milestone-by-milestone (Section 11),
> committing at each milestone with the acceptance criteria met and the smoke test green.
>
> This is an **unofficial, non-commercial fan work**. Do not copy dialogue, audio, or imagery
> from the film; write original material in its voice (Section 9, Section 14).

---

## 1. Source material bible — the film (deep-research digest)

Everything in this section was researched and cross-verified from ~90 sources. The build agent
should treat it as the canon reference and must NOT need the internet.

### 1.1 Film identity

- **Obsession (2025)** — American supernatural horror, written, directed, and edited by
  **Curry Barker** (viral micro-budget horror *Milk & Serial*, sketch duo "That's a Bad Idea").
- Cast: **Michael Johnston** (Baron "Bear" Bailey), **Inde Navarrette** (Nikki Freeman),
  Cooper Tomlinson (Ian), Megan Lawless (Sarah Harper), Andy Richter (Carter Harper).
- World premiere: TIFF Midnight Madness, Sept 5, 2025; Focus Features acquired it for ~$14.5M
  (a TIFF genre-film record); wide release May 15, 2026. ~$750K budget, ~$400M+ gross, RT ~94%.
- 108 min, rated R (strong bloody violence, grisly images, sexual content, language).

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
   into a brick braced against the steering wheel **23 times**, the horn honking with impacts.
   She then sweetly tells the paralyzed Bear *"this is exactly what you wished for"* and makes
   him help with the body; she implicitly steals boss Carter's **revolver** from the store safe.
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
| **Sarah Harper** | Friend (texts/phone only) | Boss's daughter, secret crush on Bear; the car kill (off-screen in-game, heard not seen). |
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

**OBSESSION: STAY** — a first-person domestic horror game where the monster loves you.
You are Bear. You wished her into this. Nikki is not hunting you — she wants to be *near* you,
feed you, watch you sleep, and remove every reason you might leave. Survive five nights in your
grandmother's house by managing her devotion, hiding your betrayals, exploiting her compulsive
literal obedience ("STAY"), and finally doing the one thing that ends a wish.

### 2.2 Design pillars

1. **The monster loves you.** Threat comes from proximity, attention, and jealousy — not
   patrol-and-chase. Most of the game she must NOT be trying to kill you.
2. **Scan the dark.** Film-accurate scare grammar: warm rooms, deep shadows, negative space,
   silence, and a figure that was not there a second ago.
3. **Two-faced tension loop.** Every night the player juggles *performing the relationship*
   (rituals that keep her stable) against *secretly working to escape it* (objectives that
   enrage her if witnessed).
4. **She is the victim too.** Breakthrough moments are scripted, tragic, and mechanically
   helpful — the real Nikki is the game's only ally.
5. **Small, dense, finished.** One house. One NPC. Five nights. Procedural assets. Shippable.

### 2.3 Core loop (per night phase)

Explore/do objective → Nikki calls for attention (timer) → break off, perform ritual (eye
contact + reassure / accept her gift) → return to objective before suspicion spikes → scripted
scare or breakthrough → phase ends at the bed (sleep = checkpoint) → 3AM setpiece → dawn.

Fail state at any point: her instability maxes → **the Smother** (she rushes, face fills the
screen, jingle sped-up + scream; card: *"this is exactly what you wished for."*) → retry from
phase checkpoint.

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

Each night = **Evening phase** (objectives while she's active) → **Bed** (checkpoint + wake
scare cycle) → **3AM phase** (setpiece) → **Dawn** (calendar card, save). Target 5–8 min/night.

### N0 — PROLOGUE: "One Wish" (~4 min, tutorial, golden-hour light)

- Beats: come home with a shopping bag (the willow box + necklace) → find **Sandy dead** beside
  the tipped pill bottle (quiet, no jump scare — tone-setter) → bury Sandy in the backyard
  (teaches interact/hold-interact) → evening: group text thread on Bear's phone dramatizes the
  humiliation (he denied liking her; "freaky Nikki" sent; she goes offline) → on the dark porch,
  the box in hand: hold-to-snap, Bear's wish subtitled verbatim-style (see 9) → SNAP + cheerful
  jingle → beat of silence → **knocking at the front door**. Title card.
- Teaches: move, look, interact, read notes/phone. No Nikki AI yet (she's at the door as N1 opens).

### N1 — "Something Behind You" (Nikki: Stage 0 — pristine)

- Evening: let her in (scripted); she claims her dad is dying; objectives: make up the guest
  spot, fetch a blanket, say goodnight. First **attention-call** tutorial. Her behavior: sweet,
  slightly mistimed — smiles a half-second too long, stands a half-step too close.
- 3AM: wake → she's not on the couch → find her: she's arranged a **candle-lit memorial around
  Sandy's food bowl** in the kitchen, facing away, humming the jingle → scripted kiss-recoil
  breakthrough (she whips around, terror, stares PAST the player: *"...it's behind you"*) →
  hard cut to bed. Dawn.
- Introduces: DOTING/SHADOW states, attention calls, the hum-as-telegraph.

### N2 — "Honeymoon" (Stage 0→1 — a hair unkempt)

- Card: calendar sheds days. She lives here now. Evening: domestic rituals (eat what she
  cooked; "rate my smile" prompt — every dialogue option is some flavor of wrong); secret
  objective: **find your hidden phone** (she "tidied" it away) and read Ian's texts (the
  "little brother" + dad-lie reveal) WITHOUT her witnessing (first Jealousy stealth).
- 3AM: the **corner-stand**: wake cycles — each time you wake she's closer to the bed corner,
  never seen moving (moves only while your view swings away). Final wake: her face is inches
  away filling the dark — she whispers an apology-love-monologue; breakthrough tears. Dawn.
- Introduces: Jealousy/betrayal items, wake-scare cycles, unobserved-movement rule.

### N3 — "STAY" (Stage 1; the mechanic-unlock night)

- Morning-start variant (daylight dread): the **front door is duct-taped shut**, knives gone,
  your work shift starts — objective: find the box cutter (utility room) and cut the tape
  **quietly** (noise meter; she's asleep on the couch — each rip wakes her a level) → if she
  wakes: clingy gauntlet (three attention rituals in a row while the door timer ticks).
- Leaving triggers the **work cutaway** (black screen, audio only): store chatter, lunchbox
  unzips, one bite, paper unfolds, a retch — you drive home. (The cat sandwich, heard not seen.)
- Evening return: she is a **door-statue** exactly where you left her (stain on the carpet
  below; tasteful), holding the empty lunchbox out. Inside: the **"NOT ME" Polaroid** — and a
  second note in different handwriting: *"she does what you say. tell her to stay. —n"* →
  **STAY command unlocked**.
- 3AM: first snap-hunt tutorial (short, scripted, survivable by STAY or the wardrobe). Dawn.
- Introduces: noise meter, STAY, hiding spots, first hunt.

### N4 — "Customer Service" (Stage 2 — facial wounds appear; hardest systemic night)

- Card: you both went to Ian's party. It went wrong. (Audio flashback over black: laughter
  dying, glass, her off-screen shriek, "IT'S NOT ME!") She returns wounded; she never explains.
- Evening centerpiece: **the hotline call** — the landline is in the living room; the cord
  tethers you to a 3m radius; she must not see OR hear you on the phone (she roams; you hang up
  softly to pause the call queue — FNAF-style pressure). The rep delivers the rules of 1.3 in
  deadpan (subtitled phone-voice gibberish), then: "Would you like to speak with her?" —
  distorted screaming from the handset while Nikki, across the house, lifts her head.
- Objective 2: find grandma's room key; inside: her untouched room + the **two spare willows**
  Bear bought. Try one: hold-to-snap → it refuses; a *darker* jingle variant plays; Nikki
  laughs somewhere in the house.
- 3AM: **the horn**. Headlights through the front window — Sarah's car idles at the curb, phone
  buzzing ("come outside. please."). The front door is taped again. You can only watch through
  the blinds as the dome light cuts out — then the horn: **23 honks**, arrhythmic, each with a
  wet impact, while the jingle hums behind you, closer each honk. She re-enters at dawn,
  bloodstained (Stage 3). She has a small silver revolver she doesn't hide.
- Introduces: phone-call stealth, willow lore payoff, the game's darkest scripted sequence.

### N5 — "Til Death" (Stage 3 — finale, fully scripted pressure)

- Evening: the living room is **the altar** (a seated silhouette, dress, long hair, candles —
  gore by implication only); family photos now all have Nikki's face. Ian's texts: *"i believe
  you now. i have something. omw."* → doorbell → through the peephole: Ian's shape → Nikki
  crosses frame → **pitch-rise, dead silence, descending BOOM** (heard, barely seen). 
- Final gauntlet: reach the bathroom past her (she now uses reverse-glide freely; STAY duration
  is severely reduced and she *giggles* when it expires) → lock the door → medicine cabinet →
  **hold-to-swallow** the pills (deliberately long, uncomfortable hold as she pleads through
  the door, sweet→shrill→sweet) → panic beat: mash-to-vomit prompt appears — and mid-mash, from
  beyond the door: **SNAP. The cheerful jingle.** The vomit prompt dissolves. One by one the
  player's controls die: movement locks, then interaction, until only the view remains — then
  the camera stands, unlocks the door itself, and walks to her. Embrace. Warmth. Slowing
  heartbeat. Black.
- Over black: a beat of silence — then a raw, endless scream (the real Nikki, free). Title:
  **OBSESSION**. Credits over a detuned music-box lullaby resolving, at the very end, into the
  clean jingle one last time.
- No player-facing "win/lose" framing at the end — it lands as the film does: grief, no triumph.

### Collectible thread — "NOT ME" (11 Polaroids)

Eleven hidden Polaroids across N1–N5 (mirroring the film's ~11 real-Nikki breakthroughs). Each
found Polaroid plays a 1-line whispered breakthrough. Finding all 11 unlocks **"Her Side"** on
the main menu — a gallery where the Polaroids' backs reveal the real Nikki's handwriting,
telling her imprisonment in her own words. (Cheap to build, re-centers her as the victim.)

---

## 4. Systems design

### 4.1 Player controller

- Pointer-lock mouse look (sens. setting), WASD walk 2.2 m/s, soft-sprint 3.4 m/s (no stamina
  bar; sprint is loud — see noise), crouch-toggle 1.1 m/s (quiet), eye height 1.7m, capsule
  radius 0.3m. No jump. Head-bob subtle (toggle). Interact `E` (tap) / hold-interact (radial
  fill). `Q` = STAY command (when unlocked & valid). Simple AABB/capsule collision vs. house
  colliders (no physics engine dependency; hand-rolled sweep is fine).

### 4.2 Interaction system

- Raycast from camera, 2.2m range, highlight + verb prompt ("Read", "Open", "Snap", "Reassure").
- Interactables: doors (animated yaw), drawers, notes/Polaroids (full-screen readable overlay),
  phone (text-thread UI), landline (call flow), light switches, bed (sleep), hiding spots
  (wardrobe/closet/under-bed: camera locks to slit view with breath audio), key items.
- Journal (Tab): current objective line + collected notes/Polaroids. No grid inventory.

### 4.3 Nikki — model of threat (the heart of the game)

**Two meters drive everything:**

- **Devotion `D` (0–100, decays ~0.5/s):** her satisfaction with the relationship *right now*.
  Raised by rituals: answering attention calls (+25), eating her food (+20), accepting gifts
  (+15), staying in the same room (+1/s up to cap). Low D makes her clingier (call frequency
  up, approach distance down).
- **Instability `J` (0–100, near-permanent within a night):** how close Freaky Nikki is to
  snapping. Raised by: witnessed betrayal (reading Ian/Sarah texts in her sight, holding a
  betrayal item she can see, phone call seen/heard) +35–45; refusing food/gift +10; ignoring an
  attention call +15; waking her with noise +10; STAY expiring +10; fleeing her mid-approach +8.
  Decays only 0.2/s and only while D > 60. Thresholds: **J≥40** darker ambient set, more SHADOW
  appearances; **J≥70** she shadows the player room-to-room; **J=100 → SNAP (hunt)**.

**State machine:**

| State | Behavior | Enter | Exit |
|---|---|---|---|
| `SCRIPTED` | Night-open/close vignettes, setpieces | Night script | Script done |
| `DOTING` | Domestic anchors (kitchen, couch, window), hums jingle (positional audio), head tracks player through walls ±20° error | Default | Timer/calls |
| `CLINGY` | Seeks player, stops 1.5m away, stares; issues **attention call** if unanswered | D low / timer | Ritual done → DOTING |
| `SHADOW` | Relocates to a dark corner/doorway with LOS to player; perfectly still; **teleports only when unobserved** ≥1.5s and distance >7m; vanishes if stared at >4s (gone when you blink the view away) | Director / J≥40 | Timeout |
| `STATUE` | STAY: frozen at spot; head yaw tracks; timer ticks | STAY cmd | Expiry → relocate out-of-view + J+10 |
| `BREAKTHROUGH` | Scripted: twitching, reversed micro-motion, whisper lines, drops/reveals a Polaroid | Script/collectible | Auto |
| `HUNT` | Reverse-glide pursuit 4.2 m/s; searches last-seen + hiding spots she saw you enter; kill = Smother | J=100 / script | Scripted survive (timer/hide/STAY) → J resets to 60 |

**Perception:** vision cone 100°, 9m lit / 5m dark; a "witnessed betrayal" needs the player
centered in the cone within 7m for 0.5s. Hearing: event-based radii (walk 3m, sprint 7m, door
5m, tape-rip 9m or 4m if slow-ripped, phone voice 6m). While she sleeps (N3 morning), hearing
radii ×1.5 and vision off.

**Navigation:** hand-authored waypoint graph (~35 nodes) + A*; she opens doors and **never
closes them** (unsettling and readable). Teleportation is allowed *only* under the SHADOW
unobserved rule — never in the player's view. She is never occluded-spawned within 3m of the
player.

**The unobserved-movement rule is global:** outside HUNT, Nikki prefers to move when the player
cannot see her. Implemented as: movement speed ×0.25 while in view during DOTING/CLINGY
(she drifts, uncanny), full reposition only off-view. In HUNT this inverts — she comes straight
at you, and that reversal is the scare.

### 4.4 The STAY command (signature mechanic — literal obedience)

- Unlocked N3. Valid when she's within 5m, in LOS, not in HUNT (in HUNT it works exactly
  **once per playthrough** — a scripted, chilling mid-lunge freeze; after that she giggles
  through it).
- Effect: STATUE for T seconds (N3: 45s → N4: 30s → N5: 15s). Cooldown 90s, max 3 uses/night.
- Cost: each use +10 J and a degradation flicker — using it is *doing to her what Bear does*;
  the game should make it feel powerful and gross. Her eyes never stop tracking you.

### 4.5 Attention calls (the interrupt ritual)

- On timer/low-D she calls out ("Bear? ...Bear?") with a UI-less audio cue + subtitle. Player
  has 25s (N1) → 15s (N5) to reach her and hold "Reassure" (2s of forced eye contact — the
  camera soft-locks to her face; breaking the hold early = J+8). Answering resets her patience;
  ignoring escalates: second call is shriller; third is silence — and silence means she's
  moving to you.

### 4.6 Scare director (ambient dread scheduler)

- Budget-based scheduler: every 45–90s (night-scaled) pick one unheld ambient event weighted by
  J: adjacent-room light click-off • hum relocation • a door drifts open • TV static burst •
  photo frame now face-down (persistent!) • cat-bowl scrape • whisper ("bear…") • breaker trip
  (N4+: house lights die for 20s; switch in utility room). No event repeats within a night;
  minimum 45s gap; suppressed during scripted setpieces. Jump-scare stingers are RESERVED for
  scripted beats only (film rule: don't spam; escalate).

### 4.7 Noise & light

- Noise meter (thin diegetic ring on reticle when relevant): actions emit noise events (4.3
  radii). Light: rooms have lamp states; darkness lowers her vision range but raises SHADOW
  frequency and player dread (deep fog + darker exposure). She sometimes turns lights off
  behind you (director event). Flashlight: none — the house's own lamps only (film grammar).

### 4.8 Phone & hotline systems

- **Cell phone** (readable overlay): scripted text threads per night (Ian, Sarah, group chat)
  — the game's narrative delivery. Reading specific threads flags the phone as a betrayal item
  while open.
- **Landline hotline** (N4 centerpiece): call queue with hold muzak (detuned jingle arrangement),
  rep lines subtitled over "phone-voice" (band-passed sawtooth gibberish, Peanuts-adult style).
  Hanging up pauses (doesn't reset) queue position. Being witnessed on the call = J+45.

### 4.9 Night manager, saves, difficulty

- `NightConfig` data objects drive everything (Section 12 table). Checkpoint at each phase
  boundary (evening start / bed / 3AM / dawn) → localStorage (night, phase, meters, collectibles,
  settings). "Continue" on main menu. Single difficulty; tune for tense-but-clearable by a
  first-time player.

### 4.10 Fail state — the Smother

- HUNT catch or J-maxed contact: 1.2s scripted grab — her face fills the frame (stage-appropriate
  texture), audio = jingle at 1.6× + layered shriek, smash to black:
  *"this is exactly what you wished for."* → Retry from checkpoint. Never more than ~90s of
  progress lost.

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
  (lockable, finale), interior doors free.
- **Per-night redressing (cheap, high-impact):** N1 pristine → N2 her belongings creep in +
  one photo changed → N3 tape, knives gone, carpet stain → N4 shrine-clutter, willow debris,
  wounds-era mess → N5 the altar, all photos changed, candles, cash-brick? (no — Ian's money
  never enters the house; keep it referenced in texts only).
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
- **Animation:** procedural — sine-based walk bob with per-stage distortion, idle sway,
  head-tilt curves, reach pose for rituals. **Reverse-glide** = walk cycle time-reversed +
  torso pitched 5° back + speed mismatch between bob and translation. No animation files.
- **Bear:** unseen (first-person, no body needed beyond a shadow blob); hands optional (skip —
  scope).
- **Post FX:** grain, vignette, subtle chromatic pull during high-J, exposure dip when she's
  within 4m unseen (players learn to *feel* her).

## 7. Audio direction (100% Web Audio, synthesized at runtime)

- **The Jingle (leitmotif, must be an actual melody):** music-box timbre (sine + 2 detuned
  partials, fast attack, 1.2s decay). Motif (~110 BPM, C major): `C5 E5 G5 E5 | A5 G5 E5 C5 |
  F5 E5 D5 C5` — cheerful, 4 seconds. Variants: *hum* (Nikki's positional idle — bandpassed,
  slow, occasional wrong note), *dark* (minor 3rd flattening + −35¢ drift + half-speed — the
  refused willows), *end* (clean original — Nikki's snap), *credits* (detuned lullaby resolving
  to clean).
- **Score beds:** per-phase drone — filtered brown noise + two slow-beating low sines; J-driven
  intensity (cutoff + beating rate rise with J). Silence is a deliberate state: the director
  cuts ALL beds for 8–20s before scripted scares (film rule).
- **Signature stinger** (film-accurate shape): 2s pitch-rise (band-passed saw) → **0.8s dead
  silence** → descending bass BOOM (80→30Hz sweep + noise burst). Reserve for: Ian's death,
  hunt starts, the Smother.
- **SFX synth kit:** footsteps (filtered noise taps, surface-varied), door creaks (slow saw +
  formant filter), tape-rip (granular noise burst), knocks, drawer, horn (two detuned squares —
  used exactly 23 times in N4), heartbeat (low sine thumps, finale), swallow/gag (pitched noise
  — keep restrained), the **SNAP** (short broadband crack + instant jingle).
- **Voices:** no speech. Nikki = whisper-shaped noise (bandpass 1–3kHz, envelope-per-syllable)
  under subtitles; her *shriek* = inharmonic saw cluster with fast pitch-up. Rep = low sawtooth
  mumble bursts ("phone voice") under subtitles. All dialogue is therefore subtitle-driven.
- **Mix rules:** positional audio for Nikki's hum/steps (the player's radar); master/music/SFX
  sliders; everything ducked under scripted stingers.

## 8. UI / UX

- **Boot:** content warning card (Section 14 text) → main menu (title over slow-zoom dark
  hallway render; New / Continue / Her Side (locked until 11/11) / Settings).
- **HUD:** near-zero — reticle dot, contextual verb, subtitle bar, objective toast on change,
  thin noise ring when acting. No visible meters for D/J — she IS the meter (behavior, voice,
  face stage, call frequency). (Accessibility toggle: "show tension indicators" adds subtle
  screen-edge glow.)
- **Menus:** pause (resume/objective/settings/quit), settings (sensitivity, invert-Y, FOV
  70–90, master/music/sfx volume, brightness, subtitles size, retro-filter toggle, reduced-gore
  toggle, screen-shake toggle, head-bob toggle).
- **Subtitles:** default ON, speaker-tagged (`NIKKI:` italic for whispers), max 2 lines.
- **Journal (Tab):** objective + notes/Polaroids read again.

## 9. Writing guide

- **Voice, not quotes.** Do not reproduce the film's dialogue. Write ORIGINAL lines in the
  established voice: Nikki post-wish = saccharine maximalism with repetition ("so, so, so
  much"), zero self-preservation, literalism, occasional first-person cracks ("she— *I* made
  you lunch"). Real-Nikki breakthroughs = terse, urgent, lowercase ("not me. not me. run.").
  The rep = flat bureaucratic ("Alterations aren't something we offer. Is there anything else?").
  Ian = deflecting jokes that stop being funny. Sarah = warm, careful, a little sad.
- Two permissible homage touchstones, paraphrased, not verbatim: the game-over card
  *"this is exactly what you wished for."* and the wish itself (keep Bear's wording almost
  film-exact — it's the premise — but bleep/asterisk the expletive: "more than anyone in the
  whole f\*\*\*ing world").
- Bear never speaks aloud except the wish and the STAY command. He is not redeemed by the text.
  The final card before credits: none — the scream is the statement.

## 10. Tech architecture

- **Stack:** Vite + TypeScript (strict) + three.js (latest stable) + vitest + Playwright
  (Chromium is preinstalled in this environment — launch with
  `executablePath: '/opt/pw-browsers/chromium'` if the runner asks). ESLint + Prettier.
  No other runtime deps. Static build (`vite build`) deployable to GitHub Pages/itch (set
  `base: './'`).
- **Module map:**

```
src/
  main.ts                 // boot, canvas, loop
  core/    time.ts input.ts events.ts save.ts settings.ts rng.ts
  world/   houseBuilder.ts props.ts doors.ts lights.ts colliders.ts textures.ts
  player/  controller.ts interactor.ts noise.ts
  nikki/   model.ts face.ts animator.ts brain.ts perception.ts nav.ts barks.ts
  systems/ nightManager.ts objectives.ts meters.ts director.ts phone.ts
           hotline.ts hiding.ts stay.ts subtitles.ts collectibles.ts
  audio/   engine.ts jingle.ts drones.ts stingers.ts sfx.ts voice.ts
  fx/      post.ts grain.ts retro.ts
  ui/      menu.ts hud.ts journal.ts overlays.ts credits.ts warning.ts
  data/    nights.ts dialogue.ts floorplan.ts polaroids.ts
```

- **Patterns:** one global event bus (typed); finite state machines for game flow
  (`Boot→Menu→Prologue→Night(n,phase)→Credits`) and for Nikki (4.3); all tunables in
  `data/nights.ts`; zero `Date.now()` gameplay logic (use accumulated sim time so pause works).
- **Performance budget:** ≤150 draw calls (merge static room geometry per-room), ≤120k tris,
  ≤1 shadow-casting light (prefer none — fake blob + baked-feel gradients), 60fps @1080p on
  integrated GPUs (the retro target resolution does most of the work).
- **Determinism aid:** seeded RNG for director choices (reproducible bug reports).

## 11. Milestones (execute in order; commit per milestone)

Each milestone ends with: `npm run lint && npm run test && npm run build` clean, the Playwright
smoke test green, and a commit (`M<N>: <summary>`).

- **M0 — Scaffold.** Vite+TS+three+vitest+Playwright+ESLint; canvas boots; fog + placeholder
  floor; pointer-lock FPS controller; settings/save skeleton; smoke test = page loads, canvas
  renders, zero console errors. Update README (run/build instructions + fan-work disclaimer).
- **M1 — House.** `floorplan.ts` → geometry/colliders/doors/lights per Section 5; canvas
  textures; props pass 1; walk the whole house; interactable framework (doors, switches, notes).
  *Accept:* every room reachable, collision solid, 60fps, screenshot per room.
- **M2 — Flow & phone.** Night manager (phases, checkpoints, saves), objectives + journal +
  subtitle system, cell-phone overlay w/ N0 threads, prologue playable start-to-finish
  (Sandy burial, wish snap w/ jingle audio, knock). *Accept:* N0 completable; reload resumes.
- **M3 — Nikki core.** Model + face stages + eye/head tracking; waypoint nav + A*; perception;
  FSM: DOTING/CLINGY/SHADOW (+unobserved rule) + attention calls + Smother fail; meters D/J.
  *Accept:* N1 playable with organic behavior; unit tests for FSM transitions + meters math.
- **M4 — Nights 1–2.** Full N1/N2 scripts (memorial, kiss-recoil, corner-stand wake cycles,
  hidden-phone betrayal stealth, rate-my-smile), director v1 ambient set, drone beds + hum.
  *Accept:* N0–N2 continuous play, checkpoints correct.
- **M5 — Nights 3–4.** Noise meter, tape-cutting, work cutaway, STAY (+STATUE), hiding spots,
  hunt v1, hotline system + rules delivery, grandma's room + willow refusal (dark jingle),
  horn sequence. *Accept:* N0–N4 continuous; STAY & hunt feel right at target tuning.
- **M6 — Night 5 + endings.** Altar dressing, Ian stinger, final gauntlet, bathroom sequence,
  control-death ending, scream-over-black, credits w/ lullaby; Polaroid collectible thread +
  "Her Side" gallery. *Accept:* full game start-to-credits, both with and without 11/11.
- **M7 — Audio/FX/UI polish.** Full stinger/silence direction pass, retro filter + grain +
  exposure-dip, menus + warning card + all settings live, reduced-gore audit, balance pass on
  tables (Section 12). *Accept:* full playthrough at final quality; settings persist.
- **M8 — QA & ship.** Fresh-profile full run; fix-list burn-down; performance capture;
  final README (controls, content notes, credits: "unofficial fan game based on *Obsession*
  (2025), written & directed by Curry Barker"); tag `v1.0.0`.

## 12. Initial tuning tables (start here, then feel-tune)

| Param | N1 | N2 | N3 | N4 | N5 |
|---|---|---|---|---|---|
| Nikki walk (m/s) | 1.0 | 1.1 | 1.2 | 1.3 | 1.4 |
| HUNT glide (m/s) | — | — | 3.8 | 4.0 | 4.4 |
| Attention-call window (s) | 25 | 22 | 20 | 17 | 15 |
| Calls per evening | 2 | 3 | 3 | 4 | 5 |
| SHADOW appearances (3AM) | 2 | 3 | 3 | 4 | scripted |
| STAY duration (s) | — | — | 45 | 30 | 15 |
| D decay (per s) | 0.4 | 0.45 | 0.5 | 0.6 | 0.7 |
| J witnessed-betrayal | +35 | +35 | +40 | +45 | +45 |
| Director event gap (s) | 90 | 75 | 60 | 50 | scripted |
| Face/degradation stage | 0 | 0→1 | 1 | 2→3 | 3 |

Player: walk 2.2, sprint 3.4, crouch 1.1 (m/s). Perception & noise radii per 4.3.

## 13. Testing & verification playbook

- `npm run test` — vitest: Nikki FSM transition table, meters math, save round-trip, night
  config schema, A* pathing on the graph, director no-repeat rule.
- `npm run smoke` — Playwright (preinstalled Chromium): boot → menu → new game → prologue
  interactions via injected debug API (`window.__debug`: teleport, advancePhase, setMeters) →
  assert phase transitions and zero console errors; screenshot key beats to `shots/`
  (gitignored).
- Debug tools (dev-only, stripped from build): free-cam, phase skip, meter sliders, Nikki
  state label, waypoint overlay.
- Manual feel checklist per milestone: 60fps, no Nikki teleport ever witnessed, no scare
  repeats within a night, subtitle timing readable, fail-retry loop < 5s.

## 14. Legal, content & safety notes

- **Unofficial fan work**, non-commercial, transformative; no film footage, stills, audio,
  music, or verbatim script material; no actor likenesses (Nikki's design is a generic
  stylized low-poly figure, NOT modeled on Inde Navarrette; same for all characters). Include
  in README + credits: "Unofficial fan game inspired by *Obsession* (2025), written and
  directed by Curry Barker. Not affiliated with or endorsed by the filmmakers, Focus Features,
  or NBCUniversal. Support the film."
- **Content warning card at boot (mandatory, must be acknowledged):** intense horror themes,
  stalking and coercive control, animal death (implied), blood, self-harm and suicide
  (depicted non-graphically), and loss of player control. Include a real helpline pointer
  ("If you or someone you know is struggling: dial or text **988** (US) or your local crisis
  line"). 
- **Taste rules baked into the design:** the sexual-coercion element of the film is *excluded*
  entirely; Sarah's death is heard, never shown; Nikki's self-harm is aftermath-only (wound
  stages), never depicted as an act; the finale's overdose is stylized (no pill-taking
  close-ups beyond the hold-prompt) and the "reduced gore" toggle removes blood decals and
  Stage-3 blood texturing. No photosensitive strobing (all light changes ≥100ms eased).

## 15. Stretch goals (only after M8 ships) & explicit cut list

- Stretch: gamepad support; "The Alternate Cut" second ending for 11/11 runs (the film's
  scrapped darker ending, restaged); NG+ where SHADOW rules intensify; speedrun timer.
- Cut (do not build): any second walkable location, visible Ian/Sarah models, player weapons,
  dynamic dialogue trees, TTS/voice acting, multiplayer, level randomizer, photoreal renderer
  swap, VR.

---

*Plan version 1.0 — grounded in verified deep research on the film (Section 1). Canon
ambiguities are flagged in 1.9; where the film is deliberately ambiguous, the game stays
ambiguous. Build order is Section 11. Scope is law: Section 2.4 and Section 15.*
