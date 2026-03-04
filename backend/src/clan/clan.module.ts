import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Clan } from './entities/clan.entity';
import { ClanController } from './clan.controller';
import { ClanService } from './clan.service';

@Module({
  imports: [TypeOrmModule.forFeature([Clan])],
  controllers: [ClanController],
  providers: [ClanService],
  exports: [ClanService],
})
export class ClanModule {}
