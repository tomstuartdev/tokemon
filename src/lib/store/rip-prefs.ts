import { useEffect } from "react";
import { create } from "zustand";

const KEY = "catcha-rip-prefs";

type RipPrefs = {
  /** Shorten tear / payoff beats for repeat users. */
  fastMode: boolean;
  /** Completed reveals — used to surface skip/fast on first repeat. */
  completedRips: number;
  /** User dismissed the first-repeat tip. */
  tipDismissed: boolean;
  hydrated: boolean;
  hydrate: () => void;
  setFastMode: (on: boolean) => void;
  dismissTip: () => void;
  recordRipComplete: () => void;
};

function read(): Pick<RipPrefs, "fastMode" | "completedRips" | "tipDismissed"> {
  if (typeof window === "undefined") {
    return { fastMode: false, completedRips: 0, tipDismissed: false };
  }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { fastMode: false, completedRips: 0, tipDismissed: false };
    const parsed = JSON.parse(raw) as Partial<RipPrefs>;
    return {
      fastMode: Boolean(parsed.fastMode),
      completedRips: Number(parsed.completedRips) || 0,
      tipDismissed: Boolean(parsed.tipDismissed),
    };
  } catch {
    return { fastMode: false, completedRips: 0, tipDismissed: false };
  }
}

function write(state: Pick<RipPrefs, "fastMode" | "completedRips" | "tipDismissed">) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* quota / private mode */
  }
}

export const useRipPrefs = create<RipPrefs>((set, get) => ({
  fastMode: false,
  completedRips: 0,
  tipDismissed: false,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    set({ ...read(), hydrated: true });
  },
  setFastMode: (on) => {
    const next = {
      fastMode: on,
      completedRips: get().completedRips,
      tipDismissed: get().tipDismissed,
    };
    write(next);
    set(next);
  },
  dismissTip: () => {
    const next = {
      fastMode: get().fastMode,
      completedRips: get().completedRips,
      tipDismissed: true,
    };
    write(next);
    set(next);
  },
  recordRipComplete: () => {
    const next = {
      fastMode: get().fastMode,
      completedRips: get().completedRips + 1,
      tipDismissed: get().tipDismissed,
    };
    write(next);
    set(next);
  },
}));

export function useHydratedRipPrefs() {
  const prefs = useRipPrefs();
  useEffect(() => {
    prefs.hydrate();
  }, [prefs]);
  return prefs;
}
