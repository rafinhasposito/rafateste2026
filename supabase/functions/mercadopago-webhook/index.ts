import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.7.1";

async function sha256Hex(value: string): Promise<string> {
  const data = new TextEncoder().encode(value.trim().toLowerCase());
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function sendMetaCapiPurchase(params: {
  orderId: string;
  amount: number;
  email?: string | null;
  userId?: string | null;
  paymentMethod?: string | null;
}) {
  const accessToken = (Deno.env.get("META_CAPI_TOKEN") || "").trim();
  const pixelId = (Deno.env.get("META_PIXEL_ID") || "1148688351131828").trim();
  if (!accessToken || !pixelId) return;

  try {
    const userData: Record<string, unknown> = {};
    if (params.email && params.email.includes("@")) {
      userData.em = [await sha256Hex(params.email)];
    }
    if (params.userId) {
      userData.external_id = [await sha256Hex(params.userId)];
    }

    const tierName = params.amount <= 25 ? "single_house" : params.amount <= 60 ? "three_cities" : "full_12_houses";
    const eventId = `ps_purchase_${params.orderId}`;

    const res = await fetch(
      `https://graph.facebook.com/v22.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: [
            {
              event_name: "Purchase",
              event_time: Math.floor(Date.now() / 1000),
              event_id: eventId,
              action_source: "website",
              event_source_url: "https://protocolosolar.com.br/creditos/",
              user_data: userData,
              custom_data: {
                currency: "BRL",
                value: Number(params.amount),
                content_name: tierName,
                order_id: params.orderId,
                payment_method: params.paymentMethod || "pix",
              },
            },
          ],
        }),
      }
    );
    const json = await res.json().catch(() => ({}));
    console.log(`[mp-webhook] Meta CAPI Purchase sent (event_id=${eventId}, received=${json?.events_received ?? 0})`);
  } catch (err) {
    console.warn("[mp-webhook] Meta CAPI Purchase warning:", err);
  }
}

serve(async (req) => {
  // Respond OK to preflight checks
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: { 'Access-Control-Allow-Origin': '*' } });
  }

  try {
    const url = new URL(req.url);
    const bodyText = await req.text();
    let body: any = {};
    try { 
      if (bodyText) body = JSON.parse(bodyText); 
    } catch { 
      body = {}; 
    }

    // Mercado Pago envia notificações em múltiplos formatos:
    // 1. IPN: query params ?topic=payment&id=123456
    // 2. Webhook v2: body { action: "payment.created"|"payment.updated", data: { id: "123456" }, type: "payment" }
    // 3. Webhook query: ?data.id=123456&type=payment
    // 4. Resource URL: resource "https://api.mercadolibre.com/v1/payments/123456"
    const paymentId = 
      url.searchParams.get("data.id") || 
      url.searchParams.get("id") || 
      body?.data?.id || 
      (typeof body?.id === 'string' || typeof body?.id === 'number' ? String(body.id) : null) ||
      (body?.resource ? body.resource.split('/').pop() : null);

    const type = 
      url.searchParams.get("type") || 
      url.searchParams.get("topic") || 
      body?.type || 
      (body?.action?.startsWith('payment.') ? 'payment' : null);

    const isPayment = type === 'payment' || (body?.action && body.action.includes('payment')) || (!type && paymentId);

    if (!paymentId || !isPayment) {
      console.log(`[mp-webhook] Ignored event (not a payment): paymentId=${paymentId}, type=${type}, action=${body?.action}`);
      return new Response("Not a payment event", { status: 200 });
    }

    const rawToken = Deno.env.get('MERCADOPAGO_ACCESS_TOKEN') || '';
    const mpAccessToken = rawToken.trim().replace(/^["']|["']$/g, '');
    if (!mpAccessToken) {
      console.error("[mp-webhook] Missing MERCADOPAGO_ACCESS_TOKEN environment variable");
      throw new Error("Missing MERCADOPAGO_ACCESS_TOKEN");
    }

    // 1. Verify Payment direct via MP API
    console.log(`[mp-webhook] Fetching payment details for ID: ${paymentId}...`);
    const mpResponse = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, {
      headers: { 
        "Authorization": `Bearer ${mpAccessToken}`,
        "Content-Type": "application/json"
      }
    });

    if (!mpResponse.ok) {
      const errText = await mpResponse.text();
      console.error(`[mp-webhook] Failed to fetch payment ${paymentId} from MP:`, errText);
      return new Response("Error querying MP", { status: 500 });
    }

    const paymentData = await mpResponse.json();
    console.log(`[mp-webhook] Payment ${paymentId} status: ${paymentData.status}, external_reference: ${paymentData.external_reference}`);
    
    // Check if it's an approved payment
    if (paymentData.status !== 'approved') {
      console.log(`[mp-webhook] Payment ${paymentId} status is '${paymentData.status}'. No credits granted yet.`);
      return new Response(`Payment not approved (${paymentData.status})`, { status: 200 });
    }

    const orderId = paymentData.external_reference;
    if (!orderId) {
      console.error(`[mp-webhook] Payment ${paymentId} has no external_reference`);
      return new Response("Missing external reference", { status: 200 });
    }

    // 2. Safely Process Payment (Idempotent via RPC) after verifying order amount
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data: orderRow, error: orderFetchError } = await supabaseAdmin
      .from('credit_orders')
      .select('id, user_id, amount')
      .eq('id', orderId)
      .single();

    if (orderFetchError || !orderRow) {
      console.error(`[mp-webhook] Order ${orderId} not found in credit_orders:`, orderFetchError);
      return new Response("Order not found", { status: 200 });
    }

    if (Number(paymentData.transaction_amount || 0) < Number(orderRow.amount) - 0.01) {
      console.error(`[mp-webhook] Amount mismatch for order ${orderId}: expected ${orderRow.amount}, got ${paymentData.transaction_amount}`);
      return new Response("Amount mismatch", { status: 400 });
    }

    const { data: processed, error: rpcError } = await supabaseAdmin.rpc('process_mercadopago_payment', {
      p_order_id: orderId,
      p_payment_id: String(paymentId)
    });

    if (rpcError) {
      console.error(`[mp-webhook] RPC Error for order ${orderId}:`, rpcError);
      return new Response("Database error", { status: 500 });
    }

    if (processed) {
      console.log(`[mp-webhook] Successfully processed order ${orderId} and added credits to user profile`);
      let buyerEmail: string | null = paymentData?.payer?.email || null;
      if (!buyerEmail && orderRow.user_id) {
        const { data: uData } = await supabaseAdmin.auth.admin.getUserById(orderRow.user_id).catch(() => ({ data: null }));
        buyerEmail = uData?.user?.email || null;
      }
      await sendMetaCapiPurchase({
        orderId,
        amount: Number(orderRow.amount),
        email: buyerEmail,
        userId: orderRow.user_id || null,
        paymentMethod: paymentData?.payment_type_id === "bank_transfer" ? "pix" : (paymentData?.payment_type_id || "pix"),
      });
    } else {
      console.log(`[mp-webhook] Order ${orderId} was already processed. Idempotent ignore.`);
    }

    return new Response(JSON.stringify({ success: true, processed }), { 
      status: 200, 
      headers: { "Content-Type": "application/json" } 
    });
  } catch (error: any) {
    console.error("[mp-webhook] Webhook Error:", error);
    return new Response(error.message, { status: 500 });
  }
});

