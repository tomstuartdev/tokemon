"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useToasts } from "@/lib/store/toast";
import { XIcon } from "./icons";

const toneStyles = {
  success: "border-rarity-uncommon",
  error: "border-poke-red",
  info: "border-primary",
} as const;

export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 md:bottom-6">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-xl border-l-4 ${toneStyles[t.tone]} border border-line bg-surface-raised px-4 py-3 text-sm shadow-xl shadow-black/30`}
          >
            <p className="flex-1">{t.message}</p>
            {t.action && (
              <Link
                href={t.action.href}
                onClick={() => dismiss(t.id)}
                className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground"
              >
                {t.action.label}
              </Link>
            )}
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="shrink-0 text-muted hover:text-foreground"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
