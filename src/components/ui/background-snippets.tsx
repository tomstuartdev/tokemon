/**
 * Decorative background snippets (shadcn-style UI primitives).
 * Prefer these over bitmap backdrops when you need resolution-independent fills.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StarsBackground } from "@/components/ui/stars";
import { Velaris } from "@/components/ui/velaris";
import "./hero-flare.css";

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
 */
export function HeroRadialBackground({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("relative h-auto w-full bg-black", className)}>
      <Velaris
        bg={HERO_VELARIS_BG}
        colors={HERO_VELARIS_COLORS}
        speed={0.45}
        grain={0.08}
        className="pointer-events-none absolute inset-0 z-0"
      />
      <StarsBackground
        factor={0.04}
        speed={55}
        starColor="#f5f0ff"
        transition={{ stiffness: 45, damping: 22 }}
        className="relative z-[1] h-auto w-full bg-transparent [background-image:none]"
      >
        <HeroPurpleFlare />
        <div className="relative z-[1]">{children}</div>
      </StarsBackground>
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
