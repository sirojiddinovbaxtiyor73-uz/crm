-- CreateEnum
CREATE TYPE "Roles" AS ENUM ('superadmin', 'admin', 'teacher', 'student', 'parent');

-- CreateTable
CREATE TABLE "Staff" (
    "id" SERIAL NOT NULL,
    "branch_id" INTEGER NOT NULL,
    "fullname" TEXT NOT NULL,
    "role" "Roles" NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "birthdate" TIMESTAMP(3) NOT NULL,
    "photo" TEXT,
    "password" TEXT NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Staff_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Staff" ADD CONSTRAINT "Staff_branch_id_fkey" FOREIGN KEY ("branch_id") REFERENCES "Branches"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
