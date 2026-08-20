# Catcha — Database Schema (for backend)

> **Audience:** Backend engineer standing up Postgres (Supabase recommended).  
> **Source of truth for product behaviour:** [`APPLICATION_OVERVIEW.md`](./APPLICATION_OVERVIEW.md) + `src/types/index.ts` + `src/lib/api/*`.  
> **Money:** All amounts are **GBP**. Store as `numeric(12,2)`. Display FX (USD/EUR) stays client-side for now.  
> **IDs:** `uuid` preferred. Slugs stay human-readable (`text`, unique).

---

## 1. ER overview

```
users ─┬─ orders ── rip_sessions ── rip_slots ──► vault_items
       ├─ balance_ledger
       ├─ vault_items (owned cards)
       ├─ listings ── listing_price_history
       ├─ pulls (public feed)
       ├─ redemptions
       └─ submissions ── submission_cards / submission_assets

packs ─┬─ pack_odds
       ├─ pack_pool_entries ──► card_templates
       └─ event_packs ──► events

card_templates ──► vault_items (1 template → many physical serials)
```

**Critical rule:** Pack outcomes are **rolled and persisted at payment confirmation**, not when the rip animation plays. `rip_slots` is the queued reveal list; `reveal` only advances a cursor.

---

## 2. Enums

```sql
create type rarity as enum ('common', 'uncommon', 'rare', 'ultra', 'chase');

create type grade_company as enum ('PSA', 'CGC', 'BGS');

create type card_status as enum (
  'available',           -- in pack pool / unowned vault stock
  'vaulted',             -- owned, tradable
  'listed',              -- on marketplace
  'redemption_pending',
  'shipped',
  'retired'              -- sold-back / burned / otherwise gone
);

create type order_type as enum (
  'pack_purchase',
  'marketplace_buy',
  'buyback',
  'redemption'
);

create type order_status as enum ('pending', 'complete', 'failed', 'refunded');

create type payment_method as enum ('card', 'balance', 'crypto');

create type acquired_via as enum ('pack', 'marketplace', 'consignment', 'admin');

create type event_status as enum ('upcoming', 'live', 'ended');

create type submission_stage as enum (
  'received',   -- 0
  'verified',   -- 1
  'vaulted',    -- 2
  'live'        -- 3
);

create type ledger_entry_type as enum (
  'pack_purchase',
  'marketplace_buy',
  'marketplace_sale',
  'buyback_credit',
  'redemption_shipping',
  'admin_adjustment',
  'deposit',
  'withdrawal'
);
```

---

## 3. Identity & ledger

```sql
create table users (
  id              uuid primary key default gen_random_uuid(),
  email           citext not null unique,
  username        citext not null unique,
  password_hash   text not null,
  date_of_birth   date not null,          -- enforce age >= 18 in app layer
  balance_gbp     numeric(12,2) not null default 0
                    check (balance_gbp >= 0),
  avatar_url      text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint users_username_len check (char_length(username) between 3 and 32)
);

create table balance_ledger (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references users(id),
  entry_type    ledger_entry_type not null,
  label         text not null,            -- UI string, e.g. "Buyback · Charizard"
  amount_gbp    numeric(12,2) not null, -- + credit, − debit
  balance_after numeric(12,2) not null,
  order_id      uuid,                   -- fk added after orders exists
  metadata      jsonb not null default '{}',
  created_at    timestamptz not null default now()
);

create index balance_ledger_user_created_idx
  on balance_ledger (user_id, created_at desc);
```

---

## 4. Catalogue — packs & card templates

```sql
create table packs (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique,
  name             text not null,
  tagline          text not null default '',
  price_gbp        numeric(12,2) not null check (price_gbp > 0),
  cards_per_pack   int not null default 1 check (cards_per_pack >= 1),
  total_supply     int not null check (total_supply >= 0),
  total_remaining  int not null check (total_remaining >= 0),
  hero_gradient    text[2] not null,      -- [from, to] hex colours
  sold_out         boolean not null default false,
  active           boolean not null default true,
  odds_version     int not null default 1, -- bump when odds change (fairness audit)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint packs_remaining_lte_supply check (total_remaining <= total_supply)
);

-- Published odds. Probabilities for a pack+version MUST sum to 1.00
create table pack_odds (
  id            uuid primary key default gen_random_uuid(),
  pack_id       uuid not null references packs(id) on delete cascade,
  odds_version  int not null default 1,
  rarity        rarity not null,
  probability   numeric(8,6) not null check (probability > 0 and probability <= 1),
  unique (pack_id, odds_version, rarity)
);

create table card_templates (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  set_name             text not null,          -- "set" is reserved-ish; use set_name
  grade_company        grade_company not null,
  grade                numeric(4,1) not null,  -- allow 9.5 etc.
  rarity               rarity not null,
  estimated_value_gbp  numeric(12,2) not null check (estimated_value_gbp >= 0),
  buyback_offer_gbp    numeric(12,2) not null check (buyback_offer_gbp >= 0),
  image_url            text,
  gradient_from        text not null default '#333333',
  gradient_to          text not null default '#111111',
  active               boolean not null default true,
  created_at           timestamptz not null default now(),
  constraint card_buyback_lte_value
    check (buyback_offer_gbp <= estimated_value_gbp)
);

-- Which templates are eligible for which pack (weighted pool)
create table pack_pool_entries (
  id                 uuid primary key default gen_random_uuid(),
  pack_id            uuid not null references packs(id) on delete cascade,
  card_template_id   uuid not null references card_templates(id),
  weight             numeric(12,6) not null default 1
                       check (weight > 0),
  unique (pack_id, card_template_id)
);

create index pack_pool_pack_idx on pack_pool_entries (pack_id);
```

**Buyback convention:** UI uses ~85% of `estimated_value_gbp`. Prefer computing `buyback_offer_gbp` at valuation update time and storing it.

---

## 5. Vault inventory (physical 1:1 assets)

Each row = one graded slab / vault serial (tokenisable unit).

```sql
create table vault_items (
  id                 uuid primary key default gen_random_uuid(),
  card_template_id   uuid not null references card_templates(id),
  serial             text not null unique,   -- vault / cert serial shown in UI
  owner_id           uuid references users(id), -- null while unowned stock
  status             card_status not null default 'available',
  acquired_via       acquired_via,
  provenance         text,                   -- "Pulled from Fire & Lightning"
  pack_id            uuid references packs(id), -- pack it was pulled from, if any
  acquired_at        timestamptz,
  tracking_ref       text,                   -- shipping once redeemed
  custody_region     text,                   -- e.g. UK | FR | IE | US
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index vault_items_owner_status_idx on vault_items (owner_id, status);
create index vault_items_template_status_idx on vault_items (card_template_id, status);
create index vault_items_status_idx on vault_items (status);
```

**Status machine (happy paths):**

| From | To | Trigger |
|------|-----|---------|
| `available` | `vaulted` | Pack reveal / consignment go-live |
| `vaulted` | `listed` | Create listing |
| `listed` | `vaulted` | Delist |
| `listed` | `vaulted` | Marketplace buy (new owner) |
| `vaulted` | `retired` | Sell-back |
| `vaulted` | `redemption_pending` | Redeem |
| `redemption_pending` | `shipped` | Ops marks shipped |

---

## 6. Orders, payments, rip engine

```sql
create table orders (
  id                    uuid primary key default gen_random_uuid(),
  user_id               uuid not null references users(id),
  type                  order_type not null,
  status                order_status not null default 'pending',
  amount_gbp            numeric(12,2) not null check (amount_gbp >= 0),
  payment_method        payment_method,
  payment_provider      text,                -- 'stripe' | 'icpay' | 'internal'
  payment_provider_ref  text,
  pack_id               uuid references packs(id),
  qty                   int check (qty is null or qty >= 1),
  listing_id            uuid,                -- marketplace_buy
  vault_item_id         uuid references vault_items(id), -- buyback / redemption
  campaign_ref          text,                -- ?ref= from LP
  metadata              jsonb not null default '{}',
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index orders_user_created_idx on orders (user_id, created_at desc);
create index orders_status_idx on orders (status);

-- One rip session per pack unit purchased (qty=3 → 3 sessions, or 1 session with N slots)
create table rip_sessions (
  id              uuid primary key default gen_random_uuid(),
  order_id        uuid not null references orders(id) on delete cascade,
  user_id         uuid not null references users(id),
  pack_id         uuid not null references packs(id),
  odds_version    int not null,
  revealed_count  int not null default 0 check (revealed_count >= 0),
  created_at      timestamptz not null default now(),
  unique (order_id)  -- simplify: 1 session per order; slots_count = qty * cards_per_pack
);

-- Pre-rolled outcomes. NEVER resample on reveal.
create table rip_slots (
  id               uuid primary key default gen_random_uuid(),
  rip_session_id   uuid not null references rip_sessions(id) on delete cascade,
  position         int not null check (position >= 0),  -- 0-based reveal order
  card_template_id uuid not null references card_templates(id),
  vault_item_id    uuid references vault_items(id),     -- assigned at roll or at reveal
  pull_id          uuid,                                -- set when revealed
  revealed_at      timestamptz,
  unique (rip_session_id, position)
);

create index rip_slots_session_idx on rip_slots (rip_session_id, position);
```

**Atomic pack purchase transaction (pseudocode):**

1. Lock pack row; verify `total_remaining >= qty * cards_per_pack` (or your pool rule).
2. Take payment (PSP) or debit `users.balance_gbp` + insert ledger row.
3. Insert `orders` (`complete`).
4. Weighted-draw `rip_slots` from `pack_pool_entries` using `pack_odds`; optionally reserve `vault_items`.
5. Decrement `packs.total_remaining`.
6. Return `order_id` → client navigates to `/rip/[orderId]`.

**Reveal:** In a transaction, take next unrevealed `rip_slots` row, assign/transfer `vault_item` to user (`vaulted`), insert `pulls`, bump `revealed_count`. Idempotent if already revealed.

---

## 7. Pulls feed & marketplace

```sql
create table pulls (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id),
  vault_item_id    uuid not null unique references vault_items(id),
  pack_id          uuid not null references packs(id),
  card_template_id uuid not null references card_templates(id),
  rip_slot_id      uuid unique references rip_slots(id),
  pulled_at        timestamptz not null default now()
);

create index pulls_pulled_at_idx on pulls (pulled_at desc);
create index pulls_pack_pulled_at_idx on pulls (pack_id, pulled_at desc);
create index pulls_chase_idx on pulls (pulled_at desc)
  where /* join or denormalise rarity if you filter chaseOften */ true;

create table listings (
  id              uuid primary key default gen_random_uuid(),
  vault_item_id   uuid not null unique references vault_items(id),
  seller_id       uuid not null references users(id),
  price_gbp       numeric(12,2) not null check (price_gbp > 0),
  active          boolean not null default true,
  sold_at         timestamptz,
  buyer_id        uuid references users(id),
  sale_order_id   uuid references orders(id),
  fee_bps         int not null default 500,  -- 5% marketplace fee (UI assumption)
  listed_at       timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index listings_active_price_idx on listings (active, price_gbp)
  where active = true;
create index listings_seller_idx on listings (seller_id, listed_at desc);

create table listing_price_history (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references listings(id) on delete cascade,
  price_gbp    numeric(12,2) not null,
  recorded_at  timestamptz not null default now()
);

create index listing_price_history_listing_idx
  on listing_price_history (listing_id, recorded_at);
```

Append a `listing_price_history` row on create and on each price edit.

---

## 8. Redemption

```sql
create table redemptions (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references users(id),
  vault_item_id    uuid not null unique references vault_items(id),
  order_id         uuid not null references orders(id),  -- type = redemption, £14.99
  -- UK-first address (expand later)
  full_name        text not null,
  line1            text not null,
  line2            text,
  city             text not null,
  postcode         text not null,
  country          char(2) not null default 'GB',
  tracking_ref     text,
  status           card_status not null default 'redemption_pending',
  created_at       timestamptz not null default now(),
  shipped_at       timestamptz
);
```

Shipping fee today: **£14.99** (charge via order + ledger/PSP).

---

## 9. Events, consignment, analytics

```sql
create table events (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique,
  name         text not null,
  description  text not null default '',
  starts_at    timestamptz not null,
  ends_at      timestamptz not null,
  status       event_status not null default 'upcoming',
  created_at   timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table event_packs (
  event_id  uuid not null references events(id) on delete cascade,
  pack_id   uuid not null references packs(id) on delete cascade,
  primary key (event_id, pack_id)
);

create table event_notify_signups (
  id         uuid primary key default gen_random_uuid(),
  event_id   uuid not null references events(id) on delete cascade,
  email      citext not null,
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

create table submissions (
  id           uuid primary key default gen_random_uuid(),
  ref          text not null unique,       -- public tracking code
  user_id      uuid references users(id),  -- nullable if allow anonymous later
  stage        submission_stage not null default 'received',
  notes        text,
  submitted_at timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create table submission_cards (
  id             uuid primary key default gen_random_uuid(),
  submission_id  uuid not null references submissions(id) on delete cascade,
  name           text not null,
  set_name       text not null,
  grade_company  grade_company not null,
  grade          text not null,            -- free text at intake; normalised later
  position       int not null default 0
);

create table submission_assets (
  id             uuid primary key default gen_random_uuid(),
  submission_id  uuid not null references submissions(id) on delete cascade,
  storage_path   text not null,            -- S3 / R2 / Supabase Storage
  content_type   text,
  created_at     timestamptz not null default now()
);

-- LP campaign attribution (?ref=)
create table campaign_events (
  id           uuid primary key default gen_random_uuid(),
  campaign     text not null,
  ref          text,
  user_id      uuid references users(id),
  event_name   text not null,              -- 'lp_view' | 'checkout' | 'purchase' | …
  metadata     jsonb not null default '{}',
  created_at   timestamptz not null default now()
);

create index campaign_events_campaign_created_idx
  on campaign_events (campaign, created_at desc);
```

---

## 10. Aggregates (views — start simple)

```sql
-- Home stats can be a periodic job writing to a small kv table, or:
create view home_stats as
select
  (select count(*) from vault_items where status in ('vaulted', 'listed')) as cards_vaulted,
  (select coalesce(sum(ct.estimated_value_gbp), 0)
     from pulls p
     join card_templates ct on ct.id = p.card_template_id
    where p.pulled_at >= date_trunc('day', now() at time zone 'utc')
  ) as value_pulled_today_gbp;
  -- live_rippers: prefer realtime presence, not SQL

-- Leaderboard: materialize nightly / on demand
-- rank by portfolio (sum estimated_value of owned vault_items) or pull count
```

---

## 11. Deferred FKs

```sql
alter table balance_ledger
  add constraint balance_ledger_order_fk
  foreign key (order_id) references orders(id);

alter table orders
  add constraint orders_listing_fk
  foreign key (listing_id) references listings(id);

alter table rip_slots
  add constraint rip_slots_pull_fk
  foreign key (pull_id) references pulls(id);
```

---

## 12. Extensions & housekeeping

```sql
create extension if not exists citext;
create extension if not exists pgcrypto;  -- gen_random_uuid

-- Touch updated_at
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger users_updated_at before update on users
  for each row execute function set_updated_at();
create trigger packs_updated_at before update on packs
  for each row execute function set_updated_at();
create trigger vault_items_updated_at before update on vault_items
  for each row execute function set_updated_at();
create trigger orders_updated_at before update on orders
  for each row execute function set_updated_at();
create trigger listings_updated_at before update on listings
  for each row execute function set_updated_at();
create trigger submissions_updated_at before update on submissions
  for each row execute function set_updated_at();
```

---

## 13. Mapping to current frontend types

| Frontend (`src/types`) | Tables |
|------------------------|--------|
| `UserProfile` | `users` |
| `Pack` + `PackOdds` | `packs`, `pack_odds`, `pack_pool_entries` |
| `Card` / owned card | `card_templates` + `vault_items` |
| `Order` | `orders` |
| `RipState` | `rip_sessions` + `rip_slots` |
| `Pull` | `pulls` (+ join user/template) |
| `Listing` | `listings` + `listing_price_history` |
| `BalanceTxn` | `balance_ledger` |
| `CatchaEvent` | `events` + `event_packs` |
| `Submission` | `submissions` + `submission_cards` |

API swap surface remains `src/lib/api/*` — keep function signatures; replace mock `db.ts` implementations.

---

## 14. Transactions that must be atomic

1. Pack purchase + payment settle + rip roll + remaining decrement  
2. Rip reveal (slot → vault ownership + pull)  
3. Sell-back (retire item + credit ledger + buyback order)  
4. List / delist (vault status ↔ listing.active)  
5. Marketplace buy (payment, ownership transfer, listing close, seller credit net of fee)  
6. Redeem (vault status + redemption row + shipping order/fee)

Use `select … for update` on `packs`, `vault_items`, `listings`, and `users` balance rows as needed.

---

## 15. Out of scope for v1 schema (call out)

- On-chain token / wallet addresses (Toko integration fields can be added later on `vault_items`)  
- Multi-currency balances  
- Full KYC / withdrawal rails  
- Investor dataroom auth (separate env password; optional `investor_access_logs` if desired)  
- Realtime presence for `liveRippers` (Redis / Supabase Presence, not Postgres)

---

## 16. Seed expectations (from current mock)

- ~4 packs with full odds tables summing to 1  
- ~60 card templates across rarities with image URLs  
- Pool membership linking templates → packs  
- Optional: pre-mint a pool of `vault_items` (`status = available`) equal to supply, **or** mint/assign serials lazily at rip roll
