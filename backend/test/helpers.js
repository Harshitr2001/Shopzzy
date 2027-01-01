// Imported first by every test file, so these values are in place before config.js is read.
process.env.NODE_ENV = 'test';
process.env.DB_URL = 'mongodb://127.0.0.1:27017/shopzzy_test';
process.env.JWT_SECRET = 'a-secret-that-is-only-used-in-automated-tests';
process.env.FRONTEND_URL = 'http://localhost:4172';

const fs = await import('node:fs/promises');
const { after, before, beforeEach } = await import('node:test');
const { default: mongoose } = await import('mongoose');
const { default: supertest } = await import('supertest');
const { createApp } = await import('../src/app.js');
const { config } = await import('../src/config.js');
const { connectDatabase, disconnectDatabase } =
  await import('../src/database.js');
const { Product } = await import('../src/models/Product.js');
const { User } = await import('../src/models/User.js');
const { signSessionToken } = await import('../src/utils/tokens.js');

export const PASSWORD = 'correct-horse';
export const api = supertest(createApp());
export const url = path => `/api/v1${path}`;

export const shippingInfo = {
  address: '12 Lake Road',
  city: 'Pune',
  phoneNo: '9000000000',
  postalCode: '411001',
  country: 'India',
};

// Enough of a PNG for the file type check.
export const PNG = Buffer.from('\x89PNG\r\n\x1a\nimage-data', 'latin1');

export const useTestDatabase = () => {
  before(async () => {
    await connectDatabase();
    await Promise.all(
      Object.values(mongoose.models).map(model => model.init())
    );
  });
  beforeEach(() =>
    Promise.all(Object.values(mongoose.models).map(model => model.deleteMany()))
  );
  after(async () => {
    await mongoose.connection.dropDatabase();
    await disconnectDatabase();
    await fs.rm(config.storage.directory, { recursive: true, force: true });
  });
};

let counter = 0;

export const createUser = async (fields = {}) => {
  counter += 1;
  const user = await User.create({
    name: `User ${counter}`,
    email: `user${counter}@shopzzy.test`,
    password: PASSWORD,
    verified: true,
    ...fields,
  });
  return { user, auth: `Bearer ${signSessionToken(user)}` };
};

export const createProduct = (fields = {}) =>
  Product.create({
    name: 'Desk lamp',
    price: 100,
    description: 'A lamp for your desk',
    category: 'Home',
    seller: 'Lumen & Co',
    stock: 10,
    images: [{ public_id: 'lamp.png', url: '/uploads/lamp.png' }],
    user: '0123456789abcdef01234567',
    ...fields,
  });

export const placeOrder = (auth, items) =>
  api
    .post(url('/order/new'))
    .set('Authorization', auth)
    .send({ items, shippingInfo });

/** Starts and confirms a payment, as the checkout page does. */
export const pay = async (auth, orderId) => {
  await api
    .post(url('/payment/process'))
    .set('Authorization', auth)
    .send({ orderId })
    .expect(200);
  return api
    .post(url('/payment/confirm'))
    .set('Authorization', auth)
    .send({ orderId });
};
