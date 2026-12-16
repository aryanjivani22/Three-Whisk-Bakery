import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategory,
  listCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { protectManagerOrAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protectManagerOrAdmin);
router.route('/')
  .get(listCategories)
  .post(createCategory);
router.route('/:id')
  .get(getCategory)
  .put(updateCategory)
  .delete(deleteCategory);

export default router;
