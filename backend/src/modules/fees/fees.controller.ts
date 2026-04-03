import { Request, Response } from 'express';
import { sendSuccess, sendError } from '../../utils/response';
import * as feesService from './fees.service';
import { generateFeeReceiptPDF } from '../../services/pdf.service';

export async function createFee(req: Request, res: Response) {
  try {
    const fee = await feesService.createFeeRecord(req.user!.schoolId, req.body.studentId, req.body);
    return sendSuccess(res, fee, 201);
  } catch (err: any) {
    if (err.message === 'STUDENT_NOT_FOUND_IN_SCHOOL') {
      return sendError(res, 'NOT_FOUND', 'Student not found', 404);
    }
    throw err;
  }
}

export async function getStudentFees(req: Request, res: Response) {
  try {
    const fees = await feesService.getStudentFees(
      req.params.studentId, 
      req.user!.schoolId, 
      req.user!.role, 
      req.user!.userId
    );
    return sendSuccess(res, fees);
  } catch (err: any) {
    if (err.message === 'STUDENT_NOT_FOUND_IN_SCHOOL') {
      return sendError(res, 'NOT_FOUND', 'Student not found', 404);
    }
    if (err.message === 'FORBIDDEN') {
      return sendError(res, 'FORBIDDEN', 'Insufficient permissions', 403);
    }
    throw err;
  }
}

export async function recordPayment(req: Request, res: Response) {
  try {
    const { amount, paidDate } = req.body;
    const fee = await feesService.recordPayment(req.params.id, req.user!.schoolId, amount, paidDate);
    return sendSuccess(res, fee);
  } catch (err: any) {
    if (err.message === 'FEE_RECORD_NOT_FOUND') {
      return sendError(res, 'NOT_FOUND', 'Fee record not found', 404);
    }
    throw err;
  }
}

export async function getOverdueAlerts(req: Request, res: Response) {
  const alerts = await feesService.getOverdueAlerts(req.user!.schoolId);
  return sendSuccess(res, alerts);
}

export async function getFeeReceipt(req: Request, res: Response) {
  try {
    const data = await feesService.generateReceiptData(
      req.params.id, 
      req.user!.schoolId, 
      req.user!.role, 
      req.user!.userId
    );
    
    // Depending on what client wants, we can send raw data or generate PDF
    // Usually a GET request ending in /receipt could send raw data and frontend renders UI, 
    // or we send a PDF buffer back. If we want to send PDF:
    // const pdfBuffer = await generateFeeReceiptPDF(data);
    // res.contentType("application/pdf");
    // return res.send(pdfBuffer);
    
    // Let's assume the frontend just wants the data right now, or maybe they want PDF.
    // The instructions say "P2.5 — Add generateFeeReceiptPDF(data) to pdf.service.ts"
    // Let's implement both: if query `?format=pdf` then PDF, else JSON
    if (req.query.format === 'pdf') {
      const pdfBuffer = await generateFeeReceiptPDF(data);
      res.contentType('application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Receipt-${data.feeId}.pdf"`);
      return res.send(pdfBuffer);
    }

    return sendSuccess(res, data);
  } catch (err: any) {
    if (err.message === 'FEE_RECORD_NOT_FOUND') {
      return sendError(res, 'NOT_FOUND', 'Fee record not found', 404);
    }
    if (err.message === 'FORBIDDEN') {
      return sendError(res, 'FORBIDDEN', 'Insufficient permissions', 403);
    }
    throw err;
  }
}

export async function getFeeSummary(req: Request, res: Response) {
  const academicYear = parseInt(req.query.academicYear as string);
  if (isNaN(academicYear)) {
    return sendError(res, 'BAD_REQUEST', 'academicYear query parameter is required', 400);
  }
  const summary = await feesService.getFeeSummary(req.user!.schoolId, academicYear);
  return sendSuccess(res, summary);
}
