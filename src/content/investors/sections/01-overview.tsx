import { StackDiagram } from "@/components/investors/StackDiagram";
import { Stat } from "@/components/investors/Stat";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="thesis-heading">
        <h2
          id="thesis-heading"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Thesis
        </h2>
        <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-[var(--inv-body)]">
          <p>
            <strong className="text-[var(--inv-ink)]">{brand.name}</strong> is a
            consumer marketplace for buying and trading tokenised Pokémon cards.
            Collectors purchase graded slabs as 1:1 tokens, open weighted packs
            with published odds and a guaranteed floor value, trade on a
            secondary market, sell back instantly, or redeem for physical
            shipment from insured custody.
          </p>
          <p>
            Under the hood, {brand.name} is the first commercial product that
            combines{" "}
            <strong className="text-[var(--inv-ink)]">Toko</strong> —
            infrastructure to tokenise real-world assets (including Pokémon
            cards) and operate the full service stack of vaulting and shipping —
            with{" "}
            <strong className="text-[var(--inv-ink)]">icpay</strong> — crypto
            payment infrastructure akin to Stripe, for accepting payments in
            multiple cryptocurrencies across major chains plus fiat options.
            Together they give {brand.name} owned rails for inventory and
            checkout, rather than renting someone else&apos;s vault or payment
            path.
          </p>
        </div>
      </section>

      <section aria-label="Product stack">
        <StackDiagram />
      </section>

      <section aria-labelledby="snapshot-heading">
        <h2
          id="snapshot-heading"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Snapshot
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Genesis inventory" value="7,600+" hint="Graded slabs committed" />
          <Stat label="Token backing" value="1:1" hint="Cert-linked vault serial" />
          <Stat
            label="Category on-chain (Jun 2026)"
            value="$324M"
            hint="Tokenised card spend · ~5× YoY"
          />
          {/* TODO(data): replace with final raise amount */}
          <Stat label="The ask" value="£XXXk" hint="Placeholder · see Roadmap" />
        </div>
      </section>

      <section aria-labelledby="why-now-heading">
        <h2
          id="why-now-heading"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Why now
        </h2>
        <div className="mt-4 max-w-3xl space-y-4 text-[15px] leading-relaxed text-[var(--inv-body)]">
          <p>
            The tokenised graded-card market is past proof-of-concept. June 2026
            on-chain spend ($324M) and a May weekly revenue peak of $7.4M (+337%
            YoY) show pack / vault economics clearing real volume. Courtyard
            proved the format; Collector Crypt has since led on weekly revenue —
            but fiat-friendly checkout and trust for traditional collectors
            remain open flanks.
          </p>
          <p>
            {brand.name} enters as a consumer marketplace with 7,600+ graded
            slabs of genesis inventory and, critically, as the first live
            commercial use case for both Toko and icpay. Category demand is
            proven; the wedge is owning the product experience on top of rails
            built for tokenised RWAs and crypto-native payments — not bolting a
            pack UI onto a generic NFT marketplace.
          </p>
        </div>
      </section>
    </div>
  );
}
