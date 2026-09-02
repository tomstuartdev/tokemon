import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Page title band matching Featured Pulls: Instrument Serif on the aurora/star
 * layer, left-aligned with the home hero padding. No box or border.
 */
export function PageHeroTitle({
  children,
  className,
  as: Tag = "h1",
}: {
  children: ReactNode;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div
      className={cn(
        "relative z-[1] mx-auto w-full max-w-[2440px] px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6 md:px-8 lg:px-10",
        className,
      )}
    >
      <Tag className="font-hero-serif text-white">{children}</Tag>
    </div>
  );
}
