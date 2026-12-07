import { query } from '../config/db.js';
import type { Category, CategoryTranslation } from '../types/domain.js';

const SELECT_CATEGORY = `
  SELECT c.id, c.name, c.slug, c.description, c.english, COUNT(n.id)::int AS "newsCount"
  FROM categories c
  LEFT JOIN news n ON n.category_id = c.id`;

export const listCategories = () =>
  query<Category>(`${SELECT_CATEGORY} GROUP BY c.id ORDER BY c.name`);

export async function findCategoryById(id: number): Promise<Category | null> {
  const rows = await query<Category>(`${SELECT_CATEGORY} WHERE c.id = $1 GROUP BY c.id`, [id]);
  return rows[0] ?? null;
}

interface CategoryInput {
  name: string;
  slug: string;
  description: string | null;
  english?: CategoryTranslation | null | undefined;
}

export async function createCategory(data: CategoryInput): Promise<number> {
  const rows = await query<{ id: number }>(
    'INSERT INTO categories (name, slug, description, english) VALUES ($1, $2, $3, $4) RETURNING id',
    [data.name, data.slug, data.description, data.english ?? null],
  );
  return rows[0]!.id;
}

// Las ediciones que omiten english conservan la traducción guardada.
export async function updateCategory(id: number, data: CategoryInput): Promise<boolean> {
  const rows = await query<{ id: number }>(
    `UPDATE categories SET name = $2, slug = $3, description = $4,
                           english = CASE WHEN $5 THEN $6::jsonb ELSE english END
     WHERE id = $1 RETURNING id`,
    [id, data.name, data.slug, data.description, data.english !== undefined, data.english ?? null],
  );
  return rows.length > 0;
}

export async function deleteCategory(id: number): Promise<boolean> {
  const rows = await query<{ id: number }>('DELETE FROM categories WHERE id = $1 RETURNING id', [id]);
  return rows.length > 0;
}
