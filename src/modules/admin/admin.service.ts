import prisma from '../../config/prisma';
import { Prisma, AccountStatus, VerificationStatus } from '@prisma/client';
import { AppError } from '../../middleware/errorHandler';

export async function getDashboard() {
  const [usersByRole, clinicsByStatus, dentistsByStatus, requestsByStatus, resourceCount] = await Promise.all([
    prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
    prisma.clinic.groupBy({ by: ['verificationStatus'], _count: { _all: true } }),
    prisma.dentist.groupBy({ by: ['verificationStatus'], _count: { _all: true } }),
    prisma.secondOpinionRequest.groupBy({ by: ['status'], _count: { _all: true } }),
    prisma.educationResource.count(),
  ]);
  return { usersByRole, clinicsByStatus, dentistsByStatus, requestsByStatus, resourceCount };
}

export async function getAllUsers(query: { role?: string; accountStatus?: string; page?: string; limit?: string }) {
  const page = parseInt(query.page || '1', 10);
  const limit = parseInt(query.limit || '20', 10);
  const skip = (page - 1) * limit;
  const where: Prisma.UserWhereInput = {};
  if (query.role) where.role = query.role as Prisma.EnumRoleFilter<'User'> | undefined;
  if (query.accountStatus) where.accountStatus = query.accountStatus as Prisma.EnumAccountStatusFilter<'User'> | undefined;
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      select: {
        id: true,
        fullName: true,
        email: true,
        phoneNumber: true,
        role: true,
        accountStatus: true,
        createdAt: true,
        updatedAt: true,
        dentistProfile: { select: { id: true, verificationStatus: true } },
        clinic: { select: { id: true, verificationStatus: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);
  return { users, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function updateUserStatus(id: string, accountStatus: AccountStatus) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError('User not found', 404);
  return prisma.user.update({ where: { id }, data: { accountStatus }, select: { id: true, fullName: true, email: true, role: true, accountStatus: true } });
}

export async function verifyClinic(id: string, verificationStatus: VerificationStatus) {
  const clinic = await prisma.clinic.findUnique({ where: { id } });
  if (!clinic) throw new AppError('Clinic not found', 404);
  return prisma.clinic.update({ where: { id }, data: { verificationStatus } });
}

export async function verifyDentist(id: string, verificationStatus: VerificationStatus) {
  const dentist = await prisma.dentist.findUnique({ where: { id } });
  if (!dentist) throw new AppError('Dentist not found', 404);
  return prisma.dentist.update({ where: { id }, data: { verificationStatus } });
}
