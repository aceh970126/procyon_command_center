import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Clan } from './entities/clan.entity';

@Injectable()
export class ClanService {
  constructor(
    @InjectRepository(Clan)
    private readonly clanRepo: Repository<Clan>,
  ) {}

  async findAll(): Promise<Clan[]> {
    return this.clanRepo.find({ order: { name: 'ASC' } });
  }

  async create(name: string): Promise<Clan> {
    const trimmed = name.trim();
    const existing = await this.clanRepo.findOne({ where: { name: trimmed } });
    if (existing) throw new ConflictException('A clan with this name already exists');
    const clan = this.clanRepo.create({ name: trimmed });
    return this.clanRepo.save(clan);
  }
}
