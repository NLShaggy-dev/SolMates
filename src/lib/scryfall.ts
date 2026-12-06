import type { CardFace, CardSnapshot } from '../types';

const API = 'https://api.scryfall.com';

/** Applied to every pool: paper cards only, no tokens/emblems/art-series cards. */
export const BASE_FILTER =
  'game:paper -layout:token -layout:double_faced_token -layout:emblem -layout:art_series';

// Scryfall asks for 50–100 ms between requests; serialize all calls through one queue.
const MIN_GAP_MS = 100;
let queue: Promise<unknown> = Promise.resolve();
let lastRequest = 0;

const MAX_RETRIES = 3;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function throttledFetch(url: string): Promise<Response> {
  const run = async () => {
    for (let attempt = 0; ; attempt++) {
      const wait = lastRequest + MIN_GAP_MS - Date.now();
      if (wait > 0) await sleep(wait);
      lastRequest = Date.now();
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      // Bursts (a 10-card spread, a fast swiper) can trip Scryfall's rate limit: back off and retry.
      if (res.status !== 429 || attempt >= MAX_RETRIES) return res;
      const retryAfter = Number(res.headers.get('Retry-After'));
      await sleep(retryAfter > 0 ? retryAfter * 1000 : 1000 * 2 ** attempt);
    }
  };
  const result = queue.then(run, run);
  queue = result.catch(() => undefined);
  return result;
}

export class ScryfallError extends Error {}

async function getJson<T>(url: string): Promise<T> {
  const res = await throttledFetch(url);
  const body = await res.json();
  if (!res.ok) throw new ScryfallError(body?.details ?? `Scryfall error ${res.status}`);
  return body as T;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function toFace(src: any, fallback: any): CardFace {
  const uris = src.image_uris ?? fallback.image_uris ?? {};
  return {
    name: src.name,
    typeLine: src.type_line ?? '',
    image: uris.normal ?? uris.large ?? '',
    artCrop: uris.art_crop ?? uris.normal ?? '',
    artist: src.artist ?? fallback.artist,
  };
}

function toSnapshot(c: any): CardSnapshot {
  // DFCs keep images per face; split/adventure/flip cards keep one image at the top level.
  const faces: CardFace[] =
    c.card_faces && !c.image_uris
      ? c.card_faces.map((f: any) => toFace(f, c))
      : [toFace(c, c)];
  const front = c.card_faces?.[0] ?? c;
  return {
    id: c.id,
    oracleId: c.oracle_id ?? front.oracle_id ?? c.id,
    illustrationId: c.illustration_id ?? front.illustration_id,
    name: c.name,
    typeLine: c.type_line ?? front.type_line ?? '',
    colors: c.colors ?? front.colors ?? [],
    cmc: c.cmc ?? 0,
    keywords: c.keywords ?? [],
    artist: c.artist ?? front.artist ?? 'Unknown artist',
    setName: c.set_name,
    setCode: c.set,
    scryfallUri: c.scryfall_uri,
    faces,
  };
}

export async function randomCard(query: string): Promise<CardSnapshot> {
  const card = await getJson<any>(`${API}/cards/random?q=${encodeURIComponent(query)}`);
  return toSnapshot(card);
}

const SEARCH_PAGE_SIZE = 175;

/**
 * A card picked deterministically from a query's results, so the same seed gives the same card
 * for every visitor (until Scryfall's results for the query change, e.g. a new set adds matches).
 */
export async function seededCard(query: string, seed: number): Promise<CardSnapshot> {
  const base = `${API}/cards/search?order=released&dir=asc&unique=art&q=${encodeURIComponent(query)}`;
  const first = await getJson<{ total_cards: number; data: any[] }>(base);
  const index = seed % first.total_cards;
  const page = Math.floor(index / SEARCH_PAGE_SIZE);
  const data = page === 0 ? first.data : (await getJson<{ data: any[] }>(`${base}&page=${page + 1}`)).data;
  return toSnapshot(data[index % SEARCH_PAGE_SIZE] ?? data[0]);
}

export interface MtgSet {
  code: string;
  name: string;
  releasedAt: string;
}

let setsCache: Promise<MtgSet[]> | null = null;

export function fetchSets(): Promise<MtgSet[]> {
  setsCache ??= getJson<{ data: any[] }>(`${API}/sets`)
    .then(({ data }) =>
      data
        .filter((s) => !s.digital && s.card_count > 0 && s.set_type !== 'token' && s.set_type !== 'memorabilia')
        .map((s) => ({ code: s.code, name: s.name, releasedAt: s.released_at ?? '' }))
        .sort((a, b) => b.releasedAt.localeCompare(a.releasedAt)),
    )
    .catch((err) => {
      setsCache = null;
      throw err;
    });
  return setsCache;
}

export function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = src;
  });
}
