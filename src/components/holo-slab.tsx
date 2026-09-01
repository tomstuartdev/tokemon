"use client";

import { useCallback, useRef, type PointerEvent } from "react";
import { useReducedMotion } from "@/lib/design/motion";
import { cn } from "@/lib/utils";
import "./holo-slab.css";

export function HoloSlab({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  const setVars = useCallback(
    (rx: number, ry: number, mx: number, my: number, hyp: number) => {
      const el = stageRef.current;
      if (!el) return;
      el.style.setProperty("--rx", `${rx}deg`);
      el.style.setProperty("--ry", `${ry}deg`);
      el.style.setProperty("--mx", `${mx}%`);
      el.style.setProperty("--my", `${my}%`);
      el.style.setProperty("--hyp", hyp.toFixed(3));
    },
    [],
  );

  const rest = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    el.dataset.resting = "true";
    setVars(0, 0, 50, 50, 0);
  }, [setVars]);

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    el.dataset.resting = "false";
    const rect = el.getBoundingClientRect();
    const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);
    const ry = (nx - 0.5) * 16;
    const rx = (0.5 - ny) * 12;
    const hyp = Math.min(Math.hypot(nx - 0.5, ny - 0.5) * 2, 1);
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() =>
      setVars(rx, ry, nx * 100, ny * 100, hyp),
    );
  }

  return (
    <div className={cn("holo-slab", reduced && "holo-slab--static", className)}>
      <div
        ref={stageRef}
        className="holo-slab__stage"
        data-resting="true"
        style={{ ["--slab-src" as string]: `url("${src}")` }}
        onPointerMove={onPointerMove}
        onPointerLeave={rest}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="holo-slab__img" draggable={false} />
        <span className="holo-slab__holo" aria-hidden />
        <span className="holo-slab__glare" aria-hidden />
        <span className="holo-slab__glass" aria-hidden />
        <span className="holo-slab__edge" aria-hidden />
      </div>
    </div>
  );
}
