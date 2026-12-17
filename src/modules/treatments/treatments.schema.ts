import { z } from 'zod';

export const createTreatmentSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  purpose: z.string().optional(),
  benefits: z.string().optional(),
  limitations: z.string().optional(),
  toothPreservationPotential: z.boolean().optional(),
});

export const updateTreatmentSchema = createTreatmentSchema.partial().extend({
  published: z.boolean().optional(),
});

export type CreateTreatmentInput = z.infer<typeof createTreatmentSchema>;
export type UpdateTreatmentInput = z.infer<typeof updateTreatmentSchema>;
