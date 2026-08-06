import { BuyerJourney } from "@/components/investors/BuyerJourney";
import { FlowDiagram } from "@/components/investors/FlowDiagram";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="marketplace">
        <h2
          id="marketplace"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          1 · Consumer marketplace
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          {brand.name} is a consumer marketplace for buying and trading
          tokenised Pokémon cards. {brand.name} owns the brand, UX, pricing, and
          customer relationship — Toko and icpay sit underneath as
          infrastructure, not as the consumer destination.
        </p>
        <BuyerJourney />
      </section>

      <section aria-labelledby="infra">
        <h2
          id="infra"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          2 · Infrastructure partners
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          {brand.name} is the first project that leverages both Toko&apos;s
          tokenisation stack and icpay&apos;s payments stack in production — a
          first commercial use case for each.
        </p>
        <FlowDiagram
          label="Who does what"
          caption="Vaults never handle money · payments never hold the slab"
          steps={[
            {
              index: "01",
              title: brand.name,
              body: "Marketplace UX, packs, listings, collection, pricing.",
            },
            {
              index: "02",
              title: "Toko",
              body: "Tokenise RWAs, vault graded slabs, ship on redemption.",
            },
            {
              index: "03",
              title: "icpay",
              body: "Stripe-like checkout — multi-chain crypto plus fiat.",
            },
          ]}
        />
      </section>

      <section aria-labelledby="pack-engine">
        <h2
          id="pack-engine"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          3 · Packs, trade & fulfilment
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Tiered pools with published odds and a guaranteed floor value —
          gamified opening plus instant exit liquidity. Secondary listings carry
          a location filter so buyers know where the physical slab sits before
          they bid.
        </p>
        <FlowDiagram
          label="Redemption path"
          steps={[
            {
              index: "01",
              title: "Address",
              body: "Buyer shipping address sets the fulfilment region.",
            },
            {
              index: "02",
              title: "Quote",
              body: "Nearest Toko facility prices shipping + insurance.",
            },
            {
              index: "03",
              title: "Pay",
              body: "Fees collected via icpay at checkout.",
            },
            {
              index: "04",
              title: "Ship",
              body: "Burn token · prepaid label · tracking webhooks.",
            },
          ]}
        />
      </section>

      <aside className="overflow-hidden rounded-xl border border-hairline bg-accent-soft">
        <div className="inv-accent-bar h-1 w-full" aria-hidden />
        <div className="px-6 py-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-accent">
              Interactive
            </p>
            <h3 className="mt-1 font-display text-lg font-bold tracking-tight text-primary">
              Pack economics simulator
            </h3>
            <p className="mt-2 max-w-md text-sm text-secondary">
              Explore tier odds, floor value, and expected payout under the
              current pool assumptions.
            </p>
          </div>
          {/* TODO(data): wire to live simulator URL when available */}
          <a
            href="#TODO-pack-simulator"
            className="inv-cta mt-4 inline-flex shrink-0 items-center justify-center rounded-lg px-4 py-2.5 text-sm font-bold transition-transform hover:scale-[1.02] sm:mt-0"
          >
            Open simulator
          </a>
        </div>
      </aside>
    </div>
  );
}
