import { BASE_FILTER, preloadImage, randomCard, ScryfallError, seededCard } from './scryfall';
import type { CardSnapshot, Reading, SpreadId, TarotDraw } from '../types';
import { MINOR_ARCANA, rankQuery, SUITS, type MinorArcana, type Suit } from './minorArcana';

/* ------------------------------------------------------------------ */
/* The Major Arcana                                                    */
/* ------------------------------------------------------------------ */

export interface Arcana {
  name: string;
  numeral: string;
  /** Scryfall Tagger art tags whose art fits the arcana; any one of them can match. */
  tags: string[];
  keywords: { upright: string; reversed: string };
  upright: string;
  reversed: string;
}

export const MAJOR_ARCANA: Arcana[] = [
  {
    name: 'The Fool', numeral: '0', tags: ['jester', 'clown', 'cliff'],
    keywords: { upright: 'beginnings, a leap of faith', reversed: 'recklessness, a blind jump' },
    upright: 'A fresh start and a leap into the unknown. You don’t need the whole map to take the first step.',
    reversed: 'A leap taken without looking. Enthusiasm is outrunning judgment, so check your footing first.',
  },
  {
    name: 'The Magician', numeral: 'I', tags: ['wizard', 'spellcasting'],
    keywords: { upright: 'skill, willpower', reversed: 'trickery, wasted talent' },
    upright: 'Every tool you need is already in your hand. Focus your will and turn intention into action.',
    reversed: 'Talent going unused, or being used to misdirect. Be wary of sleight of hand, yours or someone else’s.',
  },
  {
    name: 'The High Priestess', numeral: 'II', tags: ['cleric', 'book'],
    keywords: { upright: 'intuition, hidden knowledge', reversed: 'secrets, ignored instincts' },
    upright: 'The answer is already in you. Listen to your intuition and to what is left unsaid.',
    reversed: 'You are tuning out your own instincts, or something is being kept from you. Get quiet and listen.',
  },
  {
    name: 'The Empress', numeral: 'III', tags: ['queen', 'empress', 'pregnant'],
    keywords: { upright: 'abundance, nurture', reversed: 'smothering, creative block' },
    upright: 'Growth that comes from care. Something you have tended is ready to flourish.',
    reversed: 'Care has tipped into smothering, or you have stopped tending yourself. Creativity is stalled, not gone.',
  },
  {
    name: 'The Emperor', numeral: 'IV', tags: ['king', 'emperor', 'throne'],
    keywords: { upright: 'structure, authority', reversed: 'rigidity, control' },
    upright: 'Structure, discipline and a firm hand. Build the framework and the rest will hold.',
    reversed: 'Control for its own sake. Rules that once protected you may now be boxing you in.',
  },
  {
    name: 'The Hierophant', numeral: 'V', tags: ['priest', 'church', 'temple'],
    keywords: { upright: 'tradition, mentorship', reversed: 'rebellion, new paths' },
    upright: 'The established way. A teacher, a tradition or a proven method has wisdom to offer.',
    reversed: 'Question the conventions. The well-worn path may not be yours to walk.',
  },
  {
    name: 'The Lovers', numeral: 'VI', tags: ['kiss', 'couple', 'hug'],
    keywords: { upright: 'union, a meaningful choice', reversed: 'disharmony, avoidance' },
    upright: 'A bond, and a choice that defines you. Choose what lines up with your values.',
    reversed: 'Something is out of alignment: a relationship, or a choice you keep putting off.',
  },
  {
    name: 'The Chariot', numeral: 'VII', tags: ['chariot', 'carriage', 'cavalry'],
    keywords: { upright: 'momentum, victory', reversed: 'scattered force, lost control' },
    upright: 'Momentum and victory through sheer will. Grab the reins and drive forward.',
    reversed: 'You are being pulled in two directions. Pick one before the wheels come off.',
  },
  {
    name: 'Strength', numeral: 'VIII', tags: ['lion'],
    keywords: { upright: 'courage, patience', reversed: 'self-doubt, brute force' },
    upright: 'Quiet courage. The gentlest touch tames the fiercest beast.',
    reversed: 'Self-doubt, or force where patience would serve you better.',
  },
  {
    name: 'The Hermit', numeral: 'IX', tags: ['lantern'],
    keywords: { upright: 'reflection, inner guidance', reversed: 'isolation, withdrawal' },
    upright: 'Step back and look inward. Your own light is enough to see the next step.',
    reversed: 'Solitude has turned into isolation. It may be time to come down the mountain.',
  },
  {
    name: 'Wheel of Fortune', numeral: 'X', tags: ['wheel', 'dice'],
    keywords: { upright: 'luck, cycles, fate', reversed: 'bad breaks, resisting change' },
    upright: 'The wheel turns. Luck is shifting, so be ready to ride the new cycle.',
    reversed: 'A run of bad breaks. Resisting the turn only makes it harder, and the wheel keeps moving.',
  },
  {
    name: 'Justice', numeral: 'XI', tags: ['scales', 'judge', 'blindfold'],
    keywords: { upright: 'fairness, truth', reversed: 'imbalance, avoidance' },
    upright: 'Cause and effect. Act with honesty and the outcome will be fair.',
    reversed: 'Something is out of balance, or accountability is being dodged. The scales will settle eventually.',
  },
  {
    name: 'The Hanged Man', numeral: 'XII', tags: ['hanging', 'noose', 'upside-down', 'bound'],
    keywords: { upright: 'surrender, new perspective', reversed: 'stalling, needless sacrifice' },
    upright: 'Pause and see it from another angle. Letting go is a move too.',
    reversed: 'Waiting has become stalling. Sacrifices made for nothing should stop.',
  },
  {
    name: 'Death', numeral: 'XIII', tags: ['skeleton', 'scythe', 'reaper'],
    keywords: { upright: 'endings, transformation', reversed: 'clinging, stagnation' },
    upright: 'An ending that clears the way. Not doom, but transformation: something must go so something new can grow.',
    reversed: 'Holding on to what is already over. The change is coming whether you let go or not.',
  },
  {
    name: 'Temperance', numeral: 'XIV', tags: ['pouring', 'goblet', 'waterfall'],
    keywords: { upright: 'balance, moderation', reversed: 'excess, imbalance' },
    upright: 'Balance and patience. Blend opposites slowly and you get something better than either.',
    reversed: 'Too much of one thing. Find the middle ground before it tips over.',
  },
  {
    name: 'The Devil', numeral: 'XV', tags: ['demon', 'devil'],
    keywords: { upright: 'temptation, attachment', reversed: 'release, breaking free' },
    upright: 'Chains of your own making. Look hard at the habits and attachments that hold you.',
    reversed: 'The chains are loosening. You are ready to walk away from what bound you.',
  },
  {
    name: 'The Tower', numeral: 'XVI', tags: ['tower', 'destruction'],
    keywords: { upright: 'upheaval, revelation', reversed: 'averted disaster, fear of change' },
    upright: 'Sudden upheaval. What was built on a false foundation comes down, and the truth is left standing.',
    reversed: 'Disaster narrowly avoided, or a collapse you keep postponing. Better to rebuild on purpose.',
  },
  {
    name: 'The Star', numeral: 'XVII', tags: ['star', 'night-sky', 'constellation'],
    keywords: { upright: 'hope, renewal', reversed: 'discouragement, faith running thin' },
    upright: 'Hope after the storm. Healing is underway, and the sky is clearing.',
    reversed: 'Faith is running thin. The light hasn’t gone out, it’s just hard to see right now.',
  },
  {
    name: 'The Moon', numeral: 'XVIII', tags: ['moon', 'wolf'],
    keywords: { upright: 'illusion, the unknown', reversed: 'clarity returning, truth surfacing' },
    upright: 'Not everything is as it seems. Trust your instincts on the unclear path.',
    reversed: 'The fog is lifting. What was hidden comes to the surface.',
  },
  {
    name: 'The Sun', numeral: 'XIX', tags: ['sun', 'sunrise'],
    keywords: { upright: 'joy, success', reversed: 'dimmed joy, temporary clouds' },
    upright: 'Joy, warmth and clear success. This is as good as the cards get.',
    reversed: 'The sun is behind a cloud, not gone. Your enthusiasm will come back.',
  },
  {
    name: 'Judgement', numeral: 'XX', tags: ['trumpet', 'resurrection', 'angel'],
    keywords: { upright: 'awakening, a calling', reversed: 'self-doubt, ignoring the call' },
    upright: 'A reckoning and a rebirth. Answer the call you have been hearing.',
    reversed: 'You hear the call but doubt yourself. Stop judging yourself so harshly and rise.',
  },
  {
    name: 'The World', numeral: 'XXI', tags: ['planet', 'globe', 'dancing', 'wreath'],
    keywords: { upright: 'completion, wholeness', reversed: 'loose ends, almost there' },
    upright: 'Completion. A cycle closes and you are whole. Celebrate, then begin again.',
    reversed: 'Nearly there, with a few loose ends left. Finish what you started before moving on.',
  },
];

export const arcanaQuery = (a: Arcana) =>
  `${BASE_FILTER} (${a.tags.map((t) => `art:${t}`).join(' or ')})`;

/* ------------------------------------------------------------------ */
/* The full deck                                                       */
/* ------------------------------------------------------------------ */

export type DeckCard = Arcana | MinorArcana;

/** All 78 cards. Indexes 0–21 are the Major Arcana, so readings saved before the full deck still match. */
export const DECK: DeckCard[] = [...MAJOR_ARCANA, ...MINOR_ARCANA];
export const FULL_DECK_SIZE = DECK.length;

export const isMajor = (c: DeckCard): c is Arcana => 'numeral' in c;

/** "XVI · The Tower" for the Major Arcana, "Three of Cups" for the Minor. */
export function deckTitle(index: number): string {
  const c = DECK[index];
  return isMajor(c) ? `${c.numeral} · ${c.name}` : c.name;
}

/**
 * Scryfall queries to try, best fit first. Majors match by art; minors by suit color and mana value
 * (or court figure). Each later query is looser, so something always turns up.
 */
export function queriesFor(index: number, setCode?: string): string[] {
  const c = DECK[index];
  const inSet = setCode ? ` set:${setCode}` : '';
  let queries: string[];
  if (isMajor(c)) {
    queries = [arcanaQuery(c) + inSet];
  } else {
    const color = SUITS[c.suit].colors;
    const rank = rankQuery(c.rank);
    queries = [`${BASE_FILTER} ${color} ${rank}${inSet}`];
    if (c.rank > 10) queries.push(`${BASE_FILTER} ${rank}${inSet}`);
    queries.push(`${BASE_FILTER} ${color}${inSet}`);
  }
  // Any card from the set, but not a basic land: those say little about a reading.
  if (setCode) queries.push(`${BASE_FILTER} -t:basic${inSet}`, `${BASE_FILTER}${inSet}`);
  queries.push(BASE_FILTER);
  return queries;
}

/* ------------------------------------------------------------------ */
/* Spreads                                                             */
/* ------------------------------------------------------------------ */

export interface SpreadPosition {
  label: string;
  hint: string;
  /** A plain-language explanation of what a card in this position is telling you. */
  detail: string;
}

export interface Spread {
  title: string;
  blurb: string;
  /** How to read the spread as a whole, shown above the cards. Empty for a single card. */
  guide: string[];
  positions: SpreadPosition[];
}

export const SPREADS: Record<SpreadId, Spread> = {
  daily: {
    title: 'Card of the Day',
    blurb: 'One card for today. Everyone gets the same one, and it changes at midnight.',
    guide: [],
    positions: [
      {
        label: 'Today',
        hint: 'The energy to carry through the day',
        detail: 'A theme to keep in mind today: something to notice, lean into or watch out for.',
      },
    ],
  },
  three: {
    title: 'Past · Present · Future',
    blurb: 'The classic three-card spread. Quick, and good for a single question.',
    guide: [
      'Read the three cards left to right as one story: how you got here, where you are, and where it’s going.',
      'The Future card shows where things are heading if nothing changes. It’s a direction you can still steer, not a fixed fate.',
    ],
    positions: [
      {
        label: 'Past',
        hint: 'What brought you here',
        detail: 'The events, choices or feelings that shaped the situation: the backstory to your question.',
      },
      {
        label: 'Present',
        hint: 'Where you stand now',
        detail: 'What is going on right now, and the energy you have to work with.',
      },
      {
        label: 'Future',
        hint: 'Where this is heading',
        detail: 'Where things are heading if you stay on this path. A likely direction, not a fixed fate.',
      },
    ],
  },
  celtic: {
    title: 'Celtic Cross',
    blurb: 'The full ten-card spread. A deep look at one situation from every angle.',
    guide: [
      'The six cards on the left form the Cross, a picture of the situation as it stands. The four on the right form the Staff, read from the bottom up: you, the people around you, your hopes and fears, and the outcome.',
      'Compare the Crown (5) with the Outcome (10). If they agree, you’re on track for what you want. If they clash, look at Yourself (7) and the Challenge (2) for what needs to change.',
    ],
    positions: [
      {
        label: 'The Present',
        hint: 'The heart of the matter',
        detail: 'The core of the situation: what this reading is really about.',
      },
      {
        label: 'The Challenge',
        hint: 'What crosses you',
        detail: 'The obstacle or tension lying across the situation. It can be a person, a habit or a circumstance, and even a positive card here is something to work through.',
      },
      {
        label: 'The Foundation',
        hint: 'The root beneath it all',
        detail: 'What lies underneath: the root cause, often something from further back or below the surface.',
      },
      {
        label: 'The Recent Past',
        hint: 'What is passing away',
        detail: 'Something that has just happened or is ending. Its influence is fading.',
      },
      {
        label: 'The Crown',
        hint: 'What you aim for',
        detail: 'Your goal, or the best you can reach from here: what you are consciously working toward.',
      },
      {
        label: 'The Near Future',
        hint: 'What comes next',
        detail: 'What is coming soon: the next step, not the final result.',
      },
      {
        label: 'Yourself',
        hint: 'How you see your part in this',
        detail: 'Your attitude and your part in the situation: how you are showing up.',
      },
      {
        label: 'Your Surroundings',
        hint: 'The people and forces around you',
        detail: 'Other people and outside forces: how others see it, and what they bring to it.',
      },
      {
        label: 'Hopes and Fears',
        hint: 'What you hope for, and dread',
        detail: 'What you hope for and what you dread. Often they are two sides of the same thing.',
      },
      {
        label: 'The Outcome',
        hint: 'Where it all leads',
        detail: 'Where things are heading if you continue as you are. Read it in light of all the other cards.',
      },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* Drawing                                                             */
/* ------------------------------------------------------------------ */

const REVERSED_CHANCE = 0.35;

/** FNV-1a: a small stable hash, so seeded picks and phrasing stay the same on every visit. */
export function hash(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Today's date in the visitor's time zone, as YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString('en-CA');

function shuffled<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** The best-fitting Magic card for a deck card, falling back to looser queries when nothing matches. */
async function cardFor(index: number, setCode?: string, seed?: number): Promise<CardSnapshot> {
  const pick = (q: string) => (seed === undefined ? randomCard(q) : seededCard(q, seed));
  const queries = queriesFor(index, setCode);
  for (const [i, q] of queries.entries()) {
    try {
      return await pick(q);
    } catch (e) {
      if (!(e instanceof ScryfallError) || i === queries.length - 1) throw e;
    }
  }
  throw new Error('unreachable');
}

async function draw(reading: Reading, onProgress: (n: number) => void): Promise<TarotDraw[]> {
  if (reading.spread === 'daily') {
    // Seeded by date only, so every visitor gets the same card of the day (always a Major, any set).
    const day = reading.day ?? today();
    const arcana = hash(`arcana:${day}`) % MAJOR_ARCANA.length;
    const reversed = hash(`reversed:${day}`) % 100 < REVERSED_CHANCE * 100;
    const card = await cardFor(arcana, undefined, hash(`card:${day}`));
    onProgress(1);
    return [{ arcana, reversed, card }];
  }

  const count = SPREADS[reading.spread].positions.length;
  const size = reading.fullDeck ? DECK.length : MAJOR_ARCANA.length;
  const arcanas = shuffled([...Array(size).keys()]).slice(0, count);
  const draws: TarotDraw[] = [];
  // Sequential on purpose: requests are throttled anyway, and this keeps progress in order.
  for (const arcana of arcanas) {
    draws.push({ arcana, reversed: Math.random() < REVERSED_CHANCE, card: await cardFor(arcana, reading.setCode) });
    onProgress(draws.length);
  }
  return draws;
}

interface PendingDraw {
  promise: Promise<TarotDraw[]>;
  listeners: Set<(n: number) => void>;
}
const pending = new Map<string, PendingDraw>();

/**
 * Draws the cards for a reading and preloads their images. Concurrent calls for the same reading
 * share one draw (React StrictMode mounts effects twice in development).
 */
export function drawReading(reading: Reading, onProgress: (n: number) => void): Promise<TarotDraw[]> {
  let entry = pending.get(reading.id);
  if (!entry) {
    const listeners = new Set<(n: number) => void>();
    const promise = draw(reading, (n) => listeners.forEach((l) => l(n)))
      .then(async (draws) => {
        // Both, so switching between full card and art only mid-reading doesn't flash.
        await Promise.all(draws.flatMap((d) => [preloadImage(d.card.faces[0].image), preloadImage(d.card.faces[0].artCrop)]));
        return draws;
      })
      .finally(() => pending.delete(reading.id));
    entry = { promise, listeners };
    pending.set(reading.id, entry);
  }
  entry.listeners.add(onProgress);
  return entry.promise.finally(() => entry.listeners.delete(onProgress));
}

/* ------------------------------------------------------------------ */
/* Interpretation                                                      */
/* ------------------------------------------------------------------ */

const COLOR_NAMES: Record<string, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green' };

const COLOR_LIGHT: Record<string, string> = {
  W: 'order, community and protection',
  U: 'knowledge, patience and careful planning',
  B: 'ambition, and power that comes at a price',
  R: 'passion, impulse and freedom',
  G: 'growth, instinct and letting nature take its course',
  C: 'something outside the color pie: neutral, adaptable, a tool waiting for a purpose',
};

const COLOR_SHADOW: Record<string, string> = {
  W: 'rigid rules and harsh judgment',
  U: 'overthinking and holding people at a distance',
  B: 'selfishness, and a bill that comes due',
  R: 'recklessness and burnout',
  G: 'stubbornness, and refusing to change',
  C: 'emptiness, going through the motions',
};

const TYPE_MEANINGS: [type: string, meaning: string][] = [
  ['Planeswalker', 'it points to a guiding figure, or a big decision only you can make'],
  ['Battle', 'it points to a conflict that has to be fought through'],
  ['Creature', 'it points to a person: an ally, a rival, or a part of yourself'],
  ['Instant', 'it points to a sudden turn, something that happens fast and without warning'],
  ['Sorcery', 'it points to a deliberate move, made on your own terms and your own time'],
  ['Enchantment', 'it points to a lasting mood or condition that colors everything around it'],
  ['Artifact', 'it points to a tool, a plan or an object, something built rather than born'],
  ['Land', 'it points to foundations and resources: home, money, the ground you stand on'],
];

const KEYWORD_MEANINGS: Record<string, string> = {
  Flying: 'rising above the problem',
  Trample: 'pushing straight through obstacles',
  Haste: 'acting now rather than later',
  Deathtouch: 'a small thing with large consequences',
  Lifelink: 'what you give coming back to you',
  Vigilance: 'staying alert while you move forward',
  Flash: 'a surprise at the last moment',
  Hexproof: 'shielding yourself from outside influence',
  Indestructible: 'endurance, whatever is thrown at you',
  Menace: 'a presence others hesitate to face alone',
  Reach: 'reaching for something just out of grasp',
  'First strike': 'the advantage of acting first',
  'Double strike': 'twice the impact',
  Defender: 'holding the line rather than advancing',
  Ward: 'boundaries that make others pay to cross them',
  Protection: 'being untouchable by one particular thing',
  Prowess: 'gaining strength with every move you make',
  Flashback: 'a second chance at something from the past',
  Transform: 'a change in form, two sides of one self',
};

function pick<T>(options: T[], seed: string): T {
  return options[hash(seed) % options.length];
}

function colorKey(card: CardSnapshot): string {
  return card.colors.length === 0 ? 'C' : card.colors.length === 1 ? card.colors[0] : 'multi';
}

export function colorLabel(colors: string[]): string {
  if (colors.length === 0) return 'colorless';
  if (colors.length === 5) return 'five-color';
  return [...colors].sort((a, b) => 'WUBRG'.indexOf(a) - 'WUBRG'.indexOf(b)).map((c) => COLOR_NAMES[c]).join('-');
}

function colorMeaning(card: CardSnapshot, reversed: boolean): string {
  const table = reversed ? COLOR_SHADOW : COLOR_LIGHT;
  const key = colorKey(card);
  if (key !== 'multi') return table[key];
  const ordered = [...card.colors].sort((a, b) => 'WUBRG'.indexOf(a) - 'WUBRG'.indexOf(b));
  const parts = ordered.map((c) => table[c].split(/,| and /)[0].trim());
  return `a blend of ${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;
}

function typeMeaning(card: CardSnapshot): string {
  const typeLine = card.faces[0]?.typeLine || card.typeLine;
  return TYPE_MEANINGS.find(([t]) => typeLine.includes(t))?.[1] ?? 'it points to something hard to classify';
}

function costMeaning(cmc: number | undefined): string | null {
  if (cmc === undefined) return null;
  if (cmc <= 1) return `At mana value ${cmc}, it arrives soon and asks little of you.`;
  if (cmc <= 3) return `At mana value ${cmc}, it is a modest investment with a fair return.`;
  if (cmc <= 5) return `At mana value ${cmc}, it takes time to come together.`;
  return `At mana value ${cmc}, it is big and slow: a long game, but worth the wait.`;
}

export interface DrawText {
  arcana: string;
  card: string[];
}

/** The reading for one card: the arcana's meaning, then how the Magic card shades it. */
export function interpret(d: TarotDraw): DrawText {
  const a = DECK[d.arcana];
  const card = d.card;
  const seed = card.id;
  const colors = colorLabel(card.colors);
  const opener = pick(
    [
      `${card.name} carries this card.`,
      `The Multiverse answers with ${card.name}.`,
      `${card.name} steps forward to embody it.`,
      `It arrives as ${card.name}.`,
    ],
    seed,
  );

  const lines = [
    d.reversed
      ? `${opener} Reversed, its ${colors} nature shows its shadow side: ${colorMeaning(card, true)}.`
      : `${opener} As a ${colors} card, it speaks of ${colorMeaning(card, false)}.`,
    `As a ${card.typeLine.split('—')[0].trim().toLowerCase()}, ${typeMeaning(card)}.`,
  ];

  const keyword = card.keywords?.find((k) => k in KEYWORD_MEANINGS);
  if (keyword) lines.push(`Its ${keyword.toLowerCase()} hints at ${KEYWORD_MEANINGS[keyword]}.`);
  const cost = costMeaning(card.cmc);
  if (cost) lines.push(cost);

  return { arcana: d.reversed ? a.reversed : a.upright, card: lines };
}

/** The reader's own notes on a reading, per card and overall, with blank ones left out. */
export function notesOf(r: Reading) {
  const cards = r.draws.flatMap((draw, index) => {
    const text = r.notes?.[index]?.trim();
    return text ? [{ index, draw, text }] : [];
  });
  return { cards, overall: r.note?.trim() ?? '' };
}

export function hasNotes(r: Reading): boolean {
  const n = notesOf(r);
  return n.cards.length > 0 || n.overall !== '';
}

/** A closing paragraph or two that reads the spread as a whole. */
export function synthesize(reading: Reading): string[] {
  const { draws } = reading;
  if (draws.length === 0) return [];
  const out: string[] = [];

  if (reading.spread === 'daily') {
    const d = draws[0];
    const a = MAJOR_ARCANA[d.arcana];
    out.push(
      `Today’s theme: ${d.reversed ? a.keywords.reversed : a.keywords.upright}. ` +
        pick(
          [
            'Keep it in mind when the day asks something of you.',
            'Notice where it shows up before tonight.',
            'Let it be the lens for whatever comes your way.',
          ],
          reading.day ?? reading.id,
        ),
    );
    return out;
  }

  // Dominant color across the spread.
  const counts: Record<string, number> = {};
  for (const d of draws) for (const c of d.card.colors.length ? d.card.colors : ['C']) counts[c] = (counts[c] ?? 0) + 1;
  const ranked = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const [top, topCount] = ranked[0];
  if (topCount > draws.length / 2 || (ranked[1] && topCount > ranked[1][1] + 1)) {
    const name = top === 'C' ? 'colorless' : COLOR_NAMES[top];
    out.push(`The spread leans ${name}: underneath everything runs a current of ${COLOR_LIGHT[top]}.`);
  } else {
    out.push('The colors are spread evenly: no single force dominates, so the choices are yours to weigh.');
  }

  const reversedCount = draws.filter((d) => d.reversed).length;
  if (reversedCount === 0) out.push('Every card landed upright. The path is unusually clear.');
  else if (reversedCount >= draws.length / 2)
    out.push(`${reversedCount} of ${draws.length} cards are reversed. Much of what blocks you is internal, which also means it is within your power to change.`);
  else
    out.push(
      `${reversedCount} of ${draws.length} cards ${reversedCount === 1 ? 'is' : 'are'} reversed: a few knots to untangle, nothing more.`,
    );

  // With the full deck, the balance of Major and Minor Arcana says how big the forces at play are.
  if (reading.fullDeck) {
    const majors = draws.filter((d) => isMajor(DECK[d.arcana])).length;
    const suits: Partial<Record<Suit, number>> = {};
    for (const d of draws) {
      const c = DECK[d.arcana];
      if (!isMajor(c)) suits[c.suit] = (suits[c.suit] ?? 0) + 1;
    }
    const [topSuit, suitCount] = (Object.entries(suits) as [Suit, number][]).sort((a, b) => b[1] - a[1])[0] ?? [];
    if (majors > draws.length / 2)
      out.push(`${majors} of ${draws.length} cards are Major Arcana: big forces are at work here, larger than day-to-day choices.`);
    else if (majors === 0)
      out.push('No Major Arcana turned up. This is about everyday matters, and they are in your hands.');
    if (topSuit && suitCount >= 2 && suitCount > draws.length / 3)
      out.push(`${suitCount} ${SUITS[topSuit].name} stand out, so look first at ${SUITS[topSuit].theme}.`);
  }

  const last = draws[draws.length - 1];
  const a = DECK[last.arcana];
  out.push(`It all points toward ${a.name}${last.reversed ? ', reversed' : ''}: ${last.reversed ? a.keywords.reversed : a.keywords.upright}.`);
  return out;
}
