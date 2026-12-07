import { query, type Queryable } from '../config/db.js';
import type { Plan, SubscriptionPayment } from '../types/domain.js';

const SELECT_PLAN = `
  SELECT id, name, price::float8 AS price, description,
         max_saved AS "maxSaved", ad_free AS "adFree"
  FROM subscription_plans`;

export const listPlans = () => query<Plan>(`${SELECT_PLAN} ORDER BY price`);

export async function findPlanById(id: number): Promise<Plan | null> {
  const rows = await query<Plan>(`${SELECT_PLAN} WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

const SELECT_PAYMENT = `
  SELECT sp.id, p.name AS "planName", sp.amount::float8 AS amount,
         sp.card_last4 AS "cardLast4", sp.paid_at AS "paidAt"
  FROM subscription_payments sp
  JOIN subscription_plans p ON p.id = sp.plan_id`;

export async function createSubscriptionPayment(
  db: Queryable,
  userId: number,
  plan: Pick<Plan, 'id' | 'price'>,
  cardLast4: string,
): Promise<SubscriptionPayment> {
  const rows = await query<{ id: number }>(
    'INSERT INTO subscription_payments (user_id, plan_id, amount, card_last4) VALUES ($1, $2, $3, $4) RETURNING id',
    [userId, plan.id, plan.price, cardLast4],
    db,
  );
  const payments = await query<SubscriptionPayment>(`${SELECT_PAYMENT} WHERE sp.id = $1`, [rows[0]!.id], db);
  return payments[0]!;
}

export const listSubscriptionPayments = (userId: number) =>
  query<SubscriptionPayment>(`${SELECT_PAYMENT} WHERE sp.user_id = $1 ORDER BY sp.paid_at DESC, sp.id DESC`, [userId]);
