import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { markAttendanceSchema, bulkMarkAttendanceSchema } from './attendance.schema';
import * as attendanceController from './attendance.controller';
import { uploadSingle } from '../../config/multer';

const router = Router();

router.use(authenticate);

router.get(
  '/class/:classId',
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'),
  attendanceController.getClassAttendance
);
router.get(
  '/student/:studentId',
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'),
  attendanceController.getStudentAttendance
);
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(markAttendanceSchema), attendanceController.markAttendance);
router.post('/bulk', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(bulkMarkAttendanceSchema), attendanceController.bulkMarkAttendance);
router.get('/class/:classId/history', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), attendanceController.getClassAttendanceHistory);
router.post('/bulk/upload', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), uploadSingle, attendanceController.bulkUploadAttendance);

export default router;
