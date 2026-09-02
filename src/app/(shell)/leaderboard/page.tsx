"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { LeaderboardEntry } from "@/types";
import { getLeaderboard } from "@/lib/api/community";
import { shortDate } from "@/lib/format";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { HeroRadialBackground } from "@/components/ui/background-snippets";
import { PageHeroTitle } from "@/components/ui/page-hero-title";
import { cn } from "@/lib/utils";
import "./leaderboard.css";

type Period = "week" | "month" | "all";

const PERIODS: { id: Period; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All Time" },
];

const PAGE_SIZE = 10;

const ROW_GRID =
  "grid w-full items-center gap-3 px-4 py-3.5 sm:px-6 " +
  "grid-cols-[2.75rem_minmax(0,1.5fr)_auto] " +
  "md:grid-cols-[3.25rem_minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,1.1fr)]";

function pointsFor(entry: LeaderboardEntry) {
  return Math.round(entry.portfolioValueGBP * 76 + entry.totalPulls * 40);
}

function formatPoints(n: number) {
  return n.toLocaleString("en-US");
}

function padRank(rank: number) {
  return String(rank).padStart(2, "0");
}

function pageItems(current: number, total: number): Array<number | "gap"> {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "gap", total];
  if (current >= total - 2) return [1, "gap", total - 2, total - 1, total];
  return [1, "gap", current, "gap", total];
}

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<Period>("all");
  const [entries, setEntries] = useState<LeaderboardEntry[] | null>(null);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<LeaderboardEntry | null>(null);
  const [page, setPage] = useState(1);

  const load = useCallback(() => {
    setError(false);
    setLoading(true);
    getLeaderboard(period)
      .then((rows) => {
        setEntries(rows);
        setPage(1);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [period]);

  useEffect(load, [load]);

  const totalPages = Math.max(1, Math.ceil((entries?.length ?? 0) / PAGE_SIZE));
  const pageRows = useMemo(() => {
    if (!entries) return [];
    const start = (page - 1) * PAGE_SIZE;
    return entries.slice(start, start + PAGE_SIZE);
  }, [entries, page]);

  return (
    <HeroRadialBackground aurora="leaderboard" className="lb-page min-h-full text-white">
      <PageHeroTitle>Leaderboard</PageHeroTitle>
      <div className="relative z-[1] mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 md:px-10">
        {error ? (
          <ErrorBlock message="Couldn't load the leaderboard." onRetry={load} />
        ) : !entries && loading ? (
          <LoadingBlock label="Ranking trainers…" />
        ) : entries ? (
          <div className={cn(loading && "pointer-events-none opacity-60")}>
            <Podium
              first={entries[0]}
              second={entries[1]}
              third={entries[2]}
              period={period}
              onPeriod={setPeriod}
              onSelect={setSelected}
            />

            <div className="mt-10 md:mt-14">
              <div
                className={cn(
                  ROW_GRID,
                  "px-4 pb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35 sm:px-6",
                )}
              >
                <span>#</span>
                <span>Name</span>
                <span className="hidden md:block">Volume</span>
                <span className="hidden md:block">Claw Pulls</span>
                <span className="text-right md:text-left">Points</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {pageRows.map((entry) => (
                  <button
                    key={entry.username}
                    type="button"
                    onClick={() => setSelected(entry)}
                    className={cn("lb-row", ROW_GRID, "text-left")}
                    aria-label={`Rank ${entry.rank}: ${entry.username}, ${formatPoints(pointsFor(entry))} points`}
                  >
                    <span className="font-display text-lg font-bold tabular-nums text-white/80 sm:text-xl">
                      {padRank(entry.rank)}
                    </span>
                    <span className="flex min-w-0 items-center gap-3">
                      <Avatar
                        hue={entry.avatar}
                        size={36}
                        username={entry.username}
                      />
                      <span className="truncate font-semibold text-white/90">
                        {entry.username}
                      </span>
                    </span>
                    <span className="hidden font-mono text-sm text-white/80 md:block">
                      <Money value={entry.portfolioValueGBP} />
                    </span>
                    <span className="hidden font-mono text-sm tabular-nums text-white/80 md:block">
                      {entry.totalPulls.toLocaleString("en-US")}
                    </span>
                    <span className="text-right font-display text-base font-bold tabular-nums text-white sm:text-lg md:text-left">
                      {formatPoints(pointsFor(entry))}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-xl text-[11px] leading-relaxed text-white/35">
                *Top weekly users earn prizes like vouchers and cards. Rewards
                drop weekly, and the leaderboard resets every Monday at 00:00
                UTC.
              </p>
              <Pagination page={page} totalPages={totalPages} onPage={setPage} />
            </div>
          </div>
        ) : null}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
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
              className="lb-row w-full max-w-sm p-6 text-center"
            >
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close profile"
                  className="text-white/50 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex justify-center">
                <Avatar
                  hue={selected.avatar}
                  size={72}
                  username={selected.username}
                />
              </div>
              <h2 className="mt-3 font-display text-xl font-bold">
                @{selected.username}
              </h2>
              <p className="text-xs text-white/45">
                Trainer since {shortDate(selected.joinedAt)}
              </p>
              <div className="mt-5 flex justify-center">
                <CardSlab card={selected.bestPull} size="md" showValue />
              </div>
              <p className="mt-2 text-[10px] uppercase tracking-widest text-white/40">
                Best pull
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-black/30 p-3">
                  <dt className="text-[10px] uppercase tracking-widest text-white/40">
                    Claw pulls
                  </dt>
                  <dd className="font-mono text-lg font-bold">
                    {selected.totalPulls.toLocaleString("en-US")}
                  </dd>
                </div>
                <div className="rounded-xl bg-black/30 p-3">
                  <dt className="text-[10px] uppercase tracking-widest text-white/40">
                    Points
                  </dt>
                  <dd className="font-display text-lg font-bold">
                    {formatPoints(pointsFor(selected))}
                  </dd>
                </div>
              </dl>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </HeroRadialBackground>
  );
}

function Podium({
  first,
  second,
  third,
  period,
  onPeriod,
  onSelect,
}: {
  first?: LeaderboardEntry;
  second?: LeaderboardEntry;
  third?: LeaderboardEntry;
  period: Period;
  onPeriod: (p: Period) => void;
  onSelect: (e: LeaderboardEntry) => void;
}) {
  return (
    <section className="relative overflow-hidden pb-4 pt-2">
      <p
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[8%] z-0 w-[140%] -translate-x-1/2 select-none text-center font-hero-serif text-[clamp(3.25rem,16vw,9.5rem)] font-extrabold leading-none tracking-tight text-violet-200/[0.11]"
      >
        Leaderboard
      </p>

      <div className="relative z-[1] mb-6 flex items-end justify-end gap-4 sm:mb-2">
        <div
          role="tablist"
          aria-label="Leaderboard period"
          className="inline-flex rounded-full border border-white/12 bg-black/35 p-1 backdrop-blur-md"
        >
          {PERIODS.map((p) => {
            const active = period === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onPeriod(p.id)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-xs font-semibold transition sm:px-4 sm:text-sm",
                  active
                    ? "bg-white text-[#12081f]"
                    : "text-white/60 hover:text-white",
                )}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative z-[1] mt-4 flex items-end justify-center gap-3 sm:mt-8 sm:gap-8 md:gap-12">
        {second && (
          <PodiumPlace entry={second} place={2} onSelect={onSelect} />
        )}
        {first && <PodiumPlace entry={first} place={1} onSelect={onSelect} />}
        {third && <PodiumPlace entry={third} place={3} onSelect={onSelect} />}
      </div>
    </section>
  );
}

function PodiumPlace({
  entry,
  place,
  onSelect,
}: {
  entry: LeaderboardEntry;
  place: 1 | 2 | 3;
  onSelect: (e: LeaderboardEntry) => void;
}) {
  const size = place === 1 ? 72 : 58;
  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      className="flex flex-col items-center text-center"
      aria-label={`Rank ${entry.rank}: ${entry.username}, ${formatPoints(pointsFor(entry))} points`}
    >
      <Avatar hue={entry.avatar} size={size} username={entry.username} />
      <p className="mt-2 max-w-[9rem] truncate text-sm font-semibold text-white sm:max-w-[11rem] sm:text-base">
        {entry.username}
      </p>
      <p className="mb-3 font-display text-xs font-bold tabular-nums text-white/70 sm:text-sm">
        {formatPoints(pointsFor(entry))} points
      </p>
      <span className="lb-plinth" data-place={place} aria-hidden>
        <span className="lb-plinth__top" />
        <span className="lb-plinth__body">
          <span className="lb-plinth__front" />
          <span className="lb-plinth__side" />
        </span>
      </span>
    </button>
  );
}

function Pagination({
  page,
  totalPages,
  onPage,
}: {
  page: number;
  totalPages: number;
  onPage: (n: number) => void;
}) {
  const items = pageItems(page, totalPages);
  const btn =
    "flex h-9 w-9 items-center justify-center rounded-md border text-sm font-semibold transition disabled:opacity-30";

  return (
    <nav aria-label="Leaderboard pages" className="flex items-center gap-1.5">
      <button
        type="button"
        className={cn(btn, "border-white/15 text-white/70 hover:text-white")}
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(Math.max(1, page - 1))}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {items.map((item, i) =>
        item === "gap" ? (
          <span key={`gap-${i}`} className="px-1 text-white/40">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPage(item)}
            className={cn(
              btn,
              item === page
                ? "border-white bg-white text-[#12081f]"
                : "border-white/15 text-white/70 hover:border-white/30 hover:text-white",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        className={cn(btn, "border-white/15 text-white/70 hover:text-white")}
        aria-label="Next page"
        disabled={page >= totalPages}
        onClick={() => onPage(Math.min(totalPages, page + 1))}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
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
  const radius = Math.max(8, Math.round(size * 0.22));
  return (
    <span
      role="img"
      aria-label={`Avatar of ${username}`}
      className="inline-flex shrink-0 items-center justify-center font-display font-bold uppercase text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        borderRadius: radius,
        background: `linear-gradient(145deg, hsl(${h} 72% 58%), hsl(${h + 28} 70% 32%))`,
        boxShadow:
          "inset 0 1px 0 rgba(255,255,255,0.35), 0 8px 20px rgba(0,0,0,0.35)",
      }}
    >
      {username[0]}
    </span>
  );
}
