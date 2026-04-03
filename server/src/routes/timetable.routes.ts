import express from 'express';
import { generateAiTimetable } from '../controllers/timetable.controller.js';
import { authorize, protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/generate', protect, authorize('ADMIN', 'TEACHER'), generateAiTimetable);

export default router;
