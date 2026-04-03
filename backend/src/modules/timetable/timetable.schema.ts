import { z } from 'zod';

export const createTimetableSchema = z.object({
  classId: z.string(),
  academicYear: z.number().int().positive(),
  term: z.string(),
});

export const addSlotSchema = z.object({
  dayOfWeek: z.number().min(1).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  subjectId: z.string(),
  teacherId: z.string(),
  roomNumber: z.string().optional(),
});

export const extraClassSchema = z.object({
  timetableId: z.string(),
  dayOfWeek: z.number().min(1).max(6),
  startTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  endTime: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/),
  subjectId: z.string(),
  teacherId: z.string(),
  roomNumber: z.string().optional(),
  reason: z.string().optional(),
});

export const generateAISchema = z.object({
  classId: z.string(),
  academicYear: z.number().int().positive(),
  term: z.string(),
});
