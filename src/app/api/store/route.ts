import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { defaultCategories, defaultSettings } from "@/lib/shop";
import { saleIsLive } from "@/lib/sale";

export async function GET() {
  await connection();
  const [settings, categories, sales] = await Promise.all([
    prisma.storeSettings.findUnique({ where: { id: "default" } }),
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { name: true },
    }),
    prisma.sale.findMany({
      where: { active: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  const sale = sales.find((s) => saleIsLive(s));
  const { id: _id, updatedAt: _updatedAt, ...publicSettings } =
    settings ?? ({ ...defaultSettings } as Record<string, unknown>);
  void _id;
  void _updatedAt;
  // Never expose internal-only fields; everything left here is shown in the store.
  return Response.json({
    settings: publicSettings,
    categories: categories.length
      ? categories.map((c) => c.name)
      : defaultCategories,
    sale: sale
      ? {
          slug: sale.slug,
          title: sale.title,
          description: sale.description,
          discountPercent: sale.discountPercent,
          bannerImage: sale.bannerImage,
          endsAt: sale.endsAt?.toISOString() ?? null,
        }
      : null,
  });
}
