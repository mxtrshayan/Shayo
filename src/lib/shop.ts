export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  salePercent?: number;
  stock: number;
  image: string | null;
  featured?: boolean;
  badge?: string;
  shortDescription: string;
  description: string;
  warranty?: string;
  images: { path: string; alt: string }[];
  specifications: { label: string; value: string }[];
};
export type SaleInfo = {
  slug: string;
  title: string;
  description: string | null;
  discountPercent: number;
  bannerImage: string | null;
  endsAt: string | null;
};
export type StoreSettings = {
  storeName: string;
  tagline: string;
  whatsappNumber: string;
  deliveryFeePaisa: number;
  freeDeliveryPaisa: number;
  easypaisaTitle?: string | null;
  easypaisaNumber?: string | null;
  jazzcashTitle?: string | null;
  jazzcashNumber?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  linkedinUrl?: string | null;
  tiktokUrl?: string | null;
  youtubeUrl?: string | null;
  showAnnouncement: boolean;
  announcementText: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string | null;
  contactEmail?: string | null;
  businessHours?: string | null;
  storeAddress?: string | null;
  deliveryCity: string;
  deliveryNote: string;
  codEnabled: boolean;
};
export const defaultSettings: StoreSettings = {
  storeName: "SHAYON",
  tagline: "Your everyday tech, delivered.",
  whatsappNumber: "03162609779",
  deliveryFeePaisa: 25000,
  freeDeliveryPaisa: 500000,
  showAnnouncement: true,
  announcementText: "Delivery available in Karachi only.",
  heroTitle: "Phone accessories and gadgets in Karachi",
  heroSubtitle:
    "Chargers, power banks, cables, earbuds and more. Cash on delivery across Karachi.",
  deliveryCity: "Karachi",
  deliveryNote:
    "We deliver in Karachi only. We call you to confirm before dispatch.",
  codEnabled: true,
};
export const defaultCategories = [
  "Chargers",
  "Power Banks",
  "Cables",
  "Phone Covers",
  "OTG & USB",
  "Card Readers",
  "Hands-free & Earbuds",
];
export const money = (value: number) => `Rs. ${value.toLocaleString("en-PK")}`;
export function whatsapp(number: string) {
  return "https://wa.me/" + number.replace(/\D/g, "").replace(/^0/, "92");
}
