# VEDA ATELIER

**Spaces That Speak. Furniture That Feels.**  
An editorial, architecture-led furniture storefront built for the Indian residential market with INR (`₹`) pricing inclusive of 18% GST.

---

## Tech Stack

- **Framework:** Next.js 16.5 (App Router, Turbopack, Cache Components) + TypeScript (`strict`, `noImplicitAny`)
- **Styling & Motion:** Tailwind CSS v4 + Framer Motion + Lenis Smooth Scroll (`prefers-reduced-motion` aware)
- **Database:** Prisma ORM + SQLite for local dev (`prisma/schema.prisma` uses Postgres-ready relational types)
- **Auth & Security:** NextAuth v4 (`CredentialsProvider`, `bcryptjs` password hashing, `zod` input validation, sliding-window auth rate limiting, Next.js 16 `src/proxy.ts` + server/API role protection on `/admin`)
- **State & Payments:** Zustand (persisted Bag & Wishlist + authenticated DB sync) + Razorpay (`TEST MODE`)
- **3D / AR:** `@google/model-viewer` with a local self-contained binary glTF model (`public/models/demo-furniture.glb`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and set your `NEXTAUTH_SECRET`:
   ```bash
   cp .env.example .env
   ```

3. **Push Prisma schema & seed catalog (`data/products.json`):**
   ```bash
   npx prisma db push
   npx prisma db seed
   ```
   All product data lives in [`data/products.json`](data/products.json) and is idempotently seeded into SQLite via [`prisma/seed.ts`](prisma/seed.ts).

4. **Run locally:**
   ```bash
   npm run dev
   # or production mode:
   npm run build && npm run start
   ```

---

## Switching from SQLite to PostgreSQL

[`prisma/schema.prisma`](prisma/schema.prisma) uses standard Prisma types (`String`, `Int`, `Float`, `Boolean`, `DateTime`, `cuid()`) with no SQLite-only pragmas:

1. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`.
2. Update `DATABASE_URL` in `.env` to your PostgreSQL connection string.
3. Run `npx prisma db push` (or `npx prisma migrate deploy`) and `npx prisma db seed`.

---

## Demo vs Live

Every feature not connected to a live production service is transparently labeled **Demo** in the UI and documented below:

| Feature / Area | Mode | Behavior & Notes |
| --- | --- | --- |
| **Catalog, Cart, Wishlist, Orders, Inquiries & Newsletter** | **Live (Local SQLite)** | Persisted in `prisma/dev.db` via Prisma ORM and seeded from `data/products.json`. |
| **Client & Admin Authentication** | **Live (Local SQLite) + Demo Accounts** | Uses NextAuth Credentials, `bcryptjs`, and rate limiting. `/login` surfaces two seeded **Demo Accounts** (`aarav.mehta@example.in` customer, `curator@vedaatelier.in` admin) for evaluation. |
| **Checkout Payment (without Razorpay Test keys)** | **Demo** | When `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` are unset, checkout explicitly enters **Demo Payment Simulation** (`paymentMode: "DEMO"`, `paymentStatus: "DEMO_CONFIRMED"`). No live payment is ever faked. |
| **Checkout Payment (with `rzp_test_*` keys)** | **Razorpay TEST MODE** | When `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` are set in `.env`, orders use the official Razorpay SDK in **TEST MODE** with HMAC-SHA256 signature verification (`/api/checkout/verify`). |
| **3D / AR Spatial Preview** | **Demo** | Uses `@google/model-viewer` with a representative architectural `.glb` form (`public/models/demo-furniture.glb`) rather than per-SKU photogrammetry scans. Labeled `3D / AR Preview (Demo)` in UI. |
| **Bengaluru & Mumbai Salons / Concierge Desk** | **Demo** | Studio addresses and contact details on `/about`, `/contact`, and footer are labeled `(Demo)`; inquiries save locally to SQLite. |
| **Auth Rate Limiting** | **Local In-Memory** | Sliding-window rate limiter (`src/lib/rate-limit.ts`) protects single-instance local/dev auth routes; swap for Redis/Upstash in multi-instance production. |
