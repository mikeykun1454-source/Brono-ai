import { LearnedPreference } from '../types/borno';

export function recordSelectionPreference(
  current: LearnedPreference[],
  trigger: string,
  chosen: string,
  enabled: boolean,
  isSensitive: boolean
): LearnedPreference[] {
  if (!enabled || isSensitive) return current;
  const cleanTrigger = trigger.trim().toLowerCase();
  const cleanChosen = chosen.trim();
  if (!cleanTrigger || !cleanChosen || cleanTrigger === cleanChosen.toLowerCase()) {
    return current;
  }
  if (cleanTrigger.length > 32 || cleanChosen.length > 64) return current;

  const idx = current.findIndex(
    (item) => item.trigger === cleanTrigger && item.chosen === cleanChosen
  );
  if (idx >= 0) {
    const next = [...current];
    next[idx] = {
      ...next[idx],
      count: next[idx].count + 1,
      updatedAt: Date.now(),
    };
    return next.sort((a, b) => b.count - a.count);
  }

  return [
    { trigger: cleanTrigger, chosen: cleanChosen, count: 1, updatedAt: Date.now() },
    ...current,
  ].slice(0, 180);
}
