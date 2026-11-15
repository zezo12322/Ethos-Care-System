import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FamiliesService } from './families.service';
import { CreateFamilyDto } from './dto/create-family.dto';
import { UpdateFamilyDto } from './dto/update-family.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthUser } from '../auth/interfaces/auth-user.interface';
import type { Family } from '@prisma/client';

/** شكل الأسرة في القائمة وردود الإنشاء/التعديل */
const toListItem = (f: Family) => ({
  id: f.id,
  headName: f.headName,
  nationalId: f.nationalId,
  membersCount: f.membersCount,
  income: f.income ? `${f.income} ج.م` : 'غير محدد',
  address: f.address || f.addressDetails || 'غير محدد',
  addressDetails: f.addressDetails,
  phone: f.phone,
  city: f.city,
  village: f.village,
  socialStatus: f.socialStatus,
  job: f.job,
  education: f.education,
  lastVisit: f.lastVisit ? f.lastVisit.toISOString().split('T')[0] : 'غير محدد',
  status: f.status,
  createdAt: f.createdAt.toISOString(),
  updatedAt: f.updatedAt.toISOString(),
});

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN', 'CEO', 'CASE_WORKER', 'CALL_CENTER')
@Controller('families')
export class FamiliesController {
  constructor(private familiesService: FamiliesService) {}

  @Get()
  async findAll(
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const families = await this.familiesService.findAll({ status, search });
    return families.map((f) => ({ ...toListItem(f), cases: f.cases }));
  }

  @Get(':id')
  @Roles('ADMIN', 'CEO', 'CASE_WORKER', 'CALL_CENTER', 'VOLUNTEER')
  async findOne(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    const family = await this.familiesService.findOne(id);
    if (user.role !== 'VOLUNTEER') return family;
    // المتطوع يحتاج بيانات الأسرة وأفرادها لتسجيل حالة فقط — لا حالاتها ولا سجلّها
    const { cases, ...familyOnly } = family;
    void cases;
    return familyOnly;
  }

  @Post()
  @Roles('ADMIN', 'CEO', 'CASE_WORKER', 'VOLUNTEER')
  async create(@Body() newFamily: CreateFamilyDto) {
    return toListItem(await this.familiesService.create(newFamily));
  }

  @Patch(':id')
  @Roles('ADMIN', 'CEO', 'CASE_WORKER')
  async update(@Param('id') id: string, @Body() updateData: UpdateFamilyDto) {
    return toListItem(await this.familiesService.update(id, updateData));
  }

  @Delete(':id')
  @Roles('ADMIN', 'CEO', 'CASE_WORKER')
  async remove(@Param('id') id: string) {
    return this.familiesService.remove(id);
  }
}
