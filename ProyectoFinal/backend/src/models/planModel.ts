import { query } from '../config/db.js';
import type { Plan } from '../types/domain.js';

const SELECT_PLAN = `
  SELECT id, name, price::float8 AS price, description,
         max_saved AS "maxSaved", ad_free AS "adFree"
  FROM subscription_plans`;

export const listPlans = () => query<Plan>(`${SELECT_PLAN} ORDER BY price`);

export async function findPlanById(id: number): Promise<Plan | null> {
  const rows = await query<Plan>(`${SELECT_PLAN} WHERE id = $1`, [id]);
  return rows[0] ?? null;
}
