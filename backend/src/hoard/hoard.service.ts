import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Hoard } from './entities/hoard.entity';

const HOARD_ID = 'default';
const COMBAT_TRAINING_COST = 10;
const INITIAL_ENERGY = 100;

@Injectable()
export class HoardService implements OnModuleInit {
  constructor(
    @InjectRepository(Hoard)
    private readonly hoardRepo: Repository<Hoard>,
    private readonly dataSource: DataSource,
  ) {}

  async onModuleInit() {
    const existing = await this.hoardRepo.findOne({ where: { id: HOARD_ID } });
    if (!existing) {
      await this.hoardRepo.save(this.hoardRepo.create({ id: HOARD_ID, energy: INITIAL_ENERGY }));
    }
  }

  async getEnergy(): Promise<number> {
    const hoard = await this.hoardRepo.findOne({ where: { id: HOARD_ID } });
    return hoard?.energy ?? 0;
  }

  /**
   * Atomically consume energy from the Hoard. Fails if balance would go below zero.
   * Uses pessimistic lock to prevent race conditions under concurrency.
   */
  async consumeEnergy(amount: number): Promise<{ success: boolean; remaining?: number }> {
    return this.dataSource.transaction(async (manager) => {
      const hoard = await manager.getRepository(Hoard).createQueryBuilder('hoard')
        .setLock('pessimistic_write')
        .where('hoard.id = :id', { id: HOARD_ID })
        .getOne();

      if (!hoard || hoard.energy < amount) {
        return { success: false };
      }

      hoard.energy -= amount;
      await manager.save(hoard);
      return { success: true, remaining: hoard.energy };
    });
  }

  getCombatTrainingCost(): number {
    return COMBAT_TRAINING_COST;
  }
}
