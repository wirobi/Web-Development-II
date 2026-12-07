CREATE TABLE IF NOT EXISTS login_rate_limits (
  client_key CHAR(64) PRIMARY KEY,
  attempts INTEGER NOT NULL CHECK (attempts > 0),
  expires_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_login_rate_limits_expiry ON login_rate_limits(expires_at);
