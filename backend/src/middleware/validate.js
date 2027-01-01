import { ApiError } from '../utils/ApiError.js';

export const parse = (schema, value) => {
  const result = schema.safeParse(value ?? {});
  if (!result.success) {
    throw new ApiError(400, result.error.issues[0].message);
  }
  return result.data;
};

/** Replaces req.body with the parsed value, so controllers only see known fields. */
export const validateBody = schema => (req, res, next) => {
  req.body = parse(schema, req.body);
  next();
};
