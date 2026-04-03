import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import * as reportsController from './reports.controller';

const router = Router();

// [ADMIN, TEACHER, STUDENT(own)]
router.get(
  '/student/:id/report-card', 
  authenticate, 
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), 
  reportsController.downloadReportCard
);

export default router;
