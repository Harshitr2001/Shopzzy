import { z } from 'zod';
import { CATEGORIES, ORDER_STATUS, ROLES } from './constants.js';

const text = (label, max) =>
  z
    .string(`${label} is required`)
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const number = (label, { min, max }) =>
  z.coerce
    .number(`${label} must be a number`)
    .min(min, `${label} must be at least ${min}`)
    .max(max, `${label} must be at most ${max}`);

const wholeNumber = (label, range) =>
  number(label, range).int(`${label} must be a whole number`);

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .pipe(z.email('Please enter a valid email address'));

const currentPassword = z
  .string('Password is required')
  .min(1, 'Password is required');

// bcrypt ignores everything after 72 bytes.
const newPassword = z
  .string('Password is required')
  .min(8, 'Password must be at least 8 characters')
  .refine(
    value => Buffer.byteLength(value) <= 72,
    'Password must be at most 72 characters'
  );

const objectId = label =>
  z
    .string(`${label} is required`)
    .regex(/^[a-f\d]{24}$/i, `${label} is not valid`);

const name = text('Name', 30);

export const registerSchema = z.object({ name, email, password: newPassword });
export const loginSchema = z.object({ email, password: currentPassword });
export const emailSchema = z.object({ email });
export const linkTokenSchema = z.object({
  token: text('Verification token', 200),
});
export const resetPasswordSchema = z.object({ password: newPassword });
export const changePasswordSchema = z.object({
  oldPassword: currentPassword,
  password: newPassword,
});
export const profileSchema = z.object({ name, email });
export const adminUserSchema = profileSchema.extend({
  role: z.enum(Object.values(ROLES), 'Role must be user or admin'),
});

const optionalNumber = (label, range) =>
  z.preprocess(
    value => (value === '' ? undefined : value),
    number(label, range).optional()
  );

const MAX_PRICE = 1_000_000;

export const productQuerySchema = z.object({
  keyword: z.string('Search must be text').trim().max(100).default(''),
  category: z.enum(CATEGORIES, 'Unknown category').optional(),
  minPrice: optionalNumber('Minimum price', { min: 0, max: MAX_PRICE }),
  maxPrice: optionalNumber('Maximum price', { min: 0, max: MAX_PRICE }),
  rating: optionalNumber('Rating', { min: 0, max: 5 }),
  page: wholeNumber('Page', { min: 1, max: 10_000 }).default(1),
});

export const newProductSchema = z.object({
  name: text('Name', 100),
  price: number('Price', { min: 1, max: MAX_PRICE }).multipleOf(
    0.01,
    'Price can have at most two decimals'
  ),
  description: text('Description', 5000),
  category: z.enum(CATEGORIES, 'Please choose a category'),
  seller: text('Seller', 100),
  stock: wholeNumber('Stock', { min: 0, max: 99_999 }),
});

// Stock is optional here, so editing other fields cannot undo a sale made in the meantime.
export const productChangesSchema = newProductSchema.partial({ stock: true });

export const reviewSchema = z.object({
  productId: objectId('Product id'),
  rating: wholeNumber('Rating', { min: 1, max: 5 }),
  comment: text('Comment', 1000),
});

export const cartSchema = z.object({
  items: z
    .array(
      z.object({
        product: objectId('Product id'),
        quantity: wholeNumber('Quantity', { min: 1, max: 999 }),
      }),
      'Your cart is empty'
    )
    .min(1, 'Your cart is empty')
    .max(50, 'An order can have at most 50 different products')
    .refine(
      items => new Set(items.map(item => item.product)).size === items.length,
      'Each product can only appear once in the cart'
    ),
});

export const newOrderSchema = cartSchema.extend({
  shippingInfo: z.object(
    {
      address: text('Address', 200),
      city: text('City', 100),
      phoneNo: text('Phone number', 20).regex(
        /^[+\d][\d\s()-]{5,}$/,
        'Please enter a valid phone number'
      ),
      postalCode: text('Postal code', 12),
      country: text('Country', 100),
    },
    'Shipping address is required'
  ),
});

export const orderPaymentSchema = z.object({ orderId: objectId('Order id') });

export const orderStatusSchema = z.object({
  status: z.enum(
    [ORDER_STATUS.processing, ORDER_STATUS.shipped, ORDER_STATUS.delivered],
    'Unknown order status'
  ),
});
