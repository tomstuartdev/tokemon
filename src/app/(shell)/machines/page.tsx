"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Gem, Info, Lock, MessageCircle, Zap } from "lucide-react";
import type { Card, LeaderboardEntry, Order, Pack, PackUniverse, Pull } from "@/types";
import { getPacks } from "@/lib/api/packs";
import { getPulls, injectRandomPull } from "@/lib/api/pulls";
import { getLeaderboard } from "@/lib/api/community";
import { getOrders } from "@/lib/api/orders";
import { useHydratedSession } from "@/lib/store/session";
import { useHydratedRipPrefs } from "@/lib/store/rip-prefs";
import { useReducedMotion } from "@/lib/design/motion";
import { Money } from "@/components/money";
import { ErrorBlock, LoadingBlock } from "@/components/misc";
import { BoltIcon, PokeballMark } from "@/components/icons";
import { cn } from "@/lib/utils";
import "./machines.css";

const QTY = [1, 5, 10, 25, 50, 100] as const;

const UNIVERSES = [
  { id: "pokemon", label: "Pokémon", available: true },
  { id: "one-piece", label: "One Piece", available: true },
  { id: "soccer", label: "Soccer", available: false },
  { id: "football", label: "Football", available: false },
  { id: "baseball", label: "Baseball", available: false },
  { id: "basketball", label: "Basketball", available: false },
  { id: "sports", label: "Sports", available: false },
] as const;

export default function MachinesPage() {
  const { user, hydrated } = useHydratedSession();
  const [packs, setPacks] = useState<Pack[] | null>(null);
  const [pulls, setPulls] = useState<Pull[] | null>(null);
  const [board, setBoard] = useState<LeaderboardEntry[] | null>(null);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [universe, setUniverse] = useState<PackUniverse>("pokemon");
  const [qty, setQty] = useState<(typeof QTY)[number]>(1);
  const [hitsOpen, setHitsOpen] = useState(false);

  const load = useCallback(() => {
    setError(false);
    Promise.all([
      getPacks(),
      getPulls({ limit: 16 }),
      getLeaderboard("week"),
    ])
      .then(([packList, recent, rows]) => {
        setPacks(packList);
        setPulls(recent);
        setBoard(rows);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(load, [load]);

  useEffect(() => {
    if (!hydrated || !user) {
      setOrders(null);
      return;
    }
    getOrders()
      .then(setOrders)
      .catch(() => setOrders([]));
  }, [hydrated, user]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let cancelled = false;
    const tick = () => {
      timer = setTimeout(() => {
        if (cancelled) return;
        const pull = injectRandomPull();
        setPulls((prev) => (prev ? [pull, ...prev].slice(0, 16) : prev));
        tick();
      }, 9000 + Math.random() * 6000);
    };
    tick();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  const universePacks = useMemo(
    () => (packs ?? []).filter((p) => p.universe === universe),
    [packs, universe],
  );

  useEffect(() => {
    if (universePacks.length === 0) return;
    setSelectedSlug((prev) => {
      if (prev && universePacks.some((p) => p.slug === prev)) return prev;
      const first = universePacks.find((p) => !p.soldOut) ?? universePacks[0];
      return first?.slug ?? null;
    });
  }, [universePacks]);

  const selected = packs?.find((p) => p.slug === selectedSlug) ?? null;
  const packById = useMemo(() => {
    const map = new Map<string, Pack>();
    packs?.forEach((p) => map.set(p.id, p));
    return map;
  }, [packs]);

  if (error) {
    return (
      <div className="bg-black px-6 py-16">
        <ErrorBlock message="Couldn't load machines." onRetry={load} />
      </div>
    );
  }

  return (
    <div className="mc">
      <h1 className="sr-only">Collect — rip a machine</h1>
      <LiveFeed pulls={pulls} packById={packById} />
      <div className="mc-shell">
        {!packs ? (
          <LoadingBlock label="Powering up machines…" />
        ) : (
          <div className="mc-body">
            <aside className="mc-col mc-left">
              <p className="mc-section-label">
                <span className="mc-section-label__n">01</span>
                Pick universe
              </p>
              <UniverseGrid
                selected={universe}
                onSelect={(id) => {
                  setUniverse(id);
                  setHitsOpen(false);
                }}
              />

              <p className="mc-section-label mt-5">
                <span className="mc-section-label__n">02</span>
                Choose pack
              </p>
              <PackList
                packs={universePacks}
                selectedSlug={selectedSlug}
                onSelect={(slug) => {
                  setSelectedSlug(slug);
                  setHitsOpen(false);
                }}
              />

              <div className="mc-left-foot">
                <Link href="/how-it-works" className="mc-how">
                  <Info className="h-3.5 w-3.5" aria-hidden />
                  How it works
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
                <div className="mc-socials">
                  <a href="https://x.com" aria-label="X">
                    𝕏
                  </a>
                  <a href="https://discord.com" aria-label="Discord">
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </aside>

            <CenterConsole
              pack={selected}
              qty={qty}
              onQty={setQty}
              userSignedIn={hydrated && Boolean(user)}
              hitsOpen={hitsOpen}
              onHitsOpen={setHitsOpen}
            />

            <aside className="mc-col mc-right">
              <RewardsCard signedIn={hydrated && Boolean(user)} orders={orders} />
              <RankCard
                signedIn={hydrated && Boolean(user)}
                username={user?.username}
                board={board}
              />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

function LiveFeed({
  pulls,
  packById,
}: {
  pulls: Pull[] | null;
  packById: Map<string, Pack>;
}) {
  const reduced = useReducedMotion();

  return (
    <div className="mc-feed" aria-label="Live pulls">
      <div className="mc-feed__live">
        <span className="live-dot" aria-hidden />
        <span className="mc-feed__live-label">Live</span>
      </div>
      <div className="mc-feed__scroller">
        {!pulls ? (
          <div className="mc-feed__loading">Loading live pulls…</div>
        ) : (
          <div
            className="mc-feed__track"
            style={reduced ? { animation: "none" } : undefined}
          >
            <FeedRow pulls={pulls} packById={packById} />
            <FeedRow pulls={pulls} packById={packById} inert />
          </div>
        )}
      </div>
    </div>
  );
}

function FeedRow({
  pulls,
  packById,
  inert,
}: {
  pulls: Pull[];
  packById: Map<string, Pack>;
  inert?: boolean;
}) {
  return (
    <>
      {pulls.map((pull) => {
        const pack = packById.get(pull.packId);
        return (
          <Link
            key={`${inert ? "dup" : "a"}-${pull.id}`}
            href={`/pull/${pull.id}`}
            tabIndex={inert ? -1 : undefined}
            className="mc-pull"
            aria-hidden={inert || undefined}
          >
            <span className="mc-pull__thumb">
              {pull.card.imageUrl ? (
                <Image
                  src={pull.card.imageUrl}
                  alt=""
                  fill
                  sizes="40px"
                  className="object-cover"
                />
              ) : (
                <span
                  className="absolute inset-0"
                  style={{
                    background: `linear-gradient(145deg, ${pull.card.gradientFrom}, ${pull.card.gradientTo})`,
                  }}
                />
              )}
            </span>
            <span className="mc-pull__meta">
              <Money
                value={pull.card.estimatedValueGBP}
                className="mc-pull__value"
              />
              <span className="mc-pull__name">
                {pack?.name ?? "Pack"}
              </span>
              <span className="mc-pull__time">{compactTime(pull.pulledAt)}</span>
            </span>
          </Link>
        );
      })}
    </>
  );
}

function UniverseGrid({
  selected,
  onSelect,
}: {
  selected: PackUniverse;
  onSelect: (id: PackUniverse) => void;
}) {
  return (
    <div className="mc-universes" role="group" aria-label="Universe">
      {UNIVERSES.map((u) => {
        const active = u.available && u.id === selected;
        return (
          <button
            key={u.id}
            type="button"
            className={cn("mc-uni", active && "is-active", !u.available && "is-soon")}
            aria-pressed={active}
            disabled={!u.available}
            title={u.available ? u.label : `${u.label} — soon`}
            onClick={() => {
              if (!u.available) return;
              onSelect(u.id as PackUniverse);
            }}
          >
            <UniverseIcon id={u.id} />
            <span className="mc-uni__name">{u.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function PackList({
  packs,
  selectedSlug,
  onSelect,
}: {
  packs: Pack[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
}) {
  return (
    <div className="mc-packs" role="listbox" aria-label="Pack">
      {packs.map((pack) => {
        const active = pack.slug === selectedSlug;
        return (
          <button
            key={pack.id}
            type="button"
            role="option"
            aria-selected={active}
            className={cn(
              "mc-pack",
              active && "is-active",
              pack.soldOut && "is-sold",
            )}
            onClick={() => onSelect(pack.slug)}
          >
            <span>{pack.name}</span>
            <span className="mc-pack__price">
              {pack.soldOut ? "Sold out" : <Money value={pack.priceGBP} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function CenterConsole({
  pack,
  qty,
  onQty,
  userSignedIn,
  hitsOpen,
  onHitsOpen,
}: {
  pack: Pack | null;
  qty: (typeof QTY)[number];
  onQty: (n: (typeof QTY)[number]) => void;
  userSignedIn: boolean;
  hitsOpen: boolean;
  onHitsOpen: (open: boolean) => void;
}) {
  const reduced = useReducedMotion();
  const prefs = useHydratedRipPrefs();
  const turboOn = Boolean(reduced) || prefs.fastMode;
  const inStock = Boolean(pack && !pack.soldOut && pack.totalRemaining > 0);
  const total = pack ? +(pack.priceGBP * qty).toFixed(2) : 0;
  const checkoutUrl = pack
    ? `/checkout?pack=${pack.slug}&qty=${qty}`
    : "/machines";
  const ctaHref = userSignedIn
    ? checkoutUrl
    : `/auth?mode=signup&next=${encodeURIComponent(checkoutUrl)}`;

  return (
    <section className="mc-center" aria-label="Rip console">
      <div className="mc-center__glow" aria-hidden />
      <div className="mc-center__stage">
        <div className="mc-eq" aria-hidden>
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
        <button
          type="button"
          className="mc-grails"
          aria-expanded={hitsOpen}
          aria-controls="mc-top-hits"
          disabled={!pack}
          onClick={() => onHitsOpen(!hitsOpen)}
        >
          <Gem className="h-3.5 w-3.5" aria-hidden />
          See top hits
        </button>
        {hitsOpen && pack && (
          <TopHitsPanel pack={pack} onClose={() => onHitsOpen(false)} />
        )}
      </div>

      <div className="mc-controls">
        <div className="mc-controls__row">
          <button
            type="button"
            className="mc-turbo"
            role="switch"
            aria-checked={turboOn}
            aria-disabled={Boolean(reduced)}
            onClick={() => {
              if (reduced) return;
              prefs.setFastMode(!prefs.fastMode);
            }}
          >
            <Zap className="h-3.5 w-3.5" aria-hidden />
            Turbo mode
            <span className="mc-switch" aria-hidden />
          </button>
          <div className="mc-pay" aria-hidden>
            <ApplePayMark />
            <GooglePayMark />
            <CardPayMark />
          </div>
        </div>

        <div className="mc-qty" role="group" aria-label="Quantity">
          {QTY.map((n) => (
            <button
              key={n}
              type="button"
              className={cn("mc-qty__chip", qty === n && "is-active")}
              aria-pressed={qty === n}
              onClick={() => onQty(n)}
            >
              x{n}
            </button>
          ))}
        </div>

        {inStock && pack ? (
          <Link href={ctaHref} className="mc-cta">
            <BoltIcon className="h-5 w-5" />
            Rip
            {qty > 1 ? <span>×{qty}</span> : null}
            <Money value={total} className="mc-cta__price" />
          </Link>
        ) : (
          <span className="mc-cta is-disabled">Sold out</span>
        )}

        <p className="mc-note">
          Every pack holds {pack?.cardsPerPack ?? 1} graded slab
          {(pack?.cardsPerPack ?? 1) === 1 ? "" : "s"}. Instant buyback.{" "}
          {pack ? (
            <Link href={`/machines/${pack.slug}`}>Odds &amp; detail</Link>
          ) : null}
        </p>
      </div>
    </section>
  );
}

function TopHitsPanel({ pack, onClose }: { pack: Pack; onClose: () => void }) {
  const hits = pack.topHits.slice(0, 8);
  return (
    <div id="mc-top-hits" className="mc-hits" role="dialog" aria-label="Top hits">
      <div className="mc-hits__head">
        <p className="mc-hits__title">Top hits in {pack.name}</p>
        <Link
          href={`/machines/${pack.slug}`}
          className="text-[11px] font-semibold text-white/55 hover:text-white"
        >
          Full odds
        </Link>
      </div>
      <div className="mc-hits__grid">
        {hits.map((card) => (
          <HitThumb key={card.id} card={card} />
        ))}
      </div>
      <button
        type="button"
        className="mt-3 w-full text-center text-[11px] text-white/40 hover:text-white"
        onClick={onClose}
      >
        Close
      </button>
    </div>
  );
}

function HitThumb({ card }: { card: Card }) {
  return (
    <div className="mc-hit">
      <div className="mc-hit__art">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt={card.name}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <span
            className="absolute inset-0"
            style={{
              background: `linear-gradient(145deg, ${card.gradientFrom}, ${card.gradientTo})`,
            }}
          />
        )}
      </div>
      <span>
        <Money value={card.estimatedValueGBP} />
      </span>
    </div>
  );
}

function RewardsCard({
  signedIn,
  orders,
}: {
  signedIn: boolean;
  orders: Order[] | null;
}) {
  const todayQty = useMemo(() => {
    if (!orders) return 0;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return orders
      .filter(
        (o) =>
          o.type === "pack_purchase" &&
          o.status === "complete" &&
          new Date(o.createdAt).getTime() >= start.getTime(),
      )
      .reduce((n, o) => n + (o.qty ?? 1), 0);
  }, [orders]);

  const fill = Math.min(1, todayQty / 5);
  const unlocked = signedIn && todayQty > 0;

  return (
    <div className="mc-card mc-rewards">
      <span className="mc-screw mc-screw--tl" aria-hidden />
      <span className="mc-screw mc-screw--tr" aria-hidden />
      <span className="mc-screw mc-screw--bl" aria-hidden />
      <span className="mc-screw mc-screw--br" aria-hidden />
      <div className="mc-gauge" style={{ ["--fill" as string]: fill }}>
        <span className="mc-gauge__fill" />
      </div>
      <div>
        <p>Rip packs to unlock your daily rewards.</p>
        <div className="mc-lock">
          <Lock className="h-3 w-3" aria-hidden />
          {!signedIn
            ? "Sign in to track"
            : unlocked
              ? `${todayQty} ripped today`
              : "Rip to unlock"}
        </div>
        {!signedIn ? (
          <Link href="/auth?mode=signup&next=/machines" className="mc-rank__cta mt-2 inline-block">
            Sign in
          </Link>
        ) : null}
      </div>
    </div>
  );
}

function RankCard({
  signedIn,
  username,
  board,
}: {
  signedIn: boolean;
  username?: string;
  board: LeaderboardEntry[] | null;
}) {
  const entry = username
    ? board?.find((e) => e.username.toLowerCase() === username.toLowerCase())
    : undefined;
  const ahead = entry
    ? board?.find((e) => e.rank === entry.rank - 1)
    : undefined;

  const progress =
    entry && ahead && ahead.totalPulls > 0
      ? Math.min(1, entry.totalPulls / ahead.totalPulls)
      : entry
        ? 1
        : 0;

  const title = !signedIn || !entry ? "Rookie" : `#${entry.rank}`;
  const sub = !signedIn
    ? "Sign in to appear on the board"
    : entry
      ? ahead
        ? `${ahead.totalPulls - entry.totalPulls} pulls to next rank`
        : "Top of this week"
      : "Rip to join the board";

  return (
    <div className="mc-card mc-rank">
      <div className="mc-rank__top">
        <span className="mc-rank__badge" aria-hidden>
          <PokeballMark className="h-4 w-4" />
        </span>
        <div>
          <p className="mc-rank__name">{title}</p>
          <p className="mc-rank__sub">{sub}</p>
        </div>
      </div>
      <div className="mc-bar" aria-hidden>
        <span style={{ width: `${Math.round(progress * 100)}%` }} />
      </div>
      <div className="mc-rank__meta">
        <span>
          {entry ? `${entry.totalPulls.toLocaleString()} pulls` : "0 pulls"}
        </span>
        <Link href="/leaderboard" className="mc-rank__cta">
          Leaderboard
        </Link>
      </div>
      {!signedIn ? (
        <Link href="/auth?mode=signup&next=/machines" className="mc-rank__cta">
          Sign in to rank
        </Link>
      ) : null}
    </div>
  );
}

function compactTime(iso: string): string {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function UniverseIcon({ id }: { id: string }) {
  if (id === "pokemon") {
    return <PokeballMark className="mc-uni__mark" />;
  }
  const d = UNIVERSE_PATHS[id];
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
      <path d={d} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const UNIVERSE_PATHS: Record<string, string> = {
  "one-piece":
    "M12 3c2.2 3.4 2.2 6.2 0 9-2.2-2.8-2.2-5.6 0-9Zm0 9c4 0 7 2.2 7 5v2H5v-2c0-2.8 3-5 7-5Zm-5.5-1.5c-.8-2 .2-4 2-4M17.5 10.5c.8-2-.2-4-2-4",
  soccer:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 0 3.2 4.8L12 12 8.8 7.8 12 3ZM3.8 9.2 8.8 7.8 12 12 7.2 15.4 3.8 9.2Zm16.4 0L15.2 7.8 12 12l4.8 3.4 3.4-6.2ZM8.8 16.2 12 12l3.2 4.2L12 21l-3.2-4.8Z",
  football:
    "M4.2 12.8c2.2-5.4 6.2-8.3 7.8-8.3s5.6 2.9 7.8 8.3c-2.2 5.4-6.2 8.3-7.8 8.3s-5.6-2.9-7.8-8.3ZM8 9.2l8 5.6M16 9.2l-8 5.6",
  baseball:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM5 8.2c2.4 1.2 3.6 3.4 3.8 6.6M19 8.2c-2.4 1.2-3.6 3.4-3.8 6.6",
  basketball:
    "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 3v18M3.4 12h17.2M6 6.2c3.2 2.2 4.8 5 5.8 11.2M18 6.2c-3.2 2.2-4.8 5-5.8 11.2",
  sports:
    "M8 21h8m-4-4v4M6 3h12v6a6 6 0 0 1-12 0ZM6 5H3v2a4 4 0 0 0 3 3.9M18 5h3v2a4 4 0 0 1-3 3.9",
};

function ApplePayMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-label="Apple Pay">
      <path d="M16.4 7.3c-.9 0-1.7.5-2.2.5s-1.4-.5-2.3-.5c-1.8.1-3.4 1.6-3.4 4 0 1.6.6 3.2 1.5 4.3.8 1 1.6 1.9 2.7 1.9.9 0 1.3-.6 2.5-.6s1.5.6 2.5.6c1.1 0 1.8-.9 2.6-1.9.5-.6.9-1.3 1.2-2.1-2.8-1.1-3.3-5.1-.6-6.6-.8-.9-2-1.6-3.5-1.6Zm-2-2.8c.5-.7 1.4-1.2 2.1-1.2.1 1.1-.3 2.1-.9 2.8-.5.7-1.3 1.2-2.2 1.2-.1-1 .4-2 1-2.8Z" />
    </svg>
  );
}

function GooglePayMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-label="Google Pay">
      <path d="M12.7 11.2v2.1h3.3c-.1.8-.6 2.1-2 3.1l2.6 2c1.7-1.6 2.7-4 2.7-6.6 0-.6-.1-1.1-.2-1.6h-6.4Z" />
      <path d="M6.5 13.7a6.7 6.7 0 0 1 0-3.4V8.2H3.8a10 10 0 0 0 0 7.6l2.7-2.1Z" />
      <path d="M12.7 6.4c1.2 0 2.3.4 3.1 1.2l2.3-2.3A8 8 0 0 0 12.7 3a9.9 9.9 0 0 0-8.9 5.2l2.7 2.1c.6-1.9 2.4-3.9 6.2-3.9Z" />
      <path d="M12.7 21c2.5 0 4.6-.8 6.1-2.2l-2.6-2c-.8.6-1.9 1-3.5 1-2.7 0-5-1.8-5.8-4.3l-2.7 2.1A9.9 9.9 0 0 0 12.7 21Z" />
    </svg>
  );
}

function CardPayMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-label="Card">
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 10h18" />
    </svg>
  );
}
