import { Router } from 'express';
import * as admin from '../controllers/admin.js';
import * as orders from '../controllers/orders.js';
import * as products from '../controllers/products.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { acceptProductImages } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import {
  adminUserSchema,
  newProductSchema,
  orderStatusSchema,
  productChangesSchema,
} from '../utils/schemas.js';

export const adminRoutes = Router()
  // Applies to every route below.
  .use(requireAuth, requireRole(ROLES.admin))
  .get('/stats', admin.getStats)
  .get('/products', products.listAllProducts)
  .post(
    '/product/new',
    acceptProductImages,
    validateBody(newProductSchema),
    products.createProduct
  )
  .put(
    '/product/:id',
    acceptProductImages,
    validateBody(productChangesSchema),
    products.updateProduct
  )
  .delete('/product/:id', products.deleteProduct)
  .delete('/product/:id/review/:reviewId', products.deleteReview)
  .get('/orders', orders.listAllOrders)
  .put('/order/:id', validateBody(orderStatusSchema), orders.updateOrderStatus)
  .delete('/order/:id', orders.deleteOrder)
  .get('/users', admin.listUsers)
  .get('/user/:id', admin.getUser)
  .put('/user/:id', validateBody(adminUserSchema), admin.updateUser)
  .delete('/user/:id', admin.deleteUser);
