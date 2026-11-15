import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException } from '@nestjs/common';
import { FamiliesService } from './families.service';
import { PrismaService } from '../prisma/prisma.service';

/** بيانات أول نداء على mock — مُنمَّطة بدل any */
const firstData = (mock: jest.Mock) =>
  ((mock.mock.calls as unknown[][])[0][0] as { data: Record<string, unknown> })
    .data;

describe('FamiliesService', () => {
  let service: FamiliesService;

  const prisma = {
    family: {
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    case: { count: jest.fn() },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FamiliesService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<FamiliesService>(FamiliesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('refuses to delete a family that still has cases', async () => {
    prisma.case.count.mockResolvedValue(2);

    await expect(service.remove('family-1')).rejects.toThrow(ConflictException);
    expect(prisma.family.delete).not.toHaveBeenCalled();
  });

  it('deletes a family with no cases', async () => {
    prisma.case.count.mockResolvedValue(0);
    prisma.family.delete.mockResolvedValue({ id: 'family-1' });

    await service.remove('family-1');
    expect(prisma.family.delete).toHaveBeenCalledWith({
      where: { id: 'family-1' },
    });
  });

  it('saves national ID and location, leaving unsent fields untouched', async () => {
    prisma.family.findUnique.mockResolvedValue(null);
    prisma.family.update.mockResolvedValue({ id: 'family-1' });

    await service.update('family-1', {
      nationalId: ' 29001011234567 ',
      city: 'ببا',
      village: 'سدس',
    });

    const data = firstData(prisma.family.update);
    expect(data).toMatchObject({
      nationalId: '29001011234567',
      city: 'ببا',
      village: 'سدس',
    });
    // لم تُرسل → لا تُصفَّر (كان التعديل يعيد الدخل إلى 0 وعدد الأفراد إلى 1)
    expect(data.income).toBeUndefined();
    expect(data.membersCount).toBeUndefined();
  });

  it('rejects a national ID that belongs to another family', async () => {
    prisma.family.findUnique.mockResolvedValue({ id: 'family-2' });

    await expect(
      service.update('family-1', { nationalId: '29001011234567' }),
    ).rejects.toThrow(ConflictException);
    expect(prisma.family.update).not.toHaveBeenCalled();
  });
});
