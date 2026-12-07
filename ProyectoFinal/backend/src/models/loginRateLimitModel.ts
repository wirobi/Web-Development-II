import { query } from '../config/db.js';

export const LOGIN_LIMIT = 20;
const WINDOW_SECONDS = 15 * 60;

export async function recordLoginAttempt(clientKey: string): Promise<number> {
  // El incremento atómico comparte el cupo entre instancias de la API.
  const [window] = await query<{ attempts: number; retryAfter: number }>(
    `INSERT INTO login_rate_limits (client_key, attempts, expires_at)
     VALUES ($1, 1, now() + make_interval(secs => $2))
     ON CONFLICT (client_key) DO UPDATE SET
       attempts = CASE WHEN login_rate_limits.expires_at <= now() THEN 1
                       ELSE LEAST(login_rate_limits.attempts + 1, $3 + 1) END,
       expires_at = CASE WHEN login_rate_limits.expires_at <= now() THEN EXCLUDED.expires_at
                         ELSE login_rate_limits.expires_at END
     RETURNING attempts, GREATEST(1, CEIL(EXTRACT(EPOCH FROM expires_at - now())))::int AS "retryAfter"`,
    [clientKey, WINDOW_SECONDS, LOGIN_LIMIT],
  );
  if (!window) throw new Error('No se pudo registrar el intento de inicio de sesión');
  if (window.attempts === 1) {
    await query('DELETE FROM login_rate_limits WHERE expires_at <= now()');
  }
  return window.attempts > LOGIN_LIMIT ? window.retryAfter : 0;
}
