import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClanService } from '../clan/clan.service';
import { Warrior } from './entities/warrior.entity';

export interface WarriorListFilters {
  clan?: string;
  sortBy?: 'name' | 'rank' | 'morale';
  sortOrder?: 'asc' | 'desc';
}

@Injectable()
export class WarriorService {
  constructor(
    @InjectRepository(Warrior)
    private readonly warriorRepo: Repository<Warrior>,
    private readonly clanService: ClanService,
  ) {}

  async findAll(filters: WarriorListFilters = {}): Promise<Warrior[]> {
    const qb = this.warriorRepo.createQueryBuilder('warrior');

    if (filters.clan) {
      qb.andWhere('warrior.clan = :clan', { clan: filters.clan });
    }

    const sortBy = filters.sortBy ?? 'name';
    const sortOrder = (filters.sortOrder ?? 'asc').toUpperCase() as 'ASC' | 'DESC';
    qb.orderBy(`warrior.${sortBy}`, sortOrder);

    return qb.getMany();
  }

  async findOne(id: string): Promise<Warrior | null> {
    return this.warriorRepo.findOne({ where: { id } });
  }

  /** All clan names: from clans table + distinct from warriors (for filter and recruit). */
  async getClanNames(): Promise<string[]> {
    const [fromWarriors, fromClans] = await Promise.all([
      this.warriorRepo
        .createQueryBuilder('warrior')
        .select('DISTINCT warrior.clan')
        .where('warrior.clan != :empty', { empty: '' })
        .getRawMany()
        .then((rows) => rows.map((r) => r.clan).filter(Boolean)),
      this.clanService.findAll().then((clans) => clans.map((c) => c.name)),
    ]);
    return [...new Set([...fromClans, ...fromWarriors])].sort();
  }
}
