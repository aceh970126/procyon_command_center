import { IsString, MinLength } from 'class-validator';

export class RecruitDto {
  @IsString()
  @MinLength(1)
  clan: string;

  @IsString()
  @MinLength(1)
  name: string;
}
