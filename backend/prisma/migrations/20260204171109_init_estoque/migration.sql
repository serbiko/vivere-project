-- CreateEnum
CREATE TYPE "StatusEvento" AS ENUM ('PENDENTE', 'CONFIRMADO', 'AGUARDANDO_ESTOQUE', 'REALIZADO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "TipoEstrutura" AS ENUM ('TENDA', 'PALCO', 'GRADIL', 'OUTRO');

-- AlterTable
ALTER TABLE "eventos" ADD COLUMN     "status" "StatusEvento" NOT NULL DEFAULT 'PENDENTE';

-- CreateTable
CREATE TABLE "materiais" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "unidade" TEXT NOT NULL,
    "quantidadeTotal" INTEGER NOT NULL DEFAULT 0,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "materiais_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estruturas" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "tipo" "TipoEstrutura" NOT NULL,

    CONSTRAINT "estruturas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materiais_da_estrutura" (
    "id" SERIAL NOT NULL,
    "estruturaId" INTEGER NOT NULL,
    "materialId" INTEGER NOT NULL,
    "quantidade" INTEGER NOT NULL,

    CONSTRAINT "materiais_da_estrutura_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "estruturas_do_evento" (
    "id" SERIAL NOT NULL,
    "eventoId" INTEGER NOT NULL,
    "estruturaId" INTEGER NOT NULL,
    "quantidade" INTEGER NOT NULL,

    CONSTRAINT "estruturas_do_evento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "materiais_nome_key" ON "materiais"("nome");

-- AddForeignKey
ALTER TABLE "materiais_da_estrutura" ADD CONSTRAINT "materiais_da_estrutura_estruturaId_fkey" FOREIGN KEY ("estruturaId") REFERENCES "estruturas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materiais_da_estrutura" ADD CONSTRAINT "materiais_da_estrutura_materialId_fkey" FOREIGN KEY ("materialId") REFERENCES "materiais"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estruturas_do_evento" ADD CONSTRAINT "estruturas_do_evento_eventoId_fkey" FOREIGN KEY ("eventoId") REFERENCES "eventos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "estruturas_do_evento" ADD CONSTRAINT "estruturas_do_evento_estruturaId_fkey" FOREIGN KEY ("estruturaId") REFERENCES "estruturas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
