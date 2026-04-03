import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { sendError } from '../utils/response';

export function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return sendError(res, 'VALIDATION_ERROR', 'Invalid input', 400, err.errors);
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return sendError(res, 'CONFLICT', 'Record already exists', 409);
    }
    if (err.code === 'P2025') {
      return sendError(res, 'NOT_FOUND', 'Record not found', 404);
    }
  }
  console.error('Unhandled error:', err);
  return sendError(res, 'INTERNAL_ERROR', 'An unexpected error occurred', 500);
}
