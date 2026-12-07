BEGIN;

-- Idioma de la interfaz de cada cuenta. Las cuentas existentes conservan el español.
ALTER TABLE users ADD COLUMN IF NOT EXISTS language VARCHAR(2) NOT NULL DEFAULT 'es';
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_language_check;
ALTER TABLE users ADD CONSTRAINT users_language_check CHECK (language IN ('es', 'en'));

-- El rol de la aplicación en producción solo tiene los permisos mínimos: debe poder guardar el idioma.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'globalnews_app') THEN
    GRANT UPDATE (language) ON users TO globalnews_app;
  END IF;
END $$;

COMMIT;

-- Opcional: las noticias, categorías y pautas ya no usan la versión en inglés.
-- Se deja sin ejecutar para no perder las traducciones guardadas. Para retirarlas:
--   ALTER TABLE categories DROP COLUMN IF EXISTS english;
--   ALTER TABLE news DROP COLUMN IF EXISTS english;
--   ALTER TABLE ads DROP COLUMN IF EXISTS english;
