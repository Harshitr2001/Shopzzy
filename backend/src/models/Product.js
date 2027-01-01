import mongoose from 'mongoose';
import { CATEGORIES } from '../utils/constants.js';

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: CATEGORIES },
  seller: { type: String, required: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  images: [
    {
      _id: false,
      public_id: { type: String, required: true },
      url: { type: String, required: true },
    },
  ],
  ratings: { type: Number, default: 0 },
  numOfReviews: { type: Number, default: 0 },
  reviews: [reviewSchema],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: { type: Date, default: Date.now },
});

productSchema.index({ createdAt: -1 });

export const Product = mongoose.model('Product', productSchema);
