import { Router } from 'express';
import { createProduct, deleteProduct, getProduct, listProducts, updateProduct, uploadProductImage } from '../controllers/productController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';
import { imageUpload } from '../middleware/imageUploadMiddleware.js';

const router = Router();
router.get('/', listProducts);
router.get('/:id', getProduct);
router.post('/upload', protectAdmin, imageUpload.single('image'), uploadProductImage);
router.post('/', protectAdmin, createProduct);
router.patch('/:id', protectAdmin, updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

export default router;
