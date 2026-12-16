import { Router } from 'express';
import {
  createProduct,
  deleteProduct,
  getAdminProduct,
  getProduct,
  listAdminProducts,
  listProducts,
  updateProduct,
  uploadProductImages,
} from '../controllers/productController.js';
import { protectManagerOrAdmin } from '../middleware/authMiddleware.js';
import { imageUpload } from '../middleware/imageUploadMiddleware.js';
import { MAX_PRODUCT_IMAGES } from '../utils/productValidation.js';

const router = Router();
router.get('/', listProducts);
router.get('/admin', protectManagerOrAdmin, listAdminProducts);
router.get('/admin/:id', protectManagerOrAdmin, getAdminProduct);
router.get('/:id', getProduct);
router.post('/upload', protectManagerOrAdmin, imageUpload.fields([
  { name: 'images', maxCount: MAX_PRODUCT_IMAGES },
  { name: 'image', maxCount: 1 },
]), uploadProductImages);
router.post('/', protectManagerOrAdmin, imageUpload.array('images', MAX_PRODUCT_IMAGES), createProduct);
router.put('/:id', protectManagerOrAdmin, imageUpload.array('newImages', MAX_PRODUCT_IMAGES), updateProduct);
router.patch('/:id', protectManagerOrAdmin, imageUpload.array('newImages', MAX_PRODUCT_IMAGES), updateProduct);
router.delete('/:id', protectManagerOrAdmin, deleteProduct);

export default router;
