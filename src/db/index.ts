import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

export const isProdEnv = process.env['NODE_ENV'] === 'production';

export const isDbConfigured = Boolean(
  process.env['SQL_HOST'] && process.env['SQL_DB_NAME'] && process.env['SQL_USER'],
);

export class DatabaseUnavailableError extends Error {
  public readonly statusCode = 503;
  constructor(message = 'PostgreSQL database is not configured. Configure SQL_HOST, SQL_DB_NAME, SQL_USER, and SQL_PASSWORD.') {
    super(message);
    this.name = 'DatabaseUnavailableError';
  }
}

/**
 * Fails explicitly in production if PostgreSQL is not configured.
 * Never silently falls back to in-memory data in production.
 */
export function assertDbForWrite(): void {
  if (!isDbConfigured && isProdEnv) {
    throw new DatabaseUnavailableError();
  }
}

export function getPoolConfig() {
  if (!isDbConfigured) return null;
  return {
    host: process.env['SQL_HOST'],
    port: process.env['SQL_PORT'] ? Number(process.env['SQL_PORT']) : undefined,
    user: process.env['SQL_USER'],
    password: process.env['SQL_PASSWORD'],
    database: process.env['SQL_DB_NAME'],
    // Serverless: one connection per instance; put a pooler (e.g. Supabase pooler / PgBouncer) in front.
    max: Number(process.env['SQL_POOL_MAX']) || (process.env['VERCEL'] ? 1 : 10),
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: process.env['VERCEL'] ? 10000 : undefined,
    // 'true' = verify certificate; 'no-verify' = TLS without CA verification (needed for some managed poolers)
    ssl:
      process.env['SQL_SSL'] === 'true'
        ? { rejectUnauthorized: true }
        : process.env['SQL_SSL'] === 'no-verify'
          ? { rejectUnauthorized: false }
          : false,
  };
}

export const createPool = () => {
  const cfg = getPoolConfig();
  if (!cfg) return null;
  if (!global._postgresPool) {
    global._postgresPool = new Pool(cfg);
    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

let db: NodePgDatabase<typeof schema>;
const pool = createPool();

if (pool) {
  db = drizzle(pool, { schema });
} else {
  if (isProdEnv) {
    console.error(
      '[NavPal] FATAL: PostgreSQL environment variables (SQL_HOST, SQL_DB_NAME, SQL_USER) are missing in production. Refusing silent in-memory fallback.',
    );
  } else {
    console.warn(
      '[NavPal] Development mode: PostgreSQL env vars (SQL_HOST, SQL_DB_NAME, SQL_USER) are not set. Configure PostgreSQL for durable persistence.',
    );
  }
  db = new Proxy({} as NodePgDatabase<typeof schema>, {
    get: () => {
      throw new DatabaseUnavailableError();
    },
  });
}

export { db, pool };
