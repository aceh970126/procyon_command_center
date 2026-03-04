import { Controller, Get, Query, Param, ParseUUIDPipe } from '@nestjs/common';
import { WarriorService } from './warrior.service';

@Controller('warriors')
export class WarriorController {
  constructor(private readonly warriorService: WarriorService) {}

  @Get('clans')
  getClanNames() {
    return this.warriorService.getClanNames();
  }

  @Get()
  findAll(
    @Query('clan') clan?: string,
    @Query('sortBy') sortBy?: 'name' | 'rank' | 'morale',
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.warriorService.findAll({ clan, sortBy, sortOrder });
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.warriorService.findOne(id);
  }
}
