import { adminClient, clientIp, corsHeaders, json } from "../_shared/common.ts";

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST" && request.method !== "GET") {
    return json({ error: "method_not_allowed" }, 405);
  }

  try {
    const supabase = adminClient();
    const ip = clientIp(request);
    const { data: allowed, error: limitError } = await supabase.rpc("admissions_rate_limit", {
      p_bucket: `health:${ip}`,
      p_limit: 12,
      p_window_seconds: 300,
    });
    if (limitError) return json({ ok: false }, 503);
    if (allowed === false) {
      const { data } = await supabase.from("health_checks").select("last_success_at").eq("id", 1).maybeSingle();
      return json({ ok: Boolean(data?.last_success_at), cached: true });
    }

    const { data: checkedAt, error } = await supabase.rpc("admissions_health_ping");
    if (error) {
      await supabase.from("health_checks").update({
        last_error: "health_ping_failed",
        last_error_at: new Date().toISOString(),
      }).eq("id", 1);
      return json({ ok: false }, 503);
    }
    return json({ ok: true, checkedAt });
  } catch {
    return json({ ok: false }, 503);
  }
});
