import { Router } from 'express';
import * as products from '../controllers/products.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { reviewSchema } from '../utils/schemas.js';

export const productRoutes = Router()
  .get('/products', products.listProducts)
  .get('/product/:id', products.getProduct)
  .put('/review', requireAuth, validateBody(reviewSchema), products.saveReview);
