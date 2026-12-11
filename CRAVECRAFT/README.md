# CraveCraft — AI-Powered Food Ordering & Delivery Platform

**Tagline:** Good Food. Great Prices. Zero Hassle.  
**Brand Promise:** Crave More. Spend Less. Order Smart.

CraveCraft is a full-stack Next.js (App Router + TypeScript + Tailwind CSS) food ordering and delivery platform built with Supabase (PostgreSQL, Auth, Storage, Realtime), OpenAI (CraveAI), Razorpay (test/live verification + webhooks), and Google Maps (with graceful fallback).

> **Note on Demonstration & Fallback Mode:**  
> CraveCraft runs out-of-the-box without requiring paid third-party API keys. When `NEXT_PUBLIC_SUPABASE_URL`, `OPENAI_API_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, or `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` are not configured, the app automatically operates in a clearly labeled **Demo / Fallback Mode** backed by `[DEMO]` sample restaurants, real database-driven CraveAI recommendations, and test-mode payment verification. Legacy prototype directories (`admin/`, `backend/`, `client/`, `delivery/`, `restaurant/`, `database/`, `shared/`) from an earlier scaffold remain untouched in the repository.

---

## Core Pricing Rules (Centralized Server-Side in Integer Paise)

Implemented in [calculator.ts](src/lib/pricing/calculator.ts) and enforced on every checkout API call:

1. **Free Delivery:** Orders with a discounted food subtotal of **₹99 or more** (`9900` paise) receive **₹0 delivery fee**. Orders below ₹99 apply the configurable delivery fee (default ₹29).
2. **Flat Platform Fee:** Configured at **₹2 per order** (`200` paise) server-side (never multiplied by item quantity), bundled cleanly into `Taxes & Charges` on customer summaries and configurable in Admin Dashboard.
3. **Real Discounts:** Every menu item tracks `original_price_paise`, `selling_price_paise`, and computed `discount_percent` (`selling <= original` enforced by database check constraints).
4. **Budget Discovery:** Filters for **Under ₹99**, **Under ₹149**, **Under ₹199**, and **Under ₹299**.
5. **Server Trust Boundary:** The backend always recalculates subtotal, delivery fee, platform fee, taxes, coupon discounts, and final payable amount from current database prices using an `idempotency_key` to prevent duplicate orders/payments.

---

## Project Structure

```text
CRAVECRAFT/
├── .env.example
├── next.config.ts
├── package.json
├── tsconfig.json
├── vitest.config.ts
├── supabase/
│   ├── migrations/
│   │   ├── 001_initial_schema.sql      # 22 PostgreSQL tables, constraints, indexes, triggers, Realtime
│   │   └── 002_rls_policies.sql        # Row Level Security policies & food-images Storage bucket
│   └── seed.sql                        # [DEMO] sample categories, restaurants, food items, coupons, offers
├── src/
│   ├── app/
│   │   ├── page.tsx                    # Customer Homepage
│   │   ├── restaurants/                # Discovery & [id] Restaurant Details
│   │   ├── food/[id]/                  # Food Item Details
│   │   ├── search/                     # Smart Search & Multi-filter Discovery
│   │   ├── offers/                     # Offers & Promo Coupons
│   │   ├── cart/                       # Persistent Cart + Free Delivery Progress
│   │   ├── checkout/                   # Address + Payment + Server Pricing Checkout
│   │   ├── orders/                     # Order History & [id] 7-Stage Live Order Tracking
│   │   ├── favorites/                  # Favorite Dishes & Restaurants
│   │   ├── profile/                    # Profile, Addresses, Notifications
│   │   ├── ai/                         # Dedicated CraveAI Food Assistant
│   │   ├── auth/                       # Login, Register, Reset Password
│   │   ├── restaurant-dashboard/       # Restaurant Partner Portal
│   │   ├── delivery-dashboard/         # Delivery Partner Portal
│   │   ├── admin/                      # Admin Control Panel
│   │   └── api/                        # Next.js Server API Routes (auth, catalog, cart, orders, payments, ai, admin, delivery, upload)
│   ├── components/                     # Reusable UI (Navbar, Footer, FoodCard, RestaurantCard, CraveAI, Maps, Badges)
│   ├── context/AppContext.tsx          # Client Cart, Auth, Location, Favorites & Toast State
│   ├── lib/
│   │   ├── ai/crave-ai.ts              # OpenAI + DB-grounded fallback food assistant
│   │   ├── auth/session.ts             # Supabase Auth + HMAC Demo cookie session + RBAC guards
│   │   ├── data/                       # Supabase & Demo store repositories + mappers + seed data
│   │   ├── payments/razorpay.ts        # Razorpay order creation & HMAC-SHA256 signature verification
│   │   ├── pricing/calculator.ts       # Integer-paise pricing & discount engine
│   │   ├── security/                   # Rate limiter & input sanitization
│   │   └── supabase/                   # Browser, Server SSR, and Admin service-role clients
│   └── types/domain.ts                 # Shared TypeScript interfaces
└── tests/
    ├── pricing.test.ts                 # ₹98, ₹99, ₹249, ₹500 & platform fee tests
    ├── crave-ai.test.ts                # Grounded CraveAI recommendation tests
    └── order-security.test.ts          # Idempotency, mixed-cart rejection & Razorpay signature tests
```

---

## Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create environment file:**
   ```bash
   cp .env.example .env.local
   ```
   *(Optional for Demo Mode — leave keys blank in `.env.local` to run immediately with built-in `[DEMO]` data and one-click Demo Role sign-in at `/auth/login`.)*

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Supabase Setup Instructions

1. Create a free project at [https://supabase.com](https://supabase.com).
2. In the **SQL Editor**, run the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/seed.sql` (inserts `[DEMO]` categories, restaurants, dishes, coupons, and offers)
3. Copy your project credentials from **Project Settings → API** into `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` *(server-only — never expose in browser code)*
4. To enable **Continue with Google** and **Phone Number (OTP)** in Supabase:
   - In **Authentication → Providers → Google**, enable Google OAuth and add `<YOUR_APP_URL>/auth/callback` to Supabase Redirect URLs.
   - In **Authentication → Providers → Phone**, enable SMS OTP and connect your SMS provider (e.g., Twilio).
5. To promote an account to Admin in Supabase, run in SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```

---

## Razorpay Test Setup Instructions

1. Create a Razorpay account and switch to **Test Mode** in the Razorpay Dashboard.
2. Generate Test API Keys (**Settings → API Keys**) and add them to `.env.local`:
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_...`
   - `RAZORPAY_KEY_SECRET=...` *(server-only)*
3. Optionally configure a webhook pointing to `https://<your-domain>/api/payments/webhook` for `payment.captured` and `payment.failed` events and set `RAZORPAY_WEBHOOK_SECRET`.
4. Without Razorpay keys, CraveCraft automatically uses the **Test Payment Verification Fallback Modal** on online payment methods while keeping **Cash on Delivery (COD)** active.

---

## OpenAI & Google Maps Configuration

- **OpenAI (CraveAI):** Set `OPENAI_API_KEY` (server-only) and optionally `OPENAI_MODEL=gpt-4o-mini` in `.env.local`. CraveAI strictly constrains outputs to live database IDs and falls back to the built-in DB NLP recommender when no key is set.
- **Google Maps (Optional):** Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.local` to enable embedded Google Maps route previews. When absent or when rider GPS permission is denied, CraveCraft displays an honest address route overview without fabricating live coordinates.

---

## Development & QA Commands

```bash
npm run dev        # Start Next.js dev server
npm run typecheck  # Run TypeScript compiler check (tsc --noEmit)
npm run lint       # Run ESLint
npm test           # Run Vitest unit & security test suite
npm run build      # Create production Next.js build
```

---

## Deployment Instructions (GitHub + Vercel)

1. Push the repository to GitHub (ensure `.env.local` is not committed; `.gitignore` excludes `.env*`).
2. Import the repository into **Vercel**.
3. Configure all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
4. Deploy — Vercel automatically builds and serves the Next.js App Router frontend and API routes.

---

## Known Limitations

- **Demo Mode Persistence:** When Supabase env vars are not set, data changes are persisted to a local `.cravecraft-demo-db.json` file (or in-memory on read-only serverless environments). Configure Supabase PostgreSQL for multi-user production persistence.
- **Image Uploads Without Supabase Storage:** When Supabase Storage is unconfigured, the restaurant image uploader falls back to base64 data URLs (capped at 2 MB). Configure Supabase to store images in the `food-images` Storage bucket.
- **Live Delivery GPS:** Live rider coordinates are only updated when a delivery partner grants browser Geolocation permissions and clicks **Share Real GPS**; coordinates are never simulated.
