import { IsString, IsOptional, IsDateString, IsNotEmpty, IsArray, ValidateNested, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

// DTO para estrutura do evento
export class EstruturaEventoDto {
  @ApiProperty({ description: 'ID do tipo de estrutura' })
  @IsNumber()
  tipoEstruturaId: number;

  @ApiPropertyOptional({ description: 'Quantidade desta estrutura', default: 1 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  quantidade?: number;
}

export class CreateEventoDto {
  // Dados Básicos da O.S
  @ApiPropertyOptional({ description: 'Número da O.S (ex: OS 001 (VE))' })
  @IsOptional()
  @IsString()
  numero_os?: string;

  @ApiPropertyOptional({ description: 'Fornecedor' })
  @IsOptional()
  @IsString()
  fornecedor?: string;

  @ApiPropertyOptional({ description: 'Data da O.S' })
  @IsOptional()
  @IsDateString()
  data_os?: string;

  // Dados do Evento
  @ApiProperty({ description: 'Nome do evento' })
  @IsNotEmpty({ message: 'Nome do evento é obrigatório' })
  @IsString()
  nome_evento: string;

  @ApiPropertyOptional({ description: 'Solicitante (Secretaria/Prefeitura)' })
  @IsOptional()
  @IsString()
  solicitante?: string;

  @ApiProperty({ description: 'Data do evento' })
  @IsNotEmpty({ message: 'Data do evento é obrigatória' })
  @IsDateString()
  data_evento: string;

  @ApiPropertyOptional({ description: 'Responsável pelo evento' })
  @IsOptional()
  @IsString()
  responsavel_evento?: string;

  @ApiPropertyOptional({ description: 'Local do evento' })
  @IsOptional()
  @IsString()
  local_evento?: string;

  @ApiPropertyOptional({ description: 'Contato do responsável' })
  @IsOptional()
  @IsString()
  contato_responsavel?: string;

  @ApiPropertyOptional({ description: 'Horário do evento' })
  @IsOptional()
  @IsString()
  horario_evento?: string;

  // Montagem e Desmontagem
  @ApiPropertyOptional({ description: 'Data/hora início montagem' })
  @IsOptional()
  @IsDateString()
  data_inicio_montagem?: string;

  @ApiPropertyOptional({ description: 'Data/hora entrega montagem' })
  @IsOptional()
  @IsDateString()
  data_entrega_montagem?: string;

  @ApiPropertyOptional({ description: 'Data/hora desmontagem' })
  @IsOptional()
  @IsDateString()
  data_desmontagem?: string;

  // Responsável Vivere
  @ApiPropertyOptional({ description: 'Responsável Vivere pela O.S' })
  @IsOptional()
  @IsString()
  responsavel_os?: string;

  @ApiPropertyOptional({ description: 'Contato do responsável Vivere' })
  @IsOptional()
  @IsString()
  contato_os?: string;

  // Observações
  @ApiPropertyOptional({ description: 'Observações' })
  @IsOptional()
  @IsString()
  observacoes?: string;

  // Estruturas
  @ApiPropertyOptional({ description: 'Estruturas do evento', type: [EstruturaEventoDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EstruturaEventoDto)
  estruturas?: EstruturaEventoDto[];
}

export class UpdateEventoDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  numero_os?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  fornecedor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  data_os?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome_evento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  solicitante?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  data_evento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  responsavel_evento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  local_evento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contato_responsavel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  horario_evento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  data_inicio_montagem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  data_entrega_montagem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  data_desmontagem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  responsavel_os?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  contato_os?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observacoes?: string;

  @ApiPropertyOptional({ type: [EstruturaEventoDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EstruturaEventoDto)
  estruturas?: EstruturaEventoDto[];
}
