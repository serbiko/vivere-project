import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // ==================== MATERIAIS ====================
  console.log('📦 Criando materiais...');
  
  const materiaisData = [
    { nome: 'Parafuso Sextavado', unidade: 'unidade', quantidade: 500, descricao: 'Parafuso sextavado galvanizado' },
    { nome: 'Treliça P30', unidade: 'metro', quantidade: 200, descricao: 'Treliça de alumínio P30' },
    { nome: 'Treliça Q30', unidade: 'metro', quantidade: 150, descricao: 'Treliça de alumínio Q30' },
    { nome: 'Lona Branca', unidade: 'm²', quantidade: 800, descricao: 'Lona PVC branca' },
    { nome: 'Lona Preta', unidade: 'm²', quantidade: 600, descricao: 'Lona PVC preta blackout' },
    { nome: 'Pé de Apoio', unidade: 'unidade', quantidade: 40, descricao: 'Pé de apoio ajustável' },
    { nome: 'Sapata Base', unidade: 'unidade', quantidade: 60, descricao: 'Sapata base para estrutura' },
    { nome: 'Praticável 2x1', unidade: 'unidade', quantidade: 50, descricao: 'Praticável de madeira 2x1m' },
    { nome: 'Escada de Acesso', unidade: 'unidade', quantidade: 10, descricao: 'Escada de acesso ao palco' },
    { nome: 'Cinta de Amarração', unidade: 'unidade', quantidade: 100, descricao: 'Cinta para fixação' },
    { nome: 'Piso Compensado', unidade: 'm²', quantidade: 200, descricao: 'Piso de compensado naval' },
    { nome: 'Guarda-Corpo', unidade: 'metro', quantidade: 80, descricao: 'Guarda-corpo metálico' },
    { nome: 'Cobertura Duas Águas', unidade: 'unidade', quantidade: 15, descricao: 'Estrutura de cobertura duas águas' },
    { nome: 'Fechamento Lateral', unidade: 'm²', quantidade: 300, descricao: 'Fechamento lateral em lona' },
  ];

  const materiais: Record<string, number> = {};
  
  for (const mat of materiaisData) {
    const material = await prisma.material.upsert({
      where: { nome: mat.nome },
      update: { quantidade: mat.quantidade },
      create: mat,
    });
    materiais[mat.nome] = material.id;
  }

  // ==================== TIPOS DE ESTRUTURA ====================
  console.log('🏗️ Criando tipos de estrutura...');
  
  const tiposData = [
    { tipo: 'TENDA', tamanho: '4x4', descricao: 'Tenda 4x4 metros (16m²)' },
    { tipo: 'TENDA', tamanho: '6x6', descricao: 'Tenda 6x6 metros (36m²)' },
    { tipo: 'TENDA', tamanho: '8x8', descricao: 'Tenda 8x8 metros (64m²)' },
    { tipo: 'TENDA', tamanho: '10x10', descricao: 'Tenda 10x10 metros (100m²)' },
    { tipo: 'PALCO', tamanho: '4x4', descricao: 'Palco 4x4 metros (16m²)' },
    { tipo: 'PALCO', tamanho: '6x6', descricao: 'Palco 6x6 metros (36m²)' },
    { tipo: 'PALCO', tamanho: '8x8', descricao: 'Palco 8x8 metros (64m²)' },
    { tipo: 'PALCO', tamanho: '10x10', descricao: 'Palco 10x10 metros (100m²)' },
  ];

  const tiposEstrutura: Record<string, number> = {};

  for (const tipo of tiposData) {
    const t = await prisma.tipoEstrutura.upsert({
      where: { tipo_tamanho: { tipo: tipo.tipo, tamanho: tipo.tamanho } },
      update: {},
      create: tipo,
    });
    tiposEstrutura[`${tipo.tipo}-${tipo.tamanho}`] = t.id;
  }

  // ==================== COMPOSIÇÕES - TENDAS ====================
  console.log('🎪 Criando composições de tendas...');

  const composicoesTendas = [
    // TENDA 4x4 (16m²)
    { estrutura: 'TENDA-4x4', material: 'Parafuso Sextavado', quantidade: 24 },
    { estrutura: 'TENDA-4x4', material: 'Treliça P30', quantidade: 16 },
    { estrutura: 'TENDA-4x4', material: 'Lona Branca', quantidade: 20 },
    { estrutura: 'TENDA-4x4', material: 'Pé de Apoio', quantidade: 4 },
    { estrutura: 'TENDA-4x4', material: 'Sapata Base', quantidade: 4 },
    { estrutura: 'TENDA-4x4', material: 'Cinta de Amarração', quantidade: 8 },
    
    // TENDA 6x6 (36m²)
    { estrutura: 'TENDA-6x6', material: 'Parafuso Sextavado', quantidade: 36 },
    { estrutura: 'TENDA-6x6', material: 'Treliça P30', quantidade: 24 },
    { estrutura: 'TENDA-6x6', material: 'Lona Branca', quantidade: 42 },
    { estrutura: 'TENDA-6x6', material: 'Pé de Apoio', quantidade: 4 },
    { estrutura: 'TENDA-6x6', material: 'Sapata Base', quantidade: 4 },
    { estrutura: 'TENDA-6x6', material: 'Cinta de Amarração', quantidade: 12 },
    
    // TENDA 8x8 (64m²)
    { estrutura: 'TENDA-8x8', material: 'Parafuso Sextavado', quantidade: 48 },
    { estrutura: 'TENDA-8x8', material: 'Treliça P30', quantidade: 32 },
    { estrutura: 'TENDA-8x8', material: 'Lona Branca', quantidade: 72 },
    { estrutura: 'TENDA-8x8', material: 'Pé de Apoio', quantidade: 6 },
    { estrutura: 'TENDA-8x8', material: 'Sapata Base', quantidade: 6 },
    { estrutura: 'TENDA-8x8', material: 'Cinta de Amarração', quantidade: 16 },
    
    // TENDA 10x10 (100m²)
    { estrutura: 'TENDA-10x10', material: 'Parafuso Sextavado', quantidade: 60 },
    { estrutura: 'TENDA-10x10', material: 'Treliça P30', quantidade: 40 },
    { estrutura: 'TENDA-10x10', material: 'Lona Branca', quantidade: 110 },
    { estrutura: 'TENDA-10x10', material: 'Pé de Apoio', quantidade: 8 },
    { estrutura: 'TENDA-10x10', material: 'Sapata Base', quantidade: 8 },
    { estrutura: 'TENDA-10x10', material: 'Cinta de Amarração', quantidade: 20 },
  ];

  // ==================== COMPOSIÇÕES - PALCOS ====================
  console.log('🎭 Criando composições de palcos...');

  const composicoesPalcos = [
    // PALCO 4x4 (16m²)
    { estrutura: 'PALCO-4x4', material: 'Parafuso Sextavado', quantidade: 32 },
    { estrutura: 'PALCO-4x4', material: 'Treliça Q30', quantidade: 16 },
    { estrutura: 'PALCO-4x4', material: 'Praticável 2x1', quantidade: 8 },
    { estrutura: 'PALCO-4x4', material: 'Pé de Apoio', quantidade: 4 },
    { estrutura: 'PALCO-4x4', material: 'Sapata Base', quantidade: 4 },
    { estrutura: 'PALCO-4x4', material: 'Escada de Acesso', quantidade: 1 },
    { estrutura: 'PALCO-4x4', material: 'Guarda-Corpo', quantidade: 8 },
    { estrutura: 'PALCO-4x4', material: 'Piso Compensado', quantidade: 16 },
    
    // PALCO 6x6 (36m²)
    { estrutura: 'PALCO-6x6', material: 'Parafuso Sextavado', quantidade: 48 },
    { estrutura: 'PALCO-6x6', material: 'Treliça Q30', quantidade: 24 },
    { estrutura: 'PALCO-6x6', material: 'Praticável 2x1', quantidade: 18 },
    { estrutura: 'PALCO-6x6', material: 'Pé de Apoio', quantidade: 6 },
    { estrutura: 'PALCO-6x6', material: 'Sapata Base', quantidade: 6 },
    { estrutura: 'PALCO-6x6', material: 'Escada de Acesso', quantidade: 1 },
    { estrutura: 'PALCO-6x6', material: 'Guarda-Corpo', quantidade: 12 },
    { estrutura: 'PALCO-6x6', material: 'Piso Compensado', quantidade: 36 },
    
    // PALCO 8x8 (64m²)
    { estrutura: 'PALCO-8x8', material: 'Parafuso Sextavado', quantidade: 64 },
    { estrutura: 'PALCO-8x8', material: 'Treliça Q30', quantidade: 32 },
    { estrutura: 'PALCO-8x8', material: 'Praticável 2x1', quantidade: 32 },
    { estrutura: 'PALCO-8x8', material: 'Pé de Apoio', quantidade: 8 },
    { estrutura: 'PALCO-8x8', material: 'Sapata Base', quantidade: 8 },
    { estrutura: 'PALCO-8x8', material: 'Escada de Acesso', quantidade: 2 },
    { estrutura: 'PALCO-8x8', material: 'Guarda-Corpo', quantidade: 16 },
    { estrutura: 'PALCO-8x8', material: 'Piso Compensado', quantidade: 64 },
    { estrutura: 'PALCO-8x8', material: 'Cobertura Duas Águas', quantidade: 1 },
    
    // PALCO 10x10 (100m²)
    { estrutura: 'PALCO-10x10', material: 'Parafuso Sextavado', quantidade: 80 },
    { estrutura: 'PALCO-10x10', material: 'Treliça Q30', quantidade: 40 },
    { estrutura: 'PALCO-10x10', material: 'Praticável 2x1', quantidade: 50 },
    { estrutura: 'PALCO-10x10', material: 'Pé de Apoio', quantidade: 10 },
    { estrutura: 'PALCO-10x10', material: 'Sapata Base', quantidade: 10 },
    { estrutura: 'PALCO-10x10', material: 'Escada de Acesso', quantidade: 2 },
    { estrutura: 'PALCO-10x10', material: 'Guarda-Corpo', quantidade: 20 },
    { estrutura: 'PALCO-10x10', material: 'Piso Compensado', quantidade: 100 },
    { estrutura: 'PALCO-10x10', material: 'Cobertura Duas Águas', quantidade: 2 },
  ];

  // Inserir composições
  const todasComposicoes = [...composicoesTendas, ...composicoesPalcos];

  for (const comp of todasComposicoes) {
    const tipoEstruturaId = tiposEstrutura[comp.estrutura];
    const materialId = materiais[comp.material];

    if (tipoEstruturaId && materialId) {
      await prisma.composicaoEstrutura.upsert({
        where: {
          tipoEstruturaId_materialId: {
            tipoEstruturaId,
            materialId,
          },
        },
        update: { quantidade: comp.quantidade },
        create: {
          tipoEstruturaId,
          materialId,
          quantidade: comp.quantidade,
        },
      });
    }
  }

  console.log('✅ Seed concluído com sucesso!');
  console.log(`   📦 ${materiaisData.length} materiais`);
  console.log(`   🏗️ ${tiposData.length} tipos de estrutura`);
  console.log(`   🔗 ${todasComposicoes.length} composições`);
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
