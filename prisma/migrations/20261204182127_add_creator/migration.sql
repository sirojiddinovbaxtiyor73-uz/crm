/*
  Warnings:

  - You are about to drop the column `password` on the `centers` table. All the data in the column will be lost.
  - You are about to drop the column `phone` on the `centers` table. All the data in the column will be lost.

*/
-- AlterEnum
ALTER TYPE "Roles" ADD VALUE 'cretor';

-- DropIndex
DROP INDEX "centers_phone_key";

-- AlterTable
ALTER TABLE "centers" DROP COLUMN "password",
DROP COLUMN "phone";

-- CreateTable
CREATE TABLE "Creators" (
    "id" SERIAL NOT NULL,
    "fullname" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "center_id" INTEGER NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Creators_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Creators_phone_key" ON "Creators"("phone");

-- CreateIndex
CREATE UNIQUE INDEX "Creators_center_id_key" ON "Creators"("center_id");

-- AddForeignKey
ALTER TABLE "Creators" ADD CONSTRAINT "Creators_center_id_fkey" FOREIGN KEY ("center_id") REFERENCES "centers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
