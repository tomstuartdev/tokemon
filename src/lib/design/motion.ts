import type { Rarity } from "@/types";

/**
 * Motion tokens — single source for durations, easings, and rarity intensity.
 * Later phases must not invent local timings.
 *
 * Static fallback contract (`prefers-reduced-motion: reduce`):
 * - Skip or collapse multi-beat choreography to an immediate end state.
 * - Do not run particle, foil-sweep, or count-up animations.
 * - Preserve the same final UI (card shown, fork available, values correct).
 * - Prefer opacity crossfades ≤ MOTION.duration.instant over transforms.
 */

export const MOTION = {
  duration: {
    instant: 0,
    fast: 150,
    base: 280,
    deliberate: 450,
    revealTear: 1500,
    revealPayoff: 1900,
    countUp: 1200,
    foilSweepMs: 9000,
  },
  easing: {
    standard: "cubic-bezier(0.2, 0, 0, 1)",
    entrance: "cubic-bezier(0.16, 1, 0.3, 1)",
    exit: "cubic-bezier(0.4, 0, 1, 1)",
    springSoft: { type: "spring" as const, stiffness: 70, damping: 14 },
    springSnappy: { type: "spring" as const, stiffness: 260, damping: 24 },
    springHover: { type: "spring" as const, stiffness: 300, damping: 20 },
  },
  /** 0 = quiet flip … 1 = chase screen takeover. */
  intensityByRarity: {
    common: 0.15,
    uncommon: 0.3,
    rare: 0.5,
    ultra: 0.75,
    chase: 1,
  } satisfies Record<Rarity, number>,
} as const;

export function motionIntensity(rarity: Rarity): number {
  return MOTION.intensityByRarity[rarity];
}

/**
 * Reduced-motion preference. Prefer this over ad-hoc matchMedia.
 * Re-exports framer-motion's hook so call sites share one import path.
 */
export { useReducedMotion } from "framer-motion";

/** Durations collapsed for reduced-motion / fast-mode paths. */
export function motionDuration(
  key: keyof typeof MOTION.duration,
  opts?: boolean | null | { reduced?: boolean | null; fast?: boolean },
): number {
  const reduced =
    typeof opts === "object" && opts !== null ? opts.reduced : opts;
  const fast = typeof opts === "object" && opts !== null ? opts.fast : false;

  if (reduced) {
    if (key === "instant") return 0;
    if (key === "revealTear") return 120;
    if (key === "revealPayoff") return 180;
    if (key === "countUp") return 0;
    return MOTION.duration.fast;
  }

  const base = MOTION.duration[key];
  if (fast && (key === "revealTear" || key === "revealPayoff" || key === "countUp")) {
    return Math.round(base * 0.28);
  }
  return base;
}
