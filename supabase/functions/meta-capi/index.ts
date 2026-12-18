import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const ALLOWED_EVENTS = new Set([
  "PageView",
  "ViewContent",
  "Lead",
  "CompleteRegistration",
  "InitiateCheckout",
  "Purchase",
]);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

async function sha256Hex(value: string): Promise<string> {
  const normalized = value.trim().toLowerCase();
  const data = new TextEncoder().encode(normalized);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getClientIp(req: Request): string | undefined {
  const cf = req.headers.get("cf-connecting-ip");
  if (cf) return cf.trim();
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  return realIp ? realIp.trim() : undefined;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ ok: false, error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const pixelId = (Deno.env.get("META_PIXEL_ID") || "1148688351131828").trim();
    const accessToken = (Deno.env.get("META_CAPI_TOKEN") || "").trim();
    const testEventCode = (Deno.env.get("META_TEST_EVENT_CODE") || "").trim();

    if (!pixelId || !accessToken) {
      return new Response(JSON.stringify({ ok: false, skipped: true, reason: "META_CAPI_TOKEN not configured" }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return new Response(JSON.stringify({ ok: false, error: "Invalid JSON" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const eventName = String(body.event_name || "").trim();
    if (!ALLOWED_EVENTS.has(eventName)) {
      return new Response(JSON.stringify({ ok: false, error: "Unsupported event_name" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const eventId = String(body.event_id || `ps_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`).slice(0, 128);
    const eventSourceUrl = typeof body.event_source_url === "string"
      ? body.event_source_url.slice(0, 1024)
      : "https://protocolosolar.com.br/";

    const rawUser = (body.user_data && typeof body.user_data === "object") ? body.user_data : {};
    const userData: Record<string, unknown> = {
      client_user_agent: req.headers.get("user-agent") || undefined,
      client_ip_address: getClientIp(req),
    };

    if (typeof rawUser.fbp === "string" && rawUser.fbp.startsWith("fb.")) {
      userData.fbp = rawUser.fbp.slice(0, 128);
    }
    if (typeof rawUser.fbc === "string" && rawUser.fbc.startsWith("fb.")) {
      userData.fbc = rawUser.fbc.slice(0, 256);
    }
    if (typeof rawUser.email === "string" && rawUser.email.includes("@")) {
      userData.em = [await sha256Hex(rawUser.email)];
    }
    if (typeof rawUser.external_id === "string" && rawUser.external_id.trim()) {
      userData.external_id = [await sha256Hex(rawUser.external_id)];
    }

    const customData = (body.custom_data && typeof body.custom_data === "object") ? body.custom_data : undefined;

    const payload: Record<string, unknown> = {
      data: [
        {
          event_name: eventName,
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId,
          action_source: "website",
          event_source_url: eventSourceUrl,
          user_data: userData,
          ...(customData ? { custom_data: customData } : {}),
        },
      ],
    };
    if (testEventCode) {
      payload.test_event_code = testEventCode;
    }

    const metaRes = await fetch(
      `https://graph.facebook.com/v22.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    const metaJson = await metaRes.json().catch(() => ({}));

    return new Response(
      JSON.stringify({
        ok: metaRes.ok,
        event_id: eventId,
        events_received: metaJson?.events_received ?? 0,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (err: any) {
    console.error("[meta-capi] Error:", err?.message || err);
    return new Response(JSON.stringify({ ok: false }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
