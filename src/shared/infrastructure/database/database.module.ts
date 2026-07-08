import { Global, Module } from '@nestjs/common';
import { UNIT_OF_WORK } from '../../application/unit-of-work';
import { databasePoolProvider, databaseProvider } from './database.provider';
import { DATABASE } from './database.tokens';
import { DrizzleUnitOfWork } from './drizzle-unit-of-work';

@Global()
@Module({
  providers: [
    databasePoolProvider,
    databaseProvider,
    DrizzleUnitOfWork,
    {
      provide: UNIT_OF_WORK,
      useExisting: DrizzleUnitOfWork,
    },
  ],
  exports: [DATABASE, UNIT_OF_WORK],
})
export class DatabaseModule {}
