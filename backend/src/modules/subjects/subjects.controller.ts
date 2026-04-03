import { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../../utils/response';
import { subjectsService } from './subjects.service';

export async function listSubjects(req: Request, res: Response, next: NextFunction) {
  try {
    const subjects = await subjectsService.listSubjects(req.user!.schoolId);
    return sendSuccess(res, subjects);
  } catch (error) {
    return next(error);
  }
}

export async function createSubject(req: Request, res: Response, next: NextFunction) {
  try {
    const subject = await subjectsService.createSubject(req.user!.schoolId, req.body);
    return sendSuccess(res, subject, 201);
  } catch (error) {
    return next(error);
  }
}

export async function updateSubject(req: Request, res: Response, next: NextFunction) {
  try {
    const subject = await subjectsService.updateSubject(req.params.id, req.user!.schoolId, req.body);
    return sendSuccess(res, subject);
  } catch (error) {
    return next(error);
  }
}

export async function deleteSubject(req: Request, res: Response, next: NextFunction) {
  try {
    await subjectsService.deleteSubject(req.params.id, req.user!.schoolId);
    return sendSuccess(res, { success: true });
  } catch (error) {
    return next(error);
  }
}

export async function assignTeacher(req: Request, res: Response, next: NextFunction) {
  try {
    const { subjectId, teacherId } = req.body;
    const assignment = await subjectsService.assignTeacher(subjectId, teacherId, req.user!.schoolId);
    return sendSuccess(res, assignment, 201);
  } catch (error) {
    return next(error);
  }
}
