# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite + TailwindCSS v4
- **Charts**: Recharts (admin analytics)
- **Auth**: JWT-based admin auth (bcryptjs + jsonwebtoken)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── ecommerce/          # React + Vite frontend (customer + admin)
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## E-Commerce Application

### Theme & Design
- **Indian discount-retail style** inspired by DMart
- **Primary Green**: `#006B3F` (header, buttons, CTAs, badges, links)
- **Dark Green**: `#004D2C` (footer background, gradient endpoints)
- **Orange**: `#F7941D` (search button, cart badge, ADD TO CART buttons, accents)
- **Buy Now Orange**: `#E85D04` (BUY NOW button)
- **Background**: Light gray `#f1f3f6`
- **Admin Panel**: Separate red `#E31E24` accent (internal tool branding)
- CSS custom properties: `--primary` = DMart green HSL(155 100% 21%), `--accent` = orange HSL(33 93% 54%)

### Customer Pages (19 routes)
- `/` — Home (banners from DB, flash sale countdown, featured products, category filter)
- `/login` — Login/Register page (phone + password, toggle sign-in/sign-up)
- `/register` — Same as login (register mode)
- `/search?q=` — Dedicated search results page
- `/category/:slug` — Category page with sidebar navigation
- `/products` — Product listing with filters, sort, search, category selection
- `/product/:id` — Product detail page (with ViewContent tracking)
- `/cart` — Cart page with qty controls, coupon, order summary
- `/checkout/address` — Address form
- `/checkout/payment` — Payment page (UPI from DB settings, COD; InitiateCheckout + Purchase tracking)
- `/orders` — User order list
- `/orders/:id` — Order detail
- `/wishlist` — Wishlist page (localStorage)
- `/order-tracking` — Track by order ID with timeline
- `/about` — About page
- `/contact` — Contact form page
- `/privacy-policy` — Privacy policy
- `/terms` — Terms & conditions
- `/shipping-policy` — Shipping policy
- `/return-policy` — Return & refund policy

### Admin Panel (11 routes)
- `/admin/login` — JWT login (admin / admin123)
- `/admin` — Dashboard with stats, charts, recent orders
- `/admin/products` — Product CRUD with search
- `/admin/categories` — Category CRUD
- `/admin/orders` — Order list with status management, detail modal
- `/admin/customers` — Customer list from orders
- `/admin/banners` — Banner CRUD for homepage carousel
- `/admin/coupons` — Coupon CRUD (code, discount type/value, limits, expiry)
- `/admin/csv-import` — Bulk CSV product import with drag & drop
- `/admin/analytics` — Revenue charts, most sold, category breakdown, low stock alerts
- `/admin/settings` — Store info, delivery, UPI, Meta Pixel, Google Analytics config

### Admin API (`/api/admin/`)
- `POST /login` — Public, returns JWT token
- All other routes require `Authorization: Bearer <token>` header
- Routes: `/verify`, `/stats`, `/products` (CRUD), `/categories` (CRUD), `/orders` (list/detail/status), `/customers`, `/settings` (get/put), `/banners` (CRUD), `/coupons` (CRUD), `/analytics`, `/csv-import`, `/csv-template`

### Public API
- `GET /api/settings` — Store settings (name, phone, announcement, etc.)
- `GET /api/settings/banners` — Active banners for homepage
- Standard CRUD: `/api/products`, `/api/categories`, `/api/cart`, `/api/addresses`, `/api/orders`
- Wishlist: `GET /api/wishlist`, `POST /api/wishlist`, `DELETE /api/wishlist/:productId` (uses `x-session-id` header)

### Database Schema (lib/db)
Tables: products (with slug, bestseller, isActive, images, tags, specs), categories (with isActive), orders, order_items, addresses, cart_items, admins, settings (key-value), banners, wishlists, coupons

### Dynamic Tracking
- Meta Pixel ID and Google Analytics ID configurable via admin settings
- Injected dynamically in `App.tsx` `PixelAndAnalytics` component based on settings store
- Event tracking via `src/lib/tracking.ts`: ViewContent (product detail), AddToCart (add-to-cart hook), InitiateCheckout (checkout), Purchase (order success)
- Maps to both FB Pixel events and GA4 events automatically

### Key Dependencies (api-server)
- `bcryptjs` — password hashing
- `jsonwebtoken` — JWT auth
- `multer` — file upload for CSV
- `csv-parse` — CSV parsing

### Seed Data
Run: `cd lib/db && pnpm exec tsx src/seed.ts`
Seeds: admin user (admin/admin123), 7 categories, 26 products, 12 orders, default settings, 3 banners

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Admin routes: `src/routes/admin.ts` — JWT-protected admin CRUD for products, categories, orders, customers, settings, banners, analytics, CSV import
- Settings routes: `src/routes/settings.ts` — Public settings and banners
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `artifacts/ecommerce` (`@workspace/ecommerce`)

React + Vite + TailwindCSS v4 frontend with Indian discount-retail theme. Includes customer-facing pages and full admin panel.

- Entry: `src/main.tsx` → `src/App.tsx` (all routes)
- Admin helper: `src/lib/admin-api.ts` (direct fetch, JWT from localStorage)
- Settings helper: `src/lib/settings-api.ts` (public settings/banners)
- Stores: `src/store/use-settings-store.ts`, `src/store/use-admin-store.ts`, `src/store/use-ui-store.ts`
- Layout: `src/components/layout/navbar.tsx` (DMart green `#006B3F` header + orange accents), `src/components/layout/footer.tsx` (dark green `#004D2C`), `src/components/layout/admin-layout.tsx`

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas
- `src/seed.ts` — comprehensive seed script for all tables
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.
