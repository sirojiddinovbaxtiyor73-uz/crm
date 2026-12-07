-- DropForeignKey
ALTER TABLE "Teachers" DROP CONSTRAINT "Teachers_created_by_fkey";

-- AlterTable
ALTER TABLE "Teachers" ADD COLUMN     "staffId" INTEGER;

-- AddForeignKey
ALTER TABLE "Teachers" ADD CONSTRAINT "Teachers_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "Creators"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
