PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_StoreSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "storeName" TEXT NOT NULL DEFAULT 'SHAYON',
    "tagline" TEXT NOT NULL DEFAULT 'Your everyday tech, delivered.',
    "whatsappNumber" TEXT NOT NULL DEFAULT '03162609779',
    "easypaisaTitle" TEXT NOT NULL DEFAULT 'SHAYAN',
    "easypaisaNumber" TEXT NOT NULL DEFAULT '03162609779',
    "jazzcashTitle" TEXT,
    "jazzcashNumber" TEXT,
    "deliveryFeePaisa" INTEGER NOT NULL DEFAULT 25000,
    "freeDeliveryPaisa" INTEGER NOT NULL DEFAULT 500000,
    "lowStockThreshold" INTEGER NOT NULL DEFAULT 5,
    "facebookUrl" TEXT,
    "instagramUrl" TEXT,
    "linkedinUrl" TEXT,
    "tiktokUrl" TEXT,
    "youtubeUrl" TEXT,
    "showAnnouncement" BOOLEAN NOT NULL DEFAULT true,
    "announcementText" TEXT NOT NULL DEFAULT 'Delivery available in Karachi only.',
    "heroTitle" TEXT NOT NULL DEFAULT 'Phone accessories and gadgets in Karachi',
    "heroSubtitle" TEXT NOT NULL DEFAULT 'Chargers, power banks, cables, phone covers, earbuds and more. Cash on delivery across Karachi.',
    "contactEmail" TEXT,
    "businessHours" TEXT,
    "storeAddress" TEXT,
    "deliveryCity" TEXT NOT NULL DEFAULT 'Karachi',
    "deliveryNote" TEXT NOT NULL DEFAULT 'We deliver in Karachi only. We call you to confirm before dispatch.',
    "codEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);

INSERT INTO "new_StoreSettings" (
    "id", "storeName", "tagline", "whatsappNumber", "easypaisaTitle", "easypaisaNumber",
    "jazzcashTitle", "jazzcashNumber", "deliveryFeePaisa", "freeDeliveryPaisa", "lowStockThreshold",
    "facebookUrl", "instagramUrl", "linkedinUrl", "tiktokUrl", "youtubeUrl", "showAnnouncement",
    "announcementText", "heroTitle", "heroSubtitle", "contactEmail", "businessHours", "storeAddress",
    "deliveryCity", "deliveryNote", "codEnabled", "updatedAt"
)
SELECT
    "id", CASE WHEN "storeName" = 'SHAYO' THEN 'SHAYON' ELSE "storeName" END,
    "tagline", "whatsappNumber", "easypaisaTitle", "easypaisaNumber", "jazzcashTitle", "jazzcashNumber",
    "deliveryFeePaisa", "freeDeliveryPaisa", "lowStockThreshold", "facebookUrl", "instagramUrl", "linkedinUrl",
    "tiktokUrl", "youtubeUrl", "showAnnouncement", "announcementText", "heroTitle", "heroSubtitle",
    "contactEmail", "businessHours", "storeAddress", "deliveryCity", "deliveryNote", "codEnabled", "updatedAt"
FROM "StoreSettings";

DROP TABLE "StoreSettings";
ALTER TABLE "new_StoreSettings" RENAME TO "StoreSettings";

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
