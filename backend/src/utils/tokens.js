import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const signSessionToken = user =>
  jwt.sign(
    { id: user._id.toString(), version: user.tokenVersion },
    config.jwtSecret,
    { algorithm: 'HS256', expiresIn: '7d' }
  );

export const verifySessionToken = token => {
  try {
    return jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return null;
  }
};

export const hashToken = token =>
  crypto.createHash('sha256').update(token).digest('hex');

/** Returns the token to email and the hash to store, so a database leak reveals no usable link. */
export const createLinkToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
};
