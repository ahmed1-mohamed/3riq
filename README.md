# 3Riq. Quality. Defined.

Premium Egyptian clothing store. Everything runs on your own machine, no cloud services.

```
3riq/
  backend/             NestJS + TypeScript + Prisma + PostgreSQL (REST API, OpenAPI docs)
  frontend/            Next.js 16 store (Arabic default + English, mobile-first, next-auth, React Query)
  docker-compose.yml   runs db + api + web together
```

## Option A: everything in Docker (simplest)

```bash
docker compose up --build
```

- Website: http://localhost:3000 (Arabic at `/ar`, English at `/en`)
- API docs (Swagger): http://localhost:4000/api/docs
- On start the API applies migrations and seeds 4 products, 27 governorate shipping rates and an admin user.
- Admin login: `admin@3riq.local` / `ChangeMe123!` (change it, see `.env.example`).
- Stop: `docker compose down` (add `-v` to also wipe the database).

The secrets in `docker-compose.yml` are local-development placeholders. Copy `.env.example` to `.env` and set your own before exposing anything to the internet.

## Option B: develop with hot reload (DB in Docker, apps on your machine)

```bash
npm install            # root helper tools (concurrently)
npm run setup          # creates backend/.env and frontend/.env.local with random secrets, installs, generates Prisma client
npm run db:up          # PostgreSQL in Docker
npm run db:migrate     # apply migrations
npm run db:seed        # sample data + admin user
npm run dev            # API on :4000 and website on :3000
```

Other scripts: `npm run test` (API tests, needs the database up and seeded), `npm run db:down`, `npm run docker:up`.
No Docker? Install PostgreSQL locally, create a database and user, then put the connection string in `backend/.env` (`DATABASE_URL`).

## What is built

Backend modules: auth (register/login, JWT, roles customer/admin), products (size x color variants, stock per variant, slug, active flag, filters + pagination), cart, orders (pending, confirmed, shipped, delivered, cancelled), shipping (price per governorate), payments (cash on delivery now; `PaymentProvider` interface ready for Paymob), admin endpoints.

Rules enforced: prices are whole EGP integers, there is no discount / compare-at field, stock is decremented atomically in the order transaction (no overselling), cancelling restores stock, orders move only through valid status steps.

Frontend: home, shop (filter + sort), product page (color + size), cart (saved in the browser), checkout (requires sign in, COD, governorate shipping), sign in / register, my orders, order confirmation, story page. No fake discounts, no loud logos, English on visuals, Egyptian Arabic copy.

Not built yet: admin dashboard UI (use Swagger at `/api/docs` with the admin token), real product photos (the frontend draws garment illustrations until a product has `images` URLs), Paymob, order emails/WhatsApp, Arabic governorate names.

## Admin quick start (Swagger)

1. `POST /api/auth/login` with the admin email/password, copy `accessToken`.
2. Click Authorize at the top of `/api/docs`, paste the token.
3. Use `/api/admin/products`, `/api/admin/orders`, `/api/admin/variants/{id}/stock`, `/api/admin/shipping`.

## Main endpoints

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` |
| Products | `GET /api/products?category&q&size&color&minPrice&maxPrice&sort&page&pageSize`, `GET /api/products/:slug` |
| Cart | `GET /api/cart`, `PUT /api/cart/items`, `DELETE /api/cart/items/:variantId` |
| Orders | `POST /api/orders` (items in body, or from saved cart), `GET /api/orders`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel` |
| Shipping / payments | `GET /api/shipping/rates`, `GET /api/payments/methods` |
| Admin | products CRUD, `PATCH /api/admin/variants/:id/stock`, orders list + `PATCH /api/admin/orders/:id/status`, shipping rates |

## Push to GitHub

Create an empty repository on github.com, then from inside this folder run `git init`, `git add .`, `git commit -m "3Riq store"`, and follow the "push an existing repository" commands GitHub shows you.
`.gitignore` already excludes `node_modules`, `.next`, and `.env` files.
