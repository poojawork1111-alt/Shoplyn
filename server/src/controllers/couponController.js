import Coupon from '../models/Coupon.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';

export const getActiveCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find({
    isActive: true,
    expiresAt: { $gte: new Date() },
  }).sort({ discountValue: -1 });

  res.json({ success: true, coupons });
});

export const getAllCouponsAdmin = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json({ success: true, coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.create({
    ...req.body,
    code: String(req.body.code).toUpperCase().trim(),
  });
  res.status(201).json({ success: true, coupon });
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', 404);

  Object.assign(coupon, req.body);
  if (req.body.code) coupon.code = String(req.body.code).toUpperCase().trim();
  await coupon.save();

  res.json({ success: true, coupon });
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', 404);
  res.json({ success: true, message: 'Coupon deleted' });
});
