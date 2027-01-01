import mongoose from 'mongoose';
import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

const MONGO_DUPLICATE_KEY = 11000;

const toApiError = error => {
  if (error instanceof ApiError) return error;
  if (error instanceof multer.MulterError) {
    return error.code === 'LIMIT_FILE_SIZE'
      ? new ApiError(413, 'The file is too large')
      : new ApiError(400, 'The upload is not valid');
  }
  if (error.code === MONGO_DUPLICATE_KEY) {
    return new ApiError(409, 'That record already exists');
  }
  if (error instanceof mongoose.Error.CastError) {
    return new ApiError(404, 'Not found');
  }
  if (error instanceof mongoose.Error.ValidationError) {
    return new ApiError(400, Object.values(error.errors)[0].message);
  }
  // Errors raised by Express itself, such as malformed JSON.
  if (error.expose && error.status < 500) {
    return new ApiError(error.status, 'The request is not valid');
  }
  return null;
};

export const handleNotFound = (req, res, next) =>
  next(new ApiError(404, 'Not found'));

// Express recognises an error handler by its four parameters.
export const handleError = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const known = toApiError(error);
  if (!known) console.error(error);

  res.status(known?.status ?? 500).json({
    success: false,
    message: known?.message ?? 'Something went wrong. Please try again.',
  });
};
