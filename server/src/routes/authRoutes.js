import express from 'express';
import {
  register,
  login,
  adminLogin,
  adminLogout,
  getAdminMe,
  googleAuth,
  logout,
  getMe,
  verifyOtp,
  resendOtp,
  forgotPassword,
  resetPassword,
  updateProfile,
  changePassword,
  addPaymentMethod,
  removePaymentMethod,
  setDefaultPaymentMethod,
} from '../controllers/authController.js';
import { protect, optionalAuth, requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../validators/schemas.js';

const router = express.Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.post('/admin/login', adminLogin);
router.post('/admin/logout', adminLogout);
router.get('/admin/me', protect, requireAdmin, getAdminMe);
router.post('/google', googleAuth);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.post('/verify-otp', optionalAuth, verifyOtp);
router.post('/resend-otp', optionalAuth, resendOtp);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/payment-methods', protect, addPaymentMethod);
router.delete('/payment-methods/:id', protect, removePaymentMethod);
router.patch('/payment-methods/:id/default', protect, setDefaultPaymentMethod);

export default router;
