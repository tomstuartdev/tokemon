"use client";

import { useId, useMemo, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/design/motion";
import { cn } from "@/lib/utils";

const UP = "var(--success)";
const DOWN = "var(--danger)";
const ACCENT = "var(--accent)";
const EASE = [0.16, 1, 0.3, 1] as const;
const HAIRLINE = "var(--border-hairline)";
const SURFACE = "var(--bg-surface)";
const TEXT = "var(--text-primary)";
const TEXT_MUTED = "var(--text-muted)";

export const SNAPSHOT_PERIODS = [
  "1D",
  "1W",
  "1M",
  "3M",
  "YTD",
  "1Y",
  "All",
] as const;

export type SnapshotPeriod = (typeof SNAPSHOT_PERIODS)[number];

/** Daily points to keep for each tab. Dummy indices are ~90d. */
const PERIOD_DAYS: Record<SnapshotPeriod, number> = {
  "1D": 1,
  "1W": 7,
  "1M": 30,
  "3M": 90,
  YTD: Number.POSITIVE_INFINITY,
  "1Y": Number.POSITIVE_INFINITY,
  All: Number.POSITIVE_INFINITY,
};

function defaultFormatValue(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

function sliceSeries(series: number[], period: SnapshotPeriod): number[] {
  if (series.length === 0) return [];
  const days = PERIOD_DAYS[period];
  if (!Number.isFinite(days) || days >= series.length - 1) return series;
  const count = Math.max(2, Math.min(series.length, Math.floor(days) + 1));
  return series.slice(-count);
}

function formatUpdated(iso: string): string | null {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function hoverStamp(iso: string | undefined, daysBack: number): string {
  const end = iso ? new Date(iso) : new Date();
  if (Number.isNaN(end.getTime())) return "";
  const d = new Date(end.getTime() - daysBack * 86400000);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

function monthTicks(
  count: number,
  lastUpdated: string | undefined,
): { i: number; label: string }[] {
  if (count < 2) return [];
  const end = lastUpdated ? new Date(lastUpdated) : new Date();
  if (Number.isNaN(end.getTime())) return [];
  const target = Math.min(8, count);
  const step = Math.max(1, Math.round((count - 1) / (target - 1)));
  const ticks: { i: number; label: string }[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < count; i += step) {
    const d = new Date(end.getTime() - (count - 1 - i) * 86400000);
    const label = d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();
    if (seen.has(label) && i !== 0) continue;
    seen.add(label);
    ticks.push({ i, label });
  }
  const lastI = count - 1;
  if (ticks[ticks.length - 1]?.i !== lastI) {
    const d = new Date(end.getTime());
    ticks.push({
      i: lastI,
      label: d.toLocaleDateString("en-GB", { month: "short" }).toUpperCase(),
    });
  }
  return ticks;
}

export type MarketSnapshotCardProps = {
  title: string;
  symbol?: string;
  /** Daily index levels; period tabs slice from the end. */
  series: number[];
  lastUpdated?: string;
  venue?: string;
  className?: string;
  defaultPeriod?: SnapshotPeriod;
  formatValue?: (value: number) => string;
  /** `wide` = listing column: full width, area fill, periods in the header. */
  variant?: "card" | "wide";
};

function PeriodTabs({
  period,
  layoutGroup,
  onSelect,
  className,
}: {
  period: SnapshotPeriod;
  layoutGroup: string;
  onSelect: (item: SnapshotPeriod) => void;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center justify-end gap-0.5", className)}>
      {SNAPSHOT_PERIODS.map((item) => {
        const activePeriod = item === period;
        return (
          <button
            key={item}
            type="button"
            onClick={() => onSelect(item)}
            className="relative rounded-md px-2 py-1.5 text-[10px] font-semibold transition-colors"
            style={{
              color: activePeriod ? TEXT : TEXT_MUTED,
              background: activePeriod
                ? "color-mix(in srgb, var(--text-primary) 5.5%, transparent)"
                : "transparent",
            }}
          >
            {item}
            {activePeriod ? (
              <motion.span
                layoutId={layoutGroup}
                className="absolute inset-x-1.5 -bottom-[5px] h-[3px] rounded-t-full"
                style={{ background: ACCENT }}
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function MarketSnapshotCard({
  title,
  symbol,
  series,
  lastUpdated,
  venue,
  className,
  defaultPeriod = "All",
  formatValue = defaultFormatValue,
  variant = "card",
}: MarketSnapshotCardProps) {
  const reduced = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const reactId = useId();
  const fillId = `msnap-fill-${reactId.replace(/:/g, "")}`;
  const layoutGroup = `msnap-period-${reactId}`;
  const wide = variant === "wide";
  const W = wide ? 640 : 320;
  const H = wide ? 210 : 150;
  const padX = wide ? 12 : 8;
  const padTop = 8;
  const padBottom = wide ? 28 : 18;
  const [period, setPeriod] = useState<SnapshotPeriod>(defaultPeriod);
  const [hover, setHover] = useState<number | null>(null);

  const data = useMemo(() => sliceSeries(series, period), [series, period]);
  const min = data.length ? Math.min(...data) * 0.97 : 0;
  const max = data.length ? Math.max(...data) * 1.02 : 1;
  const plotH = H - padTop - padBottom;
  const x = (i: number) =>
    data.length <= 1 ? W / 2 : padX + (i / (data.length - 1)) * (W - padX * 2);
  const y = (v: number) => padTop + (1 - (v - min) / (max - min || 1)) * plotH;
  const path = data
    .map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`)
    .join(" ");
  const area = path
    ? `${path} L${x(data.length - 1).toFixed(1)} ${padTop + plotH} L${x(0).toFixed(1)} ${padTop + plotH} Z`
    : "";
  const active = hover == null ? Math.max(0, data.length - 1) : hover;
  const price = data[active] ?? 0;
  const start = data[0] ?? 0;
  const delta = price - start;
  const pct = start === 0 ? 0 : (delta / start) * 100;
  const up = delta >= 0;
  const tone = up ? UP : DOWN;
  const updatedLabel = lastUpdated ? formatUpdated(lastUpdated) : null;
  const ticks = wide ? monthTicks(data.length, lastUpdated) : [];

  const onMove = (event: PointerEvent<SVGSVGElement>) => {
    const bounds = svgRef.current?.getBoundingClientRect();
    if (!bounds || data.length <= 1) return;
    setHover(
      Math.max(
        0,
        Math.min(
          data.length - 1,
          Math.round(((event.clientX - bounds.left) / bounds.width) * (data.length - 1)),
        ),
      ),
    );
  };

  function selectPeriod(item: SnapshotPeriod) {
    setPeriod(item);
    setHover(null);
  }

  return (
    <div
      className={cn(
        "w-full overflow-hidden",
        wide ? "max-w-none" : "max-w-[340px] rounded-lg border",
        className,
      )}
      style={
        wide
          ? { background: "transparent" }
          : { background: SURFACE, borderColor: HAIRLINE }
      }
    >
      <div
        className={cn(
          "flex gap-3",
          wide
            ? "flex-col px-0 pb-1 pt-0 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
            : "items-start justify-between px-5 pb-2 pt-5",
        )}
      >
        <div>
          <p
            className={cn(
              "font-medium",
              wide
                ? "text-[11px] uppercase tracking-[0.14em]"
                : "text-[11px]",
            )}
            style={{ color: TEXT_MUTED }}
          >
            {title}
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={formatValue(price)}
                className={cn(
                  "font-semibold tracking-[-0.035em]",
                  wide ? "text-[28px] sm:text-[32px]" : "text-[22px]",
                )}
                style={{ color: TEXT }}
                initial={reduced ? false : { opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                {data.length ? formatValue(price) : "—"}
              </motion.span>
            </AnimatePresence>
            {data.length > 0 ? (
              <span className="text-[11px] font-semibold" style={{ color: tone }}>
                {delta >= 0 ? "+" : ""}
                {formatValue(delta)} ({pct >= 0 ? "+" : ""}
                {pct.toFixed(2)}%)
              </span>
            ) : null}
          </div>
        </div>
        {wide ? (
          <PeriodTabs
            period={period}
            layoutGroup={layoutGroup}
            onSelect={selectPeriod}
            className="w-full justify-between sm:w-auto sm:justify-end"
          />
        ) : (
          <span className="text-[12px] font-semibold" style={{ color: TEXT }}>
            {symbol}
          </span>
        )}
      </div>

      <div className={cn("relative", wide ? "px-0" : "px-3")}>
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full touch-none"
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          role="img"
          aria-label={`${title} ${data.length ? formatValue(price) : "index"} over ${period}`}
        >
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={tone} stopOpacity={wide ? 0.32 : 0.22} />
              <stop offset="100%" stopColor={tone} stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.33, 0.66].map((p) => (
            <line
              key={p}
              x1={padX}
              x2={W - padX}
              y1={padTop + p * plotH}
              y2={padTop + p * plotH}
              stroke={HAIRLINE}
              strokeDasharray="2 5"
            />
          ))}
          {area ? (
            <path d={area} fill={`url(#${fillId})`} />
          ) : null}
          {path ? (
            <motion.path
              key={period}
              d={path}
              fill="none"
              stroke={tone}
              strokeWidth={wide ? "2" : "1.8"}
              strokeLinecap="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE }}
            />
          ) : null}
          {hover != null && data.length > 0 ? (
            <>
              <line
                x1={x(active)}
                x2={x(active)}
                y1={padTop}
                y2={padTop + plotH}
                stroke="color-mix(in srgb, var(--text-primary) 16%, transparent)"
              />
              <circle
                cx={x(active)}
                cy={y(price)}
                r="3"
                fill={tone}
                stroke={wide ? "#000" : SURFACE}
                strokeWidth="1.5"
              />
            </>
          ) : null}
          {ticks.map((tick) => (
            <text
              key={`${tick.i}-${tick.label}`}
              x={x(tick.i)}
              y={H - 6}
              textAnchor="middle"
              fill={TEXT_MUTED}
              fontSize="9"
              fontWeight="600"
            >
              {tick.label}
            </text>
          ))}
        </svg>
        {hover != null && data.length > 0 ? (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[9px] tabular-nums"
            style={{
              left: `${((x(active) / W) * 100).toFixed(1)}%`,
              background: SURFACE,
              borderColor: HAIRLINE,
              color: TEXT_MUTED,
              boxShadow: "0 6px 18px rgba(0,0,0,0.35)",
            }}
            role="status"
          >
            {hoverStamp(lastUpdated, data.length - 1 - active)}
          </div>
        ) : null}
      </div>

      {wide ? (
        updatedLabel || venue ? (
          <div
            className="mt-1 flex items-center justify-between text-[10px] tabular-nums"
            style={{ color: TEXT_MUTED }}
          >
            <span>{updatedLabel ? `Updated ${updatedLabel}` : "\u00a0"}</span>
            <span>{venue ?? ""}</span>
          </div>
        ) : null
      ) : (
        <div className="border-t px-4 pb-4 pt-3" style={{ borderColor: HAIRLINE }}>
          <PeriodTabs
            period={period}
            layoutGroup={layoutGroup}
            onSelect={selectPeriod}
            className="w-full justify-between"
          />
          <div
            className="mt-3 flex items-center justify-between text-[10px] tabular-nums"
            style={{ color: TEXT_MUTED }}
          >
            <span>{updatedLabel ? `Updated ${updatedLabel}` : "\u00a0"}</span>
            <span>{venue ?? ""}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default MarketSnapshotCard;
