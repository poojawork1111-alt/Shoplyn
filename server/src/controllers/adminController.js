import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Review from '../models/Review.js';
import { SupportTicket } from '../models/Support.js';
import { AppError, asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalOrders,
    totalCustomers,
    totalProducts,
    totalCategories,
    revenueAgg,
    recentOrders,
    lowStockProducts,
    statusBreakdown,
  ] = await Promise.all([
    Order.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Product.countDocuments(),
    Category.countDocuments(),
    Order.aggregate([
      { $match: { orderStatus: { $ne: 'Cancelled' } } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
    ]),
    Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(6),
    Product.find({ stock: { $lte: 10 } })
      .populate('category', 'name')
      .sort({ stock: 1 })
      .limit(8),
    Order.aggregate([{ $group: { _id: '$orderStatus', count: { $sum: 1 } } }]),
  ]);

  const totalSales = revenueAgg[0]?.totalSales || 0;

  res.json({
    success: true,
    stats: {
      totalSales,
      totalOrders,
      totalCustomers,
      totalProducts,
      totalCategories,
      pendingReviews: await Review.countDocuments({ isApproved: false }),
      openTickets: await SupportTicket.countDocuments({ status: 'Open' }),
    },
    recentOrders,
    lowStockProducts,
    statusBreakdown,
  });
});

export const getCustomersAdmin = asyncHandler(async (_req, res) => {
  const users = await User.find({ role: 'user' }).sort({ createdAt: -1 });
  const orderStats = await Order.aggregate([
    {
      $group: {
        _id: '$user',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$totalAmount' },
      },
    },
  ]);

  const statsMap = new Map(orderStats.map((s) => [String(s._id), s]));
  const customers = users.map((u) => {
    const stat = statsMap.get(String(u._id)) || { orderCount: 0, totalSpent: 0 };
    return {
      _id: u._id,
      name: u.name,
      email: u.email,
      mobile: u.mobile || '',
      isVerified: u.isVerified,
      isActive: u.isActive,
      createdAt: u.createdAt,
      orderCount: stat.orderCount,
      totalSpent: stat.totalSpent,
    };
  });

  res.json({ success: true, customers });
});

export const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') {
    throw new AppError('Customer not found', 404);
  }
  user.isActive = !user.isActive;
  await user.save();

  res.json({ success: true, user });
});

export const getSupportTicketsAdmin = asyncHandler(async (_req, res) => {
  const tickets = await SupportTicket.find().sort({ createdAt: -1 });
  res.json({ success: true, tickets });
});

export const updateSupportTicketStatus = asyncHandler(async (req, res) => {
  const ticket = await SupportTicket.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  if (!ticket) throw new AppError('Ticket not found', 404);
  res.json({ success: true, ticket });
});
