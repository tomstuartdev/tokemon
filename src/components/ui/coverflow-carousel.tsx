"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

export interface CoverflowSlide {
  src: string;
  alt: string;
  title?: string;
  subtitle?: string;
  meta?: { label: string; value: string }[];
}

export interface CoverflowCarouselProps {
  slides: CoverflowSlide[];
  /** Degrees the first neighbour tilts on Y. */
  rotate?: number;
  /** Extra pitch (rotateX) in degrees for the first neighbour. */
  pitch?: number;
  /** Extra roll (rotateZ) in degrees for the first neighbour. */
  roll?: number;
  /** How far the first neighbour recedes, as a fraction of card width. */
  depth?: number;
  /** Viewer distance as a multiple of card width — smaller is a wider lens. */
  perspective?: number;
  /** Exponent on distance. Below 1 the rake eases off as cards travel out. */
  falloff?: number;
  /** Opacity lost per step from the centre. */
  fade?: number;
  /** Max CSS blur (px) applied at the far edge of the ring. */
  blurMax?: number;
  /** Any CSS length. Everything else is derived from it, so the rake scales. */
  cardWidth?: string;
  /**
   * Height as a multiple of card width (portrait slabs ≈ 1.4).
   * Frame height is derived from this so the rake clears the overflow clip.
   */
  cardAspect?: number;
  /** Space between cards, as a fraction of card width. */
  gap?: number;
  loop?: boolean;
  showCaption?: boolean;
  showPagination?: boolean;
  showNavigation?: boolean;
  /** Soft smoke fade at the left/right edges of the stage. */
  showEdgeSmoke?: boolean;
  /** Names the carousel for assistive tech. */
  label?: string;
  className?: string;
  cardClassName?: string;
}

export function CoverflowCarousel({
  slides,
  rotate = 44,
  pitch = 8,
  roll = 4,
  depth = 0.6,
  perspective = 3,
  falloff = 0.56,
  fade = 0.1,
  blurMax = 8,
  cardWidth = "clamp(148px, 22vw, 260px)",
  cardAspect = 1.4,
  gap = 0.05,
  loop = true,
  showCaption = false,
  showPagination = false,
  showNavigation = false,
  showEdgeSmoke = true,
  label = "Cover carousel",
  className,
  cardClassName,
}: CoverflowCarouselProps) {
  const count = slides.length;

  const frameRef = React.useRef<HTMLDivElement>(null);
  const cardRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  /** Fractional card index at the centre. The single source of truth. */
  const posRef = React.useRef(0);
  /** Where the current settle is headed. Stepping off `pos` instead would
      swallow a keypress that lands mid-flight, before the round-off moves. */
  const targetRef = React.useRef(0);
  const widthRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const dragRef = React.useRef<{
    id: number;
    x: number;
    pos: number;
    v: number;
    t: number;
  } | null>(null);
  const reducedMotionRef = React.useRef(false);
  const configRef = React.useRef({
    blurMax,
    count,
    depth,
    fade,
    falloff,
    gap,
    loop,
    pitch,
    roll,
    rotate,
  });

  const [selected, setSelected] = React.useState(0);

  React.useEffect(() => {
    configRef.current = {
      blurMax,
      count,
      depth,
      fade,
      falloff,
      gap,
      loop,
      pitch,
      roll,
      rotate,
    };
  }, [blurMax, count, depth, fade, falloff, gap, loop, pitch, roll, rotate]);

  /** Nearest whole card, folded back into 0..count-1. */
  const indexAt = React.useCallback(
    (pos: number) => ((Math.round(pos) % count) + count) % count,
    [count],
  );

  // Paint straight to the DOM. Sixty state updates a second would re-render
  // every card for numbers React never needs to see.
  const paint = React.useCallback(() => {
    const width = widthRef.current;
    if (!width) return;
    const {
      blurMax: blurCap,
      count: n,
      depth: zDepth,
      fade: fadeAmt,
      falloff: fall,
      gap: gapAmt,
      loop: looping,
      pitch: pitchAmt,
      roll: rollAmt,
      rotate: rotateAmt,
    } = configRef.current;
    const pitchStep = width * (1 + gapAmt);
    const pos = posRef.current;
    const reduced = reducedMotionRef.current;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      // Fold the distance into the shorter way round the ring. This is the
      // whole looping mechanism — no cloned nodes, no shuffling the DOM.
      let offset = index - pos;
      if (looping) {
        offset = ((offset % n) + n) % n;
        if (offset > n / 2) offset -= n;
      }

      const distance = Math.abs(offset);
      const sign = Math.sign(offset) || 0;
      // Both the tilt and the recession ease off as cards travel out —
      // doubling the distance adds only about half again as much of each.
      // A linear ramp folds the second card shut; this keeps it readable.
      const ramp = Math.pow(distance, fall);
      // Capped short of edge-on so a far card never turns its back.
      const tiltY = Math.min(rotateAmt * ramp, 82) * sign;
      const tiltX = reduced
        ? 0
        : Math.min(pitchAmt * ramp, 18) *
          (0.35 + 0.65 * Math.min(distance, 1));
      const tiltZ = reduced ? 0 : Math.min(rollAmt * ramp, 12) * sign;

      card.style.transform =
        `translateX(calc(-50% + ${offset * pitchStep}px)) ` +
        `translateY(${reduced ? 0 : distance * 4}px) ` +
        `translateZ(${-zDepth * width * ramp}px) ` +
        `rotateX(${tiltX}deg) rotateY(${-tiltY}deg) rotateZ(${tiltZ}deg)`;

      // A card is teleported across the ring at exactly half a turn out, so it
      // has to be gone by then or the jump is visible.
      const edge = looping ? Math.min(1, Math.max(0, n / 2 - distance)) : 1;
      card.style.opacity = String(Math.max(0, 1 - fadeAmt * distance) * edge);
      card.style.zIndex = String(100 - Math.round(distance));

      // Focus falloff: sharp centre, progressive blur toward the wings.
      if (reduced || blurCap <= 0 || distance < 0.08) {
        card.style.filter = "none";
      } else {
        const t = Math.min(1, distance / 2.6);
        const blur = blurCap * t * t;
        card.style.filter = `blur(${blur.toFixed(2)}px)`;
      }
    });
  }, []);

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = mq.matches;
    const onChange = () => {
      reducedMotionRef.current = mq.matches;
      paint();
    };
    mq.addEventListener("change", onChange);
    paint();
    return () => mq.removeEventListener("change", onChange);
  }, [paint]);

  const settle = React.useCallback(
    (target: number) => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      targetRef.current = target;
      setSelected(indexAt(target));

      const step = () => {
        const remaining = target - posRef.current;
        if (Math.abs(remaining) < 0.0004) {
          posRef.current = target;
          paint();
          rafRef.current = null;
          return;
        }
        // ponytail: exponential ease-out, not a spring. Swap in a spring only
        // if the settle needs overshoot.
        posRef.current += remaining * 0.16;
        paint();
        rafRef.current = requestAnimationFrame(step);
      };
      rafRef.current = requestAnimationFrame(step);
    },
    [indexAt, paint],
  );

  const clamp = React.useCallback(
    (pos: number) => (loop ? pos : Math.max(0, Math.min(count - 1, pos))),
    [count, loop],
  );

  const goTo = React.useCallback(
    (index: number) => {
      // Take the shorter way round rather than unwinding the whole ring.
      const target = loop
        ? index + Math.round((targetRef.current - index) / count) * count
        : index;
      settle(clamp(target));
    },
    [clamp, count, loop, settle],
  );

  const nudge = React.useCallback(
    (by: number) => settle(clamp(Math.round(targetRef.current) + by)),
    [clamp, settle],
  );

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    targetRef.current = posRef.current;
    dragRef.current = {
      id: event.pointerId,
      x: event.clientX,
      pos: posRef.current,
      v: 0,
      t: performance.now(),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;

    const pitchStep = widthRef.current * (1 + gap);
    if (!pitchStep) return;

    const now = performance.now();
    const previous = posRef.current;
    posRef.current = clamp(drag.pos - (event.clientX - drag.x) / pitchStep);
    // Cards per second, for the throw.
    drag.v = ((posRef.current - previous) / Math.max(now - drag.t, 1)) * 1000;
    drag.t = now;

    const index = indexAt(posRef.current);
    if (index !== selected) setSelected(index);
    paint();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    // Let a flick carry, but never more than two cards.
    const carried = Math.max(-2, Math.min(2, drag.v * 0.18));
    settle(clamp(Math.round(posRef.current + carried)));
  };

  // Card width drives pitch, depth and perspective, so it is the only thing
  // worth measuring — and only when the box actually changes.
  useIsoLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const measure = () => {
      const card = cardRefs.current[0];
      if (!card) return;
      widthRef.current = card.offsetWidth;
      paint();
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [paint]);

  React.useEffect(
    () => () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    },
    [],
  );

  const active = slides[selected];

  return (
    <div
      className={cn("w-full", className)}
      style={{ ["--cf-card" as string]: cardWidth }}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
    >
      <div className="relative">
        <div
          ref={frameRef}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              nudge(-1);
            } else if (event.key === "ArrowRight") {
              event.preventDefault();
              nudge(1);
            }
          }}
          // Vertical padding keeps the drop shadows clear of the overflow clip.
          className="cursor-grab overflow-hidden py-10 outline-none ring-ring focus-visible:ring-2 active:cursor-grabbing"
          style={{
            perspective: `calc(var(--cf-card) * ${perspective})`,
            // Horizontal drag is ours; the page keeps vertical scrolling.
            touchAction: "pan-y",
          }}
        >
          <div
            className="relative select-none"
            style={{
              height: `calc(var(--cf-card) * ${cardAspect})`,
              transformStyle: "preserve-3d",
            }}
          >
            {slides.map((slide, index) => (
              <div
                key={index}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                className={cn(
                  "absolute left-1/2 top-0 overflow-hidden rounded-2xl bg-surface shadow-xl will-change-transform",
                  cardClassName,
                )}
                style={{
                  width: "var(--cf-card)",
                  aspectRatio: `1 / ${cardAspect}`,
                }}
              >
                <div className="flex h-full flex-col bg-surface p-1.5">
                  {(slide.title || slide.subtitle) && (
                    <div className="mb-1.5 shrink-0 rounded-sm border border-hairline bg-surface-alt px-2 py-1">
                      {slide.title && (
                        <p className="truncate text-[10px] font-bold uppercase tracking-wide text-primary sm:text-[11px]">
                          {slide.title}
                        </p>
                      )}
                      {slide.subtitle && (
                        <p className="font-mono text-[9px] font-extrabold text-primary sm:text-[10px]">
                          {slide.subtitle}
                        </p>
                      )}
                    </div>
                  )}
                  <div className="relative min-h-0 flex-1 overflow-hidden rounded-sm bg-surface-alt">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.src}
                      alt={slide.alt}
                      draggable={false}
                      className="h-full w-full select-none object-cover"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {showEdgeSmoke && (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 z-[150] w-[18%] min-w-[4.5rem] sm:w-[22%]"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(7,4,15,0.75) 0%, rgba(46,16,101,0.28) 45%, transparent 100%)",
                }}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 right-0 z-[150] w-[18%] min-w-[4.5rem] sm:w-[22%]"
                style={{
                  background:
                    "linear-gradient(270deg, rgba(7,4,15,0.75) 0%, rgba(46,16,101,0.28) 45%, transparent 100%)",
                }}
              />
            </>
          )}
        </div>

        {showNavigation && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => nudge(-1)}
              className="absolute left-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-page/70 p-2 text-primary backdrop-blur transition hover:bg-page"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => nudge(1)}
              className="absolute right-3 top-1/2 z-[200] -translate-y-1/2 rounded-full bg-page/70 p-2 text-primary backdrop-blur transition hover:bg-page"
            >
              <ChevronRight className="size-5" />
            </button>
          </>
        )}
      </div>

      {showCaption && active?.title && (
        <div
          key={selected}
          className="relative z-30 mt-2 flex flex-col items-center px-6 text-center"
        >
          <p className="text-[15px] font-semibold tracking-tight text-white">
            {active.title}
          </p>
          {active.subtitle && (
            <p className="mt-1 text-[13px] text-white/60">{active.subtitle}</p>
          )}
          {active.meta && active.meta.length > 0 && (
            <dl className="mt-4 w-full max-w-[230px] text-[12px]">
              {active.meta.map((row) => (
                <div key={row.label} className="flex justify-between py-[5px]">
                  <dt className="text-white/50">{row.label}</dt>
                  <dd className="font-medium text-white">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      {showPagination && (
        <div className="relative z-30 mt-5 flex items-center justify-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === selected}
              onClick={() => goTo(index)}
              className={cn(
                "size-2 rounded-full bg-primary transition-opacity",
                index === selected ? "opacity-100" : "opacity-30",
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
