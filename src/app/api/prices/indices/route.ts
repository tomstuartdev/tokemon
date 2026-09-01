import { NextResponse } from "next/server";
import { getPriceIndices } from "@/lib/prices/service";
import { isPricesEnabled } from "@/lib/prices/flag";

export async function GET() {
  if (!isPricesEnabled()) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const body = await getPriceIndices();
  return NextResponse.json(body);
}
