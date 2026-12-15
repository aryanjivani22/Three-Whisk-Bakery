import { Router } from 'express';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct, uploadProductImage } from '../controllers/productController.js';
import { protect, requireRole } from '../middleware/authMiddleware.js';
import { imageUpload } from '../middleware/imageUploadMiddleware.js';

const router = Router();
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/upload', protect, requireRole('admin'), imageUpload.single('image'), uploadProductImage);
router.post('/', protect, requireRole('admin'), createProduct);
router.patch('/:id', protect, requireRole('admin'), updateProduct);
router.delete('/:id', protect, requireRole('admin'), deleteProduct);

export default router;
