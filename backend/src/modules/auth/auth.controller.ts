import { Request, Response, NextFunction } from 'express';
import * as authService from './auth.service';
import { sendSuccess, sendError } from '../../utils/response';

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body.email, req.body.password);
    return sendSuccess(res, result);
  } catch (err: any) {
    if (err.message === 'INVALID_CREDENTIALS') return sendError(res, 'INVALID_CREDENTIALS', 'Invalid email or password', 401);
    if (err.message === 'ACCOUNT_SUSPENDED') return sendError(res, 'ACCOUNT_SUSPENDED', 'Account suspended', 403);
    next(err);
  }
}

export async function register(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await authService.registerUser(req.body);
    return sendSuccess(res, user, 201);
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_SCHOOL_CODE') {
      return sendError(res, 'INVALID_SCHOOL_CODE', 'Invalid school code', 400);
    }
    if (err instanceof Error && err.message === 'SCHOOL_REQUIRED') {
      return sendError(
        res,
        'SCHOOL_REQUIRED',
        'Provide a school code or institution name to complete registration.',
        400
      );
    }
    next(err);
  }
}

export async function forgotPassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.forgotPassword(req.body.email);
    return sendSuccess(res, { message: 'If the email exists, a reset link will be sent.' });
  } catch (err) { next(err); }
}

export async function resetPassword(req: Request, res: Response, next: NextFunction) {
  try {
    await authService.resetPassword(req.body.token, req.body.newPassword);
    return sendSuccess(res, { message: 'Password has been reset successfully.' });
  } catch (err) { next(err); }
}

export async function refresh(req: Request, res: Response, next: NextFunction) {
  try {
    const tokens = await authService.refreshTokens(req.body.refreshToken);
    return sendSuccess(res, tokens);
  } catch {
    return sendError(res, 'INVALID_REFRESH_TOKEN', 'Invalid or expired refresh token', 401);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.headers.authorization!.split(' ')[1];
    await authService.logoutUser(token, req.user!.userId);
    return sendSuccess(res, { message: 'Logged out successfully' });
  } catch (err) { next(err); }
}

export async function getMe(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId, schoolId } = req.user!;
    const { prisma } = await import('../../config/database');
    
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        schoolId: true,
        status: true,
        createdAt: true,
        school: { select: { id: true, name: true, code: true } },
        teacherProfile: { include: { department: true } },
        studentProfile: { include: { class: true } }
      }
    });

    if (!user || user.schoolId !== schoolId) {
      return sendError(res, 'USER_NOT_FOUND', 'User record not found in school', 404);
    }

    return sendSuccess(res, user);
  } catch (err) { next(err); }
}
