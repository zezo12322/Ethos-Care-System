import { IsOptional, IsString, MaxLength } from 'class-validator';

export class TransitionCaseDto {
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  reason?: string;
}
