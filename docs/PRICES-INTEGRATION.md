# Catcha Prices — integration audit (Phase 0)

Audit of the existing Catcha repo against the market-data section. Named files, tables and columns rather than generalities.

This document is the decision log for `/prices`. The Market Trends slice ships on top of these calls.

---

## Existing card model

There is **no Postgres / Supabase schema in this repo**. The live app is a typed mock (`docs/APPLICATION_OVERVIEW.md`). Domain types live in `src/types/index.ts`.

**`Card`** (vault slab, not a catalogue print):

- `id`, `name`, `set` (free-text set name), `gradeCompany` (`PSA` | `CGC` | `BGS`), `grade` (number), `rarity`, `estimatedValueGBP`, `buybackOfferGBP`, `gradientFrom` / `gradientTo`, optional `imageUrl`, `serial`, `pulledAt`, `ownerId`, `status`.

Print identity, grader and grade are **columns on the same object**. There is no `print`, `set`, or `game` table. `Pack.universe` is `"pokemon" | "one-piece"` on sellable machines only (`src/types/index.ts`, `src/lib/mock/seed.ts`).

Catalogue of slabs Catcha “holds” is `SEED_CARDS` in `src/lib/mock/seed.ts` (~60 rows) plus `CARD_IMAGES` in `src/lib/mock/card-images.ts` (local `/public/cards/card-NNN.png`). There is **no canonical catalogue of prints that exist in the world**. No TCGPlayer / PSA cert / Pokémon TCG API id is stored.

**Recommendation:** introduce a namespaced prices catalogue (`print` / `set` / `game` / `market`) in `src/lib/prices/` and do **not** add a `printId` onto vault `Card` until a real DB migration exists. Unmatched vault items are the default. Do not guess-match seed cards to dummy prints.

---

## Marketplace overlap

- Listings: `Listing` in `src/types/index.ts` — `card`, `priceGBP`, `sellerUsername`, `listedAt`, `priceHistory: { date, priceGBP }[]`.
- Browse: `src/app/(shell)/marketplace/page.tsx` via `src/lib/api/listings.ts`.
- Detail: `src/app/(shell)/marketplace/[listingId]/page.tsx` — ask price, 30-day listing `priceHistory` sparkline (`src/components/sparkline.tsx`).

That sparkline is **listing ask history**, not comps. Catcha Prices owns recorded-sale history, confidence, and indices. Marketplace keeps the ask / buy path. Market Trends rows do not deep-link into listing detail (would mix surfaces). Later, market detail (Phase 6) may link *out* to live Catcha listings.

---

## Routing and chrome

- App Router, route groups `(shell)` and `(bare)` under `src/app/`.
- `(shell)/layout.tsx` is a **client** layout: always-on dark shell, TopBar, footer, mobile tabs. `fullBleed` currently includes home, machines, marketplace, collection, pulls, leaderboard — **extended to `/prices`**.
- TopBar (`src/components/shell.tsx`) is not session-gated for public links. Logged-out visitors get Trade / Collect / Trends. Collection is `auth: true`.
- No crawler redirect on public routes. `/prices` is public, server-rendered, indexable.
- **Collision:** nav label **Trends** previously pointed at `/leaderboard`. Prices takes `/prices` (not `/market`, which collides with marketplace). Trends now points at `/prices` when the flag is on; `/leaderboard` remains in the footer and hamburger.

---

## Rendering strategy

- Most product pages are `"use client"` with `useEffect` + `src/lib/api/*`.
- Next.js 16: pages are Server Components by default; `params` / `searchParams` are Promises (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/page.md`).
- `/prices` is an async Server Component (crawlable HTML). Filter chips are `<Link>`s (`?game=`), not client state.
- No ISR usage in the repo today. Dummy data is module-cached in process memory. When a live adapter exists, prefer ISR/revalidate on index and market pages.

Supabase is not wired; there is no server fetch-at-build against a database.

---

## Data access convention

- UI **must** import from `src/lib/api/*.ts` only (`docs/APPLICATION_OVERVIEW.md`).
- Mocks: `src/lib/mock/seed.ts` (immutable catalogue) + `src/lib/mock/db.ts` (localStorage `catcha-db-v1`).
- **Prices layer:** adapters `src/lib/prices/adapters/`, service `src/lib/prices/service/`, dummy generator `src/lib/prices/dummy/`. UI calls `src/lib/api/prices.ts`, which calls the service. HTTP duplicates sit at `/api/prices/*` for the contract in the build prompt.
- Dummy data is **not** written into `catcha-db-v1`. Teardown is a process restart.

---

## Charting

- Existing: `src/components/sparkline.tsx` (SVG, listing GBP series, client component because of currency).
- No Recharts / Chart.js / Lightweight Charts in `package.json`.
- **Decision:** SVG `TrendSparkline` in `src/components/prices/` for index and mover series. No new dependency. Sales-as-points charts wait for market detail (Phase 6).

---

## Feature flag

`NEXT_PUBLIC_PRICES_ENABLED`: `true` forces on, `false` forces off. Unset → on in development, **off in production**. Flag hides nav target (Trends falls back to leaderboard), 404s `/prices`, and 404s `/api/prices/*`.

---

## Decision log

1. **Route noun `/prices` not `/market` or `/trends`.** Marketplace already occupies “market”. Canonical URL is `/prices`. `/trends` and `/prices/movers` / `/prices/indices` redirect there until those templates exist. *Alternative:* `/trends` as canonical — collides with the prompt and with “Prices” as the section name.
2. **Do not extend vault `Card`.** Parallel catalogue in `lib/prices`. *Alternative:* nullable `printId` on `Card` now — no DB to migrate, would fake a FK in localStorage and touch the vault path.
3. **Listing `priceHistory` stays on marketplace.** Prices owns comps. *Alternative:* reuse listing history as comps — dishonest (asks ≠ sales).
4. **Nav label stays “Trends”.** Points at `/prices`. Leaderboard kept in footer. *Alternative:* rename nav to “Prices” — clearer, but the product chrome already says Trends.
5. **DummyAdapter only.** Same seed → same universe (`src/lib/prices/dummy/generate.ts`, seed `20260901`). *Alternative:* scrape live markets — out of scope and would ship fabricated figures as real.
6. **Server-render Market Trends.** Matches “public and crawlable”. *Alternative:* client fetch like marketplace — worse for SEO, against the prompt.
7. **No chart library.** SVG only. *Alternative:* add Recharts — banned unless Phase 0 approval; bundle already has a sparkline.
8. **Watermark.** Visible “Sample data” chip + copy that figures are generated. Dummy prices must not be screenshot as live.
9. **Mover threshold default 5 sales / 90d.** Visible on the page. Adjustable via `/api/prices/movers?minSaleCount=`.
10. **Index grid names.** Prompt’s four baskets (composite, Pokémon Vintage PSA 10, Pokémon Modern PSA 10, One Piece Alt Art PSA 10) plus Pokémon and One Piece category cards so the Alt.xyz six-up grid has Catcha universes, not sports.

---

## Gaps (not in this slice)

- Canonical `print` FK on vault items / additive SQL migrations (`prices_*`).
- Market detail, set pages, global market table, watchlist, search chrome, methodology page.
- Live `PriceDataAdapter`.
- Sales-as-points chart.
- Sitemap.xml generation (repo has `robots.ts` only).
