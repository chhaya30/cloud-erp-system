import { Router } from 'express';
import { getAllEmployees, createEmployee, getEmployeeById, updateEmployee } from '../controllers/employeeController';
import { authenticate, authorize } from '../middlewares/authMiddleware';

const router = Router();

router.get('/', authenticate, getAllEmployees);
router.post('/', authenticate, authorize(['admin', 'manager']), createEmployee);
router.get('/:id', authenticate, getEmployeeById);
router.put('/:id', authenticate, authorize(['admin', 'manager']), updateEmployee);

export default router;
