import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hoard } from './entities/hoard.entity';
import { HoardController } from './hoard.controller';
import { HoardService } from './hoard.service';

@Module({
  imports: [TypeOrmModule.forFeature([Hoard])],
  controllers: [HoardController],
  providers: [HoardService],
  exports: [HoardService],
})
export class HoardModule {}
