/*
  Warnings:

  - You are about to drop the column `status` on the `eventos` table. All the data in the column will be lost.
  - You are about to drop the column `quantidadeTotal` on the `materiais` table. All the data in the column will be lost.
  - You are about to drop the `estruturas` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `estruturas_do_evento` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `materiais_da_estrutura` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "estruturas_do_evento" DROP CONSTRAINT "estruturas_do_evento_estruturaId_fkey";

-- DropForeignKey
ALTER TABLE "estruturas_do_evento" DROP CONSTRAINT "estruturas_do_evento_eventoId_fkey";

-- DropForeignKey
ALTER TABLE "materiais_da_estrutura" DROP CONSTRAINT "materiais_da_estrutura_estruturaId_fkey";

-- DropForeignKey
ALTER TABLE "materiais_da_estrutura" DROP CONSTRAINT "materiais_da_estrutura_materialId_fkey";

-- AlterTable
ALTER TABLE "eventos" DROP COLUMN "status",
ADD COLUMN     "status_viabilidade" TEXT NOT NULL DEFAULT 'PENDENTE';

-- AlterTable
ALTER TABLE "materiais" DROP COLUMN "quantidadeTotal",
ADD COLUMN     "descricao" TEXT,
ADD COLUMN     "quantidade" INTEGER NOT NULL DEFAULT 0;

-- DropTable
DROP TABLE "estruturas";

-- DropTable
DROP TABLE "estruturas_do_evento";

-- DropTable
DROP TABLE "materiais_da_estrutura";

-- DropEnum
DROP TYPE "StatusEvento";

-- DropEnum
DROP TYPE "TipoEstrutura";

-- CreateTable
CREATE TABLE "tipos_estrutura" (
    "id" SERIAL NOT NULL,
    "tipo" TEXT NOT NULL,
    "tamanho" TEXT NOT NULL,
    "descricao" TEXT,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tipos_estrutura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "composicao_estrutura" (
    "id" SERIAL NOT NULL,
    "tipoEstruturaId" INTEGER NOT NULL,
    "materialId" INTEGER NOT NULL,
    "quantidade" INTEGER NOT NULL,

    CONSTRAINT "composicao_estrutura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "evento_estruturas" (
    "id" SERIAL NOT NULL,
    "eventoId" INTEGER NOT NULL,
    "tipoEstruturaId" INTEGER NOT NULL,
    "quantidade" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "evento_estruturas_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tipos_estrutura_tipo_tamanho_key" ON "tipos_estrutura"("tipo", "tamanho");

-- CreateIndex
CREATE UNIQUE INDEX "composicao_estrutura_tipoEstruturaId_materialId_key" ON "composicao_estrutura"("tipoEstruturaId", "materialId");

-- AddForeignKey
ALTER TABLE "composicao_estrutura" ADD CONSTRAINT "composicao_estrutura_tipoEstruturaId_fkey" FOREIGN KEY ("tipoEstruturaId") REFERENCES "tipos_estrutura"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "composicao_estrutura" ADD CONSTRAINT "composicao_estrutura_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "materiais"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_estruturas" ADD CONSTRAINT "evento_estruturas_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "evento_estruturas" ADD CONSTRAINT "evento_estruturas_tipoEstruturaId_fkey" FOREIGN KEY ("tipoEstruturaId") REFERENCES "tipos_estrutura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
