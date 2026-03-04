import {
  Entity,
  PrimaryColumn,
  Column,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';

/**
 * Singleton global energy pool (Clan Hoard).
 * All clans share this; Combat Training consumes 10 Energy per use.
 * Must never drop below zero (enforced with pessimistic locking).
 */
@Entity('hoard')
export class Hoard {
  @PrimaryColumn({ default: 'default' })
  id: string;

  @Column({ type: 'int', default: 100 })
  energy: number;

  @UpdateDateColumn()
  updatedAt: Date;

  @VersionColumn()
  version: number;
}
