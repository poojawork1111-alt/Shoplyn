import { AppError } from '../utils/asyncHandler.js';

export const validateBody = (schema) => (req, _res, next) => {
  const result = schema.safeParse(req.body);
  if (!result.success) {
    const message = result.error.issues.map((i) => i.message).join(', ');
    return next(new AppError(message, 400, result.error.issues));
  }
  req.body = result.data;
  next();
};
