import Image from "next/image";
import type { PackUniverse } from "@/types";
import { cn } from "@/lib/utils";

export const UNIVERSE_BRAND_SRC: Record<PackUniverse, string> = {
  pokemon: "/icons/pokemon-3d.png",
  "one-piece": "/icons/one-piece-3d.png",
};

export function isUniverseBrandId(id: string): id is PackUniverse {
  return id === "pokemon" || id === "one-piece";
}

/** 3D chrome-squircle brand mark — already framed; do not wrap in another rounded square. */
export function UniverseBrandIcon({
  universe,
  className,
  alt = "",
}: {
  universe: PackUniverse;
  className?: string;
  alt?: string;
}) {
  return (
    <Image
      src={UNIVERSE_BRAND_SRC[universe]}
      alt={alt}
      width={1024}
      height={1024}
      sizes="64px"
      className={cn("h-auto w-auto object-contain", className)}
      aria-hidden={alt === "" ? true : undefined}
    />
  );
}
