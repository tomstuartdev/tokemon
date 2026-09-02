# Catcha — Application Overview for Backend Work

> **Audience:** Claude / Cursor agents building the live backend.  
> **Current state:** Frontend-only Next.js app with a typed mock API layer. No real auth, payments, database, vault, or wallets yet.  
> **Goal of this doc:** Map what exists, where the swap boundary is, and which backend services are required to go live — without rewriting the UI.

---

## 1. Product (one paragraph)

Catcha is a tokenised Pokémon card platform. Users buy digital **Pokéballs** (packs), rip them in an animated reveal, and receive **tokenised cards** backed by real graded slabs held in a vault. Cards can be kept, sold back instantly (~85% of estimated value → balance credit), listed on a peer marketplace, or redeemed for physical shipping. There is also a consignment flow (“Submit my cards”), live pulls feed, events, and leaderboard.

**Stack today:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind 4 + Framer Motion + Zustand. Dev server conventionally on port **3001**.

---

## 2. Architecture as built

```
┌─────────────────────────────────────────────────────────────┐
│  UI (src/app/*, src/components/*)                           │
│  Server components by default; "use client" where needed    │
└──────────────────────────┬──────────────────────────────────┘
                           │ ALWAYS import from here
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  API boundary  src/lib/api/*.ts                             │
│  Typed async functions + artificial 200–600ms delay         │
│  ★ This is the only layer the UI should talk to             │
└──────────────────────────┬──────────────────────────────────┘
                           │ today
                           ▼
┌─────────────────────────────────────────────────────────────┐
│  Mock “backend”                                             │
│  • src/lib/mock/seed.ts     — catalogue (packs, cards, …)   │
│  • src/lib/mock/db.ts       — mutable state in localStorage │
│  • src/lib/store/session.ts — sessionStorage user session   │
└─────────────────────────────────────────────────────────────┘
```

**Going live = replace the mock implementations behind `src/lib/api/*` with real HTTP/Supabase/RPC calls that keep the same function signatures and return types.** Do not call `src/lib/mock/*` from components.

Canonical types live in `src/types/index.ts`. Extended mock-only types (`OwnedCard`, `BalanceTxn`) live in `src/lib/mock/db.ts` and should be promoted into `src/types` when the backend lands.

---

## 3. Route map

### Shell layout `(shell)` — sidebar + top bar + mobile tabs + footer

| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Home: hero carousel, Just Pulled, pack grid, stats | Public |
| `/pokeballs` | Pack shop + filters | Public |
| `/pokeballs/[slug]` | Pack detail, odds table, qty, Rip CTA | Public → auth at checkout |
| `/checkout` | Mock payment → creates order / buy listing | Required |
| `/pull/[pullId]` | Pull result + sell/keep/list/redeem fork + share | Public view; actions owner-only |
| `/marketplace` | Browse listings | Public |
| `/marketplace/[listingId]` | Listing detail, price history, buy | Public → auth at buy |
| `/collection` | Owned vault | Required |
| `/collection/[cardId]` | Owned card actions | Required |
| `/redeem/[cardId]` | 3-step physical redemption wizard | Required |
| `/account` | Profile / orders / balance / settings | Required |
| `/leaderboard` | Week / all-time ranks | Public |
| `/prices` | Market Trends: Catcha Indices + top rising/falling | Public |
| `/events/[slug]` | Event landing + notify | Public |
| `/pulls` | Live reverse-chron pull feed | Public |
| `/how-it-works` | Explainer + FAQ + odds links | Public |
| `/submit` | Consignment form + status tracker | Public (should gate later) |

### Bare layout `(bare)` — no sidebar

| Route | Purpose | Auth |
|-------|---------|------|
| `/auth` | Sign up / log in (mocked) | — |
| `/rip/[orderId]` | Full-screen rip animation | Required (order owner) |
| `/lp/[campaign]` | Campaign landing; `?ref=` through checkout | Public |

---

## 4. Domain models (must survive into backend)

Defined in `src/types/index.ts`:

| Entity | Role |
|--------|------|
| `Card` | Graded slab unit: name, set, grade company/grade, rarity, values, `serial`, `status`, optional `imageUrl` |
| `Pack` | Sellable Pokéball: slug, price, supply/remaining, **odds table**, topHits, gradients |
| `Pull` | Public feed event: user + card + pack + timestamp |
| `Listing` | Marketplace offer + 30d `priceHistory` |
| `Order` | `pack_purchase` \| `marketplace_buy` \| `buyback` \| `redemption` |
| `UserProfile` | id, username, email, `balanceGBP`, optional `avatarUrl`, optional `shippingAddress` |
| `RipState` | Per-order reveal queue: pre-rolled `cardIds`, `revealedCount`, `pullIds` |
| `CatchaEvent` | Timed pack drops |
| `Submission` | Consignment ref + stage pipeline |
| `LeaderboardEntry` / `HomeStats` | Aggregates |

**Card statuses:** `vaulted` → `listed` | `redemption_pending` → `shipped`.

**Rarity tiers:** `common` | `uncommon` | `rare` | `ultra` | `chase` (odds per pack must sum to 1).

---

## 5. API contract (swap surface)

All under `src/lib/api/`. Errors use `ApiError` (`not_found` | `unauthorized` | `payment_failed` | `invalid`).

### Auth — `auth.ts`
- `signUp({ username, email, password, dob })` — **must enforce 18+**
- `logIn({ email, password })`
- `getProfile()` → `UserProfile | null`
- `updateProfile({ username?, email?, avatarUrl?, shippingAddress? })`

### Packs — `packs.ts`
- `getPacks()` / `getPack(slug)`

### Orders — `orders.ts`
- `createPackOrder({ packSlug, qty, paymentMethod: "card"|"balance", cardNumber? })`
  - **Rolls rip results at order time** (see §6)
  - Declines mock card numbers ending in `0000`
  - Debits balance when `paymentMethod === "balance"`
- `getOrders()` / `getOrder(id)`

### Rip — `rip.ts`
- `getRip(orderId)` → `{ rip, pack, nextCard, revealedPulls }`
- `revealNext(orderId)` — vaults next pre-rolled card, creates `Pull`, advances `revealedCount`  
  **Never re-rolls.** Refreshing `/rip/[orderId]` must show the same card(s).

### Pulls — `pulls.ts`
- `getPulls({ packId?, chaseOnly?, limit? })`
- `getPull(id)`
- `injectRandomPull()` — **mock-only live feed injector**; replace with realtime (SSE/websocket/Supabase realtime) or drop from client

### Collection — `collection.ts`
- `getCollection()` / `getOwnedCard(id)`
- `sellBack(cardId)` → credit `buybackOfferGBP`, remove from vault, write txn + buyback order
- `listCard(cardId, priceGBP)` / `delistCard(cardId)`
- `redeemCard(cardId, address)` → `redemption_pending` + tracking ref + £14.99 shipping order
- `getTxns()` — balance ledger

### Listings — `listings.ts`
- `getListings(filters)` / `getListing(id)`
- `buyListing(id, "card"|"balance")` — transfer ownership, remove listing

### Community — `community.ts`
- `getLeaderboard("week"|"all")`
- `getEvents()` / `getEvent(slug)`
- `getHomeStats()`
- `createSubmission(cards)` / `getSubmission(ref)`

### Prices — `prices.ts` (Catcha Prices; UI never imports `src/lib/prices/*`)
- `getMarketTrends({ game?, minSaleCount? })` → envelope with `data_as_of`, Catcha Indices, rising/falling movers
- `getIndices()` / `getMovers({ game?, minSaleCount? })`
- HTTP twins: `GET /api/prices/trends`, `/api/prices/indices`, `/api/prices/movers`
- DummyAdapter behind `src/lib/prices/service/` — swap later without touching pages
- Flag: `NEXT_PUBLIC_PRICES_ENABLED` (on by default; set `false` to 404 `/prices` and `/api/prices/*`)

---

## 6. Critical business rules (backend must enforce)

1. **Provably fair rip:** Card selection uses pack odds **when the order is paid/created**, not when the animation plays. Persist the outcome (`RipState.cardIds` or equivalent) before redirecting to `/rip/[orderId]`.
2. **No re-roll on refresh:** `revealNext` only consumes the next queued id; it never samples again.
3. **Pool integrity (future):** When a chase/unique physical asset is pulled, remove it from remaining supply; decrement `totalRemaining`.
4. **Buyback rate:** ~85% of `estimatedValueGBP` (stored as `buybackOfferGBP`). Instant credit to `balanceGBP`.
5. **Marketplace fee:** UI assumes **5%** on sale (preview only today — fee settlement not implemented).
6. **Redemption:** £14.99 shipping, UK-first address, card leaves tradable vault (`redemption_pending` → `shipped`), token burned / retired.
7. **Age gate:** Signup DOB → reject under 18.
8. **Auth gates:** `/collection`, `/checkout`, `/account`, `/redeem/*`, rip ownership.
9. **Campaign attribution:** `/lp/[campaign]` → pack detail/checkout with `?ref=`; currently `console.log` only — needs analytics event store.
10. **Odds transparency:** Every pack must expose a published odds table; UI links from purchase CTAs.

---

## 7. Client state (what stays in the browser)

| Store / key | Purpose | Live replacement |
|-------------|---------|------------------|
| Zustand `useSession` + `sessionStorage` (`catcha-session`) | Mock logged-in user | Real session cookie / JWT; hydrate from `getProfile` |
| `localStorage` `catcha-db-v1` | Entire mutable mock DB | **Delete** — becomes Postgres/Supabase |
| `localStorage` `catcha-theme` | Light/dark preference | Keep client-side |
| `sessionStorage` `catcha-banner` | Announcement dismiss | Keep / optional user prefs |
| Zustand toasts | Ephemeral UI | Keep |

---

## 8. Seed / catalogue today

`src/lib/mock/seed.ts` + `src/lib/mock/card-images.ts` + `public/cards/*.png`:

- 9 packs (Pokemon 50 / 75 / 100 / 200 / 500 / 1000, One Piece 25 / 50 / 100)
- ~60 cards across rarities with GBP values and pack pool membership
- Seeded pulls, listings, leaderboard, 2 events
- Card art mirrored locally from Pokémon TCG image CDN (IP: prototype only — need licensed assets or licensed API for production)

**Backend needs a real catalogue service:** packs, card inventory / vault serials, odds configs, remaining counts, image URLs (CDN), estimated value feeds (manual or market oracle).

---

## 9. Backend services to build (recommended)

Priority order for “full mock journey goes live”:

### P0 — Must have for core journey
`lp → pack → signup → checkout → rip → sell-back → balance buys second pack → keep → collection → list`

| Service | Responsibility |
|---------|----------------|
| **Auth & identity** | Email/password (or magic link/OAuth), 18+ DOB check, session cookies, password hashing. Optional later: embedded wallet creation (UI already has “creating your vault wallet…” placeholder). |
| **Users & balances** | `profiles`, ledger of `balance_transactions`, atomic credit/debit |
| **Catalogue** | `packs`, `cards` (or `card_templates` + `vault_items`), odds JSON, remaining supply |
| **Orders & payments** | Create pack/marketplace orders; integrate **card payments** (Stripe etc.); balance path is internal ledger. Crypto checkout is UI-disabled (“coming soon”) — candidate for ICPay later |
| **Rip engine** | Server-side weighted draw at payment confirmation; persist outcomes; reveal endpoint is idempotent consume |
| **Vault / collection** | Ownership of vault serials; status machine; provenance |
| **Marketplace** | Listings CRUD, purchase with escrow or instant transfer, price history append, fee accounting |
| **Database** | Postgres (Supabase recommended — MCP already available in this Cursor workspace) |

### P1 — Needed for full product surface
| Service | Responsibility |
|---------|----------------|
| **Pulls feed** | Append-only public pulls; realtime fan-out for `/pulls` and Just Pulled ticker |
| **Redemption / logistics** | Address storage, shipping fee charge, tracking refs, ops webhook to mark `shipped` |
| **Consignment** | Submissions, photo uploads (object storage), status stages, admin tooling |
| **Events** | Schedule, pack association, email capture / notify |
| **Leaderboard & stats** | Materialized views or cron aggregates |
| **Media** | Host card images (S3/R2/Supabase Storage); stop depending on third-party TCG CDN for prod |
| **Analytics** | Campaign `ref`, funnel events |

### P2 — Trust, compliance, scale
| Service | Responsibility |
|---------|----------------|
| **Provable fairness / audit log** | Seed + VRF or commit-reveal; publish odds version per pack |
| **Physical vault ops** | Serial inventory sync, custody attestations, insurance metadata |
| **KYC / withdrawals** | When cashing out balance or high-value redemptions |
| **Admin CMS** | Pack CRUD, odds edits, listing moderation, consignment review |
| **Email / notifications** | Transactional (receipts, shipping), event “notify me” |
| **Wallets / on-chain** | If tokens become real NFTs; UI already assumes “vault wallet” metaphor |
| **Rate limiting & anti-bot** | Especially rip and checkout |

---

## 10. Suggested data tables (starting point)

```
users                 id, email, username, dob, password_hash, balance_gbp, created_at
packs                 id, slug, name, tagline, price_gbp, cards_per_pack, total_supply,
                      total_remaining, odds jsonb, hero_gradient, event_id, sold_out
card_templates        id, name, set, grade_company, grade, rarity, estimated_value_gbp,
                      buyback_offer_gbp, image_url, pack_pool slugs[]
vault_items           id, template_id, serial, owner_id, status, acquired_via, provenance,
                      acquired_at, tracking_ref
orders                id, user_id, type, amount_gbp, status, payment_provider_ref, qty, ref, created_at
rip_outcomes          order_id, pack_id, card_template_ids[], revealed_count
pulls                 id, user_id, vault_item_id, pack_id, pulled_at
listings              id, vault_item_id, seller_id, price_gbp, listed_at, active
listing_price_points  listing_id, date, price_gbp
balance_txns          id, user_id, label, amount_gbp, created_at
events                id, slug, name, description, starts_at, ends_at, status
event_packs           event_id, pack_id
submissions           id, ref, user_id, payload jsonb, stage, submitted_at
submission_assets     submission_id, storage_path
```

Indexes: `vault_items(owner_id, status)`, `listings(active, price)`, `pulls(pulled_at desc)`, `packs(slug)`.

**Transactions that must be atomic:** pack purchase + rip roll; sell-back; marketplace buy; list/delist; redeem.

---

## 11. Payment method matrix (UI already expects)

| Method | UI state | Backend |
|--------|----------|---------|
| Card | Default fake form; fail if number ends `0000` | Real PSP (Stripe PaymentIntents etc.) |
| Balance | Enabled if `balanceGBP >= total` | Ledger debit |
| Crypto | Disabled “coming soon” | Optional ICPay / on-chain later |

Checkout redirects pack buys to `/rip/[orderId]` after success.

---

## 12. Frontend swap checklist

When backend is ready:

1. Keep `src/lib/api/*.ts` **export names and TypeScript types** stable (or introduce thin adapters).
2. Move API implementations to server (`fetch` to Route Handlers / Edge Functions / Supabase client with RLS).
3. Delete or gate `src/lib/mock/db.ts` and seed-only client imports from pages that currently import `seed` directly (e.g. pack odds pool expansion, pull page pack lookup — those should go through the API).
4. Replace Zustand session with cookie session + `getProfile` on load.
5. Replace `injectRandomPull` with realtime subscription.
6. Ensure `/rip/[orderId]` is authorized to the purchasing user only.
7. Add `loading.tsx` / `error.tsx` where useful; UI already handles many local loading/empty/error states.

**Known UI → seed coupling to break:**
- `pokeballs/[slug]` imports `cardsInPool` from mock seed for odds expansion
- `pull/[pullId]` and `/pulls` import `PACKS` from seed for pack name lookup  
  → expose `getPackById` / embed pack summary on `Pull` from API.

---

## 13. Explicitly out of scope in the current frontend

- Real payments, real auth/wallets, Supabase wiring, on-chain minting
- KYC, email delivery, admin tooling
- Licensed commercial use of Pokémon card imagery (local `/public/cards` is prototype art)

---

## 14. Acceptance journey the backend must support end-to-end

1. Land on `/lp/pokemon-50` (or campaign slug)  
2. Open pack detail → see odds  
3. Sign up (18+) → checkout (card or later balance)  
4. Rip animation → same card on refresh  
5. Instant sell-back → balance credited  
6. Buy second pack with balance → rip → keep  
7. Visible in `/collection` → list on marketplace → appears in `/marketplace`

---

## 15. Key file index

| Path | Why it matters |
|------|----------------|
| `src/types/index.ts` | Shared domain types |
| `src/lib/api/prices.ts` | Catcha Prices UI boundary |
| `src/lib/prices/` | Adapters, dummy seed, service (not imported from pages) |
| `src/lib/mock/db.ts` | Current mutable state shape |
| `src/lib/mock/seed.ts` | Catalogue & generators |
| `src/lib/store/session.ts` | Client session mock |
| `src/app/(bare)/rip/[orderId]/page.tsx` | Rip UX; depends on pre-rolled outcomes |
| `src/app/(shell)/checkout/page.tsx` | Payment → order / listing buy |
| `src/app/(shell)/pull/[pullId]/page.tsx` | Post-pull decision fork |
| `public/cards/` | Local card art assets |
| `AGENTS.md` | Next.js version caveats for this repo |

---

## 16. Suggested implementation approach

1. Stand up **Supabase** (or equivalent): schema + RLS matching §10.  
2. Implement **auth** + profiles; point `src/lib/api/auth.ts` at it.  
3. Seed **packs/cards** from current mock catalogue (migrate `seed.ts` → SQL/seed script).  
4. Implement **orders + rip engine** (hardest correctness surface).  
5. Wire **Stripe** (or chosen PSP) into checkout; keep balance path.  
6. Collection + sell-back + list/delist.  
7. Marketplace buy.  
8. Pulls realtime, redemption, consignments, events, leaderboard.  
9. Strip mock localStorage; lock down RLS; add admin ops.

Preserve the API module façade so the existing UI continues to work with minimal page changes.
