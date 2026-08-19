# UX open questions (carried forward)

Living list from the UX pattern rollout. Update when founders decide.

## From Phase 0 / report

1. **Premium ↔ arcade spectrum** — `REGISTER` currently `'premium'`. Gates F2/S3 intensity and L1 redeem vs “ship it”.
2. **Investor dataroom in `lint:copy`** — currently path-exempt; conflict strings were still cleaned.
3. **Buyback / Territories Whitelist source of truth** — mock via `getJurisdictionConfig()` + `localStorage.catcha-jurisdiction-buyback`; production geo/account mapping TBD.
4. **Marketplace list on post-reveal fork** — demoted to secondary link under F3 primary options (retain / sell / redeem).

## Phase 5 — redemption commercial terms

5. **Shipping fee and timeline** — UI publishes concrete numbers from `src/lib/redemption/terms.ts`:
   - Fee: **£14.99** insured tracked shipping
   - Timeline: **5–10 working days (UK)**
   - Flag: `REDEMPTION_TERMS.isPlaceholder === true`

   Confirm or replace before launch counsel/ops sign-off. Until then the redeem ceremony labels these as provisional.
