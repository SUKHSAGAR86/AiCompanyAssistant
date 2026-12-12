import { Router } from 'express';
import { employeeController } from '../controllers/employee.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, employeeController.getAll);
router.get('/:id', authenticateToken, employeeController.getById);
router.get('/department/:departmentId', authenticateToken, employeeController.getByDepartment);

export default router;
