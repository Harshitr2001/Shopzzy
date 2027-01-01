import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { removeImages } from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';
import { PAYMENT_STATUS } from '../utils/constants.js';
import { serializeUser } from '../utils/serializers.js';

const findUser = async id => {
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  return user;
};

export const getStats = async (req, res) => {
  const [products, outOfStock, orders, users, [sales]] = await Promise.all([
    Product.countDocuments(),
    Product.countDocuments({ stock: 0 }),
    Order.countDocuments(),
    User.countDocuments(),
    Order.aggregate([
      { $match: { 'paymentInfo.status': PAYMENT_STATUS.succeeded } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
  ]);

  res.json({
    success: true,
    stats: {
      totalSales: sales?.total ?? 0,
      products,
      outOfStock,
      orders,
      users,
    },
  });
};

export const listUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json({ success: true, users: users.map(serializeUser) });
};

export const getUser = async (req, res) => {
  res.json({
    success: true,
    user: serializeUser(await findUser(req.params.id)),
  });
};

export const updateUser = async (req, res) => {
  const user = await findUser(req.params.id);
  const { name, email, role } = req.body;

  // Together with the check in deleteUser this keeps at least one admin.
  if (user._id.equals(req.user._id) && role !== user.role) {
    throw new ApiError(400, 'You cannot change your own role');
  }
  if (email !== user.email && (await User.exists({ email }))) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  user.set({ name, email, role });
  await user.save();
  res.json({ success: true, message: 'User updated' });
};

export const deleteUser = async (req, res) => {
  const user = await findUser(req.params.id);
  if (user._id.equals(req.user._id)) {
    throw new ApiError(400, 'You cannot delete your own account');
  }
  await user.deleteOne();
  await removeImages([user.avatar]);
  res.json({ success: true, message: 'User deleted' });
};
