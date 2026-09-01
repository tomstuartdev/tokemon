"use client";

import { useRef, type PointerEvent } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useReducedMotion } from "@/lib/design/motion";

const BG = "/heroes/machines-bg.jpg";
const FG = "/heroes/machines-fg.png";
const PLATE_FRAME =
  "pointer-events-none absolute inset-y-0 left-0 right-0 mx-auto w-full max-w-[90rem] overflow-hidden";

export function MachinesParallaxHero() {
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLElement>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const springX = useSpring(pointerX, { stiffness: 90, damping: 22, mass: 0.4 });
  const springY = useSpring(pointerY, { stiffness: 90, damping: 22, mass: 0.4 });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end start"],
  });

  const bgScroll = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const fgScroll = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const titleScroll = useTransform(scrollYProgress, [0, 1], [0, 56]);

  const bgY = useTransform([bgScroll, springY], ([scroll, pointer]) =>
    reduced ? 0 : Number(scroll) + Number(pointer) * 0.35,
  );
  const fgY = useTransform([fgScroll, springY], ([scroll, pointer]) =>
    reduced ? 0 : Number(scroll) + Number(pointer) * 0.85,
  );
  const bgX = useTransform(springX, (v) => (reduced ? 0 : v * 0.4));
  const fgX = useTransform(springX, (v) => (reduced ? 0 : v * 1));

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    if (reduced || event.pointerType !== "mouse") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(nx * 28);
    pointerY.set(ny * 18);
  }

  function onPointerLeave() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <section
      ref={stageRef}
      aria-label="Machines"
      className="relative isolate h-[min(92svh,62rem)] min-h-[32rem] w-full overflow-hidden bg-black"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <div aria-hidden className={PLATE_FRAME}>
        <motion.div
          className="absolute -inset-[18%] will-change-transform"
          style={{ x: bgX, y: bgY }}
        >
          {/* Static file — the source PNG is too large for /_next/image. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={BG}
            alt=""
            className="absolute inset-0 h-full w-full object-cover object-[center_30%]"
          />
        </motion.div>
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_40%,rgba(0,0,0,0.35)_100%)]"
      />

      <div aria-hidden className={`${PLATE_FRAME} z-[1]`}>
        <motion.div
          className="absolute inset-0 will-change-transform"
          style={{ x: fgX, y: fgY }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={FG}
            alt=""
            width={2560}
            height={1082}
            className="absolute inset-0 h-full w-full object-contain object-bottom"
          />
        </motion.div>
      </div>

      <motion.div
        className="relative z-[2] mx-auto flex h-full max-w-3xl flex-col items-center justify-start px-5 pb-8 pt-16 text-center sm:px-6 sm:pt-[12%]"
        style={{ y: reduced ? 0 : titleScroll }}
      >
        <h1 className="font-hero-serif text-white drop-shadow-[0_8px_28px_rgba(40,0,80,0.65)]">
          Machines
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/80 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-base">
          Pick a claw machine, check the published odds, and play for a vaulted
          graded card. Instant buyback available on every pull.
        </p>
      </motion.div>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-black"
      />
    </section>
  );
}
