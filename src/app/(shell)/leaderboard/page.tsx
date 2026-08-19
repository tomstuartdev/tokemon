"use client";

import { useCallback, useEffect, useState } from "react";
import type { LeaderboardEntry } from "@/types";
import { getLeaderboard } from "@/lib/api/community";
import { shortDate } from "@/lib/format";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { AnimatePresence, motion } from "framer-motion";
import { XIcon } from "@/components/icons";

type Period = "week" | "all";

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>("week");
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);

  const load = useCallback(() => {
    setError(false);
    setEntries(null);
    getLeaderboard(period)
      .then(setEntries)
      .catch(() => setError(true));
  }, [period]);

  useEffect(load, [load]);

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        Leaderboard
      </h1>

      <div role="tablist" aria-label="Leaderboard period" className="mt-6 inline-flex rounded-xl bg-surface-alt p-1">
        {(["week", "all"] as Period[]).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={period === p}
            onClick={() => setPeriod(p)}
            className={`rounded-lg px-5 py-2 text-sm font-bold transition-colors ${
              period === p ? "bg-accent text-accent-text-on" : "text-secondary hover:text-primary"
            }`}
          >
            {p === "week" ? "This week" : "All time"}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mt-8">
          <ErrorBlock message="Couldn't load the leaderboard." onRetry={load} />
        </div>
      ) : !entries ? (
        <LoadingBlock label="Ranking trainers…" />
      ) : (
        <>
          {/* podium */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {[entries[1], entries[0], entries[2]].filter(Boolean).map((e, i) => {
              const isFirst = e.rank === 1;
              return (
                <button
                  key={e.username}
                  onClick={() => setSelected(e)}
                  className={`flex flex-col items-center rounded-2xl border bg-surface p-6 text-center transition-colors hover:border-primary/25 ${
                    isFirst
                      ? "border-rarity-chase sm:-mt-4"
                      : "border-hairline"
                  } ${i === 0 ? "sm:order-1" : i === 1 ? "sm:order-2" : "sm:order-3"}`}
                >
                  <span
                    className={`font-mono text-2xl font-bold ${isFirst ? "text-rarity-chase" : "text-secondary"}`}
                  >
                    #{e.rank}
                  </span>
                  <Avatar hue={e.avatar} size={isFirst ? 64 : 52} username={e.username} />
                  <p className="mt-2 font-display font-bold">@{e.username}</p>
                  <p className="text-sm text-secondary">
                    <Money value={e.portfolioValueGBP} />
                  </p>
                  <div className="mt-4">
                    <CardSlab card={e.bestPull} size={isFirst ? "md" : "sm"} />
                  </div>
                  <p className="mt-2 text-[10px] uppercase tracking-widest text-secondary">
                    Best pull
                  </p>
                </button>
              );
            })}
          </div>

          {/* table */}
          <div className="mt-8 overflow-x-auto rounded-2xl border border-hairline">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-hairline bg-surface text-left text-[11px] uppercase tracking-widest text-secondary">
                  <th className="px-4 py-3 font-semibold">Rank</th>
                  <th className="px-4 py-3 font-semibold">Trainer</th>
                  <th className="hidden px-4 py-3 font-semibold sm:table-cell">Best pull</th>
                  <th className="px-4 py-3 font-semibold">Pulls</th>
                  <th className="px-4 py-3 font-semibold">Portfolio</th>
                </tr>
              </thead>
              <tbody>
                {entries.slice(3).map((e) => (
                  <tr
                    key={e.username}
                    onClick={() => setSelected(e)}
                    className="cursor-pointer border-b border-hairline transition-colors last:border-0 hover:bg-surface-alt"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-secondary">#{e.rank}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2.5 font-semibold">
                        <Avatar hue={e.avatar} size={28} username={e.username} />
                        @{e.username}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 text-secondary sm:table-cell">
                      {e.bestPull.name}
                    </td>
                    <td className="px-4 py-3 font-mono">{e.totalPulls}</td>
                    <td className="px-4 py-3 font-bold">
                      <Money value={e.portfolioValueGBP} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* public profile modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-overlay p-4 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Profile of ${selected.username}`}
              initial={{ y: 24, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 24, scale: 0.97 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-hairline bg-surface p-6 text-center"
            >
              <div className="flex justify-end">
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close profile"
                  className="text-secondary hover:text-primary"
                >
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
              <div className="flex justify-center">
                <Avatar hue={selected.avatar} size={72} username={selected.username} />
              </div>
              <h2 className="mt-3 font-display text-xl font-bold">
                @{selected.username}
              </h2>
              <p className="text-xs text-secondary">
                Trainer since {shortDate(selected.joinedAt)}
              </p>
              <div className="mt-5 flex justify-center">
                <CardSlab card={selected.bestPull} size="md" showValue />
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-widest text-secondary">
                Best pull
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-surface p-3">
                  <dt className="text-[10px] uppercase tracking-widest text-secondary">Total pulls</dt>
                  <dd className="font-mono text-lg font-bold">{selected.totalPulls}</dd>
                </div>
                <div className="rounded-xl bg-surface p-3">
                  <dt className="text-[10px] uppercase tracking-widest text-secondary">Portfolio</dt>
                  <dd className="text-lg font-bold">
                    <Money value={selected.portfolioValueGBP} />
                  </dd>
                </div>
              </dl>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Avatar({
  hue,
  size,
  username,
}: {
  hue: string;
  size: number;
  username: string;
}) {
  const h = Number(hue.replace("hue:", "")) || 200;
  return (
    <span
      role="img"
      aria-label={`Avatar of ${username}`}
      className="inline-flex items-center justify-center rounded-full font-display font-bold uppercase text-accent-text-on"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(135deg, hsl(${h} 70% 50%), hsl(${h + 40} 70% 35%))`,
      }}
    >
      {username[0]}
    </span>
  );
}
