/* The 56 Minor Arcana: four suits of Ace–Ten plus Page, Knight, Queen and King. */

export type Suit = 'wands' | 'cups' | 'swords' | 'pentacles';

export interface MinorArcana {
  name: string;
  suit: Suit;
  /** 1 (Ace) to 10, then 11 Page, 12 Knight, 13 Queen, 14 King. */
  rank: number;
  keywords: { upright: string; reversed: string };
  upright: string;
  reversed: string;
}

export interface SuitInfo {
  name: string;
  element: string;
  /** What the suit is about, for the spread summary. */
  theme: string;
  /** Scryfall color filter: the suit's Magic color(s). */
  colors: string;
}

export const SUITS: Record<Suit, SuitInfo> = {
  wands: { name: 'Wands', element: 'fire', theme: 'drive, creativity and ambition', colors: 'c=r' },
  cups: { name: 'Cups', element: 'water', theme: 'feelings, relationships and intuition', colors: 'c=u' },
  swords: { name: 'Swords', element: 'air', theme: 'thoughts, truth and conflict', colors: '(c=w or c=b)' },
  pentacles: { name: 'Pentacles', element: 'earth', theme: 'work, money, body and home', colors: 'c=g' },
};

const RANK_NAMES = ['Ace', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Page', 'Knight', 'Queen', 'King'];

/**
 * Extra Scryfall terms that make a Magic card fit a rank. Numbered cards match mana value
 * (Ace = 1 … Ten = 10 or more); courts match by art or creature type.
 */
export function rankQuery(rank: number): string {
  if (rank <= 9) return `mv=${rank}`;
  if (rank === 10) return 'mv>=10';
  return ['art:child', 't:knight', 'art:queen', 'art:king'][rank - 11];
}

/** [upright keywords, reversed keywords, upright meaning, reversed meaning], Ace to King. */
type Entry = [string, string, string, string];

const MEANINGS: Record<Suit, Entry[]> = {
  wands: [
    ['inspiration, a spark', 'delays, a spark that won’t catch', 'A new spark of inspiration. An idea or passion is ready to be lit.', 'The spark is there but won’t catch yet. Wait for the right fuel, or ask whether you really want it.'],
    ['planning, bold choices', 'fear of the unknown, playing small', 'The world is in your hands. Plan your next move and dare to think bigger.', 'Staying where it’s safe is costing you. Fear of the unknown keeps the plan on paper.'],
    ['expansion, looking ahead', 'setbacks, limited horizons', 'Your efforts are underway and your ships are on the horizon. Look further ahead.', 'Plans have hit a delay. Reassess before sending more ships out.'],
    ['celebration, homecoming', 'unsettled home, missed joy', 'A moment to celebrate: a milestone, a homecoming, a sense of belonging.', 'Something at home or in your circle feels unsettled. The celebration can wait for the dust to clear.'],
    ['competition, friction', 'avoiding conflict, a truce', 'Clashing egos and friendly rivalry. The friction can sharpen you if you keep it fair.', 'The squabbling is winding down, or being swept under the rug. Decide which.'],
    ['victory, recognition', 'self-doubt, a fall from grace', 'Victory and public recognition. Others see what you have achieved.', 'Success feels hollow or out of reach. Don’t wait for applause to know your worth.'],
    ['standing your ground', 'overwhelm, giving up', 'Hold the high ground. You’re outnumbered, but your position is strong.', 'You’re worn down from defending. Pick the battles worth fighting.'],
    ['speed, swift action', 'delays, scattered energy', 'Things are moving fast. News arrives and plans fly forward.', 'Momentum stalls or scatters. Slow down and aim before you throw.'],
    ['resilience, a last stand', 'exhaustion, paranoia', 'Battered but still standing. One more push and you’re through.', 'You’re running on empty and seeing threats everywhere. Rest is not surrender.'],
    ['burden, responsibility', 'putting the load down', 'You’ve taken on too much. The load is heavy, and the finish line is close.', 'It’s time to put some of it down, or hand it to someone else.'],
    ['curiosity, a new venture', 'false starts, impatience', 'Enthusiastic news or a fresh idea. Explore it with a beginner’s excitement.', 'Lots of ideas, little follow-through. Pick one and see it through.'],
    ['adventure, passion in action', 'recklessness, haste', 'Charge ahead with energy and confidence. Adventure is calling.', 'All fire and no direction. Haste could burn the bridge you’re running across.'],
    ['confidence, warmth', 'jealousy, insecurity', 'Bold, warm and magnetic. Own your space and others will follow your lead.', 'Your fire is turning on itself as self-doubt or envy. Rekindle it for yourself, not against others.'],
    ['vision, leadership', 'domineering, impulsive', 'A natural leader with a clear vision. Take charge and inspire others.', 'Leadership has tipped into control or rash decisions. Lead by example, not by force.'],
  ],
  cups: [
    ['new love, an open heart', 'emotional block, emptiness', 'An overflowing cup: new love, friendship or creative feeling. Let it in.', 'The cup is there but your heart is closed. Something needs healing before it can fill.'],
    ['partnership, mutual attraction', 'imbalance, a strained bond', 'A bond between equals. Connection, attraction or a partnership forming.', 'Something between two people is out of balance. Talk before it drifts further.'],
    ['friendship, celebration', 'overindulgence, gossip', 'Raise a glass with your people. Community and shared joy.', 'Too much of a good time, or a third party stirring trouble in the circle.'],
    ['apathy, contemplation', 'renewed interest, acceptance', 'Bored with what’s on offer, you may miss what’s being handed to you. Look up.', 'You’re waking from the slump and ready to accept what’s offered.'],
    ['loss, regret', 'acceptance, moving on', 'Grieving the spilled cups. But two still stand behind you.', 'Turning around to see what’s left. Forgiveness and recovery begin.'],
    ['nostalgia, innocence', 'stuck in the past', 'Sweet memories and simple kindness. Something from the past returns.', 'Living in the past keeps the present small. Cherish it, then move forward.'],
    ['choices, fantasy', 'clarity, a decision', 'Many tempting options, some of them illusions. Look closely before you choose.', 'The fog clears and you can see which options are real. Time to commit.'],
    ['walking away, seeking more', 'fear of leaving, drifting', 'Leaving something comfortable behind to find deeper meaning.', 'You know it’s time to go but keep staying, or keep wandering without a destination.'],
    ['contentment, a wish granted', 'smugness, unmet wishes', 'The wish card: satisfaction, comfort and getting what you asked for.', 'What you wished for didn’t satisfy, or contentment has become complacency.'],
    ['harmony, family, happiness', 'broken harmony, misaligned values', 'Lasting happiness and emotional fulfilment, shared with the people you love.', 'The picture-perfect home has cracks. Talk about what each person really needs.'],
    ['a creative message, intuition', 'emotional immaturity, blocked creativity', 'A surprising message from your heart or imagination. Stay open to the unexpected.', 'Feelings come out messy or childish. Give them space before acting on them.'],
    ['romance, following the heart', 'moodiness, unrealistic ideals', 'A romantic or creative offer arrives. Follow your heart with grace.', 'Chasing a fantasy, or swept up in moods. Check that the offer is real.'],
    ['compassion, emotional depth', 'overwhelm, losing yourself', 'Calm, intuitive and caring. Lead with empathy and trust your feelings.', 'You’re absorbing everyone else’s emotions. Care for yourself first.'],
    ['emotional balance, diplomacy', 'manipulation, volatility', 'Steady under pressure. Feel deeply, but stay in command of your reactions.', 'Emotions are being bottled up, or used to control others. Find the balance again.'],
  ],
  swords: [
    ['clarity, a breakthrough', 'confusion, harsh words', 'A breakthrough of clarity. Cut through the noise and see the truth.', 'Thoughts are clouded, or the truth is being used as a weapon.'],
    ['a hard choice, stalemate', 'indecision, information overload', 'Blindfolded at a crossroads. Avoiding the choice won’t make it go away.', 'Too much input and no decision. Take off the blindfold and choose.'],
    ['heartbreak, grief', 'healing, release', 'A painful truth or heartbreak. It hurts, and it is also where healing starts.', 'The wound is closing. Let go of the pain you’ve been holding on to.'],
    ['rest, recovery', 'restlessness, burnout', 'Lay down your sword and rest. Recovery is part of the fight.', 'You won’t let yourself stop, and it’s wearing you out.'],
    ['conflict, a hollow win', 'reconciliation, making amends', 'Winning at any cost may cost more than you win. Is it worth it?', 'The fight is over. Time to make amends, or walk away.'],
    ['transition, moving on', 'unfinished business', 'Leaving troubled waters for calmer shores. The crossing is quiet but real.', 'You’re trying to leave, but old baggage keeps pulling you back.'],
    ['strategy, deception', 'coming clean, getting caught', 'Someone is getting away with something, maybe you. Be strategic, but honest.', 'Secrets come out: a confession, or a con revealed.'],
    ['feeling trapped, self-limiting', 'release, a new perspective', 'The bonds are looser than they look. You’re freer than you think.', 'You’re finally seeing your way out, and believing you can leave.'],
    ['anxiety, sleepless nights', 'hope, reaching out', 'Worries loom largest at 3 a.m. Many are worse in your head than in life.', 'The worst of the worry is passing. Talk to someone about it.'],
    ['rock bottom, an ending', 'recovery, the only way is up', 'A painful ending and the absolute bottom. It can’t get worse from here, and the sun is rising.', 'You’ve survived the worst. Recovery has quietly begun.'],
    ['curiosity, new ideas', 'gossip, all talk', 'Sharp, curious and eager to learn. Ask questions and gather information.', 'Lots of talk and little action, or words that cut deeper than intended.'],
    ['ambition, decisive action', 'rash, unfocused', 'Charging forward on a clear idea: fast, focused and determined.', 'Rushing in without a plan, and running over people on the way.'],
    ['clear boundaries, honesty', 'coldness, bitterness', 'Independent and clear-eyed. Speak your truth with fairness.', 'Honesty has turned harsh. Bitterness may be speaking for you.'],
    ['intellect, authority, truth', 'manipulation, abuse of power', 'Clear judgement and fair rules. Decide with your head.', 'Logic is being used to control, or to justify something cruel.'],
  ],
  pentacles: [
    ['opportunity, prosperity', 'a missed chance, poor planning', 'A golden opportunity: a job, money, or a seed that can grow into something real.', 'An opportunity slips by, or the plan won’t hold weight. Look before you invest.'],
    ['balance, juggling', 'overwhelm, dropped balls', 'Juggling priorities with skill. Stay flexible and keep things moving.', 'Too many things in the air. Something is about to drop.'],
    ['teamwork, craft', 'poor collaboration, sloppy work', 'Skilled people building something together. Your craft is noticed.', 'The team isn’t pulling together, or the work is being rushed.'],
    ['security, holding on', 'greed, letting go', 'Holding tight to what you have. Security matters, but so does flow.', 'Clutching too hard, or finally ready to loosen your grip and share.'],
    ['hardship, being left out', 'recovery, help arriving', 'Hard times, out in the cold. Help is nearby if you look for the lit window.', 'The worst of the hardship is passing. Accept the help on offer.'],
    ['generosity, giving and receiving', 'strings attached, debt', 'Giving and receiving in fair measure. Share what you can, accept what you need.', 'Charity with strings attached, or a balance of power that isn’t fair.'],
    ['patience, long-term investment', 'impatience, poor returns', 'The harvest is growing. Step back and assess before the next season.', 'Frustrated by slow results, or investing in something that won’t pay off.'],
    ['diligence, mastery', 'perfectionism, lost focus', 'Head down, honing your craft one piece at a time. Practice pays off.', 'Polishing the same piece forever, or losing focus on the work.'],
    ['independence, comfort', 'overwork, hollow success', 'Self-made comfort and independence. Enjoy the garden you have grown.', 'Success that looks good from outside but feels empty, or costs too much.'],
    ['legacy, lasting wealth', 'family disputes, instability', 'Lasting wealth and legacy: something built to last for generations.', 'Money or inheritance causes rifts. Look at what really matters.'],
    ['ambition, a new skill', 'procrastination, no progress', 'A student with real potential. Start learning, saving or building now.', 'Lots of planning and no progress. Take the first practical step.'],
    ['hard work, routine', 'boredom, stagnation', 'Slow, steady and reliable. Stick to the routine and you’ll get there.', 'The routine has become a rut. Change something small.'],
    ['nurturing, practical care', 'neglect, smothering', 'Down to earth and generous. Make your home and work places where things grow.', 'Caring for everything but yourself, or holding on too tight to home.'],
    ['abundance, discipline', 'greed, stubbornness', 'Wealth and stability built through discipline. Enjoy what you’ve made, and share it.', 'Money and status over everything. Don’t let your possessions own you.'],
  ],
};

export const MINOR_ARCANA: MinorArcana[] = (Object.keys(MEANINGS) as Suit[]).flatMap((suit) =>
  MEANINGS[suit].map(([up, rev, upright, reversed], i) => ({
    name: `${RANK_NAMES[i]} of ${SUITS[suit].name}`,
    suit,
    rank: i + 1,
    keywords: { upright: up, reversed: rev },
    upright,
    reversed,
  })),
);
