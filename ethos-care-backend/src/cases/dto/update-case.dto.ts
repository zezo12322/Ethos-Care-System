import { PartialType } from '@nestjs/mapped-types';
import { CreateCaseDto } from './create-case.dto';
import { IsOptional, IsString } from 'class-validator';

// المرحلة والقرار يتغيّران عبر /transitions فقط (صلاحيات + سجل)، لا عبر PATCH
export class UpdateCaseDto extends PartialType(CreateCaseDto) {
  @IsString()
  @IsOptional()
  completenessStatus?: string;
}
