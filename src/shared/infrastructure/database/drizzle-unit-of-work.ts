import { Inject, Injectable } from '@nestjs/common';
import { TransactionContext, UnitOfWork } from '../../application/unit-of-work';
import { DATABASE } from './database.tokens';
import { Database } from './database.types';

@Injectable()
export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(@Inject(DATABASE) private readonly db: Database) {}

  transaction<T>(
    handler: (context: TransactionContext) => Promise<T>,
  ): Promise<T> {
    return this.db.transaction((tx) => handler({ db: tx }));
  }
}
