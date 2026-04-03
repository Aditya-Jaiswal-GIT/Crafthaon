import { Request, Response, NextFunction } from 'express';
import * as classesService from './classes.service';
import { sendSuccess, sendError } from '../../utils/response';

export async function listClasses(req: Request, res: Response, next: NextFunction) {
  try {
    const { schoolId } = req.user!;
    const classes = await classesService.getAllClasses(schoolId);
    return sendSuccess(res, classes);
  } catch (err) { next(err); }
}

export async function getClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    const classData = await classesService.getClassById(id, schoolId);
    if (!classData) return sendError(res, 'CLASS_NOT_FOUND', 'Class not found', 404);
    return sendSuccess(res, classData);
  } catch (err) { next(err); }
}

export async function createClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { schoolId } = req.user!;
    const classData = await classesService.createClass(schoolId, req.body);
    return sendSuccess(res, classData, 201);
  } catch (err) { next(err); }
}

export async function updateClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    await classesService.updateClass(id, schoolId, req.body);
    return sendSuccess(res, { message: 'Class updated successfully' });
  } catch (err) { next(err); }
}

export async function deleteClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { schoolId } = req.user!;
    await classesService.deleteClass(id, schoolId);
    return sendSuccess(res, { message: 'Class deleted successfully' });
  } catch (err) { next(err); }
}
