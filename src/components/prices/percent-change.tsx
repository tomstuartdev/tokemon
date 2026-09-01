import { changeTone } from "@/components/prices/trend-sparkline";
import { cn } from "@/lib/utils";

export function formatPctPoints(change: number, signed = false): string {
  const abs = (Math.abs(change) * 100).toFixed(2);
  if (signed) return `${change >= 0 ? "+" : "−"}${abs}%`;
  return `${abs}%`;
}

export function formatIndexValue(value: number): string {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}

export function PercentChange({
  change,
  suffix,
  signed = false,
  className,
}: {
  change: number;
  suffix?: string;
  signed?: boolean;
  className?: string;
}) {
  const tone = changeTone(change);
  const arrow = tone === "down" ? "▼" : tone === "up" ? "▲" : "–";
  return (
    <span
      className={cn("prices-pct", `prices-pct--${tone}`, className)}
      data-tone={tone}
    >
      <span aria-hidden className="prices-pct__arrow">
        {arrow}
      </span>
      <span>
        {formatPctPoints(change, signed)}
        {suffix ? ` ${suffix}` : ""}
      </span>
    </span>
  );
}
