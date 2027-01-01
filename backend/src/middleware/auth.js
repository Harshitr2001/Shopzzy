import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { verifySessionToken } from '../utils/tokens.js';

export const requireAuth = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const session = scheme === 'Bearer' && token && verifySessionToken(token);
  const user = session && (await User.findById(session.id));

  if (!user || user.tokenVersion !== session.version) {
    throw new ApiError(401, 'Please log in to continue');
  }

  req.user = user;
  next();
};

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'You are not allowed to do this');
    }
    next();
  };
