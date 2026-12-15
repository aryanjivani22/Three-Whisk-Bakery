import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { currentUser, login, register } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { success: false, message: 'Too many authentication attempts. Try again later.' } });

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', protect, currentUser);

export default router;
