import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { authorizedAdmin, readBody, validOrigin } from "../security";
const phone = z
  .string()
  .trim()
  .regex(/^\+?\d[\d -]{8,18}\d$/, "Enter a valid contact number.");
const url = z
  .string()
  .trim()
  .max(500)
  .refine((v) => !v || /^https:\/\//.test(v), "Use an HTTPS link.")
  .default("");
const schema = z
  .object({
    storeName: z.string().trim().min(2).max(80),
    tagline: z.string().trim().min(2).max(160),
    whatsappNumber: phone,
    easypaisaTitle: z.string().trim().min(2).max(80),
    easypaisaNumber: phone,
    jazzcashTitle: z.string().trim().max(80).default(""),
    jazzcashNumber: z.string().trim().max(20).default(""),
    deliveryFeePaisa: z.number().int().min(0).max(100000000),
    freeDeliveryPaisa: z.number().int().min(0).max(1000000000),
    lowStockThreshold: z.number().int().min(0).max(1000000),
    facebookUrl: url,
    instagramUrl: url,
    linkedinUrl: url,
    tiktokUrl: url,
    youtubeUrl: url,
    showAnnouncement: z.boolean(),
    announcementText: z.string().trim().max(160).default(""),
    heroSubtitle: z.string().trim().min(2).max(240),
    // Only images produced by our own upload endpoint may be used.
    heroImage: z
      .string()
      .trim()
      .max(200)
      .refine(
        (v) =>
          !v ||
          /^\/uploads\/products\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.webp$/.test(v),
        "Upload the hero image again.",
      )
      .default(""),
    contactEmail: z
      .string()
      .trim()
      .max(120)
      .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email.")
      .default(""),
    businessHours: z.string().trim().max(160).default(""),
    storeAddress: z.string().trim().max(240).default(""),
    deliveryCity: z.string().trim().min(2).max(60),
    deliveryNote: z.string().trim().min(2).max(240),
    codEnabled: z.boolean(),
  })
  .refine((v) => Boolean(v.jazzcashTitle) === Boolean(v.jazzcashNumber), {
    message: "Add both JazzCash account title and number, or leave both empty.",
  });
export async function GET() {
  if (!(await authorizedAdmin()))
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  return NextResponse.json({
    settings: await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: {},
    }),
  });
}
export async function PATCH(request: Request) {
  const adminId = await authorizedAdmin();
  if (!adminId)
    return NextResponse.json(
      { error: "Sign in to continue." },
      { status: 401 },
    );
  if (!validOrigin(request))
    return NextResponse.json(
      { error: "Invalid request origin." },
      { status: 403 },
    );
  const parsed = schema.safeParse(await readBody(request));
  if (!parsed.success)
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Check store settings." },
      { status: 400 },
    );
  try {
    const settings = await prisma.$transaction(async (tx) => {
      const data = {
        ...parsed.data,
        jazzcashTitle: parsed.data.jazzcashTitle || null,
        jazzcashNumber: parsed.data.jazzcashNumber || null,
        facebookUrl: parsed.data.facebookUrl || null,
        instagramUrl: parsed.data.instagramUrl || null,
        linkedinUrl: parsed.data.linkedinUrl || null,
        tiktokUrl: parsed.data.tiktokUrl || null,
        youtubeUrl: parsed.data.youtubeUrl || null,
        contactEmail: parsed.data.contactEmail || null,
        businessHours: parsed.data.businessHours || null,
        storeAddress: parsed.data.storeAddress || null,
        heroImage: parsed.data.heroImage || null,
      };
      const saved = await tx.storeSettings.upsert({
        where: { id: "default" },
        update: data,
        create: { id: "default", ...data },
      });
      await tx.adminAuditLog.create({
        data: {
          adminId,
          action: "UPDATE",
          entity: "StoreSettings",
          entityId: "default",
        },
      });
      return saved;
    });
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Unable to save settings. Try again." },
      { status: 500 },
    );
  }
}
