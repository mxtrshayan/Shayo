import { connection } from "next/server";
import {
  getLiveSale,
  getPublicCategories,
  getPublicSettings,
} from "@/lib/storefront";

export async function GET() {
  await connection();
  const [settings, categories, sale] = await Promise.all([
    getPublicSettings(),
    getPublicCategories(),
    getLiveSale(),
  ]);
  return Response.json(
    { settings, categories, sale },
    { headers: { "Cache-Control": "no-store" } },
  );
}
