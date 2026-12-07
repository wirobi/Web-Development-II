import type { PoolClient } from 'pg';
import { query, withTransaction } from '../config/db.js';
import type { News, NewsTranslation } from '../types/domain.js';

export const SELECT_NEWS = `
  SELECT n.id, n.title, n.content, n.english, n.image_url AS "imageUrl",
         n.category_id AS "categoryId", c.name AS "categoryName", c.slug AS "categorySlug",
         c.english->>'name' AS "categoryNameEn",
         n.author_id AS "authorId", u.name AS "authorName",
         n.latitude::float8 AS latitude, n.longitude::float8 AS longitude,
         n.location_name AS "locationName",
         ARRAY(SELECT k.name FROM news_keywords nk JOIN keywords k ON k.id = nk.keyword_id
               WHERE nk.news_id = n.id ORDER BY k.name) AS keywords,
         n.created_at AS "createdAt", n.updated_at AS "updatedAt"
  FROM news n
  JOIN categories c ON c.id = n.category_id
  JOIN users u ON u.id = n.author_id`;

export interface NewsFilters {
  q?: string | undefined;
  category?: string | undefined;
  limit: number;
}

// Escapa los comodines de LIKE para que % y _ se busquen como texto literal.
const toPattern = (text: string) => `%${text.replace(/[\\%_]/g, '\\$&')}%`;

// Busca en ambas versiones para que una consulta siga funcionando al cambiar de idioma.
export function listNews(filters: NewsFilters): Promise<News[]> {
  return query<News>(
    `${SELECT_NEWS}
     WHERE ($1::text IS NULL OR EXISTS (
       SELECT 1 FROM (
         VALUES (n.title), (n.content), (n.location_name), (c.name), (c.english->>'name'),
                (n.english->>'title'), (n.english->>'content'), (n.english->>'locationName')
         UNION ALL
         SELECT jsonb_array_elements_text(NULLIF(n.english->'keywords', 'null'::jsonb))
         UNION ALL
         SELECT k.name FROM news_keywords nk JOIN keywords k ON k.id = nk.keyword_id
         WHERE nk.news_id = n.id
       ) AS searchable(word)
       WHERE translate(normalize(lower(word)), 'áéíóúü', 'aeiouu')
         LIKE translate(normalize(lower($1)), 'áéíóúü', 'aeiouu')
     ))
       AND ($2::text IS NULL OR c.slug = $2)
     ORDER BY n.created_at DESC
     LIMIT $3`,
    [filters.q ? toPattern(filters.q) : null, filters.category || null, filters.limit],
  );
}

export async function findNewsById(id: number): Promise<News | null> {
  const rows = await query<News>(`${SELECT_NEWS} WHERE n.id = $1`, [id]);
  return rows[0] ?? null;
}

export interface NewsInput {
  title: string;
  content: string;
  imageUrl: string | null;
  categoryId: number;
  latitude: number | null;
  longitude: number | null;
  locationName: string | null;
  keywords: string[];
  english?: NewsTranslation | null | undefined;
}

// El DO UPDATE permite recuperar con RETURNING los identificadores de las palabras que ya existían.
async function saveKeywords(client: PoolClient, newsId: number, keywords: string[]): Promise<void> {
  await client.query('DELETE FROM news_keywords WHERE news_id = $1', [newsId]);
  if (keywords.length === 0) return;
  await client.query(
    `WITH ids AS (
       INSERT INTO keywords (name) SELECT unnest($2::text[])
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id)
     INSERT INTO news_keywords (news_id, keyword_id) SELECT $1, id FROM ids`,
    [newsId, keywords],
  );
}

export function createNews(authorId: number, data: NewsInput): Promise<number> {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO news (title, content, image_url, category_id, author_id, latitude, longitude, location_name, english)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING id`,
      [data.title, data.content, data.imageUrl, data.categoryId, authorId, data.latitude, data.longitude, data.locationName, data.english ?? null],
    );
    const id = rows[0]!.id;
    await saveKeywords(client, id, data.keywords);
    return id;
  });
}

// Omitir english conserva la traducción de una edición anterior. Enviar null la elimina.
export function updateNews(id: number, data: NewsInput): Promise<boolean> {
  return withTransaction(async (client) => {
    const { rowCount } = await client.query(
      `UPDATE news SET title = $2, content = $3, image_url = $4, category_id = $5,
                       latitude = $6, longitude = $7, location_name = $8, updated_at = now(),
                       english = CASE WHEN $9 THEN $10::jsonb ELSE english END
       WHERE id = $1`,
      [id, data.title, data.content, data.imageUrl, data.categoryId, data.latitude, data.longitude, data.locationName, data.english !== undefined, data.english ?? null],
    );
    if (!rowCount) return false;
    await saveKeywords(client, id, data.keywords);
    return true;
  });
}

export async function deleteNews(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>('DELETE FROM news WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}
