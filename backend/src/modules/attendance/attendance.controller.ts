import { NextFunction, Request, Response } from 'express';
import { sendError, sendSuccess } from '../../utils/response';
import * as attendanceService from './attendance.service';

export async function markAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const attendance = await attendanceService.markAttendance(req.body, req.user!.userId, req.user!.schoolId);
    return sendSuccess(res, attendance);
  } catch (error) {
    return next(error);
  }
}

export async function bulkMarkAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await attendanceService.bulkMarkAttendance(req.body, req.user!.userId, req.user!.schoolId);
    return sendSuccess(res, result);
  } catch (error) {
    return next(error);
  }
}

export async function getClassAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.query.date) {
      return sendError(res, 'DATE_REQUIRED', 'Date is required', 400);
    }

    const attendance = await attendanceService.getAttendanceByClass(
      req.params.classId,
      String(req.query.date),
      req.user!.schoolId
    );

    return sendSuccess(res, attendance);
  } catch (error) {
    return next(error);
  }
}

export async function getStudentAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    const attendance = await attendanceService.getStudentAttendance(req.params.studentId, req.user!.schoolId, {
      from: req.query.from ? String(req.query.from) : undefined,
      to: req.query.to ? String(req.query.to) : undefined,
      classId: req.query.classId ? String(req.query.classId) : undefined,
    });

    return sendSuccess(res, attendance);
  } catch (error) {
    return next(error);
  }
}

export async function getClassAttendanceHistory(req: Request, res: Response, next: NextFunction) {
  try {
    const history = await attendanceService.getClassAttendanceHistory(req.params.classId, req.user!.schoolId);
    return sendSuccess(res, history);
  } catch (error) { next(error); }
}

export async function bulkUploadAttendance(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) return sendError(res, 'FILE_REQUIRED', 'Excel file is required', 400);
    const { classId, date } = req.body;
    if (!classId || !date) return sendError(res, 'PARAMS_REQUIRED', 'Class and Date are required', 400);

    const result = await attendanceService.uploadAttendanceFromExcel(
      req.user!.schoolId,
      req.file.buffer,
      classId,
      date,
      req.user!.userId
    );

    return sendSuccess(res, result);
  } catch (error) { next(error); }
}
