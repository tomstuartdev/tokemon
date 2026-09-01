/**
 * Catcha Prices is feature-flagged from the first commit.
 * Default on in development so the section can be verified locally;
 * default off in production until a live adapter is wired.
 */
export function isPricesEnabled(): boolean {
  const flag = process.env.NEXT_PUBLIC_PRICES_ENABLED;
  if (flag === "true") return true;
  if (flag === "false") return false;
  return process.env.NODE_ENV !== "production";
}
