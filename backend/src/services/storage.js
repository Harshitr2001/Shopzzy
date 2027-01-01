import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';

const { directory } = config.storage;

const localStorage = {
  async save(file) {
    const name = `${crypto.randomUUID()}.${file.extension}`;
    await fs.mkdir(directory, { recursive: true });
    await fs.writeFile(path.join(directory, name), file.buffer);
    return { public_id: name, url: `/uploads/${name}` };
  },
  remove: image =>
    fs.rm(path.join(directory, path.basename(image.public_id)), {
      force: true,
    }),
};

const cloudStorage = {
  async save(file, folder) {
    const content = `data:image/${file.extension};base64,${file.buffer.toString('base64')}`;
    try {
      const result = await cloudinary.uploader.upload(content, { folder });
      return { public_id: result.public_id, url: result.secure_url };
    } catch (error) {
      console.error('Cloudinary upload failed', error);
      throw new ApiError(
        502,
        'The image could not be stored. Please try again.'
      );
    }
  },
  remove: image => cloudinary.uploader.destroy(image.public_id),
};

if (config.storage.mode === 'cloudinary') {
  cloudinary.config({
    cloud_name: config.storage.cloudName,
    api_key: config.storage.apiKey,
    api_secret: config.storage.apiSecret,
  });
}

const storage =
  config.storage.mode === 'cloudinary' ? cloudStorage : localStorage;

export const saveAvatar = file => storage.save(file, 'avatars');

/** A file left behind is harmless, so a failed delete is logged and does not fail the request. */
export const removeImages = async images => {
  const stored = images.filter(image => image?.public_id);
  const results = await Promise.allSettled(stored.map(storage.remove));
  for (const result of results) {
    if (result.status === 'rejected') {
      console.error('A stored image could not be deleted', result.reason);
    }
  }
};

/** Stores every file or none of them. */
export const saveProductImages = async files => {
  const results = await Promise.allSettled(
    files.map(file => storage.save(file, 'products'))
  );
  const failed = results.find(result => result.status === 'rejected');
  const saved = results.flatMap(result => result.value ?? []);
  if (failed) {
    await removeImages(saved);
    throw failed.reason;
  }
  return saved;
};
