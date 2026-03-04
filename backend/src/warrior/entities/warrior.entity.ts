import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  VersionColumn,
} from 'typeorm';
import { Rank } from '../../common/enums/rank.enum';
import { WarriorState } from '../../common/enums/state.enum';

@Entity('warriors')
export class Warrior {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  clan: string;

  @Column({ type: 'enum', enum: Rank, default: Rank.SCOUT })
  rank: Rank;

  @Column({ type: 'enum', enum: WarriorState, default: WarriorState.IDLE })
  state: WarriorState;

  @Column({ type: 'int', default: 10 })
  strength: number;

  @Column({ type: 'int', default: 10 })
  agility: number;

  @Column({ type: 'int', default: 5 })
  morale: number;

  @Column({ type: 'simple-array', default: '' })
  perks: string[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @VersionColumn()
  version: number;
}
