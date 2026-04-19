export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageMeta {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface PageData<T> {
  data: T[];
  meta: PageMeta;
}

export interface PageOptions {
  page: number;
  take?: number;
}
