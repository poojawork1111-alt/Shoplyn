import express from 'express';
import {
  createPaymentOrder,
  verifyPaymentSignature,
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  returnOrder,
  getAllOrdersAdmin,
  updateOrderStatusAdmin,
} from '../controllers/orderController.js';
import { protect, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { checkoutOrderSchema } from '../validators/schemas.js';

const router = express.Router();

router.use(protect);
router.post('/payment/create-order', createPaymentOrder);
router.post('/payment/verify', verifyPaymentSignature);
router.post('/', validateBody(checkoutOrderSchema), placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/:orderId', getOrderById);
router.post('/:orderId/cancel', cancelOrder);
router.post('/:orderId/return', returnOrder);

router.get('/admin/all', requireAdmin, getAllOrdersAdmin);
router.patch('/admin/:id/status', requireAdmin, updateOrderStatusAdmin);

export default router;
