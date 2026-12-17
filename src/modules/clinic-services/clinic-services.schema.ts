import { z } from 'zod';

export const createClinicServiceSchema = z.object({
  clinicId: z.string().uuid(),
  treatmentId: z.string().uuid(),
  estimatedPriceRwf: z.number().int().positive(),
  availability: z.boolean().optional(),
});

export const updateClinicServiceSchema = z.object({
  estimatedPriceRwf: z.number().int().positive().optional(),
  availability: z.boolean().optional(),
});

export type CreateClinicServiceInput = z.infer<typeof createClinicServiceSchema>;
export type UpdateClinicServiceInput = z.infer<typeof updateClinicServiceSchema>;
