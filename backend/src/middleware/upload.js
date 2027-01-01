import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const MAX_SIZE = 5 * 1024 * 1024;
export const MAX_PRODUCT_IMAGES = 5;

// Files are identified by their first bytes. The name and MIME type come from the client and
// cannot be trusted.
const imageTypes = [
  { extension: 'jpg', matches: head => head.startsWith('\xff\xd8\xff') },
  { extension: 'png', matches: head => head.startsWith('\x89PNG') },
  { extension: 'gif', matches: head => head.startsWith('GIF8') },
  {
    extension: 'webp',
    matches: head => head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP',
  },
];

const detectExtension = buffer => {
  const head = buffer.subarray(0, 12).toString('latin1');
  return imageTypes.find(type => type.matches(head))?.extension;
};

const acceptImages = (field, maxCount) => {
  const receive = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_SIZE },
  }).array(field, maxCount);

  const inspect = (req, res, next) => {
    for (const file of req.files ?? []) {
      file.extension = detectExtension(file.buffer);
      if (!file.extension) {
        throw new ApiError(400, 'Please choose a JPG, PNG, WebP or GIF image');
      }
    }
    next();
  };

  return [receive, inspect];
};

export const acceptAvatar = acceptImages('avatar', 1);
export const acceptProductImages = acceptImages('images', MAX_PRODUCT_IMAGES);
