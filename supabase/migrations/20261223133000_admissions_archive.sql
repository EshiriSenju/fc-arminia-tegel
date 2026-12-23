-- FC Arminia Tegel admissions archive.
-- Apply with a privileged migration role. Browser roles receive no table access.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS admissions_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY,
  application_number TEXT UNIQUE,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL,
  submitted_at TIMESTAMPTZ,
  requested_team TEXT,
  assigned_team TEXT,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  confirmation_token_hash TEXT,
  qr_reference TEXT UNIQUE,
  trainer_qr_payload TEXT,
  template_versions JSONB NOT NULL DEFAULT '{}'::jsonb,
  consent_records JSONB NOT NULL DEFAULT '{}'::jsonb,
  signatures_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  decision_json JSONB,
  email_status TEXT,
  processing_workflow TEXT,
  lock_token TEXT,
  lock_until TIMESTAMPTZ,
  export_batch_id TEXT,
  import_confirmed_at TIMESTAMPTZ,
  import_confirmed_by TEXT,
  member_usr_id INTEGER,
  guardian_usr_id INTEGER,
  last_sync_cursor BIGSERIAL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT applications_status_chk CHECK (status IN (
    'staging', 'pending', 'incomplete', 'approved_for_import', 'exported',
    'accepted', 'rejected', 'withdrawn'
  ))
);

CREATE TABLE IF NOT EXISTS application_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  doc_type TEXT NOT NULL,
  version INTEGER NOT NULL DEFAULT 1,
  object_id UUID NOT NULL DEFAULT gen_random_uuid(),
  storage_path TEXT NOT NULL UNIQUE,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL,
  sha256 TEXT,
  is_original_submission BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  superseded_at TIMESTAMPTZ,
  UNIQUE (application_id, doc_type, version)
);

CREATE TABLE IF NOT EXISTS application_history (
  id BIGSERIAL PRIMARY KEY,
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  actor TEXT,
  note TEXT,
  details JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS email_outbox (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  kind TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  recipient TEXT NOT NULL,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  delivery_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_at TIMESTAMPTZ,
  CONSTRAINT email_outbox_status_chk CHECK (status IN (
    'pending', 'sending', 'delivered', 'failed', 'ambiguous'
  ))
);

CREATE TABLE IF NOT EXISTS missing_document_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  application_id UUID NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  free_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  fulfilled_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS missing_document_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id UUID NOT NULL REFERENCES missing_document_requests(id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,
  label TEXT NOT NULL,
  received_at TIMESTAMPTZ,
  received_via TEXT,
  file_id UUID REFERENCES application_files(id),
  UNIQUE (request_id, item_key)
);

CREATE TABLE IF NOT EXISTS export_batches (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by TEXT NOT NULL,
  csv_sha256 TEXT,
  status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS export_batch_items (
  batch_id TEXT NOT NULL REFERENCES export_batches(id) ON DELETE CASCADE,
  application_id UUID NOT NULL REFERENCES applications(id),
  PRIMARY KEY (batch_id, application_id)
);

CREATE TABLE IF NOT EXISTS health_checks (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_success_at TIMESTAMPTZ,
  last_sync_at TIMESTAMPTZ,
  last_error TEXT,
  last_error_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT PRIMARY KEY,
  window_started_at TIMESTAMPTZ NOT NULL,
  hit_count INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS application_counters (
  year INTEGER PRIMARY KEY,
  sequence INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS applications_status_submitted_idx
  ON applications (status, submitted_at);
CREATE INDEX IF NOT EXISTS applications_updated_idx
  ON applications (updated_at);
CREATE INDEX IF NOT EXISTS application_files_app_idx
  ON application_files (application_id, doc_type);
CREATE INDEX IF NOT EXISTS application_history_app_idx
  ON application_history (application_id, created_at);

INSERT INTO admissions_settings (key, value) VALUES
  ('processing_mode', 'automatic'),
  ('retention_accepted_days', '365'),
  ('retention_rejected_days', '180'),
  ('retention_incomplete_days', '90'),
  ('retention_withdrawn_days', '90'),
  ('retention_staging_hours', '24'),
  ('retention_pending_days', '365')
ON CONFLICT (key) DO NOTHING;

INSERT INTO health_checks (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

CREATE OR REPLACE FUNCTION admissions_next_application_number()
RETURNS TEXT
LANGUAGE plpgsql
AS $$
DECLARE
  current_year INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
  next_seq INTEGER;
BEGIN
  INSERT INTO application_counters (year, sequence)
  VALUES (current_year, 1)
  ON CONFLICT (year) DO UPDATE
    SET sequence = application_counters.sequence + 1
  RETURNING sequence INTO next_seq;
  RETURN 'AT-' || current_year::TEXT || '-' || LPAD(next_seq::TEXT, 6, '0');
END;
$$;

CREATE OR REPLACE FUNCTION admissions_health_ping()
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
AS $$
DECLARE
  checked_at TIMESTAMPTZ := NOW();
BEGIN
  UPDATE health_checks
     SET last_success_at = checked_at,
         last_error = NULL
   WHERE id = 1;
  RETURN checked_at;
END;
$$;

CREATE OR REPLACE FUNCTION admissions_rate_limit(p_bucket TEXT, p_limit INTEGER, p_window_seconds INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
  current_row rate_limits%ROWTYPE;
BEGIN
  SELECT * INTO current_row FROM rate_limits WHERE bucket = p_bucket FOR UPDATE;
  IF NOT FOUND THEN
    INSERT INTO rate_limits (bucket, window_started_at, hit_count)
    VALUES (p_bucket, NOW(), 1);
    RETURN TRUE;
  END IF;
  IF current_row.window_started_at < NOW() - MAKE_INTERVAL(secs => p_window_seconds) THEN
    UPDATE rate_limits
       SET window_started_at = NOW(), hit_count = 1
     WHERE bucket = p_bucket;
    RETURN TRUE;
  END IF;
  IF current_row.hit_count >= p_limit THEN
    RETURN FALSE;
  END IF;
  UPDATE rate_limits SET hit_count = hit_count + 1 WHERE bucket = p_bucket;
  RETURN TRUE;
END;
$$;

ALTER TABLE admissions_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_outbox ENABLE ROW LEVEL SECURITY;
ALTER TABLE missing_document_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE missing_document_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE export_batch_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_checks ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_counters ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC, anon, authenticated;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'admission-documents',
  'admission-documents',
  false,
  15728640,
  ARRAY['application/pdf', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE
  SET public = false,
      file_size_limit = 15728640,
      allowed_mime_types = ARRAY['application/pdf', 'image/jpeg', 'image/png'];

DROP POLICY IF EXISTS admission_documents_no_public ON storage.objects;
-- No SELECT/INSERT/UPDATE/DELETE policies for anon or authenticated.
-- Private objects are reachable only through service-role Edge Functions.
