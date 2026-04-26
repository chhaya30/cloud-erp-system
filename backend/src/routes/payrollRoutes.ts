import { Router } from 'express';
import { getPayrollHistory, generatePayroll } from '../controllers/payrollController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:employeeId', authenticate, getPayrollHistory);
router.post('/generate', authenticate, authorize(['admin', 'manager']), generatePayroll);

export default router;
