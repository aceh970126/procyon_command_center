/**
 * Warrior rank. Progression is strictly linear: SCOUT → SOLDIER → COMMANDER.
 * Rank-skipping is forbidden.
 */
export enum Rank {
  SCOUT = 'SCOUT',
  SOLDIER = 'SOLDIER',
  COMMANDER = 'COMMANDER',
}

/** Order for validation: index = rank level (0 = lowest). */
export const RANK_ORDER: Rank[] = [Rank.SCOUT, Rank.SOLDIER, Rank.COMMANDER];

export function getNextRank(current: Rank): Rank | null {
  const i = RANK_ORDER.indexOf(current);
  if (i < 0 || i >= RANK_ORDER.length - 1) return null;
  return RANK_ORDER[i + 1];
}
