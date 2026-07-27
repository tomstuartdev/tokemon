"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Pull } from "@/types";
import { getPulls, injectRandomPull } from "@/lib/api/pulls";
import { PACKS } from "@/lib/mock/seed";
import { relativeTime } from "@/lib/format";
import { useMoney } from "@/lib/use-money";
import { CardSlab } from "@/components/card-slab";
import { EmptyState, ErrorBlock, LiveDot, LoadingBlock } from "@/components/misc";

export default function PullsPage() {
  const money = useMoney();
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [error, setError] = useState(false);
  const [chaseOnly, setChaseOnly] = useState(false);
  // ids present on first load — anything newer animates in from the top
  const [initialIds, setInitialIds] = useState<Set<string> | null>(null);

  const load = useCallback(() => {
    setError(false);
    getPulls({ chaseOnly, limit: 40 })
      .then((data) => {
        setPulls(data);
        setInitialIds((prev) => prev ?? new Set(data.map((p) => p.id)));
      })
      .catch(() => setError(true));
  }, [chaseOnly]);

  useEffect(load, [load]);

  // inject a fresh pull every 8–15s to keep the feed alive
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const tick = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        const pull = injectRandomPull();
        setPulls((prev) => {
          if (!prev) return prev;
          if (chaseOnly && pull.card.rarity !== "chase") return prev;
          return [pull, ...prev].slice(0, 50);
        });
        tick();
      }, 8000 + Math.random() * 7000);
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [chaseOnly]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
          Live pulls
          <LiveDot />
        </h1>
        <div role="group" aria-label="Filter pulls" className="inline-flex rounded-xl bg-surface-alt p-1">
          {[
            { id: false, label: "All pulls" },
            { id: true, label: "Chase only" },
          ].map((f) => (
            <button
              key={String(f.id)}
              aria-pressed={chaseOnly === f.id}
              onClick={() => setChaseOnly(f.id)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition-colors ${
                chaseOnly === f.id
                  ? "bg-accent text-accent-text-on"
                  : "text-secondary hover:text-primary"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8">
        {error ? (
          <ErrorBlock message="Couldn't load the feed." onRetry={load} />
        ) : !pulls ? (
          <LoadingBlock label="Tuning into the feed…" />
        ) : pulls.length === 0 ? (
          <EmptyState
            title="No chase pulls right now"
            message="The big hits come when they come. Watch this space."
          />
        ) : (
          <ul className="space-y-3">
            <AnimatePresence initial={false}>
              {pulls.map((pull) => {
                const pack = PACKS.find((p) => p.id === pull.packId);
                const isNew = initialIds ? !initialIds.has(pull.id) : false;
                return (
                  <motion.li
                    key={pull.id}
                    initial={isNew ? { opacity: 0, y: -24, scale: 0.98 } : false}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 240, damping: 22 }}
                  >
                    <Link
                      href={`/pull/${pull.id}`}
                      className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-4 transition-colors hover:border-primary/25"
                    >
                      <CardSlab card={pull.card} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold">
                          @{pull.username} pulled{" "}
                          <span className="font-display">{pull.card.name}</span>
                        </p>
                        <p className="mt-0.5 text-sm text-secondary">
                          {pack?.name ?? "Pokéball"} ·{" "}
                          {pull.card.gradeCompany} {pull.card.grade} ·{" "}
                          {relativeTime(pull.pulledAt)}
                        </p>
                      </div>
                      <p className="shrink-0 font-mono text-lg font-bold">
                        {money(pull.card.estimatedValueGBP)}
                      </p>
                    </Link>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  );
}
