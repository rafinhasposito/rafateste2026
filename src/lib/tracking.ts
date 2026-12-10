/**
 * Camada unificada de eventos de conversão (Meta Pixel `fbq` + GA4/Google Ads `gtag`).
 * - Opera em modo silencioso quando nenhum ID estiver configurado (zero erros no console).
 * - Ativa automaticamente ao definir VITE_META_PIXEL_ID e/ou VITE_GA4_ID ou quando os scripts já estiverem em index.html.
 */

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

let initialized = false;
const firedPurchases = new Set<string>();

export function initTracking(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const metaId = (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim();
  const ga4Id = (import.meta.env.VITE_GA4_ID as string | undefined)?.trim();

  if (metaId && !window.fbq) {
    try {
      const f: any = function (...args: any[]) {
        if (f.callMethod) f.callMethod.apply(f, args);
        else f.queue.push(args);
      };
      f.push = f;
      f.loaded = true;
      f.version = "2.0";
      f.queue = [];
      window.fbq = f;
      window._fbq = f;
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      document.head.appendChild(script);
      window.fbq("init", metaId);
      window.fbq("track", "PageView");
    } catch { /* ignore */ }
  }

  if (ga4Id && !window.gtag) {
    try {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag(...args: any[]) {
        window.dataLayer!.push(args);
      };
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`;
      document.head.appendChild(script);
      window.gtag("js", new Date());
      window.gtag("config", ga4Id);
    } catch { /* ignore */ }
  }
}

export function trackViewContent(params: {
  contentName: string;
  contentCategory?: string;
  value?: number;
  currency?: string;
}): void {
  initTracking();
  try {
    window.fbq?.("track", "ViewContent", {
      content_name: params.contentName,
      content_category: params.contentCategory || "protocolo_solar",
      value: params.value,
      currency: params.currency || "BRL",
    });
    window.gtag?.("event", "view_item", {
      item_name: params.contentName,
      item_category: params.contentCategory || "protocolo_solar",
      value: params.value,
      currency: params.currency || "BRL",
    });
  } catch { /* ignore */ }
}

export function trackLead(params: { houseId?: number; city?: string; source?: string }): void {
  initTracking();
  try {
    window.fbq?.("track", "Lead", {
      content_name: params.source || "free_past_audit",
      content_category: params.houseId ? `house_${params.houseId}` : "solar_audit",
      city: params.city,
    });
    window.gtag?.("event", "generate_lead", {
      lead_source: params.source || "free_past_audit",
      house_id: params.houseId,
      city: params.city,
    });
  } catch { /* ignore */ }
}

export function trackInitiateCheckout(params: {
  tier: string;
  value: number;
  currency?: string;
  method?: "pix" | "card";
}): void {
  initTracking();
  try {
    window.fbq?.("track", "InitiateCheckout", {
      content_name: params.tier,
      value: params.value,
      currency: params.currency || "BRL",
      payment_method: params.method || "pix",
    });
    window.gtag?.("event", "begin_checkout", {
      currency: params.currency || "BRL",
      value: params.value,
      payment_type: params.method || "pix",
      items: [{ item_id: params.tier, item_name: params.tier, price: params.value, quantity: 1 }],
    });
  } catch { /* ignore */ }
}

export function trackPurchase(params: {
  orderId?: string;
  tier: string;
  value: number;
  currency?: string;
  method?: "pix" | "card";
}): void {
  initTracking();
  const dedupeKey = params.orderId || `${params.tier}:${params.value}:${params.method || "pix"}`;
  if (firedPurchases.has(dedupeKey)) return;
  firedPurchases.add(dedupeKey);

  try {
    window.fbq?.("track", "Purchase", {
      content_name: params.tier,
      value: params.value,
      currency: params.currency || "BRL",
      order_id: params.orderId,
      payment_method: params.method || "pix",
    });
    window.gtag?.("event", "purchase", {
      transaction_id: params.orderId || dedupeKey,
      currency: params.currency || "BRL",
      value: params.value,
      payment_type: params.method || "pix",
      items: [{ item_id: params.tier, item_name: params.tier, price: params.value, quantity: 1 }],
    });
  } catch { /* ignore */ }
}
