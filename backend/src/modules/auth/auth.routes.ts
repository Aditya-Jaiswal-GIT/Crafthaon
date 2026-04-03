import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { validate } from '../../middleware/validate.middleware';
import { authenticate } from '../../middleware/auth.middleware';
import { loginSchema, registerSchema, refreshSchema, forgotPasswordSchema, resetPasswordSchema } from './auth.schema';
import * as authController from './auth.controller';

const router = Router();

// Strict brute-force protection for login
const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // 10 attempts per 15 min
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many login attempts. Please try again after 15 minutes.' }
    });
  }
});

// Looser limiter for registration (it's a one-time action per user)
const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      error: { code: 'RATE_LIMITED', message: 'Too many registration attempts. Please try again later.' }
    });
  }
});

router.post('/login',           loginRateLimiter,    validate(loginSchema),           authController.login);
router.post('/register',        registerRateLimiter, validate(registerSchema),        authController.register);
router.post('/refresh',         validate(refreshSchema),         authController.refresh);
router.post('/logout',          authenticate,                     authController.logout);
router.post('/forgot-password', validate(forgotPasswordSchema),  authController.forgotPassword);
router.post('/reset-password',  validate(resetPasswordSchema),   authController.resetPassword);
router.get('/me',               authenticate,                     authController.getMe);

export default router;
