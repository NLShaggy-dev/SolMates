import { useCallback, useState } from 'react';

/** How readings are shown. Remembered per browser and applied to every reading, old or new. */
export interface TarotPrefs {
  /** Show the written meanings; off means the reader interprets the cards themselves. */
  interpret: boolean;
  /** Which name leads each card: its Major Arcana, or the Magic card that embodies it. */
  headline: 'arcana' | 'card';
}

const KEY = 'msp.tarotPrefs';
const DEFAULTS: TarotPrefs = { interpret: true, headline: 'arcana' };

function load(): TarotPrefs {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return DEFAULTS;
  }
}

export function useTarotPrefs(): [TarotPrefs, (change: Partial<TarotPrefs>) => void] {
  const [prefs, setPrefs] = useState(load);
  const update = useCallback((change: Partial<TarotPrefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...change };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Blocked storage: the choice still applies until the page is left.
      }
      return next;
    });
  }, []);
  return [prefs, update];
}
