import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { env } from './env.js';

const cloudUrl = env.DATABASE_URL ? new URL(env.DATABASE_URL) : null;
// La URL puede venir con sslmode=require. verify-full exige verificar también el servidor.
cloudUrl?.searchParams.set('sslmode', 'verify-full');
export const pool = cloudUrl
  ? new Pool({ connectionString: cloudUrl.href, max: 5, connectionTimeoutMillis: 8000, enableChannelBinding: true })
  : new Pool({
      host: env.DB_HOST,
      port: env.DB_PORT,
      database: env.DB_NAME,
      user: env.DB_USER,
      password: env.DB_PASSWORD,
    });

// Sin este listener, la caída de una conexión inactiva emitiría un error no manejado y detendría el proceso.
pool.on('error', (error) => {
  console.error('Error en una conexión inactiva de PostgreSQL:', error.message);
});

// Permite que los modelos reciban el pool o un cliente de transacción indistintamente.
export interface Queryable {
  query<R extends QueryResultRow>(text: string, values?: unknown[]): Promise<QueryResult<R>>;
}

export async function query<T extends object>(
  sql: string,
  params: unknown[] = [],
  db: Queryable = pool,
): Promise<T[]> {
  const result = await db.query<T & QueryResultRow>(sql, params);
  return result.rows;
}

export async function withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    client.release();
    return result;
  } catch (error) {
    // Si el ROLLBACK también falla, la conexión está rota: se descarta del pool y se conserva el error original.
    try {
      await client.query('ROLLBACK');
      client.release();
    } catch (rollbackError) {
      client.release(rollbackError instanceof Error ? rollbackError : true);
    }
    throw error;
  }
}
