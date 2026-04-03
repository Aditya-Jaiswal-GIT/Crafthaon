import { z } from 'zod';

export const addGradeSchema = z.object({
  studentId: z.string(),
  subjectId: z.string(),
  classId: z.string(),
  marksObtained: z.number().min(0),
  maxMarks: z.number().positive(),
  term: z.string(),
  academicYear: z.number().int().positive(),
});

export const bulkAddGradesSchema = z.object({
  subjectId: z.string(),
  classId: z.string(),
  term: z.string(),
  academicYear: z.number().int().positive(),
  maxMarks: z.number().positive(),
  grades: z.array(z.object({
    studentId: z.string(),
    marksObtained: z.number().min(0),
  })),
});
