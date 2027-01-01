import { mediaUrl } from '../store/api.js';

export const UserAvatar = ({ user, size = 32 }) => {
  const style = { width: size, height: size, fontSize: size * 0.45 };
  return user.avatar ? (
    <img
      className="avatar"
      style={style}
      src={mediaUrl(user.avatar.url)}
      alt=""
    />
  ) : (
    <span className="avatar" style={style} aria-hidden>
      {user.name.charAt(0).toUpperCase()}
    </span>
  );
};
