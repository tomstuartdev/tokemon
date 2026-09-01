import type { UserProfile } from "@/types";
import { loadDb, saveDb, uid } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

/** Display-only mock fee, stored in the same catalogue units as `balanceGBP`. */
export const WITHDRAW_FEE_GBP = 0.25;

/** Deterministic mock deposit address — not a chain principal. */
export function mockDepositAddress(user: {
  id: string;
  username: string;
}): string {
  const id = user.id.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().padEnd(10, "X");
  const name = user.username
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, 8)
    .toLowerCase()
    .padEnd(4, "x");
  return `caha-${name}-${id.slice(-10, -5)}-${id.slice(-5)}-vault`;
}

export async function getWalletSummary(): Promise<{
  ownedCount: number;
  points: number;
}> {
  const db = loadDb();
  const ownedCount = db.collection.length;
  const pullVolumeGBP = db.userPulls.reduce(
    (sum, p) => sum + p.card.estimatedValueGBP,
    0,
  );
  // Display-only analogue of leaderboard points — not a persisted XP field.
  const points = Math.round(
    ownedCount * 1200 + db.userPulls.length * 400 + pullVolumeGBP * 12,
  );
  return { ownedCount, points };
}

export async function depositFunds(amountGBP: number): Promise<UserProfile> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  if (!Number.isFinite(amountGBP) || amountGBP <= 0) {
    throw new ApiError("Enter a valid amount", "invalid");
  }
  const credited = +amountGBP.toFixed(2);
  if (credited > 10_000) {
    throw new ApiError("Amount is too large for demo credit", "invalid");
  }
  saveDb((d) => {
    if (!d.user) return;
    d.user.balanceGBP = +(d.user.balanceGBP + credited).toFixed(2);
    d.txns.unshift({
      id: uid("txn"),
      label: "Demo deposit",
      amountGBP: credited,
      createdAt: new Date().toISOString(),
    });
  });
  return loadDb().user!;
}

export async function withdrawFunds(input: {
  amountGBP: number;
  destination: string;
}): Promise<UserProfile> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  const dest = input.destination.trim();
  if (dest.length < 3) {
    throw new ApiError("Enter a destination address", "invalid");
  }
  if (!Number.isFinite(input.amountGBP) || input.amountGBP <= 0) {
    throw new ApiError("Enter a valid amount", "invalid");
  }
  const amount = +input.amountGBP.toFixed(2);
  if (amount > db.user.balanceGBP) {
    throw new ApiError("Amount exceeds your balance", "invalid");
  }
  saveDb((d) => {
    if (!d.user) return;
    d.user.balanceGBP = +(d.user.balanceGBP - amount).toFixed(2);
    const clipped = dest.length > 18 ? `${dest.slice(0, 18)}…` : dest;
    d.txns.unshift({
      id: uid("txn"),
      label: `Withdrawal to ${clipped}`,
      amountGBP: -amount,
      createdAt: new Date().toISOString(),
    });
  });
  return loadDb().user!;
}
