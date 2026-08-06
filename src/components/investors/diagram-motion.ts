"use client";

export const diagramEase = [0.22, 1, 0.36, 1] as const;

export function diagramFade(reduce: boolean | null, delay: number) {
  if (reduce) return undefined;
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: diagramEase },
  };
}

export function diagramGrowY(reduce: boolean | null, delay: number) {
  if (reduce) return undefined;
  return {
    initial: { scaleY: 0 },
    animate: { scaleY: 1 },
    transition: { duration: 0.4, delay, ease: diagramEase },
  };
}

export function diagramGrowX(reduce: boolean | null, delay: number) {
  if (reduce) return undefined;
  return {
    initial: { scaleX: 0 },
    animate: { scaleX: 1 },
    transition: { duration: 0.4, delay, ease: diagramEase },
  };
}
