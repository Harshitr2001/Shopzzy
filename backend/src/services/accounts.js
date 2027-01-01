import { serializeUser } from '../utils/serializers.js';
import { createLinkToken, signSessionToken } from '../utils/tokens.js';
import { sendPasswordResetEmail, sendVerificationEmail } from './mail.js';

const VERIFICATION_LIFETIME = 24 * 60 * 60 * 1000;
const RESET_LIFETIME = 30 * 60 * 1000;

export const createSession = user => ({
  token: signSessionToken(user),
  user: serializeUser(user),
});

export const startEmailVerification = async (user, email) => {
  const { token, hash } = createLinkToken();
  user.verifyEmailToken = hash;
  user.verifyEmailExpire = new Date(Date.now() + VERIFICATION_LIFETIME);
  await user.save();
  await sendVerificationEmail(email, token);
};

export const startPasswordReset = async user => {
  const { token, hash } = createLinkToken();
  user.resetPasswordToken = hash;
  user.resetPasswordExpire = new Date(Date.now() + RESET_LIFETIME);
  await user.save();
  await sendPasswordResetEmail(user.email, token);
};
