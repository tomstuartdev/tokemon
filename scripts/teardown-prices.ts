/**
 * Prices dummy data never lands in vault / order / Toko tables.
 * There is nothing to delete from localStorage `catcha-db-v1`.
 *
 * Usage: node --experimental-strip-types scripts/teardown-prices.ts
 */
console.log(
  "Catcha Prices teardown: no-op. Dummy rows are process-local and tagged synthetic.",
);
