export const serializeUser = user => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar?.url ? { url: user.avatar.url } : null,
  verified: user.verified,
  createdAt: user.createdAt,
});
