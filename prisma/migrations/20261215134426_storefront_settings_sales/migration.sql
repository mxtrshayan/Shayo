-- CreateTable
CREATE TABLE "Sale" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "discountPercent" INTEGER NOT NULL,
    "bannerImage" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "startsAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Category" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Category" ("createdAt", "id", "name", "slug", "updatedAt") SELECT "createdAt", "id", "name", "slug", "updatedAt" FROM "Category";
DROP TABLE "Category";
ALTER TABLE "new_Category" RENAME TO "Category";
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
CREATE TABLE "new_Product" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sku" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "pricePaisa" INTEGER NOT NULL,
    "originalPrice" INTEGER,
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "lowStockAt" INTEGER NOT NULL DEFAULT 5,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "warranty" TEXT,
    "categoryId" TEXT NOT NULL,
    "saleId" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Product_saleId_fkey" FOREIGN KEY ("saleId") REFERENCES "Sale" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("categoryId", "createdAt", "description", "featured", "id", "lowStockAt", "name", "originalPrice", "pricePaisa", "published", "shortDescription", "sku", "slug", "stockQuantity", "updatedAt", "warranty") SELECT "categoryId", "createdAt", "description", "featured", "id", "lowStockAt", "name", "originalPrice", "pricePaisa", "published", "shortDescription", "sku", "slug", "stockQuantity", "updatedAt", "warranty" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");
CREATE UNIQUE INDEX "Product_sku_key" ON "Product"("sku");
CREATE INDEX "Product_categoryId_published_idx" ON "Product"("categoryId", "published");
CREATE INDEX "Product_published_featured_idx" ON "Product"("published", "featured");
CREATE TABLE "new_StoreSettings" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
    "storeName" TEXT NOT NULL DEFAULT 'SHAYO',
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
    "heroSubtitle" TEXT NOT NULL DEFAULT 'Chargers, power banks, cables, earbuds and more. Cash on delivery across Karachi.',
    "contactEmail" TEXT,
    "businessHours" TEXT,
    "storeAddress" TEXT,
    "deliveryCity" TEXT NOT NULL DEFAULT 'Karachi',
    "deliveryNote" TEXT NOT NULL DEFAULT 'We deliver in Karachi only. We call you to confirm before dispatch.',
    "codEnabled" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_StoreSettings" ("deliveryFeePaisa", "easypaisaNumber", "easypaisaTitle", "facebookUrl", "freeDeliveryPaisa", "id", "instagramUrl", "jazzcashNumber", "jazzcashTitle", "linkedinUrl", "lowStockThreshold", "storeName", "tagline", "updatedAt", "whatsappNumber") SELECT "deliveryFeePaisa", "easypaisaNumber", "easypaisaTitle", "facebookUrl", "freeDeliveryPaisa", "id", "instagramUrl", "jazzcashNumber", "jazzcashTitle", "linkedinUrl", "lowStockThreshold", "storeName", "tagline", "updatedAt", "whatsappNumber" FROM "StoreSettings";
DROP TABLE "StoreSettings";
ALTER TABLE "new_StoreSettings" RENAME TO "StoreSettings";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "Sale_slug_key" ON "Sale"("slug");
