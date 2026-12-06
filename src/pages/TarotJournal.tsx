import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { getReadings } from '../lib/storage';
import { deckTitle, hasNotes, notesOf, SPREADS } from '../lib/tarot';
import { useTarotPrefs } from '../lib/tarotPrefs';

/** Every reading you wrote something about, newest first, searchable. */
export default function TarotJournal() {
  const [prefs] = useTarotPrefs();
  const [query, setQuery] = useState('');
  const entries = useMemo(
    () =>
      getReadings()
        .filter(hasNotes)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [],
  );

  const q = query.trim().toLowerCase();
  const shown = q
    ? entries.filter((r) => {
        const { cards, overall } = notesOf(r);
        const haystack = [
          r.question ?? '',
          overall,
          SPREADS[r.spread].title,
          ...cards.flatMap((c) => [c.text, c.draw.card.name, deckTitle(c.draw.arcana)]),
        ];
        return haystack.some((s) => s.toLowerCase().includes(q));
      })
    : entries;

  return (
    <div className="setup tarot-journal">
      <Link to="/tarot" className="back">← Tarot</Link>
      <header className="setup-head">
        <span className="mode-emoji">📓</span>
        <div>
          <h1>Your journal</h1>
          <p>Everything you’ve written about your readings, newest first.</p>
        </div>
      </header>

      {entries.length === 0 ? (
        <section className="panel">
          <p>No notes yet.</p>
          <p className="muted">
            During a reading, choose “Read it myself” (or “Add a note” under a card) and write what the cards say to you.
            Your notes collect here.
          </p>
          <Link className="primary" to="/tarot">Start a reading</Link>
        </section>
      ) : (
        <>
          <input
            className="journal-search"
            type="search"
            placeholder="Search your notes, questions and cards…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search the journal"
          />
          {shown.length === 0 && <p className="muted center">Nothing matches “{query.trim()}”.</p>}
          <ol className="journal-list">
            {shown.map((r) => {
              const { cards, overall } = notesOf(r);
              const spread = SPREADS[r.spread];
              return (
                <li key={r.id} className="panel journal-entry">
                  <header className="journal-head">
                    <span>
                      <strong>{spread.title}</strong>
                      <span className="muted"> · {new Date(r.createdAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                    </span>
                    <Link to={`/tarot/${r.id}`}>Open reading →</Link>
                  </header>
                  {r.question && <p className="asked">“{r.question}”</p>}
                  {overall && <p className="journal-note">{overall}</p>}
                  {cards.length > 0 && (
                    <ul className="journal-cards">
                      {cards.map(({ index, draw, text }) => {
                        const face = draw.card.faces[0];
                        return (
                          <li key={index}>
                            <img
                              src={prefs.artOnly ? face.artCrop : face.image}
                              alt=""
                              loading="lazy"
                              className={`${prefs.artOnly ? 'art' : ''} ${draw.reversed ? 'reversed' : ''}`}
                            />
                            <div>
                              <p className="entry-position">{spread.positions[index]?.label}</p>
                              <p className="journal-card-title">
                                {prefs.headline === 'card' ? draw.card.name : deckTitle(draw.arcana)}
                                {draw.reversed && <span className="muted"> · reversed</span>}
                              </p>
                              <p className="journal-note">{text}</p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ol>
        </>
      )}
    </div>
  );
}
