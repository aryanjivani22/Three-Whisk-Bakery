import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/settingsController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = Router();
router.route('/')
  .get(getSettings)
  .put(protectAdmin, updateSettings);

export default router;
