import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { MateriaisService } from './materiais.service';
import { CreateMaterialDto, UpdateMaterialDto, AjustarEstoqueDto } from './dto/materiais.dto';

@ApiTags('materiais')
@Controller('materiais')
export class MateriaisController {
  constructor(private readonly materiaisService: MateriaisService) {}

  @Post()
  @ApiOperation({ summary: 'Criar novo material' })
  @ApiResponse({ status: 201, description: 'Material criado' })
  create(@Body() dto: CreateMaterialDto) {
    return this.materiaisService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os materiais' })
  findAll() {
    return this.materiaisService.findAll();
  }

  @Get('estoque')
  @ApiOperation({ summary: 'Listar estoque detalhado (com uso atual)' })
  getEstoque() {
    return this.materiaisService.getEstoqueDetalhado();
  }

  @Get('tipos-estrutura')
  @ApiOperation({ summary: 'Listar tipos de estrutura disponíveis' })
  getTiposEstrutura() {
    return this.materiaisService.getTiposEstrutura();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar material por ID' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.materiaisService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Atualizar material' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMaterialDto) {
    return this.materiaisService.update(id, dto);
  }

  @Patch(':id/ajustar')
  @ApiOperation({ summary: 'Ajustar quantidade do estoque' })
  ajustarEstoque(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AjustarEstoqueDto,
  ) {
    return this.materiaisService.ajustarEstoque(id, dto.quantidade);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remover material' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.materiaisService.remove(id);
  }
}
