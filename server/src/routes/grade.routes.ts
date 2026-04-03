import express from 'express';
import {
  bulkUpsertGrades,
  getClassGradeAnalytics,
  getStudentGrades,
  generateStudentReportCardPDF,
} from '../controllers/grade.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/bulk', protect, authorize('ADMIN', 'TEACHER'), bulkUpsertGrades);
router.get('/class/:classId/analytics', protect, authorize('ADMIN', 'TEACHER'), getClassGradeAnalytics);
router.get('/student/:studentId', protect, getStudentGrades);
router.get('/report-card/:studentId', protect, authorize('ADMIN', 'TEACHER'), generateStudentReportCardPDF);

export default router;
