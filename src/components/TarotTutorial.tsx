import { useEffect, useState, type CSSProperties } from 'react';
import type { SpreadId } from '../types';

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

type Demo = 'deal' | 'flip' | 'reversed' | 'read' | 'focus' | 'three' | 'cross' | 'staff';
type Step = { demo: Demo; title: string; body: string };

/** How to read each multi-card spread, shown with a mini map of its layout. */
const SPREAD_STEPS: Partial<Record<SpreadId, Step[]>> = {
  three: [
    {
      demo: 'three',
      title: 'Reading Past · Present · Future',
      body: 'Read the cards left to right as one story. The Past is what led here, the Present is where you stand, and the Future is where things are heading if nothing changes: a direction, not a fixed fate.',
    },
  ],
  celtic: [
    {
      demo: 'cross',
      title: 'The Cross: your situation',
      body: '1 is the heart of the matter, and 2 lies across it: what stands in your way. Below, 3 is the root cause. 4 is what’s fading, 5 above is your goal, and 6 is what comes next.',
    },
    {
      demo: 'staff',
      title: 'The Staff: you, and the outcome',
      body: 'Read the right-hand column from the bottom up: 7 is you, 8 the people around you, 9 your hopes and fears, and 10 where it all leads. Compare 10 with your goal (5) to see if you’re on track.',
    },
  ],
};

const BASE_STEPS: Step[] = [
  {
    demo: 'deal',
    title: 'Draw from the deck',
    body: 'Click the deck, or the Draw button, to deal the next card into its place. Cards come out in order, like a real reading.',
  },
  {
    demo: 'flip',
    title: 'The Arcana, as Magic cards',
    body: 'Each card turns over as it lands, as a Magic card that fits it. The Major Arcana match by art: The Tower might be a crumbling spire, Death a skeleton. In the full deck, the Minor Arcana match by suit color and mana value.',
  },
  {
    demo: 'reversed',
    title: 'Upside down means reversed',
    body: 'A reversed card reads its shadow meaning, and the Magic card’s colors show their darker side.',
  },
  {
    demo: 'read',
    title: 'Read the cards',
    body: 'Each card gets its arcana’s meaning, shaded by the Magic card’s color, type, keywords and cost. Prefer your own take? Choose “Read it myself” to hide the meanings and write your own.',
  },
  {
    demo: 'focus',
    title: 'Look closer',
    body: 'Click any card for a close-up. In the Celtic Cross, point at the edge of the Present to lift the card lying across it.',
  },
];

/** The general steps, with the spread's own steps slotted in before "Read the cards". */
function stepsFor(spread?: SpreadId): Step[] {
  const extra = (spread && SPREAD_STEPS[spread]) ?? [];
  const at = BASE_STEPS.findIndex((s) => s.demo === 'read');
  return [...BASE_STEPS.slice(0, at), ...extra, ...BASE_STEPS.slice(at)];
}

/** Mini map of the Celtic Cross with one group (the Cross or the Staff) lit up in reading order. */
function CelticMap({ focus }: { focus: 'cross' | 'staff' }) {
  return (
    <div className={`tt-celtic focus-${focus}`}>
      {Array.from({ length: 10 }, (_, i) => {
        const group = i < 6 ? 'cross' : 'staff';
        const order = group === 'cross' ? i : i - 6;
        return (
          <span key={i} className={`tt-mini m-${i} ${group}`} style={{ '--d': order } as CSSProperties}>
            {i + 1}
          </span>
        );
      })}
    </div>
  );
}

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
    case 'three':
      return (
        <div className="tt-scene tt-three">
          {['Past', 'Present', 'Future'].map((label, n) => (
            <span key={label} className="tt-three-slot" style={{ '--d': n } as CSSProperties}>
              <span className="tt-mini">{n + 1}</span>
              <span className="tt-three-label">{label}</span>
            </span>
          ))}
          <span className="tt-arrow" />
        </div>
      );
    case 'cross':
    case 'staff':
      return (
        <div className="tt-scene">
          <CelticMap focus={demo} />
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

/** `spread` adds that spread's how-to-read steps; leave it out for the general tour only. */
export default function TarotTutorial({ spread, onDone }: { spread?: SpreadId; onDone: () => void }) {
  const STEPS = stepsFor(spread);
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
