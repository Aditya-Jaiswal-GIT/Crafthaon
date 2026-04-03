import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createDepartmentSchema, updateDepartmentSchema } from './departments.schema';
import * as departmentsController from './departments.controller';

const router = Router();

router.use(authenticate);

router.get('/',      requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), departmentsController.listDepartments);
router.get('/:id',  requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), departmentsController.getDepartment);
router.post('/',     requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createDepartmentSchema), departmentsController.createDepartment);
router.put('/:id',   requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(updateDepartmentSchema), departmentsController.updateDepartment);
router.delete('/:id', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'),            departmentsController.deleteDepartment);

export default router;
