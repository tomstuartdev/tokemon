import { DataTable } from "@/components/investors/DataTable";
import { DocRow } from "@/components/investors/DocRow";
import { FlowDiagram } from "@/components/investors/FlowDiagram";
import { MarketScale } from "@/components/investors/MarketScale";
import { Stat } from "@/components/investors/Stat";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="market-context">
        <h2
          id="market-context"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Tokenised card market
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          The vaulted / tokenised trading-card segment is at an inflection point.
          On-chain spending hit <strong className="text-[var(--inv-ink)]">$324M in June 2026 alone</strong>{" "}
          — more than five times the ~$50M recorded a year earlier. Weekly
          revenue peaked at <strong className="text-[var(--inv-ink)]">$7.4M in early May 2026</strong>{" "}
          (+337% YoY). That sits inside a broader trading-card market projected
          to reach ~$23.5B by 2030, and a global collectibles market valued
          around $9.2B. Category search demand is near cycle highs in 2026,
          amplifying both on-chain and traditional channels.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="On-chain spend (Jun 2026)" value="$324M" hint="~5× YoY" />
          <Stat label="Weekly revenue peak" value="$7.4M" hint="Early May 2026" />
          <Stat label="Trading cards by 2030" value="$23.5B" hint="Category projection" />
          {/* TODO(data): lock Catcha SAM from TAM workings */}
          <Stat label={`${brand.name} SAM`} value="$X.XM" hint="Placeholder · model TBD" />
        </div>
        <MarketScale />
      </section>

      <section aria-labelledby="playbook">
        <h2
          id="playbook"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Shared playbook
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Major platforms converge on the same RWA pattern. The category killer
          feature is gamified pack opening plus instant buyback liquidity
          (typically 85–90% of fair market value).
        </p>
        <FlowDiagram
          label="Category RWA loop"
          caption="Grade → vault → tokenise → trade → redeem"
          steps={[
            {
              index: "01",
              title: "Grade",
              body: "PSA / BGS / SGC establish condition and authenticity.",
            },
            {
              index: "02",
              title: "Vault",
              body: "Insured custody — Brink's, PWCC, or contracted facilities.",
            },
            {
              index: "03",
              title: "Tokenise",
              body: "1:1 NFT with cert, serial, and provenance metadata.",
            },
            {
              index: "04",
              title: "Trade / redeem",
              body: "Digital liquidity, or burn the token for the physical slab.",
            },
          ]}
        />
      </section>

      <section aria-labelledby="dynamics">
        <h2
          id="dynamics"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Competitive dynamics
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Leadership is shifting. Courtyard dominated through most of 2025
          (e.g. $78.4M of $124.5M August 2025 volume) but by June 2026 Collector
          Crypt had overtaken it on weekly revenue. Collector Crypt reports
          ~$1.3B cumulative trading volume, $64M+ protocol revenue, and a native
          token that has traded at a ~$450M fully diluted valuation, with
          expansion into Collectibles-Fi (e.g. borrowing USDC against vaulted
          cards). Courtyard is diversifying beyond cards (coins, watches, comics)
          to defend share. Newer entrants (RIP.FUN, Phygitals, Deadstock) are
          carving social / gamified niches rather than competing head-on for
          protocol volume.
        </p>
      </section>

      <section aria-labelledby="comps">
        <h2
          id="comps"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Competitive set
        </h2>
        <div className="mt-4">
          <DataTable
            caption="Competitive comparison"
            columns={["Platform", "Core edge", "Weakness", `${brand.name} delta`]}
            rows={[
              [
                "Courtyard",
                "First mover; Brink's vaulting; multi-category",
                "Single-chain (Polygon); losing share",
                "Owned genesis supply + multi-region vaults",
              ],
              [
                "Collector Crypt",
                "Fastest growth; multi-chain; DeFi; $1.3B vol",
                "Fiat on-ramp still limited",
                "Stablecoin checkout via icpay; traditional-collector UX",
              ],
              [
                "Phygitals",
                "AR / phygital identity; claw-machine gacha",
                "Smaller scale; single-chain",
                "Platform archetypes + published odds / floor",
              ],
              [
                "RIP.FUN",
                "Live-streamed breaks; social energy (Base)",
                "Newest; unproven at scale",
                "Owned rails + location-aware redemption",
              ],
              [
                "Magic Eden",
                "Largest NFT audience; fiat UX",
                "Not a tokenizer — depends on partners for vaulting",
                "End-to-end vault → pack → redeem stack",
              ],
              [
                "Deadstock",
                "Speculator exit mechanics",
                "Niche; limited brand recognition",
                "Guaranteed floor + secondary location filter",
              ],
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="offchain">
        <h2
          id="offchain"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Off-chain threat
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Tokenised platforms are also attacking the much larger traditional
          physical market. Whatnot reportedly did ~$3B in sales last year
          (heavily card-driven). eBay still takes ~13.25% on sales (up to
          $7,500) versus typical on-chain fees of ~2–4%, but offers decades of
          marketplace trust and no crypto learning curve. The tokenised pitch —
          no shipping risk, reduced counterfeit exposure, 24/7 liquidity,
          transparent price discovery — is strong; traditional collectors still
          make up the bulk of volume and remain sceptical of on-chain custody.
          Capturing that cohort is the open seat {brand.name} is built for.
        </p>
      </section>

      <section aria-labelledby="tam">
        <h2
          id="tam"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          TAM framing
        </h2>
        <article className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] p-5">
          <p className="text-[15px] leading-relaxed text-[var(--inv-body)]">
            {/* TODO(data): publish final Catcha SAM / SOM from workings doc */}
            <strong className="text-[var(--inv-ink)]">Top-down.</strong> Physical
            flagship trading-card category sales exceeded ~$3B in 2024; the wider
            trading-card market is projected toward ~$23.5B by 2030. Tokenised
            volume is still a thin slice of that — June 2026&apos;s $324M month
            shows the attach rate is rising fast, not that the category is
            saturated.
          </p>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--inv-body)]">
            <strong className="text-[var(--inv-ink)]">Bottom-up.</strong> Pack
            velocity × average pack price × active buyers under base / bull /
            bear, constrained by genesis pool depth and jurisdiction allowlists.
            Full workings live in the linked memorandum; {brand.name}-specific
            SAM / SOM figures remain placeholders until the model is locked.
          </p>
          <p className="mt-3 font-[family-name:var(--font-inv-mono)] text-[11px] text-[var(--inv-muted)]">
            Category figures from market research · {brand.name} SAM TODO(data)
          </p>
        </article>
      </section>

      <section aria-labelledby="category-leaders">
        <h2
          id="category-leaders"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Where {brand.name} sits
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Likely leaders earn trust from traditional collectors (not only crypto
          natives), navigate category IP carefully, build utility beyond pure
          speculation, and survive regulatory scrutiny as tokenised RWA volumes
          scale. {brand.name}&apos;s wedge versus Courtyard / Collector Crypt is
          owned genesis supply, owned Toko + icpay rails, published pack
          economics with a guaranteed floor, and a platform layer that can host
          more than one vendor archetype — not a single-chain pack channel
          rented from someone else&apos;s vault.
        </p>
      </section>

      <section aria-labelledby="market-docs">
        <h2
          id="market-docs"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Documents
        </h2>
        <div className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] px-4">
          <DocRow
            title="TAM workings"
            href="/docs/investors/market-tam-workings.pdf"
            status="prep"
            meta="PDF · top-down & bottom-up"
          />
        </div>
      </section>
    </div>
  );
}
