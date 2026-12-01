import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  Lock,
  Map,
  CreditCard,
  Sparkles,
  Compass,
  Crown,
  MapPin,
  ChevronRight,
  QrCode,
  Copy,
  Check,
  ArrowLeft,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  Zap,
  HelpCircle,
  Ticket,
  Gift,
  ArrowRight,
} from "lucide-react";
import { usePricing, type PricingItem } from "@/hooks/usePricing";
import {
  clearPendingGiftCode,
  getPendingGiftCode,
  redeemCouponCode,
  savePendingGiftCode,
} from "@/lib/coupons";
import { formatPartnerIdLabel, getStoredAffiliateRef, syncAffiliateRefForUser } from "@/lib/affiliates";
import { AffiliateReferralBanner } from "@/components/AffiliateReferralBanner";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState, useRef, useCallback } from "react";

const ICONS: Record<string, any> = {
  cost_city: MapPin,
  cost_house_1: Lock,
  cost_focus: Sparkles,
  cost_all_focuses: Crown,
  cost_full_map: Compass,
};

interface PixPaymentState {
  orderId: string;
  paymentId: string | number;
  qrCode: string;
  qrCodeBase64: string;
  publicKey?: string;
}

function getPackageChecklist(credits: number): {
  badge: string;
  displayTitle: string;
  subtitle: string;
  ctaLabel: string;
  bullets: string[];
} {
  if (credits <= 1) {
    return {
      badge: "1 Consulta",
      displayTitle: "1 Cidade",
      subtitle: "Ideal se você já tem 1 destino específico em mente para o aniversário.",
      ctaLabel: "Escolher 1 Cidade",
      bullets: [
        "Análise completa de 1 cidade ou 1 Casa",
        "As 8 áreas da sua vida explicadas",
        "Guia prático caso decida não viajar",
      ],
    };
  }
  if (credits <= 5) {
    return {
      badge: "Mais Escolhido • 3 Consultas",
      displayTitle: "Comparar 3 Cidades",
      subtitle: "Ideal para comparar até 3 viagens possíveis antes de decidir.",
      ctaLabel: "Comparar 3 Cidades",
      bullets: [
        "Compare até 3 cidades ou 3 Casas",
        "As 8 áreas abertas nas 3 opções",
        "Use tudo agora ou quando quiser",
      ],
    };
  }
  return {
    badge: "Acesso Integral • 12 Casas",
    displayTitle: "Mapa Completo (12 Casas)",
    subtitle: "Suas melhores cidades no Brasil e no mundo nos 12 temas do ano.",
    ctaLabel: "Liberar as 12 Casas",
    bullets: [
      "Todas as 12 Casas abertas de uma vez",
      "Ranking global e regional de destinos",
      "Histórico completo salvo na sua conta",
    ],
  };
}

const Credits = () => {
  const { user, profile, session, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { packages, costs, loading, getCost } = usePricing();
  const isRedeemRoute = location.pathname === "/resgatar" || Boolean(searchParams.get("code") || searchParams.get("redeem"));

  const initialCoupon = (
    searchParams.get("code") ||
    searchParams.get("redeem") ||
    (location.pathname === "/resgatar" ? getPendingGiftCode() || "" : "")
  ).toUpperCase();
  const [couponCode, setCouponCode] = useState(initialCoupon);
  const [redeemingCoupon, setRedeemingCoupon] = useState(false);
  const [redeemedLabel, setRedeemedLabel] = useState<string | null>(null);
  const autoRedeemAttemptedRef = useRef(false);

  useEffect(() => {
    const rawCode = searchParams.get("code") || searchParams.get("redeem");
    if (rawCode) {
      const saved = savePendingGiftCode(rawCode);
      if (saved) setCouponCode(saved);
    }
  }, [searchParams]);

  // Estado da Tela de Checkout Dedicada (Lado a Lado, sem pop-up apertado)
  const [selectedPkg, setSelectedPkg] = useState<PricingItem | null>(null);
  const [paymentTab, setPaymentTab] = useState<"pix" | "card">("pix");
  const [loadingPix, setLoadingPix] = useState(false);
  const [pixError, setPixError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<PixPaymentState | null>(null);
  const [copiedPix, setCopiedPix] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentApproved, setPaymentApproved] = useState(false);
  const cardBrickControllerRef = useRef<any>(null);
  const currentOrderIdRef = useRef<string | undefined>(undefined);
  const rawReturnTo = searchParams.get("returnTo");
  const safeReturnTo = rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//") ? rawReturnTo : null;

  useEffect(() => {
    currentOrderIdRef.current = pixData?.orderId;
  }, [pixData?.orderId]);

  useEffect(() => {
    const status = searchParams.get("status");
    const collectionStatus = searchParams.get("collection_status");
    const isApproved = status === "success" || status === "approved" || collectionStatus === "approved";
    const isPending = status === "pending" || collectionStatus === "pending" || collectionStatus === "in_process";
    const isFailure = status === "failure" || collectionStatus === "rejected";

    if (isApproved) {
      toast.success("Pagamento aprovado! Seus créditos já estão disponíveis.");
      refreshProfile();
      const t1 = setTimeout(refreshProfile, 2000);
      const t2 = setTimeout(refreshProfile, 5000);
      navigate("/credits", { replace: true });
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    } else if (isFailure) {
      toast.error("O pagamento foi recusado ou cancelado.");
      navigate("/credits", { replace: true });
    } else if (isPending) {
      toast.info("Pagamento pendente. Os créditos serão liberados assim que compensado.");
      refreshProfile();
      const t = setTimeout(refreshProfile, 4000);
      navigate("/credits", { replace: true });
      return () => clearTimeout(t);
    }
  }, [searchParams, refreshProfile, navigate]);

  const resolveAccessToken = useCallback(async (): Promise<string | null> => {
    let accessToken: string | null = session?.access_token || null;
    if (!accessToken) {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        accessToken = sessionData?.session?.access_token ?? null;
      } catch {
        // Ignore session lookup fallback errors
      }
    }
    if (!accessToken) {
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && (key.startsWith("sb-") || key.includes("auth-token"))) {
            const raw = localStorage.getItem(key);
            if (raw) {
              const parsed = JSON.parse(raw);
              const found =
                parsed?.access_token ??
                parsed?.session?.access_token ??
                parsed?.data?.session?.access_token;
              if (found) {
                accessToken = found;
                break;
              }
            }
          }
        }
      } catch {
        // Ignore localStorage parse errors
      }
    }
    return accessToken;
  }, [session?.access_token]);

  const extractFunctionError = async (error: any): Promise<string> => {
    let detail = error?.message || "Erro ao comunicar com o servidor de pagamentos.";
    try {
      const ctx = error?.context;
      if (ctx) {
        if (typeof ctx.json === "function") {
          const parsed = await ctx.json().catch(() => null);
          if (parsed?.error) detail = parsed.error;
        } else if (typeof ctx.text === "function") {
          const text = await ctx.text().catch(() => "");
          const parsed = JSON.parse(text || "{}");
          if (parsed?.error) detail = parsed.error;
        }
      }
    } catch {
      // Ignore context extraction errors
    }
    return detail;
  };

  const generatePixForPackage = async (pkg: PricingItem) => {
    setLoadingPix(true);
    setPixError(null);
    setPixData(null);
    setCopiedPix(false);

    try {
      const accessToken = await resolveAccessToken();
      if (!accessToken) {
        toast.error("Sessão expirada. Faça login novamente.");
        navigate("/auth");
        return;
      }

      await syncAffiliateRefForUser();
      const affiliateCode = getStoredAffiliateRef();

      const { data, error } = await supabase.functions.invoke("create-mercadopago-checkout", {
        body: {
          action: "create_pix",
          pricing_config_id: pkg.key,
          ...(affiliateCode ? { affiliate_code: affiliateCode } : {}),
        },
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (error) {
        throw new Error(await extractFunctionError(error));
      }
      if (data?.error) {
        throw new Error(data.error);
      }

      setPixData({
        orderId: data.orderId,
        paymentId: data.paymentId,
        qrCode: data.qrCode,
        qrCodeBase64: data.qrCodeBase64,
        publicKey: data.publicKey,
      });
    } catch (err: any) {
      console.error("[Checkout Pix] Error:", err);
      setPixError(err?.message || "Não foi possível gerar o QR Code Pix.");
    } finally {
      setLoadingPix(false);
    }
  };

  const handleSelectPackage = (pkg: PricingItem, preferredTab: "pix" | "card" = "pix") => {
    if (!user) {
      toast.error("Você precisa estar logado para adquirir créditos.");
      const isCardRoute = location.pathname === "/checkout-cartao";
      const baseDest = isCardRoute ? "/checkout-cartao" : "/creditos";
      const authTarget = safeReturnTo
        ? `/entrar?returnTo=${encodeURIComponent(`${baseDest}?pkg=${pkg.key}&tab=${preferredTab}&returnTo=${encodeURIComponent(safeReturnTo)}`)}`
        : `/entrar?returnTo=${encodeURIComponent(`${baseDest}?pkg=${pkg.key}&tab=${preferredTab}`)}`;
      navigate(authTarget);
      return;
    }
    if (cardBrickControllerRef.current) {
      try {
        cardBrickControllerRef.current.unmount();
      } catch {
        // Ignore unmount error
      }
      cardBrickControllerRef.current = null;
    }
    setSelectedPkg(pkg);
    setPaymentTab(preferredTab);
    setPaymentApproved(false);
    window.scrollTo({ top: 0, behavior: "auto" });
    if (preferredTab === "pix") {
      generatePixForPackage(pkg);
    }
  };

  const handleBackToPackages = () => {
    if (cardBrickControllerRef.current) {
      try {
        cardBrickControllerRef.current.unmount();
      } catch {
        // Ignore unmount error
      }
      cardBrickControllerRef.current = null;
    }
    setSelectedPkg(null);
    setPixData(null);
    setPixError(null);
    setPaymentApproved(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  // Auto-seleciona o pacote solicitado via ?pkg= (full, 3/focuses, 1/single ou key exata)
  useEffect(() => {
    if (authLoading || loading || selectedPkg || !user || packages.length === 0) return;
    const requestedPkg = searchParams.get("pkg");
    if (!requestedPkg) return;

    let targetPkg: PricingItem | undefined;
    if (requestedPkg === "full") {
      targetPkg = packages.find(p => p.credits >= 6) || packages[packages.length - 1];
    } else if (requestedPkg === "3" || requestedPkg === "focuses") {
      targetPkg = packages.find(p => p.credits >= 3 && p.credits <= 5);
    } else if (requestedPkg === "1" || requestedPkg === "single") {
      targetPkg = packages.find(p => p.credits === 1) || packages[0];
    } else {
      targetPkg = packages.find(p => p.key === requestedPkg);
    }

    if (targetPkg) {
      const requestedTab = searchParams.get("tab") === "card" ? "card" : "pix";
      handleSelectPackage(targetPkg, requestedTab);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, loading, packages.length, user, searchParams]);

  // Polling automático a cada 3.5s enquanto o Pix estiver na tela
  useEffect(() => {
    if (!selectedPkg || paymentTab !== "pix" || !pixData?.paymentId || paymentApproved) return;

    const interval = setInterval(async () => {
      try {
        const accessToken = await resolveAccessToken();
        if (!accessToken) return;

        const { data } = await supabase.functions.invoke("create-mercadopago-checkout", {
          body: {
            action: "check_payment",
            order_id: pixData.orderId,
            payment_id: pixData.paymentId,
          },
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (data?.status === "approved") {
          setPaymentApproved(true);
          await refreshProfile();
          toast.success("Pix confirmado! Seus créditos foram liberados.");
        }
      } catch {
        // Ignore transient polling error
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [selectedPkg, paymentTab, pixData, paymentApproved, refreshProfile, resolveAccessToken]);

  const handleManualCheckPix = async () => {
    if (!pixData?.paymentId) return;
    setCheckingPayment(true);
    try {
      const accessToken = await resolveAccessToken();
      if (!accessToken) return;

      const { data } = await supabase.functions.invoke("create-mercadopago-checkout", {
        body: {
          action: "check_payment",
          order_id: pixData.orderId,
          payment_id: pixData.paymentId,
        },
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      if (data?.status === "approved") {
        setPaymentApproved(true);
        await refreshProfile();
        toast.success("Pagamento confirmado! Créditos adicionados.");
      } else {
        toast.info("Ainda aguardando confirmação do banco. Assim que compensar, liberaremos imediatamente.");
      }
    } catch {
      toast.error("Erro ao verificar status. Tente novamente em instantes.");
    } finally {
      setCheckingPayment(false);
    }
  };

  // Monta o Card Payment Brick oficial do Mercado Pago quando a aba "card" é selecionada
  useEffect(() => {
    if (!selectedPkg || paymentTab !== "card" || paymentApproved) {
      if (cardBrickControllerRef.current) {
        try {
          cardBrickControllerRef.current.unmount();
        } catch {
          // Ignore unmount error
        }
        cardBrickControllerRef.current = null;
      }
      return;
    }

    let cancelled = false;

    const mountCardBrick = async () => {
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

      const publicKey = pixData?.publicKey || "APP_USR-696a532b-8901-4941-9361-8ce2722c133b";
      const mp = new MP(publicKey, { locale: "pt-BR" });
      const bricksBuilder = mp.bricks();

      const container = document.getElementById("mp-card-brick-container");
      if (container) container.innerHTML = "";

      try {
        cardBrickControllerRef.current = await bricksBuilder.create(
          "cardPayment",
          "mp-card-brick-container",
          {
            initialization: {
              amount: Number(selectedPkg.price_brl || 0),
              payer: {
                email: session?.user?.email || "",
              },
            },
            customization: {
              visual: {
                style: {
                  theme: "dark",
                },
                hidePaymentButton: false,
              },
              paymentMethods: {
                maxInstallments: 12,
              },
            },
            callbacks: {
              onReady: () => {},
              onSubmit: async (cardFormData: any) => {
                try {
                  const accessToken = await resolveAccessToken();
                  if (!accessToken) throw new Error("Sessão expirada.");

                  await syncAffiliateRefForUser();
                  const affiliateCode = getStoredAffiliateRef();

                  const { data, error } = await supabase.functions.invoke(
                    "create-mercadopago-checkout",
                    {
                      body: {
                        action: "process_card",
                        pricing_config_id: selectedPkg.key,
                        order_id: currentOrderIdRef.current,
                        card_data: cardFormData,
                        ...(affiliateCode ? { affiliate_code: affiliateCode } : {}),
                      },
                      headers: { Authorization: `Bearer ${accessToken}` },
                    }
                  );

                  if (error) {
                    throw new Error(await extractFunctionError(error));
                  }
                  if (data?.error) {
                    throw new Error(data.error);
                  }

                  if (data?.status === "approved") {
                    setPaymentApproved(true);
                    await refreshProfile();
                    toast.success("Pagamento com cartão aprovado! Créditos liberados.");
                  } else if (data?.status === "in_process" || data?.status === "pending") {
                    toast.info(
                      "Pagamento em análise pela operadora. Seus créditos serão liberados assim que aprovado."
                    );
                    handleBackToPackages();
                  } else {
                    toast.error(
                      "Cartão recusado pelo banco emissor. Verifique os dados ou pague via Pix."
                    );
                  }
                } catch (err: any) {
                  toast.error(err?.message || "Erro ao processar cartão.");
                  throw err;
                }
              },
              onError: (error: any) => {
                console.error("[Card Brick] Error:", error);
              },
            },
          }
        );
      } catch (err) {
        console.error("[Card Brick] Mount error:", err);
      }
    };

    mountCardBrick();

    return () => {
      cancelled = true;
      if (cardBrickControllerRef.current) {
        try {
          cardBrickControllerRef.current.unmount();
        } catch {
          // Ignore unmount error
        }
        cardBrickControllerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPkg, paymentTab, paymentApproved]);

  const fmt = (n: number | null) => (n == null ? ["0", "00"] : n.toFixed(2).split("."));

  const executeRedeemCode = useCallback(
    async (rawCode: string) => {
      const clean = rawCode.trim().toUpperCase();
      if (!clean) {
        toast.error("Digite o código do seu cupom de presente.");
        return;
      }
      savePendingGiftCode(clean);
      if (!user) {
        toast.info("Preencha seus dados de nascimento para ativar sua consulta de presente.");
        navigate(`/auth?setup=true&gift=${encodeURIComponent(clean)}`);
        return;
      }

      setRedeemingCoupon(true);
      try {
        const res = await redeemCouponCode({ code: clean, userId: user.id });
        clearPendingGiftCode();
        await refreshProfile();
        setRedeemedLabel(res.label);
        setCouponCode("");
        toast.success(`Presente ativado: ${res.label}!`);
      } catch (err: any) {
        toast.error(err?.message || "Não foi possível resgatar este código.");
      } finally {
        setRedeemingCoupon(false);
      }
    },
    [user, navigate, refreshProfile]
  );

  const handleRedeemCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeRedeemCode(couponCode);
  };

  useEffect(() => {
    if (
      !authLoading &&
      user &&
      searchParams.get("auto") === "1" &&
      couponCode &&
      !redeemedLabel &&
      !autoRedeemAttemptedRef.current
    ) {
      autoRedeemAttemptedRef.current = true;
      executeRedeemCode(couponCode);
    }
  }, [authLoading, user, searchParams, couponCode, redeemedLabel, executeRedeemCode]);

  const costConsultation = 1;
  const costSingleHouse = getCost("cost_house_1", 1);
  const costSingleFocus = getCost("cost_focus", 1);
  const costAllFocuses = getCost("cost_all_focuses", 3);
  const costFullMap = getCost("cost_full_map", 7);

  // ============================================================================
  // TELA 2: CHECKOUT DEDICADO EM TELA CHEIA (PACOTE À ESQUERDA | PAGAMENTO À DIREITA)
  // ============================================================================
  if (selectedPkg) {
    const checklist = getPackageChecklist(selectedPkg.credits);
    const [int, dec] = fmt(selectedPkg.price_brl);
    const currentCredits = profile?.credits ?? 0;

    return (
      <div className="min-h-[100dvh] px-4 sm:px-6 pt-20 pb-28 md:pt-24 md:pb-24 max-w-6xl mx-auto relative z-10">
        {/* Barra Superior de Retorno */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-5 border-b border-white/10">
          <button
            type="button"
            onClick={handleBackToPackages}
            className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-white/85 hover:text-white text-xs font-ps-ui uppercase tracking-[0.18em] font-semibold transition-all active:scale-95"
          >
            <ArrowLeft className="w-4 h-4 text-[#F5DE98]" />
            <span>Voltar aos Pacotes</span>
          </button>

          <div className="flex items-center gap-2 text-white/60 text-xs font-ps-ui">
            <ShieldCheck className="w-4 h-4 text-[#C9A227]" />
            <span>Pagamento Seguro • Liberação Imediata</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* COLUNA DA ESQUERDA (5 cols): RESUMO LIMPO DO PACOTE ESCOLHIDO */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="p-7 sm:p-8 rounded-3xl border border-[#C9A227]/45 bg-gradient-to-b from-[#101F3A]/95 via-[#091326]/95 to-[#060C18]/98 shadow-[0_20px_60px_rgba(0,0,0,0.65)] relative overflow-hidden">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/40 text-[#F5DE98] text-[10px] font-bold uppercase tracking-[0.2em] mb-4">
                {checklist.badge}
              </span>

              <h2 className="font-ps-display text-3xl sm:text-4xl font-bold text-white tracking-tight mb-2">
                {checklist.displayTitle}
              </h2>
              <p className="text-white/65 text-xs sm:text-sm font-light mb-6">
                {checklist.subtitle}
              </p>

              <div className="flex items-baseline text-[#F5DE98] mb-6 pb-6 border-b border-white/10">
                <span className="text-sm font-bold mr-1">R$</span>
                <span className="font-ps-display text-5xl font-bold leading-none">{int}</span>
                <span className="text-lg font-semibold">,{dec}</span>
              </div>

              <div className="space-y-3 mb-7">
                {checklist.bullets.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2.5 text-left">
                    <CheckCircle2 className="w-4 h-4 text-[#C9A227] shrink-0" />
                    <span className="text-white/85 text-sm font-light">{b}</span>
                  </div>
                ))}
              </div>

              {packages.length > 1 && (
                <div className="pt-5 border-t border-white/10">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-white/45 font-semibold block mb-3">
                    Trocar opção:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {packages.map((p) => {
                      const isCurrent = p.key === selectedPkg.key;
                      const formattedPrice = Number(p.price_brl || 0).toFixed(2).replace(".", ",");
                      const shortTitle = p.credits <= 1 ? "1 Casa / Cidade" : p.credits <= 5 ? "3 Casas / Cidades" : "Mapa Completo";
                      return (
                        <button
                          key={p.key}
                          type="button"
                          onClick={() => {
                            if (!isCurrent) handleSelectPackage(p);
                          }}
                          className={`py-2.5 px-2 rounded-xl border text-center transition-all ${
                            isCurrent
                              ? "border-[#C9A227] bg-[#C9A227]/20 text-white font-bold"
                              : "border-white/10 bg-white/[0.03] text-white/60 hover:text-white hover:border-white/25"
                          }`}
                        >
                          <span className="block text-[10px] font-bold truncate">
                            {shortTitle}
                          </span>
                          <span className="block text-[10px] text-[#F5DE98]/90 font-semibold mt-0.5">
                            R$ {formattedPrice}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* COLUNA DA DIREITA (7 cols): COMO VOCÊ QUER PAGAR (PIX OU CARTÃO) */}
          <div className="lg:col-span-7">
            <div className="p-7 sm:p-9 rounded-3xl border border-white/15 bg-[#070E1B]/95 backdrop-blur-xl shadow-[0_25px_80px_rgba(0,0,0,0.75)]">
              {paymentApproved ? (
                <div className="py-12 text-center flex flex-col items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.35)]">
                    <Check className="w-10 h-10" />
                  </div>
                  <h3 className="font-ps-display text-3xl sm:text-4xl font-bold text-white">
                    Pagamento Confirmado!
                  </h3>
                  <p className="text-white/75 text-base max-w-md leading-relaxed">
                    {selectedPkg.credits >= 6 ? (
                      <>Seu <strong className="text-[#F5DE98]">Mapa Completo (12 Casas)</strong> ({selectedPkg.credits} créditos) já está ativo na sua conta.</>
                    ) : selectedPkg.credits >= 3 ? (
                      <>Seu <strong className="text-[#F5DE98]">Pacote 3 Casas / Cidades</strong> ({selectedPkg.credits} créditos) já está ativo na sua conta.</>
                    ) : (
                      <>Seu <strong className="text-[#F5DE98]">{selectedPkg.credits} crédito</strong> já foi adicionado ao seu saldo.</>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                    {safeReturnTo ? (
                      <button
                        type="button"
                        onClick={() => navigate(safeReturnTo)}
                        className="px-8 py-4 rounded-2xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-[0_10px_30px_rgba(201,162,39,0.3)]"
                      >
                        Voltar para Minha Consulta
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate("/")}
                        className="px-8 py-4 rounded-2xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] font-bold text-xs uppercase tracking-[0.2em] transition-all shadow-[0_10px_30px_rgba(201,162,39,0.3)]"
                      >
                        Iniciar Consulta Agora
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate("/history")}
                      className="px-6 py-4 rounded-2xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.1] text-white font-bold text-xs uppercase tracking-[0.18em] transition-all"
                    >
                      Minhas Consultas
                    </button>
                  </div>
                  <AffiliateReferralBanner variant="post-purchase" />
                </div>
              ) : (
                <>
                  <h3 className="font-ps-display text-2xl sm:text-3xl font-bold text-white mb-6">
                    Forma de Pagamento
                  </h3>

                  {/* Seletor de Método: PIX vs CARTÃO */}
                  <div className="grid grid-cols-2 gap-3 p-1.5 rounded-2xl bg-black/50 border border-white/10 mb-8">
                    <button
                      type="button"
                      onClick={() => setPaymentTab("pix")}
                      className={`py-4 px-4 rounded-xl text-xs font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2.5 transition-all ${
                        paymentTab === "pix"
                          ? "bg-[#C9A227] text-[#02050A] shadow-[0_6px_24px_rgba(201,162,39,0.35)]"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      <QrCode className="w-4 h-4 shrink-0" />
                      <span>Pix Imediato</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentTab("card")}
                      className={`py-4 px-4 rounded-xl text-xs font-bold uppercase tracking-[0.15em] flex items-center justify-center gap-2.5 transition-all ${
                        paymentTab === "card"
                          ? "bg-[#C9A227] text-[#02050A] shadow-[0_6px_24px_rgba(201,162,39,0.35)]"
                          : "text-white/65 hover:text-white"
                      }`}
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <span>Cartão de Crédito</span>
                    </button>
                  </div>

                  {/* ABA 1: PIX */}
                  {paymentTab === "pix" && (
                    <div className="flex flex-col items-center text-center">
                      {loadingPix ? (
                        <div className="py-16 flex flex-col items-center gap-3">
                          <div className="w-9 h-9 border-2 border-[#C9A227]/30 border-t-[#C9A227] rounded-full animate-spin" />
                          <p className="text-white/75 text-xs uppercase tracking-[0.2em] font-semibold">
                            Gerando QR Code Pix...
                          </p>
                        </div>
                      ) : pixError ? (
                        <div className="py-8 px-6 rounded-2xl bg-red-500/10 border border-red-500/30 w-full text-center">
                          <p className="text-red-300 text-sm mb-4">{pixError}</p>
                          <button
                            type="button"
                            onClick={() => generatePixForPackage(selectedPkg)}
                            className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-wider transition-colors"
                          >
                            Gerar Novamente
                          </button>
                        </div>
                      ) : pixData ? (
                        <>
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center w-full mb-6">
                            {pixData.qrCodeBase64 && (
                              <div className="md:col-span-5 flex justify-center">
                                <div className="p-4 bg-white rounded-2xl shadow-[0_0_40px_rgba(201,162,39,0.18)]">
                                  <img
                                    src={`data:image/png;base64,${pixData.qrCodeBase64}`}
                                    alt="QR Code Pix"
                                    className="w-48 h-48 object-contain"
                                  />
                                </div>
                              </div>
                            )}

                            <div className="md:col-span-7 text-left flex flex-col gap-4">
                              <p className="text-white/75 text-sm leading-relaxed font-light">
                                Escaneie o QR Code no app do seu banco ou copie o código abaixo. Seus créditos são liberados automaticamente em segundos.
                              </p>

                              {pixData.qrCode && (
                                <div className="w-full">
                                  <div className="flex items-center gap-2 p-3 rounded-xl bg-black/60 border border-white/10 mb-3">
                                    <input
                                      type="text"
                                      readOnly
                                      value={pixData.qrCode}
                                      className="w-full bg-transparent text-white/60 text-base sm:text-xs font-mono truncate focus:outline-none"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(pixData.qrCode);
                                      setCopiedPix(true);
                                      toast.success("Código Pix copiado!");
                                      setTimeout(() => setCopiedPix(false), 3000);
                                    }}
                                    className="w-full py-4 px-6 rounded-2xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] font-bold text-xs uppercase tracking-[0.18em] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(201,162,39,0.28)] transition-all active:scale-95"
                                  >
                                    {copiedPix ? (
                                      <>
                                        <Check className="w-4 h-4 shrink-0" />
                                        <span>Código Pix Copiado!</span>
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-4 h-4 shrink-0" />
                                        <span>Copiar Código Pix</span>
                                      </>
                                    )}
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="w-full p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 text-left">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                              <span className="text-emerald-200/90 text-xs leading-snug">
                                Aguardando confirmação do pagamento...
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={handleManualCheckPix}
                              disabled={checkingPayment}
                              className="shrink-0 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${checkingPayment ? "animate-spin" : ""}`} />
                              <span>Já paguei</span>
                            </button>
                          </div>
                        </>
                      ) : null}
                    </div>
                  )}

                  {/* ABA 2: CARTÃO DE CRÉDITO */}
                  {paymentTab === "card" && (
                    <div className="w-full">
                      <div id="mp-card-brick-container" className="min-h-[360px]" />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // TELA 1: VITRINE LIMPA E MINIMALISTA DE PACOTES
  // ============================================================================
  return (
    <div className="min-h-[100dvh] px-4 sm:px-6 pt-20 pb-28 md:pt-24 md:pb-24 max-w-6xl mx-auto relative z-10">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#C9A227]/40 bg-[#C9A227]/12 text-[#F5DE98] text-[10px] uppercase tracking-[0.24em] font-semibold mb-4">
          {isRedeemRoute ? (
            <>
              <Gift className="w-3.5 h-3.5 text-[#E5C158]" />
              Convite VIP • Presente Reservado
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-[#E5C158]" />
              Passaporte de Coordenadas
            </>
          )}
        </span>
        <h1 className="font-ps-display font-normal text-3xl sm:text-5xl md:text-6xl text-white mb-4 tracking-tight leading-tight max-w-3xl mx-auto">
          {isRedeemRoute
            ? "Você ganhou uma consulta de presente no Protocolo Solar."
            : "Escolha Seu Passe Solar"}
        </h1>
        <p className="text-white/70 text-sm sm:text-base font-light font-ps-ui max-w-2xl mx-auto leading-relaxed">
          {isRedeemRoute ? (
            couponCode ? (
              <>
                Seu código{" "}
                <span className="px-2 py-0.5 rounded-md bg-[#C9A227]/18 border border-[#C9A227]/40 text-[#F5DE98] font-mono font-semibold">
                  {couponCode}
                </span>{" "}
                já está garantido. Antes de colocar sua data de nascimento, veja em 60 segundos
                como a cidade do seu aniversário muda o seu próximo ano.
              </>
            ) : (
              "Você recebeu um acesso cortesia para descobrir em qual cidade do mundo passar seu próximo aniversário. Veja em 60 segundos como funciona ou ative seu código abaixo."
            )
          ) : (
            "Cada crédito libera 1 Casa ou 1 Cidade completa (já com todas as 8 áreas da vida abertas). Escolha 1 consulta avulsa, o pacote de 3 consultas ou o Mapa Completo das 12 Casas."
          )}
        </p>

        {profile && (
          <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-4 py-3 px-6 rounded-2xl bg-[#08111F]/90 border border-[#C9A227]/30 backdrop-blur-xl shadow-[0_14px_35px_rgba(0,0,0,0.45)]">
            <span className="text-white/55 text-[11px] uppercase tracking-[0.2em] font-semibold">
              Seu Saldo Atual
            </span>
            <span className="h-5 w-px bg-white/10" />
            <span className="text-[#F5DE98] font-ps-display text-2xl sm:text-3xl font-bold leading-none">
              {profile.credits}{" "}
              <span className="text-xs uppercase tracking-widest text-[#F5DE98]/65 font-ps-ui font-medium">
                crédito{profile.credits === 1 ? "" : "s"}
              </span>
            </span>
            {profile.credits >= 7 && (
              <span className="px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/45 text-[#F5DE98] text-[10px] font-bold uppercase tracking-wider">
                Saldo para Mapa Completo (12 Casas)
              </span>
            )}
            {profile.credits >= 3 && profile.credits < 7 && (
              <span className="px-3 py-1 rounded-full bg-[#C9A227]/20 border border-[#C9A227]/45 text-[#F5DE98] text-[10px] font-bold uppercase tracking-wider">
                Saldo para {profile.credits} Casas ou Cidades Completas
              </span>
            )}
          </div>
        )}
      </motion.div>

      {/* Bloco de Resgate de Cupom / Mídia Kit */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto mb-10"
      >
        <div className="p-6 sm:p-8 rounded-3xl border border-[#C9A227]/40 bg-gradient-to-b from-[#0C182B]/95 to-[#07101E]/95 backdrop-blur-xl shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
          {redeemedLabel ? (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-emerald-300 font-bold">
                    Presente Ativado com Sucesso
                  </p>
                  <p className="text-white font-ps-display text-lg font-normal">
                    {redeemedLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate(safeReturnTo || "/?mode=futuro")}
                className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] font-bold text-xs uppercase tracking-[0.18em] transition-all"
              >
                {safeReturnTo ? "Voltar para Minha Consulta" : "Descobrir Minha Cidade Agora →"}
              </button>
            </div>
          ) : isRedeemRoute ? (
            <div className="space-y-6">
              {/* Passo 1 recomendado: ver o Onboarding de 60s com o cupom já garantido */}
              <div className="flex flex-col items-center text-center space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    const clean = couponCode.trim().toUpperCase();
                    if (clean) savePendingGiftCode(clean);
                    navigate(
                      clean
                        ? `/app/onboarding?gift=${encodeURIComponent(clean)}`
                        : "/app/onboarding"
                    );
                  }}
                  className="w-full sm:w-auto min-h-[54px] px-8 py-4 rounded-2xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs sm:text-sm font-bold uppercase tracking-[0.15em] inline-flex items-center justify-center gap-2.5 shadow-[0_12px_36px_rgba(201,162,39,0.32)] transition-all hover:scale-[1.01] active:scale-95"
                >
                  <span>Entender Como Funciona e Usar Meu Presente</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <p className="font-ps-ui text-xs text-white/55">
                  Leva menos de 1 minuto • Seu código permanece salvo automaticamente
                </p>
              </div>

              {/* Divisor sutil para quem já conhece o Protocolo Solar e quer ativar direto */}
              <div className="pt-5 border-t border-white/10">
                <form
                  onSubmit={handleRedeemCoupon}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
                >
                  <div className="text-left">
                    <p className="font-ps-ui text-xs font-semibold text-[#E8D59B]">
                      Já conhece o Protocolo Solar?
                    </p>
                    <p className="font-ps-ui text-xs text-white/55">
                      Confirme seu código abaixo para ir direto à sua consulta gratuita:
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="EX: SOLAR-VIP"
                      className="w-full sm:w-48 px-3.5 py-3 rounded-xl bg-black/50 border border-[#C9A227]/35 text-[#F5DE98] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider placeholder:text-white/25 focus:outline-none focus:border-[#C9A227]"
                    />
                    <button
                      type="submit"
                      disabled={redeemingCoupon}
                      className="shrink-0 px-5 py-3 rounded-xl bg-white/[0.08] hover:bg-[#C9A227] text-[#F5DE98] hover:text-[#02050A] border border-[#C9A227]/40 font-bold text-xs uppercase tracking-[0.14em] transition-all active:scale-95 disabled:opacity-50"
                    >
                      {redeemingCoupon ? "Ativando..." : "Ir Direto →"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleRedeemCoupon}
              className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5"
            >
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/35 flex items-center justify-center text-[#F5DE98] shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-white font-ps-display text-sm sm:text-base font-bold">
                    Possui um Código de Presente ou Mídia Kit?
                  </p>
                  <p className="text-white/55 text-xs font-light">
                    Insira seu cupom para liberar 1 Casa, o Pacote 3 Casas ou o Mapa Completo (12 Casas).
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="EX: SOLAR-VIP"
                  className="w-full sm:w-44 px-3.5 py-3 rounded-xl bg-black/50 border border-white/15 text-[#F5DE98] font-mono text-xs sm:text-sm font-bold uppercase tracking-wider placeholder:text-white/25 focus:outline-none focus:border-[#C9A227]"
                />
                <button
                  type="submit"
                  disabled={redeemingCoupon}
                  className="shrink-0 px-5 py-3 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] font-bold text-xs uppercase tracking-[0.16em] transition-all active:scale-95 disabled:opacity-50"
                >
                  {redeemingCoupon ? "Validando..." : "Resgatar"}
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>

      {/* Banner discreto de indicação verificada (quando o usuário veio de um parceiro) */}
      {!isRedeemRoute && (() => {
        const storedRef = getStoredAffiliateRef();
        if (!storedRef) return null;
        return (
          <div className="max-w-3xl mx-auto mb-6 px-4 py-3 rounded-2xl border border-[#C9A227]/30 bg-[#081222]/85 flex flex-wrap items-center justify-center gap-2 text-center">
            <ShieldCheck className="w-4 h-4 text-[#F5DE98] shrink-0" />
            <span className="font-ps-ui text-xs text-white/80">
              Indicação verificada •{" "}
              <strong className="text-[#F5DE98] font-semibold">
                {formatPartnerIdLabel(storedRef)}
              </strong>{" "}
              — exatamente os mesmos preços oficiais (R$ 19,90 / R$ 49,90 / R$ 99,90).
            </span>
          </div>
        );
      })()}

      {/* Packages Grid (Oculto na rota de Presente /resgatar para não parecer página de cobrança) */}
      {!isRedeemRoute && (loading ? (
        <div className="text-center py-20">
          <div className="w-7 h-7 border-2 border-[#C9A227]/30 border-t-[#C9A227] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#F5DE98]/70 font-ps-ui text-[11px] uppercase tracking-[0.2em] font-semibold">
            Carregando pacotes...
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7 max-w-5xl mx-auto items-stretch pt-2">
          {packages.map((pkg, i) => {
            const highlight = i === 1;
            const isFullMap = pkg.credits >= 6;
            const [int, dec] = fmt(pkg.price_brl);
            const checklist = getPackageChecklist(pkg.credits);

            return (
              <motion.div
                key={pkg.key}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`p-8 text-left relative transition-all duration-400 flex flex-col justify-between rounded-3xl ${
                  highlight
                    ? "border-2 border-[#C9A227]/70 bg-gradient-to-b from-[#101F3A]/95 via-[#091326]/95 to-[#060C18]/98 backdrop-blur-xl shadow-[0_22px_60px_rgba(201,162,39,0.18)] md:-translate-y-2 z-10"
                    : isFullMap
                    ? "border border-[#C9A227]/40 bg-gradient-to-b from-[#0C182D]/95 to-[#070E1B]/95 backdrop-blur-xl hover:border-[#C9A227]/70 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
                    : "border border-white/10 bg-[#08111F]/85 backdrop-blur-xl hover:border-[#C9A227]/35 hover:bg-[#0B172A]/90 shadow-[0_16px_40px_rgba(0,0,0,0.45)]"
                }`}
              >
                {highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-[#E5C158] to-[#C9A227] text-[#02050A] text-[10px] font-bold uppercase tracking-[0.22em] rounded-full shadow-[0_6px_20px_rgba(201,162,39,0.35)] flex items-center gap-1.5 whitespace-nowrap">
                    <Sparkles className="w-3 h-3 text-[#02050A] shrink-0" />
                    Mais Escolhido
                  </div>
                )}

                {isFullMap && !highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-[#101F3A] border border-[#C9A227]/60 text-[#F5DE98] text-[10px] font-bold uppercase tracking-[0.2em] rounded-full shadow-lg flex items-center gap-1.5 whitespace-nowrap">
                    <Compass className="w-3 h-3 text-[#C9A227] shrink-0" />
                    Todas as 12 Casas
                  </div>
                )}

                <div>
                  <span
                    className={`inline-block px-3.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-[0.18em] font-ps-ui mb-4 ${
                      highlight || isFullMap
                        ? "bg-[#C9A227]/20 text-[#F5DE98] border border-[#C9A227]/40"
                        : "bg-white/[0.05] text-white/70 border border-white/10"
                    }`}
                  >
                    {checklist.badge}
                  </span>

                  <h3 className="font-ps-display text-2xl sm:text-3xl font-bold tracking-tight text-white mb-1.5">
                    {checklist.displayTitle}
                  </h3>
                  <p className="text-white/55 text-xs font-light mb-5 leading-relaxed">
                    {checklist.subtitle}
                  </p>

                  {/* Preço limpo sem caixa interna */}
                  <div className="flex items-start text-white mb-6 pb-6 border-b border-white/10">
                    <span className="text-[#F5DE98]/70 text-xs font-bold mt-2 mr-1">R$</span>
                    <span
                      className={`font-ps-display text-5xl sm:text-6xl font-bold leading-none tracking-tight ${
                        highlight || isFullMap ? "text-[#F5DE98]" : "text-white"
                      }`}
                    >
                      {int}
                    </span>
                    <span className="text-white/60 text-sm mt-1.5">,{dec}</span>
                  </div>

                  {/* 3 itens curtos e diretos */}
                  <div className="space-y-3 mb-8">
                    {checklist.bullets.map((bullet, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            highlight || isFullMap ? "text-[#F5DE98]" : "text-[#C9A227]/80"
                          }`}
                        />
                        <span className="text-white/80 text-xs sm:text-sm font-light">
                          {bullet}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className={`w-full py-4 text-xs font-ps-ui uppercase tracking-[0.16em] font-bold flex items-center justify-center gap-2 transition-all duration-300 rounded-2xl ${
                    highlight
                      ? "bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] shadow-[0_10px_30px_rgba(201,162,39,0.3)] hover:scale-[1.02] active:scale-95"
                      : "bg-white/[0.06] border border-[#C9A227]/35 text-[#F5DE98] hover:bg-[#C9A227] hover:text-[#02050A] hover:border-[#C9A227] active:scale-95"
                  }`}
                >
                  <span>{checklist.ctaLabel}</span>
                  <ChevronRight className="w-4 h-4 opacity-80 shrink-0" />
                </button>
              </motion.div>
            );
          })}
        </div>
      ))}

      {/* Selo de Autoridade Técnica & Transparência (Swiss Ephemeris + Mercado Pago) */}
      {!isRedeemRoute && !loading && (
        <div className="max-w-5xl mx-auto mt-10 p-5 sm:p-6 rounded-2xl border border-white/10 bg-[#060E1B]/85 backdrop-blur-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 text-left">
            <div className="w-10 h-10 rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/35 flex items-center justify-center text-[#F5DE98] shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="font-ps-ui text-[11px] uppercase tracking-[0.2em] text-[#F5DE98] font-semibold">
                Cálculo Astronômico Swiss Ephemeris • Zero Signo Genérico
              </p>
              <p className="font-ps-ui text-xs sm:text-sm text-white/65 leading-relaxed">
                Cada pacote entrega o mesmo motor de efemérides de alta precisão e todas as 8 áreas da vida por Casa liberada. Sem assinatura recorrente — pagamento único via Pix ou Cartão no Mercado Pago.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Credits;
