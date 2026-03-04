import { Body, Controller, Get, Post } from '@nestjs/common';
import { ClanService } from './clan.service';
import { CreateClanDto } from './dto/create-clan.dto';

@Controller('clans')
export class ClanController {
  constructor(private readonly clanService: ClanService) {}

  @Get()
  findAll() {
    return this.clanService.findAll();
  }

  @Post()
  create(@Body() dto: CreateClanDto) {
    return this.clanService.create(dto.name);
  }
}
