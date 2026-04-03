import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { uploadSingle } from '../../config/multer';
import { validate } from '../../middleware/validate.middleware';
import { addGradeSchema, bulkAddGradesSchema } from './grades.schema';
import * as gradesController from './grades.controller';

const router = Router();

router.use(authenticate);

router.get('/student/:studentId', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), gradesController.getStudentGrades);
router.get('/class/:classId',   requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'),            gradesController.getClassGrades);
router.post('/',                requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(addGradeSchema),      gradesController.addGrade);
router.post('/batch',           requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(bulkAddGradesSchema), gradesController.bulkAddGrades);
router.post('/bulk',            requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), uploadSingle, gradesController.bulkUploadExcel);

export default router;
