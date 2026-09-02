/**
 * Catcha Prices is on by default so production (including Vercel) serves
 * /prices without a dashboard env var. Set NEXT_PUBLIC_PRICES_ENABLED=false
 * to hide the page and /api/prices/* (404).
 */
export function isPricesEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PRICES_ENABLED !== "false";
}
