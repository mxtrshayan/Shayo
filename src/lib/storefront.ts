import "server-only";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { effectivePricePaisa, saleIsLive } from "@/lib/sale";
import {
  defaultCategories,
  defaultSettings,
  type Product,
  type SaleInfo,
  type StoreSettings,
} from "@/lib/shop";

export type StorefrontData = {
  settings: StoreSettings;
  categories: string[];
  sale: SaleInfo | null;
  products: Product[];
};

/**
 * Public store settings, read once per request (React cache dedupes the
 * layout, metadata and API callers). Only customer-facing fields are returned.
 */
export const getPublicSettings = cache(async (): Promise<StoreSettings> => {
  const row = await prisma.storeSettings.findUnique({ where: { id: "default" } });
  if (!row) return defaultSettings;
  const {
    id: _id,
    updatedAt: _updatedAt,
    lowStockThreshold: _lowStock,
    ...publicSettings
  } = row;
  void _id;
  void _updatedAt;
  void _lowStock;
  return { ...defaultSettings, ...publicSettings };
});

export async function getPublicCategories() {
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { name: true },
  });
  return categories.length ? categories.map((c) => c.name) : defaultCategories;
}

export async function getLiveSale(): Promise<SaleInfo | null> {
  const sales = await prisma.sale.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
  });
  const sale = sales.find((s) => saleIsLive(s));
  return sale
    ? {
        slug: sale.slug,
        title: sale.title,
        description: sale.description,
        discountPercent: sale.discountPercent,
        bannerImage: sale.bannerImage,
        endsAt: sale.endsAt?.toISOString() ?? null,
      }
    : null;
}

export async function getPublicProducts(search?: string): Promise<Product[]> {
  const query = search?.trim().toLowerCase().slice(0, 100);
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
  return products.map((product) => {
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
      warranty: product.warranty ?? undefined,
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
  });
}

export async function getStorefrontData(): Promise<StorefrontData> {
  const [settings, categories, sale, products] = await Promise.all([
    getPublicSettings(),
    getPublicCategories(),
    getLiveSale(),
    getPublicProducts(),
  ]);
  return { settings, categories, sale, products };
}
