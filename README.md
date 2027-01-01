# Shopzzy

An online shop where customers search and filter products, fill a cart, pay with Stripe and follow their
orders. Admins manage products, orders, users and reviews in a separate panel.

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.19+-5FA04E?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?logo=mongodb&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white)

![Product list with filters](screenshots/home.png)

## Features

Customers can:

- Search products and filter them by price, category and rating
- See pictures, stock and reviews of a product, and write or change their own review
- Fill a cart that is kept in the browser
- Check out in three steps: shipping address, order check, payment
- See their orders and the status of each one
- Register with email verification, reset a forgotten password and edit their profile and picture

Admins can also:

- See total sales and the number of products, orders and users
- Add, edit and delete products with up to five pictures
- Mark paid orders as shipped or delivered
- Edit users, change their role, and delete users, orders and reviews

## Screenshots

| Product page | Order check |
| --- | --- |
| ![Product page](screenshots/product.png) | ![Order check](screenshots/confirm-order.png) |

| Payment in test mode | My orders |
| --- | --- |
| ![Payment](screenshots/payment.png) | ![My orders](screenshots/my-orders.png) |

| Admin dashboard | Admin products |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Admin products](screenshots/admin-products.png) |

| Admin orders | Processing an order |
| --- | --- |
| ![Admin orders](screenshots/admin-orders.png) | ![Processing an order](screenshots/process-order.png) |

| Shop on a phone | Product on a phone | Admin on a phone |
| --- | --- | --- |
| ![Shop on a phone](screenshots/mobile-home.png) | ![Product on a phone](screenshots/mobile-product.png) | ![Admin on a phone](screenshots/mobile-admin.png) |

## Tech stack

- **Frontend:** React 19, Vite, Redux Toolkit with RTK Query, React Router, React Bootstrap
- **Backend:** Node.js, Express 5, Mongoose, Zod for input checks, JSON Web Tokens for logins
- **Services:** MongoDB, Stripe for payments, Cloudinary for pictures, SMTP for email

## Run it locally

You need:

- Node.js 20.19 or newer (`node --version`)
- MongoDB running on `127.0.0.1:27017`

No Stripe, Cloudinary or email account is needed.

**1. Get the code**

```bash
git clone https://github.com/Harshitr2001/Shopzzy.git
cd Shopzzy
```

**2. Set up and start the API**

```bash
cd backend
npm install
cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # paste as JWT_SECRET in .env
npm run seed    # demo data, replaces everything in the local "shopzzy" database
npm run dev
```

**3. Start the web app in a second terminal**

```bash
cd Shopzzy/frontend
npm install
npm run dev
```

**4. Open http://localhost:4172** and log in. The password for each demo login is `demo-pass-123`.

| Email | Role |
| --- | --- |
| `admin@shopzzy.test` | Admin |
| `asha@shopzzy.test` | Customer with orders |
| `rohan@shopzzy.test` | Customer with orders |

On Node 20 npm prints engine warnings for a few packages that ESLint uses. They can be ignored.

Without service keys, and only when `NODE_ENV=development`:

- emails, such as the verification link, are printed in the API's terminal
- pictures are saved in `backend/uploads`
- the payment page has a clearly marked test button that takes no card

## Environment variables

`backend/.env`. The API stops at startup with a clear message when a required value is missing.

| Name | Needed | Purpose |
| --- | --- | --- |
| `NODE_ENV` | Local | `development` for local work. Missing means `production` |
| `PORT` | Optional | API port, 4171 by default |
| `DB_URL` | Always | MongoDB address |
| `JWT_SECRET` | Always | Signs logins, at least 32 characters |
| `FRONTEND_URL` | Always | Address of the web app, for email links and CORS |
| `SMTP_EMAIL`, `SMTP_PASSWORD` | Production | Mailbox that sends the emails |
| `SMTP_HOST`, `SMTP_PORT` | Optional | Mail server, Gmail by default |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Production | Picture storage |
| `STRIPE_API_KEY`, `STRIPE_SECRET_KEY` | Production | Stripe publishable and secret key |

`frontend/.env` is optional. See `frontend/.env.example`.

| Name | Needed | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | When the API has another address | Address of the deployed API |
| `API_PROXY_TARGET` | Optional | Where the Vite server sends API requests |

## How an order works

1. The browser sends only product ids, quantities and the address. The API reads prices from the database
   and calculates tax (5%) and shipping (₹25, free above ₹200).
2. Placing the order takes the items out of stock in one database step per product, so the last item
   cannot be sold twice.
3. The API creates the Stripe payment for the order's total. Afterwards it asks Stripe whether that exact
   payment succeeded, and only then marks the order as paid.
4. Orders that are not paid within 30 minutes are cancelled and their items go back into stock.

## Project layout

```text
backend/
  index.js           starts the server and the check for unpaid orders
  seed/              demo data and pictures
  src/config.js      reads and checks the environment
  src/routes/        addresses and who may use them
  src/controllers/   request and response handling
  src/services/      orders, pricing, payments, email, picture storage
  src/models/        User, Product and Order
  test/              API tests
frontend/
  src/store/         cart and login state, and the API client
  src/pages/         one file per page, grouped by area
  src/components/    shared parts of the pages
screenshots/         pictures for this README
```

## Commands

| Folder | Command | What it does |
| --- | --- | --- |
| `backend` | `npm run dev` | Starts the API and restarts it after changes |
| `backend` | `npm start` | Starts the API |
| `backend` | `npm run seed` | Replaces the local data with demo data. Refuses to run in production |
| `backend` | `npm test` | Runs the tests in a separate `shopzzy_test` database |
| `backend` | `npm run lint` | Lints the code |
| `frontend` | `npm run dev` | Starts the web app |
| `frontend` | `npm run build` | Builds the web app into `dist/` |
| `frontend` | `npm run preview` | Serves the build on port 4172 |
| `frontend` | `npm run lint` | Lints the code |

The tests cover prices and totals, stock, payment checks, order ownership, admin access, search input,
reviews, logins and password resets.

## Known limits

- There are no refunds. Deleting a paid order removes the record but does not return the money.
- Admin tables load the whole list, which suits a small shop.
- The first admin of a new installation has to be set in the database by changing `role` to `admin`.
- Anyone with an account can review a product, whether they bought it or not.
- The login token is kept in the browser's local storage for up to seven days.
