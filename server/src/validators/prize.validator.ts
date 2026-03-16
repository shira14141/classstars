import { z } from 'zod';

export const createPrizeSchema = z.object({
  classId: z.string().min(1, 'יש לציין כיתה'),
  name: z.string().min(1, 'יש לציין שם פרס'),
  emoji: z.string().default('🎁'),
  weight: z.number().int().min(1).default(1),
});

export const updatePrizeSchema = z.object({
  name: z.string().min(1).optional(),
  emoji: z.string().optional(),
  weight: z.number().int().min(1).optional(),
  isActive: z.boolean().optional(),
});
