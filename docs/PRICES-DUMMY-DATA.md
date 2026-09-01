# Catcha Prices — dummy data rules

**These figures are fabricated.** They must not appear in a client-facing screenshot without the visible **Sample data** chip on `/prices`.

Generated in-process by `src/lib/prices/dummy/generate.ts` (seed `20260901`). Same seed, same universe. Rows are tagged `synthetic: true`. They are **not** written to `localStorage` `catcha-db-v1` or to any vault, order, or Toko table. `scripts/teardown-prices.ts` is a documented no-op; restarting the Node process drops the cache.

`npx tsx scripts/seed-prices.ts` prints coverage counts.

## Scale (frontend mock)

The prompt’s target is ~40 sets / 2,500 prints. This generator is in that band:

- 2 games (`pokemon`, `one-piece`) — ids are strings, not a closed enum.
- 22 sets (vintage Pokémon, modern Pokémon including a set dated three weeks before `data_as_of`, One Piece including alt-art-focused sets and a thin recent set).
- Prints per set as declared in `src/lib/prices/dummy/catalogue.ts` (on the order of 2,400).
- Markets: PSA 10 on every print; PSA 9 / PSA 8 / CGC 10 on a random subset.
- `data_as_of`: **2026-08-31** (frozen, not `Date.now()`, so the page never ticks).

## Behavioural rules

- **Liquidity is a power law.** Market rank → `saleCount90d`. Head: hundreds of comps. Tail: single-digit or **zero**. Zero-sale markets are omitted from movers and render as “no recorded sales” when a detail page exists — they do not throw.
- **Grade premium is multiplicative and steeper for vintage.** PSA 10 ≫ 9 ≫ 8. The 9-to-10 step is larger than 8-to-9.
- **Prices span orders of magnitude.** Commons a few pounds; `Base Set Charizard` PSA 10 is six figures so column widths get a real case.
- **Sales cluster in the generator’s random walk** (higher vol on the recent set; calmer on liquid markets). Auction-vs-marketplace timestamps are not stored as separate sale rows in this Trends slice — rollups are precomputed daily medians. Raw `sale` rows arrive with a live adapter / Phase 2 persistence.
- **Outliers.** A subset of markets have `includedInIndex: false` (non-PSA-10, plus a few PSA 10s). Index baskets ignore them. Daily medians are not spiked, so movers reflect the rolling median rather than a shill print.
- **Recent set** (`Prism Horizons`, `New Dawn Press`, released 2026-08-10): thin, volatile, often below the mover threshold.
- **Vintage set** (`Base Set`, 1999): deep series, fat grade premium.
- **Indices are computed from constituents**, not independent random walks. Base 10,000 on the first day of the 90-day window. Equal weight, quarterly cadence declared on the index (no intra-window rebalance in this slice).

## Confidence

Derived from sale count and recency, never in a component:

| Confidence   | Rule                                      |
|--------------|-------------------------------------------|
| high         | ≥ 20 sales in 90d and last sale ≤ 14d     |
| moderate     | ≥ 8 sales and last sale ≤ 30d             |
| low          | ≥ 3 sales                                 |
| insufficient | otherwise                                 |

Movers **exclude** insufficient by default (`minSaleCount = 5`). The threshold is shown on `/prices` and accepted as `minSaleCount` on the API.

## What this is not

Not a live feed. Not a Catcha vault inventory. Not advice. Historical-shaped noise for UI development.
