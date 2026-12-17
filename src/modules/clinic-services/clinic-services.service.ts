import prisma from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { CreateClinicServiceInput, UpdateClinicServiceInput } from './clinic-services.schema';

export const PRICE_DISCLAIMER = 'Prices are estimates and may change after professional examination.';

export async function getAllClinicServices(query: { treatmentId?: string; district?: string; clinicId?: string }) {
  const where: Record<string, unknown> = { clinic: { verificationStatus: 'VERIFIED' } };
  if (query.treatmentId) where['treatmentId'] = query.treatmentId;
  if (query.clinicId) where['clinicId'] = query.clinicId;
  if (query.district) {
    (where['clinic'] as Record<string, unknown>)['district'] = query.district;
  }
  return prisma.clinicService.findMany({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    where: where as any,
    include: {
      clinic: { select: { id: true, name: true, district: true, address: true } },
      treatment: { select: { id: true, name: true, slug: true } },
    },
  });
}

export async function getClinicServiceById(id: string) {
  const service = await prisma.clinicService.findUnique({
    where: { id },
    include: {
      clinic: { select: { id: true, name: true, district: true } },
      treatment: { select: { id: true, name: true, slug: true } },
    },
  });
  if (!service) throw new AppError('Clinic service not found', 404);
  return service;
}

export async function createClinicService(ownerId: string, data: CreateClinicServiceInput, role?: string) {
  const clinic = await prisma.clinic.findUnique({ where: { id: data.clinicId } });
  if (!clinic) throw new AppError('Clinic not found', 404);
  if (role !== 'ADMIN' && clinic.ownerId !== ownerId) throw new AppError('Forbidden: you do not own this clinic', 403);
  return prisma.clinicService.create({ data });
}

export async function updateClinicService(id: string, ownerId: string, data: UpdateClinicServiceInput, role?: string) {
  const service = await prisma.clinicService.findUnique({ where: { id }, include: { clinic: true } });
  if (!service) throw new AppError('Clinic service not found', 404);
  if (role !== 'ADMIN' && service.clinic.ownerId !== ownerId) throw new AppError('Forbidden', 403);
  return prisma.clinicService.update({ where: { id }, data });
}

export async function deleteClinicService(id: string, ownerId: string, role?: string) {
  const service = await prisma.clinicService.findUnique({ where: { id }, include: { clinic: true } });
  if (!service) throw new AppError('Clinic service not found', 404);
  if (role !== 'ADMIN' && service.clinic.ownerId !== ownerId) throw new AppError('Forbidden', 403);
  return prisma.clinicService.delete({ where: { id } });
}
