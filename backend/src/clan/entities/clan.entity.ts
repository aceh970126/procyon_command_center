import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('clans')
export class Clan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  name: string;
}
