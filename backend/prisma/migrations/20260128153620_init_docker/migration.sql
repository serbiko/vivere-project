-- CreateTable
CREATE TABLE "eventos" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "data_evento" TIMESTAMP(3) NOT NULL,
    "data_montagem" TIMESTAMP(3) NOT NULL,
    "data_desmontagem" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "eventos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "itens_estoque" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(255) NOT NULL,
    "categoria" VARCHAR(100) NOT NULL,
    "quantidade" INTEGER NOT NULL DEFAULT 0,
    "unidade" VARCHAR(50) NOT NULL DEFAULT 'UN',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "itens_estoque_pkey" PRIMARY KEY ("id")
);
