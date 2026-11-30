-- DropForeignKey
ALTER TABLE "Staff" DROP CONSTRAINT "Staff_branch_id_fkey";

-- AlterTable
ALTER TABLE "Staff" ALTER COLUMN "branch_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "Branches"("id") ON DELETE SET NULL ON UPDATE CASCADE;
