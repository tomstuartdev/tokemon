"use client";

import { useEffect, useState } from "react";
import type { HomeStats } from "@/types";
import { getHomeStats } from "@/lib/api/community";
import { useMoney } from "@/lib/use-money";
import { LiveDot } from "./misc";

export function StatStrip() {
  const money = useMoney();
  const [stats, setStats] = useState<HomeStats | null>(null);
  useEffect(() => {
    getHomeStats().then(setStats).catch(() => setStats(null));
  }, []);

  const items = [
    {
      label: "Cards vaulted",
      value: stats ? stats.cardsVaulted.toLocaleString() : "—",
    },
    {
      label: "Value pulled today",
      value: stats ? money(stats.valuePulledTodayGBP) : "—",
    },
    {
      label: "Ripping right now",
      value: stats ? String(stats.liveRippers) : "—",
      live: true,
    },
  ];

  return (
    <section
      aria-label="Platform stats"
      className="grid grid-cols-1 gap-3 sm:grid-cols-3"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-2xl border border-hairline bg-surface px-5 py-4"
        >
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-secondary">
            {item.label}
            {item.live && <LiveDot />}
          </p>
          <p className="mt-1 font-mono text-2xl font-bold">{item.value}</p>
        </div>
      ))}
    </section>
  );
}
