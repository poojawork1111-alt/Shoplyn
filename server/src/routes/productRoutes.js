import express from 'express';
import {
  getProducts,
  searchSuggestions,
  getHomeCollections,
  getProductBySlug,
  checkPinDelivery,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import { getProductReviews, upsertReview } from '../controllers/reviewController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { reviewSchema } from '../validators/schemas.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/home-collections', getHomeCollections);
router.get('/search/suggestions', searchSuggestions);
router.post('/check-pin', checkPinDelivery);
router.get('/:slug', getProductBySlug);
router.get('/:productId/reviews', getProductReviews);
router.post('/:productId/reviews', protect, validateBody(reviewSchema), upsertReview);

router.post('/', protect, requireAdmin, createProduct);
router.put('/:id', protect, requireAdmin, updateProduct);
router.delete('/:id', protect, requireAdmin, deleteProduct);

export default router;
