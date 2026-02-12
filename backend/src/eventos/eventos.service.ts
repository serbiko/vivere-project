import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MateriaisService } from '../materiais/materiais.service';
import { CreateEventoDto, UpdateEventoDto } from './dto/eventos.dto';

@Injectable()
export class EventosService {
  constructor(
    private prisma: PrismaService,
    private materiaisService: MateriaisService,
  ) {}

  async create(dto: CreateEventoDto) {
    const { estruturas, ...eventoData } = dto;

    // Criar o evento
    const evento = await this.prisma.evento.create({
      data: {
        numero_os: eventoData.numero_os,
        fornecedor: eventoData.fornecedor,
        data_os: eventoData.data_os ? new Date(eventoData.data_os) : new Date(),
        nome_evento: eventoData.nome_evento,
        solicitante: eventoData.solicitante,
        data_evento: new Date(eventoData.data_evento),
        responsavel_evento: eventoData.responsavel_evento,
        local_evento: eventoData.local_evento,
        contato_responsavel: eventoData.contato_responsavel,
        horario_evento: eventoData.horario_evento,
        data_inicio_montagem: eventoData.data_inicio_montagem
          ? new Date(eventoData.data_inicio_montagem)
          : null,
        data_entrega_montagem: eventoData.data_entrega_montagem
          ? new Date(eventoData.data_entrega_montagem)
          : null,
        data_desmontagem: eventoData.data_desmontagem
          ? new Date(eventoData.data_desmontagem)
          : null,
        responsavel_os: eventoData.responsavel_os,
        contato_os: eventoData.contato_os,
        observacoes: eventoData.observacoes,
        status_viabilidade: 'PENDENTE',
      },
    });

    // Adicionar estruturas
    if (estruturas && estruturas.length > 0) {
      for (const est of estruturas) {
        await this.prisma.eventoEstrutura.create({
          data: {
            eventoId: evento.id,
            tipoEstruturaId: est.tipoEstruturaId,
            quantidade: est.quantidade || 1,
          },
        });
      }

      // Verificar viabilidade
      const dataInicio = evento.data_inicio_montagem || evento.data_evento;
      const dataFim = evento.data_desmontagem || evento.data_evento;

      const resultado = await this.materiaisService.verificarDisponibilidade(
        estruturas.map((e) => ({
          tipoEstruturaId: e.tipoEstruturaId,
          quantidade: e.quantidade || 1,
        })),
        dataInicio,
        dataFim,
        evento.id,
      );

      await this.prisma.evento.update({
        where: { id: evento.id },
        data: { status_viabilidade: resultado.viavel ? 'VIAVEL' : 'INVIAVEL' },
      });
    } else {
      // Sem estruturas = viável
      await this.prisma.evento.update({
        where: { id: evento.id },
        data: { status_viabilidade: 'VIAVEL' },
      });
    }

    return this.findOne(evento.id);
  }

  async findAll() {
    const eventos = await this.prisma.evento.findMany({
      orderBy: { data_evento: 'asc' },
      include: {
        estruturas: {
          include: {
            tipoEstrutura: true,
          },
        },
      },
    });

    // Para cada evento, calcular materiais necessários
    const eventosComMateriais = await Promise.all(
      eventos.map(async (evento) => {
        const materiais = await this.getMateriaisEvento(evento.id);
        return { ...evento, materiais };
      }),
    );

    return eventosComMateriais;
  }

  async findOne(id: number) {
    const evento = await this.prisma.evento.findUnique({
      where: { id },
      include: {
        estruturas: {
          include: {
            tipoEstrutura: true,
          },
        },
      },
    });

    if (!evento) {
      throw new NotFoundException(`Evento #${id} não encontrado`);
    }

    // Buscar materiais
    const materiais = await this.getMateriaisEvento(id);

    return { ...evento, materiais };
  }

  async update(id: number, dto: UpdateEventoDto) {
    await this.findOne(id);

    const { estruturas, ...eventoData } = dto;

    // Atualizar dados do evento
    const data: any = {};
    if (eventoData.numero_os !== undefined) data.numero_os = eventoData.numero_os;
    if (eventoData.fornecedor !== undefined) data.fornecedor = eventoData.fornecedor;
    if (eventoData.data_os) data.data_os = new Date(eventoData.data_os);
    if (eventoData.nome_evento !== undefined) data.nome_evento = eventoData.nome_evento;
    if (eventoData.solicitante !== undefined) data.solicitante = eventoData.solicitante;
    if (eventoData.data_evento) data.data_evento = new Date(eventoData.data_evento);
    if (eventoData.responsavel_evento !== undefined) data.responsavel_evento = eventoData.responsavel_evento;
    if (eventoData.local_evento !== undefined) data.local_evento = eventoData.local_evento;
    if (eventoData.contato_responsavel !== undefined) data.contato_responsavel = eventoData.contato_responsavel;
    if (eventoData.horario_evento !== undefined) data.horario_evento = eventoData.horario_evento;
    if (eventoData.data_inicio_montagem) data.data_inicio_montagem = new Date(eventoData.data_inicio_montagem);
    if (eventoData.data_entrega_montagem) data.data_entrega_montagem = new Date(eventoData.data_entrega_montagem);
    if (eventoData.data_desmontagem) data.data_desmontagem = new Date(eventoData.data_desmontagem);
    if (eventoData.responsavel_os !== undefined) data.responsavel_os = eventoData.responsavel_os;
    if (eventoData.contato_os !== undefined) data.contato_os = eventoData.contato_os;
    if (eventoData.observacoes !== undefined) data.observacoes = eventoData.observacoes;

    await this.prisma.evento.update({ where: { id }, data });

    // Se estruturas foram enviadas, atualizar
    if (estruturas !== undefined) {
      // Remover antigas
      await this.prisma.eventoEstrutura.deleteMany({
        where: { eventoId: id },
      });

      // Adicionar novas
      for (const est of estruturas) {
        await this.prisma.eventoEstrutura.create({
          data: {
            eventoId: id,
            tipoEstruturaId: est.tipoEstruturaId,
            quantidade: est.quantidade || 1,
          },
        });
      }

      // Recalcular viabilidade
      await this.materiaisService.recalcularViabilidadeEventos();
    }

    return this.findOne(id);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.evento.delete({ where: { id } });
  }

  // ==================== MÉTODOS AUXILIARES ====================

  async getMateriaisEvento(eventoId: number) {
    const estruturas = await this.prisma.eventoEstrutura.findMany({
      where: { eventoId },
    });

    if (estruturas.length === 0) return [];

    return this.materiaisService.calcularMateriaisParaEstruturas(
      estruturas.map((e) => ({
        tipoEstruturaId: e.tipoEstruturaId,
        quantidade: e.quantidade,
      })),
    );
  }

  async findEventosHoje() {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const amanha = new Date(hoje);
    amanha.setDate(amanha.getDate() + 1);

    const [montagens, eventos, desmontagens] = await Promise.all([
      this.prisma.evento.findMany({
        where: {
          OR: [
            { data_inicio_montagem: { gte: hoje, lt: amanha } },
            { data_entrega_montagem: { gte: hoje, lt: amanha } },
          ],
        },
        include: { estruturas: { include: { tipoEstrutura: true } } },
      }),
      this.prisma.evento.findMany({
        where: { data_evento: { gte: hoje, lt: amanha } },
        include: { estruturas: { include: { tipoEstrutura: true } } },
      }),
      this.prisma.evento.findMany({
        where: { data_desmontagem: { gte: hoje, lt: amanha } },
        include: { estruturas: { include: { tipoEstrutura: true } } },
      }),
    ]);

    return { montagens, eventos, desmontagens };
  }

  async findEventosPorMes(ano: number, mes: number) {
    const inicioMes = new Date(ano, mes - 1, 1);
    const fimMes = new Date(ano, mes, 0, 23, 59, 59);

    return this.prisma.evento.findMany({
      where: {
        OR: [
          { data_evento: { gte: inicioMes, lte: fimMes } },
          { data_inicio_montagem: { gte: inicioMes, lte: fimMes } },
          { data_desmontagem: { gte: inicioMes, lte: fimMes } },
        ],
      },
      include: { estruturas: { include: { tipoEstrutura: true } } },
      orderBy: { data_evento: 'asc' },
    });
  }

  // Verificar viabilidade antes de cadastrar
  async verificarViabilidade(dto: CreateEventoDto) {
    if (!dto.estruturas || dto.estruturas.length === 0) {
      return { viavel: true, indisponibilidades: [] };
    }

    const dataInicio = dto.data_inicio_montagem
      ? new Date(dto.data_inicio_montagem)
      : new Date(dto.data_evento);
    const dataFim = dto.data_desmontagem
      ? new Date(dto.data_desmontagem)
      : new Date(dto.data_evento);

    return this.materiaisService.verificarDisponibilidade(
      dto.estruturas.map((e) => ({
        tipoEstruturaId: e.tipoEstruturaId,
        quantidade: e.quantidade || 1,
      })),
      dataInicio,
      dataFim,
    );
  }
}
