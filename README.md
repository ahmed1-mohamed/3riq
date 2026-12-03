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

Not built yet: Paymob, order emails, Arabic governorate names, guest checkout, coupons.

## Admin dashboard

Sign in at `/en/login` (or `/ar/login`) with the admin account from the seed (`admin@3riq.local`, password from `SEED_ADMIN_PASSWORD`). An **Admin** link appears in the header. There you can:

- **Overview**: orders today, orders waiting for confirmation, delivered revenue, low stock (3 or fewer), recent orders, and the WhatsApp message log.
- **Orders**: filter by status, move an order along (confirm, ship, deliver, cancel). Each move writes a WhatsApp message to the log (see below).
- **Products**: create products (sizes x colors with starting stock), edit name, price, descriptions, visibility, change stock per size/color with + / -, add a new size or color, and upload photos.

## Product photos

In Admin > Products, open a product and press +. JPG, PNG or WebP, up to 5 MB. The first photo is the main one and replaces the drawn garment on the shop and product pages. Remove all photos and the drawing comes back. Files are saved in `UPLOAD_DIR` (a Docker volume called `uploads`; `backend/uploads` when running without Docker) and served at `/uploads/...`. Back up that folder with your database.

## WhatsApp order messages

Customers get a message when an order is received, confirmed, shipped, delivered or cancelled. `WHATSAPP_MODE` in `backend/.env` (or the root `.env` for Docker):

- `log` (default): messages are only written to the database and shown in Admin > Overview. Nothing is sent.
- `off`: nothing at all.
- `cloud`: sends through the Meta WhatsApp Cloud API. Needs `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, and five approved message templates in WhatsApp Manager named `order_received`, `order_confirmed`, `order_shipped`, `order_delivered`, `order_cancelled`, each with two body variables ({{1}} customer name, {{2}} order number) in the language set by `WHATSAPP_TEMPLATE_LANG`. If the credentials are missing it logs a SKIPPED row and sends nothing. A failed send never blocks an order.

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
| Admin | `GET /api/admin/stats`, `POST /api/admin/uploads` (multipart field `file`), `POST /api/admin/products/:id/variants`, `GET /api/admin/notifications`, products CRUD, `PATCH /api/admin/variants/:id/stock`, orders list + `PATCH /api/admin/orders/:id/status`, shipping rates |

## Push to GitHub

Create an empty repository on github.com, then from inside this folder run `git init`, `git add .`, `git commit -m "3Riq store"`, and follow the "push an existing repository" commands GitHub shows you.
`.gitignore` already excludes `node_modules`, `.next`, and `.env` files.
