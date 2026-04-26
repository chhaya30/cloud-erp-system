import { Router } from 'express';
import { getAttendance, checkIn, checkOut } from '../controllers/attendanceController';
import { authenticate } from '../middlewares/authMiddleware';

const router = Router();

router.get('/:employeeId', authenticate, getAttendance);
router.post('/checkin', authenticate, checkIn);
router.post('/checkout', authenticate, checkOut);

export default router;
