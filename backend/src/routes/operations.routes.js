import { Router } from 'express';
import { operationsController } from '../controllers/operations.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/tasks', authenticateToken, operationsController.getTasks);
router.post('/tasks', authenticateToken, operationsController.createTask);
router.patch('/tasks/:id', authenticateToken, operationsController.updateTaskStatus);
router.get('/department-report', authenticateToken, operationsController.getDepartmentReport);

export default router;
