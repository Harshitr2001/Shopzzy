import { parse } from '../middleware/validate.js';
import { Product } from '../models/Product.js';
import { removeImages, saveProductImages } from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';
import { productQuerySchema } from '../utils/schemas.js';

const PAGE_SIZE = 12;
const CARD_FIELDS = 'name price ratings numOfReviews images category stock';

const findProduct = async id => {
  const product = await Product.findById(id);
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
};

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildFilter = ({ keyword, category, minPrice, maxPrice, rating }) => {
  const filter = {};
  if (keyword) filter.name = { $regex: escapeRegex(keyword), $options: 'i' };
  if (category) filter.category = category;
  if (rating) filter.ratings = { $gte: rating };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = { $gte: minPrice ?? 0, $lte: maxPrice ?? Infinity };
  }
  return filter;
};

export const listProducts = async (req, res) => {
  const query = parse(productQuerySchema, req.query);
  const filter = buildFilter(query);

  const [total, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .select(CARD_FIELDS)
      .sort({ createdAt: -1, _id: -1 })
      .skip((query.page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE),
  ]);

  res.json({ success: true, total, pageSize: PAGE_SIZE, products });
};

export const getProduct = async (req, res) => {
  res.json({ success: true, product: await findProduct(req.params.id) });
};

export const listAllProducts = async (req, res) => {
  const products = await Product.find()
    .select(CARD_FIELDS)
    .sort({ createdAt: -1, _id: -1 });
  res.json({ success: true, products });
};

export const createProduct = async (req, res) => {
  if (!req.files?.length) {
    throw new ApiError(400, 'Please add at least one image');
  }

  const images = await saveProductImages(req.files);
  try {
    const product = await Product.create({
      ...req.body,
      images,
      user: req.user._id,
    });
    res
      .status(201)
      .json({ success: true, message: 'Product created', product });
  } catch (error) {
    await removeImages(images);
    throw error;
  }
};

export const updateProduct = async (req, res) => {
  const product = await findProduct(req.params.id);
  const oldImages = product.images.map(image => image.toObject());

  // New images replace the old set. Without new images the current ones stay.
  const newImages = req.files?.length
    ? await saveProductImages(req.files)
    : null;
  product.set(req.body);
  if (newImages) product.images = newImages;
  try {
    await product.save();
  } catch (error) {
    await removeImages(newImages ?? []);
    throw error;
  }
  if (newImages) await removeImages(oldImages);

  res.json({ success: true, message: 'Product updated', product });
};

export const deleteProduct = async (req, res) => {
  const product = await findProduct(req.params.id);
  await product.deleteOne();
  await removeImages(product.images);
  res.json({ success: true, message: 'Product deleted' });
};

const refreshRating = productId =>
  Product.updateOne(
    { _id: productId },
    [
      {
        $set: {
          numOfReviews: { $size: '$reviews' },
          ratings: { $ifNull: [{ $avg: '$reviews.rating' }, 0] },
        },
      },
    ],
    { updatePipeline: true }
  );

/** One review per customer: a second one replaces the first. */
export const saveReview = async (req, res) => {
  const { productId, rating, comment } = req.body;
  const user = req.user._id;

  const { matchedCount } = await Product.updateOne(
    { _id: productId, 'reviews.user': user },
    { 'reviews.$.rating': rating, 'reviews.$.comment': comment }
  );
  if (matchedCount === 0) {
    await findProduct(productId);
    await Product.updateOne(
      { _id: productId, 'reviews.user': { $ne: user } },
      { $push: { reviews: { user, name: req.user.name, rating, comment } } }
    );
  }
  await refreshRating(productId);

  res.json({ success: true, message: 'Thank you for your review' });
};

export const deleteReview = async (req, res) => {
  const { id, reviewId } = req.params;
  const { matchedCount } = await Product.updateOne(
    { _id: id, 'reviews._id': reviewId },
    { $pull: { reviews: { _id: reviewId } } }
  );
  if (matchedCount === 0) throw new ApiError(404, 'Review not found');
  await refreshRating(id);

  res.json({ success: true, message: 'Review deleted' });
};
