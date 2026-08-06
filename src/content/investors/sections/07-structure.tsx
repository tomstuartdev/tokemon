import { DocRow } from "@/components/investors/DocRow";
import { EntityDiagram } from "@/components/investors/EntityDiagram";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <aside
        role="status"
        className="rounded-lg border border-[var(--inv-amber-border)] bg-[var(--inv-amber-bg)] px-4 py-3"
      >
        <p className="font-[family-name:var(--font-inv-mono)] text-[12px] font-medium tracking-[0.04em] text-[var(--inv-amber)]">
          ⚠ Entity structure under discussion — this section is illustrative
          pending agreement
        </p>
      </aside>

      <section aria-labelledby="proposed-shape">
        <h2
          id="proposed-shape"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Proposed shape
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          An operating company holds marketplace IP, the {brand.name} brand, and
          customer relationships. Toko and icpay are contracted as arm&apos;s-length
          infrastructure partners. Genesis inventory is contributed under a
          defined agreement with valuation marks and a revenue share — terms
          still under discussion.
        </p>
        <EntityDiagram />
      </section>

      <section aria-labelledby="team">
        <h2
          id="team"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Team
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <article className="rounded-xl border border-hairline bg-surface p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Founder & CEO
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-primary">
              Tom
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-secondary">
              Founder, icpay. Lean App exit (acquired by YouGov).
            </p>
          </article>
          <article className="rounded-xl border border-hairline bg-surface p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted">
              Founding investors
            </p>
            <h3 className="mt-1 font-display text-lg font-bold text-primary">
              Adam & Donna Powell
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-secondary">
              Neopets founders; founders of Toko. Contribute genesis collection;
              board seat, non-operational.
            </p>
          </article>
        </div>
      </section>

      <section aria-labelledby="structure-docs">
        <h2
          id="structure-docs"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Documents
        </h2>
        <div className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] px-4">
          <DocRow
            title="Cap table & entity structure"
            href="/docs/investors/cap-table-entity-structure.pdf"
            status="prep"
            meta="PDF · illustrative pending agreement"
          />
          <DocRow
            title="Partner term sheets"
            href="/docs/investors/partner-term-sheets.pdf"
            status="prep"
            meta="PDF · Toko / icpay"
          />
        </div>
      </section>
    </div>
  );
}
