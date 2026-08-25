# OnMyWay

India's all-in-one household services marketplace — book verified plumbers, electricians, tutors, cleaners, maids, drivers, and 30+ other services, one-off or recurring, from a single account.

> "Manage everything your household needs from one platform" — not "find a plumber."

---

## 1. What was built

A working, database-backed marketplace covering the Phase 1 scope end to end:

- **Marketing site** — homepage with hero search, a fully data-driven category grid (categories/services come from Postgres, not hard-coded), how-it-works, trust section.
- **Auth & RBAC** — email/password auth (NextAuth + bcrypt), three roles (`CUSTOMER`, `PROVIDER`, `ADMIN`), server-side route guards (`requireRole`) plus edge middleware for fast redirects.
- **Search & discovery** — `/services` with category, city, price, rating, verified-only filters, and **category-specific dynamic filters** (e.g. Class/Board/Subject for tutors, Frequency for newspaper delivery) generated from each service's field schema.
- **Provider profiles** — ratings, verification badge, service area, pricing, reviews, portfolio-ready.
- **Booking engine** — 4-step booking wizard (date/time → address → dynamic fields → review & confirm), quote-based and fixed-price flows, full status lifecycle (`REQUESTED → ACCEPTED → IN_PROGRESS → COMPLETED`, plus cancel/reject/dispute).
- **Recurring services** — `RecurringBooking` (the schedule) + `Subscription` (the billing wrapper) power "My Active Services" on the customer dashboard.
- **Payments architecture** — gateway-agnostic `PaymentGatewayAdapter` interface with a working `MockPaymentGateway`; swapping in Razorpay/Cashfree/PhonePe/Stripe touches one factory function, nothing else.
- **Commission engine** — configurable `Commission` table with `PROVIDER > CATEGORY > GLOBAL` precedence, resolved at booking-completion time. Nothing is hard-coded.
- **KYC workflow** — provider submits ID + bank details (AES-256-GCM encrypted at rest, only last-4 ever exposed) → `PENDING/UNDER_REVIEW` → admin approves/rejects → provider gets a verified badge.
- **Reviews & trust** — one review per completed booking (DB-enforced via a unique constraint on `bookingId`), provider ratings recompute automatically, providers can respond to reviews.
- **Three role-specific dashboards** — see section 6.
- **Notifications** — centralized `notify()` writes an in-app `Notification` row on every booking/payment/KYC/review event; swappable for real email/SMS/WhatsApp via `NOTIFICATION_PROVIDER`.
- **Seed data** — 8 cities, 12 categories with 40+ services, 8 customers, 12 providers (mixed KYC states), 40+ bookings across every status, reviews, payments, invoices, 3 active subscriptions, a support ticket, and a dispute — so every dashboard is populated on first run.

~114 TypeScript/TSX source files, fully typed, zero `any` outside the seed script's array accumulators.

---

## 2. Architecture

```
Browser
  │
  ▼
Next.js 14 (App Router) ── React Server Components for data-heavy pages
  │                          Client Components only where interactive
  ▼
Route handlers (src/app/api/**)  ──  the only place that talks to Prisma for writes
  │
  ▼
lib layer (src/lib/**)  ──  commission engine, payment/notification abstractions,
  │                          rbac guards, validation (zod), rate limiting, encryption
  ▼
Prisma ORM  ──  PostgreSQL
```

Design decisions worth knowing:

- **Server Components by default.** Every dashboard/search/profile page fetches data directly with Prisma in an `async` server component — no client-side data-fetching library, no loading spinners for initial paint. Interactivity (forms, wizards, filters) is isolated into small `"use client"` components that call the API routes.
- **Server-side authorization is the real gate.** `middleware.ts` redirects fast for UX, but every layout/page also calls `requireRole()` and every API route calls `getSession()` — middleware alone is bypassable by hitting an API route directly, so it's never trusted as the only check.
- **The service catalog is fully data-driven.** `ServiceCategory → Service` with a JSON `fieldsSchema` on `Service` (e.g. `[{key:"class", label:"Class", type:"select", options:[...], filterable:true}]`). The booking form renders these dynamically; `ProviderService.attributes` stores the provider's own values for the same keys, which is what lets search filter tutors by class/board or electricians by service type — **without a schema migration per category**.
- **Money flows through one path.** `resolveCommissionPct()` → `splitCommission()` → `Invoice` + `Transaction` (immutable ledger) on every completed booking. Admins change rates in `/admin/commission`; nothing is recalculated by hand elsewhere.
- **Payments and notifications are behind interfaces**, not concrete SDK calls, specifically so a real Indian gateway/SMS provider can be dropped in later without touching booking/refund/notify call sites.

---

## 3. Database schema

40 Prisma models. The important relationships:

```
User (auth identity) ─┬─ Customer ─┬─ Address[]
                       │            ├─ Booking[] / RecurringBooking[] / Subscription[]
                       │            ├─ Review[] (given) / SavedProvider[]
                       │            └─ SupportTicket[] / Dispute[] (raised)
                       ├─ Provider ─┬─ ProviderService[] (catalog + own pricing/attributes)
                       │            ├─ ServiceArea[] / ProviderAvailability[] / ProviderTimeOff[]
                       │            ├─ KYC (1:1) / Document[]
                       │            ├─ Booking[] / Payout[] / Review[] (received)
                       │            └─ CustomerReview[] (given)
                       └─ Admin ─── Role → Permission (RBAC), KYC reviews, Dispute resolutions

ServiceCategory (self-referencing tree) → Service (fieldsSchema JSON) → ProviderService

Booking ─┬─ BookingItem[] / BookingQuote[] (quote-based services)
         ├─ Payment (1:1) → Invoice (1:1) → Transaction[] (ledger)
         ├─ Review (1:1, unique bookingId) / CustomerReview (1:1)
         ├─ Conversation (1:1) → Message[]
         └─ Dispute[]

RecurringBooking (the schedule: frequency, days, time) ── Subscription (1:1, the billing wrapper)

Commission (scope: GLOBAL | CATEGORY | PROVIDER | PROMOTIONAL, precedence-resolved)
AuditLog / RiskFlag ── security & fraud trail
```

See `prisma/schema.prisma` for the full definitions — every model has inline comments explaining non-obvious choices (e.g. why `RecurringBooking` and `Subscription` are separate models, why `ProviderService.attributes` exists).

---

## 4. Folder structure

```
prisma/
  schema.prisma          40-model schema
  seed.ts                 realistic Indian demo data (idempotent — wipes & recreates)

src/
  app/
    page.tsx               landing page
    login/, signup/, provider/signup/
    services/               search & filters
    providers/[providerId]/ provider profile
    book/[providerId]/[providerServiceId]/  booking wizard
    customer/               customer dashboard (layout + 8 subpages)
    provider/
      (dashboard)/          provider dashboard — route GROUP so /provider/signup
                             (public) isn't wrapped by the auth-gated dashboard layout
      signup/                provider onboarding (public)
    admin/                  admin command center (layout + 9 subpages)
    api/                    route handlers — the only write path to the DB
  components/
    ui/                     button, card, badge, input, avatar, rating, status badges…
    layout/                 navbar, footer, dashboard-shell (shared sidebar for all 3 portals)
    marketing/, search/, booking/, address/, support/, provider/, admin/, charts/
  lib/
    prisma.ts               singleton client
    auth.ts                 NextAuth config
    rbac.ts                 requireRole() / getSession()
    commission.ts            resolveCommissionPct(), splitCommission()
    dynamic-fields.ts        shared type for Service.fieldsSchema / ProviderService.attributes
    search.ts                search query builder
    provider-metrics.ts, admin-metrics.ts   dashboard KPI aggregation
    payments/                PaymentGatewayAdapter interface + MockPaymentGateway
    notifications/           notify() + channel abstraction
    security/encryption.ts   AES-256-GCM field encryption for KYC/bank data
    validations/             zod schemas
    rate-limit.ts            in-memory sliding-window limiter
  middleware.ts              edge-level route protection (UX layer, not the real gate)
```

---

## 5. How authentication works

- **NextAuth v4, Credentials provider, JWT sessions.** Passwords are hashed with bcrypt (cost 10-12).
- On login, the JWT/session carries `role` plus the relevant `customerId` / `providerId` / `adminId` so pages and API routes never have to do an extra lookup to know "who is this and what can they touch."
- **Two layers of protection:**
  1. `middleware.ts` — redirects unauthenticated/wrong-role users before a page renders. Uses a path allowlist so `/provider/signup` stays public while everything else under `/provider/*` requires a `PROVIDER` session.
  2. `requireRole()` (server-side, in every dashboard layout and sensitive page) and `getSession()` checks inside every API route — this is the layer that actually matters, since middleware can't protect direct API calls.
- Registration (`/api/auth/register`) is rate-limited per IP and validates input with zod before touching the database.

---

## 6. How booking works

1. Customer picks a service on a provider's profile → `/book/[providerId]/[providerServiceId]`.
2. A 4-step client wizard collects date/time, address (existing or new), the service's dynamic fields + instructions, then shows a price summary.
3. `POST /api/bookings` re-validates everything server-side (never trusts client-supplied price or ownership), resolves the commission rate, creates the `Booking`, and — for fixed-price services — a `PENDING` `Payment` via the mock gateway.
4. The provider is notified (`notify()`) and sees the request on `/provider/jobs`.
5. Provider **accepts/rejects** (`PATCH /api/bookings/[id]` with `action`) → **starts** → **completes**. On completion: commission is split, an `Invoice` is generated, a `Transaction` ledger row is written, and `Provider.completedJobs` increments — all in one Prisma transaction.
6. Customer can then leave a **review** (`POST /api/reviews`), which is blocked unless the booking is `COMPLETED` and unreviewed (enforced by a unique constraint on `Review.bookingId`, not just application logic).
7. Quote-based services (photographer, interior design, pack & move) skip payment creation and go through `PENDING_CONFIRMATION` instead — the `BookingQuote` model is ready for multi-provider quote responses (Phase 2 UI).

---

## 7. How providers work

- Sign up at `/provider/signup` → creates a `User` + `Provider` + one starter `ProviderService` for the chosen category.
- **KYC** (`/provider/kyc`): submits legal name, ID type/number, bank details. ID and bank account numbers are AES-256-GCM encrypted (`src/lib/security/encryption.ts`) before hitting the database — only the last 4 digits are ever stored in plaintext and shown, including to admins. Status flows `NOT_SUBMITTED → UNDER_REVIEW → VERIFIED/REJECTED`, reviewed from `/admin/kyc`.
- **Services & pricing** (`/provider/services`): add any service from the global catalog, set your own price, pause/resume without deleting.
- **Availability** (`/provider/availability`): weekly hour grid, persisted to `ProviderAvailability`.
- **Jobs** (`/provider/jobs`): accept/reject/start/complete bookings.
- **Earnings** (`/provider/earnings`): 6-month trend chart + a real "available balance" (completed-booking earnings minus already-requested payouts) with a working withdrawal request that creates a `Payout` row.
- **Overview KPIs** are computed live in `src/lib/provider-metrics.ts` — today/week/month earnings, acceptance rate, repeat customers, rating — not stored counters that can drift out of sync.

---

## 8. How commissions work

- `Commission` rows have a `scope` (`GLOBAL` | `CATEGORY` | `PROVIDER` | `PROMOTIONAL`), an optional `categoryId`/`providerId`, and a `percentage`.
- `resolveCommissionPct({ providerId, categoryId })` checks **provider-specific → category-specific → global**, in that order, and falls back to `DEFAULT_PLATFORM_COMMISSION_PCT` from `.env` only if an admin hasn't configured anything yet.
- Percentage is captured on the `Booking` at creation time (`commissionPct`) so historical bookings aren't affected retroactively when an admin changes a rate.
- Admins manage rules at `/admin/commission` — e.g. the seed data sets a 15% global default and a 10% rate for the Education category to make tutoring more attractive to providers.

---

## 9. Running it locally

### Prerequisites
- Node.js 20+
- Docker (for local Postgres) — or point `DATABASE_URL` at any Postgres instance you already have

### Setup

```bash
npm install
cp .env.example .env          # defaults already match docker-compose.yml
docker compose up -d          # starts Postgres on localhost:5432
npm run db:push               # applies the schema (no migration history needed for a fresh DB)
npm run db:seed                # realistic Indian demo data
npm run dev                    # http://localhost:3000
```

For a real migration history instead of `db:push` (recommended once the schema stabilizes):
```bash
npm run db:migrate -- --name init
```

### Demo accounts (all password `Password123`)

| Role | Email |
|---|---|
| Admin | `admin@onmyway.in` |
| Customer | `priya@example.com` (7 more seeded — see `prisma/seed.ts`) |
| Provider (verified) | `ravi.electrician@example.com` |
| Provider (KYC pending) | `ramesh.cook@example.com` |
| Provider (not submitted) | `karan.laptop@example.com` |

### Other scripts
```bash
npm run db:studio    # Prisma Studio — browse/edit data visually
npm run typecheck     # tsc --noEmit
npm run build         # production build (also runs prisma generate)
```

---

## 10. What remains for production

**Must-do before real users/money touch it:**
- Swap `MockPaymentGateway` for a real adapter (Razorpay is the natural first pick for India) — the interface is ready in `src/lib/payments/types.ts`.
- Move file uploads (KYC docs, work photos) off local disk to real S3-compatible storage — `STORAGE_PROVIDER=s3` env vars are already defined but unused.
- Set a real `ENCRYPTION_KEY` (32-byte, base64) in production — the code refuses to boot without one outside development.
- Wire `NOTIFICATION_PROVIDER` to real email/SMS/WhatsApp (Twilio/MSG91/WhatsApp Business API) — currently logs to console.
- Swap the in-memory rate limiter for Redis if deploying more than one instance.
- Add a real migration history (`prisma migrate`) instead of `db push` before the first production deploy.
- Restrict `NEXTAUTH_SECRET` rotation, add CSRF review for any form that doesn't go through NextAuth's built-in protections, and run a proper security review (rate limiting on all mutation routes, not just register/booking).

**Explicitly deferred (marked "Phase 2" in the UI itself, not silently missing):**
- Customer self-serve subscription management (pause/change frequency/swap provider) — `RecurringBooking`/`Subscription` models support it, no UI yet.
- In-app chat (`Conversation`/`Message` models exist, unused).
- Coupons UI, granular admin roles UI (`Role`/`Permission` tables exist, unused by any screen).
- Full profile editing (bio, portfolio photos, household members) for customers/providers.
- Multi-provider quote responses UI for quote-based services (`BookingQuote` model exists).

**Phase 3 (per the original brief, intentionally not attempted):**
- AI-powered natural-language search ("my AC is making a weird noise…") and the AI home assistant. The catalog's `fieldsSchema` design and the `search.ts` query builder are the foundation an LLM-based query parser would sit in front of.

---

## 11. Recommended next steps

1. Get a Razorpay test account and implement `RazorpayGateway` against the existing interface — this unblocks real payment testing.
2. Build the subscription self-serve screen; it's the highest-value Phase 2 item since recurring services are core to the product vision.
3. Add Playwright/Vitest coverage for the booking lifecycle and commission math before adding more write paths.
4. Move commission/rate-limit config to a proper admin-editable settings table instead of `.env` defaults, so ops doesn't need a deploy to tune the platform.
5. Add full-text search (Postgres `tsvector` or a hosted search service) once the catalog is large enough that `contains` queries in `src/lib/search.ts` stop being fast enough.
