import { Controller, Get } from '@nestjs/common';
import { HoardService } from './hoard.service';

@Controller('hoard')
export class HoardController {
  constructor(private readonly hoardService: HoardService) {}

  @Get()
  async getEnergy() {
    const energy = await this.hoardService.getEnergy();
    return { energy };
  }
}
