import express from 'express';
import multer from 'multer';
import { 
  getStudents, 
  getStudentById, 
  createStudent, 
  updateStudent, 
  deleteStudent,
  getStudentProfile,
  uploadStudentTranscript,
  listStudentTranscripts,
  downloadStudentTranscript,
} from '../controllers/student.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.route('/')
  .get(protect, getStudents)
  .post(protect, authorize('ADMIN', 'TEACHER'), createStudent);

router.route('/:id')
  .get(protect, getStudentById)
  .put(protect, authorize('ADMIN', 'TEACHER'), updateStudent)
  .delete(protect, authorize('ADMIN'), deleteStudent);

router.get('/:id/profile', protect, getStudentProfile);
router.post('/:id/transcripts', protect, authorize('ADMIN', 'TEACHER'), upload.single('transcript'), uploadStudentTranscript);
router.get('/:id/transcripts', protect, listStudentTranscripts);
router.get('/:id/transcripts/:fileName', protect, downloadStudentTranscript);

export default router;
