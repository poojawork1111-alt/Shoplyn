import crypto from 'crypto';
import User from '../models/User.js';
import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';
import { signToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';
import { sendEmail } from '../config/mailer.js';

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    mobile: user.mobile || '',
    role: user.role,
    avatar: user.avatar || '',
    isVerified: user.isVerified,
    savedPaymentMethods: user.savedPaymentMethods || [],
    newsletterSubscribed: user.newsletterSubscribed,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, mobile, password } = req.body;

  const existingEmail = await User.findOne({ email: email.toLowerCase() });
  if (existingEmail) {
    throw new AppError('An account with this email already exists.', 409);
  }

  if (mobile) {
    const existingMobile = await User.findOne({ mobile });
    if (existingMobile) {
      throw new AppError('An account with this mobile number already exists.', 409);
    }
  }

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    mobile: mobile || undefined,
    password,
    otpCode,
    otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
    isVerified: false,
  });

  await Notification.create({
    user: user._id,
    title: 'Welcome to Shoplyn',
    message: 'Your account has been created. Use code WELCOME15 for 15% off your first order.',
    type: 'account',
    link: '/offers',
  });

  await sendEmail({
    to: user.email,
    subject: 'Verify your Shoplyn account',
    text: `Your Shoplyn verification OTP is ${otpCode}. It expires in 10 minutes.`,
    html: `<p>Welcome to <strong>Shoplyn</strong>!</p><p>Your verification OTP is <strong>${otpCode}</strong>. It expires in 10 minutes.</p>`,
  });

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Account created! Please verify your OTP.',
    token,
    user: sanitizeUser(user),
    devOtp: process.env.NODE_ENV !== 'production' ? otpCode : undefined,
  });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, password } = req.body;
  const trimmed = identifier.trim();

  const query = trimmed.includes('@')
    ? { email: trimmed.toLowerCase() }
    : { mobile: trimmed };

  const user = await User.findOne(query).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid email/mobile or password.', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been suspended. Please contact support.', 403);
  }

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Logged in successfully',
    token,
    user: sanitizeUser(user),
  });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select(
    '+password'
  );

  if (!user || !(await user.comparePassword(password || ''))) {
    throw new AppError('Invalid admin credentials.', 401);
  }
  if (user.role !== 'admin') {
    throw new AppError('Access denied. Admin privileges required.', 403);
  }

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token, 'shoplyn_admin_token');

  res.json({
    success: true,
    message: 'Admin authenticated',
    token,
    user: sanitizeUser(user),
  });
});

export const adminLogout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res, 'shoplyn_admin_token');
  res.json({ success: true, message: 'Admin logged out successfully' });
});

export const getAdminMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

export const googleAuth = asyncHandler(async (req, res) => {
  const { email, name, avatar } = req.body;
  if (!email) {
    throw new AppError('Google account email is required.', 400);
  }

  let user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    user = await User.create({
      name: name || email.split('@')[0],
      email: email.toLowerCase(),
      password: crypto.randomBytes(16).toString('hex'),
      avatar: avatar || '',
      isVerified: true,
    });
  }

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Signed in with Google',
    token,
    user: sanitizeUser(user),
  });
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

export const getMe = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!otp) throw new AppError('OTP code is required', 400);

  const query = email ? { email: email.toLowerCase() } : { _id: req.user?._id };
  const user = await User.findOne(query).select('+otpCode +otpExpiresAt');

  if (!user) throw new AppError('User not found', 404);
  if (!user.otpCode || user.otpCode !== String(otp).trim()) {
    throw new AppError('Invalid OTP code', 400);
  }
  if (user.otpExpiresAt && user.otpExpiresAt < new Date()) {
    throw new AppError('OTP has expired. Please request a new one.', 400);
  }

  user.isVerified = true;
  user.otpCode = undefined;
  user.otpExpiresAt = undefined;
  await user.save();

  const token = signToken({ id: user._id, role: user.role });
  setAuthCookie(res, token);

  res.json({
    success: true,
    message: 'Account verified successfully',
    token,
    user: sanitizeUser(user),
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const query = email ? { email: email.toLowerCase() } : { _id: req.user?._id };
  const user = await User.findOne(query);
  if (!user) throw new AppError('Account not found', 404);

  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  user.otpCode = otpCode;
  user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Your new Shoplyn OTP',
    text: `Your Shoplyn verification OTP is ${otpCode}.`,
    html: `<p>Your new Shoplyn verification OTP is <strong>${otpCode}</strong>.</p>`,
  });

  res.json({
    success: true,
    message: 'A new OTP has been sent.',
    devOtp: process.env.NODE_ENV !== 'production' ? otpCode : undefined,
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { identifier } = req.body;
  if (!identifier) throw new AppError('Email or mobile is required', 400);

  const query = identifier.includes('@')
    ? { email: identifier.toLowerCase().trim() }
    : { mobile: identifier.trim() };

  const user = await User.findOne(query);
  if (!user) {
    return res.json({
      success: true,
      message: 'If an account matches, password reset instructions have been sent.',
    });
  }

  const rawToken = crypto.randomBytes(20).toString('hex');
  const otpCode = String(Math.floor(100000 + Math.random() * 900000));
  user.resetPasswordToken = rawToken;
  user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
  user.otpCode = otpCode;
  user.otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();

  await sendEmail({
    to: user.email,
    subject: 'Reset your Shoplyn password',
    text: `Use OTP ${otpCode} or reset token ${rawToken} to reset your password.`,
    html: `<p>Use OTP <strong>${otpCode}</strong> to reset your Shoplyn password.</p>`,
  });

  res.json({
    success: true,
    message: 'Reset instructions sent to your registered contact.',
    resetToken: process.env.NODE_ENV !== 'production' ? rawToken : undefined,
    devOtp: process.env.NODE_ENV !== 'production' ? otpCode : undefined,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, email, otp, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  let user = null;
  if (token) {
    user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');
  } else if (email && otp) {
    user = await User.findOne({
      email: email.toLowerCase().trim(),
      otpCode: String(otp).trim(),
      otpExpiresAt: { $gt: new Date() },
    }).select('+password +otpCode +otpExpiresAt');
  }

  if (!user) {
    throw new AppError('Invalid or expired password reset request', 400);
  }

  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  user.otpCode = undefined;
  user.otpExpiresAt = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully. You can now log in.',
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, mobile, avatar } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name.trim();
  if (mobile !== undefined) user.mobile = mobile ? mobile.trim() : undefined;
  if (avatar !== undefined) user.avatar = avatar;

  await user.save();

  res.json({
    success: true,
    message: 'Profile updated successfully',
    user: sanitizeUser(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters', 400);
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword || ''))) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed successfully' });
});

export const addPaymentMethod = asyncHandler(async (req, res) => {
  const { type, label, maskedIdentifier, provider, expiryMonthYear, isDefault } = req.body;
  if (!type || !label || !maskedIdentifier) {
    throw new AppError('Payment method details are required', 400);
  }

  const user = await User.findById(req.user._id);
  if (isDefault) {
    user.savedPaymentMethods.forEach((m) => {
      m.isDefault = false;
    });
  }

  user.savedPaymentMethods.push({
    type,
    label,
    maskedIdentifier,
    provider: provider || '',
    expiryMonthYear: expiryMonthYear || '',
    isDefault: Boolean(isDefault) || user.savedPaymentMethods.length === 0,
  });

  await user.save();

  res.status(201).json({
    success: true,
    message: 'Payment method saved',
    savedPaymentMethods: user.savedPaymentMethods,
  });
});

export const removePaymentMethod = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.savedPaymentMethods = user.savedPaymentMethods.filter(
    (m) => String(m._id) !== req.params.id
  );
  if (
    user.savedPaymentMethods.length > 0 &&
    !user.savedPaymentMethods.some((m) => m.isDefault)
  ) {
    user.savedPaymentMethods[0].isDefault = true;
  }
  await user.save();

  res.json({
    success: true,
    message: 'Payment method removed',
    savedPaymentMethods: user.savedPaymentMethods,
  });
});

export const setDefaultPaymentMethod = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  user.savedPaymentMethods.forEach((m) => {
    m.isDefault = String(m._id) === req.params.id;
  });
  await user.save();

  res.json({
    success: true,
    message: 'Default payment method updated',
    savedPaymentMethods: user.savedPaymentMethods,
  });
});
