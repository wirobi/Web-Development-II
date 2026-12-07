INSERT INTO subscription_plans (name, price, description, max_saved, ad_free) VALUES
  ('Free', 0, 'Consulta y filtra las noticias.', 0, false),
  ('Pro', 4.99, 'Guarda hasta 10 noticias.', 10, false),
  ('Max', 9.99, 'Guarda noticias sin límite y navega sin pauta.', NULL, true);

INSERT INTO ad_packages (name, price, duration_days, description) VALUES
  ('Básico', 25, 7, 'Difusión por una semana.'),
  ('Estándar', 60, 15, 'Difusión por quince días.'),
  ('Premium', 100, 30, 'Difusión por un mes.');

INSERT INTO categories (slug, name, description, english)
SELECT slug, name, description, jsonb_build_object('name', name_en, 'description', description_en)
FROM (VALUES
  ('politica', 'Política', 'Gobierno y participación ciudadana.', 'Politics', 'Government and civic participation.'),
  ('economia', 'Economía', 'Mercados y economía comunitaria.', 'Economy', 'Markets and community economics.'),
  ('deportes', 'Deportes', 'Torneos y actividades deportivas.', 'Sports', 'Tournaments and sports activities.'),
  ('tecnologia', 'Tecnología', 'Ciencia e innovación.', 'Technology', 'Science and innovation.'),
  ('cultura', 'Cultura', 'Arte y vida comunitaria.', 'Culture', 'Arts and community life.'),
  ('internacional', 'Internacional', 'Historias de cooperación.', 'International', 'Stories of international cooperation.')
) AS catalog(slug, name, description, name_en, description_en);

-- Los hechos, personajes y organizaciones de esta muestra son ficticios.
WITH stories(slug, title, content, title_en, content_en, keyword, keyword_en, lat, lon) AS (
  VALUES
    ('tecnologia', 'Villa Horizonte inaugura un laboratorio comunitario',
     'Contenido ficticio. El laboratorio ofrece talleres gratuitos de robótica los fines de semana. La primera jornada incluye un recorrido y actividades para principiantes.',
     'Villa Horizonte opens a community lab', 'Fictional content. The lab offers free weekend robotics workshops. The first event includes a tour and activities for beginners.',
     'robótica', 'robotics', 10.3255, -84.4271),
    ('deportes', 'La Liga del Valle prepara un torneo de fútbol comunitario',
     'Contenido ficticio. Cuatro equipos locales participarán en un torneo amistoso con actividades para toda la familia.',
     'Valley League plans a community football tournament', 'Fictional content. Four local teams will play in a friendly tournament with activities for the whole family.',
     'fútbol', 'football', 10.3255, -84.4271),
    ('cultura', 'La Biblioteca del Río abre una feria de lectura',
     'Contenido ficticio. La feria reunirá a editoriales independientes y ofrecerá lecturas públicas durante dos jornadas.',
     'River Library opens a reading fair', 'Fictional content. The fair brings together independent publishers and offers two days of public readings.',
     'lectura', 'reading', 10.3255, -84.4271),
    ('economia', 'Productores de Valle Azul organizan un mercado local',
     'Contenido ficticio. El mercado ofrece un espacio semanal para pequeñas empresas y productores de la región.',
     'Valle Azul growers organize a local market', 'Fictional content. The weekly market gives small businesses and regional growers a place to sell their produce.',
     'mercado local', 'local market', 10.3255, -84.4271)
), added AS (
  INSERT INTO news (title, content, image_url, english, category_id, author_id, latitude, longitude, location_name)
  SELECT story.title, story.content, 'https://picsum.photos/seed/globalnews-' || story.slug || '/960/540', jsonb_build_object(
           'title', story.title_en, 'content', story.content_en, 'keywords', ARRAY[story.keyword_en],
           'locationName', CASE WHEN story.lat IS NOT NULL THEN 'Ciudad Quesada, Costa Rica' END
         ), category.id, author.id, story.lat, story.lon,
         CASE WHEN story.lat IS NOT NULL THEN 'Ciudad Quesada, Costa Rica' END
  FROM stories story JOIN categories category USING (slug)
  CROSS JOIN (SELECT u.id FROM users u JOIN roles r ON r.id = u.role_id WHERE r.name = 'admin' LIMIT 1) author
  RETURNING id, title
), tags AS (
  INSERT INTO keywords (name) SELECT DISTINCT keyword FROM stories RETURNING id, name
)
INSERT INTO news_keywords (news_id, keyword_id)
SELECT added.id, tags.id FROM added JOIN stories USING (title) JOIN tags ON tags.name = stories.keyword;
