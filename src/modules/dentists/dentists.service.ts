import prisma from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { CreateDentistInput, UpdateDentistInput } from './dentists.schema';

export async function getAllDentists(query: { clinicId?: string; specialization?: string }) {
  const where: Record<string, unknown> = { verificationStatus: 'VERIFIED' };
  if (query.clinicId) where['clinicId'] = query.clinicId;
  if (query.specialization) where['specialization'] = { contains: query.specialization, mode: 'insensitive' };
  return prisma.dentist.findMany({
    where: where as Parameters<typeof prisma.dentist.findMany>[0]['where'],
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      clinic: { select: { id: true, name: true } },
    },
  });
}

export async function getDentistById(id: string) {
  const dentist = await prisma.dentist.findFirst({
    where: { id, verificationStatus: 'VERIFIED' },
    include: {
      user: { select: { id: true, fullName: true, email: true, phoneNumber: true } },
      clinic: { select: { id: true, name: true, district: true, address: true } },
    },
  });
  if (!dentist) throw new AppError('Dentist not found', 404);
  return dentist;
}

export async function createDentist(userId: string, data: CreateDentistInput) {
  const existing = await prisma.dentist.findUnique({ where: { userId } });
  if (existing) throw new AppError('Dentist profile already exists', 409);
  return prisma.dentist.create({ data: { ...data, userId } });
}

export async function updateDentist(id: string, userId: string, data: UpdateDentistInput) {
  const dentist = await prisma.dentist.findUnique({ where: { id } });
  if (!dentist) throw new AppError('Dentist not found', 404);
  if (dentist.userId !== userId) throw new AppError('Forbidden', 403);
  return prisma.dentist.update({ where: { id }, data });
}

export async function deleteDentist(id: string) {
  return prisma.dentist.delete({ where: { id } });
}
