import { Request, Response, NextFunction } from 'express';
import * as gradesService from './grades.service';
import { sendSuccess, sendError } from '../../utils/response';

export async function addGrade(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, schoolId } = req.user!;
    const grade = await gradesService.addGrade(req.body, userId, schoolId);
    return sendSuccess(res, grade);
  } catch (err) { next(err); }
}

export async function bulkAddGrades(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, schoolId } = req.user!;
    const results = await gradesService.bulkAddGrades(req.body, userId, schoolId);
    return sendSuccess(res, results);
  } catch (err) { next(err); }
}

export async function getStudentGrades(req: Request, res: Response, next: NextFunction) {
  try {
    const { studentId } = req.params;
    const grades = await gradesService.getStudentGrades(studentId, req.user!.schoolId);
    return sendSuccess(res, grades);
  } catch (err) { next(err); }
}

export async function getClassGrades(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId } = req.params;
    const { schoolId } = req.user!;
    const { subjectId, term, academicYear } = req.query;
    if (!subjectId || !term || !academicYear) return sendError(res, 'MISSING_PARAMS', 'Subject, Term, AcademicYear are required', 400);

    const grades = await gradesService.getClassGrades(classId, subjectId as string, term as string, parseInt(academicYear as string), schoolId);
    return sendSuccess(res, grades);
  } catch (err) { next(err); }
}

export async function bulkUploadExcel(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const { classId, subjectId, term, year } = req.body;
    if (!classId || !subjectId || !term || !year) {
      return res.status(400).json({ success: false, error: 'classId, subjectId, term, and year are required' });
    }

    const academicYear = parseInt(year as string, 10);
    const results = await gradesService.bulkUploadGradesFromExcel(
      req.user!.schoolId,
      req.file.buffer,
      classId as string,
      subjectId as string,
      term as string,
      academicYear,
      req.user!.userId
    );

    return sendSuccess(res, results);
  } catch (err) { next(err); }
}
