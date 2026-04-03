import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const registerSchema = z
  .object({
    email: z.string().email(),
    password: z.string().min(12),
    role: z.enum(['SCHOOL_ADMIN', 'TEACHER', 'STUDENT']),
    schoolId: z.string().optional(),
    schoolCode: z.string().optional(),
    schoolName: z.string().optional(),
    firstName: z.string().min(1),
    lastName: z.string().min(1),
  })
  .superRefine((data, ctx) => {
    const schoolCode = data.schoolCode?.trim();
    const schoolName = data.schoolName?.trim();

    if ((data.role === 'TEACHER' || data.role === 'STUDENT') && !data.schoolId && !schoolCode && !schoolName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['schoolName'],
        message: 'Provide a school code or institution name for teacher and student registration.',
      });
    }

    if (data.role === 'SCHOOL_ADMIN' && !data.schoolId && !schoolName) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['schoolName'],
        message: 'Institution name is required for school administrator registration.',
      });
    }
  });

export const refreshSchema = z.object({ refreshToken: z.string() });

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z.object({
  token: z.string(),
  newPassword: z.string().min(12),
});
