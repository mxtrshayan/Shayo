import type { Metadata } from "next";
import localFont from "next/font/local";
import { connection } from "next/server";
import { Suspense } from "react";
import "./globals.css";
import { ShopProvider } from "@/components/shop-provider";
import { getPublicSettings, getStorefrontData } from "@/lib/storefront";

const geistSans = localFont({
  src: "./fonts/geist-latin.woff2",
  display: "swap",
  variable: "--font-geist-sans",
});

const geistMono = localFont({
  src: "./fonts/geist-mono-latin.woff2",
  display: "swap",
  variable: "--font-geist-mono",
});

// Title and description follow the admin's store settings on the very first
// response, so the browser tab never shows stale default branding.
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  try {
    const settings = await getPublicSettings();
    return {
      title: `${settings.storeName} — ${settings.tagline}`,
      description: settings.heroSubtitle,
    };
  } catch {
    return { title: "Online store" };
  }
}

// Store settings, categories, sale and products are read on the server for
// every request and handed to the client provider as its initial state. The
// page therefore renders with the admin's latest changes immediately instead
// of showing built-in defaults and swapping them after a client-side fetch.
async function StoreData({ children }: { children: React.ReactNode }) {
  await connection();
  const initial = await getStorefrontData().catch((error) => {
    console.error("Unable to load storefront data", error);
    return null;
  });
  return <ShopProvider initial={initial}>{children}</ShopProvider>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={<div className="store-boot" aria-busy="true" />}>
          <StoreData>{children}</StoreData>
        </Suspense>
      </body>
    </html>
  );
}
