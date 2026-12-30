export type ISODateString = string;

export interface PageQuery {
  page?: number;
  pageSize?: number;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}
