import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Hoard } from '../hoard/entities/hoard.entity';
import { HoardService } from '../hoard/hoard.service';
import { Warrior } from '../warrior/entities/warrior.entity';
import { WarriorService } from '../warrior/warrior.service';
import { Rank, getNextRank } from '../common/enums/rank.enum';
import { WarriorState } from '../common/enums/state.enum';
import { getRandomPerk } from '../common/enums/perk.enum';

@Injectable()
export class RitualsService {
  constructor(
    @InjectRepository(Warrior)
    private readonly warriorRepo: Repository<Warrior>,
    private readonly warriorService: WarriorService,
    private readonly hoardService: HoardService,
    private readonly dataSource: DataSource,
  ) {}

  /** Recruit: Add a new warrior with a clan name (initial state IDLE, rank SCOUT). */
  async recruit(clan: string, name: string): Promise<Warrior> {
    const warrior = this.warriorRepo.create({
      name: name.trim(),
      clan: clan.trim(),
      rank: Rank.SCOUT,
      state: WarriorState.IDLE,
      strength: 10,
      agility: 10,
      morale: 5,
      perks: [],
    });
    return this.warriorRepo.save(warrior);
  }

  /** Promote: Upgrade rank (Scout → Soldier → Commander). Only when Idle. No rank-skipping. */
  async promote(warriorId: string): Promise<Warrior> {
    return this.dataSource.transaction(async (manager) => {
      const warrior = await manager.getRepository(Warrior).createQueryBuilder('w')
        .setLock('pessimistic_write')
        .where('w.id = :id', { id: warriorId })
        .getOne();

      if (!warrior) throw new BadRequestException('Warrior not found');
      if (warrior.state !== WarriorState.IDLE) {
        throw new BadRequestException('Warrior must be Idle to be promoted');
      }

      const nextRank = getNextRank(warrior.rank);
      if (!nextRank) {
        throw new BadRequestException('Warrior is already at highest rank');
      }

      warrior.rank = nextRank;
      return manager.save(warrior);
    });
  }

  /** Encourage: Morale +1 and assign a random Perk. */
  async encourage(warriorId: string): Promise<Warrior> {
    const warrior = await this.warriorService.findOne(warriorId);
    if (!warrior) throw new BadRequestException('Warrior not found');

    warrior.morale += 1;
    const newPerk = getRandomPerk();
    warrior.perks = [...(warrior.perks || []), newPerk];
    return this.warriorRepo.save(warrior);
  }

  /**
   * Combat Training: Consume 10 Energy from Hoard, increase Strength or Agility by random amount.
   * Only when warrior is Idle. Hoard must not drop below zero (atomic with lock).
   */
  async combatTraining(warriorId: string): Promise<Warrior> {
    const cost = this.hoardService.getCombatTrainingCost();

    return this.dataSource.transaction(async (manager) => {
      const warrior = await manager.getRepository(Warrior).createQueryBuilder('w')
        .setLock('pessimistic_write')
        .where('w.id = :id', { id: warriorId })
        .getOne();

      if (!warrior) throw new BadRequestException('Warrior not found');
      if (warrior.state !== WarriorState.IDLE) {
        throw new BadRequestException('Warrior must be Idle to start Combat Training');
      }

      const hoard = await manager.getRepository(Hoard)
        .createQueryBuilder('hoard')
        .setLock('pessimistic_write')
        .where('hoard.id = :id', { id: 'default' })
        .getOne();

      if (!hoard || hoard.energy < cost) {
        throw new BadRequestException('Insufficient energy in the Clan Hoard');
      }

      hoard.energy -= cost;
      await manager.save(hoard);

      warrior.state = WarriorState.TRAINING;
      await manager.save(warrior);

      const stat = Math.random() < 0.5 ? 'strength' : 'agility';
      const amount = 1 + Math.floor(Math.random() * 3);
      if (stat === 'strength') warrior.strength += amount;
      else warrior.agility += amount;

      warrior.state = WarriorState.IDLE;
      return manager.save(warrior);
    });
  }
}
