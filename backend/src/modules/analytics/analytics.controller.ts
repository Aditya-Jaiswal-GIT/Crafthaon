import { Request, Response, NextFunction } from 'express';
import * as analyticsService from './analytics.service';
import { sendSuccess } from '../../utils/response';

export async function getDashboard(req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await analyticsService.getDashboardStats(req.user!.schoolId);
    return sendSuccess(res, stats);
  } catch (err) { next(err); }
}

export async function getPerformance(req: Request, res: Response, next: NextFunction) {
  try {
    const { term, year } = req.query;
    const academicYear = year ? parseInt(year as string, 10) : new Date().getFullYear();
    const stats = await analyticsService.getPerformanceSummary(
      req.user!.schoolId, 
      (term as string) || 'Term 1', 
      academicYear
    );
    return sendSuccess(res, stats);
  } catch (err) { next(err); }
}
