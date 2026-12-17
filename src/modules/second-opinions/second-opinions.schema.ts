import { z } from 'zod';

export const createRequestSchema = z.object({
  dentistId: z.string().uuid(),
  description: z.string().min(20),
  previousRecommendation: z.string().min(10),
  attachmentUrl: z.string().url().optional(),
});

export const updateStatusSchema = z.object({
  status: z.enum(['IN_REVIEW', 'RESPONDED', 'CLOSED']),
});

export const respondSchema = z.object({
  dentistResponse: z.string().min(20),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
export type RespondInput = z.infer<typeof respondSchema>;
