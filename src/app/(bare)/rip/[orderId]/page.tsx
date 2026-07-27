"use client";

import {
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import type { Pull } from "@/types";
import { getRip, revealNext, type RipView } from "@/lib/api/rip";
import { rarityColor, CardSlab } from "@/components/card-slab";
import { PackArt } from "@/components/pack";
import { PokeballMark, ShareIcon } from "@/components/icons";
import { PriceTag } from "@/components/price-tag";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

type Stage = "loading" | "idle" | "tearing" | "revealing" | "result" | "done-error";

export default function RipPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const reduced = useReducedMotion();

  const [view, setView] = useState<RipView | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [pull, setPull] = useState<Pull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const revealing = useRef(false);

  const load = useCallback(() => {
    setError(null);
    getRip(orderId)
      .then((v) => {
        setView(v);
        if (v.rip.revealedCount >= v.rip.cardIds.length) {
          // fully revealed — show the last result (refresh-safe, no re-roll)
          setPull(v.revealedPulls[v.revealedPulls.length - 1] ?? null);
          setStage("result");
        } else {
          setStage("idle");
        }
      })
      .catch((e) => {
        setError(e.message ?? "Couldn't load this rip.");
        setStage("done-error");
      });
  }, [orderId]);

  useEffect(load, [load]);

  async function rip() {
    if (!view || revealing.current) return;
    revealing.current = true;
    setStage("tearing");
    try {
      // result was rolled at order time; this reveals it
      const p = await revealNext(orderId);
      // let the tear beat land
      await new Promise((r) => setTimeout(r, reduced ? 200 : 1500));
      setPull(p);
      setStage("revealing");
      await new Promise((r) => setTimeout(r, reduced ? 300 : 1900));
      setStage("result");
      const v = await getRip(orderId);
      setView(v);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rip failed.");
      setStage("done-error");
    } finally {
      revealing.current = false;
    }
  }

  function nextPack() {
    setPull(null);
    setStage("idle");
  }

  const nextRarity = view?.nextCard?.rarity ?? "rare";
  const totalPacks = view?.rip.cardIds.length ?? 1;
  const currentIndex = (view?.rip.revealedCount ?? 0) + (stage === "result" ? 0 : 1);
  const hasMore =
    view != null && view.rip.revealedCount < view.rip.cardIds.length;

  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-page text-primary"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 50% 40%, var(--bg-surface-alt) 0%, var(--bg-page) 65%, var(--bg-page) 100%)",
      }}
    >
      <Link
        href="/"
        className="absolute left-5 top-5 z-20 flex items-center gap-2 text-sm font-semibold text-secondary hover:text-primary"
      >
        <PokeballMark className="h-5 w-5" /> Tokemon
      </Link>
      {totalPacks > 1 && stage !== "loading" && (
        <p className="absolute right-5 top-5 z-20 font-mono text-sm text-secondary">
          Pack {Math.min(currentIndex, totalPacks)} of {totalPacks}
        </p>
      )}

      {stage === "loading" && <LoadingBlock label="Finding your order…" />}

      {stage === "done-error" && (
        <div className="w-full max-w-md px-6">
          <ErrorBlock message={error ?? "Something went wrong."} onRetry={load} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {(stage === "idle" || stage === "tearing") && view && (
          <TearablePack
            key="pack"
            view={view}
            tearing={stage === "tearing"}
            rarityGlow={rarityColor(nextRarity)}
            onRip={rip}
            reduced={!!reduced}
          />
        )}

        {(stage === "revealing" || stage === "result") && pull && (
          <RevealCard
            key={`reveal-${pull.id}`}
            pull={pull}
            settled={stage === "result"}
            reduced={!!reduced}
          />
        )}
      </AnimatePresence>

      {stage === "result" && pull && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduced ? 0 : 0.4 }}
          className="z-10 mt-8 flex flex-col items-center gap-4"
        >
          <div className="flex items-center gap-3">
            <Link
              href={`/pull/${pull.id}`}
              className="rounded-full bg-accent px-7 py-3 font-bold text-accent-text-on transition-transform hover:scale-[1.04]"
            >
              See your options
            </Link>
            <Link
              href={`/pull/${pull.id}?share=1`}
              aria-label="Share this pull"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-strong text-secondary hover:text-primary"
            >
              <ShareIcon className="h-5 w-5" />
            </Link>
          </div>
          {hasMore && (
            <button
              onClick={nextPack}
              className="rounded-full border border-strong px-6 py-2.5 text-sm font-bold text-secondary hover:bg-surface-alt hover:text-primary"
            >
              Next pack ({Math.min(view!.rip.revealedCount + 1, totalPacks)} of {totalPacks})
            </button>
          )}
        </motion.div>
      )}
    </main>
  );
}

/* ------------------------- sealed pack stage ------------------------- */

function TearablePack({
  view,
  tearing,
  rarityGlow,
  onRip,
  reduced,
}: {
  view: RipView;
  tearing: boolean;
  rarityGlow: string;
  onRip: () => void;
  reduced: boolean;
}) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 120, damping: 14 });
  const sry = useSpring(ry, { stiffness: 120, damping: 14 });

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reduced || tearing) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 16);
    rx.set(-py * 16);
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.08, transition: { duration: 0.25 } }}
      className="z-10 flex flex-col items-center"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        rx.set(0);
        ry.set(0);
      }}
    >
      <motion.button
        onClick={onRip}
        aria-label="Rip this pack open"
        disabled={tearing}
        style={{ rotateX: srx, rotateY: sry, perspective: 800 }}
        animate={
          tearing && !reduced
            ? { x: [0, -7, 8, -8, 6, -4, 0], rotate: [0, -2, 2.5, -2.5, 1.5, 0] }
            : !reduced
              ? { y: [0, -12, 0] }
              : undefined
        }
        transition={
          tearing
            ? { duration: 0.55, repeat: 2 }
            : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
        }
        className="relative cursor-pointer rounded-2xl focus-visible:outline-accent"
      >
        <PackArt
          pack={{ name: view.pack.name, heroGradient: view.pack.heroGradient }}
          className="w-56 sm:w-64"
        />
        {/* tear line + rarity light leak */}
        {tearing && (
          <>
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: reduced ? 0.2 : 1.1, ease: "easeIn" }}
              className="absolute left-0 right-0 top-[12%] h-[3px] origin-left"
              style={{ background: rarityGlow, boxShadow: `0 0 24px 6px ${rarityGlow}` }}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.35, 0.75] }}
              transition={{ duration: reduced ? 0.2 : 1.3 }}
              className="absolute inset-0 rounded-2xl"
              style={{
                background: `radial-gradient(ellipse 90% 26% at 50% 12%, ${rarityGlow}cc, transparent 70%)`,
              }}
            />
          </>
        )}
      </motion.button>
      <motion.p
        animate={reduced ? undefined : { opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="mt-8 text-sm font-bold uppercase tracking-[0.25em] text-secondary"
      >
        {tearing ? "Ripping…" : "Tap to rip"}
      </motion.p>
    </motion.div>
  );
}

/* ------------------------- reveal stage ------------------------- */

function RevealCard({
  pull,
  settled,
  reduced,
}: {
  pull: Pull;
  settled: boolean;
  reduced: boolean;
}) {
  const big = pull.card.rarity === "chase" || pull.card.rarity === "ultra";
  const glow = rarityColor(pull.card.rarity);

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { y: 160, opacity: 0 }}
      animate={reduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 70, damping: 14 }}
      className="z-10 flex flex-col items-center"
    >
      {/* screen-edge glow for big hits */}
      {big && !reduced && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.9, 0.5] }}
          transition={{ duration: 1.6 }}
          className="pointer-events-none fixed inset-0"
          style={{ boxShadow: `inset 0 0 140px 30px ${glow}`, zIndex: 5 }}
          aria-hidden
        />
      )}
      {big && !reduced && <ParticleBurst color={glow} />}

      <motion.div
        initial={reduced ? undefined : { rotateY: 180 }}
        animate={{ rotateY: 0 }}
        transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.35, ease: "easeOut" }}
        style={{ transformStyle: "preserve-3d", perspective: 1000 }}
      >
        <CardSlab card={pull.card} size="hero" />
      </motion.div>

      {settled && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          <p className="font-display text-2xl font-extrabold text-primary sm:text-3xl">
            {pull.card.name}
          </p>
          <p className="mt-1 font-mono text-sm text-secondary">
            {pull.card.gradeCompany} {pull.card.grade} · {pull.card.set}
          </p>
          <p className="mt-3 text-3xl font-bold text-primary">
            <PriceTag value={pull.card.estimatedValueGBP} countUp />
          </p>
          <p className="text-xs uppercase tracking-widest text-muted">
            estimated value
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

function ParticleBurst({ color }: { color: string }) {
  const particles = Array.from({ length: 24 }, (_, i) => i);
  return (
    <div className="pointer-events-none fixed inset-0 z-[6]" aria-hidden>
      {particles.map((i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dist = 180 + (i % 5) * 60;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{
              x: Math.cos(angle) * dist,
              y: Math.sin(angle) * dist,
              opacity: 0,
              scale: 0.2,
            }}
            transition={{ duration: 1.3, delay: 0.5, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 h-2.5 w-2.5 rounded-full"
            style={{ background: color, boxShadow: `0 0 12px 2px ${color}` }}
          />
        );
      })}
    </div>
  );
}
