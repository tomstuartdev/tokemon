/**
 * Catcha Prices dummy universe lives in src/lib/prices/dummy/generate.ts
 * (seed 20260901). It is built on first request — not written to the vault DB.
 *
 * Usage: node --experimental-strip-types scripts/seed-prices.ts
 * Optional: PRICES_ORIGIN=http://localhost:3001 to print live coverage.
 */
const pricesOrigin = process.env.PRICES_ORIGIN ?? "http://localhost:3001";

async function main() {
  try {
    const res = await fetch(`${pricesOrigin}/api/prices/trends`);
    if (!res.ok) {
      console.log(
        `Could not reach ${pricesOrigin}/api/prices/trends (${res.status}). Start the app; DummyAdapter generates on first /prices load.`,
      );
      return;
    }
    const body = await res.json();
    const data = body.data ?? body;
    console.log("Catcha Prices dummy (synthetic, in-memory)");
    console.log(
      JSON.stringify(
        {
          data_as_of: body.data_as_of,
          indices: data.indices?.length ?? 0,
          indexNames: data.indices?.map((i: { name: string }) => i.name),
          rising: data.rising?.length ?? 0,
          falling: data.falling?.length ?? 0,
          minSaleCount: data.minSaleCount,
          games: data.games,
        },
        null,
        2,
      ),
    );
    console.log(
      "Teardown: nothing persisted. Restarting the process drops this universe.",
    );
  } catch {
    console.log(
      `App not reachable at ${pricesOrigin}. Dummy data is generated in-process on GET /prices — it never touches vault/order/Toko tables.`,
    );
  }
}

main();
