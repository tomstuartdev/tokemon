import type { Pack } from "@/types";
import { findPack, PACKS } from "@/lib/mock/seed";
import { ApiError, delay } from "./util";

export async function getPacks(): Promise<Pack[]> {
  await delay();
  return PACKS;
}

export async function getPack(slug: string): Promise<Pack> {
  await delay();
  const pack = findPack(slug);
  if (!pack) throw new ApiError(`Pack "${slug}" not found`, "not_found");
  return pack;
}
