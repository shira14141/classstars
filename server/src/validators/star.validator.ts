import { z } from 'zod';

export const giveStarSchema = z.object({
  studentId: z.string().min(1, 'יש לבחור תלמיד'),
  amount: z.number().int().min(1).max(5, 'ניתן לתת בין 1 ל-5 כוכבים'),
  reason: z.string().min(1, 'יש לציין סיבה'),
});
