import Brand from '../models/Brand.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler, slugify } from '../utils/asyncHandler.js';

export const getBrands = asyncHandler(async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const brands = await Brand.find(filter).sort({ isFeatured: -1, name: 1 });
  res.json({ success: true, brands });
});

export const getBrandBySlug = asyncHandler(async (req, res) => {
  const brand = await Brand.findOne({ slug: req.params.slug, isActive: true });
  if (!brand) throw new AppError('Brand not found', 404);

  const products = await Product.find({ brand: brand._id, isActive: true })
    .populate('category', 'name slug')
    .populate('brand', 'name slug logo')
    .sort({ soldCount: -1 });

  res.json({ success: true, brand, products });
});

export const createBrand = asyncHandler(async (req, res) => {
  const { name, logo, banner, tagline, description, isFeatured } = req.body;
  const brand = await Brand.create({
    name,
    slug: req.body.slug || slugify(name),
    logo,
    banner,
    tagline,
    description,
    isFeatured: Boolean(isFeatured),
  });
  res.status(201).json({ success: true, brand });
});

export const updateBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findById(req.params.id);
  if (!brand) throw new AppError('Brand not found', 404);

  ['name', 'logo', 'banner', 'tagline', 'description', 'isFeatured', 'isActive'].forEach((f) => {
    if (req.body[f] !== undefined) brand[f] = req.body[f];
  });
  if (req.body.slug) brand.slug = slugify(req.body.slug);

  await brand.save();
  res.json({ success: true, brand });
});

export const deleteBrand = asyncHandler(async (req, res) => {
  const brand = await Brand.findByIdAndDelete(req.params.id);
  if (!brand) throw new AppError('Brand not found', 404);
  res.json({ success: true, message: 'Brand deleted' });
});
