import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { EventosService } from './eventos.service';
import { CreateEventoDto, UpdateEventoDto } from './dto/eventos.dto';

@ApiTags('eventos')
@Controller('eventos')
export class EventosController {
  constructor(private readonly eventosService: EventosService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo evento' })
  @ApiResponse({ status: 201, description: 'Evento criado' })
  create(@Body() dto: CreateEventoDto) {
    return this.eventosService.create(dto);
  }

  @Post('verificar-viabilidade')
  @ApiOperation({ summary: 'Verificar viabilidade antes de cadastrar' })
  verificarViabilidade(@Body() dto: CreateEventoDto) {
    return this.eventosService.verificarViabilidade(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os eventos' })
  findAll() {
    return this.eventosService.findAll();
  }

  @Get('hoje')
  @ApiOperation({ summary: 'Buscar eventos do dia' })
  findEventosHoje() {
    return this.eventosService.findEventosHoje();
  }

  @Get('mes')
  @ApiOperation({ summary: 'Buscar eventos por mês' })
  @ApiQuery({ name: 'ano', required: true, type: Number })
  @ApiQuery({ name: 'mes', required: true, type: Number })
  findEventosPorMes(
    @Query('ano', ParseIntPipe) ano: number,
    @Query('mes', ParseIntPipe) mes: number,
  ) {
    return this.eventosService.findEventosPorMes(ano, mes);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar evento por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.eventosService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar evento' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEventoDto) {
    return this.eventosService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover evento' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.eventosService.remove(id);
  }
}
