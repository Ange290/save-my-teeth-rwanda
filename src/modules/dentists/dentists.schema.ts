import { z } from 'zod';

export const createDentistSchema = z.object({
  clinicId: z.string().uuid().optional(),
  licenseNumber: z.string().min(1),
  specialization: z.string().min(1),
  professionalBiography: z.string().optional(),
});

export const updateDentistSchema = createDentistSchema.partial();

export type CreateDentistInput = z.infer<typeof createDentistSchema>;
export type UpdateDentistInput = z.infer<typeof updateDentistSchema>;
