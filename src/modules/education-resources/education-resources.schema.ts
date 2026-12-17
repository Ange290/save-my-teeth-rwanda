import { z } from 'zod';

export const createResourceSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  language: z.enum(['ENGLISH', 'KINYARWANDA']),
  category: z.string().min(1),
});

export const updateResourceSchema = createResourceSchema.partial().extend({
  published: z.boolean().optional(),
});

export type CreateResourceInput = z.infer<typeof createResourceSchema>;
export type UpdateResourceInput = z.infer<typeof updateResourceSchema>;
