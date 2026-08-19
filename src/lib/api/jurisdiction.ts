import { delay } from "./util";
import {
  resolveJurisdictionConfig,
  readBuybackOverride,
  type JurisdictionConfig,
} from "@/lib/jurisdiction/territories";

export type { JurisdictionConfig };

/**
 * Server-resolved jurisdiction features (mock).
 * In production this comes from geo / account region against the Territories Whitelist.
 */
export async function getJurisdictionConfig(): Promise<JurisdictionConfig> {
  await delay();
  return resolveJurisdictionConfig(readBuybackOverride());
}
