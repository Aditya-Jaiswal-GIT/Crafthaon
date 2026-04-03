import { randomUUID } from 'crypto';
import { Response } from 'express';

interface SuccessResponse<T> {
  success: true;
  data: T;
  meta: { timestamp: string; requestId: string };
}

interface ErrorResponse {
  success: false;
  error: { code: string; message: string; details?: unknown };
  meta: { timestamp: string; requestId: string };
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200) {
  const body: SuccessResponse<T> = {
    success: true,
    data,
    meta: { timestamp: new Date().toISOString(), requestId: randomUUID() },
  };
  return res.status(statusCode).json(body);
}

export function sendError(
  res: Response,
  code: string,
  message: string,
  statusCode = 500,
  details?: unknown
) {
  const body: ErrorResponse = {
    success: false,
    error: { code, message, details },
    meta: { timestamp: new Date().toISOString(), requestId: randomUUID() },
  };
  return res.status(statusCode).json(body);
}
