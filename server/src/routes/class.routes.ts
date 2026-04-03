import express from 'express';
import { 
  getClasses, 
  getClassById, 
  createClass, 
  updateClass, 
  deleteClass,
  assignTeacherToClass,
  assignStudentToClass
} from '../controllers/class.controller.js';
import { protect, authorize } from '../middleware/auth.middleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getClasses)
  .post(protect, authorize('ADMIN'), createClass);

router.route('/:id')
  .get(protect, getClassById)
  .put(protect, authorize('ADMIN'), updateClass)
  .delete(protect, authorize('ADMIN'), deleteClass);

router.post('/:id/assign-teacher', protect, authorize('ADMIN'), assignTeacherToClass);
router.post('/:id/assign-student', protect, authorize('ADMIN', 'TEACHER'), assignStudentToClass);

export default router;
