BEGIN;

CREATE TABLE IF NOT EXISTS subscription_payments (
  id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_id    INTEGER NOT NULL REFERENCES subscription_plans(id) ON DELETE RESTRICT,
  amount     NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  card_last4 CHAR(4) NOT NULL CHECK (card_last4 ~ '^[0-9]{4}$'),
  paid_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscription_payments_user ON subscription_payments(user_id, paid_at DESC);

ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_status_check;
ALTER TABLE payments ADD CONSTRAINT payments_status_check CHECK (status IN ('aprobado', 'rechazado', 'reembolsado'));
UPDATE payments pay SET status = 'reembolsado'
FROM ads a WHERE a.id = pay.ad_id AND a.status = 'rechazada' AND pay.status = 'aprobado';

-- Solo el lector tiene plan.
UPDATE users u SET plan_id = NULL
FROM roles r WHERE r.id = u.role_id AND r.name IN ('publicitario', 'admin');

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'globalnews_app') THEN
    GRANT SELECT, INSERT ON subscription_payments TO globalnews_app;
    GRANT UPDATE (status) ON payments TO globalnews_app;
  END IF;
END $$;

COMMIT;
