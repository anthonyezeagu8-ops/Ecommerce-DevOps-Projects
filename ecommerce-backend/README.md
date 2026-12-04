# Ecommerce Backend API

A full-featured Node.js + Express + MongoDB REST API for an e-commerce platform: auth, products, categories, cart, orders, Paystack payments, shipping, reviews, wishlist, addresses, admin dashboard, notifications, and a light CMS (pages/banners).

## Quick start

```bash
npm install
cp .env.example .env      # then fill in your real secrets
npm run dev                # starts on http://localhost:5000 with nodemon
```

Requires **Node.js 18+** and a running **MongoDB** instance (local or Atlas).

Health check: `GET http://localhost:5000/health`

### Optional: seed sample data

```bash
npm run seed
```

Creates an admin user (`admin@example.com` / `ChangeMe123!` — **change this password immediately**), a sample category, and a sample product.

## Configuration

Copy `.env.example` to `.env` and fill in real values. Key variables:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB connection string |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Long random strings for signing tokens |
| `SMTP_*` | Outgoing mail (verification, password reset, order confirmation emails) |
| `PAYSTACK_*` | Paystack public/secret key + webhook secret |
| `CLOUDINARY_*` | Image uploads for products/categories/banners |

> **Security note:** the `.env.example` in this project ships with placeholder values only. Never commit a real `.env` file — it's already listed in `.gitignore`.

If SMTP isn't configured, emails are skipped (logged only) so the rest of the app keeps working during local development.

## Project structure

```
src/
  config/       # env, MongoDB, Cloudinary setup
  controllers/  # request handlers, one per resource
  middleware/   # auth, error handling, validation, rate limiting, uploads
  models/       # Mongoose schemas
  routes/       # Express routers, mounted under /api/v1
  services/     # Paystack + email integrations
  utils/        # JWT, ApiError/ApiResponse, pagination/filtering, seed script
  validators/   # express-validator rule sets
  app.js        # Express app (middleware pipeline + route mounting)
  server.js     # entry point — connects to MongoDB, starts the HTTP server
```

## API overview

All routes are prefixed with `/api/v1`.

- **Auth** — `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/verify/:token`, `/auth/profile`, `/auth/change-password`
- **Products** — `/products`, `/products/:id`, `/products/search`, `/products/category/:categoryId` (admin: create/update/delete)
- **Categories** — `/categories`, `/categories/:id` (admin: create/update/delete)
- **Cart** — `/cart`, `/cart/items`, `/cart/apply-coupon`
- **Orders** — `/orders`, `/orders/:id`, `/orders/:id/cancel`, `/orders/track/:orderNumber`
- **Payments** — `/payments/initialize`, `/payments/verify`, `/payments/webhook`, `/payments/history`
- **Shipping** — `/shipping/methods`, `/shipping/calculate`
- **Reviews** — `/products/:id/reviews`, `/reviews/:id`
- **Wishlist** — `/wishlist`, `/wishlist/items`
- **User** — `/user/addresses`
- **Notifications** — `/notifications`, `/notifications/mark-read`
- **CMS** — `/pages/:slug`, `/banners`
- **Admin** — `/admin/dashboard/stats`, `/admin/users`, `/admin/analytics`, `/admin/orders`, `/admin/payments`

Full endpoint list matches the spec this project was built from.

### Auth

Protected routes accept a Bearer token (`Authorization: Bearer <accessToken>`) or the `accessToken` cookie set automatically on login/register. Access tokens are short-lived (15m default); use `/auth/refresh` with the refresh token (cookie or body) to get a new pair.

### Filtering, search, sorting, pagination

`GET /products` supports:
- `?category=<id>`, `?price[gte]=1000&price[lte]=5000`
- `?q=headphones` (text search across name/description/tags)
- `?sort=price` or `?sort=-createdAt`
- `?fields=name,price` (projection)
- `?page=2&limit=20`

### Payments (Paystack)

1. Client creates an order (`POST /orders`) from the cart.
2. Client calls `POST /payments/initialize` with the `orderId` → receives a Paystack `authorizationUrl` to redirect the user to.
3. After payment, either the client calls `GET /payments/verify?reference=...`, or Paystack calls your `POST /payments/webhook` directly (recommended as the source of truth — configure this URL in your Paystack dashboard).

## Notes on package choices

This project intentionally uses **Express 4** (not 5) and **Multer 2.x** for the most stable, widely-compatible combination with `express-mongo-sanitize` and `hpp`. All dependency versions in `package.json` were verified against the npm registry at build time.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start with nodemon (auto-restart) |
| `npm start` | Start in production mode |
| `npm run seed` | Seed an admin user + sample data |
| `npm run lint` | Run ESLint |
| `npm test` | Run Jest tests |

## What you'll still want to do

- Fill in real `PAYSTACK_*`, `SMTP_*`, and `CLOUDINARY_*` credentials in `.env`.
- Generate strong random values for all `JWT_*_SECRET` and `COOKIE_SECRET` fields (e.g. `openssl rand -hex 32`).
- Point `MONGODB_URI` at your own local MongoDB or an Atlas cluster.
- Review rate limits, CORS origins, and file-size limits for your production needs.
