import type { Pack } from "@/types";
import { delay } from "./util";
import {
  getActiveOddsRecord,
  listOddsCardRows,
  type OddsCardRow,
  type OddsRecord,
} from "@/lib/odds/record";
import { getPack } from "./packs";

export type { OddsCardRow, OddsRecord };

/** Pack odds disclosure payload — same record the rip engine rolls from. */
export interface PackOddsDisclosure {
  record: OddsRecord;
  rows: OddsCardRow[];
}

export async function getPackOddsDisclosure(
  slug: string,
): Promise<PackOddsDisclosure> {
  await delay();
  const pack = await getPack(slug);
  return disclosureForPack(pack);
}

export function disclosureForPack(pack: Pack): PackOddsDisclosure {
  return {
    record: getActiveOddsRecord(pack),
    rows: listOddsCardRows(pack),
  };
}
