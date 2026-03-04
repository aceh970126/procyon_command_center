import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HoardModule } from '../hoard/hoard.module';
import { Warrior } from '../warrior/entities/warrior.entity';
import { WarriorModule } from '../warrior/warrior.module';
import { RitualsController } from './rituals.controller';
import { RitualsService } from './rituals.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Warrior]),
    WarriorModule,
    HoardModule,
  ],
  controllers: [RitualsController],
  providers: [RitualsService],
})
export class RitualsModule {}
