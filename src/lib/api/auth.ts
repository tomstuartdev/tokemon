import type { UserProfile } from "@/types";
import { loadDb, saveDb, uid } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

export async function signUp(input: {
  username: string;
  email: string;
  password: string;
  dob: string;
}): Promise<UserProfile> {
  await delay();
  const age =
    (Date.now() - new Date(input.dob).getTime()) / (365.25 * 86_400_000);
  if (!input.dob || Number.isNaN(age)) {
    throw new ApiError("Please enter your date of birth", "invalid");
  }
  if (age < 18) {
    throw new ApiError("You must be 18 or over to use Tokemon", "invalid");
  }
  const user: UserProfile = {
    id: uid("user"),
    username: input.username,
    email: input.email,
    balanceGBP: 0,
    createdAt: new Date().toISOString(),
  };
  saveDb((db) => {
    db.user = user;
  });
  return user;
}

export async function logIn(input: {
  email: string;
  password: string;
}): Promise<UserProfile> {
  await delay();
  const db = loadDb();
  if (db.user && db.user.email === input.email) return db.user;
  // Mock: any credentials create/return a session user
  const user: UserProfile = db.user ?? {
    id: uid("user"),
    username: input.email.split("@")[0] || "trainer",
    email: input.email,
    balanceGBP: 0,
    createdAt: new Date().toISOString(),
  };
  saveDb((d) => {
    d.user = user;
  });
  return user;
}

export async function getProfile(): Promise<UserProfile | null> {
  await delay();
  return loadDb().user;
}

export async function updateProfile(patch: {
  username?: string;
  email?: string;
}): Promise<UserProfile> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");
  const user = { ...db.user, ...patch };
  saveDb((d) => {
    d.user = user;
  });
  return user;
}
