export const PERKS = [
  'Night Vision',
  'Trash-Hustler',
  'Swift Paws',
  'Mask of Shadows',
  'Tactical Whiskers',
  'Hoarder Instinct',
  'Urban Scout',
] as const;

export type Perk = (typeof PERKS)[number];

export function getRandomPerk(): Perk {
  return PERKS[Math.floor(Math.random() * PERKS.length)];
}
