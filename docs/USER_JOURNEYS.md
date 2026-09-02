# Catcha — key user journeys

Catcha is a mock frontend: packs, vault, marketplace, and wallet all run against the typed mock API. These journeys are the clickable paths on the current app (`localhost:3000` in this capture), not a live backend.

Walked as a **new email signup** (`journeydoc`), not a seeded catalogue user. The vault starts empty. Cards in this walk come from ripping a pack, then buying a seed marketplace listing.

Display amounts below follow the session currency (**USD** in the screenshots). Catalogue values are stored in the mock as USD-named `*GBP` fields.

Related maps: [`SITEMAP.md`](./SITEMAP.md) (screens) and [`APPLICATION_OVERVIEW.md`](./APPLICATION_OVERVIEW.md) (product + API boundary).

---

## Auth gates

| Surface | Signed out | Signed in |
|---|---|---|
| `/`, `/machines`, `/marketplace`, `/marketplace/[id]`, `/pull/[id]` | Public | Same screens; owner actions appear on pulls you own |
| `/auth` | Sign up / log in | N/A — after signup you leave this route |
| Machines **Rip** | `/auth?mode=signup&next=/checkout?…` | `/checkout?pack=…&qty=…` |
| Listing **Buy now** | `/auth?next=/checkout?listing=…` | `/checkout?listing=…` |
| `/checkout`, `/rip/[orderId]`, `/collection`, `/collection/[cardId]`, `/account` | Redirect to `/auth?next=…` | Required |

The top-bar control is **Sign up / Log in** → `/auth?mode=login`. Signup fields (username, date of birth) appear after you switch to **Sign up** on the credentials step, or if you open `/auth` without `mode=login`.

---

## 1. Account creation

**Routes:** `/` → `/auth` → `/` (signed-in shell)

1. Land on home. Top bar shows **Sign up / Log in**.

   ![Home](user-journeys/01-home.png)

2. Open `/auth`. Desktop is a split: slab visual on the left, form on the right. Google and Apple continue are mock social shortcuts; this walk uses email.

   ![Auth email](user-journeys/02-auth-email.png)

3. On a narrow viewport the form stacks above the slab (no left/right split).

   ![Auth email, mobile](user-journeys/03-auth-email-mobile.png)

4. Enter an email and **Next**.

   ![Email filled](user-journeys/04-auth-email-filled.png)

5. If you arrived via `?mode=login`, tap **Sign up**. Fill **Username**, **Password** (8+), and **Date of birth** (18+). Copy on the field: “You must be 18 or over to use Catcha.” Submit **Create account**.

   ![Signup fields](user-journeys/05-auth-signup-fields.png)

6. Signup shows a short interstitial: “Creating your vault wallet…” / “Setting up secure custody for your cards.”

   ![Wallet interstitial](user-journeys/06-auth-wallet-interstitial.png)

7. You land back on `/`. Top bar shows balance and username. **My Collection** appears in nav.

   ![Signed-in home](user-journeys/07-signed-in-home.png)

8. Click balance / username to open the account sidebar: wallet, **Add Funds**, **Withdrawal**, Profile / My Cards / My Orders.

   ![Account sidebar](user-journeys/08-signed-in-sidebar.png)

Footer on `/auth`: “Mock auth — no real credentials are stored. 18+ only.”

---

## 2. Opening a pack

**Routes:** `/machines` → `/checkout?pack={slug}&qty={n}` → `/rip/{orderId}` → `/pull/{pullId}` → `/collection`

Signed-in for checkout. Signed-out Rip sends you through signup first, then the same checkout URL.

1. Open **Machines**. Left: pick universe, then pack. Centre: top-hits + **Rip**. Right: daily rewards and rank (locked until you rip). Default is Pokémon / **Pokemon 50**.

   ![Machines](user-journeys/09-machines.png)

2. Universes other than Pokémon and One Piece are listed but not available. One Piece swaps the pack list (25 / 50 / 100).

   ![One Piece packs](user-journeys/10-machines-onepiece.png)

3. Choose a pack and quantity (`x1` … `x100`). **Turbo mode** shortens the later rip animation. **Rip** is the checkout CTA (price on the button). Odds live on `/machines/{slug}`.

   ![Pack and qty](user-journeys/11-machines-pack-qty.png)

4. Checkout (`/checkout?pack=pokemon-75&qty=1` in this walk). Order summary on the left. Pay with **Card** or **Balance** (disabled if the balance cannot cover). **Crypto** is “coming soon.”

   ![Pack checkout](user-journeys/12-checkout-pack.png)

5. Mock card path: number `4242 4242 4242 4242` (a number ending `0000` is the decline test), expiry, CVC, name. Footer: “Mock checkout — no real payment is taken.” **Pay**.

   ![Checkout filled](user-journeys/13-checkout-pack-filled.png)

6. Button reads **Processing payment…**, then the app routes to `/rip/{orderId}` (bare layout, no sidebar). The outcome is already rolled; this screen only reveals it.

   ![Processing](user-journeys/14-checkout-processing.png)

7. Idle rip: foil pack + **Rip pack**. **Fast** (same idea as Turbo) shortens tear/flip.

   ![Rip idle](user-journeys/15-rip-idle.png)

8. Tear beat. **Skip** jumps to the summary.

   ![Rip tearing](user-journeys/16-rip-tearing.png)

9. Summary frame: card, grade, estimated value. **See your options** goes to the pull. Share is the circular icon.

   ![Rip summary](user-journeys/17-rip-summary.png)

10. Pull detail `/pull/{id}` — public to view. Because this pull is yours, the fork is live: **Sell for {buyback}**, **Keep in vault**, **Redeem**, **List on marketplace**, **Rip another**. Instant sell is the primary; keep is secondary. (This walk pulled Base Set Vulpix, PSA 8.5 — est. $24, buyback $20.)

    ![Pull detail](user-journeys/18-pull-detail.png)

11. **Keep in vault** → `/collection`. The card is **Vaulted**.

    ![Collection after keep](user-journeys/19-collection-after-keep.png)

---

## 3. Sellback, deposit, and withdraw

These three share the signed-in wallet. Sellback starts from a vaulted card (pull or `/collection/{cardId}`). Deposit and withdraw open from the account sidebar (top-bar balance / username).

### 3a. Instant sell-back

**Routes:** `/collection` → `/collection/{cardId}` (or the same confirm from `/pull/{id}`)

Buyback is ~85% of estimated value, credited to balance. The card leaves the vault. This cannot be undone.

1. Open the owned card. Est. value and buyback sit above **Sell back**. **List on marketplace** and redeem are secondary.

   ![Owned card](user-journeys/20-owned-card.png)

2. Confirm modal title: **Instant sell-back**. Body: “{name} leaves your vault and {amount} is credited instantly. This can’t be undone.” Confirm **Sell for {amount}**.

   ![Sell-back confirm](user-journeys/21-sellback-confirm.png)

3. Back on **My collection**. Toast: “{amount} credited instantly” with **Open another pack**. Empty vault: “Your vault is empty…” + **Play a Machine**. Balance in the top bar includes the credit.

   ![Empty vault after sell-back](user-journeys/22-collection-after-sellback.png)

4. Collection **Sold** is **not** the sell-back ledger. Copy: “Redeemed and shipped cards land here once they leave the vault.” Instant buyback only credits balance.

   ![Sold tab](user-journeys/23-collection-sold-tab.png)

### 3b. Deposit funds

**UI:** account sidebar → **Add Funds** → **Deposit Funds** modal (not a route).

1. Open the sidebar. Wallet balance, **Add Funds**, **Withdrawal**.

   ![Sidebar wallet](user-journeys/24-sidebar-wallet.png)

2. Modal opens on amount (fiat, with CAHA 1:1 toggle) and **{balance} available**.

   ![Deposit modal](user-journeys/25-deposit-modal.png)

3. Enter an amount.

   ![Deposit amount](user-journeys/26-deposit-amount.png)

4. **Deposit address** expands a display-only QR + address. Note: “Demo: this address is display-only. Enter an amount above to credit your mock balance, or spend on checkout.” **Add funds** credits immediately.

   ![Deposit QR](user-journeys/27-deposit-qr.png)

5. On mobile the same modal is the full overlay (no split with the page).

   ![Deposit, mobile](user-journeys/28-deposit-mobile.png)

6. Toast “{amount} credited to your balance.” Sidebar balance updates.

   ![After deposit](user-journeys/29-sidebar-after-deposit.png)

### 3c. Withdraw funds

**UI:** account sidebar → **Withdrawal** → **Withdraw Funds** modal.

1. Amount (with **Max**), available line, **Destination** address, transaction fee ($0.25 in this mock).

   ![Withdraw modal](user-journeys/30-withdraw-modal.png)

2. Fill amount + destination.

   ![Withdraw filled](user-journeys/31-withdraw-filled.png)

3. **Max** fills the available balance. Submit **Withdraw**. Toast: “{amount} withdrawn.”

   ![Withdraw max](user-journeys/32-withdraw-max.png)

   ![After withdraw](user-journeys/33-sidebar-after-withdraw.png)

---

## 4. Buying on the marketplace

**Routes:** `/marketplace` → `/marketplace/{listingId}` → `/checkout?listing={id}` → `/collection`

Grid is public. **Buy now** is auth-gated at checkout. **Offer** is disabled (“Coming soon”).

Seed listings are already in the mock catalogue (featured slabs plus generated rows). This walk bought the first grid item — Hidden Fates Gyarados GX — with the mock card, same as a pack purchase.

1. `/marketplace`. Category pills, search, grid/list, filters. Each card: slab, grade, price, **Buy / Offer**.

   ![Marketplace grid](user-journeys/34-marketplace-grid.png)

2. Listing detail: HoloSlab, serial / grade / pop, **List price**, **Buy now** + **Offer**, Catcha Value chart, description (vault custody, seller handle).

   ![Listing detail](user-journeys/35-listing-detail.png)

3. Checkout for a listing (order summary is the slab + seller, not a pack). Same mock card form. **Pay**.

   ![Listing checkout](user-journeys/36-checkout-listing.png)

4. Success toasts “{name} is now in your vault” with **View collection**. `/collection` shows the card **Vaulted**. Provenance is marketplace, not a pack pull.

   ![Collection after buy](user-journeys/37-collection-after-buy.png)

---

## 5. Listing on the marketplace

**Routes:** `/collection` → `/collection/{cardId}` → collection **Fixed price** tab → `/marketplace`

You need a **vaulted** card you own. This walk listed the Gyarados just bought. You can also list from the pull fork (**List on marketplace**) before keep/sell.

1. Owned card: **List on marketplace** (ghost), next to redeem. **Sell back** stays primary while vaulted.

   ![List CTA](user-journeys/38-owned-card-list-cta.png)

2. Modal **List on marketplace**. **Your price ({currency})**, suggested = estimated value, fee preview **5% of sale price**. **List card**.

   ![List price](user-journeys/39-list-price-modal.png)

3. Status on the card becomes **Listed**. **List on marketplace** is replaced by **Delist**. Toast: “{name} listed for {price}” with **View marketplace**.

   ![Card listed](user-journeys/40-owned-card-listed.png)

4. Collection tab **Fixed price** shows listed inventory (status **Listed**). **Auction** is not live (“Auctions coming soon”).

   ![Fixed price tab](user-journeys/41-collection-fixed-tab.png)

5. `/marketplace` includes your listing in the grid (newest first). Other people would hit **Buy now**; you would see **Manage listing** on your own detail page.

   ![Marketplace after listing](user-journeys/42-marketplace-after-list.png)

---

## What this walk did not cover

- **Offer** on a listing — control is present and disabled.
- **Auction** listings — tab exists; empty state says they are not live.
- **Sold** as a sell-back history — that tab is redeem/ship only. Buyback is a balance credit.
- **Redeem / ship** — `/redeem/{cardId}`, four-step wizard, not part of these five journeys.
- Signed-out Rip / Buy now redirects — same auth screen, with `next=` pointing at checkout. Not re-photographed.
- Pack decline path — card number ending in `0000`.
