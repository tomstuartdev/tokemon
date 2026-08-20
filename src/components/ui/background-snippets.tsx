/**
 * Decorative background snippets (shadcn-style UI primitives).
 * Prefer these over bitmap backdrops when you need resolution-independent fills.
 */

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { StarsBackground } from "@/components/ui/stars";

/** Catcha Featured Pulls wash — soft top radial violet over black (stars stay visible). */
export const HERO_PURPLE_WASH =
  "[background:radial-gradient(125%_90%_at_50%_0%,rgba(102,51,238,0.42)_0%,rgba(91,46,230,0.18)_32%,rgba(20,8,40,0.35)_58%,#000_78%),#000]";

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
 * Featured Pulls hero: subtle top radial violet + animated starfield.
 */
export function HeroRadialBackground({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <StarsBackground
      factor={0.04}
      speed={55}
      starColor="#f5f0ff"
      transition={{ stiffness: 45, damping: 22 }}
      className={cn("relative h-auto w-full", HERO_PURPLE_WASH, className)}
    >
      {children}
    </StarsBackground>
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
