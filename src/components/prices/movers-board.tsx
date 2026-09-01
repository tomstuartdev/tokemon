import { PercentChange } from "@/components/prices/percent-change";
import {
  TrendSparkline,
  changeTone,
} from "@/components/prices/trend-sparkline";
import type { MoverRow } from "@/lib/api/prices";
import { cn } from "@/lib/utils";

export function MoverColumn({
  title,
  rows,
  emptyLabel,
}: {
  title: string;
  rows: MoverRow[];
  emptyLabel: string;
}) {
  return (
    <section className="prices-col" aria-label={title}>
      <div className="prices-col__head">
        <span>{title}</span>
        <span className="prices-col__head-mid">
          30 day change
          <abbr
            className="prices-info"
            title="Change in the 30-day median of recorded sales. Markets with fewer than five sales in the window are omitted."
          >
            i
          </abbr>
        </span>
        <span className="prices-col__head-trend">90 day trend</span>
      </div>
      {rows.length === 0 ? (
        <p className="prices-empty">{emptyLabel}</p>
      ) : (
        <ul className="prices-rows">
          {rows.map((row) => (
            <MoverItem key={row.marketId} row={row} />
          ))}
        </ul>
      )}
    </section>
  );
}

function MoverItem({ row }: { row: MoverRow }) {
  const tone = changeTone(row.change30d);
  const recency =
    row.lastSaleAgeDays == null
      ? "no recent sale"
      : row.lastSaleAgeDays === 0
        ? "last sale today"
        : `last sale ${row.lastSaleAgeDays}d ago`;
  return (
    <li className="prices-row">
      <span className="prices-row__who">
        <MoverThumb row={row} />
        <span className="prices-row__meta">
          <span className="prices-row__name">{row.name}</span>
          <span className="prices-row__sub">
            {row.grader} {formatGrade(row.grade)} · {row.setName} #{row.number}
            <span className="prices-row__sales">
              {row.saleCount90d} sales in 90d · {recency}
            </span>
          </span>
        </span>
      </span>
      <PercentChange change={row.change30d} signed className="prices-row__chg" />
      <TrendSparkline
        values={row.sparkline90d}
        tone={tone === "flat" ? "flat" : tone}
        width={132}
        height={36}
        className="prices-row__spark"
      />
    </li>
  );
}

function MoverThumb({ row }: { row: MoverRow }) {
  const initial = row.name.trim().charAt(0).toUpperCase() || "?";
  return (
    <span
      className={cn("prices-thumb", !row.imageUrl && "prices-thumb--fallback")}
    >
      {row.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.imageUrl} alt="" />
      ) : (
        <span aria-hidden>{initial}</span>
      )}
    </span>
  );
}

function formatGrade(grade: number): string {
  return Number.isInteger(grade) ? String(grade) : grade.toFixed(1);
}
