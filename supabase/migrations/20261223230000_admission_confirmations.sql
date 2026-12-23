-- Private confirmation snapshots. Browser roles receive no table access.
-- Documents and the signed PDF stay in the existing private bucket.

CREATE TABLE IF NOT EXISTS admission_confirmations (
  id UUID PRIMARY KEY,
  application_number TEXT NOT NULL UNIQUE,
  confirmation_token_hash TEXT NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  archived_at TIMESTAMPTZ,
  confirmation_email_sent BOOLEAN NOT NULL DEFAULT FALSE,
  confirmation_email_sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE admission_confirmations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE admission_confirmations FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE admission_confirmations TO service_role;
