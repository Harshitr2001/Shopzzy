import {
  api,
  createProduct,
  createUser,
  pay,
  placeOrder,
  shippingInfo,
  url,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Order } from '../src/models/Order.js';
import { Product } from '../src/models/Product.js';
import { cancelExpiredOrders } from '../src/services/orders.js';

const stockOf = async product => (await Product.findById(product._id)).stock;

describe('orders', () => {
  useTestDatabase();

  test('prices and totals come from the database, not from the request', async () => {
    const { auth } = await createUser();
    const product = await createProduct({ price: 99.99 });

    const { body } = await api
      .post(url('/order/new'))
      .set('Authorization', auth)
      .send({
        items: [{ product: product._id, quantity: 3, price: 1 }],
        shippingInfo,
        totalPrice: 1,
        paymentInfo: { id: 'fake', status: 'succeeded' },
        orderStatus: 'Delivered',
      })
      .expect(201);

    assert.equal(body.order.orderItems[0].price, 99.99);
    assert.equal(body.order.itemsPrice, 299.97);
    assert.equal(body.order.taxPrice, 15);
    assert.equal(body.order.shippingPrice, 0);
    assert.equal(body.order.totalPrice, 314.97);
    assert.equal(body.order.paymentInfo.status, 'pending');
    assert.equal(body.order.orderStatus, 'Awaiting payment');
  });

  test('small orders pay for shipping', async () => {
    const { auth } = await createUser();
    const product = await createProduct({ price: 200 });
    const { body } = await placeOrder(auth, [
      { product: product._id, quantity: 1 },
    ]);
    assert.equal(body.order.shippingPrice, 25);
    assert.equal(body.order.totalPrice, 235);
  });

  test('two people buying the last item at once: only one gets it', async () => {
    const product = await createProduct({ stock: 1 });
    const buyers = await Promise.all(
      Array.from({ length: 6 }, () => createUser())
    );

    const responses = await Promise.all(
      buyers.map(({ auth }) =>
        placeOrder(auth, [{ product: product._id, quantity: 1 }])
      )
    );

    const statuses = responses.map(response => response.status).sort();
    assert.deepEqual(statuses, [201, 409, 409, 409, 409, 409]);
    assert.equal(await stockOf(product), 0);
    assert.equal(await Order.countDocuments(), 1);
  });

  test('a cart that cannot be filled completely reserves nothing', async () => {
    const { auth } = await createUser();
    const plenty = await createProduct({ stock: 5 });
    const scarce = await createProduct({ stock: 1 });
    await placeOrder(auth, [
      { product: plenty._id, quantity: 2 },
      { product: scarce._id, quantity: 2 },
    ]).expect(409);
    assert.equal(await stockOf(plenty), 5);
    assert.equal(await stockOf(scarce), 1);
  });

  test('negative, fractional and repeated lines are refused', async () => {
    const { auth } = await createUser();
    const product = (await createProduct())._id;
    await placeOrder(auth, [{ product, quantity: -1 }]).expect(400);
    await placeOrder(auth, [{ product, quantity: 0.5 }]).expect(400);
    await placeOrder(auth, [
      { product, quantity: 1 },
      { product, quantity: 1 },
    ]).expect(400);
    await placeOrder(auth, []).expect(400);
  });

  test('an unpaid order gives its stock back once, and cannot be paid later', async () => {
    const { auth } = await createUser();
    const product = await createProduct({ stock: 3 });
    const { body } = await placeOrder(auth, [
      { product: product._id, quantity: 2 },
    ]);
    assert.equal(await stockOf(product), 1);

    await cancelExpiredOrders();
    assert.equal(await stockOf(product), 1, 'a fresh order keeps its stock');

    await Order.updateOne(
      { _id: body.order._id },
      { createdAt: new Date(Date.now() - 31 * 60 * 1000) }
    );
    await Promise.all([cancelExpiredOrders(), cancelExpiredOrders()]);
    assert.equal(await stockOf(product), 3);

    await api
      .post(url('/payment/process'))
      .set('Authorization', auth)
      .send({ orderId: body.order._id })
      .expect(409);
  });

  test('checking out again replaces the unfinished order', async () => {
    const { auth } = await createUser();
    const product = await createProduct({ stock: 1 });
    const items = [{ product: product._id, quantity: 1 }];
    const quote = session =>
      api
        .post(url('/order/quote'))
        .set('Authorization', session)
        .send({ items });

    await placeOrder(auth, items).expect(201);
    await quote(auth).expect(200);
    await quote((await createUser()).auth).expect(409);
    await placeOrder(auth, items).expect(201);
    assert.equal(await stockOf(product), 0);
    assert.equal(
      await Order.countDocuments({ orderStatus: 'Awaiting payment' }),
      1
    );
  });

  test('customers see and pay only their own orders', async () => {
    const owner = await createUser();
    const other = await createUser();
    const admin = await createUser({ role: 'admin' });
    const product = await createProduct();
    const { body } = await placeOrder(owner.auth, [
      { product: product._id, quantity: 1 },
    ]);
    const path = url(`/order/${body.order._id}`);

    await api.get(path).expect(401);
    await api.get(path).set('Authorization', other.auth).expect(404);
    await api.get(path).set('Authorization', owner.auth).expect(200);
    await api.get(path).set('Authorization', admin.auth).expect(200);
    await api
      .post(url('/payment/process'))
      .set('Authorization', other.auth)
      .send({ orderId: body.order._id })
      .expect(404);

    const mine = await api
      .get(url('/orders/me'))
      .set('Authorization', other.auth);
    assert.deepEqual(mine.body.orders, []);
  });

  test('status only moves forward, and only after payment', async () => {
    const { auth } = await createUser();
    const admin = await createUser({ role: 'admin' });
    const product = await createProduct({ stock: 5 });
    const { body } = await placeOrder(auth, [
      { product: product._id, quantity: 2 },
    ]);
    const setStatus = status =>
      api
        .put(url(`/admin/order/${body.order._id}`))
        .set('Authorization', admin.auth)
        .send({ status });

    await setStatus('Shipped').expect(409);
    await pay(auth, body.order._id);
    await setStatus('Shipped').expect(200);
    await setStatus('Processing').expect(409);
    await setStatus('Delivered').expect(200);
    await setStatus('Delivered').expect(409);

    const order = await Order.findById(body.order._id);
    assert.ok(order.deliveredAt);
    assert.equal(await stockOf(product), 3, 'stock is taken once');
  });
});
