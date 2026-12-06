import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router';
import { getReading, saveReading } from '../lib/storage';
import { drawReading, interpret, MAJOR_ARCANA, SPREADS, synthesize, type SpreadPosition } from '../lib/tarot';
import type { Reading, TarotDraw } from '../types';
import TarotTutorial, { tarotTutorialSeen } from '../components/TarotTutorial';

/** Time between cards when dealing the rest of the spread in one go. */
const DEAL_GAP_MS = 320;
/** How long a dealt card flies before it turns over (the flight itself takes 600 ms). */
const FLIP_AFTER_MS = 420;

export default function TarotReading() {
  const { readingId = '' } = useParams();
  const reading = getReading(readingId);
  if (!reading) {
    return <p className="center">Reading not found. <Link to="/tarot">Start a new one</Link></p>;
  }
  return <ReadingView key={reading.id} initial={reading} />;
}

function ReadingView({ initial }: { initial: Reading }) {
  const [reading, setReading] = useState(initial);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const spread = SPREADS[reading.spread];
  const total = spread.positions.length;
  const ready = reading.draws.length === total;
  const [revealed, setRevealed] = useState<boolean[]>(() => Array(total).fill(!!initial.revealedAt));
  const [focus, setFocus] = useState<number | null>(null);
  // First reading ever: show the tutorial while the deck shuffles.
  const [showTutorial, setShowTutorial] = useState(() => !tarotTutorialSeen());

  useEffect(() => {
    if (ready) return;
    let live = true;
    setError(null);
    drawReading(reading, (n) => live && setProgress(n)).then(
      (draws) => {
        if (!live) return;
        const next = { ...reading, draws };
        saveReading(next);
        setReading(next);
      },
      (e: Error) => live && setError(e.message),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const allRevealed = ready && revealed.every(Boolean);

  useEffect(() => {
    if (!allRevealed || reading.revealedAt) return;
    const next = { ...reading, revealedAt: new Date().toISOString() };
    saveReading(next);
    setReading(next);
  }, [allRevealed, reading]);

  // Cards are dealt one at a time from the deck, in position order, like a real reading. Each one
  // flies from the deck to its slot, so in the Celtic Cross the Present is seen before the
  // Challenge is laid across it.
  const deckRef = useRef<HTMLButtonElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [flights, setFlights] = useState<Record<number, Flight>>({});
  const [autoDealing, setAutoDealing] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const deal = useCallback((i: number) => {
    const deck = deckRef.current?.getBoundingClientRect();
    const slot = slotRefs.current[i]?.getBoundingClientRect();
    if (deck && slot) {
      const flight = {
        dx: deck.left + deck.width / 2 - (slot.left + slot.width / 2),
        dy: deck.top + deck.height / 2 - (slot.top + slot.height / 2),
      };
      setFlights((f) => ({ ...f, [i]: flight }));
    }
    setRevealed((r) => r.map((v, j) => v || j === i));
  }, []);

  const nextHidden = revealed.findIndex((v) => !v);
  const remaining = revealed.filter((v) => !v).length;

  const dealNext = () => {
    if (nextHidden >= 0 && !autoDealing) deal(nextHidden);
  };

  const dealRest = () => {
    const rest = revealed.flatMap((v, i) => (v ? [] : [i]));
    setAutoDealing(true);
    rest.forEach((i, n) => {
      timers.current.push(window.setTimeout(() => deal(i), n * DEAL_GAP_MS));
    });
    timers.current.push(window.setTimeout(() => setAutoDealing(false), rest.length * DEAL_GAP_MS));
  };

  const deck = (
    <button
      ref={deckRef}
      className="deck"
      onClick={dealNext}
      disabled={autoDealing}
      aria-label={`Draw the next card. ${remaining} left in the deck.`}
    >
      <span className="deck-stack" aria-hidden>
        {Array.from({ length: Math.min(remaining, 4) }, (_, k) => (
          <span key={k} className="tc-back deck-card" style={{ '--k': k } as CSSProperties}>
            <span className="tc-back-ring" />
          </span>
        ))}
      </span>
      <span className="slot-label">{remaining} left</span>
    </button>
  );

  return (
    <div className="tarot-reading">
      <Link to="/tarot" className="back">← Tarot</Link>
      <header className="reading-head">
        <h1>
          {spread.title}
          <button className="help" onClick={() => setShowTutorial(true)} aria-label="How tarot readings work">?</button>
        </h1>
        {reading.question && <p className="asked">“{reading.question}”</p>}
        {reading.spread === 'daily' && reading.day && (
          <p className="muted">{new Date(`${reading.day}T12:00:00`).toLocaleDateString(undefined, { dateStyle: 'full' })}</p>
        )}
      </header>

      {error ? (
        <div className="error-box panel">
          <p>{error}</p>
          <button className="ghost" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
        </div>
      ) : !ready ? (
        <div className="shuffling">
          <div className="shuffle-deck" aria-hidden>
            <span /><span /><span />
          </div>
          <p className="muted">
            Shuffling the deck…{total > 1 && ` ${progress} / ${total}`}
          </p>
        </div>
      ) : (
        <>
          {spread.guide.length > 0 && (
            // Open for a fresh reading, folded away when revisiting a finished one.
            <details className="panel spread-guide" open={!initial.revealedAt}>
              <summary>How to read this spread</summary>
              {spread.guide.map((p) => <p key={p}>{p}</p>)}
            </details>
          )}
          <div className={`spread spread-${reading.spread}`}>
            {reading.draws.map((d, i) => (
              <TarotCard
                key={i}
                index={i}
                draw={d}
                label={spread.positions[i].label}
                dealt={revealed[i]}
                flight={flights[i]}
                slotRef={(el) => { slotRefs.current[i] = el; }}
                onOpen={() => setFocus(i)}
              />
            ))}
            {/* In the Celtic Cross the deck sits on the table, in the empty corner of the layout. */}
            {reading.spread === 'celtic' && remaining > 0 && <div className="deck-slot">{deck}</div>}
          </div>

          {!allRevealed && (
            <>
              {reading.spread !== 'celtic' && <div className="deck-row">{deck}</div>}
              <div className="reveal-actions">
                <button className="primary" onClick={dealNext} disabled={autoDealing}>
                  Draw {total > 1 ? `card ${nextHidden + 1}: ${spread.positions[nextHidden].label}` : 'the card'}
                </button>
                {total > 1 && remaining > 1 && (
                  <button className="ghost" onClick={dealRest} disabled={autoDealing}>Deal the rest</button>
                )}
              </div>
              <p className="hint center">Click the deck to draw the next card.</p>
            </>
          )}
          {allRevealed && <p className="hint center">Click a card to look closer.</p>}

          <ol className="readings">
            {reading.draws.map((d, i) =>
              revealed[i] ? (
                <DrawEntry key={i} draw={d} index={i} total={total} position={spread.positions[i]} onOpen={() => setFocus(i)} />
              ) : null,
            )}
          </ol>

          {allRevealed && (
            <section className="panel synthesis">
              <h3>{reading.spread === 'daily' ? 'For today' : 'The spread as a whole'}</h3>
              {synthesize(reading).map((p) => <p key={p}>{p}</p>)}
              <div className="reveal-actions">
                <Link className="primary" to="/tarot">
                  {reading.spread === 'daily' ? 'Do a full reading' : 'New reading'}
                </Link>
              </div>
              {reading.spread === 'daily' && <p className="hint">A new card appears at midnight.</p>}
            </section>
          )}
        </>
      )}

      {showTutorial && <TarotTutorial spread={reading.spread} onDone={() => setShowTutorial(false)} />}

      {focus !== null && ready && (
        <FocusView
          draw={reading.draws[focus]}
          index={focus}
          total={total}
          position={spread.positions[focus]}
          onClose={() => setFocus(null)}
        />
      )}
    </div>
  );
}

function arcanaTitle(d: TarotDraw) {
  const a = MAJOR_ARCANA[d.arcana];
  return `${a.numeral} · ${a.name}`;
}

/** Offset from a slot's centre to the deck's centre: where a dealt card starts its flight. */
interface Flight {
  dx: number;
  dy: number;
}

function TarotCard({ draw, index, label, dealt, flight, slotRef, onOpen }: {
  draw: TarotDraw;
  index: number;
  label: string;
  dealt: boolean;
  flight?: Flight;
  slotRef: (el: HTMLDivElement | null) => void;
  onOpen: () => void;
}) {
  const face = draw.card.faces[0];
  // A card dealt from the deck lands face down, then turns over. Saved readings show face up.
  const [faceUp, setFaceUp] = useState(dealt && !flight);
  useEffect(() => {
    if (!dealt || faceUp) return;
    const t = window.setTimeout(() => setFaceUp(true), flight ? FLIP_AFTER_MS : 0);
    return () => clearTimeout(t);
  }, [dealt, faceUp, flight]);

  const style = flight ? ({ '--dx': `${flight.dx}px`, '--dy': `${flight.dy}px` } as CSSProperties) : undefined;

  return (
    <div ref={slotRef} className={`slot slot-${index} ${flight ? 'flying' : ''}`} style={style}>
      {dealt ? (
        <button
          className={`tarot-card ${faceUp ? 'revealed' : ''} ${draw.reversed ? 'reversed' : ''}`}
          onClick={onOpen}
          aria-label={`${label}: ${arcanaTitle(draw)}, ${draw.card.name}. Open details.`}
        >
          <span className="tc-inner">
            <span className="tc-back" aria-hidden>
              <span className="tc-back-ring" />
            </span>
            <span className="tc-front">
              <img src={face.image} alt="" draggable={false} />
            </span>
          </span>
        </button>
      ) : (
        <span className="slot-empty" aria-hidden>{index + 1}</span>
      )}
      <span className="slot-label">{faceUp ? MAJOR_ARCANA[draw.arcana].name : label}</span>
    </div>
  );
}

function DrawEntry({ draw, index, total, position, onOpen }: {
  draw: TarotDraw;
  index: number;
  total: number;
  position: SpreadPosition;
  onOpen: () => void;
}) {
  const text = interpret(draw);
  const face = draw.card.faces[0];
  return (
    <li className="reading-entry panel">
      <button className="entry-thumb" onClick={onOpen} aria-label={`Look closer at ${draw.card.name}`}>
        <img src={face.image} alt="" className={draw.reversed ? 'reversed' : ''} />
      </button>
      <div>
        <p className="entry-position">
          {total > 1 && `${index + 1} · `}{position.label} <span className="muted">— {position.hint}</span>
        </p>
        <p className="entry-detail">{position.detail}</p>
        <h2 className="entry-arcana">
          {arcanaTitle(draw)}
          {draw.reversed && <span className="reversed-tag">Reversed</span>}
        </h2>
        <p className="entry-keywords muted">
          {draw.reversed ? MAJOR_ARCANA[draw.arcana].keywords.reversed : MAJOR_ARCANA[draw.arcana].keywords.upright}
        </p>
        <p>{text.arcana}</p>
        <p>{text.card.join(' ')}</p>
        <p className="entry-credit">
          <a href={draw.card.scryfallUri} target="_blank" rel="noreferrer">{draw.card.name}</a>
          <span className="muted"> · Illustrated by {face.artist ?? draw.card.artist} · {draw.card.setName}</span>
        </p>
      </div>
    </li>
  );
}

function FocusView({ draw, index, total, position, onClose }: {
  draw: TarotDraw;
  index: number;
  total: number;
  position: SpreadPosition;
  onClose: () => void;
}) {
  const [faceIndex, setFaceIndex] = useState(0);
  const face = draw.card.faces[faceIndex] ?? draw.card.faces[0];
  const text = interpret(draw);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="tutorial-backdrop" onClick={onClose}>
      <div className="focus-view" role="dialog" aria-modal="true" aria-label={arcanaTitle(draw)} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn focus-close" onClick={onClose} aria-label="Close">×</button>
        <div className="focus-card">
          <img src={face.image} alt={face.name} className={draw.reversed ? 'reversed' : ''} />
          {draw.card.faces.length > 1 && (
            <button className="flip" onClick={() => setFaceIndex((i) => (i + 1) % 2)}>⟲ Flip</button>
          )}
        </div>
        <div className="focus-text">
          <p className="entry-position">{total > 1 && `${index + 1} · `}{position.label} <span className="muted">— {position.hint}</span></p>
          <p className="entry-detail">{position.detail}</p>
          <h2 className="entry-arcana">
            {arcanaTitle(draw)}
            {draw.reversed && <span className="reversed-tag">Reversed</span>}
          </h2>
          <p>{text.arcana}</p>
          <p>{text.card.join(' ')}</p>
          <p className="entry-credit">
            <a href={draw.card.scryfallUri} target="_blank" rel="noreferrer">{face.name}</a>
            <span className="muted"> · Illustrated by {face.artist ?? draw.card.artist}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
