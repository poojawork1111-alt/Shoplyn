import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';
import { computePricing } from '../utils/pricing.js';

async function buildCartResponse(cartDoc) {
  if (!cartDoc) {
    return {
      items: [],
      savedForLater: [],
      couponCode: '',
      summary: await computePricing({ items: [] }),
    };
  }

  await cartDoc.populate({
    path: 'items.product savedForLater.product',
    select: 'name slug price originalPrice discountPercentage images stock colors sizes brand',
    populate: { path: 'brand', select: 'name slug' },
  });

  // Clean out items whose product was deleted
  const validItems = cartDoc.items.filter((i) => i.product);
  const validSaved = cartDoc.savedForLater.filter((i) => i.product);

  if (validItems.length !== cartDoc.items.length || validSaved.length !== cartDoc.savedForLater.length) {
    cartDoc.items = validItems;
    cartDoc.savedForLater = validSaved;
    await cartDoc.save();
  }

  const summary = await computePricing({
    items: validItems,
    couponCode: cartDoc.couponCode,
  });

  return {
    _id: cartDoc._id,
    items: validItems,
    savedForLater: validSaved,
    couponCode: summary.appliedCoupon ? cartDoc.couponCode : '',
    summary,
  };
}

export const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [], savedForLater: [] });
  }
  const data = await buildCartResponse(cart);
  res.json({ success: true, cart: data });
});

export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1, selectedColor = '', selectedSize = '' } = req.body;

  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw new AppError('Product not found', 404);
  }
  if (product.stock < 1) {
    throw new AppError('This product is currently out of stock', 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [], savedForLater: [] });
  }

  const colorVal = selectedColor || product.colors?.[0]?.name || '';
  const sizeVal = selectedSize || product.sizes?.[0] || '';

  const existingIndex = cart.items.findIndex(
    (item) =>
      String(item.product) === String(productId) &&
      item.selectedColor === colorVal &&
      item.selectedSize === sizeVal
  );

  const qtyToAdd = Math.max(1, Number(quantity));
  if (existingIndex > -1) {
    const newQty = Math.min(product.stock, cart.items[existingIndex].quantity + qtyToAdd);
    cart.items[existingIndex].quantity = newQty;
  } else {
    cart.items.push({
      product: product._id,
      quantity: Math.min(product.stock, qtyToAdd),
      selectedColor: colorVal,
      selectedSize: sizeVal,
    });
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  res.json({ success: true, message: 'Added to cart', cart: data });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const { quantity } = req.body;

  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = cart.items.id(itemId);
  if (!item) throw new AppError('Cart item not found', 404);

  const product = await Product.findById(item.product);
  const maxStock = product ? product.stock : 20;

  if (Number(quantity) <= 0) {
    item.deleteOne();
  } else {
    item.quantity = Math.min(maxStock, Math.max(1, Number(quantity)));
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  res.json({ success: true, cart: data });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  cart.items = cart.items.filter((i) => String(i._id) !== itemId);
  cart.savedForLater = cart.savedForLater.filter((i) => String(i._id) !== itemId);
  await cart.save();

  const data = await buildCartResponse(cart);
  res.json({ success: true, message: 'Item removed', cart: data });
});

export const saveForLater = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = cart.items.id(itemId);
  if (!item) throw new AppError('Item not found in cart', 404);

  cart.savedForLater.push({
    product: item.product,
    quantity: item.quantity,
    selectedColor: item.selectedColor,
    selectedSize: item.selectedSize,
  });
  item.deleteOne();
  await cart.save();

  const data = await buildCartResponse(cart);
  res.json({ success: true, message: 'Saved for later', cart: data });
});

export const moveSavedToCart = asyncHandler(async (req, res) => {
  const { itemId } = req.params;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  const saved = cart.savedForLater.id(itemId);
  if (!saved) throw new AppError('Saved item not found', 404);

  cart.items.push({
    product: saved.product,
    quantity: saved.quantity,
    selectedColor: saved.selectedColor,
    selectedSize: saved.selectedSize,
  });
  saved.deleteOne();
  await cart.save();

  const data = await buildCartResponse(cart);
  res.json({ success: true, message: 'Moved to cart', cart: data });
});

export const applyCouponToCart = asyncHandler(async (req, res) => {
  const { code } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) throw new AppError('Cart not found', 404);

  cart.couponCode = code ? String(code).trim().toUpperCase() : '';
  await cart.save();

  const data = await buildCartResponse(cart);
  if (code && data.summary.couponError) {
    cart.couponCode = '';
    await cart.save();
    throw new AppError(data.summary.couponError, 400);
  }

  res.json({
    success: true,
    message: code ? `Coupon ${cart.couponCode} applied!` : 'Coupon removed',
    cart: data,
  });
});

export const syncCart = asyncHandler(async (req, res) => {
  const { items = [] } = req.body;
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = new Cart({ user: req.user._id, items: [], savedForLater: [] });
  }

  for (const guestItem of items) {
    const prod = await Product.findById(guestItem.productId);
    if (!prod || !prod.isActive || prod.stock < 1) continue;

    const existing = cart.items.find(
      (i) =>
        String(i.product) === String(prod._id) &&
        i.selectedColor === (guestItem.selectedColor || '') &&
        i.selectedSize === (guestItem.selectedSize || '')
    );

    if (existing) {
      existing.quantity = Math.min(prod.stock, existing.quantity + Number(guestItem.quantity || 1));
    } else {
      cart.items.push({
        product: prod._id,
        quantity: Math.min(prod.stock, Number(guestItem.quantity || 1)),
        selectedColor: guestItem.selectedColor || '',
        selectedSize: guestItem.selectedSize || '',
      });
    }
  }

  await cart.save();
  const data = await buildCartResponse(cart);
  res.json({ success: true, cart: data });
});
