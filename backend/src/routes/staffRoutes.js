import { Router } from 'express';
import { createStaff, listStaff, updateStaffStatus } from '../controllers/staffController.js';
import { protectStaff, requireRole } from '../middleware/authMiddleware.js';

const router = Router();
router.use(protectStaff, requireRole('admin'));
router.get('/', listStaff);
router.post('/', createStaff);
router.patch('/:id/status', updateStaffStatus);

export default router;
