import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { usePricing, type PricingItem } from "@/hooks/usePricing";
import { supabase } from "@/integrations/supabase/client";
import {
  clearPendingGiftCode,
  getPendingGiftCode,
  redeemCouponCode,
  savePendingGiftCode
} from "@/lib/coupons";
import { getStoredAffiliateRef, syncAffiliateRefForUser } from "@/lib/affiliates";
import { AffiliateReferralBanner } from "@/components/AffiliateReferralBanner";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarLoadingOrb, SolarSuccessCheck, useSolarScrollReveal } from "../components/SolarMotion";
import "../v2.css";

interface PixState {
  orderId: string;
  paymentId: string | number;
  qrCode: string;
  qrCodeBase64: string;
}

type TierKey = "single" | "combo3" | "full12";
type PayMethod = "pix" | "card";

const CARD_UI_COPY: Record<
  "pt" | "es" | "en" | "fr" | "it",
  {
    pixTab: string;
    cardTab: string;
    cardTitle: string;
    cardLoginCta: string;
    cardLoading: string;
    cardApproved: string;
    cardPending: string;
    cardRefused: string;
    cardErr: string;
  }
> = {
  pt: {
    pixTab: "Pix · Instantâneo",
    cardTab: "Cartão de Crédito",
    cardTitle: "Pagamento seguro no Cartão via Mercado Pago",
    cardLoginCta: "Entrar e pagar com Cartão →",
    cardLoading: "Carregando formulário seguro...",
    cardApproved: "Pagamento com cartão aprovado! Créditos liberados.",
    cardPending: "Pagamento em análise pela operadora. Seus créditos entram assim que aprovado.",
    cardRefused: "Cartão recusado pelo banco emissor. Verifique os dados ou pague via Pix.",
    cardErr: "Não foi possível processar o cartão agora."
  },
  es: {
    pixTab: "Pix · Instantáneo",
    cardTab: "Tarjeta de Crédito",
    cardTitle: "Pago seguro con tarjeta vía Mercado Pago",
    cardLoginCta: "Entrar y pagar con tarjeta →",
    cardLoading: "Cargando formulario seguro...",
    cardApproved: "¡Pago con tarjeta aprobado! Créditos liberados.",
    cardPending: "Pago en análisis por el emisor. Tus créditos entrarán en cuanto se apruebe.",
    cardRefused: "Tarjeta rechazada por el banco emisor. Revisa los datos o paga con Pix.",
    cardErr: "No se pudo procesar la tarjeta ahora."
  },
  en: {
    pixTab: "Pix · Instant",
    cardTab: "Credit Card",
    cardTitle: "Secure card checkout via Mercado Pago",
    cardLoginCta: "Sign in & pay by Card →",
    cardLoading: "Loading secure card form...",
    cardApproved: "Card payment approved! Credits unlocked.",
    cardPending: "Payment under issuer review. Your credits will unlock once approved.",
    cardRefused: "Card declined by issuing bank. Check details or pay via Pix.",
    cardErr: "Could not process card payment right now."
  },
  fr: {
    pixTab: "Pix · Instantané",
    cardTab: "Carte Bancaire",
    cardTitle: "Paiement sécurisé par carte via Mercado Pago",
    cardLoginCta: "Se connecter et payer par carte →",
    cardLoading: "Chargement du formulaire sécurisé...",
    cardApproved: "Paiement par carte approuvé ! Crédits débloqués.",
    cardPending: "Paiement en cours de vérification. Vos crédits seront ajoutés dès validation.",
    cardRefused: "Carte refusée par la banque. Vérifiez les données ou payez par Pix.",
    cardErr: "Impossible de traiter la carte pour le moment."
  },
  it: {
    pixTab: "Pix · Istantaneo",
    cardTab: "Carta di Credito",
    cardTitle: "Pagamento sicuro con carta via Mercado Pago",
    cardLoginCta: "Accedi e paga con carta →",
    cardLoading: "Caricamento modulo sicuro...",
    cardApproved: "Pagamento con carta approvato! Crediti sbloccati.",
    cardPending: "Pagamento in verifica. I crediti saranno aggiunti appena approvato.",
    cardRefused: "Carta rifiutata dalla banca. Controlla i dati o paga via Pix.",
    cardErr: "Impossibile elaborare la carta ora."
  }
};

const TIER_META: Record<
  TierKey,
  {
    idx: number;
    pkgParam: "single" | "3" | "full";
    creditsTarget: number;
    price: string;
    amountBrl: number;
  }
> = {
  single: { idx: 0, pkgParam: "single", creditsTarget: 1, price: "19,90", amountBrl: 19.9 },
  combo3: { idx: 1, pkgParam: "3", creditsTarget: 3, price: "49,90", amountBrl: 49.9 },
  full12: { idx: 2, pkgParam: "full", creditsTarget: 7, price: "99,90", amountBrl: 99.9 }
};

export default function CreditsV2({ defaultMethod }: { defaultMethod?: PayMethod } = {}) {
  const { user, profile, session, refreshProfile } = useAuth();
  const { packages } = usePricing();
  const { locale, ui, housesV2 } = useLocalizedData();
  const cp = ui.creditsPage;
  const cardCopy = CARD_UI_COPY[locale] || CARD_UI_COPY.pt;
  const ft = formatUiTemplate;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const TIERS = useMemo(
    () => ({
      single: {
        ...TIER_META.single,
        pill: cp.tiers.single.pill,
        save: cp.tiers.single.save,
        title: cp.tiers.single.title,
        cta: cp.tiers.single.cta,
        bullets: [cp.tiers.single.bullet1, cp.tiers.single.bullet2]
      },
      combo3: {
        ...TIER_META.combo3,
        pill: cp.tiers.combo3.pill,
        save: cp.tiers.combo3.save,
        title: cp.tiers.combo3.title,
        cta: cp.tiers.combo3.cta,
        bullets: [cp.tiers.combo3.bullet1, cp.tiers.combo3.bullet2]
      },
      full12: {
        ...TIER_META.full12,
        pill: cp.tiers.full12.pill,
        save: cp.tiers.full12.save,
        title: cp.tiers.full12.title,
        cta: cp.tiers.full12.cta,
        bullets: [cp.tiers.full12.bullet1, cp.tiers.full12.bullet2]
      }
    }),
    [cp.tiers]
  );

  const initialPkg = searchParams.get("pkg");
  const initialTier: TierKey =
    initialPkg === "single" || initialPkg === "1"
      ? "single"
      : initialPkg === "full" || initialPkg === "12"
        ? "full12"
        : "combo3";

  const [tier, setTier] = useState<TierKey>(initialTier);
  const initialPayMethod: PayMethod =
    defaultMethod || (searchParams.get("tab") === "card" || location.pathname.includes("checkout-cartao") ? "card" : "pix");
  const [payMethod, setPayMethod] = useState<PayMethod>(initialPayMethod);
  const [loadingPix, setLoadingPix] = useState(false);
  const [pixError, setPixError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PixState | null>(null);
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [approved, setApproved] = useState(false);
  const [cardReady, setCardReady] = useState(false);
  const cardBrickRef = useRef<any>(null);

  const isRedeem = location.pathname.includes("resgatar") || Boolean(searchParams.get("code") || searchParams.get("redeem"));
  const [couponCode, setCouponCode] = useState(() =>
    (searchParams.get("code") || searchParams.get("redeem") || (isRedeem ? getPendingGiftCode() || "" : "")).toUpperCase()
  );
  const [redeeming, setRedeeming] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);
  const envUrls = useMemo(() => housesV2.map((h) => getEnvelopeDataUrl(h, locale)), [housesV2, locale]);
  const rootRef = useRef<HTMLDivElement>(null);
  const giftVideoRef = useRef<HTMLVideoElement>(null);
  useSolarScrollReveal(rootRef);

  useEffect(() => {
    if (!isRedeem) return;
    const vid = giftVideoRef.current;
    if (!vid) return;
    if (redeemSuccess) {
      try {
        vid.currentTime = 5.6;
        void vid.play();
      } catch { /* ignore */ }
    } else {
      try {
        if (vid.currentTime > 5) vid.currentTime = 0;
        void vid.play();
      } catch { /* ignore */ }
    }
  }, [isRedeem, redeemSuccess]);

  const rawReturnTo = searchParams.get("returnTo");
  const safeReturnTo = rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//") ? rawReturnTo : "/consultar";

  useEffect(() => {
    document.title = isRedeem ? cp.pageTitleRedeem : cp.pageTitleCredits;
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [isRedeem, cp.pageTitleRedeem, cp.pageTitleCredits]);

  useEffect(() => {
    const rawCode = searchParams.get("code") || searchParams.get("redeem");
    if (rawCode) {
      const saved = savePendingGiftCode(rawCode);
      if (saved) setCouponCode(saved);
    }
  }, [searchParams]);

  const activePricingItem: PricingItem | undefined = useMemo(() => {
    const targetCredits = TIERS[tier].creditsTarget;
    return (
      packages.find((p) => Number(p.credits) === targetCredits) ||
      packages.find((p) =>
        targetCredits === 1 ? p.key.includes("1") || p.key.includes("single") :
        targetCredits === 3 ? p.key.includes("2") || p.key.includes("3") :
        p.key.includes("3") || p.key.includes("12") || p.key.includes("full")
      ) ||
      packages[TIERS[tier].idx]
    );
  }, [packages, tier]);

  const resolveToken = useCallback(async (): Promise<string | null> => {
    if (session?.access_token) return session.access_token;
    const { data } = await supabase.auth.getSession();
    return data?.session?.access_token ?? null;
  }, [session?.access_token]);

  // Monta o Mercado Pago Card Brick diretamente no shell V2 quando aba "Cartão" estiver ativa e usuário logado
  useEffect(() => {
    if (isRedeem || payMethod !== "card" || !user || approved || !activePricingItem) {
      setCardReady(false);
      return;
    }

    let cancelled = false;
    setCardReady(false);

    const mountBrick = async () => {
      const MP =
        (window as any).MercadoPago ||
        (await new Promise<any>((resolve) => {
          const script = document.createElement("script");
          script.src = "https://sdk.mercadopago.com/js/v2";
          script.onload = () => resolve((window as any).MercadoPago);
          script.onerror = () => resolve(null);
          document.body.appendChild(script);
        }));

      if (!MP || cancelled) return;

      const publicKey = "APP_USR-696a532b-8901-4941-9361-8ce2722c133b";
      const mpLocale =
        locale === "es" ? "es-AR" : locale === "en" ? "en-US" : "pt-BR";
      const mp = new MP(publicKey, { locale: mpLocale });
      const bricksBuilder = mp.bricks();
      const container = document.getElementById("v2-mp-card-brick");
      if (!container || cancelled) return;
      container.innerHTML = "";

      try {
        cardBrickRef.current = await bricksBuilder.create("cardPayment", "v2-mp-card-brick", {
          initialization: {
            amount: Number(activePricingItem.price_brl || TIER_META[tier].amountBrl),
            payer: { email: session?.user?.email || "" }
          },
          customization: {
            visual: {
              style: { theme: "default" },
              hidePaymentButton: false
            },
            paymentMethods: { maxInstallments: 12 }
          },
          callbacks: {
            onReady: () => {
              if (!cancelled) setCardReady(true);
            },
            onSubmit: async (cardFormData: any) => {
              try {
                const token = await resolveToken();
                if (!token) throw new Error(cp.buy.errPixCreate);
                await syncAffiliateRefForUser();
                const affiliateCode = getStoredAffiliateRef();
                const { data, error } = await supabase.functions.invoke("create-mercadopago-checkout", {
                  body: {
                    action: "process_card",
                    pricing_config_id: activePricingItem.key,
                    card_data: cardFormData,
                    ...(affiliateCode ? { affiliate_code: affiliateCode } : {})
                  },
                  headers: { Authorization: `Bearer ${token}` }
                });
                if (error) throw new Error(error.message || cardCopy.cardErr);
                if (data?.error) throw new Error(data.error);
                if (data?.status === "approved") {
                  setApproved(true);
                  await refreshProfile();
                  toast.success(cardCopy.cardApproved);
                } else if (data?.status === "in_process" || data?.status === "pending") {
                  toast.info(cardCopy.cardPending);
                } else {
                  toast.error(cardCopy.cardRefused);
                }
              } catch (err: any) {
                toast.error(err?.message || cardCopy.cardErr);
                throw err;
              }
            },
            onError: (err: any) => {
              console.error("[V2 Card Brick] Error:", err);
            }
          }
        });
      } catch (err) {
        console.error("[V2 Card Brick] Mount error:", err);
      }
    };

    void mountBrick();

    return () => {
      cancelled = true;
      if (cardBrickRef.current) {
        try {
          cardBrickRef.current.unmount();
        } catch {
          // ignore unmount error
        }
        cardBrickRef.current = null;
      }
    };
  }, [isRedeem, payMethod, user, approved, activePricingItem, tier, locale, session?.user?.email, resolveToken, refreshProfile, cardCopy, cp.buy.errPixCreate]);

  const handleGeneratePix = async () => {
    const t = TIERS[tier];
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent(`/creditos?pkg=${t.pkgParam}&returnTo=${encodeURIComponent(safeReturnTo)}`)}`);
      return;
    }
    if (!activePricingItem) {
      navigate(`/checkout-cartao?pkg=${t.pkgParam}&returnTo=${encodeURIComponent(safeReturnTo)}`);
      return;
    }

    setLoadingPix(true);
    setPixError(null);
    setPixData(null);
    setApproved(false);

    try {
      const token = await resolveToken();
      if (!token) {
        navigate(`/entrar?returnTo=${encodeURIComponent(`/creditos?pkg=${t.pkgParam}`)}`);
        return;
      }

      await syncAffiliateRefForUser();
      const affiliateCode = getStoredAffiliateRef();

      const { data, error } = await supabase.functions.invoke("create-mercadopago-checkout", {
        body: {
          action: "create_pix",
          pricing_config_id: activePricingItem.key,
          ...(affiliateCode ? { affiliate_code: affiliateCode } : {})
        },
        headers: { Authorization: `Bearer ${token}` }
      });

      if (error) throw new Error(error.message || cp.buy.errPixCreate);
      if (data?.error) throw new Error(data.error);

      setPixData({
        orderId: data.orderId,
        paymentId: data.paymentId,
        qrCode: data.qrCode,
        qrCodeBase64: data.qrCodeBase64
      });
    } catch (err: any) {
      setPixError(err?.message || cp.buy.errPixQr);
    } finally {
      setLoadingPix(false);
    }
  };

  // Polling automático a cada 3.5s (mesmo contrato oficial da Edge Function: action='check_payment', order_id, payment_id)
  useEffect(() => {
    if (!pixData?.paymentId || !pixData?.orderId || approved) return;

    const interval = window.setInterval(async () => {
      try {
        const token = await resolveToken();
        if (!token) return;
        const { data } = await supabase.functions.invoke("create-mercadopago-checkout", {
          body: {
            action: "check_payment",
            order_id: pixData.orderId,
            payment_id: pixData.paymentId
          },
          headers: { Authorization: `Bearer ${token}` }
        });
        if (data?.status === "approved" || data?.approved) {
          setApproved(true);
          await refreshProfile();
          toast.success(cp.buy.toastPixConfirmed);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 3500);

    return () => window.clearInterval(interval);
  }, [pixData, approved, resolveToken, refreshProfile, cp.buy.toastPixConfirmed]);

  const handleCheckPix = async () => {
    if (!pixData?.paymentId || !pixData?.orderId) return;
    setChecking(true);
    try {
      const token = await resolveToken();
      if (!token) return;
      const { data } = await supabase.functions.invoke("create-mercadopago-checkout", {
        body: {
          action: "check_payment",
          order_id: pixData.orderId,
          payment_id: pixData.paymentId
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      if (data?.status === "approved" || data?.approved) {
        setApproved(true);
        await refreshProfile();
        toast.success(cp.buy.toastPixApproved);
      } else {
        toast.info(cp.buy.toastPixPending);
      }
    } catch {
      toast.error(cp.buy.toastPixCheckErr);
    } finally {
      setChecking(false);
    }
  };

  const handleRedeemCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = couponCode.trim().toUpperCase();
    if (!cleaned) return;
    if (!user) {
      savePendingGiftCode(cleaned);
      navigate(`/entrar?returnTo=${encodeURIComponent(`/resgatar?code=${cleaned}`)}`);
      return;
    }
    setRedeeming(true);
    setRedeemSuccess(null);
    try {
      const res = await redeemCouponCode({ code: cleaned, userId: user.id, locale });
      clearPendingGiftCode();
      await refreshProfile();
      setRedeemSuccess(res?.label || cp.redeem.successDefaultMsg);
      toast.success(cp.redeem.successToast);
    } catch (err: any) {
      toast.error(err?.message || cp.redeem.errorInvalid);
    } finally {
      setRedeeming(false);
    }
  };

  const current = TIERS[tier];

  // ROTA DEDICADA DE VALE-PRESENTE / VOUCHER (/resgatar) — ZERO CLONE DE VENDAS!
  if (isRedeem) {
    return (
      <div className="v2-root" ref={rootRef}>
        <V2TopNav activeTab="credits" backTo={{ label: ui.common.back, to: "/" }} />

        <main
          style={{
            minHeight: "100svh",
            background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
            padding: isMob ? "78px 20px 104px" : "96px min(4vw, 56px) 96px"
          }}
        >
          <div style={{ maxWidth: 1120, width: "100%", margin: "0 auto" }}>
            <div style={{ textAlign: "center", maxWidth: 640, margin: "0 auto 14px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "#101622",
                  color: "#F5D993",
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  marginBottom: 14
                }}
              >
                {cp.redeem.eyebrow}
              </span>
              <h1
                className="v2-serif"
                style={{ fontSize: "clamp(32px, 4.6vw, 50px)", lineHeight: 1.04, color: "#101622", marginBottom: 10 }}
              >
                {couponCode ? cp.redeem.heroTitleReady : cp.redeem.heroTitleDefault}
              </h1>
              <p style={{ fontSize: 15.5, lineHeight: 1.55, color: "#384357", maxWidth: "48ch", margin: "0 auto" }}>
                {cp.redeem.heroSub}
              </p>
            </div>

            <div style={{ maxWidth: 620, width: "100%", margin: "0 auto", position: "relative" }}>
              {/* VÍDEO DO THEO INTEGRADO AO FUNDO #F4EAE0 (0-4.8s ESPERA · 5.6-12.4s ENTREGA DO PRESENTE) */}
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: -26,
                  zIndex: 1,
                  pointerEvents: "none"
                }}
              >
                <div
                  style={{
                    position: "relative",
                    width: isMob ? "100%" : 560,
                    maxWidth: 560,
                    aspectRatio: "16 / 10",
                    overflow: "hidden",
                    WebkitMaskImage: "radial-gradient(ellipse 44% 48% at 50% 46%, #000 52%, rgba(0,0,0,0.45) 72%, transparent 94%)",
                    maskImage: "radial-gradient(ellipse 44% 48% at 50% 46%, #000 52%, rgba(0,0,0,0.45) 72%, transparent 94%)"
                  }}
                >
                  <video
                    ref={giftVideoRef}
                    src="/images/abertura/theo-gift.mp4"
                    poster="/images/abertura/theo-kraft-cutout.png"
                    autoPlay
                    muted
                    playsInline
                    preload="auto"
                    onTimeUpdate={(e) => {
                      const v = e.currentTarget;
                      if (!redeemSuccess && v.currentTime >= 4.75) {
                        v.currentTime = 0.05;
                      } else if (redeemSuccess && v.currentTime >= 12.4) {
                        v.pause();
                      }
                    }}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "50% 0%",
                      transform: redeemSuccess ? "scale(1.06)" : "scale(1)",
                      transition: "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)",
                      display: "block"
                    }}
                  />
                </div>
              </div>

              <section
                style={{
                  position: "relative",
                  zIndex: 2,
                  background: "#0B101B",
                  borderRadius: 28,
                  padding: isMob ? "24px 20px" : "30px 34px",
                  border: "1.5px solid rgba(245, 217, 147, 0.42)",
                  boxShadow: "0 28px 64px -20px rgba(11, 16, 27, 0.48)",
                  color: "#FFFFFF"
                }}
              >
                <div style={{ textAlign: "center", marginBottom: 18 }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993" }}>
                    {cp.redeem.cardEyebrow}
                  </div>
                  <div className="v2-serif" style={{ fontSize: 23, color: "#FFFFFF", marginTop: 4 }}>
                    {cp.redeem.cardTitle}
                  </div>
                </div>

              {redeemSuccess ? (
                <div
                  style={{
                    padding: "20px 18px",
                    borderRadius: 20,
                    background: "rgba(16, 185, 129, 0.14)",
                    border: "1px solid rgba(110, 231, 183, 0.4)",
                    textAlign: "center"
                  }}
                >
                  <SolarSuccessCheck title={cp.redeem.successTitle} subtitle={redeemSuccess} />
                  <div style={{ marginTop: 18, display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                    <button
                      type="button"
                      className="v2-specular-btn v2-specular-gold"
                      style={{ height: 50, padding: "0 26px" }}
                      onClick={() => navigate("/consultar")}
                    >
                      {cp.redeem.chooseNextBtn}
                    </button>
                    <Link
                      to="/perfil"
                      className="v2-pill-btn"
                      style={{ height: 50, padding: "0 18px", background: "rgba(255,255,255,0.1)", color: "#FFFDF9", border: "1px solid rgba(255,255,255,0.2)" }}
                    >
                      {cp.redeem.viewAccountBtn}
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleRedeemCoupon} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder={cp.redeem.placeholder}
                    autoComplete="off"
                    style={{
                      width: "100%",
                      height: 56,
                      padding: "0 18px",
                      borderRadius: 16,
                      border: "1.5px solid rgba(245, 217, 147, 0.65)",
                      background: "#FFFFFF",
                      color: "#101622",
                      fontSize: 17,
                      fontWeight: 800,
                      letterSpacing: "0.12em",
                      textAlign: "center",
                      outline: "none"
                    }}
                  />
                  <button
                    type="submit"
                    disabled={redeeming || !couponCode.trim()}
                    className="v2-specular-btn v2-specular-gold"
                    style={{
                      width: "100%",
                      height: 54,
                      justifyContent: "center",
                      fontSize: 15,
                      opacity: redeeming ? 0.72 : 1
                    }}
                  >
                    {redeeming
                      ? cp.redeem.submitting
                      : user
                        ? cp.redeem.submitAuth
                        : cp.redeem.submitGuest}
                  </button>
                  {!user && (
                    <p style={{ margin: "2px 0 0", textAlign: "center", fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}>
                      {cp.redeem.guestHint}
                    </p>
                  )}
                </form>
              )}
            </section>

            <div style={{ marginTop: 22, textAlign: "center", fontSize: 13.5, color: "#384357" }}>
              {cp.redeem.noCodePrefix}{" "}
              <Link to="/creditos" style={{ color: "#101622", fontWeight: 800, textDecoration: "underline" }}>
                {cp.redeem.seePackagesLink}
              </Link>
            </div>
            </div>
          </div>
        </main>

        <V2Footer />
        <V2IosTabBar activeTab="credits" />
      </div>
    );
  }

  return (
    <div className="v2-root" ref={rootRef}>
      <V2TopNav activeTab="credits" backTo={{ label: ui.common.back, to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: isMob ? "78px 20px 64px" : "96px min(4vw, 56px) 84px"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ marginBottom: 16 }}>
            <AffiliateReferralBanner />
          </div>

          <div className="solar-hero-in" style={{ textAlign: "center", maxWidth: 720, margin: "0 auto 22px" }}>
            <span
              style={{
                display: "inline-flex",
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.88)",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#101622",
                marginBottom: 12
              }}
            >
              {ft(cp.buy.eyebrow, { status: cp.buy.pixOrCard })}
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 4.4vw, 50px)", lineHeight: 1.04, color: "#101622", marginBottom: 8 }}>
              {cp.buy.title}
            </h1>
            <p style={{ fontSize: 15.5, lineHeight: 1.5, color: "#384357", margin: "0 auto" }}>
              {cp.buy.subPrefix} <strong>{cp.buy.subStrong}</strong> {cp.buy.subSuffix}
            </p>
          </div>

          {/* KINETIC TIER SELECTOR */}
          <div className="v2-tier-seg-wrap">
            <div className="v2-tier-seg" role="tablist">
              <div className="v2-tier-thumb" style={{ transform: `translateX(${current.idx * 100}%)` }} />
              {(["single", "combo3", "full12"] as TierKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  className={`v2-tier-btn${tier === key ? " active" : ""}`}
                  onClick={() => {
                    setTier(key);
                    setPixData(null);
                    setPixError(null);
                  }}
                >
                  {key === "single" ? cp.buy.tab1 : key === "combo3" ? cp.buy.tab3 : cp.buy.tab12}
                </button>
              ))}
            </div>
          </div>

          {/* STAGE WITH 1 -> 3 -> 12 ENVELOPES + REAL PIX CHECKOUT */}
          <div className="v2-pricing-card">
            <div className="v2-morph-deck" aria-hidden="true">
              {housesV2.map((h, i) => {
                let opacity = 0;
                let transform = "translate3d(0, 26px, 0) scale(0.72)";
                let zIndex = 1;
                if (tier === "single") {
                  if (i === 1) { opacity = 1; zIndex = 15; transform = `translate3d(0,0,0) scale(${isMob ? 1.05 : 1.12}) rotate(-3deg)`; }
                } else if (tier === "combo3") {
                  const slots = [0, 1, 2];
                  const slot = slots.indexOf(i);
                  if (slot !== -1) {
                    opacity = 1;
                    zIndex = slot === 1 ? 16 : 10 + slot;
                    transform = `translate3d(${(slot - 1) * (isMob ? 56 : 84)}px, ${slot === 1 ? -12 : 8}px, 0) scale(${slot === 1 ? 1.08 : 0.94}) rotate(${(slot - 1) * 14}deg)`;
                  }
                } else {
                  const angle = -28 + i * (56 / 11);
                  const dx = (i - 5.5) * (isMob ? 13 : 19);
                  const dy = Math.abs(i - 5.5) * (isMob ? 2.2 : 3) - 6;
                  opacity = 1;
                  zIndex = 10 + i;
                  transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${isMob ? 0.8 : 0.88}) rotate(${angle.toFixed(1)}deg)`;
                }
                return (
                  <img
                    key={h.id}
                    src={envUrls[i]}
                    alt={ft(cp.buy.envelopeAlt, { code: h.code })}
                    className="v2-morph-card"
                    style={{ opacity, transform, zIndex }}
                  />
                );
              })}
            </div>

            <div style={{ textAlign: "center" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 12 }}>
                <span style={{ padding: "6px 12px", borderRadius: 999, background: "#101622", color: "#F5D993", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em" }}>
                  {current.pill}
                </span>
                <span style={{ padding: "6px 12px", borderRadius: 999, background: "rgba(16,22,34,0.08)", color: "#101622", fontSize: 10.5, fontWeight: 800 }}>
                  {current.save}
                </span>
              </div>

              <h2 className="v2-serif" style={{ fontSize: "clamp(26px, 3vw, 34px)", color: "#101622", marginBottom: 6 }}>
                {current.title}
              </h2>

              <div className="v2-odo-row" style={{ display: "flex", alignItems: "baseline", justifyContent: "center", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                <div className="v2-odo-price" style={{ margin: 0 }}>
                  <span style={{ fontSize: 22, fontFamily: "'DM Sans', sans-serif", fontWeight: 700, color: "#384357", marginRight: 5 }}>R$</span>
                  <span className="v2-odo-win">
                    <span className="v2-odo-col" style={{ transform: `translateY(-${(current.idx * 100) / 3}%)` }}>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>1</span>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>4</span>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>9</span>
                    </span>
                  </span>
                  <span className="v2-odo-win">
                    <span className="v2-odo-col" style={{ transform: `translateY(-${(current.idx * 100) / 3}%)` }}>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>9</span>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>9</span>
                      <span style={{ height: "1.05em", display: "flex", alignItems: "center", justifyContent: "center" }}>9</span>
                    </span>
                  </span>
                  <span style={{ fontSize: 28, fontFamily: "'Marcellus', Georgia, serif", color: "#101622", marginLeft: 1 }}>,90</span>
                </div>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#54637F" }}>{ui.creditsStage.oneTime}</span>
              </div>

              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 22, padding: 0, textAlign: "left", maxWidth: 420, marginInline: "auto" }}>
                {current.bullets.map((b, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: 14.5, lineHeight: 1.48, color: "#384357" }}>
                    <span style={{ color: "#C9A227", fontWeight: 900 }}>✦</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* SELETOR LIMPO PIX | CARTÃO DE CRÉDITO DENTRO DO PRÓPRIO SHELL V2 */}
              {!approved && (
                <div
                  style={{
                    display: "inline-grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 4,
                    padding: 4,
                    borderRadius: 999,
                    background: "rgba(16,22,34,0.06)",
                    marginBottom: 16,
                    width: "100%",
                    maxWidth: 380
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod("pix");
                      setPixError(null);
                    }}
                    style={{
                      height: 38,
                      borderRadius: 999,
                      border: 0,
                      fontSize: 12.5,
                      fontWeight: 800,
                      cursor: "pointer",
                      background: payMethod === "pix" ? "#101622" : "transparent",
                      color: payMethod === "pix" ? "#FFFDF9" : "#384357",
                      transition: "all 180ms ease"
                    }}
                  >
                    {cardCopy.pixTab}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPayMethod("card");
                      setPixData(null);
                      setPixError(null);
                    }}
                    style={{
                      height: 38,
                      borderRadius: 999,
                      border: 0,
                      fontSize: 12.5,
                      fontWeight: 800,
                      cursor: "pointer",
                      background: payMethod === "card" ? "#101622" : "transparent",
                      color: payMethod === "card" ? "#FFFDF9" : "#384357",
                      transition: "all 180ms ease"
                    }}
                  >
                    {cardCopy.cardTab}
                  </button>
                </div>
              )}

              {payMethod === "pix" && !pixData && !approved && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="button" disabled={loadingPix} className="v2-specular-btn" style={{ width: "100%" }} onClick={handleGeneratePix}>
                    {loadingPix ? <SolarLoadingOrb label={cp.buy.generatingPix} /> : user ? current.cta : cp.buy.loginAndPayPix}
                  </button>
                  <button
                    type="button"
                    className="v2-pill-btn"
                    style={{ width: "100%", height: 48, justifyContent: "center" }}
                    onClick={() => setPayMethod("card")}
                  >
                    {cp.buy.preferCreditCard}
                  </button>
                </div>
              )}

              {payMethod === "card" && !approved && (
                <div style={{ textAlign: "left" }}>
                  {!user ? (
                    <button
                      type="button"
                      className="v2-specular-btn"
                      style={{ width: "100%" }}
                      onClick={() =>
                        navigate(
                          `/entrar?returnTo=${encodeURIComponent(
                            `/checkout-cartao?pkg=${current.pkgParam}&tab=card&returnTo=${encodeURIComponent(safeReturnTo)}`
                          )}`
                        )
                      }
                    >
                      {cardCopy.cardLoginCta}
                    </button>
                  ) : (
                    <div
                      style={{
                        padding: 16,
                        borderRadius: 20,
                        background: "#FAF6F0",
                        border: "1px solid rgba(16,22,34,0.1)"
                      }}
                    >
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#54637F", marginBottom: 10, textAlign: "center" }}>
                        {cardCopy.cardTitle}
                      </div>
                      {!cardReady && (
                        <div style={{ padding: "20px 0", display: "flex", justifyContent: "center" }}>
                          <SolarLoadingOrb label={cardCopy.cardLoading} />
                        </div>
                      )}
                      <div id="v2-mp-card-brick" />
                    </div>
                  )}
                </div>
              )}

              {approved && !pixData && (
                <div style={{ marginTop: 12, padding: 18, borderRadius: 20, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.1)", textAlign: "center" }}>
                  <SolarSuccessCheck title={cp.buy.pixApprovedTitle} subtitle={cp.buy.pixApprovedSub} />
                  <button type="button" className="v2-specular-btn" style={{ marginTop: 12 }} onClick={() => navigate(safeReturnTo)}>
                    {cp.buy.useCreditsCta}
                  </button>
                </div>
              )}

              {pixError && (
                <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                  {pixError}
                </div>
              )}

              {pixData && (
                <div style={{ marginTop: 12, padding: 18, borderRadius: 20, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.1)", textAlign: "center" }}>
                  {approved ? (
                    <div>
                      <SolarSuccessCheck title={cp.buy.pixApprovedTitle} subtitle={cp.buy.pixApprovedSub} />
                      <button type="button" className="v2-specular-btn" style={{ marginTop: 12 }} onClick={() => navigate(safeReturnTo)}>
                        {cp.buy.useCreditsCta}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#101622", marginBottom: 10 }}>
                        {cp.buy.scanOrCopyPix}
                      </div>
                      {pixData.qrCodeBase64 && (
                        <img
                          src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                          alt={cp.buy.qrAlt}
                          style={{ width: 180, height: 180, margin: "0 auto 12px", borderRadius: 12, background: "#FFF", padding: 8 }}
                        />
                      )}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                        <button
                          type="button"
                          className="v2-specular-btn"
                          style={{ height: 46, flex: "1 1 180px" }}
                          onClick={() => {
                            navigator.clipboard?.writeText(pixData.qrCode);
                            setCopied(true);
                            toast.success(cp.buy.toastPixCopied);
                            setTimeout(() => setCopied(false), 2500);
                          }}
                        >
                          {copied ? cp.buy.copiedPixBtn : cp.buy.copyPixBtn}
                        </button>
                        <button
                          type="button"
                          disabled={checking}
                          className="v2-pill-btn"
                          style={{ height: 46, justifyContent: "center" }}
                          onClick={handleCheckPix}
                        >
                          {checking ? cp.buy.checkingPix : cp.buy.alreadyPaidBtn}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ATALHO LIMPO PARA VALE-PRESENTE (/resgatar) — SEM DUPLICAR O FORMULÁRIO */}
          <div
            style={{
              marginTop: 24,
              background: "rgba(255,255,255,0.82)",
              borderRadius: 20,
              padding: isMob ? "16px 18px" : "18px 24px",
              border: "1px solid rgba(16,22,34,0.08)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A620A" }}>
                {cp.buy.giftEyebrow}
              </div>
              <div style={{ fontSize: 14, color: "#384357", marginTop: 2 }}>
                {cp.buy.giftSub}
              </div>
            </div>
            <Link to="/resgatar" className="v2-pill-btn" style={{ height: 44, padding: "0 18px", fontWeight: 800 }}>
              {cp.buy.giftBtn}
            </Link>
          </div>

          <p style={{ marginTop: 24, textAlign: "center", fontSize: 12, color: "rgba(16,22,34,0.62)", lineHeight: 1.55 }}>
            {cp.buy.compliance}
          </p>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="credits" />
    </div>
  );
}
