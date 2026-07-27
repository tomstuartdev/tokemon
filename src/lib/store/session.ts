"use client";

import { useEffect } from "react";
import { create } from "zustand";
import type { UserProfile } from "@/types";

const KEY = "tokemon-session";

interface SessionState {
  user: UserProfile | null;
  hydrated: boolean;
  hydrate: () => void;
  setUser: (user: UserProfile | null) => void;
  patchUser: (patch: Partial<UserProfile>) => void;
  signOut: () => void;
}

function persistUser(user: UserProfile | null) {
  try {
    if (user) sessionStorage.setItem(KEY, JSON.stringify(user));
    else sessionStorage.removeItem(KEY);
  } catch {
    /* storage unavailable */
  }
}

export const useSession = create<SessionState>()((set, get) => ({
  user: null,
  hydrated: false,
  hydrate: () => {
    if (get().hydrated) return;
    let user: UserProfile | null = null;
    try {
      const raw = sessionStorage.getItem(KEY);
      user = raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      user = null;
    }
    set({ user, hydrated: true });
  },
  setUser: (user) => {
    persistUser(user);
    set({ user });
  },
  patchUser: (patch) => {
    const current = get().user;
    if (!current) return;
    const user = { ...current, ...patch };
    persistUser(user);
    set({ user });
  },
  signOut: () => {
    persistUser(null);
    set({ user: null });
  },
}));

/** Hydrates the session from sessionStorage on mount (client only). */
export function useHydratedSession() {
  const session = useSession();
  useEffect(() => {
    if (!session.hydrated) session.hydrate();
  }, [session]);
  return session;
}
