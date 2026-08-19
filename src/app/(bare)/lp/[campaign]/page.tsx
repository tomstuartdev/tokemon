"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { Pack, Pull } from "@/types";
import { getPacks } from "@/lib/api/packs";
import { getPulls, injectRandomPull } from "@/lib/api/pulls";
import { relativeTime } from "@/lib/format";
import { PackArt } from "@/components/pack";
import { CardSlab } from "@/components/card-slab";
import { Money } from "@/components/money";
import { CurrencySelect } from "@/components/currency-select";
import { BallIcon, BoltIcon, PokeballMark, ShieldIcon, VaultIcon } from "@/components/icons";
import { ErrorBlock, LiveDot, LoadingBlock } from "@/components/misc";

export default function CampaignPage({
  params,
}: {
  params: Promise<{ campaign: string }>;
}) {
  const { campaign } = use(params);
  const [pack, setPack] = useState<Pack | null>(null);
  const [pulls, setPulls] = useState<Pull[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    console.log(`[analytics] campaign landing view: ${campaign}`);
  }, [campaign]);

  const load = useCallback(() => {
    setError(false);
    Promise.all([getPacks(), getPulls({ limit: 10 })])
      .then(([packs, feed]) => {
        // campaign param maps to a pack slug, fuzzy-matched; fall back to first live pack
        const match =
          packs.find((p) => p.slug === campaign) ??
          packs.find((p) => campaign.includes(p.slug.split("-")[0])) ??
          packs.find((p) => !p.soldOut) ??
          packs[0];
        setPack(match);
        setPulls(feed);
      })
      .catch(() => setError(true));
  }, [campaign]);

  useEffect(load, [load]);

  // keep the social-proof ticker alive
  useEffect(() => {
    const t = setInterval(() => {
      setPulls((prev) => [injectRandomPull(), ...prev].slice(0, 10));
    }, 9000);
    return () => clearInterval(t);
  }, []);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center p-6">
        <div className="w-full max-w-md">
          <ErrorBlock message="Couldn't load this page." onRetry={load} />
        </div>
      </main>
    );
  }
  if (!pack) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <LoadingBlock />
      </main>
    );
  }

  const ctaHref = `/pokeballs/${pack.slug}?ref=${encodeURIComponent(campaign)}`;

  return (
    <main className="min-h-screen pb-24 md:pb-0">
      {/* minimal header */}
      <header className="flex items-center justify-between px-5 py-4">
        <span className="flex items-center gap-2">
          <PokeballMark className="h-6 w-6" />
          <span className="font-display font-extrabold">Catcha</span>
        </span>
        <div className="flex items-center gap-3">
          <CurrencySelect compact />
          <span className="text-xs font-bold uppercase tracking-widest text-secondary">
            18+ only
          </span>
        </div>
      </header>

      {/* hero */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 70% 55% at 50% 30%, ${pack.heroGradient[0]}30, transparent 70%)`,
          }}
        />
        <div className="relative mx-auto grid max-w-5xl items-center gap-10 px-6 py-12 md:grid-cols-2 md:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-secondary">
              <LiveDot /> {pack.totalRemaining.toLocaleString()} balls left
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              {pack.name}
            </h1>
            <p className="mt-3 text-lg text-secondary">{pack.tagline}</p>
            <Link
              href={ctaHref}
              className="mt-8 inline-block rounded-full bg-accent px-8 py-4 text-lg font-bold text-accent-text-on transition-transform hover:scale-[1.03]"
            >
              Open a Pokéball — <Money value={pack.priceGBP} />
            </Link>
            <p className="mt-3 text-xs text-secondary">
              Real graded cards · published odds · instant buyback
            </p>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto"
          >
            <PackArt pack={pack} float className="w-56 md:w-72" />
          </motion.div>
        </div>
      </section>

      {/* live pulls ticker */}
      <section aria-label="Recent pulls" className="border-y border-hairline bg-surface py-5">
        <div className="mx-auto max-w-5xl px-6">
          <p className="mb-3 flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-secondary">
            <LiveDot /> Pulled in the last few hours
          </p>
          <div className="flex gap-4 overflow-x-auto pb-2">
            {pulls.map((pull) => (
              <div key={pull.id} className="shrink-0 text-center">
                <CardSlab card={pull.card} size="sm" />
                <p className="mt-1 max-w-24 truncate text-[10px] text-secondary">
                  @{pull.username} · {relativeTime(pull.pulledAt)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3-step strip */}
      <section className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: BallIcon, label: "Buy a Pokéball", sub: "Odds published up front" },
            { icon: BoltIcon, label: "Rip it open", sub: "Live animated reveal" },
            { icon: VaultIcon, label: "Own the card", sub: "Keep, sell back or redeem" },
          ].map((s, i) => (
            <div key={s.label} className="flex items-center gap-4 rounded-2xl border border-hairline bg-surface p-5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-alt">
                <s.icon className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="font-mono text-[10px] text-secondary">STEP {i + 1}</p>
                <p className="font-display font-bold">{s.label}</p>
                <p className="text-xs text-secondary">{s.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* trust row */}
      <section className="mx-auto max-w-5xl px-6 pb-16">
        <div className="grid gap-4 rounded-2xl border border-hairline bg-surface p-6 sm:grid-cols-3">
          {[
            { icon: VaultIcon, title: "Vaulted & insured", body: "Every token backed 1:1 by a graded card in secure custody." },
            { icon: ShieldIcon, title: "Authenticated grading", body: "PSA, CGC and BGS slabs only. Serial-matched to your token." },
            { icon: BoltIcon, title: "Instant buyback", body: "Change your mind? Sell back instantly for the stated buyback amount." },
          ].map((t) => (
            <div key={t.title} className="flex gap-3">
              <t.icon className="mt-0.5 h-5 w-5 shrink-0 text-secondary" />
              <div>
                <p className="text-sm font-bold">{t.title}</p>
                <p className="mt-1 text-xs leading-relaxed text-secondary">{t.body}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-secondary">
          Catcha is 18+. Not affiliated with The Pokémon Company.
        </p>
      </section>

      {/* sticky mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-surface/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        <Link
          href={ctaHref}
          className="block rounded-xl bg-accent py-3.5 text-center font-bold text-accent-text-on"
        >
          Open a Pokéball — <Money value={pack.priceGBP} />
        </Link>
      </div>
    </main>
  );
}
