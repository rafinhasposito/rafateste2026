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

const TIER_META: Record<
  TierKey,
  { idx: number; pkgParam: "single" | "3" | "full"; creditsTarget: number; price: string }
> = {
  single: { idx: 0, pkgParam: "single", creditsTarget: 1, price: "19,90" },
  combo3: { idx: 1, pkgParam: "3", creditsTarget: 3, price: "49,90" },
  full12: { idx: 2, pkgParam: "full", creditsTarget: 7, price: "99,90" }
};

export default function CreditsV2() {
  const { user, profile, session, refreshProfile } = useAuth();
  const { packages } = usePricing();
  const { locale, ui, housesV2 } = useLocalizedData();
  const cp = ui.creditsPage;
  const fmt = formatUiTemplate;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const TIERS = useMemo(() => ({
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
  }), [cp.tiers]);

  const initialPkg = searchParams.get("pkg");
  const initialTier: TierKey =
    initialPkg === "single" || initialPkg === "1"
      ? "single"
      : initialPkg === "full" || initialPkg === "12"
        ? "full12"
        : "combo3";

  const [tier, setTier] = useState<TierKey>(initialTier);
  const [loadingPix, setLoadingPix] = useState(false);
  const [pixError, setPixError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PixState | null>(null);
  const [copied, setCopied] = useState(false);
  const [checking, setChecking] = useState(false);
  const [approved, setApproved] = useState(false);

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
      const res = await redeemCouponCode(cleaned);
      clearPendingGiftCode();
      await refreshProfile();
      setRedeemSuccess(res?.message || cp.redeem.successDefaultMsg);
      toast.success(cp.redeem.successToast);
    } catch (err: any) {
      toast.error(err?.message || cp.redeem.errorInvalid);
    } finally {
      setRedeeming(false);
    }
  };

  const current = TIERS[tier];

  // ROTA DEDICADA DE VALE-PRESENTE / VOUCHER (/resgatar)
  if (isRedeem) {
    return (
      <div className="v2-root" ref={rootRef}>
        <V2TopNav activeTab="credits" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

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
                    WebkitMaskImage: "radial-gradient(closest-side at 50% 50%, #000 66%, rgba(0,0,0,0.55) 83%, transparent 99%)",
                    maskImage: "radial-gradient(closest-side at 50% 50%, #000 66%, rgba(0,0,0,0.55) 83%, transparent 99%)"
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
      <V2TopNav activeTab="credits" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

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
              {fmt(cp.buy.eyebrow, {
                status: user
                  ? fmt(cp.buy.balancePill, { amount: `${profile?.credits ?? 0} ${ui.common.creditPlural}` })
                  : cp.buy.pixOrCard
              })}
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 4.4vw, 50px)", lineHeight: 1.04, color: "#101622", marginBottom: 8 }}>
              {cp.buy.title}
            </h1>
            <p style={{ fontSize: 15.5, lineHeight: 1.5, color: "#384357", margin: "0 auto" }}>
              {cp.buy.subPrefix} <strong>{cp.buy.subStrong}</strong> {cp.buy.subSuffix}
            </p>
            {user && (profile?.credits ?? 0) > 0 && (
              <div style={{ marginTop: 14, display: "flex", justifyContent: "center" }}>
                <Link
                  to="/consultar"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "7px 14px 7px 16px",
                    borderRadius: 999,
                    background: "#101622",
                    color: "#FFFDF9",
                    fontSize: 13,
                    fontWeight: 700,
                    textDecoration: "none",
                    boxShadow: "0 12px 26px -12px rgba(16,22,34,0.35)"
                  }}
                >
                  <span style={{ color: "#F5D993" }}>✦ {fmt(cp.buy.balancePill, { amount: `${profile?.credits} ${ui.common.creditPlural}` })}</span>
                  <span style={{ padding: "4px 10px", borderRadius: 999, background: "#F5D993", color: "#0B101B", fontSize: 11.5, fontWeight: 800 }}>
                    {cp.buy.useCreditsCta}
                  </span>
                </Link>
              </div>
            )}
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

          {/* STAGE WITH VIDEO BACKDROP + 1 -> 3 -> 12 ENVELOPES + CENTERED PRICING */}
          <div className="v2-pricing-card">
            <div
              style={{
                position: "relative",
                borderRadius: 22,
                overflow: "hidden",
                background: "#0B101B",
                padding: isMob ? "22px 14px 18px" : "28px 20px 22px",
                minHeight: isMob ? 240 : 340,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              <video
                key={tier}
                src={tier === "single" ? "/v2-assets/casa-02.mp4" : tier === "combo3" ? "/v2-assets/casa-10.mp4" : "/v2-assets/casa-11.mp4"}
                poster={tier === "single" ? "/v2-assets/casa-02.jpg" : tier === "combo3" ? "/v2-assets/casa-10.jpg" : "/v2-assets/casa-11.jpg"}
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.42
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "radial-gradient(circle at 50% 42%, rgba(11,16,27,0.22) 0%, rgba(11,16,27,0.82) 100%)"
                }}
              />

              <div className="v2-morph-deck" aria-hidden="true" style={{ position: "relative", zIndex: 2, width: "100%" }}>
                {housesV2.map((h, i) => {
                  let opacity = 0;
                  let transform = "translate3d(0, 26px, 0) scale(0.72)";
                  let zIndex = 1;
                  if (tier === "single") {
                    if (i === 1) { opacity = 1; zIndex = 15; transform = `translate3d(0,0,0) scale(${isMob ? 1.02 : 1.08}) rotate(-3deg)`; }
                  } else if (tier === "combo3") {
                    const slots = [0, 1, 2];
                    const slot = slots.indexOf(i);
                    if (slot !== -1) {
                      opacity = 1;
                      zIndex = slot === 1 ? 16 : 10 + slot;
                      transform = `translate3d(${(slot - 1) * (isMob ? 52 : 76)}px, ${slot === 1 ? -10 : 8}px, 0) scale(${slot === 1 ? 1.04 : 0.9}) rotate(${(slot - 1) * 14}deg)`;
                    }
                  } else {
                    const angle = -28 + i * (56 / 11);
                    const dx = (i - 5.5) * (isMob ? 12 : 17);
                    const dy = Math.abs(i - 5.5) * (isMob ? 2.2 : 3) - 6;
                    opacity = 1;
                    zIndex = 10 + i;
                    transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${isMob ? 0.78 : 0.84}) rotate(${angle.toFixed(1)}deg)`;
                  }
                  return (
                    <img
                      key={h.id}
                      src={envUrls[i]}
                      alt={fmt(cp.buy.envelopeAlt, { code: h.code })}
                      className="v2-morph-card"
                      style={{ opacity, transform, zIndex }}
                    />
                  );
                })}
              </div>

              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "#F5D993",
                  textAlign: "center"
                }}
              >
                ✦ {cp.tiers.single.save} · {ui.a4.modalHeaderTitle.split(" · ")[0]}
              </div>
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
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#54637F" }}>{ui.home.oneTimePayment}</span>
              </div>

              <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10, marginBottom: 22, padding: 0, textAlign: "left", maxWidth: 420, marginInline: "auto" }}>
                {current.bullets.map((b, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, fontSize: 14.5, lineHeight: 1.48, color: "#384357" }}>
                    <span style={{ color: "#C9A227", fontWeight: 900 }}>✦</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {!pixData && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button type="button" disabled={loadingPix} className="v2-specular-btn" style={{ width: "100%" }} onClick={handleGeneratePix}>
                    {loadingPix ? <SolarLoadingOrb label={cp.buy.generatingPix} /> : user ? current.cta : cp.buy.loginAndPayPix}
                  </button>
                  <button
                    type="button"
                    className="v2-pill-btn"
                    style={{ width: "100%", height: 48, justifyContent: "center" }}
                    onClick={() => navigate(`/checkout-cartao?pkg=${current.pkgParam}&tab=card&returnTo=${encodeURIComponent(safeReturnTo)}`)}
                  >
                    {cp.buy.preferCreditCard}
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
