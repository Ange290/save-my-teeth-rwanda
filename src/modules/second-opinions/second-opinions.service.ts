import prisma from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { CreateRequestInput, UpdateStatusInput, RespondInput } from './second-opinions.schema';
import { Role } from '@prisma/client';

export async function createRequest(patientId: string, data: CreateRequestInput) {
  const dentist = await prisma.dentist.findUnique({ where: { id: data.dentistId } });
  if (!dentist || dentist.verificationStatus !== 'VERIFIED') {
    throw new AppError('Dentist not found or not verified', 400);
  }
  return prisma.secondOpinionRequest.create({
    data: {
      patientId,
      dentistId: data.dentistId,
      description: data.description,
      previousRecommendation: data.previousRecommendation,
      attachmentUrl: data.attachmentUrl,
    },
  });
}

export async function getMyRequests(patientId: string) {
  return prisma.secondOpinionRequest.findMany({
    where: { patientId },
    include: {
      dentist: {
        include: {
          user: { select: { id: true, fullName: true, email: true } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getRequestById(id: string, userId: string, role: Role) {
  const request = await prisma.secondOpinionRequest.findUnique({
    where: { id },
    include: {
      dentist: {
        include: { user: { select: { id: true, fullName: true, email: true } } },
      },
    },
  });
  if (!request) throw new AppError('Request not found', 404);
  if (role === 'PATIENT' && request.patientId !== userId) throw new AppError('Forbidden', 403);
  if (role === 'DENTIST') {
    const dentist = await prisma.dentist.findUnique({ where: { userId } });
    if (!dentist || request.dentistId !== dentist.id) throw new AppError('Forbidden', 403);
  }
  return request;
}

export async function updateStatus(id: string, userId: string, role: Role, data: UpdateStatusInput) {
  const request = await prisma.secondOpinionRequest.findUnique({ where: { id } });
  if (!request) throw new AppError('Request not found', 404);
  if (role === 'DENTIST') {
    const dentist = await prisma.dentist.findUnique({ where: { userId } });
    if (!dentist || request.dentistId !== dentist.id) throw new AppError('Forbidden', 403);
    if (!['IN_REVIEW', 'RESPONDED'].includes(data.status)) throw new AppError('Dentists can only set IN_REVIEW or RESPONDED', 403);
  }
  return prisma.secondOpinionRequest.update({ where: { id }, data: { status: data.status } });
}

export async function respondToRequest(id: string, dentistUserId: string, data: RespondInput) {
  const dentist = await prisma.dentist.findUnique({ where: { userId: dentistUserId } });
  if (!dentist) throw new AppError('Dentist profile not found', 404);
  const request = await prisma.secondOpinionRequest.findUnique({ where: { id } });
  if (!request) throw new AppError('Request not found', 404);
  if (request.dentistId !== dentist.id) throw new AppError('Forbidden', 403);
  return prisma.secondOpinionRequest.update({
    where: { id },
    data: { dentistResponse: data.dentistResponse, status: 'RESPONDED' },
  });
}
