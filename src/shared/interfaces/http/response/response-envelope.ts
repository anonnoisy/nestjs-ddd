export interface PaginationMeta {
  isFirstPage: boolean;
  isLastPage: boolean;
  currentPage: number;
  previousPage: number | null;
  nextPage: number | null;
  pageCount: number;
  totalCount: number;
}

export interface ResponseEnvelope<TData> {
  data: TData;
}

export interface PaginatedResponseEnvelope<TData> extends ResponseEnvelope<
  TData[]
> {
  meta: PaginationMeta;
}

export interface PaginatedResult<TData> {
  items: TData[];
  meta: PaginationMeta;
}

export function paginated<TData>(
  items: TData[],
  meta: PaginationMeta,
): PaginatedResult<TData> {
  return {
    items,
    meta,
  };
}
