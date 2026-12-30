<div align="center">

# 🌿 ReWear — C2C Fashion Resale Marketplace

**Fashion deserves a second life.**

*A minimalist, mobile-first C2C fashion recommerce marketplace built for India (`₹` INR), combining editorial fashion discovery with condition transparency, direct price negotiation, AI-assisted listing creation, and end-to-end order tracking.*

[![React](https://img.shields.io/badge/React-19-25352B?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.x-65765A?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-B97850?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.x-25352B?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase Ready](https://img.shields.io/badge/Supabase-Ready-65765A?style=flat-square&logo=supabase&logoColor=white)](https://github.com/Pragna-10/RE-WEAR/blob/main/supabase/migrations/001_initial_schema.sql)

[Explore Features](#-core-screens--working-links) • [Tech Stack](#-tech-stack) • [Database Schema](#-database-schema--security) • [Run Locally](#-run-locally) • [Mobile Preview](#-mobile-preview) • [Demo Mode](#-demo-mode-vs-live-integrations)

</div>

---

## 📌 About

**ReWear** is a minimalist, mobile-first C2C fashion recommerce marketplace built for India (`₹` INR). It makes buying and selling pre-owned clothing, footwear, bags, watches, and vintage pieces as convenient, editorial, and trustworthy as shopping brand new—backed by transparent condition reports, direct INR price negotiation, AI-assisted listing creation, and end-to-end order tracking.

---

## ✨ Why ReWear?

Second-hand fashion often suffers from low buyer trust, cluttered UIs, and unstructured negotiation. **ReWear** brings the editorial clarity of modern fashion houses together with structured recommerce workflows:

- **Condition Transparency System:** Every listing includes a 3-grade rating (`Like New`, `Good`, `Used`) plus a detailed breakdown of fabric, colour fading, stitching, sole wear, and disclosed defects.
- **Direct Price Negotiation:** Built-in 1-to-1 chat with structured `Offer → Counteroffer → Accept/Decline` flows that link directly to checkout.
- **Smart Seller AI:** Guided 5-step listing wizard with an integrated AI assistant for title optimization, category/brand extraction, description generation, comparable INR pricing, and missing-info checks.
- **Zero-Friction Local Demo Mode:** Runs immediately with 22 seeded fashion products, 5 demo accounts, 5 conversations, 5 offers, and 5 tracked orders—no API keys required.

---

## 🧭 Core Screens & Working Links

| Screen | Route | Description | Source |
| :--- | :--- | :--- | :--- |
| **Home / Discover** | `/` | Editorial hero, 6 category cards, Trending Now, Recently Listed, Best Deals, Popular Brands, location filter | [`HomePage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/HomePage.tsx) |
| **Explore & Search** | `/explore` | Keyword/brand/category search, price slider, size/condition filters, sorting, active chips, recently viewed | [`ExplorePage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/ExplorePage.tsx) |
| **Product Details** | `/product/:id` | Multi-image gallery, INR pricing & discount %, Condition Transparency Report, Seller Card, Buy/Chat/Wishlist | [`ProductDetailsPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/ProductDetailsPage.tsx) |
| **Sell an Item + AI** | `/sell` | 5-step listing wizard (up to 8 photos, details, condition, pricing & 8% fee estimate, review) + Smart Seller AI | [`SellPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/SellPage.tsx) |
| **Chat & Negotiation** | `/chat` | 1-to-1 messaging, unread badges, offer/counteroffer lifecycle, direct checkout link, report & block | [`ChatPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/ChatPage.tsx) |
| **Checkout** | `/checkout/:productId` | Indian delivery address validation, shipping calculation, clearly labelled simulated demo payment | [`CheckoutPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/CheckoutPage.tsx) |
| **Orders & Tracking** | `/orders`, `/orders/:orderId` | Buyer/seller order tabs, 5-step delivery timeline, demo status progression, buyer reviews | [`OrderTrackingPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/OrderTrackingPage.tsx) |
| **Wishlist** | `/wishlist` | Saved items with graceful handling for sold/unavailable listings | [`WishlistPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/WishlistPage.tsx) |
| **Profile & Analytics** | `/profile` | 1-click demo switcher, Seller Listings (`active`/`draft`/`paused`/`sold`), Recharts analytics, settings | [`ProfilePage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/ProfilePage.tsx) |
| **Auth** | `/auth` | React Hook Form + Zod sign-in/registration + 1-click Demo Buyer & Seller login | [`AuthPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/AuthPage.tsx) |
| **Help, Trust & Safety** | `/support` | Condition grading guide, 48-hour dispute assistance, safe communication rules | [`SupportPage.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/pages/SupportPage.tsx) |

---

## 🛠 Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router, Framer Motion, Lucide React
- **Forms & Validation:** React Hook Form + Zod
- **Charts & Data:** Recharts, TanStack Query
- **State & Persistence:** Modular React Context + `localStorage` persistence ([`StoreContext.tsx`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/context/StoreContext.tsx))
- **AI Assistant:** Modular Smart Seller service with rule-based + catalog-comparison fallback ([`smartSellerAI.ts`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/services/smartSellerAI.ts))
- **Backend (Optional):** Supabase (PostgreSQL, Auth, Storage, Realtime) via [`supabaseClient.ts`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/services/supabaseClient.ts)

---

## 🗄 Database Schema & Security

The relational PostgreSQL schema and Row Level Security (RLS) policies are defined in [`supabase/migrations/001_initial_schema.sql`](https://github.com/Pragna-10/RE-WEAR/blob/main/supabase/migrations/001_initial_schema.sql):

- **Core Entities:** `users`, `products`, `product_images`, `product_condition_reports`, `wishlists`
- **Messaging & Offers:** `conversations`, `messages`, `offers`
- **Commerce & Trust:** `orders`, `order_tracking`, `reviews`, `safety_reports`, `blocked_users`
- **RLS Policies:** Sellers can only mutate their own listings; only conversation participants can read/send messages; only order participants can view order tracking.

---

## 🚀 Run Locally

```bash
git clone https://github.com/Pragna-10/RE-WEAR.git
cd RE-WEAR
npm install
npm run dev
```

Once started, open the app locally at **http://localhost:5173** (or **http://localhost:5174** if port 5173 is in use).

> **Windows PowerShell note:** If PowerShell blocks `npm.ps1` execution policies, use `npm.cmd install` and `npm.cmd run dev`.

### Available Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript type-checking (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the codebase |
| `npm run test` | Run Vitest unit tests |

---

## ✅ Verification & Test Results

Latest local verification on `main`:

- **Unit Tests (`npm run test` / `vitest run`):** `11 passed (11)` in [`src/lib/commerce.test.ts`](https://github.com/Pragna-10/RE-WEAR/blob/main/src/lib/commerce.test.ts) covering Indian phone/pincode validation, self-purchase blocking, shipping totals, offer negotiation lifecycle, and order tracking progression.
- **Linter (`npm run lint` / `oxlint`):** `0 errors` across 37 files (5 non-blocking warnings).
- **Production Build (`npm run build` / `tsc -b && vite build`):** Passed with route-level code-splitting (`index` chunk `391.18 kB` / `122.87 kB` gzip).

---

## 📱 Mobile Preview

1. **Browser DevTools:** Open the app, press `F12` → `Ctrl + Shift + M` (Toggle Device Toolbar), and select **iPhone 14 Pro** or **Pixel 7** to test the mobile bottom navigation bar and 2-column grid.
2. **Real Device on Same Wi-Fi:** Run `npm run dev -- --host` and open the printed **Network** URL on your phone.

---

## 🎭 Demo Mode vs. Live Integrations

- **Auth & Database:** Runs in Local Demo Mode (`localStorage`) when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are not set in `.env` (see [`.env.example`](https://github.com/Pragna-10/RE-WEAR/blob/main/.env.example)).
- **Payments & Shipping:** Uses a clearly labelled **Simulated Demo Payment Flow** and demo tracking controls—no real payment gateway or courier API is charged.
- **Smart Seller AI:** Uses deterministic rule-based heuristics and comparable catalog listings when no external LLM API key is configured.

---

<div align="center">

Built with care for circular fashion in India · [View Repository](https://github.com/Pragna-10/RE-WEAR)

</div>
