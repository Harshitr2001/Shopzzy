import { rateLimit } from 'express-rate-limit';
import { config } from '../config.js';

/** Slows down password guessing and email flooding. */
export const sensitiveLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.isProduction ? 20 : 500,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many attempts. Please try again in 15 minutes.',
  },
});
