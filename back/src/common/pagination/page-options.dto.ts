// back/src/common/pagination/page-options.dto.ts
import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';

// 정렬 순서를 위한 Enum 정의
export enum Order {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class PageOptionsDto {
  @ApiPropertyOptional({ enum: Order, default: Order.DESC, description: '정렬 기준' })
  @IsEnum(Order)
  @IsOptional()
  readonly order: Order = Order.DESC; // 기본값을 내림차순(최신순)으로 설정

  @ApiPropertyOptional({ minimum: 1, default: 1, description: '페이지 번호' })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  readonly page: number = 1;

  @ApiPropertyOptional({
    minimum: 1,
    maximum: 50,
    default: 10,
    description: '페이지당 항목 수',
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  readonly take: number = 10;

  get skip(): number {
    return (this.page - 1) * this.take;
  }
}