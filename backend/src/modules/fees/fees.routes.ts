import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { requireRole } from '../../middleware/role.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as feesController from './fees.controller';
import * as feesSchema from './fees.schema';

const router = Router();

router.use(authenticate);

// Admins can create fees and update payments
router.post('/', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(feesSchema.createFeeSchema), feesController.createFee);
router.put('/:id/payment', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), validate(feesSchema.recordPaymentSchema), feesController.recordPayment);

// Overdue fees
router.get('/overdue', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), feesController.getOverdueAlerts);

// Fee summary
router.get('/summary', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN'), feesController.getFeeSummary);

// Student fee records
router.get('/student/:studentId', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), feesController.getStudentFees);

// Receipt
router.get('/:id/receipt', requireRole('SUPER_ADMIN', 'SCHOOL_ADMIN', 'TEACHER', 'STUDENT'), feesController.getFeeReceipt);

export default router;
