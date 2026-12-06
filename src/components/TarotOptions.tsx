import type { TarotPrefs } from '../lib/tarotPrefs';

/** The two reading options: written interpretations on or off, and which name leads each card. */
export default function TarotOptions({ prefs, onChange }: {
  prefs: TarotPrefs;
  onChange: (change: Partial<TarotPrefs>) => void;
}) {
  return (
    <div className="tarot-options">
      <div className="option-group" role="radiogroup" aria-label="Interpretations">
        <span className="option-label">Interpretations</span>
        <div className="segmented">
          <button role="radio" aria-checked={prefs.interpret} className={prefs.interpret ? 'on' : ''} onClick={() => onChange({ interpret: true })}>
            Show meanings
          </button>
          <button role="radio" aria-checked={!prefs.interpret} className={!prefs.interpret ? 'on' : ''} onClick={() => onChange({ interpret: false })}>
            Read it myself
          </button>
        </div>
      </div>
      <div className="option-group" role="radiogroup" aria-label="Card headline">
        <span className="option-label">Headline</span>
        <div className="segmented">
          <button role="radio" aria-checked={prefs.headline === 'arcana'} className={prefs.headline === 'arcana' ? 'on' : ''} onClick={() => onChange({ headline: 'arcana' })}>
            Major Arcana
          </button>
          <button role="radio" aria-checked={prefs.headline === 'card'} className={prefs.headline === 'card' ? 'on' : ''} onClick={() => onChange({ headline: 'card' })}>
            Magic card
          </button>
        </div>
      </div>
    </div>
  );
}
