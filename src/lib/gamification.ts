import { logAnalytics } from './store';

const LEVELS = [
  { name: 'Beginner', min: 0 },
  { name: 'Learner', min: 100 },
  { name: 'Scholar', min: 350 },
  { name: 'Expert', min: 800 },
  { name: 'Master', min: 1500 },
  { name: 'Genius', min: 3000 },
];

const BADGES: Record<string, string> = {
  first_question: 'First Question',
  streak_3: '3-Day Streak',
  streak_7: '7-Day Streak',
  quiz_master: 'Quiz Master',
  polyglot: 'Polyglot',
  scholar: 'Scholar',
};

export function levelForXP(xp: number) {
  let level = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.min) level = l;
  const next = LEVELS.find((l) => l.min > xp);
  return {
    level: level.name,
    xp,
    toNext: next ? next.min - xp : 0,
    nextLevel: next?.name ?? MAX_LABEL,
    progress: next ? ((xp - level.min) / (next.min - level.min)) * 100 : 100,
  };
}

const MAX_LABEL = 'Maxed';

export function badgeLabel(id: string) {
  return BADGES[id] ?? id;
}

export async function awardXP(amount: number, reason: string) {
  await logAnalytics('xp', reason, amount);
}

export async function awardBadge(id: string) {
  await logAnalytics('badge', null, 0, { badge: id });
}

export async function recordPractice(correct: boolean, subject: string) {
  await logAnalytics('practice', subject, correct ? 1 : 0, { correct });
  if (correct) await awardXP(20, subject);
  else await awardXP(5, subject);
}

export async function recordQuestion(subject: string) {
  await logAnalytics('question_solved', subject, 1);
  await awardXP(10, subject);
}
