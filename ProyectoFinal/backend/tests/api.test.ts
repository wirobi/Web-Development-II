import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import { after, before, describe, test } from 'node:test';
import 'dotenv/config';

if (process.env['DATABASE_URL'] || !process.env['DB_NAME']?.endsWith('_test')) {
  console.error('Define DB_NAME con una base terminada en _test y deja DATABASE_URL sin definir.');
  process.exit(1);
}

const { app } = await import('../src/app.js');
const { pool } = await import('../src/config/db.js');
const { LOGIN_LIMIT } = await import('../src/models/loginRateLimitModel.js');

import type { AdPackage, Category, News, Plan, User } from '../src/types/domain.js';

interface AdRef {
  id: number;
}

interface ApiError {
  error: { message: string; details: Record<string, string[]> };
}

let server: Server;
let base = '';
const run = Date.now();

class Session {
  cookie = '';

  async call<T = ApiError>(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
    const res = await fetch(base + path, {
      method,
      headers: {
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        ...(this.cookie ? { Cookie: this.cookie } : {}),
        ...headers,
      },
      body: typeof body === 'string' ? body : body === undefined ? null : JSON.stringify(body),
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) this.cookie = setCookie.split(';')[0]!;
    const text = await res.text();
    const data = (text ? JSON.parse(text) : null) as T;
    return { status: res.status, data, setCookie, retryAfter: res.headers.get('retry-after') };
  }
}

const PASSWORD = 'Admin123!';
const admin = new Session();
const reader = new Session();
const advertiser = new Session();
const anonymous = new Session();
const plans: Record<string, number> = {};
const card = { holder: 'Ana Prueba', number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123' };
let categoryId = 0;
let newsId = 0;

before(async () => {
  await pool.query('DELETE FROM login_rate_limits');
  server = app.listen(0);
  await new Promise<void>((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;

  const { data } = await anonymous.call<{ plans: Plan[] }>('GET', '/plans');
  for (const plan of data.plans) plans[plan.name] = plan.id;
  await admin.call('POST', '/auth/login', { email: 'admin@globalnews.com', password: PASSWORD });
});

after(async () => {
  server.close();
  await pool.end();
});

describe('Errores generales', () => {
  test('ruta inexistente responde 404 en JSON', async () => {
    const res = await anonymous.call('GET', '/no-existe');
    assert.equal(res.status, 404);
    assert.ok(res.data.error.message);
  });

  test('JSON mal formado responde 400 sin tumbar el servidor', async () => {
    const res = await anonymous.call('POST', '/auth/login', '{"email":');
    assert.equal(res.status, 400);
    assert.equal((await anonymous.call('GET', '/health')).status, 200);
  });

  test('identificador no numérico o fuera de rango responde 400', async () => {
    assert.equal((await anonymous.call('GET', '/news/abc')).status, 400);
    assert.equal((await anonymous.call('GET', '/news/99999999999')).status, 400);
    const body = { name: 'Rango', email: `rango${run}@prueba.com`, password: 'Clave1234', role: 'cliente', planId: 99999999999 };
    assert.equal((await anonymous.call('POST', '/auth/register', body)).status, 400);
  });

  test('los mensajes se traducen con Accept-Language: en', async () => {
    const res = await anonymous.call('GET', '/auth/me', undefined, { 'Accept-Language': 'en' });
    assert.equal(res.status, 401);
    assert.doesNotMatch(res.data.error.message, /sesión/);
  });
});

describe('Autenticación y planes', () => {
  test('hay tres planes: Free, Pro y Max', () => {
    assert.deepEqual(Object.keys(plans).sort(), ['Free', 'Max', 'Pro']);
  });

  test('el registro valida campos y no permite crear administradores', async () => {
    const res = await anonymous.call('POST', '/auth/register', {
      name: 'X', email: 'no-es-correo', password: 'corta', role: 'admin', planId: plans['Free'],
    });
    assert.equal(res.status, 400);
    for (const field of ['name', 'email', 'password', 'role']) assert.ok(res.data.error.details[field], field);
  });

  test('un plan de pago exige tarjeta y no crea la cuenta sin ella', async () => {
    const email = `sinpago${run}@prueba.com`;
    const res = await anonymous.call('POST', '/auth/register', { name: 'Sin Pago', email, password: 'Clave1234', role: 'cliente', planId: plans['Pro'] });
    assert.equal(res.status, 400);
    assert.ok(res.data.error.details['card']);
    const expired = await anonymous.call('POST', '/auth/register', {
      name: 'Sin Pago', email, password: 'Clave1234', role: 'cliente', planId: plans['Pro'], card: { ...card, expiry: '01/20' },
    });
    assert.deepEqual(expired.data.error.details['card.expiry'], ['La tarjeta está vencida']);
    const { rows } = await pool.query('SELECT 1 FROM users WHERE email = $1', [email]);
    assert.equal(rows.length, 0);
    assert.equal((await anonymous.call('POST', '/auth/register', { name: 'Sin Plan', email, password: 'Clave1234', role: 'cliente' })).status, 400);
  });

  test('registro correcto crea la sesión en una cookie httpOnly y no devuelve el hash', async () => {
    const res = await reader.call<{ user: User; payment: { amount: number; cardLast4: string; planName: string } }>('POST', '/auth/register', {
      name: 'Lectora Prueba', email: `lectora${run}@prueba.com`, password: 'Clave1234', role: 'cliente', planId: plans['Pro'], card,
    });
    assert.equal(res.status, 201);
    assert.deepEqual([res.data.payment.planName, res.data.payment.amount, res.data.payment.cardLast4], ['Pro', 4.99, '1111']);
    assert.equal(JSON.stringify(res.data).includes('4111111111111111'), false);
    assert.match(res.setCookie ?? '', /HttpOnly/i);
    assert.equal(res.data.user.role, 'cliente');
    assert.equal(res.data.user.language, 'es');
    assert.equal(JSON.stringify(res.data).includes('password'), false);
  });

  test('el idioma de la cuenta se cambia solo con sesión y acepta es o en', async () => {
    assert.equal((await anonymous.call('PATCH', '/auth/language', { language: 'en' })).status, 401);
    assert.equal((await reader.call('PATCH', '/auth/language', { language: 'fr' })).status, 400);
    const res = await reader.call<{ user: User }>('PATCH', '/auth/language', { language: 'en' });
    assert.equal(res.status, 200);
    assert.equal(res.data.user.language, 'en');
  });

  test('correo demasiado largo responde 400 y no 500', async () => {
    const res = await anonymous.call('POST', '/auth/register', {
      name: 'Largo', email: `${'a'.repeat(150)}@prueba.com`, password: 'Clave1234', role: 'cliente', planId: plans['Free'],
    });
    assert.equal(res.status, 400);
    assert.ok(res.data.error.details['email']);
  });

  test('correo repetido responde 409 y plan inexistente 400', async () => {
    const body = { name: 'Otra', email: `lectora${run}@prueba.com`, password: 'Clave1234', role: 'cliente', planId: plans['Free'] };
    assert.equal((await anonymous.call('POST', '/auth/register', body)).status, 409);
    assert.equal((await anonymous.call('POST', '/auth/register', { ...body, email: `x${run}@p.com`, planId: 9999 })).status, 400);
  });

  test('login incorrecto responde 401 y /me sin sesión 401', async () => {
    assert.equal((await anonymous.call('POST', '/auth/login', { email: 'admin@globalnews.com', password: 'mala' })).status, 401);
    assert.equal((await anonymous.call('GET', '/auth/me')).status, 401);
  });

  test('cookie manipulada se rechaza con 401', async () => {
    const forged = new Session();
    forged.cookie = 'token=eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiYWRtaW4iLCJzdWIiOiIxIn0.firma-falsa';
    assert.equal((await forged.call('GET', '/auth/me')).status, 401);
  });

  test('logout borra la sesión', async () => {
    const temp = new Session();
    await temp.call('POST', '/auth/login', { email: 'lector@globalnews.com', password: PASSWORD });
    assert.equal((await temp.call('GET', '/auth/me')).status, 200);
    const res = await temp.call('POST', '/auth/logout');
    assert.equal(res.status, 204);
    assert.match(res.setCookie ?? '', /token=;/);
  });
});

describe('Categorías (CRUD del administrador)', () => {
  test('un lector no puede crear categorías (403) y un visitante tampoco (401)', async () => {
    assert.equal((await reader.call('POST', '/categories', { name: 'Ciencia' })).status, 403);
    assert.equal((await anonymous.call('POST', '/categories', { name: 'Ciencia' })).status, 401);
  });

  test('crear, editar y rechazar duplicados', async () => {
    const created = await admin.call<{ category: Category }>('POST', '/categories', { name: `Prueba ${run}`, description: 'Temporal' });
    assert.equal(created.status, 201);
    categoryId = created.data.category.id;

    const updated = await admin.call<{ category: Category }>('PUT', `/categories/${categoryId}`, { name: `Prueba editada ${run}` });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.category.name, `Prueba editada ${run}`);

    assert.equal((await admin.call('POST', '/categories', { name: `Prueba editada ${run}` })).status, 409);
    assert.equal((await admin.call('PUT', '/categories/999999', { name: 'Nada' })).status, 404);
    assert.equal((await admin.call('POST', '/categories', { name: '!!!' })).status, 400);
  });
});

describe('Noticias (CRUD, búsqueda y filtros)', () => {
  const body = () => ({
    title: `Noticia de prueba ${run}`,
    content: 'Contenido suficientemente largo para la prueba de integración.',
    imageUrl: 'https://picsum.photos/800/450',
    categoryId,
    keywords: ['Integracion', 'integracion', `clave${run}`],
    latitude: 10.33,
    longitude: -84.43,
    locationName: 'Ciudad Quesada',
  });

  test('validación: URL con esquema peligroso, coordenadas fuera de rango y par incompleto', async () => {
    const res = await admin.call('POST', '/news', { ...body(), imageUrl: 'javascript:alert(1)', latitude: 200 });
    assert.equal(res.status, 400);
    const missing = await admin.call('POST', '/news', { ...body(), imageUrl: null, latitude: null, longitude: null });
    assert.equal(missing.status, 400);
    for (const field of ['imageUrl', 'latitude', 'longitude']) assert.ok(missing.data.error.details[field]);
    assert.ok(res.data.error.details['imageUrl']);
    assert.ok(res.data.error.details['latitude']);
    assert.equal((await admin.call('POST', '/news', { ...body(), longitude: null })).status, 400);
    assert.equal((await admin.call('POST', '/news', { ...body(), categoryId: 999999 })).status, 400);
  });

  test('el administrador crea una noticia con palabras clave sin duplicar', async () => {
    const res = await admin.call<{ news: News }>('POST', '/news', body());
    assert.equal(res.status, 201);
    newsId = res.data.news.id;
    assert.deepEqual([...res.data.news.keywords].sort(), [`clave${run}`, 'integracion'].sort());
  });

  test('un lector no puede crear, editar ni borrar noticias', async () => {
    assert.equal((await reader.call('POST', '/news', body())).status, 403);
    assert.equal((await reader.call('PUT', `/news/${newsId}`, body())).status, 403);
    assert.equal((await reader.call('DELETE', `/news/${newsId}`)).status, 403);
  });

  test('búsqueda por palabra clave y filtro por categoría, combinables', async () => {
    const byKeyword = await anonymous.call<{ news: News[] }>('GET', `/news?q=clave${run}`);
    assert.deepEqual(byKeyword.data.news.map((n) => n.id), [newsId]);

    const { data } = await anonymous.call<{ categories: Category[] }>('GET', '/categories');
    const category = data.categories.find((c) => c.id === categoryId)!;
    const byCategory = await anonymous.call<{ news: News[] }>('GET', `/news?category=${category.slug}`);
    assert.deepEqual(byCategory.data.news.map((n) => n.id), [newsId]);

    const none = await anonymous.call<{ news: News[] }>('GET', `/news?category=${category.slug}&q=texto-que-no-existe`);
    assert.equal(none.data.news.length, 0);
  });

  test('el comodín % de LIKE se busca como texto literal', async () => {
    const all = await anonymous.call<{ news: News[] }>('GET', '/news');
    const res = await anonymous.call<{ news: News[] }>('GET', '/news?q=%25');
    assert.equal(res.status, 200);
    assert.ok(res.data.news.length < all.data.news.length);
    for (const news of res.data.news) assert.match(news.title + news.content, /%/);
  });

  test('editar reemplaza las palabras clave; no se puede borrar la categoría con noticias (409)', async () => {
    const res = await admin.call<{ news: News }>('PUT', `/news/${newsId}`, { ...body(), keywords: ['nueva'] });
    assert.equal(res.status, 200);
    assert.deepEqual(res.data.news.keywords, ['nueva']);
    assert.equal((await admin.call('DELETE', `/categories/${categoryId}`)).status, 409);
  });
});

describe('Noticias guardadas según el plan', () => {
  test('el plan Free no puede guardar (403); el Pro sí', async () => {
    const free = new Session();
    await free.call('POST', '/auth/login', { email: 'lector@globalnews.com', password: PASSWORD });
    assert.equal((await free.call('PUT', `/saved/${newsId}`)).status, 403);

    assert.equal((await reader.call('PUT', `/saved/${newsId}`)).status, 204);
    assert.equal((await reader.call('PUT', `/saved/${newsId}`)).status, 204);
    const saved = await reader.call<{ news: News[] }>('GET', '/saved');
    assert.deepEqual(saved.data.news.map((n) => n.id), [newsId]);
    assert.equal((await reader.call('PUT', '/saved/999999')).status, 404);
  });

  test('el lector cambia su plan; no baja a uno donde no caben sus guardadas (409)', async () => {
    assert.equal((await anonymous.call('PATCH', '/auth/plan', { planId: plans['Max'] })).status, 401);
    assert.equal((await admin.call('PATCH', '/auth/plan', { planId: plans['Max'] })).status, 403);
    assert.equal((await reader.call('PATCH', '/auth/plan', { planId: 999999 })).status, 400);
    assert.equal((await reader.call('PATCH', '/auth/plan', { planId: plans['Free'] })).status, 409);
    const conflict = await reader.call('PATCH', '/auth/plan', { planId: plans['Free'] }, { 'Accept-Language': 'en' });
    assert.equal(conflict.status, 409);
    assert.match(conflict.data.error.message, /You have 1 saved article and the Free plan does not allow saving articles/);
    const { translate } = await import('../src/i18n/messages.js');
    assert.match(
      translate('Tienes 11 noticias guardadas y el plan Pro permite 10. Quita las que sobren antes de cambiar.', 'en'),
      /You have 11 saved articles and the Pro plan allows up to 10 saved articles/,
    );

    const unpaid = await reader.call('PATCH', '/auth/plan', { planId: plans['Max'] });
    assert.equal(unpaid.status, 400);
    assert.ok(unpaid.data.error.details['card']);
    const up = await reader.call<{ user: User; payment: { amount: number } }>('PATCH', '/auth/plan', { planId: plans['Max'], card });
    assert.equal(up.status, 200);
    assert.equal(up.data.user.planName, 'Max');
    assert.equal(up.data.payment.amount, 9.99);
    assert.equal((await reader.call('PATCH', '/auth/plan', { planId: plans['Max'], card })).status, 409);
    const down = await reader.call<{ user: User; payment: null }>('PATCH', '/auth/plan', { planId: plans['Pro'] });
    assert.equal(down.data.user.planName, 'Pro');
    assert.equal(down.data.payment, null);

    const history = await reader.call<{ payments: { planName: string }[] }>('GET', '/auth/payments');
    assert.deepEqual(history.data.payments.map((p) => p.planName), ['Max', 'Pro']);
    assert.equal((await admin.call('GET', '/auth/payments')).status, 403);
  });

  test('solo los lectores usan la lista de guardadas', async () => {
    assert.equal((await admin.call('GET', '/saved')).status, 403);
  });
});

describe('Pauta publicitaria', () => {
  let packageId = 0;
  let adId = 0;

  test('registro como anunciante y catálogo de paquetes', async () => {
    const res = await advertiser.call('POST', '/auth/register', {
      name: 'Anunciante Prueba', email: `anunciante${run}@prueba.com`, password: 'Clave1234', role: 'publicitario', planId: plans['Max'],
    });
    assert.equal(res.status, 201);
    assert.equal((res.data as unknown as { user: User }).user.planId, null);
    const packages = await anonymous.call<{ packages: AdPackage[] }>('GET', '/ad-packages');
    assert.ok(packages.data.packages.length > 0);
    packageId = packages.data.packages[0]!.id;
  });

  test('un lector no puede comprar pauta (403)', async () => {
    const res = await reader.call('POST', '/ads', { packageId, type: 'anuncio', title: 'Oferta', content: 'Contenido de prueba', card });
    assert.equal(res.status, 403);
  });

  test('tarjeta inválida o vencida responde 400', async () => {
    const ad = { packageId, type: 'anuncio', title: 'Oferta', content: 'Contenido de prueba' };
    const res = await advertiser.call('POST', '/ads', { ...ad, card: { ...card, number: '1234', expiry: '01/20', cvv: '1' } });
    assert.equal(res.status, 400);
    for (const field of ['card.number', 'card.expiry', 'card.cvv']) assert.ok(res.data.error.details[field], field);
    assert.equal((await advertiser.call('POST', '/ads', { ...ad, type: 'otro', card })).status, 400);
    const malformed = await advertiser.call('POST', '/ads', { ...ad, card: { ...card, expiry: 'abc' } });
    assert.deepEqual(malformed.data.error.details['card.expiry'], ['Usa el formato MM/AA']);
  });

  test('pago correcto: queda pendiente y solo se guardan los últimos 4 dígitos', async () => {
    const res = await advertiser.call<{ ad: { id: number; status: string } }>('POST', '/ads', {
      packageId, type: 'publirreportaje', title: `Pauta ${run}`, content: 'Contenido del publirreportaje de prueba', card,
    });
    assert.equal(res.status, 201);
    adId = res.data.ad.id;
    assert.equal(res.data.ad.status, 'pendiente');
    assert.equal(JSON.stringify(res.data).includes('4111111111111111'), false);

    const { rows } = await pool.query<{ card_last4: string }>('SELECT card_last4 FROM payments WHERE ad_id = $1', [adId]);
    assert.equal(rows[0]?.card_last4, '1111');
  });

  test('la pauta pendiente no se publica y solo el admin la revisa', async () => {
    const approved = await anonymous.call<{ ads: AdRef[] }>('GET', '/ads/approved');
    assert.equal(approved.data.ads.some((a) => a.id === adId), false);
    assert.equal((await advertiser.call('PATCH', `/ads/${adId}/review`, { status: 'aprobada' })).status, 403);
    assert.equal((await advertiser.call('GET', '/ads/pending')).status, 403);
    const mine = await advertiser.call<{ ads: AdRef[] }>('GET', '/ads/mine');
    assert.deepEqual(mine.data.ads.map((a) => a.id), [adId]);
  });

  test('el admin aprueba, la pauta aparece en la portada y no se revisa dos veces', async () => {
    const pending = await admin.call<{ ads: AdRef[] }>('GET', '/ads/pending');
    assert.ok(pending.data.ads.some((a) => a.id === adId));
    assert.equal((await admin.call('PATCH', `/ads/${adId}/review`, { status: 'publicada' })).status, 400);
    assert.equal((await admin.call('PATCH', `/ads/${adId}/review`, { status: 'aprobada' })).status, 200);
    const approved = await anonymous.call<{ ads: AdRef[] }>('GET', '/ads/approved');
    assert.ok(approved.data.ads.some((a) => a.id === adId));
    for (const field of ['cardLast4', 'amount', 'advertiserId']) assert.equal(JSON.stringify(approved.data).includes(field), false, field);
    assert.equal((await admin.call('PATCH', `/ads/${adId}/review`, { status: 'rechazada' })).status, 409);
    assert.equal((await admin.call('PATCH', '/ads/999999/review', { status: 'aprobada' })).status, 404);
  });

  test('al rechazar una pauta su pago queda reembolsado', async () => {
    const created = await advertiser.call<{ ad: { id: number } }>('POST', '/ads', {
      packageId, type: 'anuncio', title: `Rechazo ${run}`, content: 'Contenido de una pauta que se rechaza', card,
    });
    const id = created.data.ad.id;
    const res = await admin.call<{ ad: { status: string; paymentStatus: string } }>('PATCH', `/ads/${id}/review`, { status: 'rechazada' });
    assert.deepEqual([res.data.ad.status, res.data.ad.paymentStatus], ['rechazada', 'reembolsado']);
  });
});

describe('Limpieza: borrar noticia y categoría', () => {
  test('borrar la noticia la quita de las guardadas y libera la categoría', async () => {
    assert.equal((await admin.call('DELETE', `/news/${newsId}`)).status, 204);
    assert.equal((await anonymous.call('GET', `/news/${newsId}`)).status, 404);
    assert.equal((await reader.call<{ news: News[] }>('GET', '/saved')).data.news.length, 0);
    assert.equal((await admin.call('DELETE', `/categories/${categoryId}`)).status, 204);
    assert.equal((await admin.call('DELETE', `/categories/${categoryId}`)).status, 404);
  });
});

describe('Permisos y protección del inicio de sesión', () => {
  test('una cookie vigente pierde los permisos de administrador si cambia el rol', async () => {
    const email = 'admin@globalnews.com';
    assert.equal((await admin.call('GET', '/ads/pending')).status, 200);
    try {
      await pool.query("UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'cliente') WHERE email = $1", [email]);
      assert.equal((await admin.call('GET', '/ads/pending')).status, 403);
      assert.equal((await admin.call<{ user: User }>('GET', '/auth/me')).data.user.role, 'cliente');
    } finally {
      await pool.query("UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'admin') WHERE email = $1", [email]);
    }
    assert.equal((await admin.call('GET', '/ads/pending')).status, 200);
  });

  test('se bloquean los intentos concurrentes que superan el cupo y se reabre al vencer', async () => {
    const guest = new Session();
    const invalid = { email: 'sin-cuenta@example.test', password: 'incorrecta' };
    await pool.query('DELETE FROM login_rate_limits');
    try {
      const attempts = await Promise.all(Array.from({ length: LOGIN_LIMIT + 2 }, () =>
        guest.call('POST', '/auth/login', invalid, { 'Accept-Language': 'en' }),
      ));
      assert.equal(attempts.filter((response) => response.status === 401).length, LOGIN_LIMIT);
      const limited = attempts.filter((response) => response.status === 429);
      assert.equal(limited.length, 2);
      for (const response of limited) {
        assert.ok(Number(response.retryAfter) > 0);
        assert.match(response.data.error.message, /Too many sign-in attempts/);
      }
      await pool.query("UPDATE login_rate_limits SET expires_at = now() - interval '1 second'");
      assert.equal((await guest.call('POST', '/auth/login', invalid)).status, 401);
    } finally {
      await pool.query('DELETE FROM login_rate_limits');
    }
  });
});
