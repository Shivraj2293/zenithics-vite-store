/*
  Warnings:

  - You are about to drop the column `order` on the `MegaMenuCategory` table. All the data in the column will be lost.
  - You are about to drop the `MegaMenuColumn` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `MegaMenuLink` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."MegaMenuColumn" DROP CONSTRAINT "MegaMenuColumn_categoryId_fkey";

-- DropForeignKey
ALTER TABLE "public"."MegaMenuLink" DROP CONSTRAINT "MegaMenuLink_columnId_fkey";

-- AlterTable
ALTER TABLE "MegaMenuCategory" DROP COLUMN "order";

-- DropTable
DROP TABLE "public"."MegaMenuColumn";

-- DropTable
DROP TABLE "public"."MegaMenuLink";

-- CreateTable
CREATE TABLE "MegaMenuSubcategory" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MegaMenuSubcategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MegaMenuProductLink" (
    "id" TEXT NOT NULL,
    "subcategoryId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,

    CONSTRAINT "MegaMenuProductLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MegaMenuProductLink_subcategoryId_productId_key" ON "MegaMenuProductLink"("subcategoryId", "productId");

-- AddForeignKey
ALTER TABLE "MegaMenuSubcategory" ADD CONSTRAINT "MegaMenuSubcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MegaMenuCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MegaMenuProductLink" ADD CONSTRAINT "MegaMenuProductLink_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES "MegaMenuSubcategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MegaMenuProductLink" ADD CONSTRAINT "MegaMenuProductLink_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
