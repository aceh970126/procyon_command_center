import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ClanModule } from './clan/clan.module';
import { Clan } from './clan/entities/clan.entity';
import { HoardModule } from './hoard/hoard.module';
import { Hoard } from './hoard/entities/hoard.entity';
import { WarriorModule } from './warrior/warrior.module';
import { Warrior } from './warrior/entities/warrior.entity';
import { RitualsModule } from './rituals/rituals.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST ?? 'localhost',
      port: parseInt(process.env.DB_PORT ?? '5432', 10),
      username: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'postgres',
      database: process.env.DB_NAME ?? 'procyon',
      entities: [Clan, Warrior, Hoard],
      // Allow schema sync in Docker when DB_SYNCHRONIZE=true (tables created on startup)
      synchronize: process.env.DB_SYNCHRONIZE === 'true' || process.env.NODE_ENV !== 'production',
      logging: process.env.NODE_ENV === 'development',
    }),
    ClanModule,
    WarriorModule,
    HoardModule,
    RitualsModule,
  ],
})
export class AppModule {}
