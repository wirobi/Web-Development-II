-- Solo para desarrollo. El reinicio descarta los datos existentes.
DROP TABLE IF EXISTS login_rate_limits, subscription_payments, saved_news, payments, ads, ad_packages, news_keywords, keywords,
                     news, categories, users, subscription_plans, roles CASCADE;

CREATE TABLE roles (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE login_rate_limits (
  client_key CHAR(64) PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_login_rate_limits_expiry ON login_rate_limits(expires_at);

CREATE TABLE subscription_plans (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(30) NOT NULL UNIQUE,
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL,
  -- Un cupo nulo representa un plan sin límite. El valor 0 desactiva el guardado.
  max_saved   INTEGER CHECK (max_saved >= 0),
  ad_free     BOOLEAN NOT NULL DEFAULT false
);

CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role_id       INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  -- Solo el lector tiene plan.
  plan_id       INTEGER REFERENCES subscription_plans(id) ON DELETE SET NULL,
  language      VARCHAR(2) NOT NULL DEFAULT 'es' CHECK (language IN ('es', 'en')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(60) NOT NULL UNIQUE,
  slug        VARCHAR(80) NOT NULL UNIQUE,
  description TEXT
);

-- Se protege el historial editorial al impedir que se retiren autores o categorías con noticias asociadas.
CREATE TABLE news (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  content       TEXT NOT NULL,
  image_url     VARCHAR(500) NOT NULL,
  category_id   INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  author_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  latitude      NUMERIC(9, 6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
  longitude     NUMERIC(9, 6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
  location_name VARCHAR(150),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_news_category ON news(category_id);
CREATE INDEX idx_news_created_at ON news(created_at DESC);
CREATE INDEX idx_news_author ON news(author_id);

CREATE TABLE keywords (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE news_keywords (
  news_id    INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
  keyword_id INTEGER NOT NULL REFERENCES keywords(id) ON DELETE CASCADE,
  PRIMARY KEY (news_id, keyword_id)
);

CREATE INDEX idx_news_keywords_keyword ON news_keywords(keyword_id);

CREATE TABLE saved_news (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  news_id    INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, news_id)
);

-- La llave primaria empieza por user_id: este índice acelera el borrado en cascada desde news.
CREATE INDEX idx_saved_news_news ON saved_news(news_id);

CREATE TABLE ad_packages (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(60) NOT NULL UNIQUE,
  price         NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  description   TEXT NOT NULL
);

CREATE TABLE ads (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  advertiser_id INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  package_id    INTEGER NOT NULL REFERENCES ad_packages(id) ON DELETE RESTRICT,
  type          VARCHAR(20) NOT NULL
                CHECK (type IN ('ficha', 'anuncio', 'publirreportaje')),
  title         VARCHAR(150) NOT NULL,
  content       TEXT NOT NULL,
  image_url     VARCHAR(500),
  status        VARCHAR(20) NOT NULL DEFAULT 'pendiente'
                CHECK (status IN ('pendiente', 'aprobada', 'rechazada')),
  reviewed_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at   TIMESTAMPTZ,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_ads_status ON ads(status);
CREATE INDEX idx_ads_advertiser ON ads(advertiser_id);
CREATE INDEX idx_ads_package ON ads(package_id);

CREATE TABLE payments (
  id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ad_id     INTEGER NOT NULL UNIQUE REFERENCES ads(id) ON DELETE CASCADE,
  amount    NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  card_last4 CHAR(4) NOT NULL CHECK (card_last4 ~ '^[0-9]{4}$'),
  status    VARCHAR(20) NOT NULL DEFAULT 'aprobado'
            CHECK (status IN ('aprobado', 'rechazado', 'reembolsado')),
  paid_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Se registran al crear la cuenta y al subir de plan.
CREATE TABLE subscription_payments (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id    INTEGER NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  card_last4 CHAR(4) NOT NULL CHECK (card_last4 ~ '^[0-9]{4}$'),
  paid_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_subscription_payments_user ON subscription_payments(user_id, paid_at DESC);
