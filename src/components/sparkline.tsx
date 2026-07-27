"use client";

import { money } from "@/lib/format";
import { useCurrency } from "@/lib/store/currency";

/** Lightweight SVG line chart for price histories — no chart lib needed. */
export function Sparkline({
  points,
  className = "",
  height = 56,
  stroke = "var(--accent)",
  showAxis = false,
}: {
  points: { date: string; priceGBP: number }[];
  className?: string;
  height?: number;
  stroke?: string;
  showAxis?: boolean;
}) {
  const currency = useCurrency((s) => s.currency);

  if (points.length < 2) {
    return (
      <p className={`text-xs text-secondary ${className}`}>
        Not enough price history yet.
      </p>
    );
  }
  const W = 300;
  const H = height;
  const pad = 4;
  const values = points.map((p) => p.priceGBP);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = (W - pad * 2) / (points.length - 1);
  const y = (v: number) => H - pad - ((v - min) / range) * (H - pad * 2);
  const d = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${pad + i * step},${y(p.priceGBP).toFixed(1)}`)
    .join(" ");
  const up = values[values.length - 1] >= values[0];

  return (
    <svg
      viewBox={`0 0 ${W} ${H + (showAxis ? 16 : 0)}`}
      className={`w-full ${className}`}
      role="img"
      aria-label={`Price chart from ${money(min, { currency })} to ${money(max, { currency })}`}
    >
      <path
        d={`${d} L${pad + (points.length - 1) * step},${H} L${pad},${H} Z`}
        fill={up ? "var(--success)" : "var(--danger)"}
        opacity={0.12}
      />
      <path d={d} fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round" />
      {showAxis && (
        <>
          <text x={pad} y={H + 13} fontSize={9} fill="var(--text-secondary)">
            30d ago
          </text>
          <text x={W - pad} y={H + 13} fontSize={9} fill="var(--text-secondary)" textAnchor="end">
            today
          </text>
        </>
      )}
    </svg>
  );
}
