import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Compass,
  ExternalLink,
  Handshake,
  LayoutDashboard,
  Receipt,
  Search,
  ShieldCheck,
  Sliders,
  Sparkles,
  Store,
  Ticket,
  Users,
} from "lucide-react";
import { BackButton } from "@/components/ui/BackButton";
import "@/v2/v2.css";
import "@/v2/adminLight.css";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { supabase } from "@/integrations/supabase/client";
import PricingEditor from "@/components/admin/PricingEditor";
import UsersTable from "@/components/admin/UsersTable";
import TransactionsTable from "@/components/admin/TransactionsTable";
import MetricsDashboard, { isPaidPurchaseType } from "@/components/admin/MetricsDashboard";
import ConsultationsAnalytics from "@/components/admin/ConsultationsAnalytics";
import CouponsManager from "@/components/admin/CouponsManager";
import AffiliatesManager from "@/components/admin/AffiliatesManager";

type Tab =
  | "metrics"
  | "consultations"
  | "transactions"
  | "users"
  | "affiliates"
  | "coupons"
  | "pricing";

const VALID_TABS: Tab[] = [
  "metrics",
  "consultations",
  "transactions",
  "users",
  "affiliates",
  "coupons",
  "pricing",
];

const Admin = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, profile, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useIsAdmin();

  const rawInitialTab = (searchParams.get("tab") as Tab) || "metrics";
  const [tab, setTab] = useState<Tab>(
    VALID_TABS.includes(rawInitialTab) ? rawInitialTab : "metrics"
  );

  const [txFilter, setTxFilter] = useState<string>("all");
  const [txSearch, setTxSearch] = useState<string>("");
  const [userSearch, setUserSearch] = useState<string>("");
  const [globalSearch, setGlobalSearch] = useState<string>("");
  const [badges, setBadges] = useState<{
    paidSales: number;
    users: number;
    consultations: number;
  }>({
    paidSales: 0,
    users: 0,
    consultations: 0,
  });

  useEffect(() => {
    if (!authLoading && !adminLoading && !user) {
      navigate("/entrar?redirect=/admin", { replace: true });
    }
  }, [authLoading, adminLoading, user, navigate]);

  // Carrega contadores leves para os badges da sidebar (Vendas Pagas, Consultas e Usuários)
  const loadBadges = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [usersCountRes, consultsCountRes, txRes] = await Promise.all([
        supabase.from("profiles").select("user_id", { count: "exact", head: true }),
        supabase.from("consultations").select("id", { count: "exact", head: true }),
        supabase.from("credit_transactions").select("amount, type").gt("amount", 0),
      ]);
      const paidSales = (txRes.data ?? []).filter((t: any) =>
        isPaidPurchaseType(t.type)
      ).length;
      setBadges({
        paidSales,
        users: usersCountRes.count ?? 0,
        consultations: consultsCountRes.count ?? 0,
      });
    } catch {
      // Silencioso
    }
  }, [isAdmin]);

  useEffect(() => {
    loadBadges();
  }, [loadBadges]);

  const handleSelectTab = (nextTab: Tab, filterOrSearch?: string) => {
    setTab(nextTab);
    setSearchParams({ tab: nextTab }, { replace: true });
    if (nextTab === "transactions") {
      if (
        filterOrSearch &&
        ["all", "pago", "pendentes", "gratis", "gastos"].includes(filterOrSearch)
      ) {
        setTxFilter(filterOrSearch);
      } else if (filterOrSearch !== undefined) {
        setTxSearch(filterOrSearch);
      }
    } else if (nextTab === "users" && filterOrSearch !== undefined) {
      setUserSearch(filterOrSearch);
    }
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    setTxSearch(q);
    setUserSearch(q);
    const looksLikeNumericTxId = /^\d{6,}$/.test(q);
    if (looksLikeNumericTxId) {
      setTxFilter("all");
      handleSelectTab("transactions");
    } else {
      handleSelectTab("users");
    }
  };

  if (authLoading || adminLoading) {
    return (
      <div
        className="v2-root ps-admin-light min-h-[100dvh] flex items-center justify-center font-ps-display animate-pulse"
        style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", color: "#9A7214" }}
      >
        Verificando acesso administrativo…
      </div>
    );
  }

  if (!user) return null;

  if (!isAdmin) {
    return (
      <div
        className="v2-root ps-admin-light min-h-[100dvh] flex flex-col items-center justify-center px-4 gap-4"
        style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", color: "#101622" }}
      >
        <div className="w-full max-w-md rounded-[28px] bg-[#FFFDF9] border border-[#101622]/10 p-8 text-center shadow-[0_24px_60px_-24px_rgba(16,22,34,0.2)] flex flex-col items-center gap-4">
          <h1 className="v2-serif text-2xl text-[#101622]">
            Acesso restrito
          </h1>
          <p className="text-[#54637F] text-sm">
            Esta área é apenas para administradores.
          </p>
          <BackButton label="Voltar" to="/" />
        </div>
      </div>
    );
  }

  const menuItems: Array<{
    id: Tab;
    label: string;
    shortLabel: string;
    icon: typeof LayoutDashboard;
    badge?: string | number;
  }> = [
    { id: "metrics", label: "Dashboard", shortLabel: "Dashboard", icon: LayoutDashboard },
    {
      id: "consultations",
      label: "Consultas",
      shortLabel: "Consultas",
      icon: Compass,
      badge: badges.consultations > 0 ? badges.consultations : undefined,
    },
    {
      id: "transactions",
      label: "Transações",
      shortLabel: "Vendas",
      icon: Receipt,
      badge: badges.paidSales > 0 ? badges.paidSales : undefined,
    },
    {
      id: "users",
      label: "Usuários",
      shortLabel: "Usuários",
      icon: Users,
      badge: badges.users > 0 ? badges.users : undefined,
    },
    { id: "affiliates", label: "Afiliados", shortLabel: "Afiliados", icon: Handshake },
    { id: "coupons", label: "Cupons & Mídia Kit", shortLabel: "Cupons", icon: Ticket },
    { id: "pricing", label: "Preços & Custos", shortLabel: "Preços", icon: Sliders },
  ];

  const adminDisplayName =
    profile?.full_name?.trim() ||
    profile?.display_name?.trim() ||
    user.email?.split("@")[0] ||
    "Admin";

  const adminInitials = adminDisplayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  return (
    <div
      className="v2-root ps-admin-light min-h-[100dvh] w-full"
      style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", color: "#101622" }}
    >
      <div className="min-h-[100dvh] w-full max-w-[1520px] mx-auto px-3 sm:px-6 py-4 sm:py-6 overflow-x-clip">
        <div className="flex flex-col lg:flex-row gap-5 items-start">
          {/* ── SIDEBAR ESQUERDA DESKTOP (Editorial Claro V2) ── */}
          <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between rounded-[32px] bg-[#FFFDF9] border border-[#101622]/10 p-5 sticky top-6 min-h-[calc(100dvh-3rem)] shadow-[0_24px_60px_-28px_rgba(16,22,34,0.18)]">
            <div>
              {/* Brand */}
              <div className="flex items-center gap-3 px-2 pb-6 mb-5 border-b border-[#101622]/10">
                <img
                  src="/brand/protocolo-solar-simbolo-redondo.png"
                  alt="Protocolo Solar"
                  className="w-10 h-10 rounded-full border border-[#C9A227]/40 shadow-sm"
                />
                <div className="min-w-0">
                  <p className="v2-serif text-sm font-bold text-[#101622] tracking-wide truncate">
                    Protocolo Solar
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-[0.2em] text-[#9A7214] font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    Admin Central
                  </span>
                </div>
              </div>

              {/* MENU */}
              <div className="mb-6">
                <p className="px-3 mb-2.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#54637F]">
                  Menu
                </p>
                <nav className="space-y-1">
                  {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectTab(item.id)}
                        className={`relative w-full flex items-center justify-between gap-3 px-3.5 py-3 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                          active
                            ? "ps-solid-dark shadow-sm"
                            : "text-[#54637F] hover:text-[#101622] hover:bg-[#F7F1E8]"
                        }`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? "text-[#F5B041]" : "text-[#54637F]"
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.badge !== undefined && (
                          <span
                            className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                              active
                                ? "bg-[#F5B041] text-[#101622]"
                                : "bg-[#F4EAE0] text-[#101622]"
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* ATALHOS */}
              <div>
                <p className="px-3 mb-2.5 text-[10px] font-mono uppercase tracking-[0.22em] text-[#54637F]">
                  Atalhos
                </p>
                <div className="space-y-1">
                  <Link
                    to="/"
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-[#54637F] hover:text-[#101622] hover:bg-[#F7F1E8] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#54637F]" />
                    <span>Voltar ao App</span>
                  </Link>
                  <Link
                    to="/parceiros"
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-[#54637F] hover:text-[#101622] hover:bg-[#F7F1E8] transition-colors"
                  >
                    <Sparkles className="w-4 h-4 text-[#54637F]" />
                    <span>Página Parceiros</span>
                  </Link>
                  <Link
                    to="/creditos"
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-medium text-[#54637F] hover:text-[#101622] hover:bg-[#F7F1E8] transition-colors"
                  >
                    <Store className="w-4 h-4 text-[#54637F]" />
                    <span>Loja de Créditos</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Featured Card */}
            <div className="mt-6 rounded-3xl p-4 border border-emerald-600/20 bg-[#ECFDF5] relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-700 font-bold">
                    Produção Ativa
                  </span>
                </div>
                <p className="v2-serif text-sm font-bold text-[#101622] leading-snug mb-1">
                  protocolosolar.com.br
                </p>
                <p className="text-[11px] text-[#54637F] mb-3 leading-relaxed">
                  Checkout Pix & Cartão integrado ao Mercado Pago.
                </p>
                <Link
                  to="/"
                  className="ps-solid-dark w-full py-2 px-3 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-opacity hover:opacity-90"
                >
                  <span>Abrir Plataforma</span>
                  <ExternalLink className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </aside>

          {/* ── COLUNA PRINCIPAL (Topbar + Navegação Mobile + Conteúdo da Aba) ── */}
          <div className="flex-1 min-w-0 w-full space-y-5">
            {/* TOPBAR EXECUTIVA */}
            <header className="rounded-[24px] bg-[#FFFDF9] border border-[#101622]/10 px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 shadow-[0_14px_34px_-22px_rgba(16,22,34,0.18)]">
              {/* Mobile Brand + Back */}
              <div className="flex lg:hidden items-center justify-between gap-3 pb-2 border-b border-[#101622]/10">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/brand/protocolo-solar-simbolo-redondo.png"
                    alt="Protocolo Solar"
                    className="w-8 h-8 rounded-full border border-[#C9A227]/40"
                  />
                  <div>
                    <span className="v2-serif text-sm font-bold text-[#101622] block leading-none">
                      Painel Admin
                    </span>
                    <span className="text-[9px] font-mono uppercase tracking-widest text-[#9A7214] font-bold">
                      Protocolo Solar
                    </span>
                  </div>
                </div>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F7F1E8] border border-[#101622]/12 text-[11px] font-semibold text-[#101622]"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  App
                </Link>
              </div>

              {/* Busca Global */}
              <form
                onSubmit={handleGlobalSearchSubmit}
                className="relative flex-1 max-w-md"
              >
                <Search className="w-4 h-4 text-[#54637F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Buscar cliente, e-mail ou transação e pressionar Enter…"
                  className="w-full bg-white border border-[#101622]/14 rounded-2xl pl-10 pr-14 py-2.5 text-xs text-[#101622] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#B88A1E] transition-colors"
                />
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-lg bg-[#F7F1E8] border border-[#101622]/10 text-[10px] font-mono text-[#54637F] absolute right-2.5 top-1/2 -translate-y-1/2">
                  Enter
                </span>
              </form>

              {/* Perfil Admin (Direita) */}
              <div className="hidden sm:flex items-center gap-3 shrink-0">
                <div className="text-right">
                  <p className="text-xs font-bold text-[#101622] leading-tight">
                    {adminDisplayName}
                  </p>
                  <p className="text-[10px] text-[#54637F] truncate max-w-[180px]">
                    {user.email}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#F5B041] to-[#D97706] text-[#101622] font-ps-display text-xs font-bold flex items-center justify-center shadow-sm">
                  {adminInitials}
                </div>
              </div>
            </header>

            {/* NAVEGAÇÃO MOBILE (Carrossel Horizontal Touch-Friendly) */}
            <div className="flex lg:hidden gap-2 overflow-x-auto pb-1 -mx-1 px-1 snap-x snap-mandatory">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectTab(item.id)}
                    className={`snap-start shrink-0 min-h-[44px] px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 border transition-all ${
                      active
                        ? "ps-solid-dark border-[#101622] shadow-sm"
                        : "bg-[#FFFDF9] border-[#101622]/12 text-[#54637F]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.shortLabel}</span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono ${
                          active ? "bg-[#F5B041] text-[#101622]" : "bg-[#F4EAE0] text-[#101622]"
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* CONTEÚDO PRINCIPAL DA ABA */}
            <motion.main
              key={tab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-[32px] bg-[#FFFDF9] border border-[#101622]/10 p-4 sm:p-6 md:p-7 shadow-[0_24px_60px_-28px_rgba(16,22,34,0.16)]"
            >
              {tab === "metrics" && (
                <MetricsDashboard
                  onNavigateTab={handleSelectTab}
                  onDataSynced={loadBadges}
                />
              )}
              {tab === "consultations" && <ConsultationsAnalytics />}
              {tab === "transactions" && (
                <div className="space-y-4">
                  <div className="pb-2">
                    <h2 className="v2-serif text-2xl sm:text-3xl font-bold text-[#101622]">
                      Transações & Conciliação
                    </h2>
                    <p className="text-[#54637F] text-xs sm:text-sm mt-1">
                      Auditoria completa de vendas Mercado Pago, cupons resgatados e créditos consumidos.
                    </p>
                  </div>
                  <TransactionsTable
                    initialFilter={txFilter}
                    initialSearch={txSearch}
                    onDataSynced={loadBadges}
                  />
                </div>
              )}
              {tab === "users" && (
                <div className="space-y-4">
                  <div className="pb-2">
                    <h2 className="v2-serif text-2xl sm:text-3xl font-bold text-[#101622]">
                      Usuários & Carteiras
                    </h2>
                    <p className="text-[#54637F] text-xs sm:text-sm mt-1">
                      Visualize contas cadastradas e gerencie créditos manualmente quando necessário.
                    </p>
                  </div>
                  <UsersTable initialSearch={userSearch} />
                </div>
              )}
              {tab === "affiliates" && <AffiliatesManager />}
              {tab === "coupons" && <CouponsManager />}
              {tab === "pricing" && <PricingEditor />}
            </motion.main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Admin;
