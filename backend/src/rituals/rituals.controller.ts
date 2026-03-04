import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
import { RitualsService } from './rituals.service';
import { RecruitDto } from './dto/recruit.dto';

@Controller('rituals')
export class RitualsController {
  constructor(private readonly rituals: RitualsService) {}

  @Post('recruit')
  recruit(@Body() dto: RecruitDto) {
    return this.rituals.recruit(dto.clan, dto.name);
  }

  @Post('promote/:warriorId')
  promote(@Param('warriorId', ParseUUIDPipe) warriorId: string) {
    return this.rituals.promote(warriorId);
  }

  @Post('encourage/:warriorId')
  encourage(@Param('warriorId', ParseUUIDPipe) warriorId: string) {
    return this.rituals.encourage(warriorId);
  }

  @Post('combat-training/:warriorId')
  combatTraining(@Param('warriorId', ParseUUIDPipe) warriorId: string) {
    return this.rituals.combatTraining(warriorId);
  }
}
