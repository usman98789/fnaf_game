// All written content. Original writing in the film's voice (plan §9).
// Whitelisted near-verbatim homages ONLY: the fail card variant, "...it's behind you",
// and "IT'S NOT ME!" — everything else is original.

export interface ThreadMsg {
  me?: boolean;
  text: string;
}
export interface Thread {
  name: string;
  betrayal?: boolean;
  msgs: ThreadMsg[];
}

export const THREADS: Record<string, Thread> = {
  group_n0: {
    name: 'TRIVIA CREW',
    msgs: [
      { text: 'IAN: ok but who ordered a water at a BAR' },
      { text: 'IAN: a WATER, bear' },
      { me: true, text: 'i panicked' },
      { text: 'SARAH: leave him alone lol' },
      { text: 'IAN: nikki literally asked if you like her. to your face. and you said—' },
      { text: 'IAN: and i quote. "no. freaky nikki, right?"' },
      { text: 'IAN: incredible. ten out of ten. no notes' },
      { me: true, text: 'stop' },
      { text: 'SARAH: is she ok? she left fast' },
      { text: 'IAN: she blocked the group i think lol' },
      { me: true, text: 'is she serious' },
      { text: 'IAN: dude what did you expect' },
    ],
  },
  ian_reveal: {
    name: 'IAN',
    betrayal: true,
    msgs: [
      { text: 'ok so. weird thing. you know how nikki said her dad is dying?' },
      { text: 'i called him. for the fantasy league thing. he answered from a golf course' },
      { text: 'he sounded fantastic, bear' },
      { text: 'also like. i shouldnt say this. but sarah told me nikki said you were basically a little brother to her. like two weeks ago' },
      { text: 'so this whole thing is kind of. fast? right?' },
      { text: 'im not saying anything. im just saying' },
      { me: true, text: 'ok' },
      { text: 'ok?? thats it???' },
    ],
  },
  sarah_n4: {
    name: 'SARAH',
    betrayal: true,
    msgs: [
      { text: 'hey. are you awake' },
      { text: 'i need to talk to you about nikki. not over text' },
      { text: "she wasn't acting right at the party. before the thing with the bottle even" },
      { text: "im parked outside. i know it's late" },
      { text: 'come outside. please.' },
    ],
  },
  ian_wish: {
    name: 'IAN',
    msgs: [
      { me: true, text: 'ian i need you to do something and not ask why' },
      { me: true, text: 'the box i gave you. say a wish out loud and snap the branch' },
      { me: true, text: 'wish that the thing i wished for is undone. EXACTLY that. word it exactly' },
      { text: 'bear it is 4 in the morning' },
      { text: 'is this about nikki. is she ok' },
      { me: true, text: 'PLEASE' },
      { text: 'ok ok. fine. watch this. "i wish for a billion dollars"' },
      { text: '…' },
      { text: 'bear' },
      { text: 'BEAR' },
      { text: 'there is money coming out of my CEILING' },
      { text: 'i believe you. ok. i believe you. dont do anything. omw tomorrow' },
    ],
  },
  ian_n5: {
    name: 'IAN',
    msgs: [
      { text: "i'm outside. i brought the box." },
      { text: "we'll fix this. i promise" },
      { text: 'also i brought you a duffel bag of money. that part is unrelated' },
    ],
  },
};

export const BARKS = {
  call1: ['Bear? …Bear?', 'Bear, where did you go?', 'Bear? I can hear the house without you in it.'],
  call2: ['BEAR. Bear. Sorry. Bear?', 'You’re somewhere. I know all the somewheres in this house.'],
  call3: ['(silence)', '(the humming has stopped)'],
  reassured: [
    'There you are. There you are, there you are.',
    'Hi. Hi. That’s all I needed. That’s all I ever need.',
    'You looked at me first that time. I’m going to remember that forever.',
  ],
  mealDone: ['You ate all of it. I watched. I’m so happy.', 'I’ll make you something new every single day. Forever and ever.'],
  mealIgnored: ['You didn’t even try it. That’s fine. That’s fine. I’ll make it again. I’ll make it better.'],
  betrayal: [
    'What are you reading, love?',
    'Your face went somewhere else just then. Where did it go?',
    'Who is more important than me? Say the name. I just want to hear the name.',
  ],
  stayExpire: ['I stayed. Did you see how well I stayed?', 'I did it. I did the staying. Now I get to be near you again.'],
  stayGiggle: ['(a giggle, from somewhere close)'],
  catchStart: ['Don’t run. It makes me love you FASTER.', 'You always walk away and I always follow. That’s us. That’s our thing.'],
  catchBreak: ['(she stops. her hands are shaking.)', '(from very far away, very small: “run.”)'],
  apologize: ['Okay. Okay okay okay. You’re sorry. Say the part where you need me again.'],
};

export const FAIL_CARDS = [
  'this is exactly what you wished for.',
  'she will never, ever leave.',
  'you don’t get to be the victim here.',
];

// The 11 Polaroids — the real Nikki's handwriting on the backs (Her Side gallery).
export const POLAROIDS: { id: string; night: number; back: string }[] = [
  { id: 'p1', night: 1, back: 'this is the first one i could write. my hand did it while she made him dinner. — n' },
  { id: 'p2', night: 1, back: 'i watched myself lie about my dad. i screamed the whole time. nothing came out. — n' },
  { id: 'p3', night: 2, back: 'she knows everything i know. she loves him with everything i have. none of it is mine. — n' },
  { id: 'p4', night: 2, back: 'when he sleeps she stands in the corner and i stand in her. — n' },
  { id: 'p5', night: 3, back: 'NOT ME. NOT ME. NOT ME. NOT ME.' },
  { id: 'p6', night: 3, back: 'she has to do what you say. tell her to stay. it’s the only door i can open for you. — n' },
  { id: 'p7', night: 3, back: 'i made his lunch today. i can’t write what she put in it. i can’t. — n' },
  { id: 'p8', night: 4, back: 'the phone number on the box works. i heard him tell you what i am now. — n' },
  { id: 'p9', night: 4, back: 'i saw sarah through my own eyes tonight. tell her to run. tell her PLEASE. — n' },
  { id: 'p10', night: 5, back: 'it only works once. i’m sorry. i’m so sorry. — n' },
  { id: 'p11', night: 5, back: 'if you end it, i wake up in a house full of what she did with my hands. do it anyway. — n' },
];

export const HOTLINE: { who: string; text: string; hold?: number }[] = [
  { who: 'rep', text: 'One Wish Willow customer care. This call may be monitored for quality assurance.' },
  { who: 'rep', text: 'Uh-huh. The love one. We get the love one a lot.' },
  { who: 'rep', text: 'Alterations aren’t something we offer. Refunds aren’t something we offer either.' },
  { who: 'rep', text: 'Your wish concludes when you do, sir. That’s the whole design. It’s on the box.' },
  { who: 'rep', text: 'Just because you chose this for her doesn’t make it less real. For her, I mean.' },
  { who: 'rep', text: 'Would you like to speak with her? The real one. She’s right here. She’s always right here.', hold: 3.4 },
  { who: 'nikki', text: '(screaming — from somewhere with no walls, no floor, no door)', hold: 3.2 },
  { who: 'rep', text: 'Is there anything else I can help you with today?' },
];

export const CREDITS_TEXT = [
  'STAY',
  '',
  'an unofficial fan game inspired by',
  'OBSESSION (2025)',
  'written & directed by Curry Barker',
  '',
  'not affiliated with or endorsed by the filmmakers,',
  'Focus Features, or NBCUniversal',
  '',
  'SUPPORT THE FILM',
  '',
  'if you or someone you know is struggling:',
  'call or text 988 (US) or your local crisis line',
  '',
  'she was in there the whole time.',
];
