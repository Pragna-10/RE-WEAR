# ReWear — C2C Fashion Resale Marketplace (India)

> **Tagline:** Fashion deserves a second life.

ReWear is a responsive, mobile-first C2C fashion recommerce web application built for India (INR `₹`). It brings editorial fashion presentation together with structured condition transparency, direct buyer-seller price negotiation, AI-assisted listing creation, and end-to-end order tracking.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, Framer Motion, Recharts
- **Forms & Validation:** React Hook Form + Zod
- **State & Persistence:** React Context + `localStorage` demo persistence + TanStack Query
- **Backend / Database (Modular):** Supabase (PostgreSQL, Auth, Storage, Realtime) with full SQL schema & RLS policies in [`supabase/migrations/001_initial_schema.sql`](supabase/migrations/001_initial_schema.sql)

---

## Getting Started

```bash
cd rewear
npm install
npm run dev
```

To build for production:

```bash
npm run build
```

### Environment Variables (Optional)

Copy `.env.example` to `.env` if you want to connect a live Supabase project:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

If omitted, ReWear automatically runs in **Local Demo Mode** with 22 seeded fashion listings, 5 demo users, 5 conversations, 5 offers, and 5 orders persisted in `localStorage`.

---

## Implemented Features

1. **Home / Discover (`/`)**: Editorial hero, 6 category cards, Trending Now, Recently Listed, Best Deals, Recommended for You, Popular Brands, location selector, and live search suggestions.
2. **Explore & Search (`/explore`)**: Search by keyword/brand/category, filter by category, condition (`LIKE_NEW`, `GOOD`, `USED`), max price, brand, size, sort by newest/popular/price, active filter chips, and recently viewed products.
3. **Product Details (`/product/:id`)**: Multi-image gallery, INR pricing & verified discount %, full Condition Transparency Report (fabric, colour, stitching, sole, defects, defect photos), seller card, Buy Now, Chat/Offer, Wishlist, Share, and Report Listing.
4. **Sell an Item (`/sell`) + Smart Seller AI**: 5-step listing wizard (Upload up to 8 photos with reorder & progress, Product Details, Condition & Defect Disclosure, Pricing with 8% fee & payout estimate, Review & Publish/Draft) paired with a modular Smart Seller AI panel (title, category, description, comparable pricing, missing-info checklist).
5. **Chat & Price Negotiation (`/chat`)**: 1-to-1 messaging, unread indicators, Offer creation, Counteroffers, Accept/Reject, and direct Checkout link on accepted offers.
6. **Checkout & Order Tracking (`/checkout/:productId`, `/orders`, `/orders/:orderId`)**: Indian delivery address validation, simulated demo payment flow, 5-step delivery timeline, seller tracking advancement, and buyer reviews.
7. **Profiles, Seller Analytics & Trust/Safety (`/profile`, `/auth`, `/support`)**: 1-click Demo Sign-In, Seller Listings management (`active`, `draft`, `paused`, `sold`), Recharts analytics dashboard, Report Listing/Conversation/Order, Block User, and Help & Support.

---

## Demo vs. Live Integrations

- **Authentication & Database:** Runs in Local Demo Mode with `localStorage` persistence unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured.
- **Payments & Shipping:** Simulated Demo Payment Flow and Demo Tracking Controls; no real payment gateway or courier API is charged or invoked.
- **Smart Seller AI:** Uses a deterministic rule-based heuristic + catalog comparison fallback when no external AI API key is configured.
