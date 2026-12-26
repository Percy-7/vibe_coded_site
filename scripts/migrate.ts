import dotenv from 'dotenv';
dotenv.config();
import { migrate } from 'drizzle-orm/node-postgres/migrator';

// Applies ./drizzle migrations to the database from DATABASE_URL / POSTGRES_URL or SQL_* env vars.
const { db, pool, isDbConfigured } = await import('../src/db/index.ts');
if (!isDbConfigured || !pool) {
  console.error('No database configured. Set DATABASE_URL (or SQL_HOST/SQL_DB_NAME/SQL_USER/SQL_PASSWORD).');
  process.exit(1);
}
await migrate(db, { migrationsFolder: './drizzle' });
console.log('Migrations applied.');
await pool.end();
