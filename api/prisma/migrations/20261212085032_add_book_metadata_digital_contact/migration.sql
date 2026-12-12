-- AlterTable
ALTER TABLE "Book" ADD COLUMN     "coverSource" TEXT,
ADD COLUMN     "digitalAvailable" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "digitalFileReference" TEXT,
ADD COLUMN     "digitalFormat" TEXT,
ADD COLUMN     "pageCount" INTEGER,
ADD COLUMN     "publishedYear" INTEGER,
ADD COLUMN     "publisher" TEXT,
ADD COLUMN     "summary" TEXT;

-- CreateTable
CREATE TABLE "ContactMessage" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactMessage_pkey" PRIMARY KEY ("id")
);
