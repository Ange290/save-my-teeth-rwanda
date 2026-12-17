import prisma from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { CreateResourceInput, UpdateResourceInput } from './education-resources.schema';

export async function getAllResources(query: { language?: string; category?: string }) {
  const where: Record<string, unknown> = { published: true };
  if (query.language) where['language'] = query.language;
  if (query.category) where['category'] = { contains: query.category, mode: 'insensitive' };
  return prisma.educationResource.findMany({
    where: where as Parameters<typeof prisma.educationResource.findMany>[0]['where'],
    include: { author: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getResourceById(id: string) {
  const resource = await prisma.educationResource.findFirst({
    where: { id, published: true },
    include: { author: { select: { id: true, fullName: true } } },
  });
  if (!resource) throw new AppError('Resource not found', 404);
  return resource;
}

export async function createResource(authorId: string, data: CreateResourceInput) {
  return prisma.educationResource.create({ data: { ...data, authorId } });
}

export async function updateResource(id: string, data: UpdateResourceInput) {
  const existing = await prisma.educationResource.findUnique({ where: { id } });
  if (!existing) throw new AppError('Resource not found', 404);
  return prisma.educationResource.update({ where: { id }, data });
}

export async function deleteResource(id: string) {
  return prisma.educationResource.delete({ where: { id } });
}
