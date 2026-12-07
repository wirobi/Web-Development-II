import { readFile } from 'node:fs/promises';
import { hash } from 'bcrypt';
import pg from 'pg';

const { DEMO_DATABASE_URL, DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } = process.env;
const url = DEMO_DATABASE_URL ? new URL(DEMO_DATABASE_URL) : null;
if (!url || url.protocol !== 'postgresql:' || !url.hostname.endsWith('.neon.tech') || url.pathname !== '/globalnews_demo') {
  throw new Error('Usa la URL directa de Neon para una base nueva llamada globalnews_demo.');
}
if (url.hostname.includes('-pooler.')) throw new Error('La inicialización requiere el endpoint directo de Neon.');
if (!DEMO_ADMIN_EMAIL || !/^\S+@\S+\.\S+$/.test(DEMO_ADMIN_EMAIL) || DEMO_ADMIN_EMAIL.length > 150) {
  throw new Error('Proporciona un correo válido para el administrador.');
}
if (!DEMO_ADMIN_PASSWORD || Buffer.byteLength(DEMO_ADMIN_PASSWORD) < 16 || Buffer.byteLength(DEMO_ADMIN_PASSWORD) > 72) {
  throw new Error('Proporciona una contraseña de administrador de 16 a 72 bytes.');
}
url.searchParams.set('sslmode', 'verify-full');
const client = new pg.Client({ connectionString: url.href, enableChannelBinding: true, connectionTimeoutMillis: 8000 });
const sql = (file) => readFile(new URL('../database/' + file, import.meta.url), 'utf8');
try {
  await client.connect();
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(621, 6)');
  await client.query('SET LOCAL search_path TO public');
  const { rowCount } = await client.query("SELECT 1 FROM pg_tables WHERE schemaname = 'public' LIMIT 1");
  if (rowCount) throw new Error('La base ya contiene tablas. Usa una base dedicada vacía.');
  await client.query(await sql('schema.sql'));
  await client.query("INSERT INTO roles (name) VALUES ('cliente'), ('publicitario'), ('admin')");
  await client.query(
    "INSERT INTO users (name, email, password_hash, role_id) SELECT 'Administración GlobalNews', $1, $2, id FROM roles WHERE name = 'admin'",
    [DEMO_ADMIN_EMAIL.trim().toLowerCase(), await hash(DEMO_ADMIN_PASSWORD, 10)],
  );
  await client.query(await sql('seed-demo.sql'));
  await client.query('COMMIT');
  console.log('Base de demostración inicializada con datos ficticios y una cuenta administrativa privada.');
} catch (error) {
  await client.query('ROLLBACK').catch(() => undefined);
  console.error('No se inicializó la base de demostración. Causa:', error instanceof Error && 'code' in error ? error.code : error.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
