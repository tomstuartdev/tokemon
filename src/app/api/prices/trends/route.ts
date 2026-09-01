import { NextResponse } from "next/server";
import { getMarketTrends } from "@/lib/prices/service";
import { isPricesEnabled } from "@/lib/prices/flag";
import type { GameId } from "@/lib/prices/types";

export async function GET(request: Request) {
  if (!isPricesEnabled()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const url = new URL(request.url);
  const raw = url.searchParams.get("game");
  const game: GameId | "all" =
    raw === "pokemon" || raw === "one-piece" ? raw : "all";
  const min = Number(url.searchParams.get("minSaleCount") ?? "");
  const body = await getMarketTrends({
    game,
    minSaleCount: Number.isFinite(min) && min > 0 ? min : undefined,
  });
  return NextResponse.json(body);
}
