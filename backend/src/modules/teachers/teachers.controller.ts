import { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../../utils/response';
import * as teachersService from './teachers.service';

export async function listTeachers(req: Request, res: Response, next: NextFunction) {
  try {
    const teachers = await teachersService.getAllTeachers(req.user!.schoolId, req.query);
    return sendSuccess(res, teachers);
  } catch (error) {
    return next(error);
  }
}

export async function getTeacher(req: Request, res: Response, next: NextFunction) {
  try {
    const teacher = await teachersService.getTeacherById(req.params.id, req.user!.schoolId);
    if (!teacher) {
      return sendError(res, 'TEACHER_NOT_FOUND', 'Teacher not found', 404);
    }

    return sendSuccess(res, teacher);
  } catch (error) {
    return next(error);
  }
}

export async function createTeacher(req: Request, res: Response, next: NextFunction) {
  try {
    const teacher = await teachersService.createTeacher(req.user!.schoolId, req.body);
    return sendSuccess(res, teacher, 201);
  } catch (error) {
    return next(error);
  }
}

export async function updateTeacher(req: Request, res: Response, next: NextFunction) {
  try {
    const teacher = await teachersService.updateTeacher(req.params.id, req.user!.schoolId, req.body);
    return sendSuccess(res, teacher);
  } catch (error) {
    if (error instanceof Error && error.message === 'TEACHER_NOT_FOUND') {
      return sendError(res, 'TEACHER_NOT_FOUND', 'Teacher not found', 404);
    }

    return next(error);
  }
}

export async function deleteTeacher(req: Request, res: Response, next: NextFunction) {
  try {
    await teachersService.deleteTeacher(req.params.id, req.user!.schoolId);
    return sendSuccess(res, { message: 'Teacher deactivated successfully' });
  } catch (error) {
    if (error instanceof Error && error.message === 'TEACHER_NOT_FOUND') {
      return sendError(res, 'TEACHER_NOT_FOUND', 'Teacher not found', 404);
    }

    return next(error);
  }
}

export async function bulkUpload(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) {
      return sendError(res, 'BAD_REQUEST', 'No file uploaded', 400);
    }

    const result = await teachersService.bulkUploadTeachers(req.user!.schoolId, req.file.buffer);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function assignSubject(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await teachersService.assignSubject(req.params.id, String(req.body.subjectId), req.user!.schoolId);
    return sendSuccess(res, result, 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'TEACHER_NOT_FOUND') {
      return sendError(res, 'TEACHER_NOT_FOUND', 'Teacher not found', 404);
    }

    if (error instanceof Error && error.message === 'SUBJECT_NOT_FOUND') {
      return sendError(res, 'SUBJECT_NOT_FOUND', 'Subject not found', 404);
    }

    return next(error);
  }
}
