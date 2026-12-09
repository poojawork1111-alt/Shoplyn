import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';

async function syncProductRating(productId) {
  const stats = await Review.aggregate([
    { $match: { product: productId, isApproved: true } },
    {
      $group: {
        _id: '$product',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      rating: Number(stats[0].avgRating.toFixed(1)),
      numReviews: stats[0].numReviews,
    });
  } else {
    await Product.findByIdAndUpdate(productId, { rating: 0, numReviews: 0 });
  }
}

export const getProductReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const { rating, title, comment } = req.body;

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  const hasOrdered = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    orderStatus: { $ne: 'Cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    {
      rating,
      title,
      comment,
      isVerifiedPurchase: Boolean(hasOrdered),
      isApproved: true,
    },
    { upsert: true, new: true, runValidators: true }
  ).populate('user', 'name avatar');

  await syncProductRating(product._id);

  res.status(201).json({ success: true, message: 'Review submitted', review });
});

export const getAllReviewsAdmin = asyncHandler(async (_req, res) => {
  const reviews = await Review.find()
    .populate('user', 'name email')
    .populate('product', 'name slug')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

export const toggleReviewApproval = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw new AppError('Review not found', 404);

  review.isApproved = !review.isApproved;
  await review.save();
  await syncProductRating(review.product);

  res.json({ success: true, review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) throw new AppError('Review not found', 404);
  await syncProductRating(review.product);
  res.json({ success: true, message: 'Review deleted' });
});
