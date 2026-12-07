INSERT INTO subscription_plans (name, price, description, max_saved, ad_free) VALUES
  ('Free', 0, 'Consulta y filtra las noticias.', 0, false),
  ('Pro', 4.99, 'Guarda hasta 10 noticias.', 10, false),
  ('Max', 9.99, 'Guarda noticias sin límite y navega sin pauta.', NULL, true);

INSERT INTO ad_packages (name, price, duration_days, description) VALUES
  ('Básico', 25, 7, 'Difusión por una semana.'),
  ('Estándar', 60, 15, 'Difusión por quince días.'),
  ('Premium', 100, 30, 'Difusión por un mes.');

INSERT INTO categories (slug, name, description) VALUES
  ('politica', 'Política', 'Gobierno y participación ciudadana.'),
  ('economia', 'Economía', 'Mercados y economía comunitaria.'),
  ('deportes', 'Deportes', 'Torneos y actividades deportivas.'),
  ('tecnologia', 'Tecnología', 'Ciencia e innovación.'),
  ('cultura', 'Cultura', 'Arte y vida comunitaria.'),
  ('internacional', 'Internacional', 'Historias de cooperación.');

-- Los hechos, personajes y organizaciones de esta muestra son ficticios.
WITH stories(slug, title, content, keyword, lat, lon) AS (
  VALUES
    ('tecnologia', 'Villa Horizonte inaugura un laboratorio comunitario',
     'Contenido ficticio. El laboratorio ofrece talleres gratuitos de robótica los fines de semana. La primera jornada incluye un recorrido y actividades para principiantes.',
     'robótica', 10.3255, -84.4271),
    ('deportes', 'La Liga del Valle prepara un torneo de fútbol comunitario',
     'Contenido ficticio. Cuatro equipos locales participarán en un torneo amistoso con actividades para toda la familia.',
     'fútbol', 10.3255, -84.4271),
    ('cultura', 'La Biblioteca del Río abre una feria de lectura',
     'Contenido ficticio. La feria reunirá a editoriales independientes y ofrecerá lecturas públicas durante dos jornadas.',
     'lectura', 10.3255, -84.4271),
    ('economia', 'Productores de Valle Azul organizan un mercado local',
     'Contenido ficticio. El mercado ofrece un espacio semanal para pequeñas empresas y productores de la región.',
     'mercado local', 10.3255, -84.4271)
), added AS (
  INSERT INTO news (title, content, image_url, category_id, author_id, latitude, longitude, location_name)
  SELECT story.title, story.content, 'https://picsum.photos/seed/globalnews-' || story.slug || '/960/540', category.id, author.id, story.lat, story.lon,
         CASE WHEN story.lat IS NOT NULL THEN 'Ciudad Quesada, Costa Rica' END
  FROM stories story JOIN categories category USING (slug)
  CROSS JOIN (SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'admin' LIMIT 1) author
  RETURNING id, title
), tags AS (
  INSERT INTO keywords (name) SELECT DISTINCT keyword FROM stories RETURNING id, name
)
INSERT INTO news_keywords (news_id, keyword_id)
SELECT added.id, tags.id FROM added JOIN stories USING (title) JOIN tags ON tags.name = stories.keyword;
