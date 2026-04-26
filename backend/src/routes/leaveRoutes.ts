import { Router } from 'express';
import { getAllLeaves, applyLeave, approveLeave } from '../controllers/leaveController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', authenticate, authorize(['admin', 'manager']), getAllLeaves);
router.post('/apply', authenticate, applyLeave);
router.post('/approve', authenticate, authorize(['admin', 'manager']), approveLeave);

export default router;
