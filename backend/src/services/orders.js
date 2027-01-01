import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { ORDER_STATUS, PAYMENT_STATUS } from '../utils/constants.js';
import { payments } from './payments.js';
import { calculateTotals } from './pricing.js';

const PAYMENT_WINDOW = 30 * 60 * 1000;

const NEXT_STATUSES = {
  [ORDER_STATUS.processing]: [ORDER_STATUS.shipped, ORDER_STATUS.delivered],
  [ORDER_STATUS.shipped]: [ORDER_STATUS.delivered],
};

const outOfStock = product =>
  new ApiError(
    409,
    product.stock > 0
      ? `Only ${product.stock} of "${product.name}" left in stock`
      : `"${product.name}" is out of stock`
  );

const findUnfinishedOrders = user =>
  Order.find({ user: user._id, orderStatus: ORDER_STATUS.awaitingPayment });

/**
 * Builds order lines and totals from the database. The browser only says what and how many.
 * heldItems are added to the stock: they are the customer's own and come back when they reorder.
 */
const priceCart = async (items, heldItems = []) => {
  const products = await Product.find({
    _id: { $in: items.map(item => item.product) },
  }).select('name price stock images');
  const productsById = new Map(
    products.map(product => [product._id.toString(), product])
  );

  const orderItems = items.map(({ product: id, quantity }) => {
    const product = productsById.get(id.toLowerCase());
    if (!product) {
      throw new ApiError(
        409,
        'A product in your cart is no longer sold. Please remove it.'
      );
    }
    const held = heldItems
      .filter(item => item.product.equals(product._id))
      .reduce((sum, item) => sum + item.quantity, 0);
    if (product.stock + held < quantity) throw outOfStock(product);
    return {
      product: product._id,
      name: product.name,
      image: product.images[0]?.url,
      price: product.price,
      quantity,
    };
  });

  return { orderItems, ...calculateTotals(orderItems) };
};

export const quoteCart = async (user, items) => {
  const unfinished = await findUnfinishedOrders(user);
  return priceCart(
    items,
    unfinished.flatMap(order => order.orderItems)
  );
};

const releaseStock = items =>
  Promise.all(
    items.map(({ product, quantity }) =>
      Product.updateOne({ _id: product }, { $inc: { stock: quantity } })
    )
  );

/**
 * The stock check and the decrease are one database operation, so two people buying the last item
 * at the same moment cannot both get it. Takes every item or none.
 */
const reserveStock = async items => {
  const reserved = [];
  try {
    for (const item of items) {
      const product = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (!product) {
        throw new ApiError(409, `"${item.name}" has just sold out`);
      }
      reserved.push(item);
    }
  } catch (error) {
    await releaseStock(reserved);
    throw error;
  }
};

const markPaid = order =>
  Order.findOneAndUpdate(
    { _id: order._id, orderStatus: ORDER_STATUS.awaitingPayment },
    {
      orderStatus: ORDER_STATUS.processing,
      'paymentInfo.status': PAYMENT_STATUS.succeeded,
      paidAt: new Date(),
    },
    { returnDocument: 'after' }
  );

/** Returns reserved items to stock. An order that turns out to be paid is kept and marked so. */
export const cancelUnpaidOrder = async order => {
  if (order.paymentInfo.id && !(await payments.cancel(order))) {
    // Checked again in full, so a payment of the wrong amount never marks an order as paid.
    if (await payments.isPaid(order)) await markPaid(order);
    return false;
  }

  const cancelled = await Order.findOneAndUpdate(
    { _id: order._id, orderStatus: ORDER_STATUS.awaitingPayment },
    { orderStatus: ORDER_STATUS.cancelled }
  );
  if (cancelled) await releaseStock(cancelled.orderItems);
  return Boolean(cancelled);
};

export const cancelExpiredOrders = async () => {
  const expired = await Order.find({
    orderStatus: ORDER_STATUS.awaitingPayment,
    createdAt: { $lt: new Date(Date.now() - PAYMENT_WINDOW) },
  });
  for (const order of expired) {
    try {
      await cancelUnpaidOrder(order);
    } catch (error) {
      console.error(`Order ${order._id} could not be cancelled`, error);
    }
  }
};

export const placeOrder = async (user, { items, shippingInfo }) => {
  // Someone who goes back and checks out again should not compete with their own reservation.
  for (const order of await findUnfinishedOrders(user)) {
    if (!(await cancelUnpaidOrder(order))) {
      throw new ApiError(
        409,
        'Your previous order has just been updated. Please check My Orders first.'
      );
    }
  }

  const cart = await priceCart(items);
  await reserveStock(cart.orderItems);
  try {
    return await Order.create({ ...cart, shippingInfo, user: user._id });
  } catch (error) {
    await releaseStock(cart.orderItems);
    throw error;
  }
};

const closedOrderError = () =>
  new ApiError(409, 'This order is no longer waiting for payment');

export const startPayment = async order => {
  if (order.orderStatus !== ORDER_STATUS.awaitingPayment) {
    throw closedOrderError();
  }

  const { id, checkout } = await payments.start(order);
  order.paymentInfo.id = id;
  const { matchedCount } = await Order.updateOne(
    { _id: order._id, orderStatus: ORDER_STATUS.awaitingPayment },
    { 'paymentInfo.id': id }
  );
  if (matchedCount === 0) {
    await payments.cancel(order);
    throw closedOrderError();
  }
  return checkout;
};

export const confirmPayment = async order => {
  if (order.paymentInfo.status === PAYMENT_STATUS.succeeded) return order;
  if (order.orderStatus !== ORDER_STATUS.awaitingPayment) {
    throw closedOrderError();
  }
  if (!order.paymentInfo.id || !(await payments.isPaid(order))) {
    throw new ApiError(402, 'This order has not been paid yet');
  }

  const paid = (await markPaid(order)) ?? (await Order.findById(order._id));
  if (paid?.paymentInfo.status !== PAYMENT_STATUS.succeeded) {
    throw closedOrderError();
  }
  return paid;
};

export const changeOrderStatus = async (order, status) => {
  if (!NEXT_STATUSES[order.orderStatus]?.includes(status)) {
    throw new ApiError(
      409,
      `An order that is "${order.orderStatus}" cannot be changed to "${status}"`
    );
  }

  const changes = { orderStatus: status };
  if (status === ORDER_STATUS.delivered) changes.deliveredAt = new Date();
  const updated = await Order.findOneAndUpdate(
    { _id: order._id, orderStatus: order.orderStatus },
    changes,
    { returnDocument: 'after' }
  );
  if (!updated) {
    throw new ApiError(409, 'This order has just been changed. Please reload.');
  }
  return updated;
};
