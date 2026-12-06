import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useI18n, type SupportedLocale } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePricing } from "@/hooks/usePricing";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import GradientText from "../components/reactbits/GradientText";
import { V2_UI } from "../data/housesV2";
import { V2Footer, V2IosTabBar, V2MenuSheet } from "../components/V2Chrome";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { mountHome3D } from "../components/mountHome3D";
import { SolarChameleonPill } from "../components/SolarChameleonPill";
import { useSolarIdentity } from "../context/SolarIdentityContext";
import "../styles/home3d.css";

const LOCALES: { code: SupportedLocale; label: string }[] = [
  { code: "pt", label: "PT" },
  { code: "es", label: "ES" },
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
  { code: "it", label: "IT" }
];

const HOME_EXTRA_LOCALE: Record<SupportedLocale, { navXray: string; missingShort: string; topUpCta: string; collectionEyebrow: string; inMapBadge: string }> = {
  pt: { navXray: "Raio-X", missingShort: "Faltam {need}", topUpCta: "Completar saldo →", collectionEyebrow: "12 energias · 12 caminhos pro seu ano", inMapBadge: "✦ No seu mapa" },
  es: { navXray: "Rayos X", missingShort: "Faltan {need}", topUpCta: "Completar saldo →", collectionEyebrow: "12 energías · 12 caminos para tu año", inMapBadge: "✦ En tu mapa" },
  en: { navXray: "X-Ray", missingShort: "Need {need} more", topUpCta: "Top up credits →", collectionEyebrow: "12 energies · 12 paths for your year", inMapBadge: "✦ In your map" },
  fr: { navXray: "Rayons X", missingShort: "Manque {need}", topUpCta: "Compléter le solde →", collectionEyebrow: "12 énergies · 12 chemins pour votre année", inMapBadge: "✦ Dans votre carte" },
  it: { navXray: "Raggi X", missingShort: "Mancano {need}", topUpCta: "Ricarica saldo →", collectionEyebrow: "12 energie · 12 percorsi per il tuo anno", inMapBadge: "✦ Nella tua mappa" }
};

export default function HomeV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { setLocale } = useI18n();
  const { locale, ready, ui, home3d } = useLocalizedData();
  const fmt = formatUiTemplate;
  const extra = HOME_EXTRA_LOCALE[locale] || HOME_EXTRA_LOCALE.pt;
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
  const [activeHouseId, setActiveHouseId] = useState(1);
  const { preferredFocus, recommendedHouseId, unlockedHouseIds } = useSolarIdentity();
  const initialHouseIdRef = useRef<number | undefined>(preferredFocus ? recommendedHouseId : undefined);
  if (!initialHouseIdRef.current && preferredFocus && recommendedHouseId > 1) {
    initialHouseIdRef.current = recommendedHouseId;
  }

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

  useEffect(() => {
    document.title = ui.home.pageTitle;
  }, [ui.home.pageTitle]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const cleanup = mountHome3D(root, {
      home3d,
      ui,
      initialHouseId: initialHouseIdRef.current,
      onActiveHouseChange: (houseId) => setActiveHouseId(houseId),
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
        const y = Math.max(0, targetEl.getBoundingClientRect().top + window.scrollY - 68);
        if (y > 0) window.scrollTo({ top: y, behavior: "auto" });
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

  // Mark unlocked houses in 3D dots & #colecao grid cleanly (never overlapping envelope artwork)
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const unlockedSet = new Set(unlockedHouseIds);
    const applyMarks = () => {
      const dots = root.querySelectorAll<HTMLElement>("#houseDots .h-dot");
      dots.forEach((dot, idx) => {
        dot.classList.toggle("is-in-map", unlockedSet.has(idx + 1));
      });
      const cards = root.querySelectorAll<HTMLElement>("#cardsGrid .h-card");
      cards.forEach((card) => {
        const idx = Number(card.dataset.houseIdx ?? -1);
        const isUnlocked = idx >= 0 && unlockedSet.has(idx + 1);
        card.classList.toggle("is-in-map", isUnlocked);
        // Remove any legacy floating badge over artwork
        card.querySelector(".h-card-map-badge")?.remove();
        // Clean inline tag in desktop actions row (never touching envelope image)
        const actions = card.querySelector(".h-card-actions");
        const existingInline = actions?.querySelector(".h-card-in-map-inline");
        if (actions) {
          if (isUnlocked && !existingInline) {
            const tag = document.createElement("span");
            tag.className = "h-card-in-map-inline";
            tag.textContent = extra.inMapBadge;
            actions.appendChild(tag);
          } else if (!isUnlocked && existingInline) {
            existingInline.remove();
          } else if (isUnlocked && existingInline) {
            existingInline.textContent = extra.inMapBadge;
          }
        }
      });
    };
    applyMarks();
    const t = window.setTimeout(applyMarks, 350);
    return () => window.clearTimeout(t);
  }, [unlockedHouseIds, extra.inMapBadge, locale, ready]);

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
        <a className="brand" href="#casas">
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
            onChange={(e) => setLocale(e.target.value as SupportedLocale)}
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
            aria-label="Abrir menu completo"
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

      {/* SECTION 1: HERO 3D ENVELOPES ARC */}
      <section id="casas" aria-label={ui.home.heroShowcaseAria}>
        <SolarChameleonPill
          variant="home-floating"
          activeHouseId={activeHouseId}
          onTuned={(houseId) => {
            window.dispatchEvent(new CustomEvent("ps:home-go-house", { detail: { houseId, dur: 780 } }));
          }}
        />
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
          <h1 id="title" aria-live="polite">{firstHouse?.title || "Autonomia & Novo Começo"}</h1>
          <p id="heroHook">{firstHouse?.hook || "Para tomar decisões por conta própria e resgatar a coragem."}</p>
          <div className="v2-hero-mobile-cta" style={{ display: "flex", justifyContent: "center", marginTop: 10, pointerEvents: "auto" }}>
            <Link
              to="/consultar"
              className="chip-btn chip-cta"
              style={{ textDecoration: "none", padding: "0 22px", height: 40, fontSize: 13 }}
            >
              {ui.home.heroCtaConsult}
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

      {/* Hidden video elements for Three.js VideoTexture */}
      <video id="vid1" src="/v2-assets/casa-01.mp4" muted loop playsInline preload="metadata" crossOrigin="anonymous" style={{ display: "none" }} />
      <video id="vid2" src="/v2-assets/casa-02.mp4" muted loop playsInline preload="metadata" crossOrigin="anonymous" style={{ display: "none" }} />
    </div>
  );
}
