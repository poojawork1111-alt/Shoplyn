import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';

async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    select: 'name slug price originalPrice discountPercentage images stock rating numReviews colors sizes brand category',
    populate: [
      { path: 'brand', select: 'name slug' },
      { path: 'category', select: 'name slug' },
    ],
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
}

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getPopulatedWishlist(req.user._id);
  res.json({ success: true, products: wishlist.products });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);

  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }

  const idx = wishlist.products.findIndex((id) => String(id) === String(productId));
  let added = false;
  if (idx > -1) {
    wishlist.products.splice(idx, 1);
  } else {
    wishlist.products.push(product._id);
    added = true;
  }

  await wishlist.save();
  const populated = await getPopulatedWishlist(req.user._id);

  res.json({
    success: true,
    added,
    message: added ? 'Added to wishlist' : 'Removed from wishlist',
    products: populated.products,
  });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    return res.json({ success: true, products: [] });
  }

  wishlist.products = wishlist.products.filter((id) => String(id) !== req.params.productId);
  await wishlist.save();
  const populated = await getPopulatedWishlist(req.user._id);
  res.json({ success: true, message: 'Removed from wishlist', products: populated.products });
});
