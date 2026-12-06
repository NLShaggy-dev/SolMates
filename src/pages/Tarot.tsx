import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { deleteReading, getReadings, saveReading, uuid } from '../lib/storage';
import { MAJOR_ARCANA, SPREADS, today } from '../lib/tarot';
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
            The Major Arcana, dealt from the Multiverse. Each arcana appears as a Magic card whose art
            fits it, and the card’s colors, type and cost shade the reading.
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
                {daily.draws[0].reversed && ' (reversed)'}, drawn as {MAJOR_ARCANA[daily.draws[0].arcana].name}.
              </p>
            ) : (
              <p>
                Today’s card is <strong>{MAJOR_ARCANA[daily.draws[0].arcana].name}</strong>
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

        <h3>Reading options</h3>
        <TarotOptions prefs={prefs} onChange={setPrefs} />
        <p className="hint">
          {prefs.interpret
            ? 'Each card comes with its written meaning.'
            : 'No written meanings: just the cards and their positions, with space to write your own interpretation.'}
          {' '}You can change these during a reading too.
        </p>

        <button className="primary start" onClick={deal}>Shuffle and deal</button>
      </section>

      {history.length > 0 && (
        <section>
          <h2 className="section-title">Past readings</h2>
          <ul className="recent panel">
            {history.map((r) => (
              <li key={r.id}>
                <Link to={`/tarot/${r.id}`}>
                  {SPREADS[r.spread].title}
                  {r.question ? ` · “${r.question}”` : ''}
                </Link>
                <span className="history-meta">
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
