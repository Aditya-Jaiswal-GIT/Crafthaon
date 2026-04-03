import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

// Roles are: SUPER_ADMIN, SCHOOL_ADMIN, TEACHER, STUDENT
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return sendError(res, 'FORBIDDEN', 'Insufficient permissions', 403);
    }
    next();
  };
}
