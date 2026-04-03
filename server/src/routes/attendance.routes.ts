import express from 'express';
import {
  generateQRPayload,
  markAttendance,
  bulkMarkAttendance,
  getAttendanceByClass,
  getStudentAttendance,
  exportAttendanceCSV,
} from '../controllers/attendance.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

// QR code generation - Teacher/Admin only
router.get('/qr/:classId', protect, authorize('ADMIN', 'TEACHER'), generateQRPayload);

// Mark attendance via QR scan (any authenticated user - student marks their own)
router.post('/', protect, markAttendance);

// Bulk mark attendance
router.post('/bulk', protect, authorize('ADMIN', 'TEACHER'), bulkMarkAttendance);

// Get attendance for a class
router.get('/class/:classId', protect, authorize('ADMIN', 'TEACHER'), getAttendanceByClass);

// Get student attendance history
router.get('/student/:studentId', protect, getStudentAttendance);

// Export CSV
router.get('/export/:classId', protect, authorize('ADMIN', 'TEACHER'), exportAttendanceCSV);

export default router;
