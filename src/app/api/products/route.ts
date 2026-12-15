import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { effectivePricePaisa, saleIsLive } from "@/lib/sale";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams
    .get("q")
    ?.trim()
    .toLowerCase();
  const products = await prisma.product.findMany({
    where: {
      published: true,
      ...(query
        ? {
            OR: [
              { name: { contains: query } },
              { sku: { contains: query } },
              { category: { name: { contains: query } } },
            ],
          }
        : {}),
    },
    include: {
      category: true,
      images: { orderBy: [{ isPrimary: "desc" }, { sortOrder: "asc" }] },
      specifications: true,
      sale: true,
    },
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({
    products: products.map((product) => {
      const live = saleIsLive(product.sale) ? product.sale : null;
      const price = effectivePricePaisa(product.pricePaisa, live);
      const compareAt = live
        ? product.pricePaisa
        : (product.originalPrice ?? undefined);
      return {
        id: product.id,
        slug: product.slug,
        name: product.name,
        shortDescription: product.shortDescription,
        description: product.description,
        warranty: product.warranty,
        category: product.category.name,
        price: price / 100,
        oldPrice: compareAt && compareAt > price ? compareAt / 100 : undefined,
        salePercent: live?.discountPercent,
        stock: product.stockQuantity,
        image: product.images[0]?.path ?? null,
        images: product.images.map(({ path, alt }) => ({ path, alt })),
        specifications: product.specifications.map(({ label, value }) => ({
          label,
          value,
        })),
        featured: product.featured,
        badge: product.featured ? "Featured" : undefined,
      };
    }),
  });
}
