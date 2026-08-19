# Catcha UX pattern audit

Phase 0 survey against **Catcha — UX/UI Patterns Report** (19 August 2026).  
Repo state as of this document. No code changes in this phase.

---

## A. Route and component inventory

Buyer-loop surfaces only. Shell chrome (`AnnouncementBanner`, `TopBar`, `Sidebar`, `Footer`, `MobileTabBar` from `src/components/shell.tsx`) wraps all `(shell)` routes.

| Route | Role | Primary components / modules |
|---|---|---|
| `/` | Storefront home | `HeroCarousel`, `PackArt`, `PackTile`, `PullTicker`, `StatStrip`, `CardSlab` |
| `/pokeballs` | Pack catalogue | `PackTile`, filters, `EmptyState` |
| `/pokeballs/[slug]` | Pack detail + pre-purchase odds | `PackArt`, `OddsTable`, `CardSlab` (top hits), `PullTicker`, qty / CTA → checkout or auth |
| `/checkout` | Purchase | `PackArt` / `CardSlab`, pay method (card / balance / crypto), `createPackOrder` → `/rip/[orderId]` |
| `/rip/[orderId]` | Reveal choreography | `PackCarousel`, `FoilPack`, `CardSlab`, `PriceTag`, `ParticleBurst` (inline), stages idle → tearing → revealing → result |
| `/pull/[pullId]` | Post-reveal fork + share | `CardSlab`, sell / list / redeem CTAs, `ConfirmModal`, `ShareCardGenerator` |
| `/pulls` | Pull history feed | pull list + money formatting |
| `/collection` | Vault grid | `CardSlab`, `PriceTag`, portfolio value + balance strip, filters, `EmptyState` |
| `/collection/[cardId]` | Owned card detail | `CardSlab`, buyback / list / redeem, `ConfirmModal` |
| `/redeem/[cardId]` | Redemption ceremony | multi-step Confirm → Shipping → Review; fee + timeline; burn-to-redeem copy |
| `/auth` | Onboarding | email signup/login; visible “secure custody” wallet step on signup |
| `/events/[slug]` | Drop / timed event | `CountdownTimer`, `holo-foil` hero, `PackTile`, notify-me form, top pulls by value |
| `/how-it-works` | Education / trust | step copy, FAQ, `holo-foil` CTA band |
| `/account` | Balance / ledger | balance, transaction types incl. buyback |
| `/marketplace`, `/marketplace/[listingId]` | Secondary (adjacent) | `CardSlab`, buy flow via checkout |
| `/lp/[campaign]` | Marketing LP | feature bullets, pack CTA, campaign ref into checkout |
| `/submit` | Seller intake (adjacent) | submit flow; **casino-register copy present** |
| `/leaderboard` | Social proof (adjacent) | rankings |
| `/investors/*` | Investor dataroom (out of buyer loop) | separate visual system; register hits noted under §C for Phase 1 scope decision |

Supporting libs: `src/lib/api/{packs,orders,rip,collection,auth,pulls,community,listings}.ts`, `src/lib/mock/seed.ts`, `src/lib/store/session.ts`, `src/lib/use-money.ts`, `src/components/{pack,pack-carousel,foil-pack,card-slab,pull-ticker,live-rip-ticker,share-card,price-tag,misc}.tsx`.

---

## B. Seventeen-row pattern table

| Pattern | Disposition (from report) | Current state | Gap | Files affected | Phase |
|---|---|---|---|---|---|
| F1 Pre-purchase odds disclosure | Replicate | partial | Tier-level `OddsTable`, not Courtyard every-card rows (image, grade, prob to 2dp, value) rarest-first; chase not merchandising-first in panel; no client `oddsVersion` shared with roll engine; panel open not recorded on purchase event; counsel-marked copy absent | `src/components/pack.tsx` (`OddsTable`), `src/app/(shell)/pokeballs/[slug]/page.tsx`, `src/types/index.ts`, `src/lib/mock/seed.ts`, `src/lib/api/orders.ts`, checkout / order event path | 2 |
| F2 Staged reveal choreography | Adapt | partial | Three-beat tear → flip → payoff exists; rarity-gated glow/particles; reduced-motion path present. Missing skip/fast preference; shareable summary is on `/pull` not a chrome-free end screen on rip. Carousel `spinBy` / Shuffle is pack selection, not a candidate-outcome reel — rename for L4 hygiene. No near-miss over unselected pool (already correct) | `src/app/(bare)/rip/[orderId]/page.tsx`, `src/components/pack-carousel.tsx`, `src/components/foil-pack.tsx`, `src/components/share-card.tsx` | 3 |
| F3 Post-reveal fork | Replicate | partial | Keep / instant sell (concrete £) / redeem present; also list-on-marketplace. No jurisdiction `buybackEnabled: false` two-option layout or snapshot. Re-entry CTA uses “Re-roll” not “Rip another”; balance not paired on fork | `src/app/(shell)/pull/[pullId]/page.tsx`, jurisdiction config (new), tests | 4 |
| F4 Vault-by-default, redemption as ceremony | Replicate | partial | Vault default + multi-step redeem with fee (£14.99) and 5–10 day timeline and burn semantic. Toko not named on vault/redeem buyer surfaces; fee/timeline may be placeholders needing confirmation; vault trust strip incomplete (see L2) | `src/app/(shell)/collection/*`, `src/app/(shell)/redeem/[cardId]/page.tsx`, `src/lib/api/collection.ts` | 5 |
| F5 Drops as timed events | Replicate | partial | Events with real `endsAt`/`startsAt`, countdown, notify-me, no queue. Light form incomplete: depleting supply is on pack tiles, not tightly bound as drop UI; genesis-as-marketing-event treatment thin | `src/app/(shell)/events/[slug]/page.tsx`, `src/components/misc.tsx` (`CountdownTimer`), `src/lib/mock/seed.ts` | 7 |
| F6 Live pull ticker | Adapt | partial | `PullTicker` / `LiveRipTicker` from mock pulls (honest seed). No configurable high-value emphasis ratio. Events page sorts/surfaces top pulls by value only — slot-machine presentation risk | `src/components/pull-ticker.tsx`, `src/components/live-rip-ticker.tsx`, `src/app/(shell)/events/[slug]/page.tsx` | 6 |
| F7 Custody-invisible onboarding | Replicate | partial | Email auth + session balance. Signup shows visible wallet/custody step; checkout offers crypto pay. Pre-funded balance exists in mock session; icpay card-first not fully productised | `src/app/(bare)/auth/page.tsx`, `src/app/(shell)/checkout/page.tsx`, session/auth APIs | 7 |
| F8 Collection as portfolio | Adapt | partial | Cards-first grid with per-card values; portfolio value + balance cards. Missing cost basis and change; strip reads as twin metric cards more than compact showcase header | `src/app/(shell)/collection/page.tsx` | 6 |
| L1 Hobby lexicon | Replicate | partial | Rip / pull / chase / vault / redeem language widely used. No `LEXICON` / `REGISTER` constant; redeem vs “ship it” unset; some off-lexicon CTAs (“Re-roll”, “Browse Pokéballs”) | `lib/copy/register.ts` (new), app-wide copy | 1, 7 |
| L2 Four-part trust formula | Replicate | partial | Graders named (PSA/CGC/BGS); insurance mentioned; “secure custody” without naming Toko on pack/vault/how-it-works; transparency-as-brand-value on pack pages weak | pack detail, collection, how-it-works, onboarding, LP | 6 |
| L3 Imperative CTA grammar | Replicate | partial | Mix of good (`Sell for £X`) and weak (percentage “85%”, “Re-roll”, generic browse). Empty states mostly invitations | pull, collection, how-it-works, LP, pack CTAs | 7 |
| L4 Casino register | Refuse | present — conflicts | Buyer-facing: “cash out”, “Payout terms”, “Re-roll”. Investor content: “Winning…”, “winners”, “payout”. No `BANNED_REGISTER` lint | see §C | 1 |
| S1 Rarity colour code | Replicate | present — conflicts | CSS vars exist but scale is grey → **green** → blue → purple → gold; report requires grey → blue → purple → **pink** → gold. `share-card.tsx` keeps local hex fallbacks | `src/app/globals.css`, `src/components/card-slab.tsx`, `src/components/share-card.tsx`, consumers | 1 |
| S2 Slab as hero object | Replicate | partial | `CardSlab` straight-on, grade bar, hover tilt, front-ish presentation. No front/back toggle; imagery mix of TCG URLs and gradients; no `docs/card-imagery-spec.md` | `src/components/card-slab.tsx`, imagery pipeline docs | 8 |
| S3 Foil, glow and particle grammar | Adapt | present — conflicts | Reveal particles + rarity glow OK in spirit. `CardSlab` glow defaults **on**; `holo-foil` on how-it-works and events heroes (interface chrome). Motion tokens not centralised | `card-slab.tsx`, `globals.css`, `how-it-works/page.tsx`, `events/[slug]/page.tsx`, rip page | 8 (tokens in 1) |
| S4 Value labels as ambient texture | Replicate | partial | `useMoney` / `PriceTag` / `font-mono` classes used widely, but `--font-display` / `--font-mono` both alias body Google Sans — not three distinct voices; no `<Money>` primitive | `src/app/layout.tsx`, `globals.css`, new `Money` component, money call sites | 1 |
| S5 Scarcity and urgency | Adapt | partial | Event countdowns require `target` ISO; pack remaining counters real in mock. No evergreen timer found. Continuously available packs correctly lack countdown. Need hard guarantee that countdown cannot render without DB end timestamp | `CountdownTimer`, events, packs | 8 |

---

## C. Conflicts list (Phase 1 / Phase 9 checklist)

Refused or explicitly adapted-away instances already in the tree. Line numbers as of this audit.

### C.1 Casino register (L4 Refuse)

| File | Line | Match / note |
|---|---|---|
| `src/app/(shell)/submit/page.tsx` | 105 | “…or **cash out** to buyers worldwide.” |
| `src/app/(shell)/submit/page.tsx` | 123–126 | Section “**Payout** terms” / `aria-label="Payout terms"` |
| `src/app/(shell)/pull/[pullId]/page.tsx` | 90 | Toast action “**Re-roll**: open another pack?” (gambling-adjacent; replace with “Rip another”) |
| `src/content/investors/sections/05-market.tsx` | 168 | “**Winning** that cohort…” |
| `src/content/investors/sections/05-market.tsx` | 202–210 | `id="winners"` / “Likely **winners** earn trust…” |
| `src/content/investors/sections/03-product.tsx` | 110 | “expected **payout**” |
| `src/content/investors/sections/04-financials.tsx` | 43 | hint “After COGS / **payout**” |

**Scope question:** whether investor dataroom copy is in `lint:copy` scope (see §D). Buyer-loop hits must be cleared in Phase 1 regardless.

### C.2 Reel / spinner / near-miss (F2 Refuse)

| File | Line | Note |
|---|---|---|
| — | — | **No decelerating outcome reel** found. Rip path reveals the payment-time pull only (`revealNext`); does not animate through candidate pool. |
| `src/components/pack-carousel.tsx` | 66–91, 257–258 | `spinBy` + “Shuffle” — pack-picker motion, not near-miss. Flag for rename / copy hygiene in Phase 3 so “spin” does not appear in product vocabulary. |
| `src/components/misc.tsx` | 16 | `animate-spin` on loading Pokéball — loading indicator only; not a reveal spinner. Treat as **false positive** for F2 refuse (may need `// register-ok` if lint catches “spin” in class names — prefer linting string literals / copy modules only). |

### C.3 Percentage money CTAs (L3 / F3)

| File | Line | Note |
|---|---|---|
| `src/app/(shell)/how-it-works/page.tsx` | 23 | “sell it back instantly at **85%** of estimated value” |
| `src/app/(shell)/how-it-works/page.tsx` | 42 | FAQ “roughly **85%** of estimated market value” |
| `src/app/(bare)/lp/[campaign]/page.tsx` | 177 | “Sell back instantly at **85%** of value” |

(Post-reveal sell buttons already show concrete amounts — keep that pattern.)

### C.4 Glow / foil on interface chrome (S3 Adapt)

| File | Line | Note |
|---|---|---|
| `src/components/card-slab.tsx` | 38, 64–67 | `glow = true` by default on general slabs |
| `src/app/(shell)/how-it-works/page.tsx` | 115 | `holo-foil` on page hero/CTA band |
| `src/app/(shell)/events/[slug]/page.tsx` | 67 | `holo-foil` on event hero chrome |

Reveal-gated glow/particles on `src/app/(bare)/rip/[orderId]/page.tsx` (≈217–237, `ParticleBurst`) are **in-policy** for S3 adapt if chrome elsewhere is quieted.

### C.5 Rarity scale divergence (S1)

| File | Line | Note |
|---|---|---|
| `src/app/globals.css` | 30–34 | `--rarity-uncommon: #4a9e7f` (green); no pink tier; chase gold OK |
| `src/components/share-card.tsx` | 47–51 | Local hex map duplicating (and baking in) the divergent scale |

### C.6 Synthetic / high-value-only urgency or social proof (F6 / S5)

| File | Line | Note |
|---|---|---|
| `src/app/(shell)/events/[slug]/page.tsx` | 36–40 | Top pulls sorted by `estimatedValueGBP` descending — high-value-only emphasis |
| — | — | No evergreen countdown without timestamp found; `CountdownTimer` requires `target` |

### C.7 Trust / custody naming (L2 gap, not refuse)

| File | Line | Note |
|---|---|---|
| `src/app/(shell)/how-it-works/page.tsx` | 30 | “Catcha's insured vault” — no Toko |
| `src/app/(bare)/lp/[campaign]/page.tsx` | 175 | “secure custody” — no Toko |
| `src/app/(bare)/auth/page.tsx` | 78 | “Setting up secure custody…” — visible custody step + unnamed custodian |

---

## D. Open questions

From the report (founder decisions):

1. **Premium ↔ arcade spectrum** — governs F2 intensity, S3 particle/glow ceiling, and L1 register (`redeem` vs `ship it`). Phase 1 will default `REGISTER = 'premium'` pending decision; confirm or override before Phase 3/7/8 polish.
2. **L4 copy style guide** — Phase 1 encodes `BANNED_REGISTER` / `LEXICON` from the report. Confirm whether investor dataroom (`src/content/investors/**`) is in lint scope or exempt via `// register-ok` / path ignore.

Additional blockers found in this survey:

3. **Odds versioning for F1** — Client/pack types expose `pack.odds` as tier probabilities only; `orders.ts` rolls from that same array, but there is **no versioned odds record id** shared with the UI. Per standing rules: if F1 requires a versioned odds record the engine reads, that is a **data problem** — confirm schema plan before Phase 2 implementation, or approve displaying the current `pack.odds` + pool cards as a transitional contract.
4. **Per-card pull probabilities** — Courtyard rows need a probability per card. Today the engine rolls rarity then picks from the rarity pool; individual card weights inside a tier are not exposed. Confirm how display probs are derived without changing roll mathematics.
5. **Buyback / Territories Whitelist** — No jurisdiction config or `buybackEnabled` flag exists. Need source of truth (static config vs API) for Phase 4.
6. **Redemption fee and timeline** — UI uses £14.99 and 5–10 working days. Confirm as real commitments or mark as placeholders in product copy / open-questions carry-forward.
7. **`<Money>` / typefaces** — Phase 1 asks for distinct display, body, and tabular faces. Confirm font choices (no new dependency without asking — Google Fonts via `next/font` already in use; additional faces need approval if not free via next/font).
8. **Auth wallet step** — Report wants custody invisible. Confirm removal of the visible “Setting up secure custody” beat in Phase 7.
9. **Marketplace “list” on post-reveal fork** — Report specifies three options (retain / instant sell / redeem). Confirm whether listing remains a secondary action off the fork or moves behind “retain”.

---

## Phase gate

Phase 0 complete. No other files modified. Awaiting confirmation before Phase 1 (copy register, rarity tokens, type system, motion tokens).
