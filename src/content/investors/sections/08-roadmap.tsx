import { Timeline } from "@/components/investors/Timeline";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="roadmap">
        <h2
          id="roadmap"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Phased plan
        </h2>
        <div className="mt-6">
          <Timeline
            phases={[
              {
                label: "M0–M1",
                title: "Foundation",
                body: "Entity formation, brand clearance, contribution agreement, and counsel opinion on pack mechanics. Jurisdiction-gating requirements locked before build priorities.",
              },
              {
                label: "M1–M3",
                title: "Build & vault",
                body: "Inventory audit and intake of the 7.6k slabs, tokenisation, pack engine to production, jurisdiction-gating layer, closed alpha.",
              },
              {
                label: "M3–M5",
                title: "Launch",
                body: "Public launch in cleared jurisdictions, first pack run, secondary marketplace with location filter.",
              },
              {
                label: "M5–M12",
                title: "Scale",
                body: "US vault partner and US-sourced consignment supply, third-party consignor pipeline, additional vendor archetypes on the platform.",
              },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="the-ask">
        <h2 id="the-ask" className="sr-only">
          The ask
        </h2>
        <aside className="overflow-hidden rounded-xl border border-hairline bg-surface">
          <div className="inv-accent-bar h-1.5 w-full" aria-hidden />
          <div className="px-6 py-6">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-secondary">
              The ask
            </p>
            {/* TODO(data): final raise amount and pre-money valuation */}
            <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-primary">
              Raising £XXXk at £X.XM
            </p>
            <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-secondary">
              {/* TODO(data): use-of-funds breakdown from model */}
              Use of funds (illustrative): vault intake and insurance, product
              engineering (pack engine + jurisdiction gating), legal / compliance
              gating items, and working capital through first public pack run.
              Figures pending model lock.
            </p>
            <p className="mt-5 font-mono text-[12px] text-muted">
              {/* TODO(data): replace with final contact email */}
              Contact: investors@{brand.name.toLowerCase()}.app
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
