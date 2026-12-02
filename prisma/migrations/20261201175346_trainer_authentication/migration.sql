/*
  Warnings:

  - You are about to drop the `users` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `password` to the `trainers` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `trainers` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "trainers" ADD COLUMN     "password" TEXT NOT NULL,
ADD COLUMN     "role" "Role" NOT NULL DEFAULT 'USER',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- DropTable
DROP TABLE "users";
