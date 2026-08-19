import { DataTable } from "@/components/investors/DataTable";
import { DocRow } from "@/components/investors/DocRow";
import { Stat } from "@/components/investors/Stat";

export function Content() {
  return (
    <div className="space-y-10">
      <section aria-labelledby="assumptions">
        <h2
          id="assumptions"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Model assumptions
        </h2>
        <p className="mt-2 mb-4 font-[family-name:var(--font-inv-mono)] text-[11px] text-[var(--inv-muted)]">
          Surfaced from workbook · all figures placeholder · TODO(data)
        </p>
        <DataTable
          caption="Financial model assumptions"
          columns={["Assumption", "Base", "Bull", "Bear", "Basis"]}
          rows={[
            // TODO(data): pull from financial model workbook
            ["Primary pack margin", "XX%", "XX%", "XX%", "Category comps"],
            ["Secondary take rate", "X%", "X%", "X%", "Marketplace peers"],
            ["Monthly pack velocity (M12)", "X,XXX", "X,XXX", "X,XXX", "Ramp model"],
            ["Inventory turn", "X.Xx", "X.Xx", "X.Xx", "Pool depth"],
            ["Redemption rate", "XX%", "XX%", "XX%", "Vaulted-pack comps"],
          ]}
        />
      </section>

      <section aria-labelledby="year-one">
        <h2
          id="year-one"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Year-one snapshot (base)
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {/* TODO(data): Y1 revenue from model */}
          <Stat label="Y1 revenue" value="$X.XM" hint="Base case" />
          {/* TODO(data): gross margin from model */}
          <Stat label="Gross margin" value="XX%" hint="After COGS / buybacks" />
          {/* TODO(data): contribution breakeven month */}
          <Stat label="Contribution breakeven" value="MXX" hint="Month index" />
        </div>
      </section>

      <section aria-labelledby="fin-docs">
        <h2
          id="fin-docs"
          className="font-[family-name:var(--font-inv-display)] text-xl font-semibold tracking-tight text-[var(--inv-ink)]"
        >
          Documents
        </h2>
        <div className="mt-4 rounded-lg border border-[var(--inv-border)] bg-[var(--inv-panel)] px-4">
          <DocRow
            title="Financial model"
            href="/docs/investors/financial-model.xlsx"
            status="ready"
            meta="XLSX · assumptions & scenarios"
          />
          <DocRow
            title="Scenario summary"
            href="/docs/investors/scenario-summary.pdf"
            status="prep"
            meta="PDF · base / bull / bear narrative"
          />
        </div>
      </section>
    </div>
  );
}
