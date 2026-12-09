import express from 'express';
import {
  getDashboardStats,
  getCustomersAdmin,
  toggleCustomerStatus,
  getSupportTicketsAdmin,
  updateSupportTicketStatus,
} from '../controllers/adminController.js';
import {
  getAllReviewsAdmin,
  toggleReviewApproval,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(protect, requireAdmin);
router.get('/stats', getDashboardStats);
router.get('/customers', getCustomersAdmin);
router.patch('/customers/:id/toggle', toggleCustomerStatus);
router.get('/reviews', getAllReviewsAdmin);
router.patch('/reviews/:id/toggle', toggleReviewApproval);
router.delete('/reviews/:id', deleteReview);
router.get('/tickets', getSupportTicketsAdmin);
router.patch('/tickets/:id', updateSupportTicketStatus);

export default router;
