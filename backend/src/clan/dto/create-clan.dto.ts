import { IsString, MinLength } from 'class-validator';

export class CreateClanDto {
  @IsString()
  @MinLength(1, { message: 'Clan name is required' })
  name: string;
}
