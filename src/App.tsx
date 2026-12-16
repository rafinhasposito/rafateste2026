import { lazy, Suspense, useEffect, useRef } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigationType, useParams, useSearchParams } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { SolarIdentityProvider } from "@/v2/context/SolarIdentityContext";
import { I18nProvider, extractLocaleFromPath, useI18n, type SupportedLocale } from "@/lib/i18n";
import { captureAffiliateRefCode, captureAffiliateRefFromUrl } from "@/lib/affiliates";
import { trackPageView } from "@/lib/tracking";

// Shells
import { ConsumerShell } from "./layouts/ConsumerShell";
import { FocusedShell } from "./layouts/FocusedShell";

// Pages
import Index from "./pages/Index";
import AppleResultPreview from "./pages/AppleResultPreview";
import AppleResultPreviewV3 from "./pages/AppleResultPreviewV3";
import HouseResult from "./pages/HouseResult";
import HouseTrailer from "./pages/HouseTrailer";
import HouseTrailerApp from "./pages/HouseTrailerApp";
import HousesGuide from "./pages/HousesGuide";
import HouseDetailGuide from "./pages/HouseDetailGuide";
import LandingV3 from "./pages/LandingV3";
import FreePastResult from "./pages/FreePastResult";
import DossierSandbox from "./pages/DossierSandbox";
import Auth from "./pages/Auth";
import ResetPassword from "./pages/ResetPassword";
import Credits from "./pages/Credits";
import Dashboard from "./pages/Dashboard";
import History from "./pages/History";
import Admin from "./pages/Admin";
import AffiliateDashboard from "./pages/AffiliateDashboard";
import PartnersLanding from "./pages/PartnersLanding";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import SolarGameV2 from "./pages/SolarGameV2";
import NorthStarFlow from "./pages/NorthStarFlow";
import AppleScrollExplosion from "./pages/AppleScrollExplosion";
import Block3Sandbox from "./pages/Block3Sandbox";
import Block4Sandbox from "./pages/Block4Sandbox";
import RitualSandbox from "./pages/RitualSandbox";
import CityStorytellingSandbox from "./pages/CityStorytellingSandbox";
import CitySandboxParallax from "./pages/CitySandboxParallax";
import Option3Refinements from "./pages/Option3Refinements";
import TheRealFlowSandbox from "./pages/TheRealFlowSandbox";
import MantraSandbox from "./pages/MantraSandbox";
import AlertSandbox from "./pages/AlertSandbox";
import ConceptsShowcase from "./pages/ConceptsShowcase";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import Technology from "./pages/Technology";

// OrbitalOnboarding removido para unificação visual
import MobileOnboarding from "./components/mobile/onboarding/MobileOnboarding";

function lazyWithRetry<T extends React.ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    const key = "ps_chunk_retry_ts";
    try {
      const mod = await importer();
      if (typeof sessionStorage !== "undefined") sessionStorage.removeItem(key);
      return mod;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const isChunkError =
        /ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
          msg
        );
      const last = typeof sessionStorage !== "undefined" ? Number(sessionStorage.getItem(key) || 0) : 0;
      if (isChunkError && Date.now() - last > 8000 && typeof window !== "undefined") {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw err;
    }
  });
}

const OnboardingV2 = lazyWithRetry(() => import("./components/onboarding-v2/OnboardingV2"));
const HomeV2 = lazyWithRetry(() => import("./v2/pages/HomeV2"));
const HouseV2 = lazyWithRetry(() => import("./v2/pages/HouseV2"));
const FreeAuditV2 = lazyWithRetry(() => import("./v2/pages/FreeAuditV2"));
const ConsultV2 = lazyWithRetry(() => import("./v2/pages/ConsultV2"));
const ResultV2 = lazyWithRetry(() => import("./v2/pages/ResultV2"));
const FocusLabV2 = lazyWithRetry(() => import("./v2/pages/FocusLabV2"));
const LabDossieV2 = lazyWithRetry(() => import("./v2/pages/LabDossieV2"));
const LabHouseHeroV2 = lazyWithRetry(() => import("./v2/pages/LabHouseHeroV2"));
const LabV2 = lazyWithRetry(() => import("./v2/pages/LabV2"));
const CreditsV2 = lazyWithRetry(() => import("./v2/pages/CreditsV2"));
const AuthV2 = lazyWithRetry(() => import("./v2/pages/AuthV2"));
const AccountV2 = lazyWithRetry(() => import("./v2/pages/AccountV2"));
const HowItWorksV2 = lazyWithRetry(() => import("./v2/pages/HowItWorksV2"));
const PartnersV2 = lazyWithRetry(() => import("./v2/pages/PartnersV2"));
const LegalV2 = lazyWithRetry(() => import("./v2/pages/LegalV2"));

const queryClient = new QueryClient();

const AffiliateRefTracker = () => {
  const location = useLocation();
  useEffect(() => {
    captureAffiliateRefFromUrl();
    trackPageView(location.pathname + location.search);
  }, [location.pathname, location.search]);
  return null;
};

/**
 * Global scroll reset: every new page (PUSH/REPLACE) opens at the top.
 * Browser back/forward (POP) keeps native restoration; #hash links are handled by each page.
 * Query-only changes on the same page (e.g. /consultar?mode=…) do not jump.
 */
const ScrollManager = () => {
  const { pathname, hash } = useLocation();
  const navType = useNavigationType();
  const prevLogicalPathRef = useRef<string | null>(null);
  useEffect(() => {
    const logicalPath = extractLocaleFromPath(pathname).strippedPath;
    const prevLogicalPath = prevLogicalPathRef.current;
    prevLogicalPathRef.current = logicalPath;
    if (navType === "POP" || hash) return;
    // Switching only the locale prefix (/consulta-gratis -> /en/consulta-gratis) keeps scroll position
    if (prevLogicalPath !== null && prevLogicalPath === logicalPath) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    // Second pass after lazy chunk/Suspense paints, so late layout never leaves us mid-page.
    const t = window.setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior }), 120);
    return () => window.clearTimeout(t);
  }, [pathname, hash, navType]);
  return null;
};

const LocalePrefixRouter = ({ prefixLocale }: { prefixLocale: SupportedLocale }) => {
  const { setLocale } = useI18n();

  useEffect(() => {
    setLocale(prefixLocale);
  }, [prefixLocale, setLocale]);

  return (
    <Routes>
      {renderConsumerRoutes()}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const LocaleEngAliasRedirect = () => {
  const location = useLocation();
  const { strippedPath } = extractLocaleFromPath(location.pathname);
  const nextPath = `/en${strippedPath === "/" ? "" : strippedPath}`;
  return <Navigate to={{ pathname: nextPath, search: location.search, hash: location.hash }} replace />;
};

const AffiliateShortLink = () => {
  const { code } = useParams<{ code: string }>();
  useEffect(() => {
    if (code) {
      void captureAffiliateRefCode(code);
    }
  }, [code]);
  return <Navigate to="/" replace />;
};

// Entrada oficial em /: Home 3D (se vier com ?mode=, encaminha direto para /consultar)
const v2Fallback = <div style={{ minHeight: "100vh", background: "#F4EAE0" }} />;

const HomeEntry = () => {
  const [searchParams] = useSearchParams();
  const modeParam = searchParams.get("mode");
  if (modeParam) {
    const targetPath =
      modeParam === "city"
        ? "/consultar/cidade"
        : modeParam === "intent"
          ? "/consultar/intencao"
          : modeParam === "house"
            ? "/consultar/casa"
            : "/consultar";
    const cleaned = new URLSearchParams(searchParams);
    if (targetPath !== "/consultar") cleaned.delete("mode");
    const qs = cleaned.toString();
    return <Navigate to={{ pathname: targetPath, search: qs ? `?${qs}` : "" }} replace />;
  }
  return <Suspense fallback={v2Fallback}><HomeV2 /></Suspense>;
};

const PreserveQueryRedirect = ({ to }: { to: string }) => {
  const location = useLocation();
  return <Navigate to={{ pathname: to, search: location.search, hash: location.hash }} replace />;
};

const V2HouseRedirect = () => {
  const { houseId } = useParams<{ houseId: string }>();
  const location = useLocation();
  return <Navigate to={{ pathname: `/casas/${houseId || 1}`, search: location.search }} replace />;
};

const V2ResultRedirect = () => {
  const { houseId } = useParams<{ houseId: string }>();
  const location = useLocation();
  return <Navigate to={{ pathname: `/resultado/${houseId || 1}`, search: location.search }} replace />;
};

const V3Redirect = () => {
  const location = useLocation();
  return <Navigate to={{ pathname: "/", search: location.search }} replace />;
};

import { ErrorBoundary } from "./components/ErrorBoundary";

function HouseSingularRedirect() {
  const { houseId } = useParams();
  return <Navigate to={houseId ? `/casas/${houseId}` : "/#colecao"} replace />;
}

function renderConsumerRoutes() {
  return (
    <>
      {/* 1. SITE OFICIAL PROTOCOLO SOLAR (Rotas limpas direto em www.protocolosolar.com.br) */}
      <Route path="/" element={<HomeEntry />} />
      <Route path="/casas" element={<Navigate to="/#colecao" replace />} />
      <Route path="/casa" element={<Navigate to="/#colecao" replace />} />
      <Route path="/casa/:houseId" element={<HouseSingularRedirect />} />
      <Route path="/casas/:houseId" element={<Suspense fallback={v2Fallback}><HouseV2 /></Suspense>} />
      <Route path="/consulta-gratis" element={<Suspense fallback={v2Fallback}><FreeAuditV2 guestMode /></Suspense>} />
      <Route path="/teste-gratis" element={<Suspense fallback={v2Fallback}><FreeAuditV2 guestMode /></Suspense>} />
      <Route path="/meu-passado" element={<Suspense fallback={v2Fallback}><FreeAuditV2 guestMode /></Suspense>} />
      <Route path="/consultar" element={<Suspense fallback={v2Fallback}><ConsultV2 /></Suspense>} />
      <Route path="/consultar/casa" element={<Suspense fallback={v2Fallback}><ConsultV2 initialRouteMode="house" /></Suspense>} />
      <Route path="/consultar/casa/:houseId" element={<Suspense fallback={v2Fallback}><ConsultV2 initialRouteMode="house" /></Suspense>} />
      <Route path="/consultar/cidade" element={<Suspense fallback={v2Fallback}><ConsultV2 initialRouteMode="city" /></Suspense>} />
      <Route path="/consultar/intencao" element={<Suspense fallback={v2Fallback}><ConsultV2 initialRouteMode="intent" /></Suspense>} />
      <Route path="/consultar/intencao/:intentId" element={<Suspense fallback={v2Fallback}><ConsultV2 initialRouteMode="intent" /></Suspense>} />
      <Route path="/consultar/casas" element={<PreserveQueryRedirect to="/consultar/casa" />} />
      <Route path="/consultar/cidades" element={<PreserveQueryRedirect to="/consultar/cidade" />} />
      <Route path="/consultar/house" element={<PreserveQueryRedirect to="/consultar/casa" />} />
      <Route path="/consultar/city" element={<PreserveQueryRedirect to="/consultar/cidade" />} />
      <Route path="/consultar/intent" element={<PreserveQueryRedirect to="/consultar/intencao" />} />
      <Route path="/resultado" element={<Suspense fallback={v2Fallback}><ResultV2 /></Suspense>} />
      <Route path="/resultado/:houseId" element={<Suspense fallback={v2Fallback}><ResultV2 /></Suspense>} />
      <Route path="/creditos" element={<Suspense fallback={v2Fallback}><CreditsV2 /></Suspense>} />
      <Route path="/credits" element={<Suspense fallback={v2Fallback}><CreditsV2 /></Suspense>} />
      <Route path="/checkout-cartao" element={<Suspense fallback={v2Fallback}><CreditsV2 defaultMethod="card" /></Suspense>} />
      <Route path="/resgatar" element={<Suspense fallback={v2Fallback}><CreditsV2 /></Suspense>} />
      <Route path="/entrar" element={<Suspense fallback={v2Fallback}><AuthV2 /></Suspense>} />
      <Route path="/auth" element={<Suspense fallback={v2Fallback}><AuthV2 /></Suspense>} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/afiliado" element={<AffiliateDashboard />} />
      <Route path="/perfil" element={<Suspense fallback={v2Fallback}><AccountV2 /></Suspense>} />
      <Route path="/minha-conta" element={<Suspense fallback={v2Fallback}><AccountV2 /></Suspense>} />
      <Route path="/dashboard" element={<Suspense fallback={v2Fallback}><AccountV2 /></Suspense>} />
      <Route path="/history" element={<Suspense fallback={v2Fallback}><AccountV2 /></Suspense>} />
      <Route path="/historico" element={<Suspense fallback={v2Fallback}><AccountV2 /></Suspense>} />
      <Route path="/como-funciona" element={<Suspense fallback={v2Fallback}><HowItWorksV2 /></Suspense>} />
      <Route path="/guia-rapido" element={<Suspense fallback={v2Fallback}><HowItWorksV2 /></Suspense>} />
      <Route path="/tecnologia" element={<Suspense fallback={v2Fallback}><HowItWorksV2 /></Suspense>} />
      <Route path="/parceiros" element={<Suspense fallback={v2Fallback}><PartnersV2 /></Suspense>} />
      <Route path="/seja-afiliado" element={<Suspense fallback={v2Fallback}><PartnersV2 /></Suspense>} />
      <Route path="/termos" element={<Suspense fallback={v2Fallback}><LegalV2 doc="terms" /></Suspense>} />
      <Route path="/privacidade" element={<Suspense fallback={v2Fallback}><LegalV2 doc="privacy" /></Suspense>} />
    </>
  );
}

const App = () => (
  <ErrorBoundary>
    <I18nProvider>
    <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <SolarIdentityProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter
          future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true,
          }}
        >
          <AffiliateRefTracker />
          <ScrollManager />
          <Routes>
            <Route path="/concepts" element={<ConceptsShowcase />} />
            <Route path="/i/:code" element={<AffiliateShortLink />} />
            <Route path="/r/:code" element={<AffiliateShortLink />} />

            {/* Prefixos de idioma para Tráfego Pago & SEO (/en, /eng, /es, /pt, /fr, /it) */}
            <Route path="/eng/*" element={<LocaleEngAliasRedirect />} />
            <Route path="/pt/*" element={<LocalePrefixRouter prefixLocale="pt" />} />
            <Route path="/es/*" element={<LocalePrefixRouter prefixLocale="es" />} />
            <Route path="/en/*" element={<LocalePrefixRouter prefixLocale="en" />} />
            <Route path="/fr/*" element={<LocalePrefixRouter prefixLocale="fr" />} />
            <Route path="/it/*" element={<LocalePrefixRouter prefixLocale="it" />} />

            {renderConsumerRoutes()}

            {/* Prévia isolada do Resultado (comparação lado a lado antes de promover) */}
            <Route path="/previa-resultado" element={<Navigate to="/previa-resultado/2" replace />} />
            <Route path="/previa-resultado/:houseId" element={<Suspense fallback={v2Fallback}><ResultV2 previewMode /></Suspense>} />
            <Route path="/previa-focos" element={<Suspense fallback={v2Fallback}><FocusLabV2 /></Suspense>} />
            <Route path="/previa-como-funciona" element={<Navigate to="/como-funciona" replace />} />
            <Route path="/lab-dossie" element={<Suspense fallback={v2Fallback}><LabDossieV2 /></Suspense>} />
            <Route path="/lab-casa-hero" element={<Suspense fallback={v2Fallback}><LabHouseHeroV2 /></Suspense>} />
            <Route path="/lab-v2" element={<Suspense fallback={v2Fallback}><LabV2 /></Suspense>} />

            {/* 2. Redirecionamentos limpos de /v2/* preservando query params (?pkg=, ?code=, ?utm_*) */}
            <Route path="/v2" element={<PreserveQueryRedirect to="/" />} />
            <Route path="/v2/casas/:houseId" element={<V2HouseRedirect />} />
            <Route path="/v2/consulta-gratis" element={<PreserveQueryRedirect to="/consulta-gratis" />} />
            <Route path="/v2/consultar" element={<PreserveQueryRedirect to="/consultar" />} />
            <Route path="/v2/resultado/:houseId" element={<V2ResultRedirect />} />
            <Route path="/v2/creditos" element={<PreserveQueryRedirect to="/creditos" />} />
            <Route path="/v2/resgatar" element={<PreserveQueryRedirect to="/resgatar" />} />
            <Route path="/v2/entrar" element={<PreserveQueryRedirect to="/entrar" />} />
            <Route path="/v2/perfil" element={<PreserveQueryRedirect to="/perfil" />} />
            <Route path="/v2/minha-conta" element={<PreserveQueryRedirect to="/perfil" />} />
            <Route path="/v2/dashboard" element={<PreserveQueryRedirect to="/perfil" />} />
            <Route path="/v2/historico" element={<PreserveQueryRedirect to="/perfil" />} />
            <Route path="/v2/como-funciona" element={<PreserveQueryRedirect to="/como-funciona" />} />
            <Route path="/v2/guia-rapido" element={<PreserveQueryRedirect to="/como-funciona" />} />
            <Route path="/v2/parceiros" element={<PreserveQueryRedirect to="/parceiros" />} />
            <Route path="/v2/termos" element={<PreserveQueryRedirect to="/termos" />} />
            <Route path="/v2/privacidade" element={<PreserveQueryRedirect to="/privacidade" />} />

            {/* 3. Fluxos dedicados & Backup completo da V1 (/v1-arquivo/*) */}
            <Route element={<ConsumerShell />}>
              <Route path="/app/trailer" element={<HouseTrailerApp />} />
              <Route path="/v1-arquivo" element={<LandingV3 embeddedInShell />} />
              <Route path="/v1-arquivo/consultar" element={<Index skipAutoOnboarding />} />
              <Route path="/v1-arquivo/meu-passado" element={<FreePastResult />} />
              <Route path="/v1-arquivo/dashboard" element={<Dashboard />} />
              <Route path="/v1-arquivo/history" element={<History />} />
              <Route path="/v1-arquivo/perfil" element={<Profile />} />
              <Route path="/v1-arquivo/parceiros" element={<PartnersLanding />} />
              <Route path="/v1-arquivo/tecnologia" element={<Technology />} />
              <Route path="/v1-arquivo/casas" element={<HousesGuide />} />
              <Route path="/v1-arquivo/casas/:houseId" element={<HouseDetailGuide />} />
            </Route>

            <Route element={<FocusedShell />}>
              <Route path="/v1-arquivo/checkout-cartao" element={<Credits />} />
              <Route path="/app/onboarding" element={<MobileOnboarding />} />
              <Route path="/v1-arquivo/auth" element={<Auth />} />
              <Route path="/v1-arquivo/termos" element={<Terms />} />
              <Route path="/v1-arquivo/privacidade" element={<Privacy />} />
            </Route>

            {/* 4. Admin & Sandboxes preservados */}
            <Route path="/admin" element={<Admin />} />
            <Route path="/showcase-admin" element={<Navigate to="/admin?tab=users" replace />} />

            {/* Outros legados e protótipos intocados */}
            <Route path="/v2/game" element={<SolarGameV2 />} />
            <Route path="/northstar" element={<NorthStarFlow />} />
            <Route path="/apple-3d" element={<AppleScrollExplosion />} />
            <Route path="/app/onboarding-v2" element={<Suspense fallback={<div className="min-h-screen bg-black" />}><OnboardingV2 /></Suspense>} />
            <Route path="/v3" element={<V3Redirect />} />
            <Route path="/showcase-onboarding" element={<MobileOnboarding />} />

            <Route path="/v2-preview" element={<AppleResultPreview />} />
            <Route path="/v3-preview" element={<AppleResultPreviewV3 />} />
            <Route path="/v3-preview/:houseId" element={<AppleResultPreviewV3 />} />
            <Route path="/v1-arquivo/resultado/:houseId" element={<HouseResult />} />
            <Route path="/bloco3" element={<Block3Sandbox />} />
            <Route path="/bloco4" element={<Block4Sandbox />} />
            <Route path="/ritual" element={<RitualSandbox />} />
            <Route path="/city" element={<CityStorytellingSandbox />} />
            <Route path="/parallax" element={<CitySandboxParallax />} />
            <Route path="/split" element={<Option3Refinements />} />
            <Route path="/flow" element={<TheRealFlowSandbox />} />
            <Route path="/mantras" element={<MantraSandbox />} />
            <Route path="/alerts" element={<AlertSandbox />} />
            <Route path="/trailer" element={<HouseTrailer />} />
            <Route path="/sandbox" element={<DossierSandbox />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </SolarIdentityProvider>
    </AuthProvider>
  </QueryClientProvider>
    </I18nProvider>
  </ErrorBoundary>
);

export default App;

