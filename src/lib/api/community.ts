import type { HomeStats, LeaderboardEntry, Submission, CatchaEvent } from "@/types";
import { buildEvents, buildLeaderboard } from "@/lib/mock/seed";
import { loadDb, saveDb } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

export async function getLeaderboard(
  period: "week" | "month" | "all",
): Promise<LeaderboardEntry[]> {
  await delay();
  const entries = buildLeaderboard();
  if (period === "week") {
    return [...entries]
      .sort((a, b) => b.totalPulls - a.totalPulls)
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }
  if (period === "month") {
    return [...entries]
      .sort(
        (a, b) =>
          b.totalPulls * 14 +
          b.portfolioValueGBP -
          (a.totalPulls * 14 + a.portfolioValueGBP),
      )
      .map((e, i) => ({ ...e, rank: i + 1 }));
  }
  return entries;
}

export async function getEvents(): Promise<CatchaEvent[]> {
  await delay();
  return buildEvents();
}

export async function getEvent(slug: string): Promise<CatchaEvent> {
  await delay();
  const event = buildEvents().find((e) => e.slug === slug);
  if (!event) throw new ApiError("Event not found", "not_found");
  return event;
}

export async function getHomeStats(): Promise<HomeStats> {
  await delay();
  return {
    cardsVaulted: 18_423,
    valuePulledTodayGBP: 42_180,
    liveRippers: 137 + Math.floor(Math.random() * 40),
  };
}

export async function createSubmission(
  cards: Submission["cards"],
): Promise<Submission> {
  await delay();
  const ref = `SUB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const submission: Submission = {
    ref,
    cards,
    submittedAt: new Date().toISOString(),
    stage: 0,
  };
  saveDb((d) => {
    d.submissions.unshift(submission);
  });
  return submission;
}

export async function getSubmission(ref: string): Promise<Submission> {
  await delay();
  const sub = loadDb().submissions.find(
    (s) => s.ref.toLowerCase() === ref.trim().toLowerCase(),
  );
  if (!sub) throw new ApiError("Reference not found", "not_found");
  // Age the submission through stages: one stage per 30s since submit (demo-friendly)
  const ageSec = (Date.now() - new Date(sub.submittedAt).getTime()) / 1000;
  return { ...sub, stage: Math.min(3, Math.floor(ageSec / 30)) };
}
