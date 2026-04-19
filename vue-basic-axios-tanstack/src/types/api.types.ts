// src/types/api.types.ts
export interface PageOptionsDto {
  page?: number;
  take?: number;
  order?: 'ASC' | 'DESC';
}

export interface PageMetaDto {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PageDto<T> {
  data: T[];
  meta: PageMetaDto;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error: string;
}