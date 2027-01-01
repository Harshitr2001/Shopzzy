import { Router } from 'express';
import * as orders from '../controllers/orders.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  cartSchema,
  newOrderSchema,
  orderPaymentSchema,
} from '../utils/schemas.js';

export const orderRoutes = Router()
  .post('/order/quote', requireAuth, validateBody(cartSchema), orders.getQuote)
  .post(
    '/order/new',
    requireAuth,
    validateBody(newOrderSchema),
    orders.createOrder
  )
  .get('/orders/me', requireAuth, orders.listMyOrders)
  .get('/order/:id', requireAuth, orders.getOrder)
  .post(
    '/payment/process',
    requireAuth,
    validateBody(orderPaymentSchema),
    orders.processPayment
  )
  .post(
    '/payment/confirm',
    requireAuth,
    validateBody(orderPaymentSchema),
    orders.completePayment
  );
