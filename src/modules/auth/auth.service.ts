import prisma from '../../config/prisma';
import { hashPassword, comparePassword } from '../../utils/password';
import { signToken } from '../../utils/jwt';
import { AppError } from '../../middleware/errorHandler';
import { RegisterInput, LoginInput, UpdateProfileInput } from './auth.schema';

function omitPassword<T extends { passwordHash: string }>(user: T): Omit<T, 'passwordHash'> {
  const { passwordHash: _, ...rest } = user;
  return rest;
}

export async function register(data: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw new AppError('Email already in use', 409);
  const passwordHash = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: { fullName: data.fullName, email: data.email, passwordHash, phoneNumber: data.phoneNumber, role: data.role },
  });
  return omitPassword(user);
}

export async function login(data: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) throw new AppError('Invalid credentials', 401);
  const valid = await comparePassword(data.password, user.passwordHash);
  if (!valid) throw new AppError('Invalid credentials', 401);
  if (user.accountStatus !== 'ACTIVE') throw new AppError('Account is not active', 403);
  const token = signToken({ id: user.id, email: user.email, role: user.role });
  return { token, user: omitPassword(user) };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('User not found', 404);
  return omitPassword(user);
}

export async function updateMe(userId: string, data: UpdateProfileInput) {
  const user = await prisma.user.update({ where: { id: userId }, data });
  return omitPassword(user);
}
