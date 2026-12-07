import { query, withTransaction } from '../config/db.js';
import type { Ad, AdPackage, AdStatus, AdType, ArticleTranslation, PublicAd } from '../types/domain.js';

const SELECT_AD = `
  SELECT a.id, a.advertiser_id AS "advertiserId", u.name AS "advertiserName",
         a.package_id AS "packageId", p.name AS "packageName", p.duration_days AS "durationDays",
         a.type, a.title, a.content, a.english, a.image_url AS "imageUrl", a.status,
         a.reviewed_at AS "reviewedAt", a.created_at AS "createdAt",
         pay.amount::float8 AS amount, pay.card_last4 AS "cardLast4"
  FROM ads a
  JOIN users u ON u.id = a.advertiser_id
  JOIN ad_packages p ON p.id = a.package_id
  LEFT JOIN payments pay ON pay.ad_id = a.id`;

export const listPackages = () =>
  query<AdPackage>(
    `SELECT id, name, price::float8 AS price, duration_days AS "durationDays", description
     FROM ad_packages ORDER BY price`,
  );

export async function findPackageById(id: number): Promise<AdPackage | null> {
  const rows = await query<AdPackage>(
    `SELECT id, name, price::float8 AS price, duration_days AS "durationDays", description
     FROM ad_packages WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export interface AdInput {
  packageId: number;
  type: AdType;
  title: string;
  content: string;
  imageUrl: string | null;
  english?: ArticleTranslation | null | undefined;
}

// La transacción evita que quede una pauta registrada si falla el pago simulado.
export function createAdWithPayment(
  advertiserId: number,
  data: AdInput,
  amount: number,
  cardLast4: string,
): Promise<number> {
  return withTransaction(async (client) => {
    const { rows } = await client.query<{ id: number }>(
      `INSERT INTO ads (advertiser_id, package_id, type, title, content, image_url, english)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [advertiserId, data.packageId, data.type, data.title, data.content, data.imageUrl, data.english ?? null],
    );
    const adId = rows[0]!.id;
    await client.query('INSERT INTO payments (ad_id, amount, card_last4) VALUES ($1, $2, $3)', [
      adId,
      amount,
      cardLast4,
    ]);
    return adId;
  });
}

export async function findAdById(id: number): Promise<Ad | null> {
  const rows = await query<Ad>(`${SELECT_AD} WHERE a.id = $1`, [id]);
  return rows[0] ?? null;
}

export const listAdsByAdvertiser = (advertiserId: number) =>
  query<Ad>(`${SELECT_AD} WHERE a.advertiser_id = $1 ORDER BY a.created_at DESC`, [advertiserId]);

export const listPendingAds = () =>
  query<Ad>(`${SELECT_AD} WHERE a.status = 'pendiente' ORDER BY a.created_at`);

// La portada es pública: solo expone el contenido del anuncio, nunca los datos del pago ni del anunciante.
// La vigencia empieza con la aprobación para que la espera de la revisión no consuma días del paquete.
export const listApprovedAds = () =>
  query<PublicAd>(
    `SELECT a.id, u.name AS "advertiserName", a.type, a.title, a.content, a.english, a.image_url AS "imageUrl"
     FROM ads a
     JOIN users u ON u.id = a.advertiser_id
     JOIN ad_packages p ON p.id = a.package_id
     WHERE a.status = 'aprobada'
       AND a.reviewed_at + make_interval(days => p.duration_days) > now()
     ORDER BY a.reviewed_at DESC`,
  );

// El filtro por estado pendiente evita revisar dos veces el mismo anuncio, incluso con peticiones simultáneas.
export async function reviewAd(id: number, status: Exclude<AdStatus, 'pendiente'>, adminId: number): Promise<boolean> {
  const rows = await query<{ id: number }>(
    `UPDATE ads SET status = $2, reviewed_by = $3, reviewed_at = now()
     WHERE id = $1 AND status = 'pendiente' RETURNING id`,
    [id, status, adminId],
  );
  return rows.length > 0;
}
