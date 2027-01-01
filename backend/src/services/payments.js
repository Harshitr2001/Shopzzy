import Stripe from 'stripe';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { toPaise } from './pricing.js';

const CURRENCY = 'inr';

/**
 * A payment provider has three methods:
 * - start(order): returns the payment id to store and what the browser needs to pay
 * - isPaid(order): asks the provider whether this exact order has been paid in full
 * - cancel(order): stops the payment; returns false when it has already been paid
 */
export const createStripeProvider = (stripe, publishableKey) => {
  const call = async request => {
    try {
      return await request();
    } catch (error) {
      console.error('Stripe request failed', error.message);
      throw new ApiError(
        502,
        'The payment service is not available. Please try again.'
      );
    }
  };

  const retrieve = order =>
    call(() => stripe.paymentIntents.retrieve(order.paymentInfo.id));

  return {
    async start(order) {
      const intent = order.paymentInfo.id
        ? await retrieve(order)
        : await call(() =>
            stripe.paymentIntents.create(
              {
                amount: toPaise(order.totalPrice),
                currency: CURRENCY,
                payment_method_types: ['card'],
                description: `Shopzzy order ${order._id}`,
                metadata: { orderId: order._id.toString() },
              },
              { idempotencyKey: `order-${order._id}` }
            )
          );
      return {
        id: intent.id,
        checkout: {
          mode: 'stripe',
          clientSecret: intent.client_secret,
          publishableKey,
        },
      };
    },

    async isPaid(order) {
      const intent = await retrieve(order);
      return (
        intent.status === 'succeeded' &&
        intent.metadata.orderId === order._id.toString() &&
        intent.currency === CURRENCY &&
        intent.amount_received === toPaise(order.totalPrice)
      );
    },

    async cancel(order) {
      const intent = await retrieve(order);
      if (intent.status === 'succeeded') return false;
      if (intent.status !== 'canceled') {
        await call(() => stripe.paymentIntents.cancel(intent.id));
      }
      return true;
    },
  };
};

/** Used only when no Stripe keys are set, which config.js refuses in production. */
const testProvider = {
  start: async order => ({
    id: `test_${order._id}`,
    checkout: { mode: 'test' },
  }),
  isPaid: async () => true,
  cancel: async () => true,
};

export const payments =
  config.payments.mode === 'stripe'
    ? createStripeProvider(
        new Stripe(config.payments.secretKey),
        config.payments.publishableKey
      )
    : testProvider;
