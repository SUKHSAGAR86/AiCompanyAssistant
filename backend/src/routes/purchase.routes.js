import { Router } from 'express';
import { purchaseController } from '../controllers/purchase.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticateToken, purchaseController.getAll);
router.get('/summary', authenticateToken, purchaseController.getSummary);
router.get('/vendors', authenticateToken, purchaseController.getVendors);

export default router;
