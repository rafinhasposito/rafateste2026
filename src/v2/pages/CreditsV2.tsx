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
import { trackInitiateCheckout, trackPurchase } from "@/lib/tracking";
import { loadConsultDraft } from "../lib/consultDraft";
import { getCityMysteryEnvelopeDataUrl, getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import GooeyNav from "../components/reactbits/GooeyNav";
import { SolarLoadingOrb, SolarSuccessCheck, useSolarScrollReveal } from "../components/SolarMotion";
import SolarAnimatedCardCheckout from "../components/SolarAnimatedCardCheckout";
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
  const [pixSecondsLeft, setPixSecondsLeft] = useState(900);
  const [redirectCountdown, setRedirectCountdown] = useState(3);
  const consultDraft = useMemo(() => loadConsultDraft(), []);

  const checkoutCroCopy = {
    pt: {
      contextCity: "Preparando liberação para: {target}",
      contextHouse: "Preparando liberação para: Casa {code}",
      trustLine: "Pagamento único · Sem assinatura · Liberação imediata · PDF A4 incluso",
      pixSteps: "1. Copie o código abaixo  →  2. Pague no app do banco  →  Liberação automática aqui",
      pixTimer: "Código Pix ativo · expira em {time}",
      pixExpired: "QR expirado — clique abaixo para gerar um novo código",
      regenPix: "Gerar novo QR Pix",
      autoReturn: "Voltando para sua consulta em {sec}s...",
    },
    es: {
      contextCity: "Preparando acceso para: {target}",
      contextHouse: "Preparando acceso para: Casa {code}",
      trustLine: "Pago único · Sin suscripción · Acceso inmediato · PDF A4 incluido",
      pixSteps: "1. Copia el código  →  2. Paga en tu banco  →  Liberación automática aquí",
      pixTimer: "Código Pix activo · vence en {time}",
      pixExpired: "QR vencido — genera un nuevo código abajo",
      regenPix: "Generar nuevo QR Pix",
      autoReturn: "Volviendo a tu consulta en {sec}s...",
    },
    en: {
      contextCity: "Preparing unlock for: {target}",
      contextHouse: "Preparing unlock for: House {code}",
      trustLine: "One-time payment · No subscription · Instant unlock · A4 PDF included",
      pixSteps: "1. Copy code below  →  2. Pay in your banking app  →  Auto-unlocks on this screen",
      pixTimer: "Pix code active · expires in {time}",
      pixExpired: "QR expired — generate a fresh code below",
      regenPix: "Generate new Pix QR",
      autoReturn: "Returning to your consultation in {sec}s...",
    },
    fr: {
      contextCity: "Préparation du déblocage pour : {target}",
      contextHouse: "Préparation du déblocage pour : Maison {code}",
      trustLine: "Paiement unique · Sans abonnement · Accès immédiat · PDF A4 inclus",
      pixSteps: "1. Copiez le code  →  2. Payez via votre banque  →  Déblocage automatique ici",
      pixTimer: "Code Pix actif · expire dans {time}",
      pixExpired: "QR expiré — générez un nouveau code ci-dessous",
      regenPix: "Générer un nouveau QR Pix",
      autoReturn: "Retour à votre consultation dans {sec}s...",
    },
    it: {
      contextCity: "Preparazione sblocco per: {target}",
      contextHouse: "Preparazione sblocco per: Casa {code}",
      trustLine: "Pagamento unico · Nessun abbonamento · Sblocco immediato · PDF A4 incluso",
      pixSteps: "1. Copia il codice  →  2. Paga nella tua banca  →  Sblocco automatico qui",
      pixTimer: "Codice Pix attivo · scade tra {time}",
      pixExpired: "QR scaduto — genera un nuovo codice qui sotto",
      regenPix: "Genera nuovo QR Pix",
      autoReturn: "Ritorno alla tua consulenza tra {sec}s...",
    },
  }[locale] || {
    contextCity: "Preparando liberação para: {target}",
    contextHouse: "Preparando liberação para: Casa {code}",
    trustLine: "Pagamento único · Sem assinatura · Liberação imediata · PDF A4 incluso",
    pixSteps: "1. Copie o código abaixo  →  2. Pague no app do banco  →  Liberação automática aqui",
    pixTimer: "Código Pix ativo · expira em {time}",
    pixExpired: "QR expirado — clique abaixo para gerar um novo código",
    regenPix: "Gerar novo QR Pix",
    autoReturn: "Voltando para sua consulta em {sec}s...",
  };

  const isRedeem = location.pathname.includes("resgatar") || Boolean(searchParams.get("code") || searchParams.get("redeem"));
  const [couponCode, setCouponCode] = useState(() =>
    (searchParams.get("code") || searchParams.get("redeem") || (isRedeem ? getPendingGiftCode() || "" : "")).toUpperCase()
  );
  const [redeeming, setRedeeming] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);
  const envUrls = useMemo(() => housesV2.map((h) => getEnvelopeDataUrl(h, locale)), [housesV2, locale]);
  const cityEnvUrl = useMemo(
    () =>
      consultDraft?.mode === "city" && consultDraft.targetCity
        ? getCityMysteryEnvelopeDataUrl(consultDraft.targetCity, locale)
        : null,
    [consultDraft?.mode, consultDraft?.targetCity, locale]
  );
  const singleHouseIdx = Math.min(11, Math.max(0, (consultDraft?.selectedHouse || 2) - 1));
  const rootRef = useRef<HTMLDivElement>(null);
  useSolarScrollReveal(rootRef);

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
      setPixSecondsLeft(900);
      trackInitiateCheckout({
        tier: t.pkgParam,
        value: Number(activePricingItem?.price_brl || t.amountBrl),
        method: "pix",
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
          trackPurchase({
            orderId: pixData.orderId,
            tier: TIERS[tier].pkgParam,
            value: Number(activePricingItem?.price_brl || TIERS[tier].amountBrl),
            method: "pix",
          });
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
        trackPurchase({
          orderId: pixData.orderId,
          tier: TIERS[tier].pkgParam,
          value: Number(activePricingItem?.price_brl || TIERS[tier].amountBrl),
          method: "pix",
        });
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

  // Timer visual do QR Code Pix (15 min)
  useEffect(() => {
    if (!pixData || approved) return;
    const id = window.setInterval(() => {
      setPixSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [pixData, approved]);

  // Redirecionamento suave em 3s após aprovação do pagamento (sem perder o embalo)
  useEffect(() => {
    if (!approved) return;
    setRedirectCountdown(3);
    const id = window.setInterval(() => {
      setRedirectCountdown((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          navigate(safeReturnTo);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [approved, navigate, safeReturnTo]);

  const formattedPixCountdown = `${String(Math.floor(pixSecondsLeft / 60)).padStart(2, "0")}:${String(pixSecondsLeft % 60).padStart(2, "0")}`;

  const current = TIERS[tier];

  // ROTA DEDICADA DE VALE-PRESENTE / VOUCHER (/resgatar) — VÍDEO FULL-BLEED CINEMA (ZERO MÁSCARA/SOMBRA OVAL!)
  if (isRedeem) {
    return (
      <div className="v2-root" ref={rootRef}>
        <V2TopNav activeTab="credits" backTo={{ label: ui.common.back, to: "/" }} />

        <main
          style={{
            position: "relative",
            minHeight: "100svh",
            width: "100%",
            overflow: "hidden",
            background: isMob ? "#EDE3D2" : "#E8E1D3",
            display: "flex",
            flexDirection: "column",
            justifyContent: isMob ? "flex-start" : "center",
            padding: isMob
              ? "76px 16px calc(92px + env(safe-area-inset-bottom, 0px))"
              : "96px min(5vw, 72px) 48px"
          }}
        >
          {/* DESKTOP: VÍDEO FULL-BLEED CINEMA DE FUNDO (100% PRESERVADO) */}
          {!isMob && (
            <>
              <video
                src="/images/abertura/theo-gift-v2.mp4"
                poster="/images/abertura/theo-gift-v2.jpg"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "18% 16%",
                  transform: redeemSuccess ? "scale(1.03)" : "scale(1)",
                  transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1)",
                  pointerEvents: "none",
                  zIndex: 0
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(270deg, rgba(235,228,215,0.96) 0%, rgba(235,228,215,0.88) 30%, rgba(235,228,215,0.08) 44%, transparent 52%)",
                  pointerEvents: "none",
                  zIndex: 1
                }}
              />
            </>
          )}

          {/* DESKTOP: COLUNA EDITORIAL À DIREITA | MOBILE: TEXTO EM CIMA + VÍDEO DEDICADO NO MEIO + CARD EMBAIXO (ZERO SOBREPOSIÇÃO!) */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              width: "100%",
              maxWidth: 1220,
              margin: "0 auto",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: isMob ? "center" : "flex-end",
              gap: isMob ? 10 : 22
            }}
          >
            <header
              style={{
                textAlign: isMob ? "center" : "left",
                width: isMob ? undefined : 440,
                maxWidth: isMob ? 344 : 440
              }}
            >
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  color: "#8D6412",
                  marginBottom: isMob ? 5 : 12
                }}
              >
                {cp.redeem.eyebrow}
              </div>
              <h1
                className="v2-serif"
                style={{
                  fontSize: isMob ? "clamp(24px, 6.4vw, 29px)" : "clamp(42px, 4.4vw, 58px)",
                  lineHeight: 1.04,
                  letterSpacing: "-0.02em",
                  color: "#101622",
                  marginBottom: isMob ? 4 : 12
                }}
              >
                {couponCode ? cp.redeem.heroTitleReady : cp.redeem.heroTitleDefault}
              </h1>
              <p
                style={{
                  fontSize: isMob ? 12.5 : 15.5,
                  lineHeight: 1.44,
                  color: "rgba(16,22,34,0.76)",
                  maxWidth: "42ch",
                  margin: isMob ? "0 auto" : 0
                }}
              >
                {cp.redeem.heroSub}
              </p>
            </header>

            <section
              style={{
                width: "100%",
                maxWidth: isMob ? 364 : 440,
                background: isMob ? "#0B101B" : "rgba(11, 16, 27, 0.90)",
                backdropFilter: "blur(24px) saturate(160%)",
                WebkitBackdropFilter: "blur(24px) saturate(160%)",
                borderRadius: isMob ? 24 : 26,
                overflow: "hidden",
                border: "1px solid rgba(245, 217, 147, 0.34)",
                boxShadow: "0 24px 56px -18px rgba(11, 16, 27, 0.46)",
                color: "#FFFFFF"
              }}
            >
              {isMob && (
                <div
                  style={{
                    width: "100%",
                    height: 238,
                    position: "relative",
                    overflow: "hidden",
                    background: "#E8DDD0"
                  }}
                >
                  <video
                    src="/images/abertura/theo-gift-v2.mp4"
                    poster="/images/abertura/theo-gift-v2.jpg"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "50% 34%",
                      transform: redeemSuccess ? "scale(1.03)" : "scale(1)",
                      transition: "transform 800ms cubic-bezier(0.22, 1, 0.36, 1)",
                      display: "block"
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(180deg, rgba(11,16,27,0) 68%, rgba(11,16,27,0.48) 88%, #0B101B 100%)",
                      pointerEvents: "none"
                    }}
                  />
                </div>
              )}
              <div style={{ padding: isMob ? "10px 16px 18px" : "24px 24px" }}>
              {redeemSuccess ? (
                <div style={{ textAlign: "center", padding: "4px 2px" }}>
                  <SolarSuccessCheck title={cp.redeem.successTitle} subtitle={redeemSuccess} />
                  <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "center" }}>
                    <button
                      type="button"
                      className="v2-specular-btn v2-specular-gold"
                      style={{ height: 48, padding: "0 22px", fontSize: 14 }}
                      onClick={() => navigate("/consultar")}
                    >
                      {cp.redeem.chooseNextBtn}
                    </button>
                    <Link
                      to="/perfil"
                      className="v2-pill-btn"
                      style={{ height: 48, padding: "0 16px", background: "rgba(255,255,255,0.12)", color: "#FFFDF9", border: "1px solid rgba(255,255,255,0.22)" }}
                    >
                      {cp.redeem.viewAccountBtn}
                    </Link>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={handleRedeemCoupon}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 10
                  }}
                >
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    placeholder={cp.redeem.placeholder}
                    autoComplete="off"
                    style={{
                      width: "100%",
                      height: isMob ? 48 : 54,
                      padding: "0 16px",
                      borderRadius: 14,
                      border: "1.5px solid rgba(245, 217, 147, 0.58)",
                      background: "rgba(255, 253, 249, 0.98)",
                      color: "#101622",
                      fontSize: 16,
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
                      height: isMob ? 48 : 54,
                      padding: "0 20px",
                      justifyContent: "center",
                      fontSize: isMob ? 13.5 : 14.5,
                      whiteSpace: "nowrap",
                      opacity: redeeming ? 0.72 : !couponCode.trim() ? 0.85 : 1
                    }}
                  >
                    {redeeming
                      ? cp.redeem.submitting
                      : user
                        ? cp.redeem.submitAuth
                        : cp.redeem.submitGuest}
                  </button>
                </form>
              )}

              {!redeemSuccess && (
                <div
                  style={{
                    marginTop: 10,
                    display: "flex",
                    flexDirection: "column",
                    gap: 4,
                    textAlign: "center",
                    fontSize: 11.5,
                    color: "rgba(255,248,230,0.72)"
                  }}
                >
                  {!user && <span>{cp.redeem.guestHint}</span>}
                  <Link to="/creditos" style={{ color: "#F5D993", fontWeight: 700, textDecoration: "underline" }}>
                    {cp.redeem.seePackagesLink}
                  </Link>
                </div>
              )}
              </div>
            </section>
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
          padding: isMob ? "60px 14px calc(86px + env(safe-area-inset-bottom, 0px))" : "96px min(4vw, 56px) 84px"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ marginBottom: isMob ? 6 : 14 }}>
            <AffiliateReferralBanner />
          </div>

          <div className="solar-hero-in" style={{ textAlign: "center", maxWidth: 720, margin: isMob ? "0 auto 10px" : "0 auto 22px" }}>
            <div
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#9A6E14",
                marginBottom: isMob ? 4 : 8
              }}
            >
              {ft(cp.buy.eyebrow, { status: cp.buy.pixOrCard })}
            </div>
            <h1 className="v2-serif" style={{ fontSize: isMob ? "clamp(23px, 6.2vw, 28px)" : "clamp(32px, 4.4vw, 50px)", lineHeight: 1.05, color: "#101622", marginBottom: isMob ? 4 : 6 }}>
              {cp.buy.title}
            </h1>
            <p style={{ fontSize: isMob ? 13 : 15.5, lineHeight: 1.42, color: "#384357", margin: "0 auto" }}>
              {cp.buy.subPrefix} <strong>{cp.buy.subStrong}</strong> {cp.buy.subSuffix}
            </p>
          </div>

          {/* SIGNATURE SOLAR ENERGY TIER SELECTOR (Mesmo GooeyNav WebGL2 de "Na Vida Real") */}
          <div className="v2-tier-seg-wrap" style={{ display: "flex", justifyContent: "center" }}>
            <GooeyNav
              items={[
                { label: cp.buy.tab1 },
                { label: cp.buy.tab3 },
                { label: cp.buy.tab12 }
              ]}
              activeIndex={current.idx}
              onChange={(idx) => {
                const keys: TierKey[] = ["single", "combo3", "full12"];
                setTier(keys[idx] || "single");
                setPixData(null);
                setPixError(null);
              }}
              theme="light"
              color="#101622"
              activeTextColor="#FFFDF9"
              colors={["#101622", "#E6A94C", "#9A7214"]}
              size={isMob ? "sm" : "md"}
              frame
              particleCount={14}
              spread={44}
              animationTime={550}
              timeVariance={240}
              gooeyness={0.55}
              wobble={0.5}
            />
          </div>

          {/* STAGE WITH 1 -> 3 -> 12 ENVELOPES + REAL PIX CHECKOUT */}
          <div className="v2-pricing-card">
            <div className="v2-morph-deck" aria-hidden="true">
              {tier === "single" && cityEnvUrl ? (
                <img
                  src={cityEnvUrl}
                  alt={consultDraft?.targetCity || ""}
                  className="v2-morph-card"
                  style={{ opacity: 1, zIndex: 16, transform: `translate3d(0,0,0) scale(${isMob ? 1.05 : 1.12}) rotate(-3deg)` }}
                />
              ) : (
                housesV2.map((h, i) => {
                  let opacity = 0;
                  let transform = "translate3d(0, 26px, 0) scale(0.72)";
                  let zIndex = 1;
                  if (tier === "single") {
                    if (i === singleHouseIdx) { opacity = 1; zIndex = 15; transform = `translate3d(0,0,0) scale(${isMob ? 1.05 : 1.12}) rotate(-3deg)`; }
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
                })
              )}
            </div>

            <div style={{ textAlign: "center" }}>
              {consultDraft && !approved && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 12px",
                    borderRadius: 999,
                    background: "rgba(201, 162, 39, 0.14)",
                    border: "1px solid rgba(201, 162, 39, 0.34)",
                    color: "#7A5207",
                    fontSize: 12,
                    fontWeight: 800,
                    marginBottom: 12,
                    maxWidth: "100%",
                  }}
                >
                  <span aria-hidden="true">✦</span>
                  <span>
                    {consultDraft.mode === "city" && consultDraft.targetCity
                      ? ft(checkoutCroCopy.contextCity, {
                          target: `${consultDraft.targetCity.split(",")[0]}${consultDraft.targetYear ? ` (${consultDraft.targetYear})` : ""}`,
                        })
                      : ft(checkoutCroCopy.contextHouse, {
                          code: String(consultDraft.selectedHouse || 2).padStart(2, "0"),
                        })}
                  </span>
                </div>
              )}

              <h2 className="v2-serif" style={{ fontSize: isMob ? "clamp(22px, 5.8vw, 25px)" : "clamp(28px, 3.2vw, 38px)", color: "#101622", marginBottom: 8, letterSpacing: "-0.015em" }}>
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
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#54637F" }}>{ui.home.oneTimePayment}</span>
              </div>

              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: isMob ? 6 : 10, marginBottom: isMob ? 14 : 22, padding: 0, textAlign: "left", maxWidth: 420, marginInline: "auto" }}>
                {current.bullets.map((b, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: isMob ? 13.5 : 14.5, lineHeight: 1.42, color: "#384357" }}>
                    <span style={{ color: "#C9A227", fontWeight: 900 }}>✦</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* SELETOR UNIFICADO PIX | CARTÃO DE CRÉDITO (Mesmo GooeyNav WebGL2 do sistema) */}
              {!approved && (
                <div style={{ display: "flex", justifyContent: "center", marginBottom: isMob ? 12 : 16 }}>
                  <GooeyNav
                    items={[
                      { label: cardCopy.pixTab },
                      { label: cardCopy.cardTab }
                    ]}
                    activeIndex={payMethod === "pix" ? 0 : 1}
                    onChange={(idx) => {
                      if (idx === 0) {
                        setPayMethod("pix");
                        setPixError(null);
                      } else {
                        setPayMethod("card");
                        setPixData(null);
                        setPixError(null);
                        trackInitiateCheckout({
                          tier: TIERS[tier].pkgParam,
                          value: Number(activePricingItem?.price_brl || TIERS[tier].amountBrl),
                          method: "card",
                        });
                      }
                    }}
                    theme="light"
                    color="#101622"
                    activeTextColor="#FFFDF9"
                    colors={["#101622", "#E6A94C", "#9A7214"]}
                    size="sm"
                    frame
                    particleCount={14}
                    spread={44}
                    animationTime={550}
                    timeVariance={240}
                    gooeyness={0.55}
                    wobble={0.5}
                  />
                </div>
              )}

              {payMethod === "pix" && !pixData && !approved && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="button" disabled={loadingPix} className="v2-specular-btn v2-specular-gold" style={{ width: "100%" }} onClick={handleGeneratePix}>
                    {loadingPix ? <SolarLoadingOrb label={cp.buy.generatingPix} /> : user ? current.cta : cp.buy.loginAndPayPix}
                  </button>
                </div>
              )}

              {payMethod === "card" && !approved && (
                <div style={{ textAlign: "left" }}>
                  {!user ? (
                    <button
                      type="button"
                      className="v2-specular-btn v2-specular-gold"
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
                    <SolarAnimatedCardCheckout
                      locale={locale}
                      amountBrl={Number(activePricingItem?.price_brl || TIER_META[tier].amountBrl)}
                      pricingConfigId={
                        activePricingItem?.key ||
                        (tier === "single" ? "pkg_1" : tier === "combo3" ? "pkg_3" : "pkg_full")
                      }
                      payerEmail={session?.user?.email || user?.email || ""}
                      defaultHolderName={profile?.full_name || profile?.display_name || ""}
                      resolveToken={resolveToken}
                      onApproved={async () => {
                        setApproved(true);
                        trackPurchase({
                          tier: TIERS[tier].pkgParam,
                          value: Number(activePricingItem?.price_brl || TIERS[tier].amountBrl),
                          method: "card",
                        });
                        await refreshProfile();
                      }}
                    />
                  )}
                </div>
              )}

              {!approved && !pixData && (
                <div
                  style={{
                    marginTop: 12,
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: "rgba(16, 22, 34, 0.58)",
                    letterSpacing: "0.01em",
                    lineHeight: 1.45,
                  }}
                >
                  {checkoutCroCopy.trustLine}
                </div>
              )}

              {approved && !pixData && (
                <div style={{ marginTop: 12, padding: 18, borderRadius: 20, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.1)", textAlign: "center" }}>
                  <SolarSuccessCheck title={cp.buy.pixApprovedTitle} subtitle={cp.buy.pixApprovedSub} />
                  <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: "#7A5207" }}>
                    {ft(checkoutCroCopy.autoReturn, { sec: redirectCountdown })}
                  </div>
                  <button type="button" className="v2-specular-btn" style={{ marginTop: 10 }} onClick={() => navigate(safeReturnTo)}>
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
                      <div style={{ marginTop: 8, fontSize: 12, fontWeight: 700, color: "#7A5207" }}>
                        {ft(checkoutCroCopy.autoReturn, { sec: redirectCountdown })}
                      </div>
                      <button type="button" className="v2-specular-btn" style={{ marginTop: 10 }} onClick={() => navigate(safeReturnTo)}>
                        {cp.buy.useCreditsCta}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#101622", marginBottom: 6 }}>
                        {cp.buy.scanOrCopyPix}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: "#4A5568", marginBottom: 8, lineHeight: 1.4 }}>
                        {checkoutCroCopy.pixSteps}
                      </div>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "4px 10px",
                          borderRadius: 999,
                          background: pixSecondsLeft > 0 ? "rgba(201, 162, 39, 0.14)" : "rgba(220, 38, 38, 0.1)",
                          color: pixSecondsLeft > 0 ? "#7A5207" : "#991B1B",
                          fontSize: 11.5,
                          fontWeight: 800,
                          fontVariantNumeric: "tabular-nums",
                          marginBottom: 10,
                        }}
                      >
                        {pixSecondsLeft > 0
                          ? ft(checkoutCroCopy.pixTimer, { time: formattedPixCountdown })
                          : checkoutCroCopy.pixExpired}
                      </div>
                      {pixData.qrCodeBase64 && (
                        <img
                          src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                          alt={cp.buy.qrAlt}
                          style={{ width: 180, height: 180, margin: "0 auto 12px", borderRadius: 12, background: "#FFF", padding: 8, opacity: pixSecondsLeft > 0 ? 1 : 0.35 }}
                        />
                      )}
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                        {pixSecondsLeft > 0 ? (
                          <>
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
                          </>
                        ) : (
                          <button
                            type="button"
                            className="v2-specular-btn"
                            style={{ height: 46, flex: "1 1 200px" }}
                            onClick={handleGeneratePix}
                          >
                            {checkoutCroCopy.regenPix}
                          </button>
                        )}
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
