-- Private website drafts. Browser roles receive no table access.
-- Draft files live in the existing private bucket under drafts/<id>/.

CREATE TABLE IF NOT EXISTS admission_drafts (
  id UUID PRIMARY KEY,
  secret_hash TEXT NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE admission_drafts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE admission_drafts FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE admission_drafts TO service_role;
