-- CreateTable
CREATE TABLE "MegaMenuCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "imageUrl" TEXT,
    "imageLink" TEXT,
    "imageTitle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MegaMenuCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MegaMenuColumn" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "categoryId" TEXT NOT NULL,

    CONSTRAINT "MegaMenuColumn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MegaMenuLink" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "href" TEXT NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "columnId" TEXT NOT NULL,

    CONSTRAINT "MegaMenuLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MegaMenuCategory_name_key" ON "MegaMenuCategory"("name");

-- AddForeignKey
ALTER TABLE "MegaMenuColumn" ADD CONSTRAINT "MegaMenuColumn_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "MegaMenuCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MegaMenuLink" ADD CONSTRAINT "MegaMenuLink_columnId_fkey" FOREIGN KEY ("columnId") REFERENCES "MegaMenuColumn"("id") ON DELETE CASCADE ON UPDATE CASCADE;
