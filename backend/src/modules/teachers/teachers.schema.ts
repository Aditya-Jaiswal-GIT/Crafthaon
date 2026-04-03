import { z } from 'zod';

export const createTeacherSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  address: z.string().optional(),
  qualifications: z.string().optional(),
  departmentId: z.string().optional(),
  hireDate: z.string().optional(),
});

export const updateTeacherSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  qualifications: z.string().optional().nullable(),
  departmentId: z.string().optional().nullable(),
  hireDate: z.string().optional().nullable(),
});

export const assignSubjectSchema = z.object({
  subjectId: z.string(),
});
