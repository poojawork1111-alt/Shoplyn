import crypto from 'crypto';
import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Notification from '../models/Notification.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';
import { computePricing } from '../utils/pricing.js';
import { razorpayInstance, isRazorpayConfigured } from '../config/razorpay.js';

const ORDER_STEPS = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

function buildInitialTimeline(estimatedDeliveryDate) {
  return [
    {
      status: 'Processing',
      message: 'Order confirmed and received by Shoplyn fulfillment.',
      timestamp: new Date(),
      completed: true,
    },
    {
      status: 'Packed',
      message: 'Items quality-checked and packed securely.',
      timestamp: null,
      completed: false,
    },
    {
      status: 'Shipped',
      message: 'Handed over to Shoplyn Express Logistics.',
      timestamp: null,
      completed: false,
    },
    {
      status: 'Out for Delivery',
      message: 'Package is out for delivery in your city.',
      timestamp: null,
      completed: false,
    },
    {
      status: 'Delivered',
      message: `Expected delivery by ${estimatedDeliveryDate.toDateString()}.`,
      timestamp: null,
      completed: false,
    },
  ];
}

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { deliveryMethod = 'Standard', couponCode = '' } = req.body;
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  const pricing = await computePricing({
    items: cart.items,
    couponCode: couponCode || cart.couponCode,
    deliveryMethod,
  });

  if (isRazorpayConfigured && razorpayInstance) {
    const rzpOrder = await razorpayInstance.orders.create({
      amount: Math.round(pricing.totalAmount * 100),
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });
    return res.json({
      success: true,
      mode: 'razorpay',
      keyId: process.env.RAZORPAY_KEY_ID,
      order: rzpOrder,
      pricing,
    });
  }

  res.json({
    success: true,
    mode: 'simulated',
    keyId: 'rzp_test_shoplyn_demo',
    order: {
      id: `order_shp_${Date.now()}`,
      amount: Math.round(pricing.totalAmount * 100),
      currency: 'INR',
    },
    pricing,
  });
});

export const verifyPaymentSignature = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  if (isRazorpayConfigured && razorpay_signature) {
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');
    if (expected !== razorpay_signature) {
      throw new AppError('Payment signature verification failed', 400);
    }
  }

  res.json({ success: true, verified: true });
});

export const placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, deliveryMethod, paymentMethod, couponCode, paymentDetails } = req.body;

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty', 400);
  }

  for (const item of cart.items) {
    if (!item.product || !item.product.isActive) {
      throw new AppError('One or more products in your cart are unavailable', 400);
    }
    if (item.product.stock < item.quantity) {
      throw new AppError(`Insufficient stock for ${item.product.name}`, 400);
    }
  }

  const effectiveCoupon = couponCode || cart.couponCode || '';
  const pricing = await computePricing({
    items: cart.items,
    couponCode: effectiveCoupon,
    deliveryMethod,
  });

  const deliveryDays = deliveryMethod === 'Express' ? 2 : 4;
  const estimatedDeliveryDate = new Date(Date.now() + deliveryDays * 24 * 60 * 60 * 1000);
  const orderNumber = `SHP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const trackingNumber = `TRK${Date.now().toString().slice(-8)}${Math.floor(10 + Math.random() * 89)}`;

  const orderItems = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    slug: item.product.slug,
    image: item.product.images?.[0]?.url || '',
    price: item.product.price,
    quantity: item.quantity,
    selectedColor: item.selectedColor,
    selectedSize: item.selectedSize,
  }));

  const isOnlinePaid = paymentMethod !== 'COD';

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    items: orderItems,
    shippingAddress,
    deliveryOption: {
      method: deliveryMethod,
      estimatedDeliveryDate,
      deliveryCharge: pricing.deliveryCharge,
    },
    paymentMethod,
    paymentStatus: isOnlinePaid ? 'Paid' : 'Pending',
    paymentDetails: {
      razorpayOrderId: paymentDetails?.razorpayOrderId || '',
      razorpayPaymentId:
        paymentDetails?.razorpayPaymentId || (isOnlinePaid ? `pay_${Date.now()}` : ''),
      transactionId:
        paymentDetails?.transactionId || (isOnlinePaid ? `TXN${Date.now()}` : ''),
      paidAt: isOnlinePaid ? new Date() : undefined,
    },
    couponCode: pricing.appliedCoupon ? pricing.appliedCoupon.code : '',
    itemsTotal: pricing.itemsTotal,
    discountAmount: pricing.discountAmount,
    deliveryCharge: pricing.deliveryCharge,
    taxAmount: pricing.taxAmount,
    totalAmount: pricing.totalAmount,
    orderStatus: 'Processing',
    trackingNumber,
    estimatedDeliveryDate,
    timeline: buildInitialTimeline(estimatedDeliveryDate),
  });

  // Update inventory and soldCount
  await Promise.all(
    cart.items.map((item) =>
      Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity, soldCount: item.quantity },
      })
    )
  );

  if (pricing.appliedCoupon) {
    await Coupon.findOneAndUpdate(
      { code: pricing.appliedCoupon.code },
      { $inc: { usedCount: 1 } }
    );
  }

  // Clear cart
  cart.items = [];
  cart.couponCode = '';
  await cart.save();

  await Notification.create({
    user: req.user._id,
    title: `Order ${order.orderNumber} Confirmed`,
    message: `Thank you for shopping with Shoplyn! Your order of ₹${order.totalAmount.toLocaleString('en-IN')} is being processed.`,
    type: 'order',
    link: `/order/${order.orderNumber}`,
  });

  res.status(201).json({
    success: true,
    message: 'Order placed successfully',
    order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = { user: req.user._id };
  if (status && status !== 'All') {
    filter.orderStatus = status;
  }

  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const query = isObjectId ? { _id: orderId } : { orderNumber: orderId.toUpperCase() };

  const order = await Order.findOne(query).populate('user', 'name email mobile');
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  if (String(order.user._id) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('You do not have permission to view this order', 403);
  }

  res.json({ success: true, order });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { reason = 'Cancelled by customer' } = req.body;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const order = await Order.findOne(
    isObjectId ? { _id: orderId } : { orderNumber: orderId.toUpperCase() }
  );

  if (!order) throw new AppError('Order not found', 404);
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized', 403);
  }

  if (['Delivered', 'Cancelled', 'Returned'].includes(order.orderStatus)) {
    throw new AppError(`Cannot cancel order in ${order.orderStatus} state`, 400);
  }

  order.orderStatus = 'Cancelled';
  order.cancelReason = reason;
  if (order.paymentStatus === 'Paid') {
    order.paymentStatus = 'Refunded';
  }
  order.timeline.push({
    status: 'Cancelled',
    message: `Order cancelled: ${reason}`,
    timestamp: new Date(),
    completed: true,
  });

  await order.save();

  // Restore inventory
  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity, soldCount: -item.quantity },
      })
    )
  );

  await Notification.create({
    user: order.user,
    title: `Order ${order.orderNumber} Cancelled`,
    message: 'Your order has been cancelled and any eligible refund has been initiated.',
    type: 'order',
    link: `/order/${order.orderNumber}`,
  });

  res.json({ success: true, message: 'Order cancelled', order });
});

export const returnOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { reason = 'Product return requested' } = req.body;
  const isObjectId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const order = await Order.findOne(
    isObjectId ? { _id: orderId } : { orderNumber: orderId.toUpperCase() }
  );

  if (!order) throw new AppError('Order not found', 404);
  if (String(order.user) !== String(req.user._id) && req.user.role !== 'admin') {
    throw new AppError('Not authorized', 403);
  }

  if (order.orderStatus !== 'Delivered') {
    throw new AppError('Only delivered orders can be returned', 400);
  }

  order.orderStatus = 'Returned';
  order.returnReason = reason;
  order.paymentStatus = 'Refunded';
  order.timeline.push({
    status: 'Returned',
    message: `Return initiated: ${reason}`,
    timestamp: new Date(),
    completed: true,
  });

  await order.save();

  await Notification.create({
    user: order.user,
    title: `Return Requested for ${order.orderNumber}`,
    message: 'Pickup scheduled. Refund will be processed within 3-5 business days.',
    type: 'order',
    link: `/order/${order.orderNumber}`,
  });

  res.json({ success: true, message: 'Return request submitted', order });
});

export const getAllOrdersAdmin = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && status !== 'All') filter.orderStatus = status;

  const orders = await Order.find(filter)
    .populate('user', 'name email mobile')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

export const updateOrderStatusAdmin = asyncHandler(async (req, res) => {
  const { status, message } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', 404);

  order.orderStatus = status;
  if (status === 'Delivered') {
    order.paymentStatus = 'Paid';
  }

  const stepIndex = ORDER_STEPS.indexOf(status);
  if (stepIndex > -1) {
    order.timeline = ORDER_STEPS.map((step, idx) => {
      const existing = order.timeline.find((t) => t.status === step);
      const isDone = idx <= stepIndex;
      return {
        status: step,
        message:
          step === status && message
            ? message
            : existing?.message || `Order marked as ${step}`,
        timestamp: isDone ? existing?.timestamp || new Date() : null,
        completed: isDone,
      };
    });
  } else {
    order.timeline.push({
      status,
      message: message || `Order marked as ${status}`,
      timestamp: new Date(),
      completed: true,
    });
  }

  await order.save();

  await Notification.create({
    user: order.user,
    title: `Order ${order.orderNumber}: ${status}`,
    message: message || `Your order status is now ${status}.`,
    type: 'order',
    link: `/track-order/${order.orderNumber}`,
  });

  res.json({ success: true, message: 'Order status updated', order });
});
