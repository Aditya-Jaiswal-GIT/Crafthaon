import { z } from 'zod';

export const createClassSchema = z.object({
  name: z.string().min(1),
  gradeLevel: z.string().min(1),
  section: z.string().min(1),
  year: z.number().int().positive(),
  teacherId: z.string().optional().nullable(),
});

export const updateClassSchema = z.object({
  name: z.string().min(1).optional(),
  gradeLevel: z.string().min(1).optional(),
  section: z.string().min(1).optional(),
  year: z.number().int().positive().optional(),
  teacherId: z.string().optional().nullable(),
});
