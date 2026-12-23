import {
  adminClient,
  BUCKET,
  clientIp,
  corsHeaders,
  detectMime,
  json,
  must,
  sha256Bytes,
  sha256Hex,
} from "../_shared/common.ts";

const MAX_DOC_BYTES = 5 * 1024 * 1024;
const OBJECT = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const supabase = adminClient();
    const allowed = must(await supabase.rpc("admissions_rate_limit", {
      p_bucket: `missing:${clientIp(request)}`, p_limit: 120, p_window_seconds: 600,
    }));
    if (allowed === false) return json({ error: "rate_limited" }, 429);

    const body = await request.json();
    const token = String(body.token ?? "");
    if (!token) return json({ error: "invalid_token" }, 400);
    const requestRow = must(await supabase.from("missing_document_requests").select("*")
      .eq("token_hash", await sha256Hex(token)).maybeSingle());
    if (!requestRow || requestRow.revoked_at) return json({ error: "invalid_token" }, 404);
    if (new Date(requestRow.expires_at).getTime() < Date.now()) return json({ error: "expired" }, 410);

    const application = must(await supabase.from("applications").select("id, status").eq("id", requestRow.application_id).maybeSingle());
    if (!application) return json({ error: "invalid_token" }, 404);
    const items = must(await supabase.from("missing_document_items").select("id, item_key, label, received_at").eq("request_id", requestRow.id)) ?? [];

    if (body.action === "inspect") {
      return json({
        ok: true,
        expiresAt: requestRow.expires_at,
        freeText: requestRow.free_text,
        closed: application.status !== "incomplete",
        items: items.map((item) => ({ key: item.item_key, label: item.label, received: Boolean(item.received_at) })),
      });
    }

    if (body.action !== "prepare" && body.action !== "complete") return json({ error: "unknown_action" }, 400);

    const item = items.find((entry) => entry.item_key === String(body.itemKey ?? ""));
    if (!item) return json({ error: "item_not_requested" }, 400);
    if (item.received_at) return json({ error: "already_received" }, 409);
    // After a decision, or once everything arrived, the link no longer accepts files.
    if (application.status !== "incomplete") return json({ error: "closed" }, 409);

    if (body.action === "prepare") {
      const mimeType = String(body.mimeType ?? "");
      const size = Number(body.size ?? 0);
      if (!["application/pdf", "image/jpeg", "image/png"].includes(mimeType)) return json({ error: "unsupported_type" }, 400);
      if (!Number.isInteger(size) || size <= 0) return json({ error: "invalid_file" }, 400);
      if (size > MAX_DOC_BYTES) return json({ error: "file_too_large" }, 400);
      const storagePath = `${application.id}/${crypto.randomUUID()}`;
      const signed = await supabase.storage.from(BUCKET).createSignedUploadUrl(storagePath);
      if (signed.error || !signed.data) return json({ error: "upload_prepare_failed" }, 500);
      return json({ ok: true, path: storagePath, token: signed.data.token, signedUrl: signed.data.signedUrl });
    }

    const path = String(body.path ?? "");
    const [folder, object, ...rest] = path.split("/");
    if (folder !== application.id || rest.length || !OBJECT.test(object ?? "")) return json({ error: "invalid_path" }, 400);
    const known = must(await supabase.from("application_files").select("id").eq("storage_path", path).maybeSingle());
    if (known) return json({ error: "invalid_path" }, 400);

    const downloaded = await supabase.storage.from(BUCKET).download(path);
    if (downloaded.error || !downloaded.data) return json({ error: "file_missing" }, 400);
    const bytes = new Uint8Array(await downloaded.data.arrayBuffer());
    const mime = detectMime(bytes);
    if (!mime || bytes.byteLength > MAX_DOC_BYTES) {
      await supabase.storage.from(BUCKET).remove([path]);
      return json({ error: "invalid_file" }, 400);
    }

    const now = new Date().toISOString();
    // Reserve the item first so two parallel uploads cannot both be registered.
    const reserved = must(await supabase.from("missing_document_items").update({ received_at: now, received_via: "upload_link" })
      .eq("id", item.id).is("received_at", null).select("id").maybeSingle());
    if (!reserved) {
      await supabase.storage.from(BUCKET).remove([path]);
      return json({ error: "already_received" }, 409);
    }
    const latest = must(await supabase.from("application_files").select("version")
      .eq("application_id", application.id).eq("doc_type", item.item_key)
      .order("version", { ascending: false }).limit(1).maybeSingle());
    const inserted = await supabase.from("application_files").insert({
      application_id: application.id,
      doc_type: item.item_key,
      version: (latest?.version ?? 0) + 1,
      storage_path: path,
      original_filename: String(body.filename ?? "nachreichung.bin").replace(/[^\w.\-]+/g, "_").slice(-120),
      mime_type: mime,
      size_bytes: bytes.byteLength,
      sha256: await sha256Bytes(bytes),
      is_original_submission: false,
    }).select("id").single();
    if (inserted.error || !inserted.data) {
      await supabase.from("missing_document_items").update({ received_at: null, received_via: null }).eq("id", item.id);
      return json({ error: "store_failed" }, 500);
    }
    must(await supabase.from("missing_document_items").update({ file_id: inserted.data.id }).eq("id", item.id));
    must(await supabase.from("application_history").insert({
      application_id: application.id, action: "missing_document_received", actor: "applicant", note: item.label || item.item_key,
    }));

    const remaining = must(await supabase.from("missing_document_items").select("id").eq("request_id", requestRow.id).is("received_at", null)) ?? [];
    if (!remaining.length) {
      must(await supabase.from("missing_document_requests").update({ fulfilled_at: now }).eq("id", requestRow.id));
      must(await supabase.from("applications").update({ status: "pending", updated_at: now }).eq("id", application.id).eq("status", "incomplete"));
    } else {
      must(await supabase.from("applications").update({ updated_at: now }).eq("id", application.id));
    }
    return json({ ok: true, remaining: remaining.length });
  } catch (error) {
    console.error("[admissions-missing-docs]", error instanceof Error ? error.message : "error");
    return json({ error: "unavailable" }, 503);
  }
});
