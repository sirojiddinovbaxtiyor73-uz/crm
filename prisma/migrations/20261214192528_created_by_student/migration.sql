/*
  Warnings:

  - Added the required column `created_by` to the `Students` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Students" ADD COLUMN     "created_by" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "TeachersGroup" ADD COLUMN     "studentIds" INTEGER;

-- AddForeignKey
ALTER TABLE "TeachersGroup" ADD CONSTRAINT "TeachersGroup_studentIds_fkey" FOREIGN KEY ("studentIds") REFERENCES "Students"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Students" ADD CONSTRAINT "Students_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "Staff"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
