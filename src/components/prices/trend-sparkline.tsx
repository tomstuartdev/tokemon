import { cn } from "@/lib/utils";

/** Static SVG sparkline from a numeric series. No chart library. */
export function TrendSparkline({
  values,
  tone,
  className,
  width = 88,
  height = 32,
}: {
  values: number[];
  tone: "up" | "down" | "flat";
  className?: string;
  width?: number;
  height?: number;
}) {
  if (values.length < 2) {
    return (
      <span className={cn("prices-spark-empty", className)} aria-hidden>
        —
      </span>
    );
  }
  const pad = 1.5;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = (width - pad * 2) / (values.length - 1);
  const y = (v: number) =>
    height - pad - ((v - min) / range) * (height - pad * 2);
  const d = values
    .map(
      (v, i) =>
        `${i === 0 ? "M" : "L"}${(pad + i * step).toFixed(2)},${y(v).toFixed(2)}`,
    )
    .join(" ");
  const color =
    tone === "up"
      ? "var(--success)"
      : tone === "down"
        ? "var(--danger)"
        : "var(--text-muted)";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      className={cn("prices-spark", className)}
      role="img"
      aria-label={
        tone === "up"
          ? "Upward trend"
          : tone === "down"
            ? "Downward trend"
            : "Flat trend"
      }
    >
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function seriesTone(values: number[]): "up" | "down" | "flat" {
  if (values.length < 2) return "flat";
  const delta = values[values.length - 1]! - values[0]!;
  if (Math.abs(delta) < 1e-9) return "flat";
  return delta > 0 ? "up" : "down";
}

export function changeTone(change: number): "up" | "down" | "flat" {
  if (Math.abs(change) < 0.00005) return "flat";
  return change > 0 ? "up" : "down";
}
