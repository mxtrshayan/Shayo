import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { authorizedAdmin, readBody, validOrigin } from "../security";

const saleSchema = z.object({
  id: z.string().min(1).optional(),
  title: z.string().trim().min(2, "Enter a sale title.").max(80),
  description: z.string().trim().max(240).default(""),
  discountPercent: z
    .number()
    .int("Discount must be a whole number.")
    .min(1, "Discount must be at least 1%.")
    .max(90, "Discount can be at most 90%."),
  bannerImage: z
    .string()
    .max(2048)
    .refine((v) => !v || /^\/uploads\/products\/[a-f0-9-]+\.webp$/i.test(v), "Upload the banner image again.")
    .default(""),
  active: z.boolean().default(true),
  startsAt: z.string().min(1, "Choose a start date."),
  endsAt: z.string().nullable().optional(),
  productIds: z.array(z.string().min(1)).max(500).default([]),
});
const deny = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function GET() {
  if (!(await authorizedAdmin())) return deny("Sign in to continue.", 401);
  const sales = await prisma.sale.findMany({
    orderBy: { createdAt: "desc" },
    include: { products: { select: { id: true } } },
  });
  return NextResponse.json({
    sales: sales.map(({ products, ...sale }) => ({
      ...sale,
      productIds: products.map((p) => p.id),
    })),
  });
}
export async function POST(request: Request) {
  const adminId = await authorizedAdmin();
  if (!adminId) return deny("Sign in to continue.", 401);
  if (!validOrigin(request)) return deny("Invalid request origin.", 403);
  const parsed = saleSchema.safeParse(await readBody(request));
  if (!parsed.success)
    return deny(parsed.error.issues[0]?.message ?? "Check sale details.", 400);
  const input = parsed.data;
  const startsAt = new Date(input.startsAt);
  const endsAt = input.endsAt ? new Date(input.endsAt) : null;
  if (Number.isNaN(startsAt.getTime()) || (endsAt && Number.isNaN(endsAt.getTime())))
    return deny("Enter valid dates.", 400);
  if (endsAt && endsAt <= startsAt) return deny("End date must be after the start date.", 400);
  try {
    const sale = await prisma.$transaction(async (tx) => {
      const base = slugify(input.title) || "sale";
      let slug = base;
      for (let i = 2; ; i++) {
        const clash = await tx.sale.findUnique({ where: { slug } });
        if (!clash || clash.id === input.id) break;
        slug = `${base}-${i}`;
      }
      const data = {
        title: input.title,
        slug,
        description: input.description || null,
        discountPercent: input.discountPercent,
        bannerImage: input.bannerImage || null,
        active: input.active,
        startsAt,
        endsAt,
      };
      const saved = input.id
        ? await tx.sale.update({ where: { id: input.id }, data })
        : await tx.sale.create({ data });
      // Replace this sale's product list; a product belongs to one sale at a time.
      await tx.product.updateMany({
        where: { saleId: saved.id, id: { notIn: input.productIds } },
        data: { saleId: null },
      });
      await tx.product.updateMany({
        where: { id: { in: input.productIds } },
        data: { saleId: saved.id },
      });
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: input.id ? "UPDATE" : "CREATE",
          entity: "Sale",
          entityId: saved.id,
          metadata: JSON.stringify({ discountPercent: input.discountPercent }),
        },
      });
      return saved;
    });
    return NextResponse.json({ sale }, { status: input.id ? 200 : 201 });
  } catch {
    return deny("Unable to save the sale. Try again.", 400);
  }
}
export async function DELETE(request: Request) {
  const adminId = await authorizedAdmin();
  if (!adminId) return deny("Sign in to continue.", 401);
  if (!validOrigin(request)) return deny("Invalid request origin.", 403);
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return deny("Sale ID is required.", 400);
  const sale = await prisma.sale.findUnique({ where: { id } });
  if (!sale) return deny("Sale not found.", 404);
  await prisma.$transaction([
    prisma.sale.delete({ where: { id } }),
    prisma.adminAuditLog.create({
      data: { adminId, action: "DELETE", entity: "Sale", entityId: id },
    }),
  ]);
  return NextResponse.json({ ok: true });
}
