import { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../../utils/response';
import { timetableService } from './timetable.service';

export async function createTimetable(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId, term, year } = req.body;
    const timetable = await timetableService.createTimetable(req.user!.schoolId, classId, term, year);
    return sendSuccess(res, timetable, 201);
  } catch (error) {
    return next(error);
  }
}

export async function addSlot(req: Request, res: Response, next: NextFunction) {
  try {
    const slot = await timetableService.addSlot(req.params.id, req.user!.schoolId, req.body);
    return sendSuccess(res, slot, 201);
  } catch (error) {
    return next(error);
  }
}

export async function getTimetableByClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { term, year } = req.query;
    const timetable = await timetableService.getTimetableByClass(
      req.params.classId, 
      req.user!.schoolId, 
      term as string, 
      year ? parseInt(year as string) : undefined
    );
    return sendSuccess(res, timetable);
  } catch (error) {
    return next(error);
  }
}

export async function activateTimetable(req: Request, res: Response, next: NextFunction) {
  try {
    const timetable = await timetableService.activateTimetable(req.params.id, req.user!.schoolId);
    return sendSuccess(res, timetable);
  } catch (error) {
    return next(error);
  }
}

export async function scheduleExtraClass(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId, slotData } = req.body;
    const slot = await timetableService.scheduleExtraClass(classId, slotData, req.user!.schoolId);
    return sendSuccess(res, slot, 201);
  } catch (error) {
    return next(error);
  }
}

export async function getTeacherTimetable(req: Request, res: Response, next: NextFunction) {
  try {
    const timetable = await timetableService.getTeacherTimetable(req.params.teacherId, req.user!.schoolId);
    return sendSuccess(res, timetable);
  } catch (error) {
    return next(error);
  }
}

export async function generateAITimetable(req: Request, res: Response, next: NextFunction) {
  try {
    const { classId, subjects } = req.body;
    const timetable = await timetableService.generateAITimetable(classId, req.user!.schoolId, subjects);
    return sendSuccess(res, timetable, 201);
  } catch (error) {
    return next(error);
  }
}
