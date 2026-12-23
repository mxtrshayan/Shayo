import { NextResponse } from "next/server";
import { getPublicProducts } from "@/lib/storefront";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? undefined;
  return NextResponse.json(
    { products: await getPublicProducts(query) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
