import { Router } from 'express';
import * as account from '../controllers/account.js';
import { requireAuth } from '../middleware/auth.js';
import { sensitiveLimit } from '../middleware/rateLimit.js';
import { acceptAvatar } from '../middleware/upload.js';
import { validateBody } from '../middleware/validate.js';
import {
  changePasswordSchema,
  emailSchema,
  linkTokenSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  resetPasswordSchema,
} from '../utils/schemas.js';

export const accountRoutes = Router()
  .post(
    '/register',
    sensitiveLimit,
    acceptAvatar,
    validateBody(registerSchema),
    account.register
  )
  .post('/verifyUser', validateBody(linkTokenSchema), account.verifyEmail)
  .post('/login', sensitiveLimit, validateBody(loginSchema), account.login)
  .post(
    '/password/forgot',
    sensitiveLimit,
    validateBody(emailSchema),
    account.forgotPassword
  )
  .put(
    '/password/reset/:token',
    sensitiveLimit,
    validateBody(resetPasswordSchema),
    account.resetPassword
  )
  .put(
    '/password/update',
    requireAuth,
    sensitiveLimit,
    validateBody(changePasswordSchema),
    account.changePassword
  )
  .get('/me', requireAuth, account.getProfile)
  .put(
    '/me/update',
    requireAuth,
    acceptAvatar,
    validateBody(profileSchema),
    account.updateProfile
  );
