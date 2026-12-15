import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { defaultCategories } from "@/lib/shop";
import { slugify } from "@/lib/slug";
import { authorizedAdmin, readBody, validOrigin } from "../security";

async function ensureDefaults() {
  for (const [index, name] of defaultCategories.entries())
    await prisma.category.upsert({
      where: { slug: slugify(name) },
      update: {},
      create: { name, slug: slugify(name), sortOrder: index },
    });
}
export async function GET() {
  if (!(await authorizedAdmin()))
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  await ensureDefaults();
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, slug: true },
  });
  return NextResponse.json({ categories });
}
export async function POST(request: Request) {
  const adminId = await authorizedAdmin();
  if (!adminId)
    return NextResponse.json({ error: "Sign in to continue." }, { status: 401 });
  if (!validOrigin(request))
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  const parsed = z
    .object({ name: z.string().trim().min(2).max(60) })
    .safeParse(await readBody(request));
  if (!parsed.success || !slugify(parsed.data.name))
    return NextResponse.json(
      { error: "Enter a category name (2–60 characters)." },
      { status: 400 },
    );
  const slug = slugify(parsed.data.name);
  if (await prisma.category.findUnique({ where: { slug } }))
    return NextResponse.json(
      { error: "This category already exists." },
      { status: 400 },
    );
  const category = await prisma.category.create({
    data: { name: parsed.data.name, slug, sortOrder: 100 },
    select: { id: true, name: true, slug: true },
  });
  await prisma.adminAuditLog.create({
    data: { adminId, action: "CREATE", entity: "Category", entityId: category.id },
  });
  return NextResponse.json({ category }, { status: 201 });
}
