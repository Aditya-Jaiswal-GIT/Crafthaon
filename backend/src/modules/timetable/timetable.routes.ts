import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import { createTimetableSchema, addSlotSchema, extraClassSchema, generateAISchema } from './timetable.schema';
import * as timetableController from './timetable.controller';

const router = Router();

router.use(authenticate);

// List endpoints
router.get('/class/:classId', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), timetableController.getTimetableByClass);
router.get('/teacher/:teacherId', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), timetableController.getTeacherTimetable);

// Management endpoints
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(createTimetableSchema), timetableController.createTimetable);
router.post('/:id/slots', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(addSlotSchema), timetableController.addSlot);
router.put('/:id/activate', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), timetableController.activateTimetable);
router.post('/extra-class', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(extraClassSchema), timetableController.scheduleExtraClass);

// AI Generator
router.post('/generate-ai', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER'), validate(generateAISchema), timetableController.generateAITimetable);

export default router;
