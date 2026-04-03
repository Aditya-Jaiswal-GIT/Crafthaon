import { Router } from 'express';
import { uploadSingle } from '../../config/multer';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createTeacherSchema, updateTeacherSchema, assignSubjectSchema } from './teachers.schema';
import * as teachersController from './teachers.controller';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), teachersController.listTeachers);
router.get('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), teachersController.getTeacher);
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createTeacherSchema), teachersController.createTeacher);
router.put('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(updateTeacherSchema), teachersController.updateTeacher);
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), teachersController.deleteTeacher);
router.post('/bulk', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), uploadSingle, teachersController.bulkUpload);
router.post('/:id/subjects', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(assignSubjectSchema), teachersController.assignSubject);

export default router;
