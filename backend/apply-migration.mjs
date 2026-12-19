import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Client } = pg;
const backendDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(backendDir, '..');
const migrationsDir = path.join(backendDir, 'supabase', 'migrations');
const configuredUrl = process.env.SUPABASE_DB_URL;
const configuredCaPath = process.env.SUPABASE_DB_CA;

if (!configuredUrl || !configuredCaPath) {
  console.error('Set SUPABASE_DB_URL and SUPABASE_DB_CA in .env, then run npm run db:setup.');
  process.exit(1);
}

let client;
try {
  const databaseUrl = new URL(configuredUrl);
  if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol) || !databaseUrl.hostname.includes('supabase')) throw new Error('Invalid database host');
  databaseUrl.searchParams.delete('sslmode');
  databaseUrl.searchParams.delete('sslrootcert');
  const caPath = path.resolve(projectRoot, configuredCaPath);
  if (!caPath.startsWith(projectRoot + path.sep)) throw new Error('Invalid certificate path');
  const ca = await readFile(caPath, 'utf8');
  client = new Client({ connectionString: databaseUrl.toString(), ssl: { ca, rejectUnauthorized: true }, application_name: 'munchbox-schema-setup' });
  await client.connect();
  await client.query(`create table if not exists public.schema_migrations (
    version text primary key, applied_at timestamptz not null default now()
  )`);
  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith('.sql')).sort();
  for (const file of files) {
    const { rowCount } = await client.query('select 1 from public.schema_migrations where version = $1', [file]);
    if (rowCount) continue;
    await client.query('begin');
    try {
      await client.query(await readFile(path.join(migrationsDir, file), 'utf8'));
      await client.query('insert into public.schema_migrations(version) values ($1)', [file]);
      await client.query('commit');
      console.log(`Applied ${file}`);
    } catch (error) {
      await client.query('rollback');
      throw error;
    }
  }
  console.log('MUNCHBOX Supabase migrations are up to date.');
} catch (error) {
  try { await client?.query('rollback'); } catch {}
  console.error('Could not apply MUNCHBOX migrations:', error.code || error.name);
  process.exitCode = 1;
} finally {
  await client?.end().catch(() => {});
}
