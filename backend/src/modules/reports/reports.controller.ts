import { Request, Response, NextFunction } from 'express';
import * as reportsService from './reports.service';
import { sendError } from '../../utils/response';

export async function downloadReportCard(req: Request, res: Response, next: NextFunction) {
  try {
    const { id: studentId } = req.params;
    const { term, year } = req.query;
    const academicYear = year ? parseInt(year as string, 10) : new Date().getFullYear();

    if (!term) return sendError(res, 'BAD_REQUEST', 'Term must be provided', 400);

    const pdfBuffer = await reportsService.getStudentReportCard(
      studentId, 
      req.user!.schoolId, 
      term as string, 
      academicYear
    );

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report-card-${studentId}.pdf"`);
    res.send(pdfBuffer);
  } catch (err: any) {
    if (err.message === 'STUDENT_NOT_FOUND') return sendError(res, 'NOT_FOUND', 'Student profile not found', 404);
    next(err);
  }
}
