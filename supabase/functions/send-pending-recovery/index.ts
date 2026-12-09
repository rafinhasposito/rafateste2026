import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildBrandedHtml(bodyText: string, checkoutUrl: string): string {
  const paragraphs = bodyText
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;line-height:1.65;color:#1F2937;font-size:15px;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");

  return `<!doctype html>
<html lang="pt-BR">
<body style="margin:0;padding:24px 12px;background:#F4EAE0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:0 auto;background:#FFFDF9;border-radius:20px;border:1px solid #E5D4B8;overflow:hidden;box-shadow:0 16px 40px rgba(16,22,34,0.08);">
    <div style="background:#0B101B;padding:24px 28px;text-align:center;">
      <div style="color:#F5D993;font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;">PROTOCOLO SOLAR</div>
      <div style="color:#FFFFFF;font-size:20px;margin-top:6px;font-family:Georgia,serif;">Seu próximo ciclo já está esperando</div>
    </div>
    <div style="padding:28px;">
      ${paragraphs}
      <div style="text-align:center;margin:26px 0 8px;">
        <a href="${escapeHtml(checkoutUrl)}" style="display:inline-block;padding:14px 28px;border-radius:999px;background:linear-gradient(135deg,#F5D993 0%,#D69B2B 100%);color:#101622;text-decoration:none;font-weight:800;font-size:14px;">
          Retomar meu acesso agora →
        </a>
      </div>
    </div>
    <div style="padding:16px 28px;background:#FAF6F0;border-top:1px solid #EFE4D2;text-align:center;font-size:12px;color:#6B7280;">
      Protocolo Solar · <a href="https://protocolosolar.com.br" style="color:#8D6914;text-decoration:none;">protocolosolar.com.br</a>
    </div>
  </div>
</body>
</html>`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization") || req.headers.get("authorization");
    const token = authHeader?.replace(/^Bearer\s+/i, "")?.trim();
    if (!token) {
      return new Response(JSON.stringify({ error: "Missing authorization token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(token);
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: adminRole } = await supabaseAdmin
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (!adminRole) {
      return new Response(JSON.stringify({ error: "Apenas administradores podem executar esta ação." }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const action = String(body?.action || "");

    if (action === "cleanup_24h") {
      const hours = Math.max(1, Number(body?.hours || 24));
      const cutoff = new Date(Date.now() - hours * 3600_000).toISOString();
      const { data: deletedRows, error: delErr } = await supabaseAdmin
        .from("credit_orders")
        .delete()
        .eq("status", "pending")
        .lt("created_at", cutoff)
        .select("id");

      if (delErr) throw delErr;
      return new Response(
        JSON.stringify({ ok: true, deleted: deletedRows?.length || 0, cutoff }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "send_recovery") {
      const resendKey = (Deno.env.get("RESEND_API_KEY") || "").trim();
      if (!resendKey) {
        return new Response(
          JSON.stringify({
            ok: false,
            missingSecret: "RESEND_API_KEY",
            error: "Configure a secret RESEND_API_KEY no Supabase para disparos automáticos 1-a-1.",
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const fromEmail =
        (Deno.env.get("RESEND_FROM_EMAIL") || "").trim() ||
        "Protocolo Solar <contato@protocolosolar.com.br>";
      const subjectTemplate = String(body?.subject || "Seu mapa do Protocolo Solar ficou esperando por você");
      const bodyTemplate = String(body?.body || "");
      const recipients = Array.isArray(body?.recipients) ? body.recipients : [];

      let sent = 0;
      let failed = 0;
      const errors: string[] = [];

      for (const rec of recipients.slice(0, 100)) {
        const email = String(rec?.email || "").trim();
        if (!email || !email.includes("@")) continue;
        const firstName = String(rec?.name || "Cliente").split(" ")[0] || "Cliente";
        const pkgLabel = String(rec?.package_label || "Créditos Protocolo Solar");
        const valor = String(rec?.amount_formatted || "");
        const checkoutUrl = String(rec?.checkout_url || "https://protocolosolar.com.br/creditos");

        const render = (tpl: string) =>
          tpl
            .replace(/\{nome\}/gi, firstName)
            .replace(/\{pacote\}/gi, pkgLabel)
            .replace(/\{valor\}/gi, valor)
            .replace(/\{link\}/gi, checkoutUrl);

        const personalizedSubject = render(subjectTemplate);
        const personalizedBody = render(bodyTemplate);

        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            subject: personalizedSubject,
            text: personalizedBody,
            html: buildBrandedHtml(personalizedBody, checkoutUrl),
          }),
        });

        if (res.ok) {
          sent++;
        } else {
          failed++;
          const txt = await res.text().catch(() => "");
          errors.push(`${email}: ${res.status} ${txt.slice(0, 120)}`);
        }
      }

      return new Response(
        JSON.stringify({ ok: true, sent, failed, errors: errors.slice(0, 5) }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err?.message || "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
