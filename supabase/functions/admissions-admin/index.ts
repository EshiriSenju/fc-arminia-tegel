import {
  adminClient,
  BUCKET,
  corsHeaders,
  json,
  must,
  purgeObjects,
  randomToken,
  requireSecret,
  sha256Hex,
} from "../_shared/common.ts";

type Row = Record<string, unknown>;

const PAGE = 100;
const LOCK_MINUTES = 5;
const OPEN = ["pending", "incomplete"];

/** Allowed status changes. Accepted, rejected and withdrawn are final. */
const TRANSITIONS: Record<string, string[]> = {
  pending: ["incomplete", "approved_for_import", "accepted", "rejected", "withdrawn"],
  incomplete: ["pending", "approved_for_import", "accepted", "rejected", "withdrawn"],
  approved_for_import: ["pending", "exported", "rejected"],
  exported: ["pending", "accepted"],
};

function publicApplication(row: Row) {
  const files = (row.application_files ?? []) as Row[];
  return {
    id: row.id,
    applicationNumber: row.application_number,
    submittedAt: row.submitted_at,
    status: row.status,
    requestedTeam: row.requested_team,
    assignedTeam: row.assigned_team,
    payload: row.payload_json,
    decision: row.decision_json,
    emailStatus: row.email_status,
    processingWorkflow: row.processing_workflow,
    selectedTeam: row.assigned_team,
    exportBatchId: row.export_batch_id,
    importConfirmedAt: row.import_confirmed_at,
    importConfirmedBy: row.import_confirmed_by,
    memberUsrId: row.member_usr_id,
    guardianUsrId: row.guardian_usr_id,
    qrReference: row.qr_reference,
    updatedAt: row.updated_at,
    attachments: files
      .sort((a, b) => String(a.doc_type).localeCompare(String(b.doc_type)) || Number(a.version) - Number(b.version))
      .map((file) => ({
        type: file.doc_type,
        filename: file.original_filename,
        mimeType: file.mime_type,
        size: file.size_bytes,
        version: file.version,
        original: file.is_original_submission,
        uploadedAt: file.uploaded_at,
      })),
  };
}

const WITH_FILES = "*, application_files(*)";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);
  const denied = requireSecret(request, "ADMISSIONS_ADMIN_SECRET");
  if (denied) return denied;

  try {
    const supabase = adminClient();
    const body = await request.json();
    const action = String(body.action ?? "");
    const now = () => new Date().toISOString();
    const settings = async (): Promise<Record<string, string>> =>
      Object.fromEntries((must(await supabase.from("admissions_settings").select("key, value")) ?? []).map((row) => [row.key, row.value]));

    if (action === "health") {
      const checkedAt = must(await supabase.rpc("admissions_health_ping"));
      const health = must(await supabase.from("health_checks").select("*").eq("id", 1).maybeSingle());
      return json({ ok: true, checkedAt, health });
    }

    if (action === "settings") {
      const map = await settings();
      if (body.processingMode === "automatic" || body.processingMode === "manual") {
        must(await supabase.from("admissions_settings").upsert({ key: "processing_mode", value: body.processingMode, updated_at: now() }));
        map.processing_mode = body.processingMode;
      }
      return json({
        processingMode: map.processing_mode === "manual" ? "manual" : "automatic",
        retentionDays: {
          accepted: Number(map.retention_accepted_days ?? 365),
          rejected: Number(map.retention_rejected_days ?? 180),
          incomplete: Number(map.retention_incomplete_days ?? 90),
          withdrawn: Number(map.retention_withdrawn_days ?? 90),
          pending: Number(map.retention_pending_days ?? 365),
        },
      });
    }

    if (action === "sync") {
      // Pages are ordered by change time. The cursor is the change time of the last returned row, so rows that
      // change while a page is being read are delivered again instead of being skipped.
      const since = String(body.since ?? "1970-01-01T00:00:00.000Z");
      const rows = (must(await supabase.from("applications").select(WITH_FILES)
        .neq("status", "staging").gte("updated_at", since)
        .order("updated_at", { ascending: true }).order("id", { ascending: true }).limit(PAGE)) ?? []) as Row[];
      const applications = rows.map(publicApplication);
      const more = rows.length === PAGE && rows[PAGE - 1].updated_at !== since;
      if (!more) {
        // Every open application is always included, so a row lost locally is recovered by the next sync.
        const open = (must(await supabase.from("applications").select(WITH_FILES).in("status", OPEN)
          .order("submitted_at", { ascending: true }).limit(1000)) ?? []) as Row[];
        for (const row of open) if (!applications.some((item) => item.id === row.id)) applications.push(publicApplication(row));
        must(await supabase.from("health_checks").update({ last_sync_at: now() }).eq("id", 1));
      }
      return json({ applications, cursor: rows.length ? rows[rows.length - 1].updated_at : since, more });
    }

    if (action === "list") {
      let query = supabase.from("applications").select(WITH_FILES).neq("status", "staging").order("submitted_at", { ascending: true });
      if (body.status) query = query.eq("status", body.status);
      return json({ applications: ((must(await query) ?? []) as Row[]).map(publicApplication) });
    }

    if (action === "get") {
      const row = must(await supabase.from("applications").select(WITH_FILES).eq("id", body.id).maybeSingle()) as Row | null;
      if (!row || row.status === "staging") return json({ error: "not_found" }, 404);
      const history = must(await supabase.from("application_history").select("*").eq("application_id", row.id).order("created_at", { ascending: false }));
      const emails = must(await supabase.from("email_outbox").select("*").eq("application_id", row.id).order("created_at", { ascending: false }));
      const requests = must(await supabase.from("missing_document_requests")
        .select("id, expires_at, free_text, created_at, fulfilled_at, revoked_at, missing_document_items(id, item_key, label, received_at, received_via)")
        .eq("application_id", row.id).order("created_at", { ascending: false }));
      return json({ application: publicApplication(row), history, emails, requests });
    }

    if (action === "claim") {
      const owner = String(body.owner ?? "admidio").replace(/[^\w-]/g, "");
      const row = must(await supabase.from("applications").select("id, status").eq("id", body.id).maybeSingle());
      if (!row || row.status === "staging") return json({ error: "not_found" }, 404);
      const lock = `${owner}.${randomToken(8)}`;
      // One conditional UPDATE decides the winner. A live claim is never stolen, including by the same owner.
      // An interrupted request can retry after the five-minute expiry.
      const claimed = must(await supabase.from("applications")
        .update({ lock_token: lock, lock_until: new Date(Date.now() + LOCK_MINUTES * 60000).toISOString() })
        .eq("id", body.id).in("status", [...OPEN, "approved_for_import", "exported"])
        .or(`lock_until.is.null,lock_until.lt.${now()}`)
        .select("id").maybeSingle());
      if (!claimed) return json({ error: "locked", status: row.status }, 409);
      return json({ ok: true, lock });
    }

    if (action === "release") {
      must(await supabase.from("applications").update({ lock_token: null, lock_until: null }).eq("id", body.id).eq("lock_token", String(body.lock ?? "")));
      return json({ ok: true });
    }

    if (action === "status") {
      const row = must(await supabase.from("applications").select("*").eq("id", body.id).maybeSingle());
      if (!row || row.status === "staging") return json({ error: "not_found" }, 404);
      const target = String(body.status ?? row.status);
      const changes = target !== row.status;
      const expected = Array.isArray(body.expectedStatus) ? body.expectedStatus : [];
      if (changes && ((expected.length && !expected.includes(row.status)) || !(TRANSITIONS[row.status] ?? []).includes(target))) {
        return json({ error: "conflict", status: row.status }, 409);
      }
      if (!changes && body.memberUsrId && row.member_usr_id && Number(row.member_usr_id) !== Number(body.memberUsrId)) {
        return json({ error: "conflict", status: row.status }, 409);
      }
      const patch: Row = { status: target, updated_at: now() };
      if (changes) Object.assign(patch, { lock_token: null, lock_until: null });
      if (body.decision) patch.decision_json = body.decision;
      if (body.emailStatus) patch.email_status = body.emailStatus;
      if (body.selectedTeam) patch.assigned_team = body.selectedTeam;
      if (body.memberUsrId) patch.member_usr_id = body.memberUsrId;
      if (body.guardianUsrId) patch.guardian_usr_id = body.guardianUsrId;
      if (body.processingWorkflow ?? body.workflow) patch.processing_workflow = body.processingWorkflow ?? body.workflow;
      if (body.importConfirmedAt) patch.import_confirmed_at = body.importConfirmedAt;
      if (body.importConfirmedBy) patch.import_confirmed_by = body.importConfirmedBy;
      if (target === "pending" && changes) patch.export_batch_id = null;
      const updated = must(await supabase.from("applications").update(patch).eq("id", body.id).eq("status", row.status).select(WITH_FILES).maybeSingle()) as Row | null;
      if (!updated) return json({ error: "conflict" }, 409);
      if (changes) {
        must(await supabase.from("application_history").insert({
          application_id: body.id, action: target, actor: String(body.actor ?? "admidio"), note: body.note ?? null, details: body.decision ?? null,
        }));
        if (["accepted", "rejected", "withdrawn", "approved_for_import"].includes(target)) {
          must(await supabase.from("missing_document_requests").update({ revoked_at: now() }).eq("application_id", body.id).is("revoked_at", null).is("fulfilled_at", null));
        }
      }
      return json({ ok: true, changed: changes, application: publicApplication(updated) });
    }

    if (action === "attachment") {
      let query = supabase.from("application_files").select("*").eq("application_id", body.id).eq("doc_type", body.docType);
      if (body.version) query = query.eq("version", Number(body.version));
      const file = must(await query.order("version", { ascending: false }).limit(1).maybeSingle());
      if (!file) return json({ error: "not_found" }, 404);
      const signed = await supabase.storage.from(BUCKET).createSignedUrl(file.storage_path, 60);
      if (signed.error || !signed.data) return json({ error: "unavailable" }, 503);
      return json({ ok: true, url: signed.data.signedUrl, mimeType: file.mime_type, filename: file.original_filename });
    }

    if (action === "email") {
      const idempotencyKey = String(body.idempotencyKey ?? "");
      if (!idempotencyKey) return json({ error: "invalid_request" }, 400);
      const status = String(body.status ?? "pending");
      const entry: Row = {
        status,
        delivery_detail: body.deliveryDetail ?? null,
        sent_at: status === "delivered" ? now() : null,
      };
      const existing = must(await supabase.from("email_outbox").select("*").eq("idempotency_key", idempotencyKey).maybeSingle());
      if (existing) {
        if (existing.status === "delivered") return json({ ok: true, duplicate: true });
        must(await supabase.from("email_outbox").update(entry).eq("id", existing.id).neq("status", "delivered"));
        return json({ ok: true, duplicate: false });
      }
      const inserted = await supabase.from("email_outbox").insert({
        application_id: body.id, kind: body.kind, idempotency_key: idempotencyKey,
        recipient: body.recipient, subject: body.subject, body: body.body, ...entry,
      });
      if (inserted.error) {
        const raced = must(await supabase.from("email_outbox").select("id").eq("idempotency_key", idempotencyKey).maybeSingle());
        if (raced) return json({ ok: true, duplicate: true });
        throw new Error("database_error");
      }
      return json({ ok: true, duplicate: false });
    }

    if (action === "request-missing") {
      const items = (Array.isArray(body.items) ? body.items : []) as Row[];
      if (!items.length) return json({ error: "no_items" }, 400);
      const moved = must(await supabase.from("applications").update({ status: "incomplete", updated_at: now(), lock_token: null, lock_until: null })
        .eq("id", body.id).in("status", OPEN).select("id").maybeSingle());
      if (!moved) return json({ error: "conflict" }, 409);
      // Only the newest request stays usable.
      must(await supabase.from("missing_document_requests").update({ revoked_at: now() }).eq("application_id", body.id).is("revoked_at", null).is("fulfilled_at", null));
      const token = randomToken(24);
      const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      const created = must(await supabase.from("missing_document_requests").insert({
        application_id: body.id, token_hash: await sha256Hex(token), expires_at: expires, free_text: body.freeText || null,
      }).select("id").single());
      must(await supabase.from("missing_document_items").insert(items.map((item) => ({
        request_id: created!.id, item_key: String(item.key), label: String(item.label ?? item.key),
      }))));
      must(await supabase.from("application_history").insert({
        application_id: body.id, action: "missing_documents_requested", actor: String(body.actor ?? "admidio"),
        note: items.map((item) => String(item.label ?? item.key)).join(", "),
      }));
      return json({ ok: true, token, expiresAt: expires, requestId: created!.id });
    }

    if (action === "mark-received") {
      must(await supabase.from("missing_document_items").update({ received_at: now(), received_via: body.via ?? "in_person" }).eq("id", body.itemId));
      return json({ ok: true });
    }

    if (action === "export-batch") {
      const ids = (Array.isArray(body.applicationIds) ? body.applicationIds : []).map(String);
      if (!ids.length) return json({ error: "no_applications" }, 400);
      const batchId = randomToken(8);
      must(await supabase.from("export_batches").insert({ id: batchId, created_by: body.createdBy ?? "admidio", csv_sha256: body.csvSha256 ?? null, status: "exported" }));
      // Only applications explicitly approved for manual import can be exported, and only once.
      const exported = must(await supabase.from("applications").update({
        status: "exported", export_batch_id: batchId, processing_workflow: "manual", updated_at: now(), lock_token: null, lock_until: null,
      }).in("id", ids).eq("status", "approved_for_import").select("id")) ?? [];
      if (exported.length) {
        must(await supabase.from("export_batch_items").insert(exported.map((row) => ({ batch_id: batchId, application_id: row.id }))));
        must(await supabase.from("application_history").insert(exported.map((row) => ({
          application_id: row.id, action: "exported", actor: String(body.createdBy ?? "admidio"), note: `Export ${batchId}`,
        }))));
      } else {
        must(await supabase.from("export_batches").delete().eq("id", batchId));
      }
      return json({ ok: true, batchId: exported.length ? batchId : null, applicationIds: exported.map((row) => row.id) });
    }

    if (action === "retention") {
      const map = await settings();
      const days = (key: string, fallback: number) => new Date(Date.now() - Number(map[key] ?? fallback) * 86400000).toISOString();
      const rules: Array<[string, string]> = [
        ["accepted", days("retention_accepted_days", 365)],
        ["rejected", days("retention_rejected_days", 180)],
        ["incomplete", days("retention_incomplete_days", 90)],
        ["withdrawn", days("retention_withdrawn_days", 90)],
        ["pending", days("retention_pending_days", 365)],
        ["staging", new Date(Date.now() - Number(map.retention_staging_hours ?? 24) * 3600000).toISOString()],
      ];
      let removed = 0;
      let failed = 0;
      for (const [status, cutoff] of rules) {
        const rows = must(await supabase.from("applications").select("id").eq("status", status).lt("updated_at", cutoff).limit(200)) ?? [];
        for (const row of rows) {
          // The row stays until its private files are gone, so a storage failure is retried by the next run.
          if (!await purgeObjects(supabase, row.id)) { failed++; continue; }
          const deleted = await supabase.from("applications").delete().eq("id", row.id).select("id");
          if (deleted.error || !deleted.data?.length) failed++;
          else removed++;
        }
      }
      return json({ ok: failed === 0, removed, failed });
    }

    if (action === "archive") {
      const row = must(await supabase.from("applications").select("*").eq("id", body.id).maybeSingle());
      if (!row) return json({ error: "not_found" }, 404);
      const files = must(await supabase.from("application_files").select("*").eq("application_id", row.id)) ?? [];
      const signed = [];
      for (const file of files) {
        const url = await supabase.storage.from(BUCKET).createSignedUrl(file.storage_path, 60);
        signed.push({ ...file, url: url.data?.signedUrl ?? null });
      }
      return json({ application: row, files: signed });
    }

    return json({ error: "unknown_action" }, 400);
  } catch (error) {
    console.error("[admissions-admin]", error instanceof Error ? error.message : "error");
    return json({ error: "unavailable" }, 503);
  }
});
