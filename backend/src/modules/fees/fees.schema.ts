import { z } from 'zod';

export const createFeeSchema = z.object({
  studentId: z.string().cuid(),
  amount: z.number().positive(),
  dueDate: z.string().transform((str) => new Date(str)),
  term: z.string().min(1),
  academicYear: z.number().int().positive(),
  description: z.string().optional()
});

export const recordPaymentSchema = z.object({
  amount: z.number().positive(),
  paidDate: z.string().transform((str) => new Date(str))
});
