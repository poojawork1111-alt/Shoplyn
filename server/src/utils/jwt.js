import jwt from 'jsonwebtoken';

const getSecret = () =>
  process.env.JWT_SECRET || 'shoplyn_super_secret_jwt_key_change_in_production_2026';

export function signToken(payload, expiresIn = process.env.JWT_EXPIRES_IN || '7d') {
  return jwt.sign(payload, getSecret(), { expiresIn });
}

export function verifyToken(token) {
  return jwt.verify(token, getSecret());
}

export function setAuthCookie(res, token, cookieName = 'shoplyn_token') {
  res.cookie(cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res, cookieName = 'shoplyn_token') {
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}
