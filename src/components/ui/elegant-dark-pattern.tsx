"use client";

import type { CSSProperties, ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useReducedMotion } from "@/lib/design/motion";
import { cn } from "@/lib/utils";

export type AuroraVariant =
  | "home"
  | "machines"
  | "marketplace"
  | "prices"
  | "leaderboard";

export type AuroraPalette = [string, string, string];

interface DarkGradientBgProps {
  children?: ReactNode;
  className?: string;
  /**
   * Sit on an existing scene (Velaris / stars). Skips min-h-screen, black fill,
   * and the navy radial wash so only the aurora streaks remain.
   */
  overlay?: boolean;
  /** Hue shift for page-level atmosphere. Same geometry, slightly different colours. */
  variant?: AuroraVariant;
  /** Override variant colours — e.g. machines pack tier. */
  palette?: AuroraPalette;
}

/** Cool / warm / accent triplet per page. Streaks 1+4 use cool, 2 uses mid, 3+5 use accent. */
const PALETTES: Record<AuroraVariant, [string, string, string]> = {
  home: ["rgb(0, 207, 255)", "rgb(48, 213, 200)", "rgb(123, 92, 252)"],
  machines: ["rgb(168, 128, 255)", "rgb(123, 92, 252)", "rgb(196, 112, 255)"],
  marketplace: ["rgb(0, 186, 255)", "rgb(24, 214, 228)", "rgb(64, 148, 255)"],
  prices: ["rgb(0, 224, 186)", "rgb(48, 232, 168)", "rgb(72, 210, 164)"],
  leaderboard: ["rgb(255, 196, 110)", "rgb(236, 176, 78)", "rgb(176, 118, 255)"],
};

const AURORA_CROSSFADE_S = 0.7;

type StreakShape = {
  opacity: number;
  mask: string;
  skew: string;
};

const STREAK_SHAPES: StreakShape[] = [
  {
    opacity: 0.22,
    mask: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgb(0, 0, 0) 20%, rgba(0, 0, 0, 0) 36%, rgb(0, 0, 0) 55%, rgba(0, 0, 0, 0.13) 67%, rgb(0, 0, 0) 78%, rgba(0, 0, 0, 0) 97%)",
    skew: "skewX(45deg)",
  },
  {
    opacity: 0.18,
    mask: "linear-gradient(90deg, rgba(0, 0, 0, 0) 11%, rgb(0, 0, 0) 25%, rgba(0, 0, 0, 0.55) 41%, rgba(0, 0, 0, 0.13) 67%, rgb(0, 0, 0) 78%, rgba(0, 0, 0, 0) 97%)",
    skew: "skewX(42deg)",
  },
  {
    opacity: 0.2,
    mask: "linear-gradient(90deg, rgba(0, 0, 0, 0) 9%, rgb(0, 0, 0) 20%, rgba(0, 0, 0, 0.55) 28%, rgba(0, 0, 0, 0.424) 40%, rgb(0, 0, 0) 48%, rgba(0, 0, 0, 0.267) 54%, rgba(0, 0, 0, 0.13) 78%, rgb(0, 0, 0) 88%, rgba(0, 0, 0, 0) 97%)",
    skew: "skewX(38deg)",
  },
  {
    opacity: 0.16,
    mask: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgb(0, 0, 0) 17%, rgba(0, 0, 0, 0.55) 26%, rgb(0, 0, 0) 35%, rgba(0, 0, 0, 0) 47%, rgba(0, 0, 0, 0.13) 69%, rgb(0, 0, 0) 79%, rgba(0, 0, 0, 0) 97%)",
    skew: "skewX(45deg)",
  },
  {
    opacity: 0.18,
    mask: "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgb(0, 0, 0) 20%, rgba(0, 0, 0, 0.55) 27%, rgb(0, 0, 0) 42%, rgba(0, 0, 0, 0) 48%, rgba(0, 0, 0, 0.13) 67%, rgb(0, 0, 0) 74%, rgb(0, 0, 0) 82%, rgba(0, 0, 0, 0.47) 88%, rgba(0, 0, 0, 0) 97%)",
    skew: "skewX(50deg)",
  },
];

function streaksFor(variant: AuroraVariant, palette?: AuroraPalette) {
  const [cool, mid, accent] = palette ?? PALETTES[variant];
  const colors = [cool, mid, accent, cool, accent];
  return STREAK_SHAPES.map((shape, i) => ({
    ...shape,
    color: colors[i]!,
  }));
}

function streakStyle(streak: {
  color: string;
  opacity: number;
  mask: string;
  skew: string;
}): CSSProperties {
  return {
    background: `linear-gradient(${streak.color} 0%, transparent 100%)`,
    opacity: streak.opacity,
    maskImage: streak.mask,
    WebkitMaskImage: streak.mask,
    transform: streak.skew,
  };
}

function AuroraStreakLayer({
  variant,
  palette,
  blendMode,
}: {
  variant: AuroraVariant;
  palette?: AuroraPalette;
  blendMode: CSSProperties["mixBlendMode"];
}) {
  const streaks = streaksFor(variant, palette);
  return (
    <div className="absolute inset-0" style={{ mixBlendMode: blendMode }}>
      {streaks.map((streak, i) => (
        <div key={i} className="absolute inset-0" style={streakStyle(streak)} />
      ))}
    </div>
  );
}

/** Dual-layer opacity crossfade when a dynamic palette changes (machines pack tiers). */
function AuroraStreaks({
  variant,
  palette,
  overlay,
}: {
  variant: AuroraVariant;
  palette?: AuroraPalette;
  overlay: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const blendMode: CSSProperties["mixBlendMode"] = overlay ? "screen" : "normal";
  const crossfade = palette !== undefined && !reduceMotion;

  if (!crossfade) {
    return (
      <AuroraStreakLayer
        variant={variant}
        palette={palette}
        blendMode={blendMode}
      />
    );
  }

  const paletteKey = palette.join("|");

  return (
    <div className="absolute inset-0" data-aurora-palette={paletteKey}>
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={paletteKey}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: AURORA_CROSSFADE_S,
            ease: [0.4, 0, 0.2, 1],
          }}
        >
          <AuroraStreakLayer
            variant={variant}
            palette={palette}
            blendMode={blendMode}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/**
 * Elegant dark aurora: skewed fading streaks over a dark field.
 * Use `overlay` to layer it on an existing background without a full-bleed fill.
 */
export function DarkGradientBg({
  children,
  className,
  overlay = false,
  variant = "home",
  palette,
}: DarkGradientBgProps) {
  return (
    <div
      data-slot="dark-gradient-bg"
      data-aurora-variant={variant}
      className={cn(
        "relative w-full overflow-hidden",
        overlay
          ? "pointer-events-none h-full bg-transparent"
          : "min-h-screen bg-black",
        className,
      )}
    >
      <div className="absolute inset-0">
        {!overlay ? (
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(100% 100% at 0% 0%, #1a1028 0%, #07040f 55%, #000 100%)",
              mask: "radial-gradient(125% 100% at 0% 0%, rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0.224) 88.2883%, rgba(0, 0, 0, 0) 100%)",
              WebkitMask:
                "radial-gradient(125% 100% at 0% 0%, rgb(0, 0, 0) 0%, rgba(0, 0, 0, 0.224) 88.2883%, rgba(0, 0, 0, 0) 100%)",
            }}
          />
        ) : null}

        <AuroraStreaks variant={variant} palette={palette} overlay={overlay} />
      </div>

      {children ? (
        <div className="relative z-10">{children}</div>
      ) : null}
    </div>
  );
}
