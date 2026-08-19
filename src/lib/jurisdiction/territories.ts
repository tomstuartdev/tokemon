/**
 * Territories Whitelist — jurisdiction features resolved server-side.
 * Buyback engages the prize element of the three-element test; availability
 * is gated here, not by product preference.
 */

export interface JurisdictionConfig {
  /** ISO-ish region code used for audit (e.g. GB, US-CA). */
  regionCode: string;
  /** Instant buyback / sell-back facility. */
  buybackEnabled: boolean;
  /** Pack rip mechanic (always on in cleared markets for now). */
  packRipEnabled: boolean;
}

/** Default cleared market for the mock — buyback on. */
export const DEFAULT_JURISDICTION: JurisdictionConfig = {
  regionCode: "GB",
  buybackEnabled: true,
  packRipEnabled: true,
};

/**
 * Buyback-off fixture for compliance QA and snapshot tests.
 * Not a product preference — a whitelist outcome.
 */
export const BUYBACK_OFF_JURISDICTION: JurisdictionConfig = {
  regionCode: "XX-NO-BUYBACK",
  buybackEnabled: false,
  packRipEnabled: true,
};

const OVERRIDE_KEY = "catcha-jurisdiction-buyback";

/** QA override: localStorage `catcha-jurisdiction-buyback` = "0" | "1". */
export function readBuybackOverride(): boolean | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(OVERRIDE_KEY);
    if (raw === "0") return false;
    if (raw === "1") return true;
    return null;
  } catch {
    return null;
  }
}

export function resolveJurisdictionConfig(
  overrideBuyback?: boolean | null,
): JurisdictionConfig {
  if (overrideBuyback === false) return { ...BUYBACK_OFF_JURISDICTION };
  if (overrideBuyback === true) return { ...DEFAULT_JURISDICTION };
  return { ...DEFAULT_JURISDICTION };
}
