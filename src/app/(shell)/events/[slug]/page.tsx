"use client";

import { FormEvent, use, useCallback, useEffect, useState } from "react";
import type { Pack, Pull, TokemonEvent } from "@/types";
import { getEvent } from "@/lib/api/community";
import { getPacks } from "@/lib/api/packs";
import { getPulls } from "@/lib/api/pulls";
import { toast } from "@/lib/store/toast";
import { PackTile } from "@/components/pack";
import { CardSlab } from "@/components/card-slab";
import { CountdownTimer, ErrorBlock, LoadingBlock } from "@/components/misc";
import { gbp } from "@/lib/format";

export default function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const [event, setEvent] = useState<TokemonEvent | null>(null);
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [topPulls, setTopPulls] = useState<Pull[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notified, setNotified] = useState(false);

  const load = useCallback(() => {
    setError(null);
    Promise.all([getEvent(slug), getPacks(), getPulls({ limit: 60 })])
      .then(([e, allPacks, pulls]) => {
        setEvent(e);
        const eventPacks = allPacks.filter((p) => e.packSlugs.includes(p.slug));
        setPacks(eventPacks);
        const packIds = new Set(eventPacks.map((p) => p.id));
        setTopPulls(
          pulls
            .filter((p) => packIds.has(p.packId))
            .sort((a, b) => b.card.estimatedValueGBP - a.card.estimatedValueGBP)
            .slice(0, 6),
        );
      })
      .catch((e) => setError(e.message ?? "Event not found."));
  }, [slug]);

  useEffect(load, [load]);

  if (error) return <ErrorBlock message={error} onRetry={load} />;
  if (!event || !packs) return <LoadingBlock label="Loading event…" />;

  const statusStyle = {
    live: "bg-poke-red/15 text-poke-red",
    upcoming: "bg-accent/15 text-accent",
    ended: "bg-surface-raised text-muted",
  }[event.status];

  function notifyMe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotified(true);
    toast("You're on the list — we'll email you when the vault opens.");
  }

  return (
    <div>
      {/* hero */}
      <section className="relative overflow-hidden rounded-2xl">
        <div className="holo-foil absolute inset-0" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/20" />
        <div className="relative p-8 sm:p-12">
          <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-widest ${statusStyle}`}
          >
            {event.status === "live" && <span className="live-dot" aria-hidden />}
            {event.status}
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-white md:text-5xl">
            {event.name}
          </h1>
          <p className="mt-3 max-w-2xl text-white/80">{event.description}</p>
          {event.status !== "ended" && (
            <div className="mt-6">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/60">
                {event.status === "live" ? "Ends in" : "Starts in"}
              </p>
              <CountdownTimer
                target={event.status === "live" ? event.endsAt : event.startsAt}
                className="text-3xl font-bold text-white"
              />
            </div>
          )}
        </div>
      </section>

      {/* upcoming: notify capture */}
      {event.status === "upcoming" && (
        <section className="mt-8 rounded-2xl border border-line bg-surface p-6">
          {notified ? (
            <p className="font-semibold text-rarity-uncommon">
              You&apos;re on the list — see you at the drop.
            </p>
          ) : (
            <form onSubmit={notifyMe} className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="notify-email" className="sr-only">
                Email address
              </label>
              <input
                id="notify-email"
                type="email"
                required
                placeholder="you@example.com"
                className="flex-1 rounded-xl border border-line bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary"
              />
              <button
                type="submit"
                className="rounded-xl bg-primary px-6 py-2.5 font-bold text-primary-foreground"
              >
                Notify me
              </button>
            </form>
          )}
        </section>
      )}

      {/* packs */}
      {event.status !== "ended" && packs.length > 0 && (
        <section className="mt-10" aria-label="Event packs">
          <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
            Event packs
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {packs.map((p) => (
              <PackTile key={p.id} pack={p} />
            ))}
          </div>
        </section>
      )}

      {/* ended or live: top pulls archive */}
      {topPulls.length > 0 && (
        <section className="mt-10" aria-label="Top pulls">
          <h2 className="mb-4 font-display text-2xl font-bold tracking-tight">
            {event.status === "ended" ? "Top pulls from this event" : "Biggest pulls so far"}
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-3">
            {topPulls.map((pull) => (
              <div key={pull.id} className="text-center">
                <CardSlab card={pull.card} size="md" interactive />
                <p className="mt-1.5 text-[11px] text-muted">
                  @{pull.username} · {gbp(pull.card.estimatedValueGBP)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
