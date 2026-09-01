import type { ShippingAddress, UserProfile } from "@/types";
import { loadDb, saveDb, uid } from "@/lib/mock/db";
import { ApiError, delay } from "./util";

const USERNAME_RE = /^[a-zA-Z0-9._-]{3,24}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const POSTCODE_RE = /^[A-Za-z]{1,2}\d[A-Za-z\d]? ?\d[A-Za-z]{2}$/;
const AVATAR_MAX_CHARS = 400_000;

function normalizeAddress(addr: ShippingAddress): ShippingAddress {
  return {
    name: addr.name.trim(),
    line1: addr.line1.trim(),
    city: addr.city.trim(),
    postcode: addr.postcode.trim().toUpperCase(),
  };
}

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
    throw new ApiError("You must be 18 or over to use Catcha", "invalid");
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
  avatarUrl?: string | null;
  shippingAddress?: ShippingAddress | null;
}): Promise<UserProfile> {
  await delay();
  const db = loadDb();
  if (!db.user) throw new ApiError("Not signed in", "unauthorized");

  const user: UserProfile = { ...db.user };

  if (patch.username !== undefined) {
    const username = patch.username.trim();
    if (!USERNAME_RE.test(username)) {
      throw new ApiError(
        "Username must be 3–24 letters, numbers, dots, underscores or hyphens",
        "invalid",
      );
    }
    user.username = username;
  }

  if (patch.email !== undefined) {
    const email = patch.email.trim();
    if (!EMAIL_RE.test(email)) {
      throw new ApiError("Enter a valid email", "invalid");
    }
    user.email = email;
  }

  if (patch.avatarUrl === null || patch.avatarUrl === "") {
    delete user.avatarUrl;
  } else if (patch.avatarUrl !== undefined) {
    if (!patch.avatarUrl.startsWith("data:image/")) {
      throw new ApiError("Choose a valid image file", "invalid");
    }
    if (patch.avatarUrl.length > AVATAR_MAX_CHARS) {
      throw new ApiError("Image is too large", "invalid");
    }
    user.avatarUrl = patch.avatarUrl;
  }

  if (patch.shippingAddress === null) {
    delete user.shippingAddress;
  } else if (patch.shippingAddress !== undefined) {
    const address = normalizeAddress(patch.shippingAddress);
    if (!address.name || !address.line1 || !address.city) {
      throw new ApiError("Fill in every address field", "invalid");
    }
    if (!POSTCODE_RE.test(address.postcode)) {
      throw new ApiError("Enter a valid UK postcode", "invalid");
    }
    user.shippingAddress = address;
  }

  saveDb((d) => {
    d.user = user;
  });
  return user;
}
