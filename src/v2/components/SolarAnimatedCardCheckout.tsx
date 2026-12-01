import React, { useEffect, useMemo, useRef, useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getStoredAffiliateRef, syncAffiliateRefForUser } from "@/lib/affiliates";
import type { SupportedLocale } from "@/lib/i18n";
import { SolarLoadingOrb } from "./SolarMotion";

interface SolarAnimatedCardCheckoutProps {
  locale: SupportedLocale;
  amountBrl: number;
  pricingConfigId: string;
  payerEmail: string;
  defaultHolderName?: string;
  resolveToken: () => Promise<string | null>;
  onApproved: () => Promise<void> | void;
  onPending?: () => void;
}

type FocusZone = "none" | "number" | "holder" | "expiry" | "cvv";

const COPY: Record<
  SupportedLocale,
  {
    secureBadge: string;
    cardNumberLabel: string;
    cardNumberPlaceholder: string;
    holderLabel: string;
    holderPlaceholder: string;
    holderFallback: string;
    expiryLabel: string;
    expiryPlaceholder: string;
    cvvLabel: string;
    cvvPlaceholder: string;
    docLabel: string;
    docPlaceholder: string;
    installmentsLabel: string;
    oneInstallment: string;
    submitCta: string;
    processing: string;
    loadingSecureFields: string;
    errIncomplete: string;
    errSession: string;
    errApproved: string;
    errPending: string;
    errRefused: string;
    errGeneric: string;
    cardHolderTag: string;
    expiresTag: string;
    cvvTag: string;
  }
> = {
  pt: {
    secureBadge: "Criptografia Mercado Pago · PCI-DSS",
    cardNumberLabel: "Número do Cartão",
    cardNumberPlaceholder: "0000 0000 0000 0000",
    holderLabel: "Nome como está no cartão",
    holderPlaceholder: "Ex.: RAFAEL SPOSITO",
    holderFallback: "SEU NOME NO CARTÃO",
    expiryLabel: "Validade",
    expiryPlaceholder: "MM/AA",
    cvvLabel: "CVV",
    cvvPlaceholder: "123",
    docLabel: "CPF do titular",
    docPlaceholder: "000.000.000-00",
    installmentsLabel: "Parcelamento",
    oneInstallment: "1x de R$ {amount} sem juros",
    submitCta: "Pagar R$ {amount} no Cartão →",
    processing: "Processando com segurança...",
    loadingSecureFields: "Conectando cofre seguro Mercado Pago...",
    errIncomplete: "Preencha número, validade, CVV, nome do titular e CPF válidos.",
    errSession: "Sessão expirada. Entre novamente.",
    errApproved: "Pagamento com cartão aprovado! Créditos liberados.",
    errPending: "Pagamento em análise pela operadora. Seus créditos entram assim que aprovado.",
    errRefused: "Cartão recusado pelo banco emissor. Confira os dados ou pague via Pix.",
    errGeneric: "Não foi possível processar o cartão agora.",
    cardHolderTag: "Titular",
    expiresTag: "Validade",
    cvvTag: "CVV"
  },
  es: {
    secureBadge: "Cifrado Mercado Pago · PCI-DSS",
    cardNumberLabel: "Número de Tarjeta",
    cardNumberPlaceholder: "0000 0000 0000 0000",
    holderLabel: "Nombre como figura en la tarjeta",
    holderPlaceholder: "Ej.: RAFAEL SPOSITO",
    holderFallback: "TU NOMBRE EN LA TARJETA",
    expiryLabel: "Vencimiento",
    expiryPlaceholder: "MM/AA",
    cvvLabel: "CVV",
    cvvPlaceholder: "123",
    docLabel: "Documento / CPF",
    docPlaceholder: "Número de documento",
    installmentsLabel: "Cuotas",
    oneInstallment: "1 cuota de R$ {amount}",
    submitCta: "Pagar R$ {amount} con Tarjeta →",
    processing: "Procesando de forma segura...",
    loadingSecureFields: "Conectando bóveda segura Mercado Pago...",
    errIncomplete: "Completa número, vencimiento, CVV, titular y documento válidos.",
    errSession: "Sesión expirada. Vuelve a iniciar sesión.",
    errApproved: "¡Pago con tarjeta aprobado! Créditos liberados.",
    errPending: "Pago en revisión. Tus créditos entrarán al aprobarse.",
    errRefused: "Tarjeta rechazada por el emisor. Revisa los datos o usa Pix.",
    errGeneric: "No se pudo procesar la tarjeta ahora.",
    cardHolderTag: "Titular",
    expiresTag: "Vence",
    cvvTag: "CVV"
  },
  en: {
    secureBadge: "Mercado Pago Encryption · PCI-DSS",
    cardNumberLabel: "Card Number",
    cardNumberPlaceholder: "0000 0000 0000 0000",
    holderLabel: "Name on card",
    holderPlaceholder: "e.g. RAFAEL SPOSITO",
    holderFallback: "YOUR NAME ON CARD",
    expiryLabel: "Expiration",
    expiryPlaceholder: "MM/YY",
    cvvLabel: "CVV",
    cvvPlaceholder: "123",
    docLabel: "Tax ID / CPF",
    docPlaceholder: "ID / CPF number",
    installmentsLabel: "Installments",
    oneInstallment: "1x R$ {amount}",
    submitCta: "Pay R$ {amount} by Card →",
    processing: "Processing securely...",
    loadingSecureFields: "Connecting Mercado Pago secure vault...",
    errIncomplete: "Please fill valid card number, expiry, CVV, holder name, and ID.",
    errSession: "Session expired. Please sign in again.",
    errApproved: "Card payment approved! Credits unlocked.",
    errPending: "Payment under issuer review. Credits will unlock once approved.",
    errRefused: "Card declined by issuer. Check details or pay via Pix.",
    errGeneric: "Could not process card payment right now.",
    cardHolderTag: "Card Holder",
    expiresTag: "Expires",
    cvvTag: "CVV"
  },
  fr: {
    secureBadge: "Chiffrement Mercado Pago · PCI-DSS",
    cardNumberLabel: "Numéro de carte",
    cardNumberPlaceholder: "0000 0000 0000 0000",
    holderLabel: "Nom sur la carte",
    holderPlaceholder: "Ex. : RAFAEL SPOSITO",
    holderFallback: "VOTRE NOM SUR LA CARTE",
    expiryLabel: "Expiration",
    expiryPlaceholder: "MM/AA",
    cvvLabel: "CVV",
    cvvPlaceholder: "123",
    docLabel: "Document / CPF",
    docPlaceholder: "Numéro de document",
    installmentsLabel: "Paiement",
    oneInstallment: "1x R$ {amount}",
    submitCta: "Payer R$ {amount} par Carte →",
    processing: "Traitement sécurisé...",
    loadingSecureFields: "Connexion au coffre Mercado Pago...",
    errIncomplete: "Vérifiez numéro, expiration, CVV, titulaire et document.",
    errSession: "Session expirée. Veuillez vous reconnecter.",
    errApproved: "Paiement approuvé ! Crédits débloqués.",
    errPending: "Paiement en cours de vérification.",
    errRefused: "Carte refusée par la banque. Vérifiez ou utilisez Pix.",
    errGeneric: "Impossible de traiter la carte pour le moment.",
    cardHolderTag: "Titulaire",
    expiresTag: "Expire",
    cvvTag: "CVV"
  },
  it: {
    secureBadge: "Crittografia Mercado Pago · PCI-DSS",
    cardNumberLabel: "Numero della carta",
    cardNumberPlaceholder: "0000 0000 0000 0000",
    holderLabel: "Nome sulla carta",
    holderPlaceholder: "Es. RAFAEL SPOSITO",
    holderFallback: "TUO NOME SULLA CARTA",
    expiryLabel: "Scadenza",
    expiryPlaceholder: "MM/AA",
    cvvLabel: "CVV",
    cvvPlaceholder: "123",
    docLabel: "Documento / CPF",
    docPlaceholder: "Numero documento",
    installmentsLabel: "Rate",
    oneInstallment: "1x R$ {amount}",
    submitCta: "Paga R$ {amount} con Carta →",
    processing: "Elaborazione sicura...",
    loadingSecureFields: "Connessione al caveau Mercado Pago...",
    errIncomplete: "Inserisci numero, scadenza, CVV, titolare e documento validi.",
    errSession: "Sessione scaduta. Accedi nuovamente.",
    errApproved: "Pagamento approvato! Crediti sbloccati.",
    errPending: "Pagamento in verifica.",
    errRefused: "Carta rifiutata dalla banca. Controlla o usa Pix.",
    errGeneric: "Impossibile elaborare la carta ora.",
    cardHolderTag: "Titolare",
    expiresTag: "Scade",
    cvvTag: "CVV"
  }
};

function detectLocalBrand(bin: string): string | null {
  if (!bin) return null;
  if (/^4/.test(bin)) return "visa";
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(bin)) return "master";
  if (/^(34|37)/.test(bin)) return "amex";
  if (/^(636368|438935|504175|451416|636297|5067|4576|4011|509)/.test(bin)) return "elo";
  if (/^(606282|3841)/.test(bin)) return "hipercard";
  if (/^6011/.test(bin)) return "discover";
  return null;
}

function BrandBadge({ brand }: { brand: string | null }) {
  const b = (brand || "").toLowerCase();
  if (b.includes("master")) {
    return (
      <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        <span style={{ display: "inline-flex", alignItems: "center" }}>
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: "#EB001B", display: "inline-block" }} />
          <span style={{ width: 16, height: 16, borderRadius: "50%", background: "#F79E1B", marginLeft: -6, opacity: 0.9, display: "inline-block" }} />
        </span>
        <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", color: "#FFF8E6" }}>MASTERCARD</span>
      </span>
    );
  }
  if (b.includes("visa")) {
    return (
      <span style={{ fontFamily: "'Marcellus', Georgia, serif", fontSize: 18, letterSpacing: "0.08em", color: "#FFF4CC", fontWeight: 700 }}>
        VISA
      </span>
    );
  }
  if (b.includes("amex")) {
    return (
      <span style={{ padding: "3px 8px", borderRadius: 6, background: "#2E77BC", color: "#FFF", fontSize: 10, fontWeight: 900, letterSpacing: "0.1em" }}>
        AMEX
      </span>
    );
  }
  if (b.includes("elo")) {
    return (
      <span style={{ fontSize: 14, fontWeight: 900, letterSpacing: "0.08em", color: "#F5D993" }}>
        elo
      </span>
    );
  }
  if (b.includes("hiper")) {
    return (
      <span style={{ padding: "3px 8px", borderRadius: 6, background: "#B91C1C", color: "#FFF", fontSize: 10, fontWeight: 900, letterSpacing: "0.08em" }}>
        HIPER
      </span>
    );
  }
  return (
    <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", color: "rgba(245,217,147,0.85)", textTransform: "uppercase" }}>
      ✦ SOLAR PAY
    </span>
  );
}

function formatCpfInput(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  }
  return digits;
}

export default function SolarAnimatedCardCheckout({
  locale,
  amountBrl,
  pricingConfigId,
  payerEmail,
  defaultHolderName = "",
  resolveToken,
  onApproved,
  onPending
}: SolarAnimatedCardCheckoutProps) {
  const c = COPY[locale] || COPY.pt;
  const formattedAmount = amountBrl.toFixed(2).replace(".", ",");

  const [mpInstance, setMpInstance] = useState<any>(null);
  const [fieldsReadyCount, setFieldsReadyCount] = useState(0);
  const [focusZone, setFocusZone] = useState<FocusZone>("none");
  const [holderName, setHolderName] = useState(defaultHolderName.toUpperCase());
  const [docNumber, setDocNumber] = useState("");
  const [bin, setBin] = useState("");
  const [brandId, setBrandId] = useState<string | null>(null);
  const [issuerId, setIssuerId] = useState<string | number | undefined>(undefined);
  const [installmentOpts, setInstallmentOpts] = useState<Array<{ installments: number; message: string }>>([]);
  const [selectedInstallments, setSelectedInstallments] = useState(1);
  const [validMap, setValidMap] = useState({ number: false, expiry: false, cvv: false });
  const [submitting, setSubmitting] = useState(false);

  const fieldsRef = useRef<{ number?: any; expiry?: any; cvv?: any }>({});
  const isCardFlipped = focusZone === "cvv";

  const maskedDigits = useMemo(() => {
    const clean = bin.replace(/\D/g, "").slice(0, 6);
    const groups = ["••••", "••••", "••••", "••••"];
    if (clean.length > 0) {
      groups[0] = (clean.slice(0, 4) + "••••").slice(0, 4);
    }
    if (clean.length > 4) {
      groups[1] = (clean.slice(4, 6) + "••").slice(0, 4);
    }
    return groups;
  }, [bin]);

  // Carrega SDK oficial v2 do Mercado Pago e monta os 3 Secure Fields
  useEffect(() => {
    let cancelled = false;
    setFieldsReadyCount(0);

    const boot = async () => {
      const MP =
        (window as any).MercadoPago ||
        (await new Promise<any>((resolve) => {
          const existing = document.querySelector<HTMLScriptElement>('script[src="https://sdk.mercadopago.com/js/v2"]');
          if (existing) {
            existing.addEventListener("load", () => resolve((window as any).MercadoPago), { once: true });
            return;
          }
          const script = document.createElement("script");
          script.src = "https://sdk.mercadopago.com/js/v2";
          script.onload = () => resolve((window as any).MercadoPago);
          script.onerror = () => resolve(null);
          document.body.appendChild(script);
        }));

      if (!MP || cancelled) return;

      const publicKey = "APP_USR-696a532b-8901-4941-9361-8ce2722c133b";
      const mpLocale = locale === "es" ? "es-AR" : locale === "en" ? "en-US" : "pt-BR";
      const mp = new MP(publicKey, { locale: mpLocale });
      setMpInstance(mp);

      const fieldStyle = {
        fontSize: "15px",
        fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
        fontWeight: "600",
        color: "#101622",
        placeholderColor: "rgba(16, 22, 34, 0.38)"
      };

      const numEl = document.getElementById("mp-sf-card-number");
      const expEl = document.getElementById("mp-sf-expiry");
      const cvvEl = document.getElementById("mp-sf-cvv");
      if (!numEl || !expEl || !cvvEl) return;
      numEl.innerHTML = "";
      expEl.innerHTML = "";
      cvvEl.innerHTML = "";

      const numberField = mp.fields.create("cardNumber", { placeholder: c.cardNumberPlaceholder, style: fieldStyle });
      const expiryField = mp.fields.create("expirationDate", { placeholder: c.expiryPlaceholder, style: fieldStyle });
      const cvvField = mp.fields.create("securityCode", { placeholder: c.cvvPlaceholder, style: fieldStyle });

      fieldsRef.current = { number: numberField, expiry: expiryField, cvv: cvvField };

      const markReady = () => {
        if (!cancelled) setFieldsReadyCount((prev) => Math.min(3, prev + 1));
      };

      numberField.on("ready", markReady);
      expiryField.on("ready", markReady);
      cvvField.on("ready", markReady);

      numberField.on("focus", () => !cancelled && setFocusZone("number"));
      numberField.on("blur", () => !cancelled && setFocusZone((cur) => (cur === "number" ? "none" : cur)));
      expiryField.on("focus", () => !cancelled && setFocusZone("expiry"));
      expiryField.on("blur", () => !cancelled && setFocusZone((cur) => (cur === "expiry" ? "none" : cur)));
      cvvField.on("focus", () => !cancelled && setFocusZone("cvv"));
      cvvField.on("blur", () => !cancelled && setFocusZone((cur) => (cur === "cvv" ? "none" : cur)));

      numberField.on("validityChange", (data: any) => {
        if (!cancelled) setValidMap((v) => ({ ...v, number: !data?.errorMessages?.length }));
      });
      expiryField.on("validityChange", (data: any) => {
        if (!cancelled) setValidMap((v) => ({ ...v, expiry: !data?.errorMessages?.length }));
      });
      cvvField.on("validityChange", (data: any) => {
        if (!cancelled) setValidMap((v) => ({ ...v, cvv: !data?.errorMessages?.length }));
      });

      numberField.on("binChange", async (data: any) => {
        if (cancelled) return;
        const nextBin = String(data?.bin || "");
        setBin(nextBin);
        if (nextBin.length < 6) {
          setBrandId(detectLocalBrand(nextBin));
          setIssuerId(undefined);
          setInstallmentOpts([]);
          setSelectedInstallments(1);
          return;
        }
        try {
          const pm = await mp.getPaymentMethods({ bin: nextBin });
          const method = pm?.results?.[0];
          if (!cancelled && method) {
            setBrandId(method.id);
            if (method.issuer?.id) setIssuerId(method.issuer.id);
          }
          const instRes = await mp.getInstallments({ amount: String(amountBrl), bin: nextBin });
          const first = instRes?.[0];
          if (!cancelled && first) {
            if (first.issuer?.id) setIssuerId(first.issuer.id);
            const costs = Array.isArray(first.payer_costs)
              ? first.payer_costs.map((pc: any) => ({
                  installments: Number(pc.installments) || 1,
                  message: String(pc.recommended_message || `${pc.installments}x`)
                }))
              : [];
            setInstallmentOpts(costs);
            setSelectedInstallments(costs[0]?.installments || 1);
          }
        } catch {
          if (!cancelled) setBrandId(detectLocalBrand(nextBin));
        }
      });

      numberField.mount("mp-sf-card-number");
      expiryField.mount("mp-sf-expiry");
      cvvField.mount("mp-sf-cvv");
    };

    void boot();

    return () => {
      cancelled = true;
      const { number, expiry, cvv } = fieldsRef.current;
      try { number?.unmount(); } catch { /* ignore */ }
      try { expiry?.unmount(); } catch { /* ignore */ }
      try { cvv?.unmount(); } catch { /* ignore */ }
      fieldsRef.current = {};
    };
  }, [locale, amountBrl, c.cardNumberPlaceholder, c.expiryPlaceholder, c.cvvPlaceholder]);

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDoc = docNumber.replace(/\D/g, "");
    const cleanHolder = holderName.trim();
    if (!mpInstance || !cleanHolder || cleanDoc.length < 8) {
      toast.error(c.errIncomplete);
      return;
    }

    setSubmitting(true);
    try {
      const accessToken = await resolveToken();
      if (!accessToken) {
        toast.error(c.errSession);
        return;
      }

      const tokenRes = await mpInstance.fields.createCardToken({
        cardholderName: cleanHolder,
        identificationType: cleanDoc.length === 14 ? "CNPJ" : "CPF",
        identificationNumber: cleanDoc
      });

      const cardToken = tokenRes?.id;
      if (!cardToken) {
        throw new Error(c.errIncomplete);
      }

      let resolvedMethod = brandId;
      if (!resolvedMethod && bin.length >= 6) {
        try {
          const pm = await mpInstance.getPaymentMethods({ bin });
          resolvedMethod = pm?.results?.[0]?.id || detectLocalBrand(bin) || "visa";
        } catch {
          resolvedMethod = detectLocalBrand(bin) || "visa";
        }
      }

      await syncAffiliateRefForUser();
      const affiliateCode = getStoredAffiliateRef();

      const { data, error } = await supabase.functions.invoke("create-mercadopago-checkout", {
        body: {
          action: "process_card",
          pricing_config_id: pricingConfigId,
          card_data: {
            token: cardToken,
            installments: selectedInstallments || 1,
            payment_method_id: resolvedMethod || "visa",
            ...(issuerId ? { issuer_id: issuerId } : {}),
            payer: {
              email: payerEmail,
              identification: {
                type: cleanDoc.length === 14 ? "CNPJ" : "CPF",
                number: cleanDoc
              }
            }
          },
          ...(affiliateCode ? { affiliate_code: affiliateCode } : {})
        },
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (error) throw new Error(error.message || c.errGeneric);
      if (data?.error) throw new Error(data.error);

      if (data?.status === "approved") {
        toast.success(c.errApproved);
        await onApproved();
      } else if (data?.status === "in_process" || data?.status === "pending") {
        toast.info(c.errPending);
        onPending?.();
      } else {
        toast.error(c.errRefused);
      }
    } catch (err: any) {
      toast.error(err?.message || c.errGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  const holderChars = (holderName || c.holderFallback).slice(0, 26).split("");
  const inputBoxBase: React.CSSProperties = {
    height: 46,
    borderRadius: 12,
    border: "1.5px solid rgba(16,22,34,0.14)",
    background: "#FFFFFF",
    padding: "0 14px",
    display: "flex",
    alignItems: "center",
    transition: "border-color 180ms ease, box-shadow 180ms ease"
  };

  return (
    <div style={{ width: "100%", maxWidth: 460, margin: "0 auto" }}>
      <style>{`
        .ps-mp-sf-box {
          position: relative;
          width: 100%;
          min-width: 0;
          overflow: hidden;
        }
        .ps-mp-sf-box iframe {
          width: 100% !important;
          height: 100% !important;
          border: 0 !important;
          display: block !important;
        }
        .ps-card-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .ps-card-grid-doc {
          display: grid;
          grid-template-columns: 0.82fr 1.18fr;
          gap: 10px;
        }
        @media (max-width: 390px) {
          .ps-card-grid-doc {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
      {/* CARTÃO 3D ANIMADO LUXO SOLAR FLUTUANDO ACIMA DO FORMULÁRIO */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          width: "100%",
          maxWidth: 360,
          height: 214,
          margin: "0 auto -78px",
          perspective: "1400px"
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            transformStyle: "preserve-3d",
            transform: isCardFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
            transition: "transform 780ms cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        >
          {/* FRENTE DO CARTÃO */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 22,
              overflow: "hidden",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              background: "linear-gradient(135deg, #0D1424 0%, #192844 55%, #090E18 100%)",
              border: "1px solid rgba(245, 217, 147, 0.36)",
              boxShadow: "0 26px 52px -18px rgba(11, 16, 27, 0.65)",
              padding: "18px 20px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              color: "#FFFFFF"
            }}
          >
            {/* Filigrana orbital dourada no fundo do cartão */}
            <svg
              aria-hidden="true"
              viewBox="0 0 360 214"
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.28 }}
            >
              <circle cx="290" cy="40" r="110" fill="none" stroke="#F5D993" strokeWidth="1" strokeDasharray="3 5" />
              <circle cx="290" cy="40" r="158" fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" />
            </svg>

            {/* Topo: Chip metálico dourado + Bandeira detectada */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {/* EMV Chip SVG */}
              <svg width="42" height="30" viewBox="0 0 42 30" fill="none" aria-hidden="true">
                <defs>
                  <linearGradient id="ps-chip-gold" x1="0" y1="0" x2="42" y2="30" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FFF5D6" />
                    <stop offset="0.5" stopColor="#E6BD5A" />
                    <stop offset="1" stopColor="#A5771B" />
                  </linearGradient>
                </defs>
                <rect width="42" height="30" rx="6" fill="url(#ps-chip-gold)" />
                <path d="M14 0V30M28 0V30M0 10H14M28 10H42M0 20H14M28 20H42" stroke="rgba(16,22,34,0.34)" strokeWidth="1.1" />
              </svg>
              <BrandBadge brand={brandId} />
            </div>

            {/* Número do Cartão com destaque dinâmico */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                padding: "7px 10px",
                margin: "0 -10px",
                borderRadius: 10,
                border: focusZone === "number" ? "1.5px solid rgba(245,217,147,0.85)" : "1.5px solid transparent",
                background: focusZone === "number" ? "rgba(245,217,147,0.09)" : "transparent",
                transition: "all 240ms ease",
                fontFamily: "'DM Sans', monospace",
                fontSize: 19,
                fontWeight: 700,
                letterSpacing: "0.14em",
                display: "flex",
                justifyContent: "space-between",
                fontVariantNumeric: "tabular-nums"
              }}
            >
              {maskedDigits.map((grp, idx) => (
                <span key={idx}>{grp}</span>
              ))}
              {validMap.number && (
                <span style={{ fontSize: 12, color: "#6EE7B7", alignSelf: "center" }}>✓</span>
              )}
            </div>

            {/* Rodapé do cartão: Titular animado letra por letra + Validade */}
            <div style={{ position: "relative", zIndex: 2, display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
              <div
                style={{
                  flex: 1,
                  minWidth: 0,
                  padding: "6px 8px",
                  margin: "-6px -8px",
                  borderRadius: 10,
                  border: focusZone === "holder" ? "1.5px solid rgba(245,217,147,0.85)" : "1.5px solid transparent",
                  background: focusZone === "holder" ? "rgba(245,217,147,0.09)" : "transparent",
                  transition: "all 240ms ease"
                }}
              >
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(245,217,147,0.7)", marginBottom: 2 }}>
                  {c.cardHolderTag}
                </div>
                <div
                  style={{
                    fontSize: 13.5,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    color: holderName ? "#FFFFFF" : "rgba(255,255,255,0.52)"
                  }}
                >
                  {holderChars.map((ch, idx) => (
                    <span key={`${idx}-${ch}`} style={{ display: "inline-block", minWidth: ch === " " ? 5 : undefined }}>
                      {ch}
                    </span>
                  ))}
                </div>
              </div>

              <div
                style={{
                  padding: "6px 8px",
                  margin: "-6px -8px",
                  borderRadius: 10,
                  border: focusZone === "expiry" ? "1.5px solid rgba(245,217,147,0.85)" : "1.5px solid transparent",
                  background: focusZone === "expiry" ? "rgba(245,217,147,0.09)" : "transparent",
                  transition: "all 240ms ease",
                  textAlign: "right",
                  flexShrink: 0
                }}
              >
                <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(245,217,147,0.7)", marginBottom: 2 }}>
                  {c.expiresTag}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: "0.08em", color: validMap.expiry ? "#6EE7B7" : "#FFFFFF" }}>
                  {validMap.expiry ? "OK ✓" : "MM/AA"}
                </div>
              </div>
            </div>
          </div>

          {/* VERSO DO CARTÃO (GIRA 180° AO FOCAR NO CVV!) */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: 22,
              overflow: "hidden",
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: "linear-gradient(135deg, #090E18 0%, #17233C 100%)",
              border: "1px solid rgba(245, 217, 147, 0.38)",
              boxShadow: "0 26px 52px -18px rgba(11, 16, 27, 0.65)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              paddingBottom: 18,
              color: "#FFFFFF"
            }}
          >
            {/* Tarja magnética */}
            <div style={{ width: "100%", height: 42, background: "#03060C", marginTop: 22 }} />

            {/* Barra de assinatura + CVV */}
            <div style={{ padding: "0 20px" }}>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.16em", color: "#F5D993", textAlign: "right", marginBottom: 4 }}>
                {c.cvvTag}
              </div>
              <div
                style={{
                  height: 38,
                  borderRadius: 8,
                  background: "#FFFDF9",
                  color: "#101622",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-end",
                  padding: "0 14px",
                  fontSize: 16,
                  fontWeight: 900,
                  letterSpacing: "0.22em",
                  border: "2px solid rgba(245, 217, 147, 0.85)"
                }}
              >
                {validMap.cvv ? "• • • ✓" : "• • •"}
              </div>
            </div>

            <div style={{ padding: "0 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 10, color: "rgba(255,248,230,0.55)", letterSpacing: "0.12em" }}>PROTOCOLO SOLAR</span>
              <BrandBadge brand={brandId} />
            </div>
          </div>
        </div>
      </div>

      {/* FORMULÁRIO SEGURO (ENCAIXADO ABAIXO DO CARTÃO 3D FLUTUANTE) */}
      <form
        onSubmit={handlePaySubmit}
        style={{
          position: "relative",
          zIndex: 1,
          background: "#FAF6F0",
          borderRadius: 24,
          border: "1px solid rgba(16,22,34,0.1)",
          padding: "96px 18px 20px",
          textAlign: "left",
          display: "flex",
          flexDirection: "column",
          gap: 12,
          boxShadow: "0 18px 44px -22px rgba(16,22,34,0.16)"
        }}
      >
        {fieldsReadyCount < 3 && (
          <div style={{ display: "flex", justifyContent: "center", paddingBottom: 4 }}>
            <SolarLoadingOrb label={c.loadingSecureFields} />
          </div>
        )}

        <div>
          <label style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
            {c.cardNumberLabel}
          </label>
          <div
            id="mp-sf-card-number"
            className="ps-mp-sf-box"
            onClick={() => fieldsRef.current.number?.focus?.()}
            style={{
              ...inputBoxBase,
              borderColor: focusZone === "number" ? "#101622" : "rgba(16,22,34,0.14)",
              boxShadow: focusZone === "number" ? "0 0 0 3px rgba(201,162,39,0.22)" : "none"
            }}
          />
        </div>

        <div>
          <label htmlFor="ps-card-holder" style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
            {c.holderLabel}
          </label>
          <input
            id="ps-card-holder"
            type="text"
            autoComplete="cc-name"
            placeholder={c.holderPlaceholder}
            value={holderName}
            onFocus={() => setFocusZone("holder")}
            onBlur={() => setFocusZone((cur) => (cur === "holder" ? "none" : cur))}
            onChange={(e) => setHolderName(e.target.value.toUpperCase())}
            required
            style={{
              ...inputBoxBase,
              width: "100%",
              fontSize: 15,
              fontWeight: 700,
              color: "#101622",
              outline: "none",
              borderColor: focusZone === "holder" ? "#101622" : "rgba(16,22,34,0.14)",
              boxShadow: focusZone === "holder" ? "0 0 0 3px rgba(201,162,39,0.22)" : "none"
            }}
          />
        </div>

        <div className="ps-card-grid-2">
          <div style={{ minWidth: 0 }}>
            <label style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
              {c.expiryLabel}
            </label>
            <div
              id="mp-sf-expiry"
              className="ps-mp-sf-box"
              onClick={() => fieldsRef.current.expiry?.focus?.()}
              style={{
                ...inputBoxBase,
                borderColor: focusZone === "expiry" ? "#101622" : "rgba(16,22,34,0.14)",
                boxShadow: focusZone === "expiry" ? "0 0 0 3px rgba(201,162,39,0.22)" : "none"
              }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
              {c.cvvLabel}
            </label>
            <div
              id="mp-sf-cvv"
              className="ps-mp-sf-box"
              onClick={() => fieldsRef.current.cvv?.focus?.()}
              style={{
                ...inputBoxBase,
                borderColor: focusZone === "cvv" ? "#101622" : "rgba(16,22,34,0.14)",
                boxShadow: focusZone === "cvv" ? "0 0 0 3px rgba(201,162,39,0.22)" : "none"
              }}
            />
          </div>
        </div>

        <div className="ps-card-grid-doc">
          <div style={{ minWidth: 0 }}>
            <label htmlFor="ps-card-doc" style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
              {c.docLabel}
            </label>
            <input
              id="ps-card-doc"
              type="text"
              inputMode="numeric"
              placeholder={c.docPlaceholder}
              value={docNumber}
              onChange={(e) => setDocNumber(formatCpfInput(e.target.value))}
              required
              style={{
                ...inputBoxBase,
                width: "100%",
                padding: "0 11px",
                fontSize: 13.5,
                fontWeight: 600,
                color: "#101622",
                outline: "none"
              }}
            />
          </div>

          <div style={{ minWidth: 0 }}>
            <label htmlFor="ps-card-inst" style={{ display: "block", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#54637F", marginBottom: 5 }}>
              {c.installmentsLabel}
            </label>
            <select
              id="ps-card-inst"
              value={selectedInstallments}
              onChange={(e) => setSelectedInstallments(Number(e.target.value) || 1)}
              style={{
                ...inputBoxBase,
                width: "100%",
                padding: "0 8px 0 10px",
                fontSize: 12.5,
                fontWeight: 700,
                color: "#101622",
                outline: "none"
              }}
            >
              {installmentOpts.length > 0 ? (
                installmentOpts.map((opt) => (
                  <option key={opt.installments} value={opt.installments}>
                    {opt.message}
                  </option>
                ))
              ) : (
                <option value={1}>
                  {c.oneInstallment.replace("{amount}", formattedAmount)}
                </option>
              )}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting || fieldsReadyCount < 3}
          className="v2-specular-btn"
          style={{ width: "100%", marginTop: 4, opacity: submitting || fieldsReadyCount < 3 ? 0.72 : 1 }}
        >
          <Lock className="w-4 h-4" />
          <span>{submitting ? c.processing : c.submitCta.replace("{amount}", formattedAmount)}</span>
        </button>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, fontSize: 11.5, color: "#54637F", fontWeight: 600 }}>
          <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
          <span>{c.secureBadge}</span>
        </div>
      </form>
    </div>
  );
}
