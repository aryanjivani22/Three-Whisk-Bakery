import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { currentStaff, staffLogin, staffLogout } from '../controllers/staffAuthController.js';

const router = Router();
const staffLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many sign-in attempts. Try again in 15 minutes.' },
});

router.post('/login', staffLoginLimiter, staffLogin);
router.get('/me', currentStaff);
router.post('/logout', staffLogout);

export default router;
