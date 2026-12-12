import { Router } from 'express';
import { departmentController } from '../controllers/department.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, departmentController.getAll);
router.get('/:id', authenticateToken, departmentController.getById);

export default router;
