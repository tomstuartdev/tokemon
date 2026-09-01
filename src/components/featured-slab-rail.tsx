"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { HeroSlab } from "@/lib/mock/hero-slabs";
import { Money } from "@/components/money";
import { cn } from "@/lib/utils";
import "./featured-slab-rail.css";

const VISIBLE = 4;

function captionMeta(slab: HeroSlab): string {
  const parts = [`${slab.gradeCompany} ${slab.grade}`];
  if (slab.population != null) parts.push(`POP ${slab.population}`);
  return parts.join(" | ");
}

function remainingLabel(slab: HeroSlab): string {
  const { days, hours } = slab.listedRemaining;
  return `${days}D ${hours}H`;
}

export function FeaturedSlabRail({
  slabs,
  title = "Featured Pulls",
  className,
}: {
  slabs: HeroSlab[];
  title?: string;
  className?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);

  const update = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanScroll(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [update, slabs.length]);

  const scrollNext = () => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: el.clientWidth / VISIBLE, behavior: "smooth" });
  };

  return (
    <section
      aria-label={title}
      className={cn("relative w-full overflow-x-clip text-white", className)}
    >
        <div className="relative z-[1] mx-auto w-full max-w-[2440px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6 md:px-8 md:pb-12 lg:px-10">
          <h2 className="font-hero-serif text-white">
            {title}
          </h2>

          <div className="relative mt-4 sm:mt-5">
            <div
              ref={scrollerRef}
              className="flex overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {slabs.map((slab) => (
                <FeaturedSlabCard key={slab.id} slab={slab} />
              ))}
            </div>

            {canScroll && (
              <button
                type="button"
                aria-label="Show more featured cards"
                onClick={scrollNext}
                className="absolute right-0 top-[42%] z-10 flex h-8 w-8 -translate-y-1/2 translate-x-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white/90 backdrop-blur-sm transition hover:border-white/30 hover:text-white sm:h-9 sm:w-9"
              >
                <ChevronRight className="h-4 w-4 stroke-[1.5]" />
              </button>
            )}
          </div>
        </div>
    </section>
  );
}

export function FeaturedSlabRailSkeleton({
  title = "Featured Pulls",
  count = 8,
  className,
}: {
  title?: string;
  count?: number;
  className?: string;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={`Loading ${title}`}
      className={cn("relative w-full overflow-x-clip text-white", className)}
    >
        <div className="relative z-[1] mx-auto w-full max-w-[2440px] px-4 pb-10 pt-5 sm:px-6 sm:pt-6 md:px-8 md:pb-12 lg:px-10">
          <h2 className="font-hero-serif text-white">
            {title}
          </h2>
          <div className="relative mt-4 flex overflow-hidden sm:mt-5">
            {Array.from({ length: count }, (_, i) => (
              <FeaturedSlabCardSkeleton key={i} />
            ))}
          </div>
        </div>
    </section>
  );
}

const cardCol =
  "w-[min(78vw,18rem)] shrink-0 snap-start border-r border-white/[0.08] px-3 sm:w-1/2 sm:px-4 md:w-1/4 md:min-w-[25%] md:px-5 lg:px-8";

function FeaturedSlabCardSkeleton() {
  return (
    <div
      className={cn(
        cardCol,
        "flex flex-col py-1",
      )}
      aria-hidden
    >
      <div className="flex aspect-[4/5] items-center justify-center">
        <div className="aspect-[5/7] h-[85%] max-h-full w-auto animate-pulse rounded-sm bg-white/10 motion-reduce:animate-none" />
      </div>
      <div className="mt-3 flex flex-col items-center gap-1.5">
        <div className="h-3 w-28 animate-pulse rounded bg-white/[0.08] motion-reduce:animate-none" />
        <div className="h-4 w-24 animate-pulse rounded bg-white/10 motion-reduce:animate-none" />
        <div className="h-3 w-16 animate-pulse rounded bg-white/[0.08] motion-reduce:animate-none" />
        <div className="mt-3 h-px w-full bg-white/[0.08]" />
        <div className="mt-3 h-11 w-full animate-pulse rounded-none bg-white/10 motion-reduce:animate-none" />
        <div className="h-3 w-12 animate-pulse rounded bg-white/[0.08] motion-reduce:animate-none" />
      </div>
    </div>
  );
}

function FeaturedSlabCard({ slab }: { slab: HeroSlab }) {
  const gradeLabel = `${slab.gradeCompany} ${slab.grade}`;
  const meta = captionMeta(slab);
  const href = `/marketplace/${slab.listingId}`;

  return (
    <Link
      href={href}
      className={cn(
        cardCol,
        "group flex flex-col py-1 transition",
      )}
    >
      <div className="relative flex aspect-[4/5] items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={slab.src}
          alt={`${slab.name} · ${gradeLabel}`}
          draggable={false}
          className="max-h-full max-w-full object-contain drop-shadow-[0_16px_36px_rgba(0,0,0,0.55)] transition duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="fsr-caption">
        <p className="fsr-caption__meta">{meta}</p>
        <p className="fsr-caption__title">{slab.name}</p>
        <p className="fsr-caption__seller">
          <span className="fsr-caption__avatar" aria-hidden>
            {slab.username[0]}
          </span>
          {slab.username}
        </p>
        <hr className="fsr-caption__rule" />
        <span className="fsr-caption__cta">
          <Money value={slab.priceGBP} /> / BID
        </span>
        <p className="fsr-caption__timer">{remainingLabel(slab)}</p>
      </div>
    </Link>
  );
}
