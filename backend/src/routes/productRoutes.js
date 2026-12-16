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
import { protectAdmin } from '../middleware/authMiddleware.js';
import { imageUpload } from '../middleware/imageUploadMiddleware.js';
import { MAX_PRODUCT_IMAGES } from '../utils/productValidation.js';

const router = Router();
router.get('/', listProducts);
router.get('/admin', protectAdmin, listAdminProducts);
router.get('/admin/:id', protectAdmin, getAdminProduct);
router.get('/:id', getProduct);
router.post('/upload', protectAdmin, imageUpload.fields([
  { name: 'images', maxCount: MAX_PRODUCT_IMAGES },
  { name: 'image', maxCount: 1 },
]), uploadProductImages);
router.post('/', protectAdmin, imageUpload.array('images', MAX_PRODUCT_IMAGES), createProduct);
router.put('/:id', protectAdmin, imageUpload.array('newImages', MAX_PRODUCT_IMAGES), updateProduct);
router.patch('/:id', protectAdmin, imageUpload.array('newImages', MAX_PRODUCT_IMAGES), updateProduct);
router.delete('/:id', protectAdmin, deleteProduct);

export default router;
