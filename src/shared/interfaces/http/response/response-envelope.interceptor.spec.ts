import { of } from 'rxjs';
import { ResponseEnvelopeInterceptor } from './response-envelope.interceptor';
import { PaginationMeta } from './response-envelope';

describe('ResponseEnvelopeInterceptor', () => {
  const interceptor = new ResponseEnvelopeInterceptor();

  const meta: PaginationMeta = {
    isFirstPage: true,
    isLastPage: true,
    currentPage: 1,
    previousPage: null,
    nextPage: null,
    pageCount: 1,
    totalCount: 1,
  };

  it('wraps a single response in data', (done) => {
    interceptor
      .intercept({} as never, {
        handle: () => of({ id: 'user-id' }),
      })
      .subscribe((response) => {
        expect(response).toEqual({
          data: {
            id: 'user-id',
          },
        });
        done();
      });
  });

  it('wraps a paginated result in data and meta', (done) => {
    interceptor
      .intercept({} as never, {
        handle: () =>
          of({
            items: [{ id: 'user-id' }],
            meta,
          }),
      })
      .subscribe((response) => {
        expect(response).toEqual({
          data: [{ id: 'user-id' }],
          meta,
        });
        done();
      });
  });

  it('does not wrap an existing envelope twice', (done) => {
    interceptor
      .intercept({} as never, {
        handle: () => of({ data: { id: 'user-id' } }),
      })
      .subscribe((response) => {
        expect(response).toEqual({
          data: {
            id: 'user-id',
          },
        });
        done();
      });
  });
});
