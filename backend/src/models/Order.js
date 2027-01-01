import mongoose from 'mongoose';
import { ORDER_STATUS, PAYMENT_STATUS } from '../utils/constants.js';

const requiredText = { type: String, required: true };
const requiredAmount = { type: Number, required: true, min: 0 };

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  shippingInfo: {
    address: requiredText,
    city: requiredText,
    phoneNo: requiredText,
    postalCode: requiredText,
    country: requiredText,
  },
  // Name, image and price are copied, so later product changes do not alter past orders.
  orderItems: [
    {
      _id: false,
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true,
      },
      name: requiredText,
      image: String,
      price: requiredAmount,
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
  itemsPrice: requiredAmount,
  taxPrice: requiredAmount,
  shippingPrice: requiredAmount,
  totalPrice: requiredAmount,
  paymentInfo: {
    id: String,
    status: {
      type: String,
      enum: Object.values(PAYMENT_STATUS),
      default: PAYMENT_STATUS.pending,
    },
  },
  orderStatus: {
    type: String,
    enum: Object.values(ORDER_STATUS),
    default: ORDER_STATUS.awaitingPayment,
  },
  paidAt: Date,
  deliveredAt: Date,
  createdAt: { type: Date, default: Date.now },
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: 1 });

export const Order = mongoose.model('Order', orderSchema);
