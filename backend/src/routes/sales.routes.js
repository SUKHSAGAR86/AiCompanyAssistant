import { Router } from 'express';
import { salesController } from '../controllers/sales.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, salesController.getAll);
router.get('/summary', authenticateToken, salesController.getSummary);
router.get('/invoice/:invoiceNumber', authenticateToken, salesController.getInvoiceDetails);
router.get('/employee/:employeeId', authenticateToken, salesController.getByEmployee);

export default router;
