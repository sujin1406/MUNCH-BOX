import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const { Pool } = pg;
const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const configuredUrl = process.env.SUPABASE_DB_URL;
const configuredCa = process.env.SUPABASE_DB_CA;

if (!configuredUrl || !configuredCa) {
  throw new Error('Set SUPABASE_DB_URL and SUPABASE_DB_CA in .env before starting MUNCHBOX.');
}

const databaseUrl = new URL(configuredUrl);
if (!['postgres:', 'postgresql:'].includes(databaseUrl.protocol) || !databaseUrl.hostname.includes('supabase')) {
  throw new Error('SUPABASE_DB_URL must point to a Supabase PostgreSQL database.');
}
databaseUrl.searchParams.delete('sslmode');
databaseUrl.searchParams.delete('sslrootcert');

const caPath = path.resolve(projectRoot, configuredCa);
if (!caPath.startsWith(projectRoot + path.sep)) throw new Error('SUPABASE_DB_CA must point inside the project folder.');
const ca = await readFile(caPath, 'utf8');

export const pool = new Pool({
  connectionString: databaseUrl.toString(),
  ssl: { ca, rejectUnauthorized: true },
  max: 5,
  application_name: 'munchbox-backend',
});

pool.on('error', (error) => console.error('Database connection error:', error.code || error.name));
