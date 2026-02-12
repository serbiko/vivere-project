/*
  Warnings:

  - You are about to drop the column `created_at` on the `eventos` table. All the data in the column will be lost.
  - You are about to drop the column `nome` on the `eventos` table. All the data in the column will be lost.
  - You are about to drop the column `updated_at` on the `eventos` table. All the data in the column will be lost.
  - Added the required column `nome_evento` to the `eventos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "eventos" DROP COLUMN "created_at",
DROP COLUMN "nome",
DROP COLUMN "updated_at",
ADD COLUMN     "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "nome_evento" TEXT NOT NULL;
