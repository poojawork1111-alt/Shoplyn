import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Brand from '../models/Brand.js';
import Review from '../models/Review.js';
import { AppError, asyncHandler, slugify } from '../utils/asyncHandler.js';

export const getProducts = asyncHandler(async (req, res) => {
  const {
    q,
    category,
    subCategory,
    brand,
    minPrice,
    maxPrice,
    rating,
    color,
    size,
    discount,
    inStock,
    trending,
    newArrival,
    bestSeller,
    featured,
    deals,
    sort = 'popularity',
    page = 1,
    limit = 12,
    includeInactive,
  } = req.query;

  const filter = {};
  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (q && q.trim()) {
    const regex = new RegExp(q.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { shortDescription: regex }, { tags: regex }];
  }

  if (category) {
    const catSlugs = String(category).split(',').filter(Boolean);
    const matchedCats = await Category.find({
      $or: [{ slug: { $in: catSlugs } }, { _id: { $in: catSlugs.filter((id) => id.match(/^[0-9a-fA-F]{24}$/)) } }],
    });
    if (matchedCats.length > 0) {
      filter.category = { $in: matchedCats.map((c) => c._id) };
    } else if (catSlugs.length > 0) {
      return res.json({
        success: true,
        products: [],
        pagination: { total: 0, page: 1, pages: 1, limit: Number(limit) },
        facets: { colors: [], sizes: [] },
      });
    }
  }

  if (subCategory) {
    filter.subCategory = String(subCategory).toLowerCase();
  }

  if (brand) {
    const brandSlugs = String(brand).split(',').filter(Boolean);
    const matchedBrands = await Brand.find({
      $or: [{ slug: { $in: brandSlugs } }, { _id: { $in: brandSlugs.filter((id) => id.match(/^[0-9a-fA-F]{24}$/)) } }],
    });
    if (matchedBrands.length > 0) {
      filter.brand = { $in: matchedBrands.map((b) => b._id) };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '') filter.price.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') filter.price.$lte = Number(maxPrice);
  }

  if (rating) {
    filter.rating = { $gte: Number(rating) };
  }

  if (color) {
    const colors = String(color).split(',').filter(Boolean);
    filter['colors.name'] = { $in: colors.map((c) => new RegExp(`^${c}$`, 'i')) };
  }

  if (size) {
    const sizes = String(size).split(',').filter(Boolean);
    filter.sizes = { $in: sizes };
  }

  if (discount) {
    filter.discountPercentage = { $gte: Number(discount) };
  }

  if (deals === 'true') {
    filter.discountPercentage = { $gte: 15 };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (trending === 'true') filter.isTrending = true;
  if (newArrival === 'true') filter.isNewArrival = true;
  if (bestSeller === 'true') filter.isBestSeller = true;
  if (featured === 'true') filter.isFeatured = true;

  const sortMap = {
    popularity: { soldCount: -1, rating: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    newest: { createdAt: -1 },
    rating: { rating: -1, numReviews: -1 },
    discount: { discountPercentage: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.popularity;

  const pageNum = Math.max(1, Number(page));
  const limitNum = Math.min(50, Math.max(1, Number(limit)));
  const skip = (pageNum - 1) * limitNum;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name slug')
      .populate('brand', 'name slug logo')
      .sort(sortOrder)
      .skip(skip)
      .limit(limitNum),
    Product.countDocuments(filter),
  ]);

  res.json({
    success: true,
    products,
    pagination: {
      total,
      page: pageNum,
      pages: Math.max(1, Math.ceil(total / limitNum)),
      limit: limitNum,
    },
  });
});

export const searchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) {
    const popularCategories = await Category.find({ isActive: true, isPopular: true })
      .select('name slug image')
      .limit(6);
    return res.json({ success: true, products: [], categories: popularCategories });
  }

  const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  const [products, categories, brands] = await Promise.all([
    Product.find({ isActive: true, $or: [{ name: regex }, { tags: regex }] })
      .select('name slug price originalPrice discountPercentage images rating')
      .populate('brand', 'name')
      .limit(6),
    Category.find({ isActive: true, name: regex }).select('name slug image').limit(4),
    Brand.find({ isActive: true, name: regex }).select('name slug logo').limit(3),
  ]);

  res.json({ success: true, products, categories, brands });
});

export const getHomeCollections = asyncHandler(async (_req, res) => {
  const [trending, newArrivals, bestSellers, recommended, categories, brands] =
    await Promise.all([
      Product.find({ isActive: true, isTrending: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .sort({ soldCount: -1 })
        .limit(8),
      Product.find({ isActive: true, isNewArrival: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .sort({ createdAt: -1 })
        .limit(8),
      Product.find({ isActive: true, isBestSeller: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .sort({ soldCount: -1 })
        .limit(8),
      Product.find({ isActive: true, isFeatured: true })
        .populate('category', 'name slug')
        .populate('brand', 'name slug')
        .sort({ rating: -1 })
        .limit(8),
      Category.find({ isActive: true }).sort({ sortOrder: 1 }).limit(10),
      Brand.find({ isActive: true, isFeatured: true }).limit(8),
    ]);

  res.json({
    success: true,
    trending,
    newArrivals,
    bestSellers,
    recommended,
    categories,
    brands,
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug, isActive: true })
    .populate('category', 'name slug subcategories')
    .populate('brand', 'name slug logo tagline');

  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const [reviews, relatedProducts] = await Promise.all([
    Review.find({ product: product._id, isApproved: true })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(20),
    Product.find({
      isActive: true,
      category: product.category._id,
      _id: { $ne: product._id },
    })
      .populate('brand', 'name slug')
      .populate('category', 'name slug')
      .sort({ soldCount: -1 })
      .limit(8),
  ]);

  res.json({
    success: true,
    product,
    reviews,
    relatedProducts,
  });
});

export const checkPinDelivery = asyncHandler(async (req, res) => {
  const { pinCode, productId } = req.body;
  if (!/^[0-9]{6}$/.test(String(pinCode || ''))) {
    throw new AppError('Please enter a valid 6-digit PIN code', 400);
  }

  let deliveryDays = 3;
  if (productId) {
    const product = await Product.findById(productId).select('deliveryDays');
    if (product?.deliveryDays) deliveryDays = product.deliveryDays;
  }

  const firstDigit = Number(String(pinCode)[0]);
  const extraDays = firstDigit >= 7 ? 2 : firstDigit >= 4 ? 1 : 0;
  const totalDays = deliveryDays + extraDays;
  const estimatedDate = new Date(Date.now() + totalDays * 24 * 60 * 60 * 1000);

  res.json({
    success: true,
    serviceable: true,
    pinCode,
    codAvailable: true,
    deliveryDays: totalDays,
    estimatedDate,
    message: `Delivery available to ${pinCode}. Expected by ${estimatedDate.toDateString()}.`,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  data.slug = data.slug ? slugify(data.slug) : `${slugify(data.name)}-${Date.now().toString().slice(-4)}`;
  data.sku = data.sku || `SHP-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  const product = await Product.create(data);
  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  res.status(201).json({ success: true, product: populated });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError('Product not found', 404);

  Object.assign(product, req.body);
  await product.save();

  const populated = await Product.findById(product._id)
    .populate('category', 'name slug')
    .populate('brand', 'name slug');

  res.json({ success: true, product: populated });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  res.json({ success: true, message: 'Product deleted' });
});
