import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class MonthlySummaryQueryDto {
  @ApiPropertyOptional({ example: 8, minimum: 1, maximum: 12, description: 'Padrão: mês atual' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month?: number;

  @ApiPropertyOptional({ example: 2026, description: 'Padrão: ano atual' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  year?: number;
}
