-- Datos iniciales de GlobalNews. Ejecutar después de schema.sql.
-- Los tres usuarios de prueba comparten la contraseña Admin123! (solo desarrollo).

INSERT INTO roles (name) VALUES
  ('cliente'),
  ('publicitario'),
  ('admin');

INSERT INTO subscription_plans (name, price, description) VALUES
  ('Free', 0.00, 'Acceso a todas las noticias con funciones básicas.'),
  ('Pro', 4.99, 'Plan intermedio para lectores frecuentes.'),
  ('Max', 9.99, 'Plan completo para quienes quieren todo.');

INSERT INTO ad_packages (name, price, duration_days, description) VALUES
  ('Básico', 25.00, 7, 'Tu anuncio visible durante una semana.'),
  ('Estándar', 60.00, 15, 'Tu anuncio visible durante quince días.'),
  ('Premium', 100.00, 30, 'Tu anuncio visible durante un mes.');

INSERT INTO categories (name, slug, description) VALUES
  ('Política', 'politica', 'Noticias de gobierno y actualidad política.'),
  ('Economía', 'economia', 'Mercados, finanzas y empleo.'),
  ('Deportes', 'deportes', 'Resultados y actualidad deportiva.'),
  ('Tecnología', 'tecnologia', 'Innovación, ciencia y tecnología.'),
  ('Cultura', 'cultura', 'Arte, cine, música y sociedad.'),
  ('Internacional', 'internacional', 'Lo más importante alrededor del mundo.');

INSERT INTO users (name, email, password_hash, role_id, plan_id)
SELECT v.name, v.email, '$2b$10$wdR6vG1BhY0sSl8WRfIAQenw3d.BK4WA3TT5BUPhTROP4MxJ61egm', r.id, p.id
FROM (VALUES
  ('Administrador GlobalNews', 'admin@globalnews.com', 'admin', 'Max'),
  ('Ana Anunciante', 'anunciante@globalnews.com', 'publicitario', 'Pro'),
  ('Carlos Lector', 'lector@globalnews.com', 'cliente', 'Free')
) AS v(name, email, role_name, plan_name)
JOIN roles r ON r.name = v.role_name
JOIN subscription_plans p ON p.name = v.plan_name;

INSERT INTO news (title, content, image_url, category_id, author_id,
                  latitude, longitude, location_name)
SELECT v.title, v.content, v.image_url, c.id, u.id, v.lat, v.lon, v.place
FROM (VALUES
  ('Costa Rica refuerza su apuesta por la energía renovable',
   'El país superó los 300 días consecutivos con electricidad generada solo con fuentes limpias, un récord que consolida su modelo energético.',
   'https://picsum.photos/seed/energia/800/450', 'economia', 9.9281, -84.0907, 'San José, Costa Rica'),
  ('Final de infarto en el campeonato nacional',
   'El equipo local se impuso en los penales tras un partido que terminó empatado y que mantuvo al estadio en vilo hasta el último minuto.',
   'https://picsum.photos/seed/futbol/800/450', 'deportes', 10.0159, -84.2142, 'Alajuela, Costa Rica'),
  ('Nueva herramienta de IA ayuda a predecir el clima local',
   'Investigadores presentaron un modelo que mejora la precisión de los pronósticos de lluvia en zonas montañosas.',
   'https://picsum.photos/seed/clima/800/450', 'tecnologia', 10.3231, -84.4307, 'San Carlos, Costa Rica'),
  ('Festival de cine reúne a creadores de toda Latinoamérica',
   'Durante una semana se proyectarán más de cuarenta obras independientes y habrá talleres abiertos al público.',
   'https://picsum.photos/seed/cine/800/450', 'cultura', 19.4326, -99.1332, 'Ciudad de México, México')
) AS v(title, content, image_url, category_slug, lat, lon, place)
JOIN categories c ON c.slug = v.category_slug
CROSS JOIN (SELECT id FROM users WHERE email = 'admin@globalnews.com') AS u;

INSERT INTO keywords (name) VALUES
  ('energía'), ('sostenibilidad'), ('fútbol'), ('campeonato'),
  ('inteligencia artificial'), ('clima'), ('cine'), ('festival');

INSERT INTO news_keywords (news_id, keyword_id)
SELECT n.id, k.id
FROM (VALUES
  ('Costa Rica refuerza su apuesta por la energía renovable', 'energía'),
  ('Costa Rica refuerza su apuesta por la energía renovable', 'sostenibilidad'),
  ('Final de infarto en el campeonato nacional', 'fútbol'),
  ('Final de infarto en el campeonato nacional', 'campeonato'),
  ('Nueva herramienta de IA ayuda a predecir el clima local', 'inteligencia artificial'),
  ('Nueva herramienta de IA ayuda a predecir el clima local', 'clima'),
  ('Festival de cine reúne a creadores de toda Latinoamérica', 'cine'),
  ('Festival de cine reúne a creadores de toda Latinoamérica', 'festival')
) AS v(title, keyword)
JOIN news n ON n.title = v.title
JOIN keywords k ON k.name = v.keyword;
