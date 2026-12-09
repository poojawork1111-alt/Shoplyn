import Category from '../models/Category.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler, slugify } from '../utils/asyncHandler.js';

export const getCategories = asyncHandler(async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });

  res.json({
    success: true,
    categories,
  });
});

export const getCategoryBySlug = asyncHandler(async (req, res) => {
  const { slug, subCategory } = req.params;
  const category = await Category.findOne({ slug, isActive: true });
  if (!category) {
    throw new AppError('Category not found', 404);
  }

  const productFilter = { category: category._id, isActive: true };
  if (subCategory) {
    productFilter.subCategory = subCategory.toLowerCase();
  }

  const products = await Product.find(productFilter)
    .populate('brand', 'name slug logo')
    .populate('category', 'name slug')
    .sort({ soldCount: -1, createdAt: -1 })
    .limit(24);

  res.json({
    success: true,
    category,
    activeSubCategory: subCategory || '',
    products,
  });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, bannerImage, subcategories, isFeatured, isPopular, sortOrder } =
    req.body;

  const slug = req.body.slug || slugify(name);
  const formattedSubs = (subcategories || []).map((sub) => ({
    name: sub.name,
    slug: sub.slug || slugify(sub.name),
    image: sub.image || '',
    description: sub.description || '',
  }));

  const category = await Category.create({
    name,
    slug,
    description,
    image,
    bannerImage,
    subcategories: formattedSubs,
    isFeatured: Boolean(isFeatured),
    isPopular: Boolean(isPopular),
    sortOrder: Number(sortOrder || 0),
  });

  res.status(201).json({ success: true, category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);

  const fields = [
    'name',
    'description',
    'image',
    'bannerImage',
    'isFeatured',
    'isPopular',
    'sortOrder',
    'isActive',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) category[f] = req.body[f];
  });

  if (req.body.slug) {
    category.slug = slugify(req.body.slug);
  }
  if (Array.isArray(req.body.subcategories)) {
    category.subcategories = req.body.subcategories.map((sub) => ({
      name: sub.name,
      slug: sub.slug || slugify(sub.name),
      image: sub.image || '',
      description: sub.description || '',
    }));
  }

  await category.save();
  res.json({ success: true, category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  res.json({ success: true, message: 'Category deleted' });
});
