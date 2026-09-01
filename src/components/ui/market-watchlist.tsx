"use client";

import { useMemo, useState } from "react";
import { ChevronDown as CaretDown, ChevronUp as CaretUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMoney } from "@/lib/use-money";

/** Catcha accent #7b5cfc — selection rail / active row wash. */
const ACCENT: [number, number, number] = [123, 92, 252];
const CHART = {
  blue: "var(--chart-1, #489ffa)",
  green: "var(--chart-2, #4dbe95)",
  amber: "var(--chart-3, #c27c58)",
  yellow: "var(--chart-4, #e9ec89)",
  purple: "var(--chart-5, #c88fcf)",
} as const;
const HAIRLINE =
  "color-mix(in srgb, var(--foreground, var(--text-primary)) 5.5%, transparent)";
const SANS = "inherit";
const SURFACE = "var(--card, var(--bg-surface))";
const TEXT = "var(--foreground, var(--text-primary))";
const TEXT_MUTED = "var(--muted-foreground, var(--text-muted))";
const UP = `var(--success, ${CHART.green})`;
const DOWN = "var(--danger, var(--chart-down, #e06a6a))";

const accentRgba = (a: number, c: [number, number, number] = ACCENT) =>
  `rgba(${c[0]},${c[1]},${c[2]},${a})`;

export type Asset = {
  /** Stable identity when symbols can repeat (same print, different grade). */
  id?: string;
  symbol: string;
  name: string;
  price: number;
  /** 30-day change in percentage points (e.g. 3.82 for +3.82%). */
  change: number;
  points: number[];
};

const ASSETS: Asset[] = [
  {
    symbol: "NVDA",
    name: "NVIDIA",
    price: 136.24,
    change: 3.82,
    points: [3, 5, 4, 8, 7, 12, 11, 15],
  },
  {
    symbol: "AMZN",
    name: "Amazon",
    price: 178.52,
    change: 1.46,
    points: [4, 4, 6, 5, 8, 7, 10, 12],
  },
  {
    symbol: "SPY",
    name: "S&P 500 ETF",
    price: 604.21,
    change: 0.48,
    points: [6, 7, 6, 8, 9, 8, 10, 11],
  },
  {
    symbol: "AAPL",
    name: "Apple",
    price: 212.33,
    change: -0.72,
    points: [12, 11, 13, 10, 9, 10, 8, 7],
  },
  {
    symbol: "VIX",
    name: "Volatility",
    price: 14.88,
    change: -2.14,
    points: [14, 13, 15, 12, 11, 9, 10, 7],
  },
];

function assetKey(asset: Asset): string {
  return asset.id ?? asset.symbol;
}

function Sparkline({ asset }: { asset: Asset }) {
  const points = asset.points;
  if (points.length < 2) {
    return <span className="inline-block h-7 w-20" aria-hidden />;
  }
  const max = Math.max(...points);
  const min = Math.min(...points);
  const path = points
    .map((value, index) => {
      const x = 2 + (index / (points.length - 1)) * 76;
      const y = 3 + (1 - (value - min) / (max - min || 1)) * 23;
      return `${index ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const up = asset.change >= 0;
  return (
    <svg viewBox="0 0 80 30" className="h-7 w-20" aria-hidden>
      <path
        d={path}
        fill="none"
        stroke={up ? UP : DOWN}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SortButton({
  label,
  sortKey,
  active,
  descending,
  align = "start",
  onClick,
}: {
  label: string;
  sortKey: "symbol" | "change";
  active: boolean;
  descending: boolean;
  align?: "start" | "end";
  onClick: () => void;
}) {
  const Icon = descending ? CaretDown : CaretUp;
  return (
    <button
      type="button"
      data-sort={sortKey}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors",
        align === "end" && "ml-auto",
      )}
      style={{ color: active ? TEXT : TEXT_MUTED }}
      aria-pressed={active}
      aria-sort={
        active ? (descending ? "descending" : "ascending") : "none"
      }
    >
      {label}
      {active ? <Icon className="size-3" aria-hidden strokeWidth={2.4} /> : null}
    </button>
  );
}

const COLS =
  "grid grid-cols-[minmax(0,1.4fr)_auto_minmax(4.25rem,auto)_minmax(4.5rem,auto)] items-center gap-x-3";

export type MarketWatchlistProps = {
  assets?: Asset[];
  title?: string;
  emptyLabel?: string;
  className?: string;
  /** Initial Chg % direction. Falling lists pass `false` so the steepest drop is first. */
  defaultDescending?: boolean;
};

export function MarketWatchlist({
  assets,
  title = "Market Watchlist",
  emptyLabel = "No markets met the sale-count threshold.",
  className,
  defaultDescending = true,
}: MarketWatchlistProps) {
  const money = useMoney();
  const source = assets ?? ASSETS;
  const [sort, setSort] = useState<"symbol" | "change">("change");
  const [descending, setDescending] = useState(defaultDescending);
  const [active, setActive] = useState<string | null>(null);

  const rows = useMemo(() => {
    const list = [...source];
    list.sort((a, b) => {
      if (sort === "symbol") {
        const cmp = a.symbol.localeCompare(b.symbol, undefined, {
          sensitivity: "base",
        });
        return descending ? -cmp : cmp;
      }
      return descending ? b.change - a.change : a.change - b.change;
    });
    return list;
  }, [source, sort, descending]);

  const selected = useMemo(() => {
    if (active && rows.some((row) => assetKey(row) === active)) return active;
    return rows[0] ? assetKey(rows[0]) : "";
  }, [active, rows]);

  function onSort(next: "symbol" | "change") {
    if (sort === next) {
      setDescending((value) => !value);
      return;
    }
    setSort(next);
    setDescending(next === "change");
  }

  return (
    <div
      className={cn("overflow-hidden rounded-xl border", className)}
      style={{
        background: SURFACE,
        borderColor: HAIRLINE,
        fontFamily: SANS,
        color: TEXT,
      }}
    >
      <div
        className="px-4 py-3 sm:px-5"
        style={{ borderBottom: `1px solid ${HAIRLINE}` }}
      >
        <h3 className="text-sm font-semibold tracking-[-0.02em]">{title}</h3>
      </div>

      <div
        className={cn(COLS, "px-4 py-2.5 sm:px-5")}
        style={{ borderBottom: `1px solid ${HAIRLINE}` }}
      >
        <SortButton
          label="Symbol"
          sortKey="symbol"
          active={sort === "symbol"}
          descending={descending}
          onClick={() => onSort("symbol")}
        />
        <span className="w-20" aria-hidden />
        <span
          className="text-right text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: TEXT_MUTED }}
        >
          Last
        </span>
        <div className="flex justify-end">
          <SortButton
            label="Chg %"
            sortKey="change"
            active={sort === "change"}
            descending={descending}
            align="end"
            onClick={() => onSort("change")}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p
          className="px-4 py-8 text-sm sm:px-5"
          style={{ color: TEXT_MUTED }}
        >
          {emptyLabel}
        </p>
      ) : (
        <ul className="m-0 list-none p-0">
          {rows.map((asset) => {
            const key = assetKey(asset);
            const isActive = key === selected;
            const up = asset.change >= 0;
            const Icon = up ? CaretUp : CaretDown;
            const abs = Math.abs(asset.change).toFixed(2);
            return (
              <li key={key}>
                <button
                  type="button"
                  onClick={() => setActive(key)}
                  className={cn(
                    COLS,
                    "relative w-full px-4 py-2.5 text-left transition-colors sm:px-5",
                  )}
                  style={{
                    background: isActive ? accentRgba(0.1) : "transparent",
                    borderBottom: `1px solid ${HAIRLINE}`,
                  }}
                  aria-current={isActive ? "true" : undefined}
                >
                  {isActive ? (
                    <span
                      className="absolute inset-y-0 left-0 w-[2px]"
                      style={{ background: accentRgba(1) }}
                      aria-hidden
                    />
                  ) : null}
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[13px] font-semibold tracking-[-0.02em]">
                      {asset.symbol}
                    </span>
                    <span
                      className="truncate text-[11px]"
                      style={{ color: TEXT_MUTED }}
                    >
                      {asset.name}
                    </span>
                  </span>
                  <Sparkline asset={asset} />
                  <span className="text-right text-[13px] font-medium tabular-nums tracking-[-0.02em]">
                    {money(asset.price)}
                  </span>
                  <span
                    className="inline-flex items-center justify-end gap-0.5 text-[13px] font-semibold tabular-nums"
                    style={{ color: up ? UP : DOWN }}
                  >
                    <Icon className="size-3 shrink-0" aria-hidden strokeWidth={2.6} />
                    {up ? "+" : "−"}
                    {abs}%
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default MarketWatchlist;

/** Sandbox / Storybook helper. Not routed. */
export function Demo() {
  return <MarketWatchlist />;
}
