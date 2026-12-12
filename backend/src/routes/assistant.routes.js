import { Router } from 'express';
import { assistantController } from '../controllers/assistant.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/chat', authenticateToken, assistantController.chat);
router.post('/speech', authenticateToken, assistantController.generateSpeech);
router.get('/conversations', authenticateToken, assistantController.getConversations);
router.get('/conversations/:id', authenticateToken, assistantController.getConversationMessages);
router.delete('/conversations/:id', authenticateToken, assistantController.deleteConversation);

export default router;
