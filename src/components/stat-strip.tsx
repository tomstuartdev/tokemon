"use client";

import { useEffect, useState } from "react";
import type { HomeStats } from "@/types";
import { getHomeStats } from "@/lib/api/community";
import { LiveDot } from "./misc";
import { Money } from "./money";

export function StatStrip() {
  const [stats, setStats] = useState<HomeStats | null>(null);
  useEffect(() => {
    getHomeStats().then(setStats).catch(() => setStats(null));
  }, []);

  return (
    <section
      aria-label="Platform stats"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      <Stat
        label="Cards vaulted"
        value={stats ? stats.cardsVaulted.toLocaleString() : "—"}
      />
      <div className="rounded-2xl border border-hairline bg-surface px-5 py-4">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-secondary">
          Value pulled today
        </p>
        <p className="mt-1 text-2xl font-bold">
          {stats ? <Money value={stats.valuePulledTodayGBP} /> : "—"}
        </p>
      </div>
      <Stat
        label="Ripping right now"
        value={stats ? String(stats.liveRippers) : "—"}
        live
      />
    </section>
  );
}

function Stat({
  label,
  value,
  live,
}: {
  label: string;
  value: string;
  live?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface px-5 py-4">
      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-secondary">
        {label}
        {live && <LiveDot />}
      </p>
      <p className="mt-1 font-mono text-2xl font-bold">{value}</p>
    </div>
  );
}
