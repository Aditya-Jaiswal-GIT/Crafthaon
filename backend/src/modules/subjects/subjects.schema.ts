import { z } from 'zod';

export const createSubjectSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1),
  credits: z.number().min(0).default(3),
  maxMarks: z.number().positive().default(100),
  departmentId: z.string().optional().nullable(),
});

export const updateSubjectSchema = z.object({
  name: z.string().min(1).optional(),
  code: z.string().min(1).optional(),
  credits: z.number().min(0).optional(),
  maxMarks: z.number().positive().optional(),
  departmentId: z.string().optional().nullable(),
});

export const assignTeacherSchema = z.object({
  teacherId: z.string(),
  subjectId: z.string(),
});
