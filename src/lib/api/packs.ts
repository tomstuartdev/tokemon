import type { Pack } from "@/types";
import { PACKS } from "@/lib/mock/seed";
import { ApiError, delay } from "./util";

export async function getPacks(): Promise<Pack[]> {
  await delay();
  return PACKS;
}

export async function getPack(slug: string): Promise<Pack> {
  await delay();
  const pack = PACKS.find((p) => p.slug === slug);
  if (!pack) throw new ApiError(`Pack "${slug}" not found`, "not_found");
  return pack;
}
