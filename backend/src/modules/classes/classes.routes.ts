import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createClassSchema, updateClassSchema } from './classes.schema';
import * as classesController from './classes.controller';

const router = Router();

router.use(authenticate);

router.get('/',      requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), classesController.listClasses);
router.get('/:id',  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), classesController.getClass);
router.post('/',     requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createClassSchema), classesController.createClass);
router.put('/:id',   requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(updateClassSchema), classesController.updateClass);
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'),            classesController.deleteClass);

export default router;
