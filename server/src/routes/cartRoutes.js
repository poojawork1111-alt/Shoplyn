import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  saveForLater,
  moveSavedToCart,
  applyCouponToCart,
  syncCart,
} from '../controllers/cartController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);
router.get('/', getCart);
router.post('/items', addToCart);
router.put('/items/:itemId', updateCartItem);
router.delete('/items/:itemId', removeCartItem);
router.post('/items/:itemId/save-for-later', saveForLater);
router.post('/saved/:itemId/move-to-cart', moveSavedToCart);
router.post('/coupon', applyCouponToCart);
router.post('/sync', syncCart);

export default router;
