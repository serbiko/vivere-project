import { IsString, IsOptional, IsNotEmpty, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateMaterialDto {
  @ApiProperty({ description: 'Nome do material' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @IsString()
  nome: string;

  @ApiPropertyOptional({ description: 'Descrição do material' })
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiProperty({ description: 'Unidade de medida' })
  @IsNotEmpty({ message: 'Unidade é obrigatória' })
  @IsString()
  unidade: string;

  @ApiPropertyOptional({ description: 'Quantidade em estoque', default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantidade?: number;
}

export class UpdateMaterialDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descricao?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  unidade?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  @Min(0)
  quantidade?: number;
}

export class AjustarEstoqueDto {
  @ApiProperty({ description: 'Quantidade a ajustar (positivo = entrada, negativo = saída)' })
  @IsNumber()
  quantidade: number;
}
