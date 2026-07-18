import { S, type Step } from '../systems/sequencer';
import type { NightDef } from '../systems/night';
import { flag, setFlag, type G } from '../core/types';
import { POLAROIDS, HOTLINE } from './dialogue';

// All six nights (plan §3), authored as sequencer data. Each phase's enter() is
// idempotent so Smother retries restore a sane world state.

const card = (num: string, title: string, note = ''): Step[] => [
  S.do((g) => g.ui.nightCard(num, title, note)),
  S.wait(3.6),
  S.do((g) => g.ui.hideNightCard()),
];

function begin(g: G): void {
  g.ui.fadeTo(1, 0);
  g.player.inputLocked = true;
  g.player.moveLocked = false;
  g.player.hidden = null;
  g.seq.abort();
  g.ui.hideFailCard();
  g.flags.delete('secretActive');
  g.flags.delete('carryingBetrayal');
  g.flags.delete('onCall');
  g.flags.delete('callWitnessed');
  g.flags.delete('humSuppressed');
  g.phone.close(g);
  applyPersistent(g);
}

function applyPersistent(g: G): void {
  for (const k of Object.keys(g.save.persistentProps)) {
    if (k.startsWith('photo_down_')) g.world.photoFaceDown(parseInt(k.slice(11), 10));
  }
}

function collectPolaroid(g: G, id: string): void {
  if (!g.save.polaroids.includes(id)) g.save.polaroids.push(id);
  const p = POLAROIDS.find((x) => x.id === id);
  g.audio.whisper(3, 1400);
  g.phone.openNote(g, 'POLAROID — something is written on the back', p ? p.back : '');
  g.world.removeInteractable(`pol_${id}`);
  g.night.saveCheckpoint();
}

function placePolaroid(g: G, id: string, pos: [number, number, number]): void {
  if (g.save.polaroids.includes(id)) return;
  g.world.addPropInteractable(`pol_${id}`, pos, 'TAKE THE POLAROID', 0, (gg) => collectPolaroid(gg, id), 'polaroid');
}

const fadeIn = (s = 1.5): Step[] => [S.fade(0, s)];

// ------------------------------------------------------------------ PROLOGUE
const prologue: NightDef = {
  num: 0,
  title: 'ONE WISH',
  phases: [
    {
      id: 'arrive',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('day');
        g.world.allLights(false);
        g.nikki.setPresent(false);
        g.player.teleport(4.5, 11.4, Math.PI);
        g.world.doors.get('door_back')!.locked = false; // unlocked for the burial, only tonight
        g.world.showProp('willow_porch', true);
        g.world.showProp('grave_cross', false);
        g.world.showProp('cell_phone', false);
        g.world.addPropInteractable('sandy_body', [4.0, 0.12, 1.2], 'CHECK ON SANDY', 1.2, (gg) => {
          setFlag(gg, 'foundSandy');
          gg.ui.subtitle('bear', 'The pill bottle. The lid. I left the lid loose.');
          gg.world.removeInteractable('sandy_body');
          gg.world.showProp('pills', false);
        });
        g.world.showProp('pills', true);
        const pills = g.world.props.get('pills')!;
        pills.position.set(3.6, 0.1, 1.2);
      },
      steps: (g) => [
        ...fadeIn(2),
        ...card('PROLOGUE', 'ONE WISH'),
        S.unlock(),
        S.do((gg) => gg.ui.hud(true)),
        S.sub('bear', '(Practice it. "Nikki — I like you." Four words. You had one job at that bar tonight.)'),
        S.objective('Go inside'),
        S.until((gg) => gg.player.pos.z < 9.6, 120),
        S.sub('bear', '(Grandma’s house still smells like her. My house now. Still hers.)'),
        S.objective('Sandy usually comes running'),
        S.until((gg) => flag(gg, 'foundSandy'), 300),
        S.wait(1.5),
        S.sub('bear', '(No. No, no, no. Sandy.)'),
        S.objective('Bury her in the backyard'),
        S.do((gg) => {
          gg.world.addPropInteractable('grave', [3, 0.15, -1.6], 'BURY SANDY', 3, (g3) => {
            setFlag(g3, 'buried');
            g3.world.showProp('grave_cross', true);
            g3.world.removeInteractable('grave');
          });
        }),
        S.until((gg) => flag(gg, 'buried'), 300),
        S.sub('bear', '(I’m sorry. I’m so sorry, girl.)'),
        S.do((gg) => {
          gg.world.setDaylight('dusk');
          gg.world.setRoomLight('living', true);
          gg.world.doors.get('door_back')!.locked = true;
          gg.world.showProp('cell_phone', true);
          const ph = gg.world.props.get('cell_phone')!;
          ph.position.set(2.2, 0.86, 8.55);
          gg.world.register({
            id: 'cell_phone',
            obj: ph,
            verb: 'READ YOUR PHONE',
            hold: 0,
            enabled: true,
            distance: 2,
            onDone: (g3) => g3.phone.openThread(g3, 'group_n0'),
          });
        }),
        S.objective('Your phone won’t stop buzzing'),
        S.until((gg) => flag(gg, 'read_group_n0'), 300),
        S.until((gg) => !gg.phone.open, 60),
        S.sub('bear', '(“Freaky Nikki.” I said it to her face. Because Ian laughed. Because I’m a coward.)'),
        S.do((gg) => {
          gg.world.setDaylight('night');
          gg.world.enable('willow_porch', true);
          gg.world.register({
            id: 'willow_porch',
            obj: gg.world.props.get('willow_porch')!,
            verb: 'OPEN THE ONE WISH WILLOW',
            hold: 0,
            enabled: true,
            distance: 2,
            onDone: (g3) => setFlag(g3, 'boxOpen'),
          });
        }),
        S.objective('The box from the crystal shop is on the porch'),
        S.until((gg) => flag(gg, 'boxOpen'), 400),
        S.sub('note', '“ONE WISH WILLOW — Crack! You only get ONE WISH.” A dry little branch on a paper bed.'),
        S.sub('note', 'Fine print: no time manipulation. No resurrection. No immortality. No additional wishes.'),
        S.do((gg) =>
          gg.world.enable('willow_porch', true, 'SNAP IT', 2, (g3) => setFlag(g3, 'snapped'))
        ),
        S.until((gg) => flag(gg, 'snapped'), 300),
        S.lock(true),
        S.sub('bear', '“I wish Nikki Freeman loved me more than anyone in the whole f***ing world.”', 3.2),
        S.do((gg) => {
          gg.audio.snap();
          gg.world.enable('willow_porch', false);
          gg.world.showProp('willow_porch', false);
        }),
        S.do((gg) => gg.audio.jingle('clean', 0.5)),
        S.wait(5),
        S.sub('', '(silence. the porch light hums. nothing is different.)'),
        S.wait(2.5),
        S.do((gg) => gg.audio.knock(3)),
        S.sub('', '(knocking.)'),
        S.wait(1.8),
        S.fade(1, 1.2),
      ],
    },
  ],
};

// ------------------------------------------------------------------ NIGHT 1
const night1: NightDef = {
  num: 1,
  title: 'SOMETHING BEHIND YOU',
  phases: [
    {
      id: 'evening',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('living', true);
        g.world.setRoomLight('kitchen', true);
        g.player.teleport(4.2, 8.8, Math.PI);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 0, walkSpeed: 1.0, dDecay: 0.4, jBetrayal: 35, anchors: ['couch', 'kitchen_c', 'living_c'] }, g);
        g.nikki.placeAt(4.2, 10.9, Math.PI);
        g.nikki.setState('scripted');
        g.world.openDoorSilent('door_front', false);
        placePolaroid(g, 'p2', [1.4, 0.1, 7.9]);
      },
      steps: (g) => [
        ...fadeIn(1),
        S.do((gg) => gg.ui.hud(true)),
        S.do((gg) => gg.world.openDoorSilent('door_front', true)),
        S.lookAt(4.2, 1.55, 10.9, 1.2),
        S.sub('nikki', 'Hi. Hi, Bear. Can I come in? I know it’s late. I know.'),
        S.sub('nikki', 'It’s my dad. He’s sick. He’s really sick, and I didn’t want to be alone, and I thought of you first.'),
        S.sub('bear', '(She thought of me first.)'),
        S.do((gg) => {
          gg.nikki.computePath(gg, 'living_c');
        }),
        S.until((gg) => gg.nikki.scriptedWalkTo(gg, 'living_c'), 20),
        S.do((gg) => gg.world.openDoorSilent('door_front', false)),
        ...card('NIGHT 1', 'SOMETHING BEHIND YOU'),
        S.unlock(),
        S.do((gg) => {
          gg.nikki.setState('doting');
          gg.director.start({ eventGap: 90, callCount: 2, callWindow: 25, shadowBudget: 2, guaranteeBreaks: 0 });
        }),
        S.objective('Make up the couch for her'),
        S.do((gg) =>
          gg.world.register({
            id: 'couch_setup',
            obj: gg.world.props.get('couch')!,
            verb: 'MAKE UP THE COUCH',
            hold: 2,
            enabled: true,
            distance: 2.2,
            onDone: (g3) => setFlag(g3, 'couchMade'),
          })
        ),
        S.until((gg) => flag(gg, 'couchMade'), 400),
        S.do((gg) => gg.world.enable('couch_setup', false)),
        S.objective('Fetch a blanket from the hallway closet'),
        S.do((gg) =>
          gg.world.addPropInteractable('blanket', [0.4, 1.0, 4.6], 'TAKE THE BLANKET', 0, (g3) => {
            setFlag(g3, 'blanket');
            g3.world.removeInteractable('blanket');
            // the first "she was not there a second ago"
            g3.nikki.placeAt(2.6, 4.9, Math.PI);
            g3.nikki.facePlayer(g3);
          })
        ),
        S.until((gg) => flag(gg, 'blanket'), 400),
        S.sub('', '(she is in the hallway. she is half a step too close. she is smiling.)'),
        S.sub('nikki', 'You’re so good to me. You’ve always been so good to me.'),
        S.objective('Say goodnight'),
        S.do((gg) => {
          setFlag(gg, 'nikkiInteractOverride');
          gg.world.enable('nikki', true, 'SAY GOODNIGHT', 0, (g3) => setFlag(g3, 'goodnight'));
        }),
        S.until((gg) => flag(gg, 'goodnight'), 400),
        S.do((gg) => {
          gg.flags.delete('nikkiInteractOverride');
          gg.world.enable('nikki', false);
          gg.director.stop();
        }),
        S.lock(true),
        S.closeup(0, 2.2, false, 0.4),
        S.sub('nikki', 'Goodnight, Bear. I’ll be right here. I’ll be right here the whole time.'),
        S.fade(1, 1.5),
      ],
    },
    {
      id: 'threeAM',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.player.teleport(12.4, 8.2, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 0, anchors: ['kitchen_c'] }, g);
        g.nikki.placeAt(0.9, 2.6, Math.PI); // kitchen, facing away
        g.nikki.setState('scripted');
        g.world.showProp('memorial', true);
        placePolaroid(g, 'p1', [4.6, 0.42, 3.15]);
        setFlag(g, 'humSuppressed');
      },
      steps: (g) => [
        ...fadeIn(2),
        S.sub('', '3:12 AM'),
        S.unlock(),
        S.do((gg) => gg.audio.droneStart()),
        S.objective('She’s not on the couch. Find her.'),
        S.do((gg) => {
          gg.flags.delete('humSuppressed');
          gg.audio.humStart();
        }),
        S.until((gg) => gg.world.roomAt(gg.player.pos.x, gg.player.pos.z)?.id === 'kitchen', 400),
        S.sub('', '(candles. the cat bowl. she has arranged everything of Sandy’s in a circle on the floor.)'),
        S.sub('nikki', 'She shouldn’t be in the trash, Bear. Family shouldn’t be in the trash.'),
        S.sub('bear', '(I never told her about Sandy.)'),
        S.objective('Kneel with her'),
        S.do((gg) => {
          setFlag(gg, 'nikkiInteractOverride');
          gg.world.enable('nikki', true, 'KNEEL WITH HER', 2, (g3) => setFlag(g3, 'knelt'));
        }),
        S.until((gg) => flag(gg, 'knelt'), 400),
        S.do((gg) => {
          gg.flags.delete('nikkiInteractOverride');
          gg.world.enable('nikki', false);
          gg.audio.humStop();
        }),
        S.lock(true),
        S.closeup(0, 3.2, true, 0.35),
        S.sub('nikki', 'She’s watching us. Isn’t that nice? Everyone I love in one r—', 2.2),
        S.do((gg) => gg.audio.shriek(1.4)),
        S.closeup(0, 1.6, true, 0.1),
        S.sub('nikki', '…it’s behind you', 2.4),
        S.do((gg) => {
          gg.audio.droneStop();
        }),
        S.fade(1, 0.4),
        S.wait(1.5),
        S.sub('', 'DAWN', 2),
      ],
    },
  ],
};

// ------------------------------------------------------------------ NIGHT 2
const night2: NightDef = {
  num: 2,
  title: 'HONEYMOON',
  phases: [
    {
      id: 'evening',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('living', true);
        g.world.setRoomLight('kitchen', true);
        g.world.setRoomLight('bedroom', true);
        g.player.teleport(11, 8, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg(
          { stage: 1, walkSpeed: 1.1, dDecay: 0.45, jBetrayal: 35, anchors: ['kitchen_c', 'couch', 'living_c'] },
          g
        );
        g.nikki.teleportToNode(g, 'kitchen_c');
        g.nikki.setState('doting');
        g.world.showProp('memorial', false);
        g.world.showProp('cell_phone', false);
        placePolaroid(g, 'p4', [13.5, 0.1, 6.4]);
      },
      steps: (g) => [
        ...fadeIn(1.5),
        ...card('NIGHT 2', 'HONEYMOON', 'days fly off the calendar. she lives here now.'),
        S.unlock(),
        S.do((gg) => {
          gg.ui.hud(true);
          gg.audio.droneStart();
          gg.director.start({ eventGap: 75, callCount: 3, callWindow: 22, shadowBudget: 3, guaranteeBreaks: 0 });
          gg.nikki.offerMeal(gg);
        }),
        S.objective('Eat what she made you'),
        S.until((gg) => gg.save.D > 80 || gg.save.J > 20, 90),
        S.sub('nikki', 'Rate my smile. Honestly. On a scale of loving-you to loving-you-the-most.'),
        S.lock(true),
        S.closeup(1, 2.6, false, 0.9),
        S.sub('bear', '(There is no right answer to that. There is no right anything to that.)'),
        S.unlock(),
        S.objective('Find your phone. She “tidied” it somewhere.'),
        S.do((gg) => {
          gg.world.addPropInteractable('drawer_phone', [2.0, 0.9, 0.65], 'SEARCH THE DRAWER', 1.2, (g3) => {
            g3.audio.drawer();
            setFlag(g3, 'phoneFound');
            g3.world.removeInteractable('drawer_phone');
            g3.ui.subtitle('bear', '(3% battery. She let it die. Or it screamed itself to death in here.)');
            g3.world.register({
              id: 'cell_phone2',
              obj: g3.world.props.get('cell_phone')!,
              verb: 'READ IAN’S TEXTS',
              hold: 0,
              enabled: true,
              distance: 20,
              onDone: () => {},
            });
            g3.world.showProp('cell_phone', false);
          });
          placePolaroid(gg, 'p3', [1.6, 0.9, 0.65]);
        }),
        S.until((gg) => flag(gg, 'phoneFound'), 400),
        S.objective('Read Ian’s thread — somewhere she can’t see you'),
        S.do((gg) => {
          gg.world.enable('cell_phone2', false);
          gg.phone.openThread(gg, 'ian_reveal', 90);
        }),
        S.until((gg) => flag(gg, 'read_ian_reveal') && !gg.phone.open, 200),
        S.sub('bear', '(Her dad plays golf. She called me a little brother. Two weeks ago.)'),
        S.sub('bear', '(I knew. Under everything, I knew. And I’m not going to do anything about it.)'),
        S.objective('Go to bed'),
        S.do((gg) => {
          gg.world.enable('bed', true, 'GO TO BED', 1.5, (g3) => setFlag(g3, 'sleepN2'));
        }),
        S.until((gg) => flag(gg, 'sleepN2'), 400),
        S.do((gg) => {
          gg.world.enable('bed', false);
          gg.director.stop();
          gg.audio.droneStop();
        }),
        S.fade(1, 1.5),
      ],
    },
    {
      id: 'threeAM',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.player.teleport(12.4, 8.2, Math.PI * 0.75);
        g.player.moveLocked = true;
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 1 }, g);
        g.nikki.setState('scripted');
        g.nikki.placeAt(13.4, 6.5, 0);
        setFlag(g, 'humSuppressed');
      },
      steps: (g) => [
        S.fade(0, 2),
        S.do((gg) => gg.player.inputLocked = false),
        S.sub('', '(you wake. the room has a shape in it that the room does not have.)'),
        S.wait(4),
        S.fade(1, 0.8),
        S.do((gg) => gg.nikki.placeAt(12.9, 7.0, 0)),
        S.fade(0, 1.2),
        S.sub('', '(closer. you never see her move. she only moves when you blink.)'),
        S.wait(3.5),
        S.fade(1, 0.8),
        S.do((gg) => gg.nikki.placeAt(12.5, 7.6, 0)),
        S.fade(0, 1.2),
        S.wait(2.5),
        S.fade(1, 0.6),
        S.lock(true),
        S.closeup(1, 5.2, true, 0.3),
        S.sub('nikki', 'i’m sorry i’m sorry i’m sorry. you weren’t supposed to see the crying. she doesn’t like the crying.', 4),
        S.sub('nikki', 'I love you so, so, so, so much, Bear. More than anyone in the whole world. That’s the size of it. That’s exactly the size of it.', 4.5),
        S.fade(1, 0.5),
        S.wait(1),
        S.sub('', 'DAWN', 2),
      ],
    },
  ],
};

// ------------------------------------------------------------------ NIGHT 3
const night3: NightDef = {
  num: 3,
  title: 'STAY',
  phases: [
    {
      id: 'morning',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('day');
        g.world.allLights(false);
        g.player.teleport(11, 8, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 1, walkSpeed: 1.2, dDecay: 0.5, jBetrayal: 40 }, g);
        g.nikki.placeAt(2.2, 8.4, 0); // asleep on the couch
        g.nikki.setState('scripted');
        g.nikki.model.gait = 'statue';
        const front = g.world.doors.get('door_front')!;
        front.taped = true;
        g.world.showProp('tape_front', true);
        setFlag(g, 'nikkiAsleep');
        setFlag(g, 'humSuppressed');
        g.flags.delete('wokeNikki');
        g.flags.delete('tapeCut');
        placePolaroid(g, 'p7', [0.5, 0.3, 5.4]);
      },
      steps: (g) => [
        ...fadeIn(2),
        ...card('NIGHT 3', 'STAY', 'your shift starts in twenty minutes.'),
        S.unlock(),
        S.sub('bear', '(The door. She taped the door. All of it. And the knife block is empty.)'),
        S.objective('Find something to cut the tape — quietly. She’s asleep.'),
        S.do((gg) => {
          gg.world.register({
            id: 'boxcutter',
            obj: gg.world.props.get('boxcutter')!,
            verb: 'TAKE THE BOX CUTTER',
            hold: 0,
            enabled: true,
            distance: 2,
            onDone: (g3) => {
              setFlag(g3, 'cutter');
              g3.world.showProp('boxcutter', false);
              g3.world.enable('boxcutter', false);
            },
          });
          gg.world.showProp('boxcutter', true);
        }),
        S.until((gg) => flag(gg, 'cutter'), 400),
        S.objective('Cut the tape off the front door — slowly'),
        S.do((gg) => {
          gg.world.enable('door_front', true, 'CUT THE TAPE', 4.5, (g3) => {
            setFlag(g3, 'tapeCut');
            const front = g3.world.doors.get('door_front')!;
            front.taped = false;
            g3.world.showProp('tape_front', false);
            g3.world.enable('door_front', true, 'OPEN', 0, (g4) => g4.world.tryDoor(g4, 'door_front'));
          });
          // cutting is loud: pulse noise while holding
          const pulse = setInterval(() => {
            if (flag(gg, 'tapeCut')) {
              clearInterval(pulse);
              return;
            }
            if (gg.interactor.holding) {
              gg.audio.tapeRip(true);
              gg.player.emitNoise(4, gg.sim);
              gg.ui.noiseRing(0.6);
              setTimeout(() => gg.ui.noiseRing(0), 300);
            }
          }, 900);
        }),
        S.until((gg) => flag(gg, 'tapeCut') || flag(gg, 'wokeNikki'), 400),
        S.do((gg) => {
          if (flag(gg, 'wokeNikki') && !flag(gg, 'tapeCut')) {
            // clingy gauntlet: she wakes badly — reassure her, then finish
            gg.flags.delete('nikkiAsleep');
            gg.nikki.setState('clingy');
            gg.nikki.startCall(gg, 15);
            gg.ui.subtitle('nikki', 'You’re LEAVING? While I was ASLEEP?');
          }
        }),
        S.until((gg) => flag(gg, 'tapeCut'), 400),
        S.do((gg) => gg.flags.delete('nikkiAsleep')),
        S.objective('Go to work'),
        S.until((gg) => gg.player.pos.z > 10.4, 300),
        S.lock(true),
        S.fade(1, 0.8),
      ],
    },
    {
      id: 'cutaway',
      enter: (g) => {
        begin(g);
        g.nikki.setPresent(false);
        setFlag(g, 'humSuppressed');
      },
      steps: () => [
        S.wait(1),
        S.sub('', 'AT WORK', 2.5),
        S.do((g) => g.audio.phoneVoice(8)),
        S.sub('', '(register noise. Carter laughing at his own joke. a normal day. your lunchbox is heavier than usual.)', 4),
        S.do((g) => g.audio.phoneVoice(5)),
        S.sub('', '(you unzip it at the counter. there’s a note in her handwriting. you take a bite while you unfold it.)', 4.5),
        S.wait(1.2),
        S.do((g) => g.audio.retch()),
        S.sub('', '(you do not finish reading the note. you do not finish anything, ever again, that comes out of that lunchbox.)', 4.5),
        S.wait(1.5),
      ],
    },
    {
      id: 'statue',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('dusk');
        g.world.allLights(false);
        g.world.setRoomLight('living', true);
        g.player.teleport(4.5, 11.4, Math.PI);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 1, stayDuration: 45, anchors: ['living_c', 'kitchen_c'] }, g);
        g.nikki.placeAt(4.2, 9.3, Math.PI); // exactly where you left her
        g.nikki.setState('scripted');
        g.nikki.model.gait = 'statue';
        g.world.showProp('stain_carpet', true);
        g.world.showProp('lunchbox', true);
        const lb = g.world.props.get('lunchbox')!;
        lb.position.set(4.2, 1.0, 9.0);
        setFlag(g, 'humSuppressed');
      },
      steps: (g) => [
        ...fadeIn(1.5),
        S.unlock(),
        S.sub('', '(she is exactly where you left her. she has been exactly where you left her for nine hours.)', 4),
        S.sub('', '(the carpet under her is wet. she is holding the empty lunchbox out to you. she is beaming.)', 4),
        S.objective('Take the lunchbox'),
        S.do((gg) => {
          gg.world.register({
            id: 'lunchbox',
            obj: gg.world.props.get('lunchbox')!,
            verb: 'TAKE THE LUNCHBOX',
            hold: 1.2,
            enabled: true,
            distance: 2,
            onDone: (g3) => setFlag(g3, 'tookLunchbox'),
          });
        }),
        S.until((gg) => flag(gg, 'tookLunchbox'), 300),
        S.do((gg) => {
          gg.world.enable('lunchbox', false);
          gg.world.showProp('lunchbox', false);
          collectPolaroid(gg, 'p5');
        }),
        S.until((gg) => !gg.phone.open, 60),
        S.do((gg) => collectPolaroid(gg, 'p6')),
        S.until((gg) => !gg.phone.open, 60),
        S.do((gg) => {
          gg.save.unlockedStay = true;
          gg.night.saveCheckpoint();
        }),
        S.sub('note', 'unlocked: [Q] — “STAY.” she has to do what you say. using it does something to her.', 4.5),
        S.do((gg) => {
          gg.nikki.setState('doting');
          gg.nikki.model.gait = 'idle';
          gg.flags.delete('humSuppressed');
          gg.audio.droneStart();
          gg.director.start({ eventGap: 60, callCount: 3, callWindow: 20, shadowBudget: 3, guaranteeBreaks: 1 });
        }),
        S.objective('Rebuild Sandy’s shrine before she “helps” — try STAY'),
        S.do((gg) => {
          gg.world.showProp('memorial', true);
          gg.world.register({
            id: 'memorial_fix',
            obj: gg.world.props.get('memorial')!,
            verb: 'PUT IT BACK THE WAY IT WAS',
            hold: 6,
            enabled: true,
            distance: 2.4,
            onDone: (g3) => setFlag(g3, 'shrineFixed'),
          });
        }),
        S.until((gg) => flag(gg, 'shrineFixed'), 400),
        S.do((gg) => {
          gg.world.enable('memorial_fix', false);
          gg.director.stop();
          gg.audio.droneStop();
        }),
        S.objective('Go to bed'),
        S.do((gg) => gg.world.enable('bed', true, 'GO TO BED', 1.5, (g3) => setFlag(g3, 'sleepN3'))),
        S.until((gg) => flag(gg, 'sleepN3'), 400),
        S.do((gg) => gg.world.enable('bed', false)),
        S.fade(1, 1.5),
      ],
    },
    {
      id: 'threeAM',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.player.teleport(12.4, 8.2, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 1, catchSpeed: 3.2, stayDuration: 45 }, g);
        g.nikki.placeAt(9.9, 6.6, 0);
        g.nikki.setState('scripted');
        setFlag(g, 'humSuppressed');
      },
      steps: (g) => [
        S.fade(0, 1.5),
        S.unlock(),
        S.sub('', '3:03 AM'),
        S.sub('nikki', 'you called me it again today. at work. to SARAH. i heard it through your phone, bear.', 4),
        S.sub('nikki', 'freaky nikki freaky nikki FREAKY NIKKI—', 2.6),
        S.do((gg) => gg.nikki.startCatch(gg)),
        S.objective('Hide. Or say the word.'),
        S.until((gg) => gg.nikki.state !== 'catch', 30),
        S.do((gg) => {
          if (gg.nikki.state === 'catch') gg.nikki.forceEndCatch(gg);
        }),
        S.wait(2),
        S.sub('', '(she is in the corner now, facing the wall. her shoulders are shaking. from very far away: “run.”)', 4.5),
        S.fade(1, 1.2),
        S.sub('', 'DAWN', 2),
      ],
    },
  ],
};

// ------------------------------------------------------------------ NIGHT 4
const night4: NightDef = {
  num: 4,
  title: 'CUSTOMER SERVICE',
  phases: [
    {
      id: 'evening',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('living', true);
        g.world.setRoomLight('bath', true);
        g.player.teleport(11, 8, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg(
          {
            stage: 2,
            walkSpeed: 1.3,
            catchSpeed: 4.0,
            stayDuration: 30,
            dDecay: 0.6,
            jBetrayal: 45,
            anchors: ['bath_c', 'kitchen_counter', 'kitchen_c', 'couch'],
          },
          g
        );
        g.nikki.teleportToNode(g, 'bath_c');
        g.nikki.setState('doting');
        g.flags.delete('callDone');
        g.flags.delete('callQueue');
        placePolaroid(g, 'p8', [8.4, 0.42, 3.3]);
      },
      steps: (g) => [
        S.sub('', '(last night there was a party at Ian’s. you took her. you shouldn’t have taken her.)', 4),
        S.do((gg) => gg.audio.phoneVoice(10)),
        S.sub('', '(laughter, then no laughter. glass. and her voice, from another room, wrong: )', 3.5),
        S.do((gg) => gg.audio.shriek(1.6)),
        S.sub('nikki', 'IT’S NOT ME!', 2.5),
        ...fadeIn(2),
        ...card('NIGHT 4', 'CUSTOMER SERVICE', 'she came home with cuts on her face. she never explains.'),
        S.unlock(),
        S.do((gg) => {
          gg.ui.hud(true);
          gg.audio.droneStart();
          gg.director.start({ eventGap: 50, callCount: 4, callWindow: 17, shadowBudget: 2, guaranteeBreaks: 1 });
        }),
        S.objective('Call the number on the willow box — she must not see or hear you'),
        S.do((gg) => {
          gg.world.register({
            id: 'landline',
            obj: gg.world.props.get('landline_phone')!,
            verb: 'CALL 771-023-4567',
            hold: 1.5,
            enabled: true,
            distance: 2,
            onDone: (g3) => setFlag(g3, 'callQueue'),
          });
        }),
        S.until((gg) => flag(gg, 'callQueue'), 500),
        S.do((gg) => hotlineCall(gg)),
        S.until((gg) => flag(gg, 'callDone'), 500),
        S.checkpoint(),
        S.objective('Grandma’s room. The spare willows. Find the key.'),
        S.do((gg) => {
          gg.world.showProp('grandma_key', true);
          gg.world.register({
            id: 'grandma_key',
            obj: gg.world.props.get('grandma_key')!,
            verb: 'TAKE GRANDMA’S KEY',
            hold: 0,
            enabled: true,
            distance: 2,
            onDone: (g3) => {
              setFlag(g3, 'hasKey');
              g3.world.showProp('grandma_key', false);
              g3.world.enable('grandma_key', false);
              g3.world.doors.get('door_grandma')!.locked = false;
              g3.ui.subtitle('bear', '(Her room. I haven’t opened it since the funeral.)');
            },
          });
        }),
        S.until((gg) => flag(gg, 'hasKey'), 400),
        S.do((gg) => {
          gg.world.showProp('willow_spare1', true);
          gg.world.showProp('willow_spare2', true);
          gg.world.register({
            id: 'willow_spare1',
            obj: gg.world.props.get('willow_spare1')!,
            verb: 'TRY TO SNAP IT',
            hold: 2,
            enabled: true,
            distance: 2,
            onDone: (g3) => {
              setFlag(g3, 'triedWillow');
              g3.audio.jingle('dark', 0.4);
              g3.ui.subtitle('bear', '(It won’t break. It bends like it’s laughing at me. One per person. One per LIFE.)');
              setTimeout(() => g3.audio.shriek(0.5), 3000);
            },
          });
        }),
        S.until((gg) => flag(gg, 'triedWillow'), 400),
        S.sub('', '(somewhere in the house, she laughs at nothing.)'),
        S.objective('Go to bed'),
        S.do((gg) => gg.world.enable('bed', true, 'GO TO BED', 1.5, (g3) => setFlag(g3, 'sleepN4'))),
        S.until((gg) => flag(gg, 'sleepN4'), 400),
        S.do((gg) => {
          gg.world.enable('bed', false);
          gg.director.stop();
          gg.audio.droneStop();
        }),
        S.fade(1, 1.5),
      ],
    },
    {
      id: 'horn',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('hallway', true);
        g.player.teleport(12.4, 8.2, Math.PI / 2);
        g.nikki.setPresent(false);
        g.world.carGroup.visible = true;
        g.world.carLight.intensity = 1.2;
        const front = g.world.doors.get('door_front')!;
        front.taped = true;
        g.world.showProp('tape_front', true);
        setFlag(g, 'humSuppressed');
      },
      steps: (g) => {
        const honks: Step[] = [];
        for (let i = 0; i < 23; i++) {
          honks.push(S.wait(i % 3 === 0 ? 2.9 : 2.2));
          honks.push(
            S.do((gg) => {
              gg.audio.horn();
            })
          );
          if (i === 5) honks.push(S.do((gg) => gg.world.setRoomLight('hallway', false)));
          if (i === 11)
            honks.push(
              S.do((gg) => {
                gg.world.setRoomLight('living', false);
                gg.world.setRoomLight('bedroom', false);
              }),
              S.sub('', '(every time you look away from the blinds, another light in the house is dead.)', 3)
            );
          if (i === 17) honks.push(S.sub('', '(it doesn’t stop. it doesn’t stop. it doesn’t stop.)', 2.5));
        }
        return [
          S.fade(0, 1.5),
          S.unlock(),
          S.sub('', '3:44 AM. headlights through the blinds.'),
          S.do((gg) => {
            gg.phone.openThread(gg, 'sarah_n4');
          }),
          S.until((gg) => !gg.phone.open, 120),
          S.objective('The front door is taped again. Go to the window.'),
          S.until(
            (gg) => gg.world.roomAt(gg.player.pos.x, gg.player.pos.z)?.id === 'living' && gg.player.pos.z > 8.6,
            300
          ),
          S.lock(true),
          S.lookAt(5.2, 1.2, 13.5, 1.5),
          S.sub('', '(Sarah’s car. the dome light is on. she’s waiting for you.)', 3),
          S.do((gg) => (gg.world.carLight.intensity = 0.15)),
          S.sub('', '(the dome light goes out.)', 2.5),
          S.wait(1.5),
          ...honks,
          S.wait(4),
          S.sub('', '(silence. the kind with edges.)', 3),
          S.fade(1, 1.5),
          S.wait(1),
        ];
      },
    },
    {
      id: 'dawn',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('dusk');
        g.world.allLights(false);
        g.world.carGroup.visible = false;
        g.world.carLight.intensity = 0;
        g.player.teleport(11, 8, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 3, anchors: ['kitchen_c'] }, g);
        g.nikki.teleportToNode(g, 'kitchen_c');
        g.nikki.setState('scripted');
        g.nikki.model.gait = 'idle';
        setFlag(g, 'humSuppressed');
        placePolaroid(g, 'p9', [6.6, 0.9, 9.4]);
      },
      steps: (g) => [
        ...fadeIn(2),
        S.unlock(),
        S.sub('', '(she is in the kitchen at dawn, humming, dark to the elbows. there is a small silver revolver on the counter. she does not hide it.)', 5),
        S.objective('Ian. Ian still has his willow. Text him.'),
        S.do((gg) => {
          gg.world.register({
            id: 'cell_n4',
            obj: gg.world.props.get('desk')!,
            verb: 'TEXT IAN',
            hold: 0,
            enabled: true,
            distance: 2.2,
            onDone: (g3) => g3.phone.openThread(g3, 'ian_wish'),
          });
        }),
        S.until((gg) => flag(gg, 'read_ian_wish'), 400),
        S.do((gg) => {
          gg.audio.snap();
          setTimeout(() => gg.audio.jingle('clean', 0.2), 200);
          setTimeout(() => gg.audio.cashAvalanche(), 2000);
        }),
        S.until((gg) => !gg.phone.open, 120),
        S.sub('bear', '(A billion dollars. He wished for a billion dollars. The one wish that could have opened her cage.)', 4.5),
        S.fade(1, 1.5),
      ],
    },
  ],
};

function hotlineCall(g: G): void {
  setFlag(g, 'onCall');
  g.audio.phoneRing();
  let i = 0;
  const stepNext = (): void => {
    if (flag(g, 'callWitnessed')) {
      // she heard. the call survives, but the house knows.
      g.flags.delete('onCall');
      setFlag(g, 'callDone');
      g.ui.subtitle('rep', '…I’ll let you go, sir. Sounds like you have company.');
      return;
    }
    // tether: player must stay near the phone; wandering pauses the queue
    const far = Math.hypot(g.player.pos.x - 6.9, g.player.pos.z - 9.5) > 3;
    if (far) {
      setTimeout(stepNext, 500);
      return;
    }
    if (i >= HOTLINE.length) {
      g.flags.delete('onCall');
      setFlag(g, 'callDone');
      g.audio.drawer();
      return;
    }
    const line = HOTLINE[i++];
    if (line.who === 'rep') g.audio.phoneVoice(Math.min(9, Math.ceil(line.text.length / 9)));
    else g.audio.shriek(2.2);
    g.ui.subtitle(line.who, line.text);
    setTimeout(stepNext, (line.hold ?? Math.max(2.2, line.text.length * 0.06)) * 1000);
  };
  setTimeout(stepNext, 1600);
}

// ------------------------------------------------------------------ NIGHT 5
const night5: NightDef = {
  num: 5,
  title: 'TIL DEATH',
  phases: [
    {
      id: 'evening',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('living', true);
        g.player.teleport(11, 8, Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg(
          { stage: 3, walkSpeed: 1.4, catchSpeed: 4.4, stayDuration: 15, dDecay: 0.7, jBetrayal: 45, anchors: ['living_c'] },
          g
        );
        g.nikki.setStage(3, g, true); // the Sarah variant — hair, dress, silhouette-read only
        g.nikki.teleportToNode(g, 'living_c');
        g.nikki.setState('scripted');
        g.world.showProp('altar', true);
        g.world.swapPhotosToNikki();
        placePolaroid(g, 'p10', [7.2, 0.1, 5.2]);
      },
      steps: (g) => [
        ...card('NIGHT 5', 'TIL DEATH', 'this chapter includes a sequence depicting suicide. a skip option is offered at the bathroom door and in settings.'),
        ...fadeIn(2),
        S.unlock(),
        S.do((gg) => {
          gg.ui.hud(true);
          gg.audio.droneStart();
          gg.audio.droneIntensity(0.7);
        }),
        S.sub('', '(the living room is candles. the armchair is occupied by something wearing a dress you recognize.)', 4.5),
        S.sub('', '(and Nikki — Nikki’s hair is different. Nikki’s hair is Sarah’s hair.)', 4),
        S.sub('nikki', 'You liked her. So I can be her. I can be anyone you want. I’ll be ANYONE you want.', 4),
        S.objective('The laundry room. You need to not look at this.'),
        S.until((gg) => gg.world.roomAt(gg.player.pos.x, gg.player.pos.z)?.id === 'utility', 300),
        S.sub('', '(towels in the sink, soaked dark. car keys on the dryer, tagged with a store logo you know.)', 4.5),
        S.do((gg) =>
          gg.world.addPropInteractable('sarah_thread', [13.5, 1.1, 0.6], 'DELETE SARAH’S THREAD', 2.5, (g3) => {
            setFlag(g3, 'deleted');
            g3.world.removeInteractable('sarah_thread');
            g3.ui.subtitle('bear', '(delete. delete. you are helping her now. you understand that you are helping her now.)');
          })
        ),
        S.until((gg) => flag(gg, 'deleted'), 300),
        S.do((gg) => {
          gg.phone.openThread(gg, 'ian_n5');
        }),
        S.until((gg) => !gg.phone.open, 120),
        S.do((gg) => gg.audio.knock(2)),
        S.sub('', '(the doorbell. Ian. NO. no no no—)', 2.5),
        S.objective('The door—'),
        S.wait(2),
        S.lock(true),
        S.do((gg) => {
          gg.nikki.setState('scripted');
          gg.nikki.placeAt(4.4, 9.0, Math.PI);
        }),
        S.do((gg) =>
          gg.audio.stinger(() => {
            /* dead silence */
          })
        ),
        S.wait(2.0),
        S.sub('', '(through the peephole: Ian’s shape. and crossing the porch light, hers.)', 2.6),
        S.wait(0.7),
        S.do((gg) => gg.audio.gunshot()),
        S.fade(1, 0.3),
        S.wait(2),
        S.sub('', '(you do not open the door. you will never tell anyone what the sound of the money bag hitting the porch was like.)', 5),
      ],
    },
    {
      id: 'gauntlet',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.player.teleport(4.0, 8.0, -Math.PI / 2);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 3, catchSpeed: 3.4, stayDuration: 15 }, g);
        g.nikki.setStage(3, g, true);
        g.nikki.placeAt(4.4, 9.4, 0);
        g.world.showProp('altar', true);
        g.world.doors.get('door_bath')!.lockedInside = false;
        placePolaroid(g, 'p11', [10.2, 0.9, 0.6]);
      },
      steps: (g) => [
        S.fade(0, 0.8),
        S.unlock(),
        S.objective('The bathroom. Grandma’s pills. End the wish.'),
        S.do((gg) => {
          gg.nikki.startCatch(gg);
          gg.ui.subtitle('nikki', 'He was going to TAKE you. Nobody takes you. Nobody gets to have you but me.');
        }),
        S.until((gg) => gg.world.roomAt(gg.player.pos.x, gg.player.pos.z)?.id === 'bath', 120),
        S.do((gg) => {
          gg.nikki.forceEndCatch(gg);
          gg.nikki.setState('scripted');
          gg.nikki.placeAt(10.5, 4.6, 0); // right outside the bathroom door
          const bath = gg.world.doors.get('door_bath')!;
          gg.world.openDoorSilent('door_bath', false);
          bath.lockedInside = true;
          gg.audio.doorCreak();
          gg.ui.subtitle('bear', '(lock. LOCK. okay. okay. okay.)');
        }),
      ],
    },
    {
      id: 'bathroom',
      enter: (g) => {
        begin(g);
        g.world.setDaylight('night');
        g.world.allLights(false);
        g.world.setRoomLight('bath', true);
        g.player.teleport(10.6, 1.6, 0);
        g.nikki.setPresent(true);
        g.nikki.setNightCfg({ stage: 3 }, g);
        g.nikki.setStage(3, g, true);
        g.nikki.placeAt(10.5, 4.6, 0);
        g.nikki.setState('scripted');
        const bath = g.world.doors.get('door_bath')!;
        bath.lockedInside = true;
        g.world.openDoorSilent('door_bath', false);
        g.world.showProp('pills', true);
        g.world.props.get('pills')!.position.set(11.5, 0.94, 0.55);
        g.flags.delete('pillsTaken');
        g.flags.delete('mash');
      },
      steps: (g) => {
        if (g.settings.skipDistressing) return bathroomSkip();
        return [
          S.fade(0, 1),
          S.unlock(),
          S.objective('The medicine cabinet'),
          S.sub('nikki', 'Bear? Bear, the door is being silly. The door won’t let me through, Bear.', 3.5),
          S.do((gg) => {
            gg.world.register({
              id: 'pills',
              obj: gg.world.props.get('pills')!,
              verb: 'TAKE THEM ALL',
              hold: 4.5,
              enabled: true,
              distance: 2,
              onDone: (g3) => setFlag(g3, 'pillsTaken'),
            });
          }),
          S.sub('nikki', 'Whatever you’re doing in there, I forgive you. I forgive you SO MUCH.', 3.5),
          S.until((gg) => flag(gg, 'pillsTaken'), 400),
          S.do((gg) => {
            gg.world.enable('pills', false);
            gg.world.showProp('pills', false);
            gg.audio.swallow();
            gg.audio.heartbeatStart(80);
          }),
          S.sub('bear', '(all of them. the whole bottle. the wish ends when I end. that’s the rule. that’s the only rule that matters.)', 4.5),
          S.wait(2),
          S.sub('bear', '(…no. no no no I don’t want— get them OUT—)', 3),
          S.objective('PRESS [E] — GET THEM OUT'),
          S.do((gg) => setFlag(gg, 'mashCount', 0)),
          S.until((gg) => {
            if (gg.input.hit('KeyE')) {
              const c = ((gg.flags.get('mashCount') as number) ?? 0) + 1;
              gg.flags.set('mashCount', c);
              gg.audio.retch();
              if (c >= 6) return true;
            }
            return false;
          }, 7),
          // mid-purge: the SNAP — off-screen, beyond the door
          S.do((gg) => {
            gg.audio.snap();
            gg.audio.jingle('clean', 0.6);
            gg.ui.objective('');
          }),
          S.sub('', '(a snap. the cheerful little jingle. from the other side of the door.)', 3.5),
          ...endingShared(),
        ];
      },
    },
  ],
};

function bathroomSkip(): Step[] {
  // audio-over-black variant (plan §3 N5): the ending is preserved
  return [
    S.do((g) => g.ui.fadeTo(1, 0)),
    S.lock(true),
    S.sub('', '(the bathroom door locks.)', 2.5),
    S.do((g) => g.audio.drawer()),
    S.sub('nikki', 'Bear? Bear, the door is being silly. The door won’t let me through, Bear.', 3.5),
    S.do((g) => {
      g.audio.swallow();
      g.audio.heartbeatStart(80);
    }),
    S.sub('', '(a cabinet. a bottle. a decision that is also the only key that fits her cage.)', 4),
    S.sub('nikki', 'Whatever you’re doing in there, I forgive you. I forgive you SO MUCH.', 3.5),
    S.do((g) => {
      g.audio.snap();
      g.audio.jingle('clean', 0.6);
    }),
    S.sub('', '(a snap. the cheerful little jingle. from the other side of the door.)', 3.5),
    ...endingShared(),
  ];
}

function endingShared(): Step[] {
  return [
    S.lock(true),
    S.sub('bear', '(…why am I calm. why are my hands calm. why am I unlocking the door—)', 3.5),
    S.do((g) => {
      const bath = g.world.doors.get('door_bath')!;
      bath.lockedInside = false;
      g.world.openDoorSilent('door_bath', true);
      g.ui.fadeTo(0, 0.6);
    }),
    // control death: the camera stands, unlocks the door itself, and walks to her
    S.campath(
      [
        [10.6, 1.6, 1.6],
        [10.5, 1.65, 3.4],
        [10.5, 1.62, 4.4],
      ],
      6.5,
      [10.5, 1.45, 4.7]
    ),
    S.do((g) => {
      g.ui.closeupShow(3, { smile: 0.2, tears: true });
      g.audio.whisper(4, 900);
    }),
    S.sub('nikki', 'there you are. there you are. there you are. there you are.', 4),
    S.do((g) => g.ui.closeupHide()),
    S.fade(1, 3),
    S.wait(3),
    S.do((g) => g.audio.heartbeatStop()),
    S.wait(3),
    S.do((g) => g.audio.shriek(4)),
    S.sub('', '(somewhere, someone wakes up in a house full of what was done with her hands.)', 5),
    S.wait(3),
    S.do((g) => g.ui.showCredits(g)),
  ];
}

export function buildNights(): NightDef[] {
  return [prologue, night1, night2, night3, night4, night5];
}
