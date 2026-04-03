import express from 'express';
import { 
  getTeachers, 
  getTeacherById, 
  createTeacher, 
  updateTeacher, 
  deleteTeacher 
} from '../controllers/teacher.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getTeachers)
  .post(protect, authorize('ADMIN'), createTeacher);

router.route('/:id')
  .get(protect, getTeacherById)
  .put(protect, authorize('ADMIN'), updateTeacher)
  .delete(protect, authorize('ADMIN'), deleteTeacher);

export default router;
