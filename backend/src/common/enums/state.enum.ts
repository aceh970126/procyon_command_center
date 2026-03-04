/**
 * Warrior state. A warrior can only be in one state at a time.
 * Combat Training and Promotion may only start when state is IDLE.
 */
export enum WarriorState {
  IDLE = 'IDLE',
  TRAINING = 'TRAINING',
  RESTING = 'RESTING',
}
