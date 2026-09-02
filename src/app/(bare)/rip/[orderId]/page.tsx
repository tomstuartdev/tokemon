"use client";

import {
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import type { Pull } from "@/types";
import { getRip, revealNext, type RipView } from "@/lib/api/rip";
import {
  MOTION,
  motionDuration,
  motionIntensity,
  useReducedMotion,
} from "@/lib/design/motion";
import { rarityCssVar } from "@/lib/design/rarity";
import { useHydratedRipPrefs } from "@/lib/store/rip-prefs";
import { useHydratedSession } from "@/lib/store/session";
import { CardSlab } from "@/components/card-slab";
import { RipPackStage } from "@/components/rip-pack-stage";
import { Money } from "@/components/money";
import { PokeballMark, ShareIcon } from "@/components/icons";
import { PriceTag } from "@/components/price-tag";
import { ErrorBlock, LoadingBlock } from "@/components/misc";

type Stage =
  | "loading"
  | "idle"
  | "tearing"
  | "revealing"
  | "result"
  | "summary"
  | "done-error";

export default function RipPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = use(params);
  const reduced = useReducedMotion();
  const prefs = useHydratedRipPrefs();
  const { user } = useHydratedSession();

  const [view, setView] = useState<RipView | null>(null);
  const [stage, setStage] = useState<Stage>("loading");
  const [pull, setPull] = useState<Pull | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showFastTip, setShowFastTip] = useState(false);
  const revealing = useRef(false);
  const skipRef = useRef(false);

  const fast = prefs.fastMode || !!reduced;

  const load = useCallback(() => {
    setError(null);
    getRip(orderId)
      .then((v) => {
        setView(v);
        if (v.rip.revealedCount >= v.rip.cardIds.length) {
          const last = v.revealedPulls[v.revealedPulls.length - 1] ?? null;
          setPull(last);
          setStage(last ? "summary" : "idle");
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

  useEffect(() => {
    if (
      prefs.hydrated &&
      stage === "idle" &&
      prefs.completedRips >= 1 &&
      !prefs.fastMode &&
      !prefs.tipDismissed
    ) {
      setShowFastTip(true);
    }
  }, [
    prefs.hydrated,
    prefs.completedRips,
    prefs.fastMode,
    prefs.tipDismissed,
    stage,
  ]);

  async function waitBeat(ms: number) {
    if (ms <= 0 || skipRef.current) return;
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (skipRef.current) return;
      await new Promise((r) => setTimeout(r, 32));
    }
  }

  async function finishSummary(p: Pull) {
    setPull(p);
    setStage("summary");
    prefs.recordRipComplete();
    try {
      const v = await getRip(orderId);
      setView(v);
    } catch {
      /* summary still usable with local pull */
    }
  }

  async function rip() {
    if (!view || revealing.current) return;
    revealing.current = true;
    skipRef.current = false;
    setShowFastTip(false);
    setStage("tearing");
    try {
      // Outcome fixed at payment — animation renders only this pull
      const p = await revealNext(orderId);
      setPull(p);

      if (!skipRef.current) {
        await waitBeat(motionDuration("revealTear", { reduced, fast }));
      }
      if (skipRef.current) {
        await finishSummary(p);
        return;
      }

      setStage("revealing");
      await waitBeat(motionDuration("revealPayoff", { reduced, fast }));
      if (skipRef.current) {
        await finishSummary(p);
        return;
      }

      setStage("result");
      const v = await getRip(orderId);
      setView(v);
      await waitBeat(reduced || fast ? 180 : 650);
      if (skipRef.current) {
        await finishSummary(p);
        return;
      }
      await finishSummary(p);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rip failed.");
      setStage("done-error");
    } finally {
      revealing.current = false;
      skipRef.current = false;
    }
  }

  function skipReveal() {
    if (!revealing.current) return;
    skipRef.current = true;
  }

  function nextPack() {
    setPull(null);
    setStage("idle");
  }

  const totalPacks = view?.rip.cardIds.length ?? 1;
  const currentIndex =
    (view?.rip.revealedCount ?? 0) +
    (stage === "result" || stage === "summary" ? 0 : 1);
  const hasMore =
    view != null && view.rip.revealedCount < view.rip.cardIds.length;

  const voidStage =
    stage === "idle" || stage === "tearing" || stage === "loading";

  const animating =
    stage === "tearing" || stage === "revealing" || stage === "result";

  return (
    <main
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden ${
        voidStage ? "bg-black text-white" : "bg-page text-primary"
      }`}
      style={
        voidStage
          ? {
              background:
                "radial-gradient(ellipse 70% 50% at 50% 38%, #141018 0%, #050505 55%, #000 100%)",
            }
          : {
              background:
                "radial-gradient(ellipse 80% 60% at 50% 40%, var(--bg-surface-alt) 0%, var(--bg-page) 65%, var(--bg-page) 100%)",
            }
      }
    >
      <Link
        href="/"
        className={`absolute left-5 top-5 z-30 flex items-center gap-2 text-sm font-semibold ${
          voidStage
            ? "text-white/60 hover:text-white"
            : "text-secondary hover:text-primary"
        }`}
      >
        <PokeballMark className="h-5 w-5" /> Catcha
      </Link>

      <div className="absolute right-5 top-5 z-30 flex items-center gap-3">
        {totalPacks > 1 && stage !== "loading" && (
          <p
            className={`font-mono text-sm ${
              voidStage ? "text-white/50" : "text-secondary"
            }`}
          >
            Pack {Math.min(currentIndex, totalPacks)} of {totalPacks}
          </p>
        )}
        <label
          className={`flex cursor-pointer items-center gap-2 text-[11px] font-semibold uppercase tracking-wider ${
            voidStage ? "text-white/55" : "text-secondary"
          }`}
        >
          <input
            type="checkbox"
            checked={prefs.fastMode}
            onChange={(e) => prefs.setFastMode(e.target.checked)}
            className="rounded border-strong"
          />
          Fast
        </label>
      </div>

      {showFastTip && stage === "idle" && (
        <div className="absolute left-1/2 top-16 z-30 w-[min(92vw,22rem)] -translate-x-1/2 rounded-xl border border-white/15 bg-black/80 px-4 py-3 text-center text-sm text-white shadow-lg backdrop-blur">
          <p className="font-semibold">Rip faster next time?</p>
          <p className="mt-1 text-xs text-white/70">
            Turn on Fast to shorten the tear and flip. You can change this any
            time.
          </p>
          <div className="mt-3 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => {
                prefs.setFastMode(true);
                setShowFastTip(false);
              }}
              className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black"
            >
              Enable Fast
            </button>
            <button
              type="button"
              onClick={() => {
                prefs.dismissTip();
                setShowFastTip(false);
              }}
              className="rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold text-white/80"
            >
              Not now
            </button>
          </div>
        </div>
      )}

      {animating && (
        <button
          type="button"
          onClick={skipReveal}
          className={`absolute bottom-8 left-1/2 z-30 -translate-x-1/2 rounded-full border px-5 py-2 text-xs font-bold uppercase tracking-widest ${
            voidStage
              ? "border-white/25 text-white/70 hover:bg-white/10"
              : "border-strong text-secondary hover:bg-surface-alt"
          }`}
        >
          Skip
        </button>
      )}

      {stage === "loading" && <LoadingBlock label="Finding your order…" />}

      {stage === "done-error" && (
        <div className="w-full max-w-md px-6">
          <ErrorBlock message={error ?? "Something went wrong."} onRetry={load} />
        </div>
      )}

      <AnimatePresence mode="wait">
        {(stage === "idle" || stage === "tearing") && view && (
          <motion.div
            key="pack-stage"
            className="relative flex w-full flex-1 flex-col items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2 } }}
          >
            <RipPackStage
              packName={view.pack.name}
              accent={view.pack.heroGradient[0]}
              coverImageUrl={view.pack.coverImageUrl}
              universe={view.pack.universe}
              tearing={stage === "tearing"}
              onRip={rip}
            />
          </motion.div>
        )}

        {(stage === "revealing" || stage === "result") && pull && (
          <RevealCard
            key={`reveal-${pull.id}`}
            pull={pull}
            settled={stage === "result"}
            reduced={!!reduced}
            fast={fast}
          />
        )}

        {stage === "summary" && pull && (
          <RevealSummary
            key={`summary-${pull.id}`}
            pull={pull}
            username={user?.username ?? pull.username}
            hasMore={hasMore}
            nextIndex={Math.min((view?.rip.revealedCount ?? 0) + 1, totalPacks)}
            totalPacks={totalPacks}
            onNext={nextPack}
            reduced={!!reduced}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

function RevealCard({
  pull,
  settled,
  reduced,
  fast,
}: {
  pull: Pull;
  settled: boolean;
  reduced: boolean;
  fast: boolean;
}) {
  const intensity = motionIntensity(pull.card.rarity);
  const glow = rarityCssVar(pull.card.rarity);
  const takeover = intensity >= 0.75;
  const particleCount = Math.round(8 + intensity * 20);

  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { y: 120, opacity: 0 }}
      animate={reduced ? { opacity: 1 } : { y: 0, opacity: 1 }}
      transition={
        reduced || fast ? { duration: 0.2 } : MOTION.easing.springSoft
      }
      className="z-10 flex flex-col items-center"
    >
      {takeover && !reduced && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.55 + intensity * 0.4, 0.35] }}
          transition={{ duration: fast ? 0.4 : 1.2 }}
          className="pointer-events-none fixed inset-0"
          style={{
            boxShadow: `inset 0 0 ${100 + intensity * 80}px 24px ${glow}`,
            zIndex: 5,
          }}
          aria-hidden
        />
      )}
      {takeover && !reduced && (
        <ParticleBurst color={glow} count={particleCount} />
      )}

      <motion.div
        initial={reduced ? undefined : { rotateY: 180 }}
        animate={{ rotateY: 0 }}
        transition={{
          duration: reduced ? 0 : fast ? 0.25 : 0.35 + intensity * 0.7,
          delay: reduced || fast ? 0 : 0.2,
          ease: "easeOut",
        }}
        style={{ transformStyle: "preserve-3d", perspective: 1000 }}
      >
        <CardSlab card={pull.card} size="hero" glow={intensity >= 0.5} />
      </motion.div>

      {settled && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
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
            <PriceTag
              value={pull.card.estimatedValueGBP}
              countUp={!fast && !reduced}
            />
          </p>
        </motion.div>
      )}
    </motion.div>
  );
}

/** Screenshot-ready frame — no interface chrome inside the capture box. */
function RevealSummary({
  pull,
  username,
  hasMore,
  nextIndex,
  totalPacks,
  onNext,
  reduced,
}: {
  pull: Pull;
  username: string;
  hasMore: boolean;
  nextIndex: number;
  totalPacks: number;
  onNext: () => void;
  reduced: boolean;
}) {
  return (
    <motion.div
      initial={reduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="z-10 flex w-full max-w-md flex-col items-center px-4"
    >
      <div
        data-share-frame
        className="flex aspect-[9/16] w-full max-w-[22rem] flex-col items-center justify-between rounded-2xl bg-[#0a0a0a] px-6 py-8 text-white shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
      >
        <div className="flex w-full items-center justify-between">
          <span className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
            <PokeballMark className="h-6 w-6" />
            Catcha
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-white/45">
            Pulled
          </span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center py-4">
          <CardSlab card={pull.card} size="hero" glow={false} />
          <p className="mt-5 text-center font-display text-2xl font-extrabold leading-tight">
            {pull.card.name}
          </p>
          <p className="mt-1 font-mono text-sm text-white/60">
            {pull.card.gradeCompany} {pull.card.grade} · {pull.card.set}
          </p>
          <p className="mt-4 text-3xl font-bold">
            <Money value={pull.card.estimatedValueGBP} />
          </p>
          <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-white/40">
            Estimated value
          </p>
        </div>

        <p className="font-mono text-[11px] text-white/40">@{username}</p>
      </div>

      <div className="mt-6 flex flex-col items-center gap-3">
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
            type="button"
            onClick={onNext}
            className="rounded-full border border-strong px-6 py-2.5 text-sm font-bold text-secondary hover:bg-surface-alt hover:text-primary"
          >
            Next pack ({nextIndex} of {totalPacks})
          </button>
        )}
      </div>
    </motion.div>
  );
}

function ParticleBurst({ color, count }: { color: string; count: number }) {
  const particles = Array.from({ length: count }, (_, i) => i);
  return (
    <div className="pointer-events-none fixed inset-0 z-[6]" aria-hidden>
      {particles.map((i) => {
        const angle = (i / particles.length) * Math.PI * 2;
        const dist = 160 + (i % 5) * 50;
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
            transition={{ duration: 1.1, delay: 0.35, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 h-2 w-2 rounded-full"
            style={{ background: color, boxShadow: `0 0 10px 2px ${color}` }}
          />
        );
      })}
    </div>
  );
}
