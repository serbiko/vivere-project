import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaterialDto, UpdateMaterialDto } from './dto/materiais.dto';

@Injectable()
export class MateriaisService {
  constructor(private prisma: PrismaService) {}

  // ==================== CRUD MATERIAIS ====================

  async create(dto: CreateMaterialDto) {
    const existe = await this.prisma.material.findUnique({
      where: { nome: dto.nome },
    });

    if (existe) {
      throw new BadRequestException(`Material "${dto.nome}" já existe`);
    }

    const material = await this.prisma.material.create({
      data: {
        nome: dto.nome,
        descricao: dto.descricao,
        unidade: dto.unidade,
        quantidade: dto.quantidade || 0,
      },
    });

    // Recalcular viabilidade dos eventos após adicionar material
    await this.recalcularViabilidadeEventos();

    return material;
  }

  async findAll() {
    return this.prisma.material.findMany({
      orderBy: { nome: 'asc' },
    });
  }

  async findOne(id: number) {
    const material = await this.prisma.material.findUnique({
      where: { id },
    });

    if (!material) {
      throw new NotFoundException(`Material #${id} não encontrado`);
    }

    return material;
  }

  async update(id: number, dto: UpdateMaterialDto) {
    await this.findOne(id);

    if (dto.nome) {
      const existe = await this.prisma.material.findFirst({
        where: { nome: dto.nome, NOT: { id } },
      });
      if (existe) {
        throw new BadRequestException(`Material "${dto.nome}" já existe`);
      }
    }

    const material = await this.prisma.material.update({
      where: { id },
      data: dto,
    });

    // Recalcular viabilidade após atualizar quantidade
    if (dto.quantidade !== undefined) {
      await this.recalcularViabilidadeEventos();
    }

    return material;
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.material.delete({ where: { id } });
  }

  async ajustarEstoque(id: number, quantidade: number) {
    const material = await this.findOne(id);
    const novaQtd = material.quantidade + quantidade;

    if (novaQtd < 0) {
      throw new BadRequestException(`Estoque insuficiente. Disponível: ${material.quantidade}`);
    }

    const atualizado = await this.prisma.material.update({
      where: { id },
      data: { quantidade: novaQtd },
    });

    // Recalcular viabilidade após ajuste
    await this.recalcularViabilidadeEventos();

    return atualizado;
  }

  // ==================== TIPOS DE ESTRUTURA ====================

  async getTiposEstrutura() {
    return this.prisma.tipoEstrutura.findMany({
      orderBy: [{ tipo: 'asc' }, { tamanho: 'asc' }],
      include: {
        composicoes: {
          include: { material: true },
        },
      },
    });
  }

  // ==================== ESTOQUE COM USO ====================

  async getEstoqueDetalhado() {
    const materiais = await this.prisma.material.findMany({
      orderBy: { nome: 'asc' },
    });

    // Calcular materiais em uso HOJE
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const fimHoje = new Date(hoje);
    fimHoje.setHours(23, 59, 59, 999);

    const materiaisEmUsoHoje = await this.calcularMateriaisEmUsoPeriodo(hoje, fimHoje);

    return materiais.map((m) => ({
      ...m,
      em_uso_hoje: materiaisEmUsoHoje.get(m.id) || 0,
      disponivel_hoje: m.quantidade - (materiaisEmUsoHoje.get(m.id) || 0),
    }));
  }

  // ==================== LÓGICA DE DISPONIBILIDADE ====================

  // Calcular materiais em uso em um período
  async calcularMateriaisEmUsoPeriodo(
    dataInicio: Date,
    dataFim: Date,
    excluirEventoId?: number,
  ): Promise<Map<number, number>> {
    // Buscar eventos que se sobrepõem ao período
    const eventos = await this.prisma.evento.findMany({
      where: {
        id: excluirEventoId ? { not: excluirEventoId } : undefined,
        OR: [
          // Caso 1: Evento com montagem e desmontagem
          {
            AND: [
              { data_inicio_montagem: { not: null } },
              { data_desmontagem: { not: null } },
              { data_inicio_montagem: { lte: dataFim } },
              { data_desmontagem: { gte: dataInicio } },
            ],
          },
          // Caso 2: Só tem data do evento
          {
            AND: [
              { data_inicio_montagem: null },
              { data_evento: { gte: dataInicio, lte: dataFim } },
            ],
          },
        ],
      },
      include: {
        estruturas: {
          include: {
            tipoEstrutura: {
              include: {
                composicoes: true,
              },
            },
          },
        },
      },
    });

    // Somar materiais de todas as estruturas dos eventos
    const materiaisEmUso = new Map<number, number>();

    for (const evento of eventos) {
      for (const estrutura of evento.estruturas) {
        for (const comp of estrutura.tipoEstrutura.composicoes) {
          const qtdAtual = materiaisEmUso.get(comp.materialId) || 0;
          const qtdNecessaria = comp.quantidade * estrutura.quantidade;
          materiaisEmUso.set(comp.materialId, qtdAtual + qtdNecessaria);
        }
      }
    }

    return materiaisEmUso;
  }

  // Verificar disponibilidade para um evento
  async verificarDisponibilidade(
    estruturas: Array<{ tipoEstruturaId: number; quantidade: number }>,
    dataInicio: Date,
    dataFim: Date,
    excluirEventoId?: number,
  ): Promise<{
    viavel: boolean;
    indisponibilidades: Array<{
      material: string;
      necessario: number;
      disponivel: number;
      faltando: number;
    }>;
  }> {
    if (!estruturas || estruturas.length === 0) {
      return { viavel: true, indisponibilidades: [] };
    }

    // Buscar materiais em uso no período
    const materiaisEmUso = await this.calcularMateriaisEmUsoPeriodo(
      dataInicio,
      dataFim,
      excluirEventoId,
    );

    // Calcular materiais necessários para as estruturas
    const materiaisNecessarios = new Map<number, number>();

    for (const est of estruturas) {
      const composicoes = await this.prisma.composicaoEstrutura.findMany({
        where: { tipoEstruturaId: est.tipoEstruturaId },
        include: { material: true },
      });

      for (const comp of composicoes) {
        const qtdAtual = materiaisNecessarios.get(comp.materialId) || 0;
        materiaisNecessarios.set(
          comp.materialId,
          qtdAtual + comp.quantidade * est.quantidade,
        );
      }
    }

    // Verificar disponibilidade
    const todosMateriaisDB = await this.prisma.material.findMany();
    const indisponibilidades: Array<{
      material: string;
      necessario: number;
      disponivel: number;
      faltando: number;
    }> = [];

    for (const [materialId, qtdNecessaria] of materiaisNecessarios) {
      const material = todosMateriaisDB.find((m) => m.id === materialId);
      if (!material) continue;

      const emUso = materiaisEmUso.get(materialId) || 0;
      const disponivel = material.quantidade - emUso;

      if (qtdNecessaria > disponivel) {
        indisponibilidades.push({
          material: material.nome,
          necessario: qtdNecessaria,
          disponivel: Math.max(0, disponivel),
          faltando: qtdNecessaria - disponivel,
        });
      }
    }

    return {
      viavel: indisponibilidades.length === 0,
      indisponibilidades,
    };
  }

  // Recalcular viabilidade de TODOS os eventos inviáveis/pendentes
  async recalcularViabilidadeEventos() {
    // Buscar eventos que precisam recalcular (prioridade por data mais próxima)
    const eventos = await this.prisma.evento.findMany({
      where: {
        status_viabilidade: { in: ['PENDENTE', 'INVIAVEL'] },
      },
      include: {
        estruturas: true,
      },
      orderBy: { data_evento: 'asc' }, // Prioridade para eventos mais próximos
    });

    for (const evento of eventos) {
      // Se não tem estruturas, é viável
      if (evento.estruturas.length === 0) {
        await this.prisma.evento.update({
          where: { id: evento.id },
          data: { status_viabilidade: 'VIAVEL' },
        });
        continue;
      }

      const dataInicio = evento.data_inicio_montagem || evento.data_evento;
      const dataFim = evento.data_desmontagem || evento.data_evento;

      const resultado = await this.verificarDisponibilidade(
        evento.estruturas.map((e) => ({
          tipoEstruturaId: e.tipoEstruturaId,
          quantidade: e.quantidade,
        })),
        dataInicio,
        dataFim,
        evento.id,
      );

      await this.prisma.evento.update({
        where: { id: evento.id },
        data: { status_viabilidade: resultado.viavel ? 'VIAVEL' : 'INVIAVEL' },
      });
    }
  }

  // Buscar materiais necessários para uma lista de estruturas
  async calcularMateriaisParaEstruturas(
    estruturas: Array<{ tipoEstruturaId: number; quantidade: number }>,
  ) {
    const materiaisMap = new Map<
      number,
      { material: any; quantidade: number }
    >();

    for (const est of estruturas) {
      const composicoes = await this.prisma.composicaoEstrutura.findMany({
        where: { tipoEstruturaId: est.tipoEstruturaId },
        include: { material: true },
      });

      for (const comp of composicoes) {
        const qtdNecessaria = comp.quantidade * est.quantidade;
        const existente = materiaisMap.get(comp.materialId);

        if (existente) {
          materiaisMap.set(comp.materialId, {
            material: comp.material,
            quantidade: existente.quantidade + qtdNecessaria,
          });
        } else {
          materiaisMap.set(comp.materialId, {
            material: comp.material,
            quantidade: qtdNecessaria,
          });
        }
      }
    }

    return Array.from(materiaisMap.values()).map((item) => ({
      id: item.material.id,
      nome: item.material.nome,
      unidade: item.material.unidade,
      quantidade: item.quantidade,
    }));
  }
}
