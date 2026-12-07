import { query, withTransaction, type Queryable } from '../config/db.js';
import { HttpError } from '../utils/httpError.js';
import type { Language, Plan, Role, SubscriptionPayment, User, UserCredentials } from '../types/domain.js';
import type { CardInput } from '../validators/commonValidators.js';
import { createSubscriptionPayment } from './planModel.js';

const USER_COLUMNS = `
  u.id, u.name, u.email, r.name AS role, u.language,
  u.plan_id AS "planId", p.name AS "planName",
  CASE WHEN p.id IS NULL THEN 0 ELSE p.max_saved END AS "maxSaved",
  COALESCE(p.ad_free, false) AS "adFree", u.created_at AS "createdAt"`;

const USER_JOINS = `
  FROM users u
  JOIN roles r ON r.id = u.role_id
  LEFT JOIN subscription_plans p ON p.id = u.plan_id`;

const SELECT_USER = `SELECT ${USER_COLUMNS} ${USER_JOINS}`;

export async function findUserById(id: number): Promise<User | null> {
  const rows = await query<User>(`${SELECT_USER} WHERE u.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
  const rows = await query<UserCredentials>(
    `SELECT ${USER_COLUMNS}, u.password_hash AS "passwordHash" ${USER_JOINS} WHERE u.email = $1`,
    [email],
  );
  return rows[0] ?? null;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  planId: number | null;
  language: Language;
}

export async function createUser(data: NewUser, db?: Queryable): Promise<number> {
  const rows = await query<{ id: number }>(
    `INSERT INTO users (name, email, password_hash, role_id, plan_id, language)
     SELECT $1, $2, $3, r.id, $5, $6 FROM roles r WHERE r.name = $4
     RETURNING id`,
    [data.name, data.email, data.passwordHash, data.role, data.planId, data.language],
    db,
  );
  return rows[0]!.id;
}

export const updateUserLanguage = (id: number, language: Language) =>
  query('UPDATE users SET language = $2 WHERE id = $1', [id, language]);

export interface PlanChange {
  user: User;
  payment: SubscriptionPayment | null;
}

// Bajar de plan exige que las guardadas quepan en el nuevo cupo. La fila se bloquea contra cambios en paralelo.
export async function updateUserPlan(userId: number, planId: number, card: CardInput | undefined): Promise<PlanChange> {
  const payment = await withTransaction(async (client) => {
    const { rows: current } = await client.query<{ planId: number | null; price: number }>(
      `SELECT u.plan_id AS "planId", COALESCE(p.price, 0)::float8 AS price
       FROM users u LEFT JOIN subscription_plans p ON p.id = u.plan_id
       WHERE u.id = $1 FOR UPDATE OF u`,
      [userId],
    );
    const { rows: plans } = await client.query<Pick<Plan, 'id' | 'name' | 'price' | 'maxSaved'>>(
      'SELECT id, name, price::float8 AS price, max_saved AS "maxSaved" FROM subscription_plans WHERE id = $1',
      [planId],
    );
    const plan = plans[0];
    if (!plan) throw new HttpError(400, 'El plan elegido no existe');
    if (current[0]!.planId === plan.id) throw new HttpError(409, `Ya tienes el plan ${plan.name}`);

    if (plan.price > current[0]!.price) {
      if (!card) throw new HttpError(400, 'Datos de entrada inválidos', { card: ['Ingresa los datos de la tarjeta para pagar el plan'] });
      await client.query('UPDATE users SET plan_id = $2 WHERE id = $1', [userId, planId]);
      return createSubscriptionPayment(client, userId, plan, card.number.slice(-4));
    }

    if (plan.maxSaved !== null) {
      const { rows } = await client.query<{ total: number }>('SELECT count(*)::int AS total FROM saved_news WHERE user_id = $1', [userId]);
      const total = rows[0]!.total;
      if (total > plan.maxSaved) {
        const limit = plan.maxSaved === 0 ? 'no permite guardar noticias' : `permite ${plan.maxSaved}`;
        throw new HttpError(409, `Tienes ${total} ${total === 1 ? 'noticia guardada' : 'noticias guardadas'} y el plan ${plan.name} ${limit}. Quita las que sobren antes de cambiar.`);
      }
    }
    await client.query('UPDATE users SET plan_id = $2 WHERE id = $1', [userId, planId]);
    return null;
  });
  return { user: (await findUserById(userId))!, payment };
}
