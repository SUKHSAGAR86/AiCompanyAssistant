import { Router } from 'express';
import { reportsController } from '../controllers/reports.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/monthly-sales', authenticateToken, reportsController.getMonthlySales);
router.get('/department-sales', authenticateToken, reportsController.getDepartmentSales);
router.get('/financial', authenticateToken, reportsController.getFinancialSummary);

export default router;
