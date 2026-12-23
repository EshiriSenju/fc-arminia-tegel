-- Stabilization after acceptance testing. Additive; no applicant data is changed.

-- Retention could delete the private files of an exported application and then fail on this reference.
ALTER TABLE export_batch_items DROP CONSTRAINT IF EXISTS export_batch_items_application_id_fkey;
ALTER TABLE export_batch_items
  ADD CONSTRAINT export_batch_items_application_id_fkey
  FOREIGN KEY (application_id) REFERENCES applications(id) ON DELETE CASCADE;

ALTER TABLE missing_document_items DROP CONSTRAINT IF EXISTS missing_document_items_file_id_fkey;
ALTER TABLE missing_document_items
  ADD CONSTRAINT missing_document_items_file_id_fkey
  FOREIGN KEY (file_id) REFERENCES application_files(id) ON DELETE SET NULL;

-- One atomic statement: the previous SELECT/INSERT pair failed open when two first requests arrived together.
CREATE OR REPLACE FUNCTION admissions_rate_limit(p_bucket TEXT, p_limit INTEGER, p_window_seconds INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  hits INTEGER;
BEGIN
  INSERT INTO rate_limits AS r (bucket, window_started_at, hit_count)
  VALUES (p_bucket, NOW(), 1)
  ON CONFLICT (bucket) DO UPDATE
    SET hit_count = CASE WHEN r.window_started_at < NOW() - MAKE_INTERVAL(secs => p_window_seconds)
                         THEN 1 ELSE r.hit_count + 1 END,
        window_started_at = CASE WHEN r.window_started_at < NOW() - MAKE_INTERVAL(secs => p_window_seconds)
                                 THEN NOW() ELSE r.window_started_at END
  RETURNING hit_count INTO hits;
  RETURN hits <= p_limit;
END;
$$;

-- The next number is always above every stored number of the year, even after a restore or manual import.
CREATE OR REPLACE FUNCTION admissions_next_application_number()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  current_year INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
  highest INTEGER;
  next_seq INTEGER;
BEGIN
  SELECT COALESCE(MAX(SUBSTRING(application_number FROM '^AT-\d{4}-(\d+)$')::INTEGER), 0)
    INTO highest
    FROM applications
   WHERE application_number LIKE 'AT-' || current_year::TEXT || '-%';
  INSERT INTO application_counters AS c (year, sequence)
  VALUES (current_year, highest + 1)
  ON CONFLICT (year) DO UPDATE
    SET sequence = GREATEST(c.sequence, highest) + 1
  RETURNING sequence INTO next_seq;
  RETURN 'AT-' || current_year::TEXT || '-' || LPAD(next_seq::TEXT, 6, '0');
END;
$$;

ALTER FUNCTION admissions_health_ping() SET search_path = public;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated;
