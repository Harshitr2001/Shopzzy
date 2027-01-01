export const DEMO_PASSWORD = 'demo-pass-123';

export const users = {
  admin: { name: 'Demo Admin', email: 'admin@shopzzy.test', role: 'admin' },
  asha: { name: 'Asha Demo', email: 'asha@shopzzy.test' },
  rohan: { name: 'Rohan Demo', email: 'rohan@shopzzy.test' },
};

const product = (image, name, category, price, stock, seller, description) => ({
  image,
  name,
  category,
  price,
  stock,
  seller,
  description,
});

// Oldest first, so the last ones here are the first ones in the shop.
export const products = [
  product(
    'desk-lamp',
    'Arc Desk Lamp',
    'Home',
    1299,
    18,
    'Lumen & Loft',
    'An adjustable desk lamp with a warm light and a weighted base that stays where you put it.'
  ),
  product(
    'notebook-set',
    'Dotted Notebook Set',
    'Books',
    349,
    60,
    'Paper Trail',
    'Two dotted notebooks with 120 pages each. The paper is thick enough for ink pens.'
  ),
  product(
    'dark-chocolate',
    'Dark Chocolate 70%',
    'Food',
    180,
    120,
    'Hill Roast',
    'A smooth 100 g bar of dark chocolate with 70% cocoa.'
  ),
  product(
    'leather-wallet',
    'Stitch Card Wallet',
    'Accessories',
    899,
    35,
    'Carry Co',
    'A slim wallet with six card slots, a note pocket and a press button.'
  ),
  product(
    'yoga-mat',
    'Everyday Yoga Mat',
    'Sports',
    1150,
    22,
    'Stillpoint',
    'A 6 mm cushioned mat with a non-slip surface. The carry strap is included.'
  ),
  product(
    'face-cream',
    'Calm Face Cream',
    'Beauty/Health',
    560,
    48,
    'Green Leaf Lab',
    'A light daily moisturiser without added fragrance. 50 ml jar.'
  ),
  product(
    'cooking-book',
    'Weeknight Cooking',
    'Books',
    499,
    40,
    'Paper Trail',
    'Sixty simple recipes that take half an hour or less, with a shopping list for every week.'
  ),
  product(
    'cotton-tshirt',
    'Trail Cotton T-Shirt',
    'Clothes/Shoes',
    599,
    75,
    'Plainwear',
    'A soft regular-fit T-shirt made from 100% combed cotton.'
  ),
  product(
    'ceramic-planter',
    'Ceramic Planter',
    'Home',
    749,
    0,
    'Lumen & Loft',
    'A glazed planter with a drainage hole. It fits plants up to 15 cm wide.'
  ),
  product(
    'bluetooth-speaker',
    'Pebble Bluetooth Speaker',
    'Electronics',
    2499,
    26,
    'Northwave',
    'A splash-proof speaker with twelve hours of playtime and a fabric carry handle.'
  ),
  product(
    'instant-camera',
    'Snap Instant Camera',
    'Cameras',
    6999,
    9,
    'Framehaus',
    'Prints your picture in about a minute. Comes with a strap and ten sheets of film.'
  ),
  product(
    'canvas-backpack',
    'Field Canvas Backpack',
    'Outdoor',
    2199,
    31,
    'Carry Co',
    'A 22 litre canvas backpack with a padded laptop sleeve and two side pockets.'
  ),
  product(
    'coffee-beans',
    'Hill Roast Coffee Beans',
    'Food',
    180,
    90,
    'Hill Roast',
    'Medium roast whole beans with notes of cocoa and orange. 250 g bag.'
  ),
  product(
    'mechanical-keyboard',
    'Tenkey Mechanical Keyboard',
    'Electronics',
    4299,
    14,
    'Northwave',
    'A compact keyboard with quiet tactile switches and replaceable keycaps.'
  ),
  product(
    'camping-tent',
    'Ridge Two-Person Tent',
    'Outdoor',
    7499,
    7,
    'Basecamp Goods',
    'A light double-layer tent that one person can set up in ten minutes.'
  ),
  product(
    'slim-laptop',
    'Airline 14 Laptop',
    'Laptops',
    58999,
    5,
    'Northwave',
    'A 14 inch laptop with 16 GB memory, a 512 GB drive and a battery made for a full working day.'
  ),
  product(
    'running-shoes',
    'Stride Running Shoes',
    'Clothes/Shoes',
    3299,
    42,
    'Plainwear',
    'Cushioned road shoes with a breathable upper and a grippy rubber sole.'
  ),
  product(
    'earbuds',
    'Pocket Wireless Earbuds',
    'Headphones',
    1999,
    55,
    'Northwave',
    'Small earbuds with a charging case that adds another twenty hours.'
  ),
  product(
    'smart-watch',
    'Loop Smart Watch',
    'Electronics',
    5499,
    1,
    'Northwave',
    'Tracks steps, sleep and workouts, and shows messages from your phone. Water resistant to 50 m.'
  ),
  product(
    'mirrorless-camera',
    'Framehaus M2 Camera',
    'Cameras',
    74999,
    4,
    'Framehaus',
    'A 24 megapixel mirrorless camera with a 16-50 mm lens and in-body stabilisation.'
  ),
  product(
    'wireless-headphones',
    'Halo Wireless Headphones',
    'Headphones',
    3999,
    28,
    'Northwave',
    'Over-ear headphones with soft cushions, noise reduction and thirty hours of battery.'
  ),
];

// product image name, reviewer, rating, comment
export const reviews = [
  [
    'wireless-headphones',
    'asha',
    5,
    'Very comfortable. I wear them for whole working days.',
  ],
  [
    'wireless-headphones',
    'rohan',
    4,
    'Good sound. The case could be a little smaller.',
  ],
  ['mirrorless-camera', 'rohan', 5, 'Sharp pictures even in the evening.'],
  [
    'smart-watch',
    'asha',
    4,
    'Does what I need and the battery lasts four days.',
  ],
  ['earbuds', 'asha', 3, 'Fine for calls, a bit quiet for the train.'],
  ['running-shoes', 'rohan', 5, 'My third pair. Light and comfortable.'],
  ['mechanical-keyboard', 'asha', 5, 'Lovely to type on and not loud.'],
  ['coffee-beans', 'rohan', 4, 'Fresh and not too bitter.'],
  ['canvas-backpack', 'asha', 4, 'Strong fabric and enough room for two days.'],
  ['desk-lamp', 'rohan', 5, 'Warm light and very stable.'],
];

// customer, days ago, status, lines of [product image name, quantity]
export const orders = [
  [
    'asha',
    24,
    'Delivered',
    [
      ['desk-lamp', 1],
      ['notebook-set', 3],
    ],
  ],
  ['rohan', 17, 'Delivered', [['running-shoes', 1]]],
  [
    'asha',
    9,
    'Shipped',
    [
      ['wireless-headphones', 1],
      ['coffee-beans', 2],
    ],
  ],
  ['rohan', 4, 'Processing', [['mechanical-keyboard', 1]]],
  ['asha', 1, 'Processing', [['dark-chocolate', 1]]],
];
