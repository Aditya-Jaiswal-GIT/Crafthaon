import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { redis } from '../config/redis';
import { sendError } from '../utils/response';

interface TokenPayload {
  userId: string;
  schoolId: string;
  role: 'SUPER_ADMIN' | 'SCHOOL_ADMIN' | 'TEACHER' | 'STUDENT';
}

async function isTokenBlacklisted(token: string) {
  try {
    if (redis.status === 'wait') {
      await redis.connect();
    }

    return Boolean(await redis.get(`blacklist:${token}`));
  } catch {
    return false;
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return sendError(res, 'UNAUTHORIZED', 'No token provided', 401);
  }

  const token = authHeader.slice(7);

  if (await isTokenBlacklisted(token)) {
    return sendError(res, 'UNAUTHORIZED', 'Token revoked', 401);
  }

  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as TokenPayload;
    req.user = payload;
    return next();
  } catch {
    return sendError(res, 'UNAUTHORIZED', 'Invalid or expired token', 401);
  }
}
