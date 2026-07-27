"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PokeballMark } from "./icons";

/** Loading / error / empty helpers so every page handles all three states. */

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="flex flex-col items-center justify-center gap-3 py-20 text-secondary"
    >
      <PokeballMark className="h-8 w-8 animate-spin motion-reduce:animate-none" />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorBlock({
  message = "Something went wrong.",
  onRetry,
}: {
  message?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-hairline bg-surface py-16 text-center">
      <p className="text-sm text-secondary">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-text-on"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  message,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  message?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-hairline bg-surface px-6 py-16 text-center">
      <PokeballMark className="h-10 w-10 opacity-40" />
      <h3 className="font-display text-lg font-bold">{title}</h3>
      {message && <p className="max-w-sm text-sm text-secondary">{message}</p>}
      {ctaLabel && ctaHref && (
        <Link
          href={ctaHref}
          className="mt-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-accent-text-on"
        >
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}

export function CountdownTimer({
  target,
  className = "",
}: {
  target: string;
  className?: string;
}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - now);
  const d = Math.floor(diff / 86_400_000);
  const h = Math.floor((diff % 86_400_000) / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {d > 0 ? `${d}d ` : ""}
      {pad(h)}:{pad(m)}:{pad(s)}
    </span>
  );
}

export function LiveDot({ label }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="live-dot" aria-hidden />
      {label && (
        <span className="text-xs font-bold uppercase tracking-widest text-live">
          {label}
        </span>
      )}
    </span>
  );
}
