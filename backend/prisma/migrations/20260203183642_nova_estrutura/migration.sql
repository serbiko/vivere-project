/*
  Warnings:

  - You are about to drop the column `data_montagem` on the `eventos` table. All the data in the column will be lost.
  - You are about to drop the `itens_estoque` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `atualizadoEm` to the `eventos` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "eventos" DROP COLUMN "data_montagem",
ADD COLUMN     "atualizadoEm" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "contato_os" TEXT,
ADD COLUMN     "contato_responsavel" TEXT,
ADD COLUMN     "data_entrega_montagem" TIMESTAMP(3),
ADD COLUMN     "data_inicio_montagem" TIMESTAMP(3),
ADD COLUMN     "data_os" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "fornecedor" TEXT,
ADD COLUMN     "horario_evento" TEXT,
ADD COLUMN     "local_evento" TEXT,
ADD COLUMN     "numero_os" TEXT,
ADD COLUMN     "observacoes" TEXT,
ADD COLUMN     "responsavel_evento" TEXT,
ADD COLUMN     "responsavel_os" TEXT,
ADD COLUMN     "solicitante" TEXT,
ALTER COLUMN "data_desmontagem" DROP NOT NULL;

-- DropTable
DROP TABLE "itens_estoque";
