import type { TarotPrefs } from '../lib/tarotPrefs';

type Choice<K extends keyof TarotPrefs> = [value: TarotPrefs[K], label: string];

/** The reading options: written meanings on or off, which name leads each card, and full card or art only. */
export default function TarotOptions({ prefs, onChange }: {
  prefs: TarotPrefs;
  onChange: (change: Partial<TarotPrefs>) => void;
}) {
  function group<K extends keyof TarotPrefs>(key: K, label: string, choices: Choice<K>[]) {
    return (
      <div className="option-group" role="radiogroup" aria-label={label}>
        <span className="option-label">{label}</span>
        <div className="segmented">
          {choices.map(([value, text]) => (
            <button
              key={text}
              role="radio"
              aria-checked={prefs[key] === value}
              className={prefs[key] === value ? 'on' : ''}
              onClick={() => onChange({ [key]: value } as Partial<TarotPrefs>)}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="tarot-options">
      {group('interpret', 'Interpretations', [[true, 'Show meanings'], [false, 'Read it myself']])}
      {group('headline', 'Headline', [['arcana', 'Tarot card'], ['card', 'Magic card']])}
      {group('artOnly', 'Show', [[false, 'Full card'], [true, 'Art only']])}
    </div>
  );
}
