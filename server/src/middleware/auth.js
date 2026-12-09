import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';

function extractToken(req, preferAdmin = false) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }
  if (preferAdmin && req.cookies?.shoplyn_admin_token) {
    return req.cookies.shoplyn_admin_token;
  }
  if (req.cookies?.shoplyn_token) {
    return req.cookies.shoplyn_token;
  }
  if (req.cookies?.shoplyn_admin_token) {
    return req.cookies.shoplyn_admin_token;
  }
  return null;
}

export const protect = asyncHandler(async (req, _res, next) => {
  const isAdminRoute =
    req.originalUrl.includes('/admin') || req.headers['x-shoplyn-context'] === 'admin';
  const token = extractToken(req, isAdminRoute);
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  let decoded;
  try {
    decoded = verifyToken(token);
  } catch {
    throw new AppError('Session expired or invalid token. Please log in again.', 401);
  }

  const user = await User.findById(decoded.id).select('-password');
  if (!user || !user.isActive) {
    throw new AppError('Account not found or inactive.', 401);
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional token
  }
  next();
});

export const requireAdmin = (req, _res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    throw new AppError('Admin access required.', 403);
  }
  next();
};
