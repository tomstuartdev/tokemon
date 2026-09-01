# Catcha sitemap — design quote

Quote against **unique templates**, not every dynamic URL. Each machine, listing, pull, card, order, event, and campaign reuses the same layout with different data.

There are **19 unique product screens** in the live app, plus **9 investor screens**. Quote **~19 product templates** if you only price distinct layouts. Add **~10–12 extra states** (auth modes, account tabs, redeem steps, submit, checkout variants) if you price every meaningfully different view, plus one **chrome** system. Investor is either **2 templates** (gate + chapter) or **9 pages** if each chapter is designed separately. A typical quote is **~30–32 unique screens** excluding investor, or **~40** with investor chapters.

Verified against `src/app/**/page.tsx`. Paths below are current (for example `/machines`, not the old `/pokeballs` names in `APPLICATION_OVERVIEW.md`).

---

## Product sitemap

```
Public
├── /                      Home
├── /machines              Machine shop
├── /machines/[slug]       Machine detail + odds + play
├── /marketplace           Browse listings
├── /marketplace/[id]      Listing detail + buy
├── /pulls                 Live pull feed
├── /pull/[id]             Pull result (keep / sell / list / redeem)
├── /leaderboard           Rankings
├── /prices                Market Trends (indices + movers)
├── /events/[slug]         Event landing
├── /how-it-works          Explainer + FAQ
├── /submit                Consign cards (form + status tracker)
└── /lp/[campaign]         Campaign landing (no app chrome)

Auth
├── /auth                  Sign up / log in
└── /auth                  Wallet-creating interstitial (signup only)

Signed-in
├── /checkout              Pay for a pack or a listing
├── /rip/[orderId]         Full-screen rip animation
├── /collection            Vault
├── /collection/[cardId]   Owned card actions
├── /redeem/[cardId]       Physical redemption (4-step wizard)
└── /account               Profile / orders / balance / settings
```

### Product routes (19 unique layouts)

| # | Route | What it is | Auth |
|---|---|---|---|
| 1 | `/` | Home | Public |
| 2 | `/machines` | Pack/machine shop | Public |
| 3 | `/machines/[slug]` | One machine | Public; pay gated |
| 4 | `/marketplace` | Listings grid | Public |
| 5 | `/marketplace/[listingId]` | One listing | Public; buy gated |
| 6 | `/pulls` | Live feed | Public |
| 7 | `/pull/[pullId]` | Reveal result + next actions | Public view |
| 8 | `/leaderboard` | Week / month / all-time | Public |
| 8a | `/prices` | Market Trends (Catcha Indices + movers) | Public |
| 9 | `/events/[slug]` | Event page | Public |
| 10 | `/how-it-works` | Explainer | Public |
| 11 | `/submit` | Consignment | Public today |
| 12 | `/lp/[campaign]` | Marketing landing | Public |
| 13 | `/auth` | Sign up / log in | — |
| 14 | `/checkout` | Payment | Required |
| 15 | `/rip/[orderId]` | Rip animation | Required |
| 16 | `/collection` | Vault grid | Required |
| 17 | `/collection/[cardId]` | One owned card | Required |
| 18 | `/redeem/[cardId]` | Ship-to-me wizard | Required |
| 19 | `/account` | Account hub | Required |

Those 19 are the unique layouts. `[slug]`, `[listingId]`, `[pullId]`, `[cardId]`, `[orderId]`, and `[campaign]` are the same design with different data. There is no `/events` index page.

---

## Extra screens worth pricing

These are the same routes with different UI. If the quote is per designed state, add them; they are not extra routes.

- **Auth:** sign up, log in, and the “creating wallet” interstitial after signup.
- **Account tabs:** profile, orders, balance, settings (4).
- **Redeem:** Select → Fees → Address → Confirm, plus the “already shipping” confirmation.
- **Submit:** form, confirmation, and tracking.
- **Checkout:** pack purchase versus marketplace listing.
- **Global chrome:** desktop top bar, mobile tab bar, and footer, shared across the shell.

That is about **+10–12** high-traffic extra states (plus chrome as a system), not +12 routes.

---

## Investor sitemap

Out of the consumer product. Password-gated dataroom.

```
/investors                 Gate / password
/investors/overview
/investors/inventory
/investors/product
/investors/financials
/investors/market
/investors/legal
/investors/structure
/investors/roadmap
```

**1 gate + 1 section template × 8 chapters.** Quote as **2 templates**, or **9 pages** if each chapter is designed separately.

---

## Suggested quote line

| Scope | Count |
|---|---|
| Consumer product templates | **19** |
| High-traffic extra states (auth, account, redeem, submit) | **+10–12** |
| App chrome (nav / tabs / footer) | **1 system** |
| Investor | **2 templates or 9 pages** |
| **Typical design quote** | **~30–32 unique screens** if you include states + chrome, excluding investor; **~40** with investor chapters |

There is no custom 404 yet. Empty, loading, and error treatments exist on several pages but are not separate routes.
