import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import * as analyticsController from './analytics.controller';

const router = Router();

// [ADMIN, TEACHER]
router.get(
  '/dashboard', 
  authenticate, 
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), 
  analyticsController.getDashboard
);

router.get(
  '/performance', 
  authenticate, 
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), 
  analyticsController.getPerformance
);

export default router;
