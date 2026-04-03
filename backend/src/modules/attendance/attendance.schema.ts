import { z } from 'zod';

export const markAttendanceSchema = z.object({
  studentId: z.string(),
  classId: z.string(),
  date: z.string(),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
  notes: z.string().optional(),
});

export const bulkMarkAttendanceSchema = z.object({
  classId: z.string(),
  date: z.string(),
  attendance: z.array(z.object({
    studentId: z.string(),
    status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED']),
    notes: z.string().optional(),
  })),
});
