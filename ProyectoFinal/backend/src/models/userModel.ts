import { query, type Queryable } from '../config/db.js';
import type { Language, Role, User, UserCredentials } from '../types/domain.js';

const SELECT_USER = `
  SELECT u.id, u.name, u.email, r.name AS role, u.language,
         u.plan_id AS "planId", p.name AS "planName",
         CASE WHEN p.id IS NULL THEN 0 ELSE p.max_saved END AS "maxSaved",
         COALESCE(p.ad_free, false) AS "adFree", u.created_at AS "createdAt"
  FROM users u
  JOIN roles r ON r.id = u.role_id
  LEFT JOIN subscription_plans p ON p.id = u.plan_id`;

export async function findUserById(id: number): Promise<User | null> {
  const rows = await query<User>(`${SELECT_USER} WHERE u.id = $1`, [id]);
  return rows[0] ?? null;
}

export async function findCredentialsByEmail(email: string): Promise<UserCredentials | null> {
  const rows = await query<UserCredentials>(
    `SELECT u.id, u.name, u.email, r.name AS role, u.language, u.password_hash AS "passwordHash",
            u.plan_id AS "planId", p.name AS "planName",
            CASE WHEN p.id IS NULL THEN 0 ELSE p.max_saved END AS "maxSaved",
            COALESCE(p.ad_free, false) AS "adFree", u.created_at AS "createdAt"
     FROM users u
     JOIN roles r ON r.id = u.role_id
     LEFT JOIN subscription_plans p ON p.id = u.plan_id
     WHERE u.email = $1`,
    [email],
  );
  return rows[0] ?? null;
}

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  planId: number;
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
