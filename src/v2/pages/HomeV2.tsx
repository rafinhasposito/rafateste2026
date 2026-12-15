import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { extractLocaleFromPath, useI18n, type SupportedLocale } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePricing } from "@/hooks/usePricing";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import GradientText from "../components/reactbits/GradientText";
import { V2_UI } from "../data/housesV2";
import { V2Footer, V2IosTabBar, V2MenuSheet } from "../components/V2Chrome";
import { SolarQuickGuideModal } from "../components/SolarQuickGuideModal";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { mountHome3D } from "../components/mountHome3D";
import "../styles/home3d.css";

const LOCALES: { code: SupportedLocale; label: string }[] = [
  { code: "pt", label: "PT" },
  { code: "es", label: "ES" },
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "it", label: "IT" }
];

const HOME_EXTRA_LOCALE: Record<
  SupportedLocale,
  {
    navXray: string;
    missingShort: string;
    topUpCta: string;
    collectionEyebrow: string;
    howPill: string;
    howHeroDesktop: string;
  }
> = {
  pt: {
    navXray: "Raio-X",
    missingShort: "Faltam {need}",
    topUpCta: "Completar saldo →",
    collectionEyebrow: "12 energias · 12 caminhos pro seu ano",
    howPill: "Como funciona?",
    howHeroDesktop: "Primeira vez aqui? Entenda em 30s"
  },
  es: {
    navXray: "Rayos X",
    missingShort: "Faltan {need}",
    topUpCta: "Completar saldo →",
    collectionEyebrow: "12 energías · 12 caminos para tu año",
    howPill: "¿Cómo funciona?",
    howHeroDesktop: "¿Primera vez aquí? Entiéndelo en 30s"
  },
  en: {
    navXray: "X-Ray",
    missingShort: "Need {need} more",
    topUpCta: "Top up credits →",
    collectionEyebrow: "12 energies · 12 paths for your year",
    howPill: "How it works?",
    howHeroDesktop: "First time here? Understand in 30s"
  },
  fr: {
    navXray: "Rayons X",
    missingShort: "Manque {need}",
    topUpCta: "Compléter le solde →",
    collectionEyebrow: "12 énergies · 12 chemins pour votre année",
    howPill: "Comment ça marche ?",
    howHeroDesktop: "Première visite ? Comprendre en 30s"
  },
  it: {
    navXray: "Raggi X",
    missingShort: "Mancano {need}",
    topUpCta: "Ricarica saldo →",
    collectionEyebrow: "12 energie · 12 percorsi per il tuo anno",
    howPill: "Come funziona?",
    howHeroDesktop: "Prima volta qui? Capisci in 30s"
  }
};

interface HomeIntroLocaleCopy {
  aria: string;
  eyebrow: string;
  h1Start: string;
  h1Accent: string;
  subLead: string;
  subStrong: string;
  subTail: string;
  ctaPrimary: string;
  ctaSecondary: string;
  trust1: string;
  trust2: string;
  trust3: string;
  videoBadge: string;
  soundBadge: string;
  playAria: string;
  videoTitle: string;
  videoSub: string;
  steps: { num: string; title: string; desc: string; to?: string; scrollTarget?: string }[];
}

const HOME_INTRO_COPY: Record<SupportedLocale, HomeIntroLocaleCopy> = {
  pt: {
    aria: "Como o Protocolo Solar funciona em 45 segundos",
    eyebrow: "✦ Revolução Solar · Efemérides Suíças",
    h1Start: "A cidade do seu aniversário",
    h1Accent: "muda o foco do seu ano.",
    subLead: "No minuto exato do seu aniversário, o lugar onde você está ativa uma das",
    subStrong: "12 Casas",
    subTail: "pelos próximos 365 dias — você entende sua cidade atual sem viajar ou compara destinos.",
    ctaPrimary: "Testar grátis no meu último aniversário →",
    ctaSecondary: "Explorar as 12 Casas ↓",
    trust1: "Sem cadastro antes do resultado",
    trust2: "Funciona sem hora exata",
    trust3: "A partir de R$ 19,90",
    videoBadge: "▶ Entenda em 45s com o Theo",
    soundBadge: "Com áudio",
    playAria: "Reproduzir filme explicativo com áudio",
    videoTitle: "Por que o lugar do seu aniversário muda os próximos 12 meses",
    videoSub: "Mapa Natal é fixo · A Revolução Solar muda com a cidade",
    steps: [
      {
        num: "01",
        title: "Valide no seu passado de graça",
        desc: "Coloque onde passou seu último aniversário e comprove se a Casa bate com o que você viveu.",
        to: "/consulta-gratis"
      },
      {
        num: "02",
        title: "Consulte sua cidade, mesmo sem viajar",
        desc: "Já sabe onde vai passar (em casa ou viajando)? Veja a Casa que ativa seu ano ou compare opções.",
        to: "/consultar/cidade"
      },
      {
        num: "03",
        title: "Escolha a energia do próximo ciclo",
        desc: "Veja abaixo os 12 Envelopes — Dinheiro, Amor, Carreira, Rotina ou Conexões — e planeje com clareza.",
        scrollTarget: "casas"
      }
    ]
  },
  es: {
    aria: "Cómo funciona Protocolo Solar en 45 segundos",
    eyebrow: "✦ Revolución Solar · Efemérides Suizas",
    h1Start: "La ciudad de tu cumpleaños",
    h1Accent: "cambia el enfoque de tu año.",
    subLead: "En el minuto exacto de tu cumpleaños, el lugar donde estás activa una de las",
    subStrong: "12 Casas",
    subTail: "durante los próximos 365 días — para aprovechar tu ciudad actual sin viajar o comparar destinos.",
    ctaPrimary: "Probar gratis con mi último cumpleaños →",
    ctaSecondary: "Explorar las 12 Casas ↓",
    trust1: "Sin registro previo para ver el resultado",
    trust2: "Funciona sin hora exacta",
    trust3: "Acceso inmediato",
    videoBadge: "▶ Entiéndelo en 45s con Theo",
    soundBadge: "Con audio",
    playAria: "Reproducir video explicativo con audio",
    videoTitle: "Por qué el lugar de tu cumpleaños cambia tus próximos 12 meses",
    videoSub: "La Carta Natal es fija · La Revolución Solar cambia con la ciudad",
    steps: [
      {
        num: "01",
        title: "Valida tu pasado gratis",
        desc: "Ingresa dónde pasaste tu último cumpleaños y comprueba si la Casa coincide con lo que viviste.",
        to: "/consulta-gratis"
      },
      {
        num: "02",
        title: "Consulta tu ciudad, incluso sin viajar",
        desc: "¿Ya sabes dónde pasarás el día (aunque sea en casa)? Descubre qué Casa activa tu año o compara opciones cercanas.",
        to: "/consultar/cidade"
      },
      {
        num: "03",
        title: "Elige la energía de tu próximo ciclo",
        desc: "Explora abajo los 12 Sobres — Dinero, Amor, Carrera, Rutina o Conexiones — y decide con claridad.",
        scrollTarget: "casas"
      }
    ]
  },
  en: {
    aria: "How Protocolo Solar works in 45 seconds",
    eyebrow: "✦ Solar Return · Swiss Ephemeris",
    h1Start: "Your birthday city",
    h1Accent: "shifts the focus of your year.",
    subLead: "At the exact minute of your birthday, your coordinates activate one of the",
    subStrong: "12 Houses",
    subTail: "for the next 365 days — helping you navigate your home city or compare new destinations.",
    ctaPrimary: "Test my last birthday for free →",
    ctaSecondary: "Explore the 12 Houses ↓",
    trust1: "No signup before seeing your result",
    trust2: "Works without exact birth time",
    trust3: "Instant personalized map",
    videoBadge: "▶ Understand in 45s with Theo",
    soundBadge: "With sound",
    playAria: "Play explainer film with sound",
    videoTitle: "Why your birthday location transforms the next 12 months",
    videoSub: "Your Natal Chart stays fixed · Your Solar Return shifts by city",
    steps: [
      {
        num: "01",
        title: "Validate your past year free",
        desc: "Enter where you spent your last birthday and check if the active House matches what you actually lived.",
        to: "/consulta-gratis"
      },
      {
        num: "02",
        title: "Check your city, no travel required",
        desc: "Already know where you'll be (even at home)? Discover which House leads your year — or compare nearby cities.",
        to: "/consultar/cidade"
      },
      {
        num: "03",
        title: "Pick the focus of your next cycle",
        desc: "Explore the 12 Envelopes below — Money, Love, Career, Routine, or Network — and plan with clarity.",
        scrollTarget: "casas"
      }
    ]
  },
  fr: {
    aria: "Comment fonctionne Protocolo Solar en 45 secondes",
    eyebrow: "✦ Révolution Solaire · Éphémérides Suisses",
    h1Start: "La ville de votre anniversaire",
    h1Accent: "change le cap de votre année.",
    subLead: "À la minute exacte de votre anniversaire, votre position active l'une des",
    subStrong: "12 Maisons",
    subTail: "pour les 365 prochains jours — utile même sans voyager, pour comprendre votre ville actuelle.",
    ctaPrimary: "Tester gratuitement mon dernier anniversaire →",
    ctaSecondary: "Explorer les 12 Maisons ↓",
    trust1: "Sans inscription avant le résultat",
    trust2: "Fonctionne sans heure exacte",
    trust3: "Calcul astronomique instantané",
    videoBadge: "▶ Comprendre en 45s avec Theo",
    soundBadge: "Avec audio",
    playAria: "Lire la vidéo explicative avec le son",
    videoTitle: "Pourquoi le lieu de votre anniversaire transforme vos 12 prochains mois",
    videoSub: "Le Thème Natal est fixe · La Révolution Solaire change selon la ville",
    steps: [
      {
        num: "01",
        title: "Validez votre passé gratuitement",
        desc: "Indiquez où vous avez fêté votre dernier anniversaire et vérifiez si la Maison correspond à votre vécu.",
        to: "/consulta-gratis"
      },
      {
        num: "02",
        title: "Consultez votre ville, même sans partir",
        desc: "Vous restez chez vous ? Découvrez quelle Maison gouverne votre année ou comparez des villes proches.",
        to: "/consultar/cidade"
      },
      {
        num: "03",
        title: "Choisissez l'énergie du prochain cycle",
        desc: "Découvrez ci-dessous les 12 Enveloppes — Argent, Amour, Carrière, Routine ou Réseau.",
        scrollTarget: "casas"
      }
    ]
  },
  it: {
    aria: "Come funziona Protocolo Solar in 45 secondi",
    eyebrow: "✦ Rivoluzione Solare · Effemeridi Svizzere",
    h1Start: "La città del tuo compleanno",
    h1Accent: "cambia il focus del tuo anno.",
    subLead: "Nel minuto esatto del tuo compleanno, il luogo in cui ti trovi attiva una delle",
    subStrong: "12 Case",
    subTail: "per i prossimi 365 giorni — utile anche senza viaggiare, già nella tua città attuale.",
    ctaPrimary: "Prova gratis col mio ultimo compleanno →",
    ctaSecondary: "Esplora le 12 Case ↓",
    trust1: "Senza registrazione prima del risultato",
    trust2: "Funziona senza ora esatta",
    trust3: "Calcolo astronomico immediato",
    videoBadge: "▶ Capisci in 45s con Theo",
    soundBadge: "Con audio",
    playAria: "Riproduci il video esplicativo con audio",
    videoTitle: "Perché il luogo del tuo compleanno cambia i prossimi 12 mesi",
    videoSub: "Il Tema Natale è fisso · La Rivoluzione Solare cambia con la città",
    steps: [
      {
        num: "01",
        title: "Verifica il tuo passato gratis",
        desc: "Inserisci dove hai passato l'ultimo compleanno e controlla se la Casa coincide con ciò che hai vissuto.",
        to: "/consulta-gratis"
      },
      {
        num: "02",
        title: "Consulta la tua città, senza viaggiare",
        desc: "Sai già dove sarai (anche a casa)? Scopri quale Casa attiva il tuo anno o confronta città vicine.",
        to: "/consultar/cidade"
      },
      {
        num: "03",
        title: "Scegli l'energia del prossimo ciclo",
        desc: "Esplora qui sotto le 12 Buste — Denaro, Amore, Carriera, Routine o Rete — con chiarezza.",
        scrollTarget: "casas"
      }
    ]
  }
};

export default function HomeV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { setLocale } = useI18n();
  const { locale, ready, ui, home3d } = useLocalizedData();
  const fmt = formatUiTemplate;
  const extra = HOME_EXTRA_LOCALE[locale] || HOME_EXTRA_LOCALE.pt;
  const intro = HOME_INTRO_COPY[locale] || HOME_INTRO_COPY.pt;
  const introVideoRef = useRef<HTMLVideoElement>(null);
  const [introFilmStarted, setIntroFilmStarted] = useState(false);

  const handleLocaleSelect = (next: SupportedLocale) => {
    setLocale(next);
    const { locale: activePrefix, strippedPath } = extractLocaleFromPath(location.pathname);
    if (activePrefix) {
      const targetPath = `/${next}${strippedPath === "/" ? "" : strippedPath}`;
      navigate(`${targetPath}${location.search}${location.hash}`, { replace: true });
    }
  };

  const startIntroFilm = () => {
    setIntroFilmStarted(true);
    requestAnimationFrame(() => {
      const v = introVideoRef.current;
      if (!v) return;
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    });
  };
  const { user, profile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { getCost } = usePricing();
  const availableCredits = profile?.credits ?? 0;
  const houseCost = getCost("cost_house_1", 1);
  const fullMapCost = getCost("cost_full_map", 7);
  const combo3Cost = houseCost * 3;
  const hasCreditsMode = Boolean(user && (availableCredits > 0 || isAdmin));

  const [homePkg, setHomePkg] = useState<"single" | "3" | "full">("3");
  const [homeHouseId, setHomeHouseId] = useState(1);

  const authStateRef = useRef({
    credits: availableCredits,
    isAdmin,
    houseCost,
    combo3Cost,
    fullMapCost,
    hasCreditsMode,
    locale,
    ui,
    extra
  });
  authStateRef.current = {
    credits: availableCredits,
    isAdmin,
    houseCost,
    combo3Cost,
    fullMapCost,
    hasCreditsMode,
    locale,
    ui,
    extra
  };

  const [menuSheetOpen, setMenuSheetOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  useEffect(() => {
    document.title = ui.home.pageTitle;
  }, [ui.home.pageTitle]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const cleanup = mountHome3D(root, {
      home3d,
      ui,
      onOpenHouse: (houseId) => navigate(`/casas/${houseId}`),
      onOpenFreeAudit: () => navigate("/consulta-gratis"),
      onBuilderChange: (pkg, houseId) => {
        setHomePkg(pkg);
        setHomeHouseId(houseId || 1);
      },
      getCreditsTierOverride: (pkg, houseId) => {
        const st = authStateRef.current;
        if (!st.hasCreditsMode) return null;
        const needed = pkg === "single" ? st.houseCost : pkg === "full" ? st.fullMapCost : st.combo3Cost;
        const canCover = st.isAdmin || st.credits >= needed;
        const codeStr = String(houseId || 1).padStart(2, "0");
        const cs = st.ui.creditsStage;
        return {
          creditPill:
            pkg === "single"
              ? fmt(st.ui.home.tierOverrideSinglePill, { cost: st.houseCost })
              : pkg === "full"
                ? fmt(st.ui.home.tierOverrideFullPill, { cost: st.fullMapCost })
                : fmt(st.ui.home.tierOverride3Pill, { cost: st.combo3Cost }),
          savePill: st.isAdmin
            ? st.ui.common.adminMode
            : canCover
              ? fmt(cs.balanceRemaining, { left: formatCredits(st.credits - needed, st.locale) })
              : fmt(st.extra.missingShort, { need: formatCredits(needed - st.credits, st.locale) }),
          title:
            pkg === "single"
              ? fmt(st.ui.home.tierOverrideSingleTitle, { code: codeStr })
              : pkg === "full"
                ? st.ui.home.tierOverrideFullTitle
                : st.ui.home.tierOverride3Title,
          cta: canCover
            ? pkg === "single"
              ? fmt(st.ui.home.tierOverrideSingleCta, { code: codeStr })
              : pkg === "full"
                ? st.ui.home.tierOverrideFullCta
                : cs.creditsMode.combo3Cta
            : st.extra.topUpCta
        };
      },
      onBuyPackage: (pkg, houseId = 1) => {
        const st = authStateRef.current;
        const needed = pkg === "single" ? st.houseCost : pkg === "full" ? st.fullMapCost : st.combo3Cost;
        const tierParam = pkg === "single" ? "single" : pkg === "full" ? "full_map" : "combo3";
        if (st.hasCreditsMode && (st.isAdmin || st.credits >= needed)) {
          navigate(`/consultar?mode=house&house=${houseId}&tier=${tierParam}`);
          return;
        }
        const returnTo = st.hasCreditsMode
          ? `&returnTo=${encodeURIComponent(`/consultar?mode=house&house=${houseId}&tier=${tierParam}`)}`
          : "";
        navigate(`/creditos?pkg=${pkg}${returnTo}`);
      }
    });

    return cleanup;
  }, [navigate, locale, ready, home3d, ui]);

  // Scroll cleanly to hash anchor (e.g. /#colecao when returning from /casas/:id)
  useEffect(() => {
    const rawHash = location.hash || (typeof window !== "undefined" ? window.location.hash : "");
    const hashId = rawHash ? rawHash.replace(/^#/, "") : "";
    if (!hashId) return;
    const scrollToTarget = () => {
      const targetEl = document.getElementById(hashId);
      if (targetEl) {
        const navH = document.getElementById("nav")?.getBoundingClientRect().height || 80;
        const offset = hashId === "casas" || hashId === "inside" ? 0 : navH;
        const y = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - offset);
        if (y > 0) window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
      }
    };
    window.addEventListener("ps:home3d-ready", scrollToTarget);
    const t1 = window.setTimeout(scrollToTarget, 160);
    const t2 = window.setTimeout(scrollToTarget, 550);
    const t3 = window.setTimeout(scrollToTarget, 1000);
    return () => {
      window.removeEventListener("ps:home3d-ready", scrollToTarget);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [location.hash, location.key, ready]);

  const selectedCostCredits =
    homePkg === "single" ? houseCost : homePkg === "full" ? fullMapCost : combo3Cost;
  const canCoverSelected = isAdmin || availableCredits >= selectedCostCredits;

  useEffect(() => {
    const btn = document.getElementById("tierBuyBtn");
    const creditPill = document.getElementById("tierCreditPill");
    const savePill = document.getElementById("tierSavePill");
    const titleEl = document.getElementById("tierTitle");
    if (!btn) return;
    if (hasCreditsMode) {
      const codeStr = String(homeHouseId).padStart(2, "0");
      if (creditPill) {
        creditPill.textContent =
          homePkg === "single"
            ? fmt(ui.home.tierOverrideSinglePill, { cost: houseCost })
            : homePkg === "full"
              ? fmt(ui.home.tierOverrideFullPill, { cost: fullMapCost })
              : fmt(ui.home.tierOverride3Pill, { cost: combo3Cost });
      }
      if (savePill) {
        savePill.textContent = isAdmin
          ? ui.common.adminMode
          : canCoverSelected
            ? fmt(ui.creditsStage.balanceRemaining, { left: formatCredits(availableCredits - selectedCostCredits, locale) })
            : fmt(extra.missingShort, { need: formatCredits(selectedCostCredits - availableCredits, locale) });
      }
      if (titleEl) {
        titleEl.textContent =
          homePkg === "single"
            ? fmt(ui.home.tierOverrideSingleTitle, { code: codeStr })
            : homePkg === "full"
              ? ui.home.tierOverrideFullTitle
              : ui.home.tierOverride3Title;
      }
      btn.textContent = canCoverSelected
        ? homePkg === "single"
          ? fmt(ui.home.tierOverrideSingleCta, { code: codeStr })
          : homePkg === "full"
            ? ui.home.tierOverrideFullCta
            : ui.creditsStage.creditsMode.combo3Cta
        : extra.topUpCta;
    }
  }, [hasCreditsMode, availableCredits, isAdmin, homePkg, homeHouseId, houseCost, combo3Cost, fullMapCost, selectedCostCredits, canCoverSelected, locale, ui, extra]);

  const firstHouse = home3d.houses[0];
  const firstStep = home3d.steps["1"]?.[0];

  return (
    <div className="v2-home3d" key={`${locale}-${ready ? "ready" : "loading"}`} ref={rootRef}>
      <canvas id="gl" aria-hidden="true" />

      {/* Persistent Navigation (Desktop top pill + Mobile WhatsApp-style fixed iOS Bottom Tab Bar) */}
      <nav id="nav" aria-label={ui.home.navAria}>
        <a
          className="brand"
          href="#explicacao"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.5" stroke="#C9A227" strokeWidth="1.3" />
              <path d="M12 4.5 Q12 12 19.5 12 Q12 12 12 19.5 Q12 12 4.5 12 Q12 12 12 4.5Z" fill="#C9A227" />
            </svg>
          </span>
          <span className="brand-name">{ui.common.brand}</span>
        </a>

        <div className="nav-pill" id="navPill">
          <div className="nav-hi" id="navHi" />
          <a href="#casas" data-sec="casas" className="active">
            <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
            <span>{ui.chrome.navHome}</span>
          </a>
          <a href="#inside" data-sec="inside">
            <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            <span>{extra.navXray}</span>
          </a>
          <a href="#colecao" data-sec="colecao">
            <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>{ui.chrome.navHouses}</span>
          </a>
          <a href="#ciclo" data-sec="ciclo">
            <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="M2 10h20" />
            </svg>
            <span>{ui.chrome.navCredits}</span>
          </a>
          <Link
            to="/como-funciona"
            className="nav-guide-btn"
            style={{ textDecoration: "none" }}
          >
            <span>{ui.chrome.footerHowItWorks}</span>
          </Link>
          <Link
            to="/consultar"
            className={user ? "v2-nav-consultar-dup" : undefined}
            style={{ fontWeight: 800 }}
          >
            <svg className="nav-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            <span>{ui.chrome.navConsult}</span>
          </Link>
        </div>

        <div className="nav-actions">
          <select
            aria-label={ui.chrome.langAria}
            className="v2-lang-select"
            value={locale}
            onChange={(e) => handleLocaleSelect(e.target.value as SupportedLocale)}
          >
            {LOCALES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>

          {user ? (
            <>
              <Link
                className="chip-btn v2-nav-account-chip"
                to="/perfil"
                title={
                  availableCredits > 0
                    ? fmt(ui.chrome.creditsAvailableTitle, { credits: formatCredits(availableCredits, locale) })
                    : ui.chrome.navAccount
                }
                aria-label={ui.chrome.navAccount}
                style={{ textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
              >
                <span className="v2-nav-profile-ico" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
                  </svg>
                </span>
                <span className="v2-nav-account-lbl">{ui.chrome.navAccount}</span>
                {availableCredits > 0 && (
                  <>
                    <span className="v2-nav-account-divider" aria-hidden="true" />
                    <span className="v2-nav-credits-inline">
                      <SolarCoin size={14} />
                      <span>{availableCredits}</span>
                    </span>
                  </>
                )}
              </Link>
              <Link
                className="chip-btn chip-cta v2-nav-cta-desktop-only"
                to="/consultar"
                style={{ textDecoration: "none" }}
              >
                {ui.chrome.navConsult}
              </Link>
            </>
          ) : (
            <>
              <Link className="chip-btn v2-nav-account-chip" to="/entrar" style={{ textDecoration: "none" }}>
                {ui.chrome.navSignIn}
              </Link>
              <button className="chip-btn chip-cta v2-nav-cta-desktop-only" id="navPastCta" type="button">
                {ui.chrome.navFree}
              </button>
            </>
          )}
          <button
            type="button"
            className="v2-nav-plus-mobile"
            onClick={() => setMenuSheetOpen(true)}
            aria-label={locale === "en" ? "Open full menu" : locale === "es" ? "Abrir menú completo" : locale === "fr" ? "Ouvrir le menu complet" : locale === "it" ? "Apri il menu completo" : "Abrir menu completo"}
            aria-expanded={menuSheetOpen}
            aria-haspopup="dialog"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
      </nav>

      {/* DOBRA 1 · EXPLICAÇÃO EDITORIAL CLARA + VÍDEO ÚNICO DO THEO (MIROFISH + PESQUISA GLOBAL) */}
      <section id="explicacao" className="v2-intro-fold" aria-label={intro.aria}>
        <div className="v2-intro-rail">
          <div className="v2-intro-grid">
            <div>
              <span className="v2-intro-eyebrow">{intro.eyebrow}</span>
              <h1 className="v2-intro-h1">
                {intro.h1Start} <span>{intro.h1Accent}</span>
              </h1>
              <p className="v2-intro-sub">
                {intro.subLead} <strong>{intro.subStrong}</strong> {intro.subTail}
              </p>

              <div className="v2-intro-ctas">
                <Link to="/consulta-gratis" className="specular-btn v2-intro-btn-gold">
                  {intro.ctaPrimary}
                </Link>
                <button
                  type="button"
                  data-scroll-target="colecao"
                  className="v2-intro-btn-ghost"
                >
                  {intro.ctaSecondary}
                </button>
              </div>

              <div className="v2-intro-trust">
                <span>{intro.trust1}</span>
                <span>{intro.trust2}</span>
                <span>{intro.trust3}</span>
              </div>
            </div>

            <div>
              <div className="v2-intro-player-frame">
                <div className="v2-intro-player">
                  <video
                    ref={introVideoRef}
                    src="/videos/v3/filme-protocolo-16x9.mp4"
                    poster="/videos/v3/filme-protocolo-16x9-v3-poster.jpg"
                    controls={introFilmStarted}
                    playsInline
                    preload="metadata"
                    onPlay={() => setIntroFilmStarted(true)}
                  />
                  {!introFilmStarted && (
                    <button
                      type="button"
                      className="v2-intro-play-overlay"
                      onClick={startIntroFilm}
                      aria-label={intro.playAria}
                    >
                      <div className="v2-intro-play-top">
                        <span className="v2-intro-play-badge">{intro.videoBadge}</span>
                        <span className="v2-intro-play-badge sound">{intro.soundBadge}</span>
                      </div>
                      <div className="v2-intro-play-center">
                        <span className="v2-intro-play-orb" aria-hidden="true">▶</span>
                      </div>
                      <div aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="v2-intro-steps">
            {intro.steps.map((st) =>
              st.to ? (
                <Link key={st.num} to={st.to} className="v2-intro-step">
                  <div className="v2-intro-step-head">
                    <span className="v2-intro-step-num">{st.num}</span>
                    <h3>{st.title} <span aria-hidden="true" className="v2-intro-step-arr">→</span></h3>
                  </div>
                  <p>{st.desc}</p>
                </Link>
              ) : (
                <button
                  key={st.num}
                  type="button"
                  data-scroll-target={st.scrollTarget}
                  className="v2-intro-step"
                >
                  <div className="v2-intro-step-head">
                    <span className="v2-intro-step-num">{st.num}</span>
                    <h3>{st.title} <span aria-hidden="true" className="v2-intro-step-arr">↓</span></h3>
                  </div>
                  <p>{st.desc}</p>
                </button>
              )
            )}
          </div>
        </div>
      </section>

      {/* SECTION 1: HERO 3D ENVELOPES ARC */}
      <section id="casas" aria-label={ui.home.heroShowcaseAria}>
        <div className="reveal" id="revealLayer" />
        <div className="rings" id="rings" />
        <div className="star-layer" id="starLayer" aria-hidden="true" />

        <div className="arc-hit" id="arcHit" aria-label={ui.home.dragEnvelopesAria} />
        <div className="fallback-hero" id="fallbackHero">
          <img id="fallbackImg" alt={ui.home.envelopeImgAlt} />
        </div>

        <div id="count" aria-hidden="true">01</div>

        <button id="autoBtn" type="button" aria-pressed="true" aria-label={ui.home.autoplayAria}>
          <span className="auto-ring" id="autoIcon">
            <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
              <rect x="2" y="1.5" width="2.8" height="9" rx="1" />
              <rect x="7.2" y="1.5" width="2.8" height="9" rx="1" />
            </svg>
          </span>
          <span className="auto-lbl">Autoplay</span>
        </button>

        <div className="hero-bottom">
          <div className="hero-controls-row" id="heroControls">
            <button className="circle-arrow" id="prevBtn" type="button" aria-label={ui.home.prevHouseAria}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </svg>
            </button>
            <button className="hero-trailer-pill" id="heroTrailerBtn" type="button">
              <span id="heroTrailerDot">↓</span>
              <span id="heroTrailerLbl">{fmt(ui.home.viewXrayHouse, { code: "01" })}</span>
            </button>
            <button className="circle-arrow" id="nextBtn" type="button" aria-label={ui.home.nextHouseAria}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          </div>
          <h2 id="title" aria-live="polite">{firstHouse?.title || "Autonomia & Novo Começo"}</h2>
          <p id="heroHook">{firstHouse?.hook || "Para tomar decisões por conta própria e resgatar a coragem."}</p>
          <div className="v2-hero-desktop-guide-wrap">
            <button
              type="button"
              className="v2-hero-desktop-guide"
              onClick={() => setGuideOpen(true)}
              aria-haspopup="dialog"
            >
              <span className="v2-guide-q" aria-hidden="true">?</span>
              <span>{extra.howHeroDesktop}</span>
            </button>
          </div>
          <div className="v2-hero-mobile-cta" style={{ display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 10, padding: "0 16px", maxWidth: "100%", pointerEvents: "auto" }}>
            <Link
              to="/consultar"
              className="chip-btn chip-cta"
              style={{ textDecoration: "none", padding: "0 15px", height: 38, fontSize: 12 }}
            >
              {ui.home.heroCtaConsult}
            </Link>
            <Link
              to="/como-funciona"
              className="chip-btn v2-hero-guide-mobile"
              style={{ textDecoration: "none", padding: "0 12px 0 9px", height: 38, fontSize: 12, gap: 6 }}
            >
              <span className="v2-guide-q" aria-hidden="true">?</span>
              <span>{extra.howPill}</span>
            </Link>
          </div>
          <div className="house-dots" id="houseDots" aria-label={ui.home.dotsAria} />
        </div>
      </section>

      {/* SECTION 2: PINNED INSIDE / 180° FLIP + SLIDING TICKET */}
      <section id="inside" aria-label={ui.home.insideAria}>
        <div className="pin">
          <div className="in-dark" id="inDark" />
          <div className="in-back-frame" id="inBackFrame">
            <div className="in-num" id="inNum">01</div>
            <div id="inBar" />
          </div>
        </div>
      </section>

      {/* Fixed overlay for Section 2 front typography & storm (above #gl canvas) */}
      <div id="inFront" aria-hidden="true">
        <div className="in-front-frame" id="inFrontFrame">
          <h2 className="in-head" id="inHead">
            {firstStep?.head || "AUTONOMIA"}
          </h2>
          <div className="in-cta-wrap">
            <button className="in-cta" id="inPrimaryBtn" type="button">{ui.home.step02Next}</button>
          </div>
          <div className="in-steps" id="inSteps">
            <button className="step-btn active" data-step="0" type="button" title={ui.home.stepBtn1Title}>01</button>
            <button className="step-btn" data-step="1" type="button" title={ui.home.stepBtn2Title}>02</button>
            <button className="step-btn" data-step="2" type="button" title={ui.home.stepBtn3Title}>03</button>
            <button className="step-btn" data-step="3" type="button" title={ui.home.stepBtn4Title}>04</button>
          </div>
          <div className="in-cap" id="inCap">
            <span className="in-cap-label">{firstStep?.label || ui.home.step1CaptionLabel}</span>
            {firstStep?.text || firstHouse?.forWho}
          </div>
        </div>
        <div className="storm-layer" id="stormLayer" />
      </div>

      {/* SECTION 3: COLEÇÃO DAS 12 CASAS */}
      <section id="colecao" aria-label={ui.home.collectionAria}>
        <div className="sec-head">
          <div>
            <div className="sec-eyebrow">{extra.collectionEyebrow}</div>
            <h2 className="sec-title">
              {ui.home.collectionTitleLine1}<br />{ui.home.collectionTitleLine2}
            </h2>
          </div>
          <p className="sec-caption">
            {ui.home.collectionSub}
          </p>
        </div>
        <div className="cards-grid" id="cardsGrid" />
      </section>

      {/* DEDICATED HIGH-CONTRAST FREE CONSULTATION BAND */}
      <section id="freeBand" aria-label={ui.home.freeBandAria}>
        <div className="free-band-wrap">
          <div className="free-band-left">
            <img className="free-globe" src="/earth-master.png" alt="Terra Orbital" />
            <div>
              <span className="free-kicker">{ui.home.freeBandKicker}</span>
              <h2 className="free-band-title">
                <GradientText
                  colors={["#FFF6D8", "#F5D993", "#E6A94C", "#FFD479"]}
                  animationSpeed={7}
                  variant="flow"
                  glow={0.28}
                >
                  {ui.home.freeBandTitle}
                </GradientText>
              </h2>
              <p className="free-band-sub">
                {ui.home.freeBandSub}
              </p>
            </div>
          </div>
          <button className="specular-btn" id="pastStripBtn" type="button">
            {ui.home.freeBandCta}
          </button>
        </div>
      </section>

      {/* SECTION 4: CRÉDITOS PROTOCOLO SOLAR */}
      <section id="ciclo" data-pkg="combo3" aria-label={ui.home.cicloAria}>
        <div className="aura-blob b1" aria-hidden="true" />
        <div className="aura-blob b2" aria-hidden="true" />

        <div className="builder-wrap">
          <div className="plans-head">
            <div className="sec-eyebrow" style={{ color: "rgba(16,22,34,0.72)" }}>
              {hasCreditsMode
                ? fmt(ui.home.creditsAvailableEyebrow, {
                    status: isAdmin
                      ? ui.common.adminMode
                      : fmt(ui.home.creditsCountInAccount, { count: availableCredits })
                  })
                : ui.creditsStage.buyMode.singleBadge + " · " + ui.home.oneTimePayment}
            </div>
            <h2 className="builder-title">
              {hasCreditsMode ? ui.home.creditsUseBalanceTitle : (V2_UI[locale] || V2_UI.pt).creditsTitle}
            </h2>
            <p className="builder-sub">
              {hasCreditsMode
                ? fmt(ui.home.creditsUseBalanceSub, {
                    amount: isAdmin
                      ? ui.home.creditsReleasedWord
                      : fmt(ui.home.creditsCountParens, { count: availableCredits })
                  })
                : ui.home.creditsBuySub}
            </p>
            <div className="picked-house-pill" id="pickedHousePill">
              <span className="picked-house-dot" id="pickedHouseDot" />
              <span id="pickedHouseText">{ui.home.pickedHouseLabel}</span>
            </div>
          </div>

          <div className="tier-seg-wrap">
            <div className="tier-seg" id="tierSeg" role="tablist" aria-label={hasCreditsMode ? ui.home.chooseHousesAria : ui.home.chooseCreditsAria}>
              <div className="tier-thumb" id="tierThumb" />
              <button className="tier-seg-btn" data-pkg="single" data-idx="0" type="button" role="tab">
                {hasCreditsMode ? ui.home.tab1House : ui.home.tab1Credit}
              </button>
              <button className="tier-seg-btn active" data-pkg="combo3" data-idx="1" type="button" role="tab">
                {hasCreditsMode ? ui.home.tab3Houses : ui.home.tab3CreditsStar}
              </button>
              <button className="tier-seg-btn" data-pkg="full12" data-idx="2" type="button" role="tab">
                {ui.home.tabMap12}
              </button>
            </div>
          </div>

          <div className="pricing-stage" id="pricingStage">
            <div className="morph-deck" id="morphDeck">
              <span className="morph-deck-badge" id="morphDeckBadge" />
            </div>

            <div className="tier-info">
              <div className="tier-meta-row">
                <span className="tier-credit-pill" id="tierCreditPill">{ui.home.tiersBuy.combo3.creditPill}</span>
                <span className="tier-save-pill" id="tierSavePill">{ui.home.tiersBuy.combo3.savePill}</span>
              </div>
              <h3 className="tier-title" id="tierTitle">{ui.home.tiersBuy.combo3.title}</h3>
              {hasCreditsMode && (
                <div style={{ margin: "10px 0 14px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                  <SolarCoin size={30} />
                  <span style={{ fontSize: "clamp(34px, 4vw, 48px)", fontWeight: 900, letterSpacing: "-0.04em", color: "#101622", lineHeight: 1 }}>
                    {isAdmin ? "0" : selectedCostCredits}
                  </span>
                  <span style={{ fontSize: 15, fontWeight: 800, color: "#101622" }}>
                    {isAdmin
                      ? ui.home.adminNoDeduction
                      : selectedCostCredits === 1
                        ? ui.home.balanceCreditSingular
                        : ui.home.balanceCreditPlural}
                  </span>
                </div>
              )}
              <div className="odo-row" style={hasCreditsMode ? { display: "none" } : undefined}>
                <div className="odo-price" aria-label={ui.home.planPriceAria}>
                  <span className="odo-prefix">R$</span>
                  <span className="odo-slot">
                    <span className="odo-strip" id="odoTens">
                      <span>1</span>
                      <span>4</span>
                      <span>9</span>
                    </span>
                  </span>
                  <span className="odo-slot">
                    <span className="odo-strip" id="odoOnes">
                      <span>9</span>
                      <span>9</span>
                      <span>9</span>
                    </span>
                  </span>
                  <span>,90</span>
                </div>
                <span className="odo-once">{ui.home.oneTimePayment}</span>
              </div>
              <ul className="tier-bullets" id="tierBullets" />
              <button className="specular-btn tier-spec-cta" id="tierBuyBtn" type="button">
                {ui.home.tiersBuy.combo3.cta}
              </button>
            </div>
          </div>

          <p className="compliance-note">
            {ui.home.complianceFull}
          </p>
        </div>
      </section>

      {/* COHESIVE HOUSE-COLORED MODAL */}
      <div className="drawer-backdrop" id="drawerBackdrop" role="dialog" aria-modal="true" aria-labelledby="drawerTitle">
        <div className="drawer" id="drawerCard">
          <div className="drawer-head">
            <div>
              <div className="drawer-eyebrow" id="drawerEyebrow">{fmt(ui.home.drawerEyebrow, { code: "01", element: ui.common.elements.Fogo })}</div>
              <h3 className="drawer-title" id="drawerTitle">{firstHouse?.title || "Autonomia & Novo Começo"}</h3>
              <p className="drawer-sub" id="drawerSub">{firstStep?.head}</p>
            </div>
            <button className="drawer-close" id="drawerClose" type="button" aria-label={ui.home.closeDetailsAria}>×</button>
          </div>
          <div className="drawer-media" id="drawerMedia" />
          <div className="drawer-pillars" id="drawerPillars" />
          <div className="drawer-note">
            <strong>{ui.home.drawerNoteStrong}</strong> {ui.home.drawerNoteBody}
          </div>
          <div className="drawer-actions">
            <button className="gold-btn" id="drawerPickBtn" type="button">{ui.home.drawerPickBtn}</button>
            <button className="drawer-secondary" id="drawerPastBtn" type="button">{ui.home.drawerPastBtn}</button>
          </div>
        </div>
      </div>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
      <V2MenuSheet open={menuSheetOpen} onClose={() => setMenuSheetOpen(false)} />
      <SolarQuickGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {/* Hidden video elements for Three.js VideoTexture */}
      <video id="vid1" src="/v2-assets/casa-01.mp4" muted loop playsInline preload="metadata" crossOrigin="anonymous" style={{ display: "none" }} />
      <video id="vid2" src="/v2-assets/casa-02.mp4" muted loop playsInline preload="metadata" crossOrigin="anonymous" style={{ display: "none" }} />
    </div>
  );
}
