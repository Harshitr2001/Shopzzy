import { User } from '../models/User.js';
import {
  createSession,
  startEmailVerification,
  startPasswordReset,
} from '../services/accounts.js';
import { removeImages, saveAvatar } from '../services/storage.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeUser } from '../utils/serializers.js';
import { hashToken } from '../utils/tokens.js';

const assertEmailIsFree = async email => {
  if (await User.exists({ email })) {
    throw new ApiError(409, 'An account with this email already exists');
  }
};

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  await assertEmailIsFree(email);

  const [file] = req.files ?? [];
  const avatar = file && (await saveAvatar(file));
  const user = new User({ name, email, password, avatar });
  try {
    await user.save();
  } catch (error) {
    await removeImages([avatar]);
    throw error;
  }
  await startEmailVerification(user, email);

  res.status(201).json({
    success: true,
    message: 'Account created. Open the link in your email to verify it.',
  });
};

export const verifyEmail = async (req, res) => {
  const user = await User.findOne({
    verifyEmailToken: hashToken(req.body.token),
    verifyEmailExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This verification link is invalid or has expired');
  }

  if (user.pendingEmail) {
    user.email = user.pendingEmail;
    user.pendingEmail = undefined;
  }
  user.verified = true;
  user.verifyEmailToken = undefined;
  user.verifyEmailExpire = undefined;
  await user.save();

  res.json({ success: true, message: 'Email verified successfully' });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  if (!user.verified) {
    await startEmailVerification(user, user.email);
    throw new ApiError(
      403,
      'Your email is not verified yet. We have sent you a new link.'
    );
  }

  res.json({ success: true, ...createSession(user) });
};

export const forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (user) await startPasswordReset(user);

  // The same answer either way, so this form does not reveal who has an account.
  res.json({
    success: true,
    message: 'If that email has an account, a reset link is on its way.',
  });
};

export const resetPassword = async (req, res) => {
  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpire: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, 'This reset link is invalid or has expired');
  }

  user.password = req.body.password;
  user.tokenVersion += 1;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  res.json({ success: true, message: 'Password changed. Please log in.' });
};

export const getProfile = (req, res) => {
  res.json({ success: true, user: serializeUser(req.user) });
};

export const updateProfile = async (req, res) => {
  const { user } = req;
  const { name, email } = req.body;
  const isNewEmail = email !== user.email;
  if (isNewEmail) await assertEmailIsFree(email);

  const oldAvatar = user.avatar?.toObject?.() ?? user.avatar;
  const [file] = req.files ?? [];
  if (file) user.avatar = await saveAvatar(file);
  user.name = name;
  await user.save();
  if (file) await removeImages([oldAvatar]);

  if (isNewEmail) {
    user.pendingEmail = email;
    await startEmailVerification(user, email);
  }

  res.json({
    success: true,
    message: isNewEmail
      ? `Profile updated. Open the link sent to ${email} to start using that address.`
      : 'Profile updated',
    user: serializeUser(user),
  });
};

export const changePassword = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(req.body.oldPassword))) {
    throw new ApiError(400, 'Old password is incorrect');
  }

  user.password = req.body.password;
  user.tokenVersion += 1;
  await user.save();

  res.json({
    success: true,
    message: 'Password changed',
    ...createSession(user),
  });
};
