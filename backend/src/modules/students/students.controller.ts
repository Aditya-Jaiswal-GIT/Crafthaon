import { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../../utils/response';
import * as studentsService from './students.service';

function canAccessOwnStudentRecord(req: Request, studentUserId?: string) {
  return req.user?.role !== 'STUDENT' || req.user.userId === studentUserId;
}

export async function listStudents(req: Request, res: Response, next: NextFunction) {
  try {
    const students = await studentsService.getAllStudents(req.user!.schoolId, req.query);
    return sendSuccess(res, students);
  } catch (error) {
    return next(error);
  }
}

export async function getStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentsService.getStudentById(req.params.id, req.user!.schoolId);

    if (!student) {
      return sendError(res, 'STUDENT_NOT_FOUND', 'Student not found', 404);
    }

    if (!canAccessOwnStudentRecord(req, student.user.id)) {
      return sendError(res, 'FORBIDDEN', 'You can only access your own record', 403);
    }

    return sendSuccess(res, student);
  } catch (error) {
    return next(error);
  }
}

export async function createStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentsService.createStudent(req.user!.schoolId, req.body);
    return sendSuccess(res, student, 201);
  } catch (error) {
    return next(error);
  }
}

export async function updateStudent(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentsService.updateStudent(req.params.id, req.user!.schoolId, req.body);
    return sendSuccess(res, student);
  } catch (error) {
    if (error instanceof Error && error.message === 'STUDENT_NOT_FOUND') {
      return sendError(res, 'STUDENT_NOT_FOUND', 'Student not found', 404);
    }

    return next(error);
  }
}

export async function deleteStudent(req: Request, res: Response, next: NextFunction) {
  try {
    await studentsService.deleteStudent(req.params.id, req.user!.schoolId);
    return sendSuccess(res, { message: 'Student deactivated successfully' });
  } catch (error) {
    if (error instanceof Error && error.message === 'STUDENT_NOT_FOUND') {
      return sendError(res, 'STUDENT_NOT_FOUND', 'Student not found', 404);
    }

    return next(error);
  }
}

export async function bulkUpload(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      return sendError(res, 'BAD_REQUEST', 'No file uploaded', 400);
    }

    const result = await studentsService.bulkUploadStudents(req.user!.schoolId, req.file.buffer);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function getStudentAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentsService.getStudentById(req.params.id, req.user!.schoolId);

    if (!student) {
      return sendError(res, 'STUDENT_NOT_FOUND', 'Student not found', 404);
    }

    if (!canAccessOwnStudentRecord(req, student.user.id)) {
      return sendError(res, 'FORBIDDEN', 'You can only access your own record', 403);
    }

    const result = await studentsService.getStudentAttendanceSummary(req.params.id, req.user!.schoolId);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function getStudentGrades(req: Request, res: Response, next: NextFunction) {
  try {
    const student = await studentsService.getStudentById(req.params.id, req.user!.schoolId);

    if (!student) {
      return sendError(res, 'STUDENT_NOT_FOUND', 'Student not found', 404);
    }

    if (!canAccessOwnStudentRecord(req, student.user.id)) {
      return sendError(res, 'FORBIDDEN', 'You can only access your own record', 403);
    }

    const grades = await studentsService.getStudentGradesSummary(req.params.id, req.user!.schoolId);
    return sendSuccess(res, grades);
  } catch (error) {
    return next(error);
  }
}
