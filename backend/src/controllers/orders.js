import { Order } from '../models/Order.js';
import {
  cancelUnpaidOrder,
  changeOrderStatus,
  confirmPayment,
  placeOrder,
  quoteCart,
  startPayment,
} from '../services/orders.js';
import { ApiError } from '../utils/ApiError.js';
import { ORDER_STATUS, ROLES } from '../utils/constants.js';

const assertFound = order => {
  if (!order) throw new ApiError(404, 'Order not found');
  return order;
};

const findOwnOrder = async (id, user) =>
  assertFound(await Order.findOne({ _id: id, user: user._id }));

export const getQuote = async (req, res) => {
  res.json({ success: true, quote: await quoteCart(req.user, req.body.items) });
};

export const createOrder = async (req, res) => {
  const order = await placeOrder(req.user, req.body);
  res.status(201).json({ success: true, order });
};

export const processPayment = async (req, res) => {
  const order = await findOwnOrder(req.body.orderId, req.user);
  res.json({ success: true, checkout: await startPayment(order) });
};

export const completePayment = async (req, res) => {
  const order = await findOwnOrder(req.body.orderId, req.user);
  res.json({ success: true, order: await confirmPayment(order) });
};

export const listMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json({ success: true, orders });
};

export const getOrder = async (req, res) => {
  const isAdmin = req.user.role === ROLES.admin;
  // Someone else's order looks the same as one that does not exist.
  const filter = isAdmin
    ? { _id: req.params.id }
    : { _id: req.params.id, user: req.user._id };
  const order = await Order.findOne(filter).populate('user', 'name email');
  res.json({ success: true, order: assertFound(order) });
};

export const listAllOrders = async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json({ success: true, orders });
};

export const updateOrderStatus = async (req, res) => {
  const order = assertFound(await Order.findById(req.params.id));
  await changeOrderStatus(order, req.body.status);
  res.json({ success: true, message: 'Order updated' });
};

export const deleteOrder = async (req, res) => {
  const order = assertFound(await Order.findById(req.params.id));
  if (order.orderStatus === ORDER_STATUS.awaitingPayment) {
    const isCancelled = await cancelUnpaidOrder(order);
    if (!isCancelled) {
      throw new ApiError(
        409,
        'This order has just been changed. Please reload.'
      );
    }
  }
  await order.deleteOne();
  res.json({ success: true, message: 'Order deleted' });
};
