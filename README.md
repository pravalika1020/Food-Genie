# Food-Genie (CraveCraft) — AI-First Food Ordering & Delivery Platform

> **Ask CraveAI. Review Draft. Order in 1 Tap.**
> Full-stack Next.js (App Router + TypeScript + Tailwind CSS) AI-powered food ordering and delivery platform with grounded menu intelligence, voice ordering, taste memory, and transparent server-verified pricing.

---

## Highlights & AI-First Capabilities

- **AI-First Ordering Studio (`/`, `/ai`):** Natural-language and voice-enabled food ordering powered by **CraveAI** (`OpenAI` + deterministic DB-grounded fallback engine). Supports multi-turn memory, **Solo**, **Group/Party Feast**, **Healthy & Fit**, and **Under ₹149 Budget** modes.
- **Persistent AI Taste Profile:** Remembers dietary preferences (`Veg`, `Non-Veg`, `Egg`), spice tolerance, per-dish budget, household size, and ingredient/allergen exclusions (no onion, garlic, peanut, dairy, sugar) across chats, menus, search, and cart add-ons.
- **Agentic Cart & Checkout Copilot:** Context-aware actions (`optimize_free_delivery`, `apply_coupon`, `add_items`, `checkout_ready`) scoped to the active kitchen to avoid mixed-restaurant conflicts, with mandatory 1-click user confirmation before mutating cart/checkout.
- **AI Everywhere in the Journey:**
  - **Restaurant Menu AI Concierge (`/restaurants/[id]`):** Ask questions directly against any hotel's live menu and build single-kitchen combos.
  - **Dish Fit & Smart Pairings (`/food/[id]`):** Evaluates each dish against your Taste Profile and suggests same-kitchen add-ons to unlock free delivery.
  - **AI Smart Search (`/search`) & Order Tracking Copilot (`/orders/[id]`):** Natural-language search picks, 1-tap combo ordering, live 7-stage lifecycle tracking, and 1-click AI reorder.
- **1,371+ Dishes with Strictly Unique Imagery:** Every dish across 54+ Pan-India partner kitchens has its own dedicated unique image asset under `CRAVECRAFT/public/images/dishes/unique/`.
- **Transparent Server-Side Pricing Engine (Integer Paise):**
  - **₹0 Free Delivery** on orders **₹99+** (`9900` paise).
  - **Flat ₹2 Platform Fee** (`200` paise) per order, never multiplied by item quantity.
  - Server-side coupon calculation (`CRAVE20`, `FIRST25`, `HOTEL30`, `BIRYANI40`, `SMART50`, `FREEDEL99`) and `idempotency_key` duplicate-order protection.
- **Multi-Role Portals:** Customer App, Restaurant Partner Dashboard (`/restaurant-dashboard`), Delivery Partner Dashboard (`/delivery-dashboard`), and Admin Control Panel (`/admin`).

---

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide Icons
- **Backend & APIs:** Next.js Route Handlers (`src/app/api/**`), Zod validation, rate limiting
- **Database & Auth:** Supabase (PostgreSQL, Auth, Storage, Realtime) + built-in Demo/Fallback mode (`.cravecraft-demo-db.json`)
- **AI Engine:** OpenAI (`gpt-4o-mini` configurable) with strict catalog-ID grounding & offline DB NLP fallback
- **Payments & Maps:** Razorpay (HMAC-SHA256 verification + webhooks) & Google Maps (with graceful fallback)
- **Testing:** Vitest (`41` automated unit, AI, pricing, location, and order-security tests)

---

## Repository Structure

```text
Food-Genie/
├── package.json                      # Root workspace script forwarder -> CRAVECRAFT/
├── README.md                         # Project documentation
├── .gitignore
└── CRAVECRAFT/                       # Main Next.js application
    ├── src/
    │   ├── app/                      # App Router pages & API routes
    │   ├── components/               # AI Studio, Hero Console, Cart Copilot, Menus, Maps
    │   ├── context/AppContext.tsx    # Cart, Auth, Location & Persistent AI Taste Profile
    │   ├── lib/
    │   │   ├── ai/crave-ai.ts        # Grounded CraveAI engine & Restaurant Menu AI
    │   │   ├── data/                 # Catalog repositories, seed data & demo store
    │   │   ├── payments/razorpay.ts  # Razorpay gateway & HMAC signature verification
    │   │   └── pricing/calculator.ts # Centralized integer-paise pricing calculator
    │   └── types/domain.ts           # Shared domain TypeScript interfaces
    ├── public/images/dishes/         # Base AI food photography & 1,371 unique dish images
    ├── supabase/                     # SQL migrations, RLS policies & seed.sql
    ├── scripts/                      # Unique dish image manifest & rendering scripts
    └── tests/                        # Vitest suite (pricing, AI, auth, location, security)
```

---

## Quick Start (Local Development)

CraveCraft runs immediately out-of-the-box in **Demo / Fallback Mode** without requiring paid API keys.

1. **Install dependencies:**
   ```bash
   npm run install:app
   ```
2. **Configure environment (optional for Demo Mode):**
   ```bash
   cp CRAVECRAFT/.env.example CRAVECRAFT/.env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` when deploying to production.
3. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Quality Assurance Commands

Run directly from the repository root (`Food-Genie/`):

```bash
npm run typecheck   # TypeScript compiler check (tsc --noEmit)
npm run lint        # ESLint verification
npm test            # Vitest suite (41 tests across 6 test files)
npm run build       # Production Next.js build
```
