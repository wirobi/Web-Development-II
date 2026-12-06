-- Esquema de GlobalNews (PostgreSQL). Se puede ejecutar varias veces.

DROP TABLE IF EXISTS payments, ads, ad_packages, news_keywords, keywords,
                     news, categories, users, subscription_plans, roles CASCADE;

CREATE TABLE roles (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(30) NOT NULL UNIQUE
);

CREATE TABLE subscription_plans (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(30) NOT NULL UNIQUE,
  price       NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  description TEXT NOT NULL
);

CREATE TABLE users (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role_id       INTEGER NOT NULL REFERENCES roles(id) ON DELETE RESTRICT,
  plan_id       INTEGER REFERENCES subscription_plans(id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id          INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        VARCHAR(60) NOT NULL UNIQUE,
  slug        VARCHAR(80) NOT NULL UNIQUE,
  description TEXT
);

CREATE TABLE news (
  id            INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title         VARCHAR(200) NOT NULL,
  content       TEXT NOT NULL,
  image_url     VARCHAR(500),
  category_id   INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  author_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  latitude      NUMERIC(9, 6) CHECK (latitude BETWEEN -90 AND 90),
  longitude     NUMERIC(9, 6) CHECK (longitude BETWEEN -180 AND 180),
  location_name VARCHAR(150),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK ((latitude IS NULL) = (longitude IS NULL))
);

CREATE INDEX idx_news_category ON news(category_id);
CREATE INDEX idx_news_created_at ON news(created_at DESC);

CREATE TABLE keywords (
  id   INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(60) NOT NULL UNIQUE
);

CREATE TABLE news_keywords (
  news_id    INTEGER NOT NULL REFERENCES news(id) ON DELETE CASCADE,
  keyword_id INTEGER NOT NULL REFERENCES keywords(id) ON DELETE CASCADE,
  PRIMARY KEY (news_id, keyword_id)
);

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

CREATE TABLE payments (
  id        INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ad_id     INTEGER NOT NULL UNIQUE REFERENCES ads(id) ON DELETE CASCADE,
  amount    NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  card_last4 CHAR(4) NOT NULL CHECK (card_last4 ~ '^[0-9]{4}$'),
  status    VARCHAR(20) NOT NULL DEFAULT 'aprobado'
            CHECK (status IN ('aprobado', 'rechazado')),
  paid_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);