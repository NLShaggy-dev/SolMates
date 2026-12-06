export type Mode = 'smash' | 'good';
export type Verdict = 'yes' | 'no' | 'super' | 'skip';

/** The slice of a Scryfall card we keep, so summaries render without refetching. */
export interface CardFace {
  name: string;
  typeLine: string;
  image: string;   // full card image (normal size)
  artCrop: string;
  artist?: string;
}

export interface CardSnapshot {
  id: string;
  oracleId: string;
  illustrationId?: string;
  name: string;
  typeLine: string;
  colors: string[];
  /** Mana value. Optional: cards saved before it was captured don't have it. */
  cmc?: number;
  keywords?: string[];
  artist: string;
  setName: string;
  setCode: string;
  scryfallUri: string;
  faces: CardFace[]; // 1 face for normal cards, 2 for DFCs
}

export interface Round {
  id: string;
  mode: Mode;
  label: string;   // human-readable pool description
  query: string;   // full Scryfall query sent to /cards/random
  length: number;
  artOnly: boolean;
  startedAt: string;
  finishedAt?: string;
}

export type SpreadId = 'daily' | 'three' | 'celtic';

/** One position of a tarot spread: a tarot card drawn into it, embodied by a Magic card. */
export interface TarotDraw {
  arcana: number;     // index into DECK: 0–21 Major Arcana, 22–77 Minor Arcana
  reversed: boolean;
  card: CardSnapshot;
}

export interface Reading {
  id: string;
  spread: SpreadId;
  question?: string;
  /** For the daily spread: the local date (YYYY-MM-DD) the card belongs to. */
  day?: string;
  draws: TarotDraw[];
  /** Deal from all 78 cards rather than the 22 Major Arcana. */
  fullDeck?: boolean;
  /** Draw the Magic cards from this one set only. */
  setCode?: string;
  setName?: string;
  createdAt: string;
  /** Set once every card has been turned over. */
  revealedAt?: string;
  /** The reader's own interpretation of each card, keyed by position index. */
  notes?: Record<string, string>;
  /** The reader's own interpretation of the spread as a whole. */
  note?: string;
}

export interface Vote {
  id: string;
  roundId: string;
  mode: Mode;
  verdict: Verdict;
  card: CardSnapshot;
  decisionMs: number;
  createdAt: string;
}
