import prisma from '../../config/prisma';
import { Prisma } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';
import { CreateClinicInput, UpdateClinicInput } from './clinics.schema';

export async function getAllClinics(query: { district?: string; search?: string; treatmentId?: string }) {
  const where: Prisma.ClinicWhereInput = { verificationStatus: 'VERIFIED' };
  if (query.district) where.district = query.district;
  if (query.search) where.name = { contains: query.search, mode: 'insensitive' };
  if (query.treatmentId) {
    where.clinicServices = { some: { treatmentId: query.treatmentId } };
  }
  return prisma.clinic.findMany({
    where,
    include: {
      clinicServices: { include: { treatment: { select: { id: true, name: true, slug: true } } } },
      dentists: {
        where: { verificationStatus: 'VERIFIED' },
        include: { user: { select: { id: true, fullName: true, email: true } } },
      },
    },
  });
}

export async function getClinicById(id: string) {
  const clinic = await prisma.clinic.findFirst({
    where: { id, verificationStatus: 'VERIFIED' },
    include: {
      clinicServices: { include: { treatment: true } },
      dentists: {
        where: { verificationStatus: 'VERIFIED' },
        include: { user: { select: { id: true, fullName: true, email: true } } },
      },
      owner: { select: { id: true, fullName: true, email: true } },
    },
  });
  if (!clinic) throw new AppError('Clinic not found', 404);
  return clinic;
}

export async function createClinic(ownerId: string, data: CreateClinicInput) {
  const existing = await prisma.clinic.findUnique({ where: { ownerId } });
  if (existing) throw new AppError('You already own a clinic', 409);
  return prisma.clinic.create({ data: { ...data, ownerId } });
}

export async function updateClinic(id: string, ownerId: string, data: UpdateClinicInput, role?: string) {
  const clinic = await prisma.clinic.findUnique({ where: { id } });
  if (!clinic) throw new AppError('Clinic not found', 404);
  if (role !== 'ADMIN' && clinic.ownerId !== ownerId) throw new AppError('Forbidden', 403);
  return prisma.clinic.update({ where: { id }, data });
}

export async function deleteClinic(id: string) {
  return prisma.clinic.delete({ where: { id } });
}
