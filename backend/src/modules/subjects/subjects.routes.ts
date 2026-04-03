import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createSubjectSchema, updateSubjectSchema, assignTeacherSchema } from './subjects.schema';
import * as subjectsController from './subjects.controller';

const router = Router();

router.use(authenticate);

router.get('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), subjectsController.listSubjects);
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createSubjectSchema), subjectsController.createSubject);
router.put('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(updateSubjectSchema), subjectsController.updateSubject);
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), subjectsController.deleteSubject);

// Special assignment route
router.post('/assign-teacher', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(assignTeacherSchema), subjectsController.assignTeacher);

export default router;
