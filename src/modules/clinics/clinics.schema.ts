import { z } from 'zod';

export const createClinicSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  address: z.string().min(1),
  district: z.string().min(1),
  sector: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email().optional(),
});

export const updateClinicSchema = createClinicSchema.partial();

export type CreateClinicInput = z.infer<typeof createClinicSchema>;
export type UpdateClinicInput = z.infer<typeof updateClinicSchema>;
