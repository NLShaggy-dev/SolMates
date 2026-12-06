import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { deleteReading, getReadings, saveReading, uuid } from '../lib/storage';
import { DECK, FULL_DECK_SIZE, hasNotes, SPREADS, today } from '../lib/tarot';
import { fetchSets, type MtgSet } from '../lib/scryfall';
import type { Reading, SpreadId } from '../types';
import TarotTutorial from '../components/TarotTutorial';
import TarotOptions from '../components/TarotOptions';
import { useTarotPrefs } from '../lib/tarotPrefs';

const CHOOSABLE: SpreadId[] = ['three', 'celtic'];
const QUESTION_MAX = 200;

export default function Tarot() {
  const navigate = useNavigate();
  const [spread, setSpread] = useState<SpreadId>('three');
  const [question, setQuestion] = useState('');
  const [readings, setReadings] = useState(() =>
    getReadings().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  const [showTutorial, setShowTutorial] = useState(false);
  const [prefs, setPrefs] = useTarotPrefs();

  // Magic cards from any set, or just one.
  const [oneSet, setOneSet] = useState(false);
  const [sets, setSets] = useState<MtgSet[]>([]);
  const [setsError, setSetsError] = useState<string | null>(null);
  const [setInput, setSetInput] = useState('');
  useEffect(() => {
    if (!oneSet || sets.length) return;
    fetchSets().then(setSets, (e: Error) => setSetsError(e.message));
  }, [oneSet, sets.length]);
  // The datalist shows "Name (CODE)"; resolve the typed value back to a set.
  const chosenSet = useMemo(() => {
    const v = setInput.trim().toLowerCase();
    return sets.find((s) => `${s.name} (${s.code})`.toLowerCase() === v || s.code === v);
  }, [setInput, sets]);
  const day = today();
  const todays = readings.find((r) => r.spread === 'daily' && r.day === day);
  const daily = todays?.draws.length ? todays : undefined;
  const history = readings.filter((r) => r.draws.length);

  const begin = (reading: Reading) => {
    saveReading(reading);
    navigate(`/tarot/${reading.id}`);
  };

  const deal = () =>
    begin({
      id: uuid(),
      spread,
      question: question.trim() || undefined,
      fullDeck: prefs.fullDeck || undefined,
      setCode: oneSet ? chosenSet?.code : undefined,
      setName: oneSet ? chosenSet?.name : undefined,
      draws: [],
      createdAt: new Date().toISOString(),
    });

  const drawDaily = () => {
    // Reuse today's record even if its draw failed earlier, so there is only ever one per day.
    if (todays) return navigate(`/tarot/${todays.id}`);
    begin({ id: uuid(), spread: 'daily', day, draws: [], createdAt: new Date().toISOString() });
  };

  const remove = (r: Reading) => {
    if (!window.confirm('Delete this reading from your history?')) return;
    deleteReading(r.id);
    setReadings((rs) => rs.filter((x) => x.id !== r.id));
  };

  return (
    <div className="setup tarot-home">
      {showTutorial && <TarotTutorial spread={spread} onDone={() => setShowTutorial(false)} />}
      <Link to="/" className="back">← All modes</Link>
      <header className="setup-head">
        <span className="mode-emoji">🔮</span>
        <div>
          <h1>
            Tarot Reading
            <button className="help" onClick={() => setShowTutorial(true)} aria-label="How tarot readings work">?</button>
          </h1>
          <p>
            Tarot, dealt from the Multiverse. Each tarot card appears as a Magic card that fits it, and
            the card’s colors, type and cost shade the reading.
          </p>
        </div>
      </header>

      <section className="panel daily-panel">
        <div>
          <h3>Card of the Day</h3>
          {daily ? (
            prefs.headline === 'card' ? (
              <p>
                Today’s card is <strong>{daily.draws[0].card.name}</strong>
                {daily.draws[0].reversed && ' (reversed)'}, drawn as {DECK[daily.draws[0].arcana].name}.
              </p>
            ) : (
              <p>
                Today’s card is <strong>{DECK[daily.draws[0].arcana].name}</strong>
                {daily.draws[0].reversed && ' (reversed)'}, embodied by {daily.draws[0].card.name}.
              </p>
            )
          ) : (
            <p className="muted">{SPREADS.daily.blurb}</p>
          )}
        </div>
        <button className={daily ? 'ghost' : 'primary'} onClick={drawDaily}>
          {daily ? 'Revisit today’s card' : 'Draw today’s card'}
        </button>
      </section>

      <section className="panel">
        <h3>Your question</h3>
        <textarea
          className="question-input"
          rows={2}
          maxLength={QUESTION_MAX}
          placeholder="What should I focus on this month? (optional)"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <p className="hint">
          Hold it in mind as you deal. Leave it blank for a general reading.
        </p>

        <h3>Spread</h3>
        <div className="spread-options">
          {CHOOSABLE.map((id) => (
            <label key={id} className="spread-option">
              <input type="radio" checked={spread === id} onChange={() => setSpread(id)} />
              <span>
                <strong>{SPREADS[id].title}</strong>
                <span className="muted"> · {SPREADS[id].positions.length} cards</span>
                <br />
                <span className="muted">{SPREADS[id].blurb}</span>
              </span>
            </label>
          ))}
        </div>

        <h3>Deck</h3>
        <div className="pills">
          <label>
            <input type="radio" checked={!prefs.fullDeck} onChange={() => setPrefs({ fullDeck: false })} /> Major Arcana only (22)
          </label>
          <label>
            <input type="radio" checked={prefs.fullDeck} onChange={() => setPrefs({ fullDeck: true })} /> Full deck ({FULL_DECK_SIZE})
          </label>
        </div>
        <p className="hint">
          {prefs.fullDeck
            ? 'Adds the 56 Minor Arcana. Their Magic cards match by suit and number: Wands are red, Cups blue, Pentacles green, Swords white or black, and the number is the mana value. Court cards are matched by their art.'
            : 'The 22 big themes of tarot, each matched to a Magic card by its art.'}
        </p>

        <h3>Magic cards from</h3>
        <div className="pills">
          <label><input type="radio" checked={!oneSet} onChange={() => setOneSet(false)} /> Any set</label>
          <label><input type="radio" checked={oneSet} onChange={() => setOneSet(true)} /> One set</label>
        </div>
        {oneSet && (
          <div className="set-picker">
            <input
              list="tarot-sets"
              placeholder={sets.length ? 'Type a set name or code…' : 'Loading sets…'}
              value={setInput}
              onChange={(e) => setSetInput(e.target.value)}
              aria-label="Set"
            />
            <datalist id="tarot-sets">
              {sets.map((s) => (
                <option key={s.code} value={`${s.name} (${s.code})`} />
              ))}
            </datalist>
            {setsError && <p className="error">{setsError}</p>}
            <p className="hint">Small sets may not have a perfect fit for every card, so some draws will be looser matches.</p>
          </div>
        )}

        <h3>Reading options</h3>
        <TarotOptions prefs={prefs} onChange={setPrefs} />
        <p className="hint">
          {prefs.interpret
            ? 'Each card comes with its written meaning.'
            : 'No written meanings: just the cards and their positions, with space to write your own interpretation.'}
          {' '}You can change these during a reading too.
        </p>

        <button className="primary start" onClick={deal} disabled={oneSet && !chosenSet}>Shuffle and deal</button>
      </section>

      {history.length > 0 && (
        <section>
          <div className="section-row">
            <h2 className="section-title">Past readings</h2>
            {history.some(hasNotes) && <Link to="/tarot/journal">📓 Your journal →</Link>}
          </div>
          <ul className="recent panel">
            {history.map((r) => (
              <li key={r.id}>
                <Link to={`/tarot/${r.id}`}>
                  {SPREADS[r.spread].title}
                  {r.question ? ` · “${r.question}”` : ''}
                </Link>
                <span className="history-meta">
                  {hasNotes(r) && <span title="Has your notes" aria-label="Has your notes">📝</span>}
                  <time>{new Date(r.createdAt).toLocaleDateString()}</time>
                  <button className="icon-btn" onClick={() => remove(r)} aria-label="Delete reading">×</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
