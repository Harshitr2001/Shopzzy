import {
  api,
  createProduct,
  createUser,
  PNG,
  url,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Product } from '../src/models/Product.js';

const namesFor = async query => {
  const { body } = await api.get(url('/products')).query(query).expect(200);
  return body.products.map(product => product.name).sort();
};

describe('products', () => {
  useTestDatabase();

  test('search treats the keyword as plain text', async () => {
    await createProduct({ name: 'C++ handbook' });
    await createProduct({ name: 'Desk lamp' });
    assert.deepEqual(await namesFor({ keyword: 'c++' }), ['C++ handbook']);
    assert.deepEqual(await namesFor({ keyword: '.*' }), []);
  });

  test('query operators never reach the database', async () => {
    await createProduct();
    for (const query of [
      'keyword[$ne]=x',
      'price[$where]=sleep(1000)',
      'stock[$gt]=0',
      '$where=1',
    ]) {
      const { body } = await api.get(url(`/products?${query}`)).expect(200);
      assert.equal(body.total, 1, `${query} is ignored`);
    }
    await api.get(url('/products?keyword=a&keyword=b')).expect(400);
    await api.get(url('/products?category[$ne]=Home&category=x')).expect(400);
    await api.get(url('/products?minPrice=abc')).expect(400);
  });

  test('filters combine and the total matches the filter', async () => {
    await createProduct({ name: 'Cheap', price: 50, ratings: 5 });
    await createProduct({ name: 'Dear', price: 500, ratings: 5 });
    await createProduct({ name: 'Poor', price: 60, ratings: 1 });
    await createProduct({ name: 'Book', price: 55, category: 'Books' });
    assert.deepEqual(
      await namesFor({ category: 'Home', maxPrice: 100, rating: 4 }),
      ['Cheap']
    );
    const { body } = await api.get(url('/products?minPrice=100'));
    assert.equal(body.total, 1);
  });

  test('admin can create, edit and delete a product', async () => {
    const { auth } = await createUser({ role: 'admin' });
    const fields = {
      name: 'Kettle',
      price: '1299.50',
      description: 'Boils water',
      category: 'Home',
      seller: 'Kitchen Lane',
    };
    const created = await api
      .post(url('/admin/product/new'))
      .set('Authorization', auth)
      .field({ ...fields, stock: '4', ratings: '5' })
      .attach('images', PNG, 'a.png')
      .attach('images', PNG, 'b.png')
      .expect(201);
    const { product } = created.body;
    assert.equal(product.images.length, 2);
    assert.equal(product.ratings, 0);
    await api.get(product.images[0].url).expect(200);

    await Product.updateOne({ _id: product._id }, { stock: 1 });
    const updated = await api
      .put(url(`/admin/product/${product._id}`))
      .set('Authorization', auth)
      .send({ ...fields, price: 999 })
      .expect(200);
    assert.equal(updated.body.product.price, 999);
    assert.equal(updated.body.product.stock, 1, 'stock is left alone');
    assert.equal(updated.body.product.images.length, 2);

    await api
      .delete(url(`/admin/product/${product._id}`))
      .set('Authorization', auth)
      .expect(200);
    await api.get(product.images[0].url).expect(404);
  });

  test('one review per customer, with the average kept up to date', async () => {
    const product = await createProduct();
    const first = await createUser();
    const second = await createUser();
    const admin = await createUser({ role: 'admin' });
    const review = (auth, rating) =>
      api
        .put(url('/review'))
        .set('Authorization', auth)
        .send({ productId: product._id, rating, comment: 'Fine' });

    await review(first.auth, 6).expect(400);
    await Promise.all([
      review(first.auth, 2).expect(200),
      review(second.auth, 5).expect(200),
    ]);
    await review(first.auth, 4).expect(200);

    let saved = await Product.findById(product._id);
    assert.equal(saved.numOfReviews, 2);
    assert.equal(saved.ratings, 4.5);

    for (const { _id } of saved.reviews) {
      await api
        .delete(url(`/admin/product/${product._id}/review/${_id}`))
        .set('Authorization', admin.auth)
        .expect(200);
    }
    saved = await Product.findById(product._id);
    assert.equal(saved.numOfReviews, 0);
    assert.equal(saved.ratings, 0);
  });
});
