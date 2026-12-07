INSERT INTO roles (name) VALUES
  ('cliente'),
  ('publicitario'),
  ('admin');

INSERT INTO subscription_plans (name, price, description, max_saved, ad_free) VALUES
  ('Free', 0.00, 'Solo lectura: consulta, busca y filtra todas las noticias.', 0, false),
  ('Pro', 4.99, 'Todo lo de Free y guarda hasta 10 noticias para leer después.', 10, false),
  ('Max', 9.99, 'Todo lo de Pro, con noticias guardadas sin límite y sin contenido patrocinado.', NULL, true);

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
  ('Administrador GlobalNews', 'admin@globalnews.com', 'admin', NULL),
  ('Ana Anunciante', 'anunciante@globalnews.com', 'publicitario', NULL),
  ('Carlos Lector', 'lector@globalnews.com', 'cliente', 'Free')
) AS v(name, email, role_name, plan_name)
JOIN roles r ON r.name = v.role_name
LEFT JOIN subscription_plans p ON p.name = v.plan_name;

CREATE TEMP TABLE seed_news (
  title TEXT, content TEXT, image_url TEXT, category_slug TEXT,
  lat NUMERIC, lon NUMERIC, place TEXT, created_at TIMESTAMPTZ, keywords TEXT[]
);

INSERT INTO seed_news VALUES
  ('Jensen Huang responde ante el Congreso de EE. UU. por las ventas de chips de Nvidia a China',
   E'El director ejecutivo de Nvidia, Jensen Huang, compareció a comienzos de diciembre ante comités del Congreso de Estados Unidos para explicar las ventas de chips a China, y un día después lo hizo el director jurídico de la empresa. Varios legisladores señalaron contradicciones entre ambas versiones y algunos hablaron de riesgo para la seguridad nacional.

El Departamento de Justicia afirmó el 6 de diciembre que, con la evidencia disponible, no hay fundamento para responsabilizar penalmente a la compañía ni a Huang. Está prevista una nueva audiencia el 17 de diciembre en el Senado. Los señalamientos son políticos y no constituyen pruebas de un delito.

Fuente: Infobae y Heraldo USA (6 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Jensen_Huang_Stanford_2026-04-30_010_%28cropped%29.jpg/960px-Jensen_Huang_Stanford_2026-04-30_010_%28cropped%29.jpg', 'tecnologia', 38.9072, -77.0369, 'Washington D. C., Estados Unidos', '2026-12-06 09:00-06'::timestamptz, ARRAY['nvidia', 'jensen huang', 'china', 'congreso']),
  ('Gigantes tecnológicos piden migrar al cifrado poscuántico tras hallazgos de IA en criptografía',
   E'Amazon, Apple, Google, Microsoft, Anthropic y OpenAI, entre otras empresas, respaldaron en una declaración conjunta la guía del gobierno de Estados Unidos para adoptar los estándares poscuánticos del NIST lo antes posible. Anthropic y OpenAI dijeron que sus investigadores encontraron debilidades en la criptografía usando modelos aún no publicados.

Los fallos descritos no afectan a un estándar de cifrado en uso, y el Centro Nacional de Ciberseguridad del Reino Unido aseguró que no hay riesgo inminente para el cifrado cotidiano. Aun así, las empresas piden que las organizaciones empiecen la transición.

Fuente: Fortune e ITV News (3 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Solex_99_30_padlock_with_keys_%28DSCF2659%29.jpg/960px-Solex_99_30_padlock_with_keys_%28DSCF2659%29.jpg', 'tecnologia', 38.9072, -77.0369, 'Washington D. C., Estados Unidos', '2026-12-03 15:00-06'::timestamptz, ARRAY['ciberseguridad', 'cifrado', 'anthropic', 'openai']),
  ('Altman y Brockman: OpenAI renunciaría a la superinteligencia si implica perder el control humano',
   E'Según medios especializados, Sam Altman y Greg Brockman publicaron el 30 de noviembre un ensayo en el que afirman que OpenAI dejaría de construir una superinteligencia si eso significara perder el control humano sobre el futuro, y piden el mismo compromiso a los demás laboratorios líderes.

El 6 de diciembre, en un pódcast de a16z, Altman dijo además que no está seguro de que la automejora recursiva de la IA sea segura para las personas. Siguen siendo declaraciones públicas, no acuerdos vinculantes entre empresas.

Fuente: The Rundown y Crypto Briefing (30 de noviembre y 6 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/0/03/Person_holding_the_OpenAI_icon.jpg/960px-Person_holding_the_OpenAI_icon.jpg', 'tecnologia', 37.7749, -122.4194, 'San Francisco, Estados Unidos', '2026-12-06 07:00-06'::timestamptz, ARRAY['openai', 'sam altman', 'inteligencia artificial', 'seguridad']),
  ('Woolworths confirma el robo de datos de clientes: una de las filtraciones más grandes de Australia',
   E'La cadena de supermercados Woolworths confirmó el 4 de diciembre que atacantes accedieron a una base con unos 14 millones de registros de clientes y del programa Everyday Rewards. Los datos incluyen nombres, fechas de nacimiento, direcciones, correos, teléfonos y números de la tarjeta de recompensas, pero no información bancaria, contraseñas ni documentos de identidad.

La empresa advirtió sobre posibles estafas. Los 14 millones son registros, no necesariamente personas afectadas. La semana también dejó el ataque a DoorDash, donde se usaron herramientas de IA para acceder a datos de contacto, y un ataque de ransomware a una red médica alemana con hasta 225.000 pacientes implicados.

Fuente: ABC News (Australia), Fox News y Cybersecurity News (diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3f/Woolworths_Cannington%2C_2026_%2801%29.jpg/960px-Woolworths_Cannington%2C_2026_%2801%29.jpg', 'tecnologia', -33.8688, 151.2093, 'Sídney, Australia', '2026-12-05 08:00-06'::timestamptz, ARRAY['hackeo', 'ciberseguridad', 'datos', 'australia']),
  ('Anthropic debuta en el Nasdaq con la mayor salida a bolsa de la historia',
   E'Anthropic comenzó a cotizar el 19 de noviembre en el Nasdaq con el símbolo ANT. Fijó su precio en 83 dólares por acción y recaudó cerca de 81.300 millones de dólares, la mayor oferta pública inicial registrada. Las acciones abrieron en 111,50 dólares, un 34 % sobre el precio de salida.

Según Al Jazeera, el primer día cerró en 97,17 dólares, todavía unos 17 % por encima del precio de salida, en una jornada en la que el Nasdaq cayó 2,2 %. Los reportes sitúan la valoración cerca de 1,5 billones de dólares.

Fuente: Fox Business, Al Jazeera y StockAnalysis (19 de noviembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cb/Nasdaq_MarketSite_%2851494550508%29.jpg/960px-Nasdaq_MarketSite_%2851494550508%29.jpg', 'economia', 40.7128, -74.006, 'Nueva York, Estados Unidos', '2026-11-19 12:00-06'::timestamptz, ARRAY['anthropic', 'bolsa', 'nasdaq', 'inversión']),
  ('El dólar abre diciembre en mínimos históricos en Costa Rica',
   E'El tipo de cambio promedio del Monex bajó a ¢442,88 por dólar el 2 de diciembre y cerró en ¢442,47 el 3 de diciembre, nuevos mínimos históricos. El año comenzó en ¢497,07, y el Banco Central ha intervenido con compras de divisas durante todo 2026.

Algunas entidades proyectan que el dólar cierre el año entre ¢440 y ¢465. Las cifras del Monex son promedios de mercado y no el tipo de cambio de referencia oficial del Banco Central.

Fuente: Observador y La Nación (2 y 3 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Billete_10000_colones_reverso.jpg/960px-Billete_10000_colones_reverso.jpg', 'economia', 9.9281, -84.0907, 'San José, Costa Rica', '2026-12-03 18:00-06'::timestamptz, ARRAY['dólar', 'tipo de cambio', 'costa rica', 'banco central']),
  ('Laura Fernández gobierna Costa Rica desde mayo con foco en seguridad y un nuevo ministerio del mar',
   E'Laura Fernández ganó la primera ronda de las elecciones del 1 de febrero de 2026 y asumió la presidencia el 8 de mayo para el periodo 2026-2030, convirtiéndose en la segunda mujer en llegar al cargo en la historia del país.

Al juramentar su gabinete anunció un nuevo Ministerio de Costa, Mares y Pesca y prometió mano dura contra la violencia ligada al narcotráfico. Según Euronews, mantuvo a Rodrigo Chaves como "superministro".

Fuente: Infobae y Euronews (8 de mayo de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Laura_Fernandez_Delgado_presidential_inauguration_20260508_0512.jpg/960px-Laura_Fernandez_Delgado_presidential_inauguration_20260508_0512.jpg', 'politica', 9.9341, -84.0877, 'San José, Costa Rica', '2026-05-08 12:00-06'::timestamptz, ARRAY['costa rica', 'laura fernández', 'gobierno', 'seguridad']),
  ('España gana el Mundial 2026 al vencer 1-0 a Argentina en la final',
   E'Según NTN24, España derrotó 1-0 a Argentina en la final de la Copa Mundial de la FIFA 2026 el 19 de julio. El torneo se disputó por primera vez en tres países: Estados Unidos, Canadá y México.

Días después, Prensa Libre informó de la polémica porque el presidente estadounidense Donald Trump se negó a bajar del escenario donde España celebró el título.

Fuente: NTN24 y Prensa Libre (julio de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Spain_World_Cup_Winners_Argentina_v_Spain_19_July_2026-1_%28cropped%29.jpg/960px-Spain_World_Cup_Winners_Argentina_v_Spain_19_July_2026-1_%28cropped%29.jpg', 'deportes', 40.8135, -74.0745, 'Nueva York y Nueva Jersey, Estados Unidos', '2026-07-19 20:00-06'::timestamptz, ARRAY['mundial 2026', 'fútbol', 'españa', 'argentina']),
  ('Herediano se corona campeón del Clausura 2026 ante Saprissa',
   E'Herediano levantó el título del Clausura 2026 del fútbol costarricense tras vencer a Saprissa por 3-2 en el marcador global de la final, bajo la dirección técnica de José Giacone.

Fuente: Emisoras Unidas, resumen de campeones de las ligas de Centroamérica (25 de mayo de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/0/00/Estadio_Eladio_Rosabal_Cordero.jpg/960px-Estadio_Eladio_Rosabal_Cordero.jpg', 'deportes', 9.9981, -84.1198, 'Heredia, Costa Rica', '2026-05-25 09:00-06'::timestamptz, ARRAY['herediano', 'saprissa', 'liga', 'costa rica']),
  ('Bad Bunny vuelve a ser el artista más escuchado del mundo en Spotify',
   E'Spotify Wrapped 2026 confirmó a Bad Bunny como el artista global más escuchado del año, con más de 19.500 millones de reproducciones, y ya tiene el récord de títulos en la plataforma. Su álbum DeBÍ TiRAR MáS FOToS también encabezó la lista de álbumes, con más de 5.000 millones de reproducciones.

KATSEYE fue el primer Artista Revelación Global que premia la plataforma. En Estados Unidos, el más escuchado fue Drake, seguido por Taylor Swift y Morgan Wallen.

Fuente: Euronews y Axios (2 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Bad_Bunny_Performs.jpg/960px-Bad_Bunny_Performs.jpg', 'cultura', 59.3293, 18.0686, 'Estocolmo, Suecia', '2026-12-02 10:00-06'::timestamptz, ARRAY['spotify', 'bad bunny', 'música', 'wrapped']),
  ('La COP31 en Antalya termina con resultados divididos sobre el texto clave',
   E'La conferencia climática de la ONU se celebró en Antalya, Türkiye, desde el 9 de noviembre, con Chris Bowen, ministro de Cambio Climático y Energía de Australia, al frente de las negociaciones. El Boletín de Negociaciones de la Tierra (ENB) indicó que, al no adoptarse una decisión sobre el texto clave, el futuro del programa es incierto.

La Convención Marco de la ONU, en cambio, destaca que sí hubo decisiones clave, entre ellas sobre una transición justa. La valoración del resultado varía según la fuente.

Fuente: ENB/IISD, CMNUCC y Actualidad Ambiental (noviembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Kalei%C3%A7i_Old_Town%2C_Antalya%2C_Turkey_2022_-_Mekan_M%C3%BCdavim.jpg/960px-Kalei%C3%A7i_Old_Town%2C_Antalya%2C_Turkey_2022_-_Mekan_M%C3%BCdavim.jpg', 'internacional', 36.8969, 30.7133, 'Antalya, Türkiye', '2026-11-21 12:00-06'::timestamptz, ARRAY['cop31', 'cambio climático', 'clima', 'turquía']),
  ('Ciberseguridad hoy: Mooney confirma un ataque y explotan fallas de OpenEMR en menos de 24 horas',
   E'La plataforma financiera italiana Mooney confirmó el 5 de diciembre un ataque informático y aseguró que no pagó rescate. Un grupo de ciberdelincuentes afirma haber robado 66 GB de datos, una cifra que no ha sido verificada de forma independiente.

El mismo día se informó de que atacantes aprovecharon en menos de 24 horas las vulnerabilidades del software sanitario OpenEMR, según la firma VulnCheck citada por Moncloa. No se trata de un cifrado masivo de archivos, sino de una intrusión orientada a recolectar datos de historiales médicos. Como medida básica, conviene mantener el software actualizado y revisar los accesos.

Fuente: Moncloa y Pasquale Pillitteri (5 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Goldeneye-ransomware-161212.jpg/960px-Goldeneye-ransomware-161212.jpg', 'tecnologia', 45.4642, 9.19, 'Milán, Italia', '2026-12-06 11:00-06'::timestamptz, ARRAY['ciberataque', 'ransomware', 'mooney', 'openemr']),
  ('Bitcoin se desploma a cerca de 52.000 dólares, su nivel más bajo desde agosto de 2024',
   E'Bitcoin cayó el 3 de diciembre hasta alrededor de 52.000 dólares, su nivel más bajo desde agosto de 2024, y la caída continuó el 4 de diciembre. Medios financieros la vinculan con un aviso de la agencia estadounidense NSA sobre el cifrado, amplificado en redes sociales, y con el temor a que la inteligencia artificial y la computación cuántica amenacen la seguridad de los activos digitales.

Las liquidaciones de posiciones apalancadas agravaron el movimiento. En lo que va de 2026, la criptomoneda acumula una pérdida cercana al 40 %. Los precios exactos varían según el proveedor de datos, y esta nota no es una recomendación de inversión.

Fuente: CryptoTicker, La República (Colombia) y DiarioBitcoin (3 y 4 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d2/Bitcoin_on_Laptop_Keyboard.jpg/960px-Bitcoin_on_Laptop_Keyboard.jpg', 'economia', 40.7075, -74.0113, 'Referencia del mercado financiero: Nueva York', '2026-12-04 10:00-06'::timestamptz, ARRAY['bitcoin', 'criptomonedas', 'mercados', 'nsa']),
  ('Trump vuelve a presionar a la Fed para bajar las tasas antes de su decisión del 9 de diciembre',
   E'El presidente Donald Trump escribió en su red Truth Social que las tasas de interés en Estados Unidos son demasiado altas, exigió una reducción y responsabilizó a Kevin Warsh, según Infobae. La Reserva Federal tiene prevista su decisión el 9 de diciembre.

En un discurso del 5 de diciembre, Trump también defendió su plan industrial para superar a China en la fabricación de microchips y en inteligencia artificial, en medio de la crisis política en torno a Nvidia, según la agencia EFE.

Fuente: Infobae y EFE (5 y 6 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Marriner_S._Eccles_Federal_Reserve_Board_Building.jpg/960px-Marriner_S._Eccles_Federal_Reserve_Board_Building.jpg', 'internacional', 38.9072, -77.0369, 'Washington D. C., Estados Unidos', '2026-12-06 06:00-06'::timestamptz, ARRAY['trump', 'reserva federal', 'tasas de interés', 'economía']),
  ('Israel afirma haber matado al jefe militar de Hamás en Gaza mientras sube la tensión con Irán',
   E'Israel afirmó el 6 de diciembre que mató a Nafez Sabih, jefe de las Brigadas Al Qasam, el brazo armado de Hamás, en un bombardeo en la ciudad de Gaza. El ataque dejó otras cinco muertes, entre ellas dos niños, según el gobierno israelí y fuentes locales. El primer ministro Benjamín Netanyahu dijo que seguirá persiguiendo a los dirigentes de Hamás.

Las autoridades palestinas indican que más de 1.700 personas han muerto en Gaza desde el alto el fuego de octubre de 2025. Aparte, según AP citada por Democracy Now, Netanyahu pidió a Estados Unidos permiso para atacar a Irán y el gobierno de Trump lo rechazó. Las cifras provienen de las partes y varían según la fuente.

Fuente: El Nuevo Día, Gestión, teleSUR y Democracy Now (1 y 6 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Damage_in_Gaza_Strip_during_the_October_2023_-_29.jpg/960px-Damage_in_Gaza_Strip_during_the_October_2023_-_29.jpg', 'internacional', 31.5017, 34.4668, 'Ciudad de Gaza', '2026-12-06 10:00-06'::timestamptz, ARRAY['gaza', 'israel', 'hamás', 'irán']),
  ('Las Grandes Ligas siguen paralizadas por un conflicto laboral y Trump ofrece intervenir',
   E'Según medios dominicanos, un conflicto laboral entre propietarios y jugadores mantiene paralizadas las actividades habituales de las Grandes Ligas. El presidente Donald Trump dijo el 5 de diciembre que está dispuesto a intervenir, aunque no se han informado contactos formales con las partes.

Fuente: 7días (5 de diciembre de 2026).',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/4/44/Yankee_Stadium_upper_deck_2010.jpg/960px-Yankee_Stadium_upper_deck_2010.jpg', 'deportes', 40.8296, -73.9262, 'Estadio de referencia: Yankee Stadium', '2026-12-05 14:00-06'::timestamptz, ARRAY['béisbol', 'grandes ligas', 'mlb', 'trump']),
  ('Musk contra OpenAI: el jurado dio la razón a OpenAI, pero siguen otros litigios',
   E'El 18 de mayo de 2026 un jurado decidió a favor de OpenAI y sus directivos en la demanda de Elon Musk, al concluir que sus reclamos se presentaron fuera de plazo. El juez adoptó ese criterio y Musk dijo que apelará.

Sigue abierto otro caso antimonopolio de las empresas de Musk, incluida xAI, contra OpenAI y Apple. Según las fuentes, Apple llegó a un acuerdo y salió del caso en septiembre. Las fechas del juicio varían de una fuente a otra.

Fuente: Wikipedia (Musk v. Altman), Yahoo Finance y Quartz.',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Elon_Musk_-_March_28%2C_2024.jpg/960px-Elon_Musk_-_March_28%2C_2024.jpg', 'tecnologia', 37.7749, -122.4194, 'Referencia geográfica: San Francisco', '2026-12-05 09:00-06'::timestamptz, ARRAY['elon musk', 'openai', 'demanda', 'xai']),
  ('Laura Fernández denuncia que bandas criminales ordenaron asesinarla desde las cárceles',
   E'La presidenta Laura Fernández afirmó el 16 de noviembre, según Infobae, que bandas criminales ordenaron asesinarla desde las cárceles del país, una denuncia que, según indicó, se basa en reportes de inteligencia. Dijo que la situación respalda su política de mano dura contra el crimen organizado.

Su gobierno ha presentado 12 proyectos de ley de seguridad en sus primeros seis meses. La mandataria ha dicho que solo pediría suspender garantías constitucionales en zonas específicas, ante una crisis grave de homicidios.

Fuente: Infobae (16 de noviembre de 2026) y La República.',
   'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/INICIO_CONSTRUCCI%C3%93N_CACCO_-15.jpg/960px-INICIO_CONSTRUCCI%C3%93N_CACCO_-15.jpg', 'politica', 9.9341, -84.0877, 'San José, Costa Rica', '2026-11-16 12:00-06'::timestamptz, ARRAY['costa rica', 'laura fernández', 'crimen organizado', 'cárceles']);

INSERT INTO news (title, content, image_url, category_id, author_id,
                  latitude, longitude, location_name, created_at, updated_at)
SELECT s.title, s.content, s.image_url, c.id, u.id, s.lat, s.lon, s.place, s.created_at, s.created_at
FROM seed_news s
JOIN categories c ON c.slug = s.category_slug
CROSS JOIN (SELECT id FROM users WHERE email = 'admin@globalnews.com') AS u;

INSERT INTO keywords (name) SELECT DISTINCT unnest(keywords) FROM seed_news;

INSERT INTO news_keywords (news_id, keyword_id)
SELECT DISTINCT n.id, k.id
FROM seed_news s
JOIN news n ON n.title = s.title
JOIN keywords k ON k.name = ANY (s.keywords);

DROP TABLE seed_news;
