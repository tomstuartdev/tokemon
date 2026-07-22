"use client";

import { create } from "zustand";

export interface ToastItem {
  id: number;
  message: string;
  tone: "success" | "error" | "info";
  action?: { label: string; href: string };
}

interface ToastState {
  toasts: ToastItem[];
  push: (
    message: string,
    opts?: { tone?: ToastItem["tone"]; action?: ToastItem["action"] },
  ) => void;
  dismiss: (id: number) => void;
}

let nextId = 1;

export const useToasts = create<ToastState>()((set) => ({
  toasts: [],
  push: (message, opts) => {
    const id = nextId++;
    set((s) => ({
      toasts: [...s.toasts, { id, message, tone: opts?.tone ?? "success", action: opts?.action }],
    }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 5000);
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

export function toast(
  message: string,
  opts?: { tone?: ToastItem["tone"]; action?: ToastItem["action"] },
) {
  useToasts.getState().push(message, opts);
}
