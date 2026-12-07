import { query, withTransaction } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import type { News } from '../types/domain.js';
import { SELECT_NEWS } from './newsModel.js';

export const listSavedNews = (userId: number) =>
  query<News>(
    `${SELECT_NEWS}
     JOIN saved_news s ON s.news_id = n.id
     WHERE s.user_id = $1
     ORDER BY s.created_at DESC`,
    [userId],
  );

// El bloqueo por lector impide que dos solicitudes superen el cupo al comprobarlo en paralelo.
export function saveNewsForUser(userId: number, newsId: number): Promise<void> {
  return withTransaction(async (client) => {
    const { rows: plan } = await client.query<{ maxSaved: number | null; planName: string | null }>(
      `SELECT CASE WHEN p.id IS NULL THEN 0 ELSE p.max_saved END AS "maxSaved", p.name AS "planName"
       FROM users u LEFT JOIN subscription_plans p ON p.id = u.plan_id
       WHERE u.id = $1 FOR UPDATE OF u`,
      [userId],
    );
    const current = plan[0];
    if (!current) throw new HttpError(401, 'Tu sesión ya no es válida');
    if (current.maxSaved === 0) {
      throw new HttpError(403, `El plan ${current.planName ?? 'actual'} no incluye guardar noticias. Mejora a Pro o Max.`);
    }

    const { rows: news } = await client.query('SELECT 1 FROM news WHERE id = $1', [newsId]);
    if (news.length === 0) throw new HttpError(404, 'La noticia no existe');

    const { rows: already } = await client.query('SELECT 1 FROM saved_news WHERE user_id = $1 AND news_id = $2', [userId, newsId]);
    // Un reintento de guardado sigue siendo válido aunque el lector ya alcanzó el cupo.
    if (already.length > 0) return;

    if (current.maxSaved !== null) {
      const { rows } = await client.query<{ total: number }>('SELECT count(*)::int AS total FROM saved_news WHERE user_id = $1', [userId]);
      if (rows[0]!.total >= current.maxSaved) {
        throw new HttpError(409, `Llegaste al límite de ${current.maxSaved} noticias guardadas de tu plan. Quita una o mejora a Max.`);
      }
    }
    await client.query('INSERT INTO saved_news (user_id, news_id) VALUES ($1, $2)', [userId, newsId]);
  });
}

export async function removeSavedNews(userId: number, newsId: number): Promise<void> {
  await query('DELETE FROM saved_news WHERE user_id = $1 AND news_id = $2', [userId, newsId]);
}
