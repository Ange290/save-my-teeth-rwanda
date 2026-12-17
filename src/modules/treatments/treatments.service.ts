import prisma from '../../config/prisma';
import { AppError } from '../../middleware/errorHandler';
import { CreateTreatmentInput, UpdateTreatmentInput } from './treatments.schema';

function generateSlug(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  let slug = base;
  let count = 0;
  while (true) {
    const existing = await prisma.treatment.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    count++;
    slug = `${base}-${count}`;
  }
}

export async function getAllTreatments() {
  return prisma.treatment.findMany({ where: { published: true } });
}

export async function getTreatmentById(idOrSlug: string) {
  const treatment = await prisma.treatment.findFirst({
    where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }], published: true },
  });
  if (!treatment) throw new AppError('Treatment not found', 404);
  return treatment;
}

export async function createTreatment(data: CreateTreatmentInput) {
  const baseSlug = generateSlug(data.name);
  const slug = await uniqueSlug(baseSlug);
  return prisma.treatment.create({ data: { ...data, slug } });
}

export async function updateTreatment(id: string, data: UpdateTreatmentInput) {
  const existing = await prisma.treatment.findUnique({ where: { id } });
  if (!existing) throw new AppError('Treatment not found', 404);
  let slug = existing.slug;
  if (data.name && data.name !== existing.name) {
    const baseSlug = generateSlug(data.name);
    slug = await uniqueSlug(baseSlug, id);
  }
  return prisma.treatment.update({ where: { id }, data: { ...data, slug } });
}

export async function deleteTreatment(id: string) {
  return prisma.treatment.delete({ where: { id } });
}
