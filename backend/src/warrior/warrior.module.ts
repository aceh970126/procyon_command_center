import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClanModule } from '../clan/clan.module';
import { Warrior } from './entities/warrior.entity';
import { WarriorController } from './warrior.controller';
import { WarriorService } from './warrior.service';

@Module({
  imports: [TypeOrmModule.forFeature([Warrior]), ClanModule],
  controllers: [WarriorController],
  providers: [WarriorService],
  exports: [WarriorService],
})
export class WarriorModule {}
