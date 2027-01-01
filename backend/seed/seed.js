import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../src/config.js';
import { connectDatabase, disconnectDatabase } from '../src/database.js';
import { Order } from '../src/models/Order.js';
import { Product } from '../src/models/Product.js';
import { User } from '../src/models/User.js';
import { calculateTotals } from '../src/services/pricing.js';
import { saveProductImages } from '../src/services/storage.js';
import { ORDER_STATUS, PAYMENT_STATUS } from '../src/utils/constants.js';
import { DEMO_PASSWORD, orders, products, reviews, users } from './data.js';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];
const DAY = 24 * 60 * 60 * 1000;
const assetsDirectory = path.join(import.meta.dirname, 'assets');

const shippingInfo = {
  address: '12 Lake Road',
  city: 'Pune',
  phoneNo: '9000000000',
  postalCode: '411001',
  country: 'India',
};

const daysAgo = days => new Date(Date.now() - days * DAY);

const assertLocal = () => {
  const { hostname, pathname } = new URL(config.databaseUrl);
  const isLocalDatabase =
    LOCAL_HOSTS.includes(hostname) && pathname === '/shopzzy';

  if (
    config.env !== 'development' ||
    config.storage.mode !== 'local' ||
    !isLocalDatabase
  ) {
    throw new Error(
      'The seed replaces all data. It only runs with NODE_ENV=development, local uploads and a local "shopzzy" database.'
    );
  }
};

const clearData = async () => {
  await Promise.all([User, Product, Order].map(model => model.deleteMany()));
  await fs.rm(config.storage.directory, { recursive: true, force: true });
};

const createUsers = async () => {
  const entries = await Promise.all(
    Object.entries(users).map(async ([key, user]) => [
      key,
      await User.create({ ...user, password: DEMO_PASSWORD, verified: true }),
    ])
  );
  return Object.fromEntries(entries);
};

const readImages = async (image, assetNames) => {
  const names = [`${image}.webp`, `${image}-detail.webp`].filter(name =>
    assetNames.includes(name)
  );
  return Promise.all(
    names.map(async name => ({
      buffer: await fs.readFile(path.join(assetsDirectory, name)),
      extension: 'webp',
    }))
  );
};

const createProducts = async people => {
  const assetNames = await fs.readdir(assetsDirectory);
  const entries = await Promise.all(
    products.map(async ({ image, ...fields }, index) => {
      const productReviews = reviews
        .filter(([name]) => name === image)
        .map(([, reviewer, rating, comment]) => ({
          user: people[reviewer]._id,
          name: people[reviewer].name,
          rating,
          comment,
        }));
      const ratingSum = productReviews.reduce((sum, r) => sum + r.rating, 0);

      const product = await Product.create({
        ...fields,
        images: await saveProductImages(await readImages(image, assetNames)),
        reviews: productReviews,
        numOfReviews: productReviews.length,
        ratings: ratingSum / (productReviews.length || 1),
        user: people.admin._id,
        createdAt: daysAgo(60 + products.length - index),
      });
      return [image, product];
    })
  );
  return Object.fromEntries(entries);
};

const createOrders = async (people, catalogue) => {
  for (const [customer, age, orderStatus, lines] of orders) {
    const orderItems = lines.map(([image, quantity]) => {
      const product = catalogue[image];
      return {
        product: product._id,
        name: product.name,
        image: product.images[0].url,
        price: product.price,
        quantity,
      };
    });
    const isDelivered = orderStatus === ORDER_STATUS.delivered;

    const order = new Order({
      user: people[customer]._id,
      shippingInfo,
      orderItems,
      ...calculateTotals(orderItems),
      orderStatus,
      createdAt: daysAgo(age),
      paidAt: daysAgo(age),
      deliveredAt: isDelivered ? daysAgo(age - 3) : undefined,
    });
    order.paymentInfo = {
      id: `test_${order._id}`,
      status: PAYMENT_STATUS.succeeded,
    };
    await order.save();
  }
};

assertLocal();
await connectDatabase();
try {
  await clearData();
  const people = await createUsers();
  const catalogue = await createProducts(people);
  await createOrders(people, catalogue);

  console.log(
    `Added ${products.length} products, ${orders.length} orders and these logins (password: ${DEMO_PASSWORD}):`
  );
  for (const { email, role = 'user' } of Object.values(users)) {
    console.log(`  ${email} (${role})`);
  }
} finally {
  await disconnectDatabase();
}
