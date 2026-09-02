"use client";

import { motion } from "framer-motion";
import type { PackUniverse } from "@/types";
import { useReducedMotion } from "@/lib/design/motion";
import { FoilPack } from "./foil-pack";
import "./foil-pack.css";

type Props = {
  packName: string;
  accent?: string;
  coverImageUrl?: string;
  universe?: PackUniverse;
  tearing: boolean;
  onRip: () => void;
};

/**
 * Anticipation + tear beats — single pack only.
 * Never animates candidate outcomes or rarity-tinted spoilers before the pull.
 */
export function RipPackStage({
  packName,
  accent,
  coverImageUrl,
  universe,
  tearing,
  onRip,
}: Props) {
  const reduced = useReducedMotion();

  return (
    <div className="relative z-10 flex w-full flex-col items-center px-4">
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 24, scale: 0.96 }}
        animate={
          tearing
            ? reduced
              ? { opacity: 0 }
              : { opacity: 0, scale: 1.08, y: -12, filter: "blur(8px)" }
            : { opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }
        }
        transition={{ duration: tearing ? 0.4 : 0.5 }}
        className="relative w-[min(58vw,220px)] sm:w-[240px]"
      >
        <motion.div
          animate={
            !tearing && !reduced
              ? { y: [0, -6, 0], rotate: [-1.2, 1.2, -1.2] }
              : undefined
          }
          transition={{
            duration: 3.6,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <FoilPack
            name={packName}
            accent={accent}
            coverImageUrl={coverImageUrl}
            universe={universe}
            className="w-full"
          />
        </motion.div>

        {!tearing && (
          <button
            type="button"
            aria-label={`Rip ${packName}`}
            onClick={onRip}
            className="absolute inset-0 z-10 cursor-pointer rounded-[10px] bg-transparent"
          />
        )}
      </motion.div>

      {tearing && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-x-0 top-[12%] z-30 flex justify-center"
        >
          <div className="relative w-[min(58vw,220px)] sm:w-[240px]">
            <motion.div
              animate={
                reduced
                  ? undefined
                  : {
                      x: [0, -6, 7, -7, 5, -3, 0],
                      rotate: [0, -1.8, 2.2, -2, 1.2, 0],
                    }
              }
              transition={{ duration: 0.5, repeat: 2 }}
            >
              <FoilPack
                name={packName}
                accent={accent}
                coverImageUrl={coverImageUrl}
                universe={universe}
                className="w-full"
              />
            </motion.div>
            {/* Neutral tear — no rarity tint until the actual pull is shown */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{
                duration: reduced ? 0.15 : 1,
                ease: "easeIn",
              }}
              className="absolute left-[8%] right-[8%] top-[14%] h-[2px] origin-left rounded-full bg-white/90"
              style={{
                boxShadow: "0 0 18px 4px rgba(255,255,255,0.45)",
              }}
            />
            {!reduced && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.5, 0.15] }}
                transition={{ duration: 1.1 }}
                className="pointer-events-none absolute inset-0 rounded-[10px]"
                style={{
                  background:
                    "linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.35) 48%, transparent 72%)",
                  backgroundSize: "200% 100%",
                }}
                aria-hidden
              />
            )}
          </div>
        </motion.div>
      )}

      <div className="relative z-20 mt-8 flex flex-col items-center gap-2">
        {!tearing ? (
          <button
            type="button"
            onClick={onRip}
            className="rounded-full bg-white px-8 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.03]"
          >
            Rip pack
          </button>
        ) : (
          <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-white/70">
            Opening…
          </p>
        )}
      </div>
    </div>
  );
}
