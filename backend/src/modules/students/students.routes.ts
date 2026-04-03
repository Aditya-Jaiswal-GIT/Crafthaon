import { Router } from 'express';
import { uploadSingle } from '../../config/multer';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createStudentSchema, updateStudentSchema } from './students.schema';
import * as studentsController from './students.controller';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), studentsController.listStudents);
router.get('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), studentsController.getStudent);
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createStudentSchema), studentsController.createStudent);
router.put('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(updateStudentSchema), studentsController.updateStudent);
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), studentsController.deleteStudent);
router.post('/bulk/upload', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), uploadSingle, studentsController.bulkUpload);
router.get(
  '/:id/attendance',
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'),
  studentsController.getStudentAttendance
);
router.get(
  '/:id/grades',
  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'),
  studentsController.getStudentGrades
);

export default router;
