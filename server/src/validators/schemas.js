import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Valid email is required'),
  mobile: z
    .string()
    .trim()
    .regex(/^[0-9]{10}$/, 'Mobile number must be 10 digits')
    .optional()
    .or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, 'Email or mobile number is required'),
  password: z.string().min(1, 'Password is required'),
  rememberMe: z.boolean().optional(),
});

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required'),
  mobile: z.string().trim().regex(/^[0-9]{10}$/, 'Enter a valid 10-digit mobile number'),
  pinCode: z.string().trim().regex(/^[0-9]{6}$/, 'Enter a valid 6-digit PIN code'),
  addressLine: z.string().trim().min(5, 'Address line is required'),
  landmark: z.string().trim().optional().default(''),
  city: z.string().trim().min(2, 'City is required'),
  state: z.string().trim().min(2, 'State is required'),
  addressType: z.enum(['Home', 'Office', 'Other']).default('Home'),
  isDefault: z.boolean().optional().default(false),
});

export const reviewSchema = z.object({
  rating: z.number().min(1).max(5),
  title: z.string().trim().min(2, 'Review title is required').max(120),
  comment: z.string().trim().min(5, 'Please write a short review').max(1000),
});

export const checkoutOrderSchema = z.object({
  shippingAddress: addressSchema,
  deliveryMethod: z.enum(['Standard', 'Express']).default('Standard'),
  paymentMethod: z.enum(['UPI', 'Card', 'NetBanking', 'Wallet', 'COD']),
  couponCode: z.string().trim().optional().default(''),
  paymentDetails: z
    .object({
      razorpayOrderId: z.string().optional(),
      razorpayPaymentId: z.string().optional(),
      transactionId: z.string().optional(),
    })
    .optional(),
});

export const supportTicketSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  category: z.enum(['Order', 'Payment', 'Delivery', 'Return & Refund', 'General']).default('General'),
  orderNumber: z.string().trim().optional().default(''),
  subject: z.string().trim().min(3),
  message: z.string().trim().min(10),
});
