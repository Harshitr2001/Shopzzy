import {
  api,
  createUser,
  PASSWORD,
  PNG,
  url,
  useTestDatabase,
} from './helpers.js';
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { User } from '../src/models/User.js';
import { createLinkToken } from '../src/utils/tokens.js';

const login = (email, password = PASSWORD) =>
  api.post(url('/login')).send({ email, password });

describe('accounts', () => {
  useTestDatabase();

  test('registration cannot set a role and needs a verified email', async () => {
    const email = 'new@shopzzy.test';
    const { body } = await api
      .post(url('/register'))
      .field({ name: 'New', email, password: PASSWORD, role: 'admin' })
      .field('verified', 'true')
      .attach('avatar', PNG, 'me.png')
      .expect(201);
    assert.equal(body.token, undefined);

    const user = await User.findOne({ email });
    assert.equal(user.role, 'user');
    assert.equal(user.verified, false);
    await login(email).expect(403);

    const { token, hash } = createLinkToken();
    user.verifyEmailToken = hash;
    user.verifyEmailExpire = new Date(Date.now() + 1000);
    await user.save();
    await api.post(url('/verifyUser')).send({ token }).expect(200);
    await api.post(url('/verifyUser')).send({ token }).expect(400);

    const response = await login(email).expect(200);
    assert.doesNotMatch(JSON.stringify(response.body), /\$2[aby]\$|Token"/);
  });

  test('uploads that are not images are refused', async () => {
    await api
      .post(url('/register'))
      .field({ name: 'New', email: 'new@shopzzy.test', password: PASSWORD })
      .attach('avatar', Buffer.from('<svg onload="x">'), {
        filename: 'me.png',
        contentType: 'image/png',
      })
      .expect(400);
  });

  test('login does not accept query objects', async () => {
    await createUser();
    await login({ $gt: '' }, { $gt: '' }).expect(400);
  });

  test('changing the password ends other sessions', async () => {
    const { auth } = await createUser();
    const { body } = await api
      .put(url('/password/update'))
      .set('Authorization', auth)
      .send({ oldPassword: PASSWORD, password: 'another-horse' })
      .expect(200);
    await api.get(url('/me')).set('Authorization', auth).expect(401);
    await api
      .get(url('/me'))
      .set('Authorization', `Bearer ${body.token}`)
      .expect(200);
  });

  test('a reset link expires and works once', async () => {
    const { user } = await createUser();
    const { token, hash } = createLinkToken();
    const reset = () =>
      api
        .put(url(`/password/reset/${token}`))
        .send({ password: 'another-horse' });

    user.resetPasswordToken = hash;
    user.resetPasswordExpire = new Date(Date.now() - 1000);
    await user.save();
    await reset().expect(400);

    user.resetPasswordExpire = new Date(Date.now() + 1000);
    await user.save();
    await reset().expect(200);
    await reset().expect(400);
    await login(user.email, 'another-horse').expect(200);
  });

  test('a new email address is used only after it is verified', async () => {
    const { user, auth } = await createUser();
    const { body } = await api
      .put(url('/me/update'))
      .set('Authorization', auth)
      .send({ name: 'Renamed', email: 'moved@shopzzy.test' })
      .expect(200);
    assert.equal(body.user.name, 'Renamed');
    assert.equal(body.user.email, user.email);
  });

  test('every admin route refuses guests and customers', async () => {
    const { user, auth } = await createUser();
    const id = user._id;
    const routes = [
      ['get', '/admin/stats'],
      ['get', '/admin/products'],
      ['post', '/admin/product/new'],
      ['put', `/admin/product/${id}`],
      ['delete', `/admin/product/${id}`],
      ['delete', `/admin/product/${id}/review/${id}`],
      ['get', '/admin/orders'],
      ['put', `/admin/order/${id}`],
      ['delete', `/admin/order/${id}`],
      ['get', '/admin/users'],
      ['get', `/admin/user/${id}`],
      ['put', `/admin/user/${id}`],
      ['delete', `/admin/user/${id}`],
    ];
    for (const [method, path] of routes) {
      await api[method](url(path)).expect(401);
      await api[method](url(path)).set('Authorization', auth).expect(403);
    }
  });

  test('admins cannot lock themselves out', async () => {
    const { user, auth } = await createUser({ role: 'admin' });
    await api
      .delete(url(`/admin/user/${user._id}`))
      .set('Authorization', auth)
      .expect(400);
    await api
      .put(url(`/admin/user/${user._id}`))
      .set('Authorization', auth)
      .send({ name: user.name, email: user.email, role: 'user' })
      .expect(400);
  });
});
