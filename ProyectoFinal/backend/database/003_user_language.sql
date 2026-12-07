BEGIN;

ALTER TABLE users ADD COLUMN IF NOT EXISTS language VARCHAR(2) NOT NULL DEFAULT 'es';
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_language_check;
ALTER TABLE users ADD CONSTRAINT users_language_check CHECK (language IN ('es', 'en'));

-- El rol de producción tiene permisos mínimos: se le concede actualizar el idioma.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'globalnews_app') THEN
    GRANT UPDATE (language) ON users TO globalnews_app;
  END IF;
END $$;

COMMIT;
