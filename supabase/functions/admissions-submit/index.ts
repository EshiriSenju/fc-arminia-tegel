import {
  adminClient,
  ageOn,
  BUCKET,
  clientIp,
  corsHeaders,
  detectMime,
  json,
  must,
  randomToken,
  requireSecret,
  sha256Bytes,
  sha256Hex,
  stripSecrets,
} from "../_shared/common.ts";

const MAX_DOC_BYTES = 5 * 1024 * 1024;
const MAX_PDF_BYTES = 15 * 1024 * 1024;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DOC_TYPES = [
  "passfoto", "geburtsurkunde", "ausweiskopie", "meldebescheinigung", "passkopie",
  "kuendigungsbestaetigung", "original_pdf",
];
const DRAFT_DOC_TYPES = DOC_TYPES.filter((type) => type !== "original_pdf");

async function draftAuthorized(
  supabase: ReturnType<typeof adminClient>,
  id: string,
  secret: string,
): Promise<Record<string, unknown> | null> {
  if (!UUID.test(id) || secret.length < 32) return null;
  const row = must(await supabase.from("admission_drafts").select("id, secret_hash, payload_json").eq("id", id).maybeSingle());
  if (!row || row.secret_hash !== await sha256Hex(secret)) return null;
  return row as Record<string, unknown>;
}

async function handleDraft(
  supabase: ReturnType<typeof adminClient>,
  action: string,
  body: Record<string, unknown>,
): Promise<Response> {
  const id = String(body.id ?? "");
  const secret = String(body.draftSecret ?? "");
  if (action === "draft_create") {
    if (!UUID.test(id) || secret.length < 32) return json({ error: "invalid_request" }, 400);
    const payload = stripSecrets((body.payload ?? {}) as Record<string, unknown>);
    const inserted = await supabase.from("admission_drafts").insert({
      id,
      secret_hash: await sha256Hex(secret),
      payload_json: payload,
    });
    if (inserted.error) return json({ error: "draft_exists" }, 409);
    return json({ ok: true, id });
  }

  const row = await draftAuthorized(supabase, id, secret);
  if (!row) return json({ error: "not_found" }, 404);

  if (action === "draft_get") {
    return json({ ok: true, payload: row.payload_json });
  }
  if (action === "draft_save") {
    const payload = stripSecrets((body.payload ?? {}) as Record<string, unknown>);
    must(await supabase.from("admission_drafts").update({
      payload_json: payload,
      updated_at: new Date().toISOString(),
    }).eq("id", id));
    return json({ ok: true });
  }
  if (action === "draft_upload") {
    const docType = String(body.docType ?? "");
    const size = Number(body.size ?? 0);
    const mimeType = String(body.mimeType ?? "");
    if (!DRAFT_DOC_TYPES.includes(docType) || !Number.isInteger(size) || size <= 0 || size > MAX_DOC_BYTES) {
      return json({ error: "invalid_file" }, 400);
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(mimeType)) return json({ error: "unsupported_type" }, 400);
    const storagePath = `drafts/${id}/${docType}`;
    const signed = await supabase.storage.from(BUCKET).createSignedUploadUrl(storagePath, { upsert: true });
    if (signed.error || !signed.data) return json({ error: "upload_prepare_failed" }, 500);
    return json({ ok: true, signedUrl: signed.data.signedUrl, path: storagePath });
  }
  if (action === "draft_file") {
    const docType = String(body.docType ?? "");
    if (!DRAFT_DOC_TYPES.includes(docType)) return json({ error: "invalid_file" }, 400);
    const signed = await supabase.storage.from(BUCKET).createSignedUrl(`drafts/${id}/${docType}`, 60);
    if (signed.error || !signed.data) return json({ error: "file_missing" }, 404);
    return json({ ok: true, url: signed.data.signedUrl });
  }
  if (action === "draft_delete") {
    const paths = DRAFT_DOC_TYPES.map((type) => `drafts/${id}/${type}`);
    await supabase.storage.from(BUCKET).remove(paths);
    must(await supabase.from("admission_drafts").delete().eq("id", id));
    return json({ ok: true });
  }
  return json({ error: "unknown_action" }, 400);
}

async function confirmationAuthorized(
  supabase: ReturnType<typeof adminClient>,
  number: string,
  token: string,
): Promise<Record<string, unknown> | null> {
  if (!/^AT-\d{4}-\d{6}$/.test(number) || token.length < 24) return null;
  const row = must(await supabase.from("admission_confirmations")
    .select("id, application_number, confirmation_token_hash, payload_json, archived_at, confirmation_email_sent, confirmation_email_sent_at")
    .eq("application_number", number).maybeSingle());
  if (!row || row.confirmation_token_hash !== await sha256Hex(token)) return null;
  return row as Record<string, unknown>;
}

function confirmationPayload(row: Record<string, unknown>): Record<string, unknown> {
  const payload = { ...((row.payload_json ?? {}) as Record<string, unknown>) };
  payload.id = row.id;
  payload.applicationNumber = row.application_number;
  if (row.archived_at) payload.archivedAt = row.archived_at;
  payload.confirmationEmailSent = Boolean(row.confirmation_email_sent);
  if (row.confirmation_email_sent_at) payload.confirmationEmailSentAt = row.confirmation_email_sent_at;
  return payload;
}

async function signedApplicationFile(
  supabase: ReturnType<typeof adminClient>,
  applicationId: string,
  docType: string,
): Promise<Response> {
  const file = must(await supabase.from("application_files").select("storage_path, mime_type, original_filename")
    .eq("application_id", applicationId).eq("doc_type", docType).is("superseded_at", null)
    .order("version", { ascending: false }).limit(1).maybeSingle());
  if (!file) return json({ error: "file_missing" }, 404);
  const signed = await supabase.storage.from(BUCKET).createSignedUrl(file.storage_path, 60);
  if (signed.error || !signed.data) return json({ error: "file_missing" }, 404);
  return json({ ok: true, url: signed.data.signedUrl, mimeType: file.mime_type, filename: file.original_filename });
}

async function handleConfirmation(
  supabase: ReturnType<typeof adminClient>,
  action: string,
  body: Record<string, unknown>,
): Promise<Response> {
  if (action === "confirmation_save") {
    const id = String(body.id ?? "");
    const number = String(body.applicationNumber ?? "");
    const token = String(body.confirmationToken ?? "");
    if (!UUID.test(id) || !/^AT-\d{4}-\d{6}$/.test(number) || token.length < 24) {
      return json({ error: "invalid_request" }, 400);
    }
    const application = must(await supabase.from("applications").select("id, application_number").eq("id", id).maybeSingle());
    if (!application || application.application_number !== number) return json({ error: "not_found" }, 404);
    const payload = stripSecrets((body.payload ?? {}) as Record<string, unknown>);
    payload.id = id;
    payload.applicationNumber = number;
    const saved = await supabase.from("admission_confirmations").upsert({
      id,
      application_number: number,
      confirmation_token_hash: await sha256Hex(token),
      payload_json: payload,
      updated_at: new Date().toISOString(),
    });
    if (saved.error) return json({ error: "confirmation_save_failed" }, 500);
    return json({ ok: true, id, applicationNumber: number });
  }

  const number = String(body.applicationNumber ?? "");
  const token = String(body.confirmationToken ?? "");
  const row = await confirmationAuthorized(supabase, number, token);
  if (!row) return json({ error: "not_found" }, 404);

  if (action === "confirmation_get") {
    return json({ ok: true, payload: confirmationPayload(row) });
  }
  if (action === "confirmation_file") {
    const docType = String(body.docType ?? "");
    if (!DRAFT_DOC_TYPES.includes(docType)) return json({ error: "invalid_file" }, 400);
    return await signedApplicationFile(supabase, String(row.id), docType);
  }
  if (action === "confirmation_pdf") {
    return await signedApplicationFile(supabase, String(row.id), "original_pdf");
  }
  if (action === "confirmation_mark") {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.archived === true && !row.archived_at) patch.archived_at = new Date().toISOString();
    if (body.confirmationEmailSent === true) {
      patch.confirmation_email_sent = true;
      patch.confirmation_email_sent_at = new Date().toISOString();
    }
    must(await supabase.from("admission_confirmations").update(patch).eq("id", row.id));
    const updated = await confirmationAuthorized(supabase, number, token);
    return json({ ok: true, payload: confirmationPayload(updated ?? row) });
  }
  return json({ error: "unknown_action" }, 400);
}

function requiredDocs(payload: Record<string, unknown>): string[] {
  const types = ["passfoto", ageOn(String(payload.geburtsdatum ?? "")) >= 18 ? "ausweiskopie" : "geburtsurkunde"];
  const nationality = String(payload.staatsangehoerigkeit ?? "").trim();
  if (nationality && nationality !== "Deutsch") types.push("meldebescheinigung", "passkopie");
  return types;
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const denied = requireSecret(request, "ADMISSIONS_SUBMIT_SECRET");
  if (denied) return denied;

  try {
    const supabase = adminClient();
    const limit = async (bucket: string, max: number) =>
      must(await supabase.rpc("admissions_rate_limit", { p_bucket: `${bucket}:${clientIp(request)}`, p_limit: max, p_window_seconds: 600 })) !== false;

    const body = await request.json();
    const action = String(body.action ?? "start");
    if (action.startsWith("draft_")) {
      if (!await limit("draft-call", 600)) return json({ error: "rate_limited" }, 429);
      return await handleDraft(supabase, action, body as Record<string, unknown>);
    }
    if (action.startsWith("confirmation_")) {
      if (!await limit("confirmation-call", 600)) return json({ error: "rate_limited" }, 429);
      return await handleConfirmation(supabase, action, body as Record<string, unknown>);
    }
    // One submission needs three calls, so calls and newly created applications are limited separately.
    if (!await limit("submit-call", 120)) return json({ error: "rate_limited" }, 429);

    if (action === "start") {
      const id = String(body.id ?? "");
      const idempotencyKey = String(body.idempotencyKey ?? id);
      const payload = stripSecrets((body.payload ?? {}) as Record<string, unknown>);
      const files = Array.isArray(body.files) ? body.files as Array<Record<string, unknown>> : [];
      if (!UUID.test(id) || !idempotencyKey) return json({ error: "invalid_request" }, 400);

      for (const file of files) {
        const docType = String(file.docType ?? "");
        const size = Number(file.size ?? 0);
        if (!DOC_TYPES.includes(docType) || !Number.isInteger(size) || size <= 0) return json({ error: "invalid_file" }, 400);
        if (size > (docType === "original_pdf" ? MAX_PDF_BYTES : MAX_DOC_BYTES)) return json({ error: "file_too_large", docType }, 400);
        if (!["application/pdf", "image/jpeg", "image/png"].includes(String(file.mimeType ?? ""))) {
          return json({ error: "unsupported_type", docType }, 400);
        }
      }

      const find = async () =>
        must(await supabase.from("applications").select("*").eq("idempotency_key", idempotencyKey).maybeSingle());
      let application = await find();

      if (!application) {
        if (!await limit("submit-new", 20)) return json({ error: "rate_limited" }, 429);
        const number = must(await supabase.rpc("admissions_next_application_number"));
        const qrReference = randomToken(18);
        const insert = await supabase.from("applications").insert({
          id,
          application_number: number,
          idempotency_key: idempotencyKey,
          status: "staging",
          requested_team: payload.mannschaft ?? null,
          payload_json: payload,
          confirmation_token_hash: await sha256Hex(String(body.confirmationToken ?? randomToken())),
          qr_reference: qrReference,
          trainer_qr_payload: `ATQR:${qrReference}`,
          template_versions: body.templateVersions ?? {},
          consent_records: body.consentRecords ?? {},
          signatures_json: payload.signatures ?? {},
        }).select("*").single();
        if (insert.error) {
          // A parallel request of the same applicant created the row first.
          application = await find();
          if (!application) return json({ error: "staging_failed" }, 500);
        } else {
          application = insert.data;
          must(await supabase.from("application_history").insert({ application_id: id, action: "staging_created", actor: "website" }));
        }
      } else if (application.status === "staging") {
        // The applicant may have corrected answers after a failed attempt.
        const patch: Record<string, unknown> = {
          payload_json: payload,
          requested_team: payload.mannschaft ?? null,
          signatures_json: payload.signatures ?? {},
          updated_at: new Date().toISOString(),
        };
        if (body.templateVersions) patch.template_versions = body.templateVersions;
        if (body.consentRecords) patch.consent_records = body.consentRecords;
        if (body.confirmationToken) patch.confirmation_token_hash = await sha256Hex(String(body.confirmationToken));
        const updated = must(await supabase.from("applications").update(patch)
          .eq("id", application.id).eq("status", "staging").select("*").maybeSingle());
        application = updated ?? await find();
      }

      if (application.status !== "staging") {
        const { data: original } = await supabase.from("application_files").select("sha256")
          .eq("application_id", application.id).eq("doc_type", "original_pdf").eq("version", 1).maybeSingle();
        return json({
          ok: true,
          duplicate: true,
          id: application.id,
          applicationNumber: application.application_number,
          status: application.status,
          qrReference: application.qr_reference,
          originalPdfSha256: original?.sha256 ?? null,
        });
      }

      const staged = must(await supabase.from("application_files").select("id, doc_type, storage_path").eq("application_id", application.id)) ?? [];
      const obsolete: string[] = [];
      if (body.completeFileSet === true) {
        const keep = new Set([...files.map((file) => String(file.docType)), "original_pdf"]);
        for (const file of staged.filter((entry) => !keep.has(entry.doc_type))) {
          must(await supabase.from("application_files").delete().eq("id", file.id));
          obsolete.push(file.storage_path);
        }
      }

      const uploads = [];
      for (const file of files) {
        const docType = String(file.docType);
        const objectId = crypto.randomUUID();
        const storagePath = `${application.id}/${objectId}`;
        const signed = await supabase.storage.from(BUCKET).createSignedUploadUrl(storagePath);
        if (signed.error || !signed.data) return json({ error: "upload_prepare_failed" }, 500);
        must(await supabase.from("application_files").upsert({
          application_id: application.id,
          doc_type: docType,
          version: 1,
          object_id: objectId,
          storage_path: storagePath,
          original_filename: String(file.filename ?? "upload.bin").replace(/[^\w.\-]+/g, "_"),
          mime_type: String(file.mimeType),
          size_bytes: Number(file.size),
          sha256: null,
          is_original_submission: true,
        }, { onConflict: "application_id,doc_type,version" }));
        const previous = staged.find((entry) => entry.doc_type === docType);
        if (previous) obsolete.push(previous.storage_path);
        uploads.push({ docType, path: storagePath, token: signed.data.token, signedUrl: signed.data.signedUrl });
      }
      if (obsolete.length) await supabase.storage.from(BUCKET).remove(obsolete);

      return json({
        ok: true,
        id: application.id,
        applicationNumber: application.application_number,
        status: application.status,
        qrReference: application.qr_reference,
        uploads,
      });
    }

    if (action === "finalize") {
      const id = String(body.id ?? "");
      if (!UUID.test(id)) return json({ error: "not_found" }, 404);
      const idempotencyKey = String(body.idempotencyKey ?? id);
      const application = must(await supabase.from("applications").select("*").eq("id", id).maybeSingle());
      if (!application || application.idempotency_key !== idempotencyKey) return json({ error: "not_found" }, 404);

      const storedFiles = must(await supabase.from("application_files").select("*").eq("application_id", id)) ?? [];
      const done = (row: Record<string, unknown>, duplicate: boolean, pdfSha: string | null) => json({
        ok: true,
        duplicate,
        id,
        applicationNumber: row.application_number,
        status: row.status,
        submittedAt: row.submitted_at,
        qrReference: row.qr_reference,
        originalPdfSha256: pdfSha,
      });
      const originalSha = () => storedFiles.find((file) => file.doc_type === "original_pdf" && file.version === 1)?.sha256 ?? null;
      if (application.status !== "staging") return done(application, true, originalSha());

      const present = new Set(storedFiles.map((file) => file.doc_type));
      for (const type of [...requiredDocs(application.payload_json as Record<string, unknown>), "original_pdf"]) {
        if (!present.has(type)) return json({ error: "missing_file", docType: type }, 400);
      }

      let pdfSha: string | null = null;
      for (const file of storedFiles) {
        const downloaded = await supabase.storage.from(BUCKET).download(file.storage_path);
        if (downloaded.error || !downloaded.data) return json({ error: "file_missing", docType: file.doc_type }, 400);
        const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
        const mime = detectMime(bytes);
        const max = file.doc_type === "original_pdf" ? MAX_PDF_BYTES : MAX_DOC_BYTES;
        const wrongKind = file.doc_type === "original_pdf" && mime !== "application/pdf";
        if (!mime || wrongKind || bytes.byteLength > max || bytes.byteLength !== file.size_bytes) {
          return json({ error: "invalid_file", docType: file.doc_type }, 400);
        }
        const digest = await sha256Bytes(bytes);
        if (file.doc_type === "original_pdf") pdfSha = digest;
        must(await supabase.from("application_files").update({ sha256: digest, mime_type: mime }).eq("id", file.id));
      }

      const submittedAt = new Date().toISOString();
      const updated = must(await supabase.from("applications").update({
        status: "pending",
        submitted_at: submittedAt,
        updated_at: submittedAt,
      }).eq("id", id).eq("status", "staging").select("*").maybeSingle());
      if (!updated) {
        const again = must(await supabase.from("applications").select("*").eq("id", id).maybeSingle());
        return done(again ?? application, true, pdfSha);
      }
      must(await supabase.from("application_history").insert({ application_id: id, action: "submitted", actor: "website" }));
      return done(updated, false, pdfSha);
    }

    if (action === "confirmation") {
      const number = String(body.applicationNumber ?? "");
      const token = String(body.confirmationToken ?? "");
      const application = must(await supabase.from("applications")
        .select("id, application_number, status, qr_reference, confirmation_token_hash, trainer_qr_payload")
        .eq("application_number", number).maybeSingle());
      if (!application || application.confirmation_token_hash !== await sha256Hex(token)) return json({ error: "not_found" }, 404);
      return json({
        ok: true,
        id: application.id,
        applicationNumber: application.application_number,
        status: application.status,
        qrReference: application.qr_reference,
        qrPayload: application.trainer_qr_payload,
      });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (error) {
    console.error("[admissions-submit]", error instanceof Error ? error.message : "error");
    return json({ error: "unavailable" }, 503);
  }
});
