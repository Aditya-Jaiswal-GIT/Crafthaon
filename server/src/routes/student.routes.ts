import express from 'express';
import { 
  getStudents, 
  getStudentById, 
  createStudent, 
  updateStudent, 
  deleteStudent 
} from '../controllers/student.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getStudents)
  .post(protect, authorize('ADMIN', 'TEACHER'), createStudent);

router.route('/:id')
  .get(protect, getStudentById)
  .put(protect, authorize('ADMIN', 'TEACHER'), updateStudent)
  .delete(protect, authorize('ADMIN'), deleteStudent);

export default router;
