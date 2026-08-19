"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Pull } from "@/types";
import { getPulls } from "@/lib/api/pulls";
import { relativeTime } from "@/lib/format";
import { MOTION } from "@/lib/design/motion";
import { CardSlab } from "./card-slab";
import { LiveDot, LoadingBlock, ErrorBlock } from "./misc";

/** Horizontal live feed of recent pulls. Polls the mock feed every 10s. */
export function PullTicker({
  packId,
  title = "Just Pulled",
  linkLabel = "Grab a pack",
  linkHref = "/pokeballs",
}: {
  packId?: string;
  title?: string;
  linkLabel?: string;
  linkHref?: string;
}) {
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [error, setError] = useState(false);
  // ids present on first load — anything newer animates in from the left
  const [initialIds, setInitialIds] = useState<Set<string> | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await getPulls({ packId, limit: 15 });
      setPulls(data);
      setInitialIds((prev) => prev ?? new Set(data.map((p) => p.id)));
      setError(false);
    } catch {
      setError(true);
    }
  }, [packId]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10_000);
    return () => clearInterval(t);
  }, [load]);

  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight">
          {title}
          <LiveDot />
        </h2>
        <Link
          href={linkHref}
          className="text-sm font-semibold text-secondary hover:text-primary"
        >
          {linkLabel}
        </Link>
      </div>
      {error ? (
        <ErrorBlock message="Couldn't load the pulls feed." onRetry={load} />
      ) : !pulls ? (
        <LoadingBlock label="Loading pulls…" />
      ) : pulls.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-hairline py-10 text-center text-sm text-secondary">
          No pulls yet — be the first.
        </p>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-3 [scrollbar-width:thin]">
          <AnimatePresence initial={false}>
            {pulls.map((pull) => (
              <motion.div
                key={pull.id}
                initial={
                  initialIds?.has(pull.id)
                    ? false
                    : { opacity: 0, x: -40, scale: 0.9 }
                }
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={MOTION.easing.springSnappy}
              >
                <Link
                  href={`/pull/${pull.id}`}
                  className="block rounded-xl p-1 focus-visible:outline-accent"
                >
                  <CardSlab card={pull.card} size="md" interactive showValue />
                  <p className="mt-1.5 max-w-32 truncate text-center text-[11px] text-secondary">
                    @{pull.username} · {relativeTime(pull.pulledAt)}
                  </p>
                </Link>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
}
