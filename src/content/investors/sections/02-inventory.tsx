import { DataTable } from "@/components/investors/DataTable";
import { DocRow } from "@/components/investors/DocRow";
import { FlowDiagram } from "@/components/investors/FlowDiagram";
import { VaultMap } from "@/components/investors/VaultMap";
import { brand } from "@/content/investors/brand";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="inventory-lead">
        <h2
          id="inventory-lead"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Genesis inventory
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          <strong className="text-[var(--inv-ink)]">7,600+</strong> professionally
          graded slabs are currently held in France / Monaco and under
          cataloguing for vault intake. This is committed genesis supply for{" "}
          {brand.name} — not speculative sourcing.
        </p>
        <FlowDiagram
          label="Intake pipeline"
          caption="Cert-linked from first scan through token mint"
          steps={[
            {
              index: "01",
              title: "Verify",
              body: "Cert-number check against grading-company records.",
            },
            {
              index: "02",
              title: "Photograph",
              body: "Slab imagery for listings, packs, and audit trail.",
            },
            {
              index: "03",
              title: "Value",
              body: "Marks vs PWCC / Goldin / eBay sold and PSA / BGS pop.",
            },
            {
              index: "04",
              title: "Vault & mint",
              body: "Insured intake → 1:1 token with cert metadata.",
            },
          ]}
        />
      </section>

      <section aria-labelledby="custody-model">
        <h2
          id="custody-model"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Multi-vault custody
        </h2>
        <p className="mt-4 max-w-3xl text-[15px] leading-relaxed text-[var(--inv-body)]">
          Custody runs through a contracted provider with insured facilities.
          Localisation is deliberate: slabs vaulted in-region mean faster
          shipping and no customs friction for the buyer&apos;s market.
        </p>
        <VaultMap />
        <FlowDiagram
          label="Asset controls"
          steps={[
            {
              index: "01",
              title: "Custody",
              body: "Chain of custody from intake to shelf. Token references the cert number.",
            },
            {
              index: "02",
              title: "Insurance",
              body: "All-risk cover to appraised value in facility and in transit.",
            },
            {
              index: "03",
              title: "Redemption",
              body: "Burn token → insured shipment. Vaults never handle funds.",
            },
          ]}
        />
      </section>

      <section aria-labelledby="inventory-table">
        <h2
          id="inventory-table"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Segment schedule
        </h2>
        <p className="mt-2 mb-4 font-[family-name:var(--font-inv-mono)] text-[11px] text-[var(--inv-muted)]">
          Placeholder figures pending audit · TODO(data)
        </p>
        <DataTable
          caption="Genesis inventory by segment"
          columns={["Segment", "Grade band", "Count", "Est. value", "Comp source"]}
          rows={[
            // TODO(data): replace with audited inventory schedule
            ["Modern chase", "PSA 9–10", "X,XXX", "£X.XXk", "PWCC / eBay sold"],
            ["Vintage mid", "PSA 6–8", "X,XXX", "£X.XXk", "Goldin / PWCC"],
            ["Bulk graded", "PSA 8–10", "X,XXX", "£X.XXk", "eBay sold / pop"],
            ["Premium singles", "BGS / PSA 10", "XXX", "£X.XXk", "Goldin"],
          ]}
        />
      </section>

      <section aria-labelledby="inventory-docs">
        <h2
          id="inventory-docs"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Documents
        </h2>
        <div className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] px-4">
          <DocRow
            title="Audited inventory schedule"
            href="/docs/investors/inventory-schedule.pdf"
            status="prep"
            meta="PDF · cert-level roll-up"
          />
          <DocRow
            title="Headline card photo set"
            href="/docs/investors/headline-card-photos.pdf"
            status="prep"
            meta="PDF · selected high-value pieces"
          />
          <DocRow
            title="Custody & insurance summary"
            href="/docs/investors/custody-insurance-summary.pdf"
            status="prep"
            meta="PDF · facility + policy overview"
          />
        </div>
      </section>
    </div>
  );
}
