# NRICH Fashion Store

A production-ready Next.js 15 e-commerce platform for the Bangladesh market. Built with App Router, Neon PostgreSQL, Prisma ORM, Cloudinary image storage, and full GTM/Meta Pixel tracking.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15.3 (App Router) |
| Database | Neon PostgreSQL (serverless) |
| ORM | Prisma 6 |
| Image Storage | Cloudinary |
| Styling | Bootstrap 5 + custom CSS |
| Tracking | Google Tag Manager, GA4, Meta Pixel |
| Deployment | Vercel |

---

## Quick Start (Local Development)

```bash
# 1. Clone and install
git clone https://github.com/your-org/nrich.git
cd nrich
npm install   # automatically runs prisma generate via postinstall

# 2. Set up environment variables
cp .env.example .env.local
# Edit .env.local with your credentials (see Environment Variables section)

# 3. Push schema to database
npm run db:push

# 4. Seed initial products
npm run db:seed

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

Copy `.env.example` to `.env.local` and fill in all values.

### Required Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | Neon **pooled** connection string (serverless safe) |
| `DIRECT_URL` | Neon **direct** connection string (migrations only) |
| `NEXT_PUBLIC_SITE_URL` | Production domain, e.g. `https://nrich.com` |
| `NEXT_PUBLIC_ADMIN_EMAIL` | Admin login email |
| `NEXT_PUBLIC_ADMIN_PASSWORD` | Admin login password (change this!) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |

### Optional Analytics Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager container ID |
| `NEXT_PUBLIC_GA4_ID` | Google Analytics 4 measurement ID |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta (Facebook) Pixel ID |
| `NEXT_PUBLIC_GADS_CONVERSION_ID` | Google Ads conversion label |

---

## Vercel Deployment Guide

### Step 1 — Set up Neon Database

1. Go to [neon.tech](https://neon.tech) → create a free account
2. Create a new project → choose the nearest region
3. Go to **Connection Details** and copy both connection strings:
   - **Pooled connection** → set as `DATABASE_URL`
   - **Direct connection** → set as `DIRECT_URL`

> The pooled URL uses PgBouncer and is required for serverless Vercel functions. Always use it for `DATABASE_URL`.

### Step 2 — Set up Cloudinary

1. Go to [cloudinary.com](https://cloudinary.com) → create a free account
2. From the Dashboard, copy:
   - Cloud name → `CLOUDINARY_CLOUD_NAME`
   - API key → `CLOUDINARY_API_KEY`
   - API secret → `CLOUDINARY_API_SECRET`

### Step 3 — Deploy to Vercel

**Option A: Vercel Dashboard (recommended)**
1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) → Import Project
3. Add all environment variables under **Settings → Environment Variables**
4. Deploy

**Option B: Vercel CLI**
```bash
npm i -g vercel
vercel
# Then add env vars:
vercel env add DATABASE_URL production
vercel env add DIRECT_URL production
vercel env add CLOUDINARY_CLOUD_NAME production
vercel env add CLOUDINARY_API_KEY production
vercel env add CLOUDINARY_API_SECRET production
vercel env add NEXT_PUBLIC_ADMIN_EMAIL production
vercel env add NEXT_PUBLIC_ADMIN_PASSWORD production
vercel env add NEXT_PUBLIC_SITE_URL production
```

### Step 4 — Run Database Setup (first time only)

After adding environment variables, run these from your local machine:

```bash
# Push schema to Neon (creates tables)
npm run db:push

# Seed initial 12 products
npm run db:seed
```

Or use Vercel's **Run Command** feature in the deployment settings.

### Step 5 — Verify Deployment

- `/` — Homepage
- `/shop-standard` — Product listing
- `/sitemap.xml` — Dynamic sitemap
- `/robots.txt` — Robots file
- `/admin` — Admin dashboard (login required)
- `/admin/products` — Product management

---

## Admin Dashboard

Login at `/login` with admin credentials, then go to `/admin`.

### Order Management (`/admin`)
- View all orders from Neon database (real-time)
- Search by order ID, customer name, or phone number
- Filter by status
- Update order status: Pending → Confirmed → Processing → Shipped → Delivered → Cancelled
- Call or WhatsApp customer directly from the dashboard

### Product Management (`/admin/products`)
- View all products
- Add new product with Cloudinary image upload
- Edit existing products
- Soft-delete products (order history preserved)

**Default admin credentials** (set via environment variables):
```
Email:    admin@nrich.com     (NEXT_PUBLIC_ADMIN_EMAIL)
Password: nrich@admin2024     (NEXT_PUBLIC_ADMIN_PASSWORD)
```

---

## API Reference

| Route | Method | Auth | Description |
|-------|--------|------|-------------|
| `/api/orders` | POST | Public | Create order → saves to Neon DB |
| `/api/orders` | GET | Admin session | List orders (paginated) |
| `/api/orders/[id]` | PATCH | Admin session | Update order status |
| `/api/products` | GET | Public | List active products |
| `/api/products` | POST | Admin session | Create product |
| `/api/products/[id]` | PATCH | Admin session | Update product |
| `/api/products/[id]` | DELETE | Admin session | Soft-delete product |
| `/api/upload` | POST | Admin session | Upload image to Cloudinary |

Admin endpoints require the `nrich_session` cookie with `role: "admin"` (set automatically on admin login — no separate API key needed).

---

## Tracking & Analytics

All events include a unique `event_id` for Meta Conversions API (CAPI) server-side deduplication.

| Event Name | Trigger | GA4 | Meta Pixel |
|------------|---------|-----|-----------|
| `page_view` | Every page | ✅ | ✅ PageView |
| `view_item` | Product page | ✅ | ✅ ViewContent |
| `add_to_cart` | Add to cart | ✅ | ✅ AddToCart |
| `begin_checkout` | Checkout page | ✅ | ✅ InitiateCheckout |
| `add_payment_info` | Order submit | ✅ | ✅ AddPaymentInfo |
| `purchase` | After confirmed order | ✅ | ✅ Purchase |
| `cta_click` | CTA buttons | ✅ | — |
| `lead_submit` | Order success | ✅ | ✅ Lead |
| `contact_click` | Phone/WhatsApp | ✅ | ✅ Contact |

**Purchase deduplication:** The `purchase` event fires only once per order ID, tracked via `sessionStorage`. Page refresh does not re-fire it.

---

## Database Schema

```
Order
  id             String  (NRICH-xxx-xxxx)
  customerName   String
  customerPhone  String
  address1/2/3   String
  customerEmail  String?
  zone           String   (dhaka | outside)
  note           String?
  subtotal       Float
  deliveryCharge Float
  grandTotal     Float
  paymentMethod  String   (Cash on Delivery)
  status         String   (Pending → Delivered | Cancelled)
  items          Json     [{id, name, price, quantity, imageSrc}]
  createdAt      DateTime

Product
  id          Int  (auto-increment)
  name        String
  description String
  price       Float
  discount    Int
  category    String
  imageSrc    String  (Cloudinary URL or /assets/... path)
  active      Boolean
  createdAt   DateTime
```

---

## Delivery Pricing

| Zone | Charge |
|------|--------|
| ঢাকার ভেতরে (Inside Dhaka) | ৳60 |
| ঢাকার বাইরে (Outside Dhaka) | ৳120 |

Payment: Cash on Delivery only.

---

## Scripts

```bash
npm run dev          # Development server
npm run build        # Prisma generate + production build
npm run start        # Production server
npm run lint         # ESLint
npm run db:push      # Push Prisma schema to database (no migration file)
npm run db:migrate   # Run pending Prisma migrations
npm run db:seed      # Seed 12 initial products to database
npm run db:studio    # Open Prisma Studio GUI
```

---

## Security

- Admin credentials in environment variables (never hardcoded)
- Server-side price validation on every order — client prices are ignored
- Admin API routes protected by session cookie (`nrich_session` with `role: "admin"`)
- Purchase events fire only after confirmed server response
- Duplicate purchase events prevented via `sessionStorage` per order ID
- Cloudinary images validated: type (JPEG/PNG/WEBP), size (max 5MB), auto-transformed on upload
