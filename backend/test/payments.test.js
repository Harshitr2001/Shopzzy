import {
  api,
  createProduct,
  createUser,
  pay,
  placeOrder,
  url,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { loadConfig } from '../src/config.js';
import { Order } from '../src/models/Order.js';
import { createStripeProvider } from '../src/services/payments.js';

describe('payment confirmation', () => {
  useTestDatabase();

  const createOrder = async () => {
    const { auth } = await createUser();
    const product = await createProduct();
    const { body } = await placeOrder(auth, [
      { product: product._id, quantity: 1 },
    ]);
    return { auth, orderId: body.order._id };
  };

  test('an order is not paid until its payment was started and confirmed', async () => {
    const { auth, orderId } = await createOrder();
    await api
      .post(url('/payment/confirm'))
      .set('Authorization', auth)
      .send({ orderId })
      .expect(402);
    assert.equal((await Order.findById(orderId)).paidAt, undefined);

    const { body } = await pay(auth, orderId);
    assert.equal(body.order.paymentInfo.status, 'succeeded');
    assert.equal(body.order.orderStatus, 'Processing');
    assert.ok(body.order.paidAt);
  });

  test('confirming twice is harmless', async () => {
    const { auth, orderId } = await createOrder();
    const first = await pay(auth, orderId);
    const second = await api
      .post(url('/payment/confirm'))
      .set('Authorization', auth)
      .send({ orderId })
      .expect(200);
    assert.equal(second.body.order.paidAt, first.body.order.paidAt);
  });

  test('sales only count paid orders', async () => {
    const admin = await createUser({ role: 'admin' });
    await createOrder();
    const paid = await createOrder();
    await pay(paid.auth, paid.orderId);
    const { body } = await api
      .get(url('/admin/stats'))
      .set('Authorization', admin.auth);
    assert.equal(body.stats.orders, 2);
    assert.equal(body.stats.totalSales, 130);
  });
});

describe('Stripe provider', () => {
  const order = {
    _id: 'order-1',
    totalPrice: 314.97,
    paymentInfo: { id: 'pi_1' },
  };
  const paidIntent = {
    id: 'pi_1',
    status: 'succeeded',
    currency: 'inr',
    amount_received: 31497,
    metadata: { orderId: 'order-1' },
  };
  const providerFor = (intent, calls = {}) =>
    createStripeProvider(
      {
        paymentIntents: {
          retrieve: async () => intent,
          create: async (...args) => {
            calls.create = args;
            return { id: 'pi_new', client_secret: 'secret' };
          },
          cancel: async id => {
            calls.cancel = id;
          },
        },
      },
      'pk_placeholder'
    );

  test('asks Stripe for the order total in paise', async () => {
    const calls = {};
    const { id, checkout } = await providerFor(null, calls).start({
      ...order,
      paymentInfo: {},
    });
    assert.equal(calls.create[0].amount, 31497);
    assert.equal(calls.create[0].metadata.orderId, 'order-1');
    assert.equal(id, 'pi_new');
    assert.equal(checkout.clientSecret, 'secret');
  });

  test('accepts only a finished payment of the right amount for this order', async () => {
    assert.equal(await providerFor(paidIntent).isPaid(order), true);
    for (const difference of [
      { status: 'requires_payment_method' },
      { amount_received: 100 },
      { currency: 'usd' },
      { metadata: { orderId: 'order-2' } },
    ]) {
      const provider = providerFor({ ...paidIntent, ...difference });
      assert.equal(await provider.isPaid(order), false);
    }
  });

  test('cancels an open payment but never a finished one', async () => {
    const calls = {};
    assert.equal(await providerFor(paidIntent, calls).cancel(order), false);
    assert.equal(calls.cancel, undefined);

    const open = { ...paidIntent, status: 'requires_payment_method' };
    assert.equal(await providerFor(open, calls).cancel(order), true);
    assert.equal(calls.cancel, 'pi_1');
  });
});

describe('configuration', () => {
  const base = {
    DB_URL: 'mongodb://127.0.0.1:27017/shopzzy_test',
    JWT_SECRET: 'x'.repeat(32),
    FRONTEND_URL: 'http://localhost:4172',
    SMTP_EMAIL: 'shop@shopzzy.test',
    SMTP_PASSWORD: 'x',
    CLOUDINARY_CLOUD_NAME: 'x',
    CLOUDINARY_API_KEY: 'x',
    CLOUDINARY_API_SECRET: 'x',
  };

  test('production refuses to start without Stripe keys', () => {
    assert.throws(() => loadConfig(base), /Stripe is missing/);
    assert.equal(
      loadConfig({ ...base, STRIPE_API_KEY: 'pk', STRIPE_SECRET_KEY: 'sk' })
        .payments.mode,
      'stripe'
    );
  });

  test('a half configured service is an error everywhere', () => {
    assert.throws(
      () =>
        loadConfig({
          ...base,
          NODE_ENV: 'development',
          STRIPE_API_KEY: 'pk',
        }),
      /STRIPE_SECRET_KEY/
    );
  });
});
