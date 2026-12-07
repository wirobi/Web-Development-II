BEGIN;

-- El rol de producción tiene permisos mínimos: se le concede actualizar el plan.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'globalnews_app') THEN
    GRANT UPDATE (plan_id) ON users TO globalnews_app;
  END IF;
END $$;

COMMIT;
