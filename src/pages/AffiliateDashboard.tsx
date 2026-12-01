import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Copy,
  Check,
  Share2,
  MousePointerClick,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Wallet,
  RefreshCw,
  Sparkles,
  Users,
  ShieldCheck,
  ExternalLink,
  ArrowRight,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import PageLoader from "@/components/PageLoader";
import AffiliatePromoKit from "@/components/AffiliatePromoKit";
import PartnersV2 from "@/v2/pages/PartnersV2";
import { V2TopNav, V2IosTabBar, V2Footer } from "@/v2/components/V2Chrome";
import "@/v2/v2.css";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { clearAffiliateCache } from "@/hooks/useIsAffiliate";
import { useV2Ui } from "@/v2/i18n/useV2Ui";
import { getDateLocaleTag } from "@/lib/astroI18n";
import type { SupportedLocale } from "@/lib/i18n";

const AFF_EXTRA: Record<
  SupportedLocale,
  {
    paused: string;
    perSale: string;
    copiedLinkBtn: string;
    copyLinkBtn: string;
    recordSingular: string;
    recordPlural: string;
    noSalesYet: string;
  }
> = {
  pt: {
    paused: "Pausado",
    perSale: "{rate}% por venda",
    copiedLinkBtn: "Link Copiado!",
    copyLinkBtn: "Copiar Link",
    recordSingular: "{count} registro",
    recordPlural: "{count} registros",
    noSalesYet: "Nenhuma venda confirmada ainda",
  },
  es: {
    paused: "Pausado",
    perSale: "{rate}% por venta",
    copiedLinkBtn: "¡Enlace copiado!",
    copyLinkBtn: "Copiar enlace",
    recordSingular: "{count} registro",
    recordPlural: "{count} registros",
    noSalesYet: "Ninguna venta confirmada aún",
  },
  en: {
    paused: "Paused",
    perSale: "{rate}% per sale",
    copiedLinkBtn: "Link Copied!",
    copyLinkBtn: "Copy Link",
    recordSingular: "{count} record",
    recordPlural: "{count} records",
    noSalesYet: "No confirmed sales yet",
  },
  fr: {
    paused: "En pause",
    perSale: "{rate}% par vente",
    copiedLinkBtn: "Lien copié !",
    copyLinkBtn: "Copier le lien",
    recordSingular: "{count} entrée",
    recordPlural: "{count} entrées",
    noSalesYet: "Aucune vente confirmée pour l'instant",
  },
  it: {
    paused: "In pausa",
    perSale: "{rate}% per vendita",
    copiedLinkBtn: "Link copiato!",
    copyLinkBtn: "Copia link",
    recordSingular: "{count} voce",
    recordPlural: "{count} voci",
    noSalesYet: "Nessuna vendita confermata ancora",
  },
};
import {
  buildAffiliateLink,
  buildAffiliateWhatsAppShareUrl,
  calculateCommissionBrl,
  formatAffiliateShortPath,
  formatBrl,
  formatPartnerIdLabel,
  generatePartnerNumber,
  getMyAffiliateDashboard,
  joinAffiliateProgram,
  normalizeAffiliateCode,
  updateMyAffiliatePix,
  type AffiliateDashboardResponse,
} from "@/lib/affiliates";

const AffiliateDashboard = () => {
  const { user, profile, loading: authLoading } = useAuth();
  const { isAdmin } = useIsAdmin();
  const navigate = useNavigate();
  const { locale, ui, fmt } = useV2Ui();
  const af = ui.affiliate;
  const ax = AFF_EXTRA[locale] || AFF_EXTRA.pt;
  const dateTag = getDateLocaleTag(locale);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dbReady, setDbReady] = useState(true);
  const [dashboard, setDashboard] = useState<AffiliateDashboardResponse | null>(null);
  const [pixKey, setPixKey] = useState("");
  const [savingPix, setSavingPix] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Auto-cadastro em 1 passo (Número de Cadastro oficial automático)
  const [joinName, setJoinName] = useState("");
  const [autoPartnerNumber, setAutoPartnerNumber] = useState<string>(() => generatePartnerNumber());
  const [useCustomSlug, setUseCustomSlug] = useState(false);
  const [customSlug, setCustomSlug] = useState("");
  const [joinPix, setJoinPix] = useState("");
  const [joinChannel, setJoinChannel] = useState("");
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    if (!user) return;
    const rawProfileName = profile?.full_name || profile?.display_name || "";
    const emailLocal = (user.email || "").split("@")[0]?.toLowerCase() || "";
    const cleanProfileName =
      rawProfileName &&
      !rawProfileName.includes("@") &&
      rawProfileName.trim().toLowerCase() !== emailLocal
        ? rawProfileName.trim()
        : "";
    if (cleanProfileName) {
      setJoinName((prev) => prev || cleanProfileName);
    }
  }, [user, profile?.full_name, profile?.display_name]);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const res = await getMyAffiliateDashboard();
      setDbReady(res.dbReady);
      setDashboard(res.data);
      if (res.data?.affiliate?.pix_key !== undefined) {
        setPixKey(res.data.affiliate.pix_key || "");
      }
      if (res.error) {
        toast.error(res.error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id) {
      loadDashboard(false);
    }
  }, [user?.id, loadDashboard]);

  const handleCopyLink = () => {
    if (!dashboard?.affiliate?.code) return;
    const link = buildAffiliateLink(dashboard.affiliate.code);
    navigator.clipboard.writeText(link);
    setCopiedLink(true);
    toast.success(af.toastLinkCopied);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSavePix = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPix(true);
    try {
      await updateMyAffiliatePix(pixKey);
      toast.success(af.toastPixSaved);
      await loadDashboard(true);
    } catch (err: any) {
      toast.error(err?.message || af.toastPixErr);
    } finally {
      setSavingPix(false);
    }
  };

  const activeCodeForSignup = useCustomSlug
    ? normalizeAffiliateCode(customSlug)
    : autoPartnerNumber;

  const handleJoinAffiliate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (joinName.trim().length < 2) {
      toast.error(af.errNameRequired);
      return;
    }
    const candidateCode = useCustomSlug
      ? normalizeAffiliateCode(customSlug)
      : autoPartnerNumber;
    if (candidateCode.length < 3) {
      toast.error(af.errSlugShort);
      return;
    }
    setJoining(true);
    try {
      let registeredCode = candidateCode;
      try {
        await joinAffiliateProgram({
          name: joinName.trim(),
          code: candidateCode,
          pix_key: joinPix.trim() || undefined,
          channel: joinChannel.trim() || undefined,
        });
      } catch (firstErr: any) {
        if (!useCustomSlug && String(firstErr?.message || "").toLowerCase().includes("em uso")) {
          const retryNum = generatePartnerNumber();
          setAutoPartnerNumber(retryNum);
          registeredCode = retryNum;
          await joinAffiliateProgram({
            name: joinName.trim(),
            code: retryNum,
            pix_key: joinPix.trim() || undefined,
            channel: joinChannel.trim() || undefined,
          });
        } else {
          throw firstErr;
        }
      }
      clearAffiliateCache(user?.id);
      toast.success(
        fmt(af.toastRegistered, { code: formatPartnerIdLabel(registeredCode) })
      );
      await loadDashboard(false);
    } catch (err: any) {
      toast.error(err?.message || af.errRegisterFailed);
    } finally {
      setJoining(false);
    }
  };

  if (authLoading || loading) {
    return <PageLoader label={af.loadingLabel} />;
  }

  // Visitante deslogado vê a Landing Page oficial V2 unificada
  if (!user) {
    return <PartnersV2 />;
  }

  const affiliate = dashboard?.affiliate;
  const stats = dashboard?.stats;
  const commissions = dashboard?.commissions ?? [];

  // Usuário autenticado ainda sem cadastro de parceiro: ativação limpa em 1 passo no shell V2
  if (!dbReady || !dashboard?.is_affiliate || !affiliate || !stats) {
    return (
      <div className="v2-root">
        <V2TopNav activeTab="account" backTo={{ label: af.backLabel, to: "/parceiros" }} />
        <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "98px 20px 96px" }}>
      <div className="max-w-2xl mx-auto relative z-10 overflow-x-hidden">

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 sm:p-10 rounded-[28px] border border-[#C9A227]/30 bg-gradient-to-b from-[#0E1A30]/92 via-[#07101C]/96 to-[#040912]/98 backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.65)] space-y-7"
        >
          {/* Cabeçalho */}
          <div className="text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full border border-[#C9A227]/40 bg-[#07101C] flex items-center justify-center text-[#F5DE98] shadow-[0_0_30px_rgba(201,162,39,0.16)]">
              <BadgeCheck className="w-6 h-6" />
            </div>
            <span className="inline-block font-ps-ui text-[11px] uppercase tracking-[0.22em] text-[#C9A227] font-semibold">
              {af.badge}
            </span>
            <h1 className="font-ps-display font-normal text-3xl sm:text-4xl text-white leading-tight">
              {af.joinTitle}
            </h1>
            <p className="font-ps-ui text-[#AAB6C4] text-sm sm:text-base max-w-md mx-auto leading-relaxed">
              {!dbReady ? af.schemaPending : af.introSub}
            </p>
          </div>

          {/* Referência limpa de ganhos */}
          <div className="grid grid-cols-3 gap-2.5 text-center py-4 px-3 rounded-2xl bg-[#040912]/70 border border-white/[0.08]">
            <div>
              <p className="font-ps-ui text-[11px] text-[#94A3B8]">{af.oneHouseShort}</p>
              <p className="font-ps-display font-normal text-lg sm:text-xl text-[#F5DE98] mt-0.5 tabular-nums">
                +{formatBrl(calculateCommissionBrl(19.9, 20))}
              </p>
            </div>
            <div className="border-x border-white/[0.08]">
              <p className="font-ps-ui text-[11px] text-[#94A3B8]">{af.expansionName}</p>
              <p className="font-ps-display font-normal text-lg sm:text-xl text-[#F5DE98] mt-0.5 tabular-nums">
                +{formatBrl(calculateCommissionBrl(49.9, 20))}
              </p>
            </div>
            <div>
              <p className="font-ps-ui text-[11px] text-[#94A3B8]">{af.fullMapName}</p>
              <p className="font-ps-display font-normal text-lg sm:text-xl text-[#F5DE98] mt-0.5 tabular-nums">
                +{formatBrl(calculateCommissionBrl(99.9, 20))}
              </p>
            </div>
          </div>

          {dbReady && (
            <form onSubmit={handleJoinAffiliate} className="space-y-5">
              {/* Credencial automática */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#040912]/80 border border-[#C9A227]/30 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-ps-ui text-[11px] uppercase tracking-[0.16em] text-[#E8D59B] font-semibold block">
                      {useCustomSlug ? af.customLinkTitle : fmt(af.autoNumberTitle, { num: autoPartnerNumber })}
                    </span>
                    <p className="font-mono text-sm text-white mt-1 break-all">
                      {activeCodeForSignup
                        ? formatAffiliateShortPath(activeCodeForSignup)
                        : `protocolosolar.com.br/i/${af.slugPlaceholder}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {!useCustomSlug && (
                      <button
                        type="button"
                        onClick={() => setAutoPartnerNumber(generatePartnerNumber())}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs text-[#CBD5E1] font-ps-ui inline-flex items-center gap-1.5 transition-colors"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{af.otherNumberBtn}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setUseCustomSlug((v) => !v)}
                      className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#C9A227]/12 hover:bg-[#C9A227]/22 border border-[#C9A227]/35 text-xs text-[#F5DE98] font-ps-ui font-medium transition-colors"
                    >
                      {useCustomSlug ? af.toggleAutoSlug : af.toggleCustomSlug}
                    </button>
                  </div>
                </div>

                {useCustomSlug && (
                  <div className="flex items-center rounded-xl bg-[#07101A] border border-white/15 focus-within:border-[#C9A227] overflow-hidden">
                    <span className="px-3 py-3 text-xs font-mono text-[#94A3B8] bg-white/[0.03] border-r border-white/10 shrink-0">
                      protocolosolar.com.br/i/
                    </span>
                    <input
                      type="text"
                      value={customSlug}
                      onChange={(e) =>
                        setCustomSlug(
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9_-]/g, "")
                            .slice(0, 32)
                        )
                      }
                      placeholder={af.slugPlaceholder}
                      className="w-full min-h-[46px] px-3 py-2.5 bg-transparent text-base font-mono text-[#FFF3D1] placeholder:text-white/30 focus:outline-none"
                    />
                  </div>
                )}

                <p className="font-ps-ui text-xs text-[#94A3B8]">
                  {useCustomSlug ? af.slugHintCustom : af.slugHintAuto}
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-name"
                    className="block font-ps-ui text-xs uppercase tracking-[0.16em] text-[#E8D59B] font-semibold"
                  >
                    {af.nameLabelJoin}
                  </label>
                  <input
                    id="partner-name"
                    name="name"
                    autoComplete="name"
                    type="text"
                    required
                    value={joinName}
                    onChange={(e) => setJoinName(e.target.value)}
                    placeholder={af.namePlaceholder}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#040912]/90 border border-white/15 text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-pix"
                    className="block font-ps-ui text-xs uppercase tracking-[0.16em] text-[#CBD5E1] font-semibold"
                  >
                    {af.pixLabelJoin}
                  </label>
                  <input
                    id="partner-pix"
                    name="pix_key"
                    type="text"
                    value={joinPix}
                    onChange={(e) => setJoinPix(e.target.value)}
                    placeholder={af.pixPlaceholderJoin}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#040912]/90 border border-white/15 text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-channel"
                    className="block font-ps-ui text-xs uppercase tracking-[0.16em] text-[#94A3B8] font-semibold"
                  >
                    {af.channelLabel}
                  </label>
                  <input
                    id="partner-channel"
                    name="channel"
                    type="text"
                    value={joinChannel}
                    onChange={(e) => setJoinChannel(e.target.value)}
                    placeholder={af.channelPlaceholder}
                    className="w-full min-h-[50px] px-4 py-3 rounded-xl bg-[#040912]/90 border border-white/15 text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={joining}
                  className="w-full sm:flex-1 min-h-[54px] px-6 py-3.5 rounded-xl font-ps-ui text-xs sm:text-[13px] font-bold uppercase tracking-[0.16em] text-[#02050A] bg-[#C9A227] hover:bg-[#D9B643] active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 shadow-[0_0_28px_rgba(201,162,39,0.25)]"
                >
                  <span>{joining ? af.activatingBtn : af.activateAccountBtn}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => navigate("/admin?tab=affiliates")}
                    className="w-full sm:w-auto min-h-[54px] px-5 py-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold uppercase tracking-[0.14em] transition-all"
                  >
                    {af.adminBtn}
                  </button>
                )}
              </div>
            </form>
          )}
        </motion.div>
      </div>
        </main>
        <V2Footer />
        <V2IosTabBar activeTab="account" />
      </div>
    );
  }

  const shareLink = buildAffiliateLink(affiliate.code);
  const whatsappUrl = buildAffiliateWhatsAppShareUrl(affiliate.code);
  const rate = Number(affiliate.commission_rate || 20);
  const conversionRate =
    stats.clicks_count > 0
      ? ((stats.total_sales_count / stats.clicks_count) * 100).toFixed(1)
      : "0.0";

  return (
    <div className="v2-root">
      <V2TopNav activeTab="account" backTo={{ label: af.backLabel, to: "/parceiros" }} />
      <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "96px 20px 96px" }}>
    <div className="max-w-[1120px] mx-auto relative z-10 overflow-x-hidden rounded-[32px] bg-[#0B101B] text-white p-5 sm:p-8 lg:p-10 shadow-[0_28px_68px_-24px_rgba(11,16,27,0.45)] border border-[#F5D993]/20">
      <div className="hidden lg:flex items-center justify-end mb-4">
        <button
          type="button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 text-xs text-[#CBD5E1] font-ps-ui transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>{af.refreshData}</span>
        </button>
      </div>

      {/* Cabeçalho do Painel */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8"
      >
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A227]/12 border border-[#C9A227]/35 text-[#F5DE98] text-[11px] font-ps-ui font-semibold uppercase tracking-[0.16em]">
              <Sparkles className="w-3 h-3 text-[#E5C158]" />
              {fmt(af.partnerHeaderBadge, { code: formatPartnerIdLabel(affiliate.code) })}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-ps-ui font-medium border ${
                affiliate.active
                  ? "bg-emerald-500/10 border-emerald-400/30 text-emerald-300"
                  : "bg-amber-500/10 border-amber-400/30 text-amber-200"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  affiliate.active ? "bg-emerald-400" : "bg-amber-300"
                }`}
              />
              {affiliate.active ? ui.dossier.activeBadge : ax.paused}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/12 text-[#E8D59B] text-[11px] font-ps-ui font-medium tabular-nums">
              {fmt(ax.perSale, { rate })}
            </span>
          </div>
          <h1 className="font-ps-display font-normal text-3xl sm:text-4xl text-white leading-tight">
            {fmt(af.greeting, { name: affiliate.name })}
          </h1>
          <p className="font-ps-ui text-[#AAB6C4] text-sm mt-1.5">
            {af.dashboardSub}
          </p>
        </div>

        <button
          type="button"
          onClick={() => loadDashboard(true)}
          disabled={refreshing}
          className="lg:hidden self-start inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/12 text-xs text-[#CBD5E1] font-ps-ui"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
          <span>{af.refresh}</span>
        </button>
      </motion.div>

      {/* Cartão Principal: Seu Link Exclusivo */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.04 }}
        className="p-5 sm:p-7 rounded-[24px] border border-[#C9A227]/30 bg-gradient-to-b from-[#0E1A30]/92 via-[#07101C]/96 to-[#040912]/98 backdrop-blur-2xl shadow-[0_20px_55px_rgba(0,0,0,0.55)] mb-7 space-y-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 flex-1 space-y-1.5">
            <span className="block font-ps-ui text-[11px] uppercase tracking-[0.18em] text-[#E8D59B] font-semibold">
              {af.shortLinkTitle}
            </span>
            <div className="px-4 py-3.5 rounded-xl bg-[#040912]/85 border border-white/12 font-mono text-sm text-white break-all select-all">
              {shareLink}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-[0_0_24px_rgba(201,162,39,0.22)]"
            >
              {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? ax.copiedLinkBtn : ax.copyLinkBtn}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] px-5 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
            >
              <Share2 className="w-4 h-4 text-[#E5C158]" />
              <span>WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-60" />
            </a>
          </div>
        </div>

        {/* Comissão por pacote (linha editorial limpa) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/[0.08]">
          <div className="px-4 py-3 rounded-xl bg-[#040912]/60 border border-white/[0.07] flex items-center justify-between gap-2">
            <div>
              <p className="font-ps-ui text-xs font-semibold text-white">{af.singleHouseName}</p>
              <p className="font-ps-ui text-[11px] text-[#94A3B8]">{fmt(af.clientPaysLine, { price: "R$ 19,90" })}</p>
            </div>
            <span className="font-ps-ui text-sm font-bold text-[#F5DE98] tabular-nums">
              +{formatBrl(calculateCommissionBrl(19.9, rate))}
            </span>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#040912]/60 border border-white/[0.07] flex items-center justify-between gap-2">
            <div>
              <p className="font-ps-ui text-xs font-semibold text-white">{af.packageExpansionName}</p>
              <p className="font-ps-ui text-[11px] text-[#94A3B8]">{fmt(af.clientPaysLine, { price: "R$ 49,90" })}</p>
            </div>
            <span className="font-ps-ui text-sm font-bold text-[#F5DE98] tabular-nums">
              +{formatBrl(calculateCommissionBrl(49.9, rate))}
            </span>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#C9A227]/[0.07] border border-[#C9A227]/25 flex items-center justify-between gap-2">
            <div>
              <p className="font-ps-ui text-xs font-semibold text-[#FFF3D1]">{af.fullMapName}</p>
              <p className="font-ps-ui text-[11px] text-[#E8D59B]/75">{fmt(af.clientPaysLine, { price: "R$ 99,90" })}</p>
            </div>
            <span className="font-ps-ui text-sm font-bold text-[#F5DE98] tabular-nums">
              +{formatBrl(calculateCommissionBrl(99.9, rate))}
            </span>
          </div>
        </div>
      </motion.section>

      {/* 4 KPIs (Ordem de prioridade: A Receber primeiro, seguido de Pago, Vendas e Cliques) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 mb-7">
        <div className="p-5 rounded-2xl bg-gradient-to-b from-[#C9A227]/14 to-[#07101A]/95 border border-[#C9A227]/40 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="font-ps-ui text-[11px] uppercase tracking-[0.14em] text-[#F5DE98] font-semibold">
              {af.toReceive}
            </span>
            <Clock className="w-4 h-4 text-[#E5C158]" />
          </div>
          <p className="font-ps-display font-normal text-2xl sm:text-3xl text-white leading-none tabular-nums">
            {formatBrl(stats.pending_brl)}
          </p>
          <p className="font-ps-ui text-xs text-[#E8D59B]/80 mt-2.5 tabular-nums">
            {fmt(stats.pending_sales_count === 1 ? af.pendingSaleSingular : af.pendingSalePlural, {
              count: stats.pending_sales_count,
            })}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#07101A]/90 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="font-ps-ui text-[11px] uppercase tracking-[0.14em] text-[#AAB6C4] font-semibold">
              {af.alreadyReceived}
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="font-ps-display font-normal text-2xl sm:text-3xl text-white leading-none tabular-nums">
            {formatBrl(stats.paid_brl)}
          </p>
          <p className="font-ps-ui text-xs text-[#94A3B8] mt-2.5 tabular-nums">
            {fmt(af.accumulatedTotal, { amount: formatBrl(stats.total_brl) })}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#07101A]/90 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="font-ps-ui text-[11px] uppercase tracking-[0.14em] text-[#AAB6C4] font-semibold">
              {af.paidSales}
            </span>
            <ShoppingBag className="w-4 h-4 text-[#C9A227]" />
          </div>
          <p className="font-ps-display font-normal text-2xl sm:text-3xl text-white leading-none tabular-nums">
            {stats.total_sales_count}
          </p>
          <p className="font-ps-ui text-xs text-[#94A3B8] mt-2.5 tabular-nums">
            {formatBrl(stats.total_volume_brl)} · {fmt(af.convRateSuffix, { rate: conversionRate })}
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-[#07101A]/90 border border-white/10 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="font-ps-ui text-[11px] uppercase tracking-[0.14em] text-[#AAB6C4] font-semibold">
              {af.clicksOnLink}
            </span>
            <MousePointerClick className="w-4 h-4 text-[#C9A227]" />
          </div>
          <p className="font-ps-display font-normal text-2xl sm:text-3xl text-white leading-none tabular-nums">
            {stats.clicks_count}
          </p>
          <p className="font-ps-ui text-xs text-[#94A3B8] mt-2.5 flex items-center gap-1.5 tabular-nums">
            <Users className="w-3.5 h-3.5 text-[#E8D59B]/75" />
            <span>
              {fmt(stats.referred_users_count === 1 ? af.registrationsSingular : af.registrationsPlural, {
                count: stats.referred_users_count,
              })}
            </span>
          </p>
        </div>
      </div>

      {/* Kit Pronto de Divulgação */}
      <AffiliatePromoKit code={affiliate.code} affiliateName={affiliate.name} />

      {/* Chave Pix para Repasse */}
      <section className="p-5 sm:p-6 rounded-[24px] bg-[#07101A]/90 border border-white/10 backdrop-blur-xl mb-7">
        <form onSubmit={handleSavePix} className="flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1 space-y-1.5">
            <label
              htmlFor="dashboard-pix"
              className="font-ps-ui text-xs uppercase tracking-[0.16em] text-[#E8D59B] font-semibold flex items-center gap-2"
            >
              <Wallet className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>{af.pixLabelSave}</span>
            </label>
            <input
              id="dashboard-pix"
              type="text"
              value={pixKey}
              onChange={(e) => setPixKey(e.target.value)}
              placeholder={af.pixPlaceholderSave}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040912]/90 border border-white/15 text-base text-white placeholder:text-white/30 focus:outline-none focus:border-[#C9A227] transition-colors"
            />
          </div>
          <button
            type="submit"
            disabled={savingPix}
            className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C9A227]/16 hover:bg-[#C9A227]/26 border border-[#C9A227]/45 text-[#F5DE98] font-ps-ui text-xs font-bold uppercase tracking-[0.15em] transition-all disabled:opacity-50 shrink-0"
          >
            {savingPix ? ui.common.saving : af.savePixBtn}
          </button>
        </form>
      </section>

      {/* Histórico de Vendas & Comissões */}
      <section className="p-5 sm:p-7 rounded-[24px] bg-[#07101A]/90 border border-white/10 backdrop-blur-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-4 border-b border-white/[0.08]">
          <div>
            <h2 className="font-ps-display font-normal text-2xl text-white">
              {af.salesHistoryTitle}
            </h2>
            <p className="font-ps-ui text-xs text-[#94A3B8] mt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A227] shrink-0" />
              <span>{af.salesHistorySub}</span>
            </p>
          </div>
          <span className="font-ps-ui text-xs text-[#94A3B8] tabular-nums">
            {fmt(commissions.length === 1 ? ax.recordSingular : ax.recordPlural, {
              count: commissions.length,
            })}
          </span>
        </div>

        {commissions.length === 0 ? (
          <div className="py-12 text-center space-y-2.5">
            <ShoppingBag className="w-9 h-9 text-[#C9A227]/40 mx-auto" />
            <p className="font-ps-display font-normal text-xl text-white">
              {ax.noSalesYet}
            </p>
            <p className="font-ps-ui text-[#94A3B8] text-sm max-w-md mx-auto leading-relaxed">
              {af.emptySalesHint}
            </p>
          </div>
        ) : (
          <>
            {/* Mobile (< 768px): Lista em Cards Nativos (zero scroll lateral forçado) */}
            <div className="md:hidden space-y-3">
              {commissions.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#040912]/75 border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-ps-ui text-sm font-semibold text-white">
                        {item.package_label}
                      </p>
                      <p className="font-ps-ui text-xs text-[#94A3B8] mt-0.5">
                        {item.buyer_label} ·{" "}
                        {new Date(item.created_at).toLocaleDateString(dateTag, {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                        })}
                      </p>
                    </div>
                    {item.status === "paid" ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-[11px] font-ps-ui font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> {af.paidBadge}
                      </span>
                    ) : item.status === "cancelled" ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-red-500/12 border border-red-400/30 text-red-300 text-[11px] font-ps-ui font-semibold">
                        {af.cancelledBadge}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C9A227]/15 border border-[#C9A227]/35 text-[#F5DE98] text-[11px] font-ps-ui font-semibold">
                        <Clock className="w-3 h-3" /> {af.pendingBadge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline justify-between pt-2 border-t border-white/[0.06] text-xs font-ps-ui">
                    <span className="text-[#94A3B8] tabular-nums">
                      {fmt(af.saleLinePrefix, { amount: formatBrl(item.sale_amount_brl) })}
                    </span>
                    <span className="text-sm font-bold text-[#F5DE98] tabular-nums">
                      +{formatBrl(item.commission_amount_brl)}{" "}
                      <span className="font-normal text-[#94A3B8]">({item.commission_rate}%)</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop (>= 768px): Tabela limpa com números alinhados à direita */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] font-ps-ui uppercase tracking-[0.14em] text-[#94A3B8]">
                    <th className="py-3 pr-4 font-semibold">{af.colDate}</th>
                    <th className="py-3 pr-4 font-semibold">{af.colClient}</th>
                    <th className="py-3 pr-4 font-semibold">{af.colPackage}</th>
                    <th className="py-3 pr-4 text-right font-semibold">{af.colSale}</th>
                    <th className="py-3 pr-4 text-right font-semibold">{af.colCommission}</th>
                    <th className="py-3 text-right font-semibold">{af.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-sm font-ps-ui">
                  {commissions.map((item) => (
                    <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 pr-4 text-xs text-[#AAB6C4] whitespace-nowrap tabular-nums">
                        {new Date(item.created_at).toLocaleDateString(dateTag, {
                          day: "2-digit",
                          month: "2-digit",
                          year: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td className="py-3.5 pr-4 text-[#E2E8F0]">{item.buyer_label}</td>
                      <td className="py-3.5 pr-4 text-[#CBD5E1]">{item.package_label}</td>
                      <td className="py-3.5 pr-4 text-right text-[#CBD5E1] whitespace-nowrap tabular-nums">
                        {formatBrl(item.sale_amount_brl)}
                      </td>
                      <td className="py-3.5 pr-4 text-right font-semibold text-[#F5DE98] whitespace-nowrap tabular-nums">
                        {formatBrl(item.commission_amount_brl)}
                        <span className="ml-1 text-xs font-normal text-[#94A3B8]">
                          ({item.commission_rate}%)
                        </span>
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        {item.status === "paid" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/30 text-emerald-300 text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" /> {af.paidBadge}
                          </span>
                        ) : item.status === "cancelled" ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-red-500/12 border border-red-400/30 text-red-300 text-xs font-medium">
                            {af.cancelledBadge}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#C9A227]/15 border border-[#C9A227]/35 text-[#F5DE98] text-xs font-medium">
                            <Clock className="w-3.5 h-3.5" /> {af.pendingBadge}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
      </main>
      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
};

export default AffiliateDashboard;
