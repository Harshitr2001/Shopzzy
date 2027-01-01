import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { ROLES } from '../utils/constants.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, select: false },
  avatar: { public_id: String, url: String },
  role: { type: String, enum: Object.values(ROLES), default: ROLES.user },
  verified: { type: Boolean, default: false },
  // A new address takes over only after its owner has opened the emailed link.
  pendingEmail: { type: String, lowercase: true },
  verifyEmailToken: { type: String, select: false },
  verifyEmailExpire: { type: Date, select: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpire: { type: Date, select: false },
  // Raised on every password change, which ends all existing sessions.
  tokenVersion: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

userSchema.pre('save', async function hashPassword() {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10);
  }
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export const User = mongoose.model('User', userSchema);
