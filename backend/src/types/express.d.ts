import { Request } from 'express';

declare global {
  namespace Express {
    interface User {
      userId: string;
      schoolId: string;
      role: 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';
    }

    interface Request {
      user?: User;
    }
  }
}
