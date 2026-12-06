import { useEffect, useState } from 'react';

const SEEN_KEY = 'msp.tarotTutorialSeen';

export function tarotTutorialSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    localStorage.setItem(SEEN_KEY, '1');
  } catch {
    // Blocked storage just means the tutorial shows again next time.
  }
}

type Demo = 'deal' | 'flip' | 'reversed' | 'read' | 'focus';

const STEPS: { demo: Demo; title: string; body: string }[] = [
  {
    demo: 'deal',
    title: 'Draw from the deck',
    body: 'Click the deck, or the Draw button, to deal the next card into its place. Cards come out in order, like a real reading.',
  },
  {
    demo: 'flip',
    title: 'The Arcana, as Magic cards',
    body: 'Each card turns over as it lands. Every Major Arcana arrives as a Magic card whose art fits it: The Tower might be a crumbling spire, Death a skeleton.',
  },
  {
    demo: 'reversed',
    title: 'Upside down means reversed',
    body: 'A reversed card reads its shadow meaning, and the Magic card’s colors show their darker side.',
  },
  {
    demo: 'read',
    title: 'Read the cards',
    body: 'Each card gets its arcana’s meaning, shaded by the Magic card’s color, type, keywords and cost. Once every card is down, you get a reading of the whole spread.',
  },
  {
    demo: 'focus',
    title: 'Look closer',
    body: 'Click any card for a close-up. In the Celtic Cross, point at the edge of the Present to lift the card lying across it.',
  },
];

/** A tiny stand-in card face: an "art box" and text lines, so the demo shows no real card. */
function MiniFace() {
  return (
    <span className="tt-face">
      <span className="tt-art" />
      <span className="tt-line" />
      <span className="tt-line short" />
    </span>
  );
}

function MiniBack() {
  return (
    <span className="tc-back">
      <span className="tc-back-ring" />
    </span>
  );
}

function DemoScene({ demo }: { demo: Demo }) {
  switch (demo) {
    case 'deal':
      return (
        <div className="tt-scene tt-deal">
          <span className="tt-card tt-deck"><MiniBack /></span>
          <span className="tt-card tt-slot" />
          <span className="tt-card tt-flyer"><MiniBack /></span>
        </div>
      );
    case 'flip':
      return (
        <div className="tt-scene">
          <span className="tt-card tt-flip">
            <span className="tt-inner">
              <MiniBack />
              <span className="tt-front"><MiniFace /></span>
            </span>
          </span>
        </div>
      );
    case 'reversed':
      return (
        <div className="tt-scene">
          <span className="tt-card tt-reverse"><MiniFace /></span>
          <span className="reversed-tag tt-tag">Reversed</span>
        </div>
      );
    case 'read':
      return (
        <div className="tt-scene tt-read">
          <span className="tt-card"><MiniFace /></span>
          <span className="tt-text">
            <span className="tt-line strong" />
            <span className="tt-line" />
            <span className="tt-line" />
            <span className="tt-line short" />
          </span>
        </div>
      );
    case 'focus':
      return (
        <div className="tt-scene">
          <span className="tt-card tt-zoom"><MiniFace /></span>
          <span className="tt-cursor" aria-hidden>👆</span>
        </div>
      );
  }
}

export default function TarotTutorial({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const step = STEPS[i];
  const last = i === STEPS.length - 1;

  const finish = () => {
    markSeen();
    onDone();
  };
  const next = () => (last ? finish() : setI(i + 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish();
      else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
      else return;
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    // Capture phase so the reading page's own shortcuts (Escape closes the close-up) never see these keys.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  return (
    <div className="tutorial-backdrop" role="dialog" aria-modal aria-labelledby="tarot-tutorial-title">
      <div className="tutorial tarot-tutorial">
        <div className="tutorial-demo" aria-hidden>
          <DemoScene key={i} demo={step.demo} />
        </div>
        <h2 id="tarot-tutorial-title">{step.title}</h2>
        <p>{step.body}</p>
        <div className="dots">
          {STEPS.map((_, n) => <span key={n} className={n === i ? 'on' : ''} />)}
        </div>
        <div className="tutorial-actions">
          <button className="ghost" onClick={finish}>Skip tutorial</button>
          <button className="primary" onClick={next}>{last ? 'Begin' : 'Next'}</button>
        </div>
      </div>
    </div>
  );
}
