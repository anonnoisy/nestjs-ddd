import { Provider } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { ConfigService } from '../config/config.service';
import { DATABASE, DATABASE_POOL } from './database.tokens';

export const databasePoolProvider: Provider = {
  provide: DATABASE_POOL,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    return new Pool({
      connectionString: config.databaseUrl,
    });
  },
};

export const databaseProvider: Provider = {
  provide: DATABASE,
  inject: [DATABASE_POOL],
  useFactory: (pool: Pool) => {
    return drizzle({ client: pool });
  },
};
