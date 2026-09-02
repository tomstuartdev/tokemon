/**
 * Decorative background snippets (shadcn-style UI primitives).
 * Prefer these over bitmap backdrops when you need resolution-independent fills.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import {
  DarkGradientBg,
  type AuroraPalette,
  type AuroraVariant,
} from "@/components/ui/elegant-dark-pattern";
import { StarsBackground } from "@/components/ui/stars";
import { Velaris } from "@/components/ui/velaris";
import "./hero-flare.css";

export type { AuroraPalette, AuroraVariant };

/** Ambient Velaris nebula — deep indigo / muted violet, never demo green. */
const HERO_VELARIS_BG = "#05020c";
const HERO_VELARIS_COLORS = ["#1a0b2e", "#2a1458", "#4c2880", "#000000"];

/** Catcha Featured Pulls wash — soft top radial violet over black (stars stay visible). */
export const HERO_PURPLE_WASH =
  "[background:radial-gradient(125%_90%_at_50%_0%,rgba(76,40,150,0.22)_0%,rgba(48,22,96,0.1)_38%,rgba(12,6,24,0.2)_62%,#000_82%),#000]";

/** Light grid + soft purple bloom (reference snippet). */
export function GridBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] bg-[size:6rem_4rem]",
        className,
      )}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_800px_at_100%_200px,#d5c5ff,transparent)]" />
    </div>
  );
}

/**
 * Featured Pulls hero: Velaris nebula under an animated starfield.
 * Velaris is a full-bleed layer (not a children wrapper) so page layout is unchanged.
 * Optional aurora sits with the stars at the top of the hero and fades downward.
 */
export function HeroRadialBackground({
  className,
  children,
  aurora = false,
  auroraPalette,
}: {
  className?: string;
  children?: ReactNode;
  /** `true` uses the home palette; pass a variant for a subtle hue shift. */
  aurora?: boolean | AuroraVariant;
  /** Dynamic streak colours — overrides the variant palette when set. */
  auroraPalette?: AuroraPalette;
}) {
  const variant: AuroraVariant | null = !aurora
    ? null
    : aurora === true
      ? "home"
      : aurora;

  return (
    <div className={cn("relative h-auto w-full bg-black", className)}>
      <div
        aria-hidden
        className="hero-atmosphere-mask pointer-events-none absolute inset-0 z-0"
      >
        <Velaris
          bg={HERO_VELARIS_BG}
          colors={HERO_VELARIS_COLORS}
          speed={0.45}
          grain={0.08}
          className="absolute inset-0"
        />
      </div>
      <StarsBackground
        factor={0.04}
        speed={55}
        starColor="#f5f0ff"
        transition={{ stiffness: 45, damping: 22 }}
        fadeToBlack
        className="relative z-[1] h-auto w-full bg-transparent [background-image:none]"
      >
        {variant ? (
          <HeroAurora variant={variant} palette={auroraPalette} />
        ) : null}
        <HeroPurpleFlare />
        <div className="hero-atmosphere-fade" aria-hidden />
        <div className="relative z-[1]">{children}</div>
      </StarsBackground>
    </div>
  );
}

/** Skewed aurora streaks, masked to the top of the hero. */
function HeroAurora({
  variant,
  palette,
}: {
  variant: AuroraVariant;
  palette?: AuroraPalette;
}) {
  return (
    <div
      aria-hidden
      data-slot="hero-aurora"
      data-aurora-variant={variant}
      className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[min(72vh,820px)] [mask-image:linear-gradient(to_bottom,black_0%,black_38%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_0%,black_38%,transparent_100%)]"
    >
      <DarkGradientBg
        overlay
        variant={variant}
        palette={palette}
        className="absolute inset-0 min-h-0"
      />
    </div>
  );
}

function HeroPurpleFlare() {
  return (
    <div className="hero-flare" aria-hidden>
      <div className="hero-flare__depth" />
    </div>
  );
}

/** Original demo orientation (black core near top, violet toward edges). */
export function HeroRadialBackgroundDemo({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 h-full w-full",
        "[background:radial-gradient(125%_125%_at_50%_10%,#000_40%,#63e_100%)]",
        className,
      )}
    />
  );
}
