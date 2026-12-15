/**
 * Camada unificada de eventos de conversão (Meta Pixel `fbq` + TikTok Pixel `ttq` + GA4/Google Ads `gtag`).
 * - Opera em modo silencioso quando nenhum ID estiver configurado (zero erros no console).
 * - Ativa automaticamente ao definir VITE_META_PIXEL_ID, VITE_TIKTOK_PIXEL_ID e/ou VITE_GA4_ID
 *   ou quando os scripts já estiverem instalados em index.html.
 */

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
    ttq?: {
      page: () => void;
      track: (event: string, data?: Record<string, any>) => void;
      load?: (id: string) => void;
      _i?: Record<string, any>;
      _u?: string;
      methods?: string[];
      [key: string]: any;
    };
    TiktokAnalyticsObject?: string;
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

let initialized = false;
const firedPurchases = new Set<string>();

export function getConfiguredPixels(): {
  metaId: string;
  tiktokId: string;
  ga4Id: string;
} {
  return {
    metaId: (import.meta.env.VITE_META_PIXEL_ID as string | undefined)?.trim() || "",
    tiktokId: (import.meta.env.VITE_TIKTOK_PIXEL_ID as string | undefined)?.trim() || "",
    ga4Id: (import.meta.env.VITE_GA4_ID as string | undefined)?.trim() || "",
  };
}

export function initTracking(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  const { metaId, tiktokId, ga4Id } = getConfiguredPixels();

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
    } catch { /* ignore */ }
  }

  if (tiktokId && !window.ttq) {
    try {
      window.TiktokAnalyticsObject = "ttq";
      const ttq: any = (window.ttq = window.ttq || []);
      ttq.methods = [
        "page", "track", "identify", "instances", "debug", "on", "off",
        "once", "ready", "alias", "group", "enableCookie", "disableCookie",
        "holdConsent", "revokeConsent", "grantConsent"
      ];
      ttq.setAndDefer = function (t: any, e: string) {
        t[e] = function (...args: any[]) {
          t.push([e, ...args]);
        };
      };
      for (const method of ttq.methods) {
        ttq.setAndDefer(ttq, method);
      }
      ttq.load = function (e: string) {
        const script = document.createElement("script");
        script.type = "text/javascript";
        script.async = true;
        script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(e)}&lib=ttq`;
        document.head.appendChild(script);
      };
      ttq.load(tiktokId);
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
      window.gtag("config", ga4Id, { send_page_view: false });
    } catch { /* ignore */ }
  }
}

export function trackPageView(pagePath?: string): void {
  initTracking();
  const path =
    pagePath || (typeof window !== "undefined" ? window.location.pathname + window.location.search : "/");
  try {
    window.fbq?.("track", "PageView");
    window.ttq?.page?.();
    window.gtag?.("event", "page_view", { page_path: path });
  } catch { /* ignore */ }
}

export function trackViewContent(params: {
  contentName: string;
  contentCategory?: string;
  value?: number;
  currency?: string;
}): void {
  initTracking();
  const currency = params.currency || "BRL";
  try {
    window.fbq?.("track", "ViewContent", {
      content_name: params.contentName,
      content_category: params.contentCategory || "protocolo_solar",
      value: params.value,
      currency,
    });
    window.ttq?.track?.("ViewContent", {
      content_name: params.contentName,
      content_type: "product",
      value: params.value,
      currency,
    });
    window.gtag?.("event", "view_item", {
      item_name: params.contentName,
      item_category: params.contentCategory || "protocolo_solar",
      value: params.value,
      currency,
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
    window.ttq?.track?.("SubmitForm", {
      content_name: params.source || "free_past_audit",
      content_category: params.houseId ? `house_${params.houseId}` : "solar_audit",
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
  const currency = params.currency || "BRL";
  try {
    window.fbq?.("track", "InitiateCheckout", {
      content_name: params.tier,
      value: params.value,
      currency,
      payment_method: params.method || "pix",
    });
    window.ttq?.track?.("InitiateCheckout", {
      content_name: params.tier,
      value: params.value,
      currency,
    });
    window.gtag?.("event", "begin_checkout", {
      currency,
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
  const currency = params.currency || "BRL";

  try {
    window.fbq?.("track", "Purchase", {
      content_name: params.tier,
      value: params.value,
      currency,
      order_id: params.orderId,
      payment_method: params.method || "pix",
    });
    window.ttq?.track?.("CompletePayment", {
      content_name: params.tier,
      value: params.value,
      currency,
    });
    window.gtag?.("event", "purchase", {
      transaction_id: params.orderId || dedupeKey,
      currency,
      value: params.value,
      payment_type: params.method || "pix",
      items: [{ item_id: params.tier, item_name: params.tier, price: params.value, quantity: 1 }],
    });
  } catch { /* ignore */ }
}
