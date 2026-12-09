import { SupportTicket, Newsletter } from '../models/Support.js';
import { cloudinary, ensureCloudinaryConfigured } from '../config/cloudinary.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';
import fs from 'fs';

export const createSupportTicket = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.create({
    ...req.body,
    user: req.user?._id || null,
  });

  res.status(201).json({
    success: true,
    message: 'Your message has been received. Our concierge team will respond within 24 hours.',
    ticket,
  });
});

export const subscribeNewsletter = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError('Please enter a valid email address', 400);
  }

  const normalized = email.toLowerCase().trim();
  await Newsletter.findOneAndUpdate(
    { email: normalized },
    { email: normalized, isActive: true },
    { upsert: true, new: true }
  );

  res.status(201).json({
    success: true,
    message: 'Subscribed! Enjoy exclusive early access and member offers.',
  });
});

export const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new AppError('Please select an image file to upload', 400);
  }

  if (ensureCloudinaryConfigured()) {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'shoplyn',
    });
    fs.unlink(req.file.path, () => {});
    return res.json({
      success: true,
      storage: 'cloudinary',
      url: result.secure_url,
      publicId: result.public_id,
    });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    success: true,
    storage: 'local',
    url: fileUrl,
  });
});
