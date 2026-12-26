import dotenv from 'dotenv';
import readline from 'node:readline/promises';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

dotenv.config();

// Applies ./drizzle migrations. Uses DATABASE_URL / POSTGRES_URL / SQL_* if set, otherwise asks for the connection string.
if (!process.env['DATABASE_URL'] && !process.env['POSTGRES_URL'] && !process.env['SQL_HOST']) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = (await rl.question('Paste your database connection string (starts with postgres://) and press Enter:\n> ')).trim();
  rl.close();
  if (!/^postgres(ql)?:\/\//.test(answer)) {
    console.error('That does not look like a connection string (it should start with postgres:// or postgresql://).');
    process.exit(1);
  }
  process.env['DATABASE_URL'] = answer;
}

const { db, pool, isDbConfigured } = await import('../src/db/index.ts');
if (!isDbConfigured || !pool) {
  console.error('No database configured.');
  process.exit(1);
}
try {
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('Migrations applied. Your database is ready.');
} catch (err) {
  console.error('Migration failed:', err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await pool.end();
}
