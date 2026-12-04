# Marketside — Frontend

A React 19 + Vite storefront for the Marketside e-commerce API: browsing, cart, checkout with Paystack, order tracking, wishlist, reviews, and a full admin dashboard.

## Quick start

```bash
npm install
cp .env.example .env      # point this at your running backend
npm run dev                 # http://localhost:5173
```

Requires **Node.js 18+** and the companion backend running (see `VITE_API_URL`).

## Configuration

```
VITE_API_URL=http://localhost:5000/api/v1
```

Point this at wherever your Ecommerce backend is running. All API calls go through `src/api/apiClient.js`, which attaches the JWT access token and automatically refreshes it on 401s.

## Project structure

```
src/
  api/          # one file per backend resource — thin axios wrappers
  app/          # Redux store setup
  components/   # shared UI: Header, Footer, ProductCard, form fields, states
  features/     # Redux slices (auth, ui)
  hooks/        # React Query hooks — one per resource, wraps the api/ layer
  layouts/      # MainLayout (storefront), AdminLayout (dashboard sidebar)
  pages/        # route-level components, incl. pages/account and pages/admin
  routes/       # ProtectedRoute, AdminRoute guards
  validators/   # zod schemas for every form
  App.jsx       # the full route tree
  main.jsx      # provider wiring: Redux, React Query, Router, Helmet, Toasts
```

## State & data approach

- **Server state** (products, cart, orders, etc.) lives in **TanStack Query** — every resource has a `use<Thing>` hook in `src/hooks/` that wraps a call in `src/api/`. Mutations invalidate the right query keys and show a toast.
- **Client/auth state** (current user, tokens, small UI flags) lives in **Redux Toolkit** (`src/features/`). Auth tokens are persisted to `localStorage` so a refresh doesn't log you out.
- **Forms** use **react-hook-form** + **zod** via `@hookform/resolvers` — every form's schema lives in `src/validators/`.

## Design language

The visual identity ("Marketside") leans into a produce-market ledger aesthetic rather than a generic SaaS look: a serif display face (Fraunces) paired with Inter for body text, a forest-green/gold/clay palette, and a signature punched "price tag" element (`.price-tag` in `index.css`) used everywhere a price is shown. Tailwind v4 tokens are defined directly in `src/index.css` via `@theme`.

## Payments (Paystack)

1. `Checkout.jsx` creates an order, then calls `/payments/initialize` and redirects the browser to the returned Paystack `authorizationUrl`.
2. Paystack redirects back to `/payment/callback?reference=...`, which calls `/payments/verify` and shows a success/failure state.

Make sure your backend's `CLIENT_URL` and `callback_url` match this frontend's origin (e.g. `http://localhost:5173`).

## Admin dashboard

Any user with `role: "admin"` sees an "Admin dashboard" link in the account menu, and `/admin/*` routes become accessible (guarded by `AdminRoute`). Includes sales charts (Recharts), product/category CRUD with image upload (react-dropzone → multipart form data), order status management, and user role assignment.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

## Notes

- The production build currently emits one ~965 KB JS chunk (Vite will warn about this). It builds and runs fine as-is; if you want to trim initial load time later, the easiest win is lazy-loading the `/admin/*` route tree with `React.lazy`, since most visitors never touch it.
- All dependency versions in `package.json` were verified against the npm registry — no placeholders.
