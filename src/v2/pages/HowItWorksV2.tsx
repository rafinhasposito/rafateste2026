import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import GooeyNav from "../components/reactbits/GooeyNav";
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  Globe2,
  Home,
  MapPin,
  Plane,
  Play,
  RotateCw,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useSolarScrollReveal } from "../components/SolarMotion";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
import { useLocalizedData } from "@/i18n/dataLoader";
import { getCityMysteryEnvelopeDataUrl, getEnvelopeDataUrl } from "../components/envelopeCanvas";
import DepthCard from "../components/reactbits/DepthCard";
import PixelCard from "../components/reactbits/PixelCard";
import BorderGlow from "../components/reactbits/BorderGlow";
import SolarBadgeParallaxCarousel, { type ParallaxBadgeSlide } from "../components/SolarBadgeParallaxCarousel";
import SolarSignalMap from "../components/SolarSignalMap";
import { useSolarIdentity } from "../context/SolarIdentityContext";
import { HOW_IT_WORKS_COPY } from "../i18n/howItWorksCopy";
import "../v2.css";
import "./HowItWorksV2.css";

interface CityDemoScenario {
  id: string;
  city: string;
  country: string;
  badge: string;
  coords: string;
  houseId: number;
  angleDeg: number;
  video: string;
  poster: string;
  headline: string;
  summary: string;
  realLife: string;
  chips: string[];
}

const CITY_SCENARIO_MEDIA: Record<
  string,
  { coords: string; houseId: number; angleDeg: number; video: string; poster: string }
> = {
  zurique: {
    coords: "47.37°N · 8.54°E",
    houseId: 2,
    angleDeg: 148,
    video: "/videos/v3/theo-zurique-v3.mp4",
    poster: "/videos/v3/theo-zurique-v3-poster.jpg",
  },
  paris: {
    coords: "48.86°N · 2.35°E",
    houseId: 9,
    angleDeg: 212,
    video: "/videos/v3/theo-paris-v3.mp4",
    poster: "/videos/v3/theo-paris-v3-poster.jpg",
  },
  roma: {
    coords: "41.90°N · 12.49°E",
    houseId: 7,
    angleDeg: 268,
    video: "/videos/v3/theo-roma-v3.mp4",
    poster: "/videos/v3/theo-roma-v3-poster.jpg",
  },
  ny: {
    coords: "40.71°N · 74.00°W",
    houseId: 10,
    angleDeg: 324,
    video: "/videos/v3/theo-ny-v3.mp4",
    poster: "/videos/v3/theo-ny-v3-poster.jpg",
  },
};

const STEP_VISUAL_THEMES: Array<{ surfaceBg: string; auraBg: string; rimBg: string; shadow: string }> = [
  {
    surfaceBg: "linear-gradient(145deg, #0D2958 0%, #16488F 48%, #0A1B3D 100%)",
    auraBg: "radial-gradient(circle at 22% 18%, rgba(120, 198, 255, 0.34), transparent 54%), radial-gradient(circle at 86% 84%, rgba(245, 217, 147, 0.32), transparent 56%)",
    rimBg: "linear-gradient(135deg, rgba(162, 218, 255, 0.72), rgba(245, 217, 147, 0.55), rgba(255, 255, 255, 0.2))",
    shadow: "0 22px 44px -20px rgba(13, 41, 88, 0.65)",
  },
  {
    surfaceBg: "linear-gradient(145deg, #063829 0%, #0D6B50 48%, #04241B 100%)",
    auraBg: "radial-gradient(circle at 78% 18%, rgba(110, 240, 196, 0.3), transparent 54%), radial-gradient(circle at 18% 82%, rgba(245, 217, 147, 0.34), transparent 56%)",
    rimBg: "linear-gradient(135deg, rgba(145, 245, 210, 0.68), rgba(245, 217, 147, 0.58), rgba(255, 255, 255, 0.2))",
    shadow: "0 22px 44px -20px rgba(6, 56, 41, 0.65)",
  },
  {
    surfaceBg: "linear-gradient(145deg, #161A26 0%, #312714 52%, #090C14 100%)",
    auraBg: "radial-gradient(circle at 76% 22%, rgba(245, 217, 147, 0.42), transparent 56%), radial-gradient(circle at 18% 85%, rgba(214, 155, 43, 0.28), transparent 56%)",
    rimBg: "linear-gradient(135deg, rgba(255, 243, 204, 0.8), rgba(214, 155, 43, 0.52), rgba(255, 255, 255, 0.18))",
    shadow: "0 22px 44px -20px rgba(16, 22, 34, 0.72)",
  },
];

export default function HowItWorksV2() {
  const [filmStarted, setFilmStarted] = useState(false);
  const [isMobileVp, setIsMobileVp] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 820 : false
  );
  const [scenarioIdx, setScenarioIdx] = useState(0); // Zurique (Theo) default
  const [mobilePathIdx, setMobilePathIdx] = useState(0); // 0 = Na sua cidade | 1 = Viajando
  const [stepFolderIdx, setStepFolderIdx] = useState(0); // 0 = Dados | 1 = Cidade | 2 = Mapa
  const [ringIdx, setRingIdx] = useState(0); // 0 = 1000km | 1 = 3000km | 2 = +3000km
  const [openFaq, setOpenFaq] = useState<number>(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const filmVideoRef = useRef<HTMLVideoElement>(null);
  const { locale, ui, getHouseV2, housesV2 } = useLocalizedData();
  const hw = HOW_IT_WORKS_COPY[locale] || HOW_IT_WORKS_COPY.pt;
  const cityScenarios: CityDemoScenario[] = useMemo(
    () =>
      hw.scenarios.map((sc) => ({
        ...sc,
        ...(CITY_SCENARIO_MEDIA[sc.id] || CITY_SCENARIO_MEDIA.zurique),
      })),
    [hw.scenarios]
  );
  const threeSteps: ParallaxBadgeSlide[] = useMemo(
    () =>
      hw.steps.map((s, idx) => ({
        ...s,
        ...(STEP_VISUAL_THEMES[idx] || STEP_VISUAL_THEMES[0]),
      })),
    [hw.steps]
  );
  const twoPaths = useMemo(
    () => [
      { id: "stay", kicker: hw.stayKicker, badge: hw.stayBadge, ctaLabel: hw.stayCta, ctaTo: "/consultar?mode=city" },
      { id: "travel", kicker: hw.travelKicker, badge: hw.travelBadge, ctaLabel: hw.travelCta, ctaTo: "/consultar?mode=house" },
    ],
    [hw]
  );

  const {
    level: identityLevel,
    preferredFocus,
    recommendedHouseId,
    birthdayMonthDay,
    daysUntilBirthday,
    natal,
  } = useSolarIdentity();
  const personalizedPassportHouse = getHouseV2(recommendedHouseId || 2);
  const personalizedTurnLabel = birthdayMonthDay
    ? hw.turnLocalFormat
        .replace("{day}", String(birthdayMonthDay.day))
        .replace("{month}", hw.monthsFull[birthdayMonthDay.month - 1] || hw.monthsFull[4])
    : hw.turnExampleDefault;

  useSolarScrollReveal(rootRef);
  useDesktopSolarChoreography(rootRef, `how-it-works-${scenarioIdx}`);

  useEffect(() => {
    document.title = ui.howItWorks?.pageTitle || hw.pageTitle;
    const mq = window.matchMedia("(max-width: 820px)");
    const onChange = () => setIsMobileVp(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [ui.howItWorks?.pageTitle, hw.pageTitle]);

  const activeScenario = cityScenarios[scenarioIdx] || cityScenarios[0];
  const activeHouse = getHouseV2(activeScenario.houseId);
  const activeEnvUrl = useMemo(
    () => getEnvelopeDataUrl(activeHouse, locale),
    [activeHouse, locale]
  );

  // Vídeo único completo: 16:9 no desktop, 9:16 nativo no mobile
  const filmSrc = isMobileVp
    ? "/videos/v3/filme-protocolo-9x16.mp4"
    : "/videos/v3/filme-protocolo-16x9.mp4";
  const filmPoster = isMobileVp
    ? "/videos/v3/filme-protocolo-9x16-v3-poster.jpg"
    : "/videos/v3/filme-protocolo-16x9-v3-poster.jpg";

  const startFullFilm = () => {
    setFilmStarted(true);
    requestAnimationFrame(() => {
      const v = filmVideoRef.current;
      if (!v) return;
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    });
  };

  const all12Houses = useMemo(() => {
    return Array.isArray(housesV2) && housesV2.length === 12
      ? housesV2
      : Array.from({ length: 12 }, (_, i) => getHouseV2(i + 1));
  }, [housesV2, getHouseV2]);

  const all12EnvUrls = useMemo(
    () => all12Houses.map((h) => getEnvelopeDataUrl(h, locale)),
    [all12Houses, locale]
  );

  const cityMysteryUrl = useMemo(
    () => getCityMysteryEnvelopeDataUrl(hw.cityEnvelopePlaceholder, locale),
    [hw.cityEnvelopePlaceholder, locale]
  );

  return (
    <div className="v2-root hw-v2-root" ref={rootRef}>
      {/* Barra solar dourada vinculada 1:1 ao scroll — idêntica a /casas/:id e /resultado */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left pointer-events-none"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #C9A227 0%, #F5D993 55%, #101622 100%)"
        }}
      />
      <V2TopNav activeTab="guide" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main className="hw-v2-main">
        {/* ==============================================================
            ATO 1 · FAIXA CREME V2 · BOARDING PASS + FILME COMPLETO GRANDE
            (Mesma assinatura visual limpa de HouseV2, com vídeo protagonista)
            ============================================================== */}
        <header className="hw-band hw-band-cream hw-hero-band">
          <div className="hw-rail">
            <div className="hw-bp-cinema solar-hero-in">
              {/* Cabeçalho limpo do Boarding Pass */}
              <div className="hw-bp-head">
                <div className="hw-bp-head-top">
                  <span className="hw-eyebrow-v2">
                    <span className="hw-eyebrow-dot" aria-hidden="true" />
                    {hw.heroEyebrow}
                  </span>
                  <span className="hw-bp-code">PROTOCOLO SOLAR · 365D</span>
                </div>

                <div className="hw-bp-title-row">
                  <div>
                    <h1 className="v2-serif hw-hero-title">
                      {hw.heroTitleStart}{" "}
                      <span className="hw-amber-ink">{hw.heroTitleAccent}</span>
                    </h1>
                    <p className="hw-hero-sub">
                      {hw.heroSubLead} <strong>{hw.heroSubStrong}</strong> {hw.heroSubTail}
                    </p>
                  </div>

                  <div className="hw-hero-actions">
                    <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold hw-cta-primary">
                      <span>{hw.heroCtaFree}</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <Link to="/consultar?mode=city" className="hw-btn-outline-v2">
                      <span>{hw.heroCtaCity}</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* PALCO GRANDE E LIMPO DO FILME COMPLETO (ZERO BADGE POLUINDO A TELA) */}
              <div className="hw-bp-stage">
                <div className={`hw-cinema-player${isMobileVp ? " is-mobile-9x16" : ""}`}>
                  <video
                    key={filmSrc}
                    ref={filmVideoRef}
                    src={filmSrc}
                    poster={filmPoster}
                    controls={filmStarted}
                    playsInline
                    preload="metadata"
                    className="hw-cinema-video"
                    onPlay={() => setFilmStarted(true)}
                  />

                  {!filmStarted && (
                    <button
                      type="button"
                      className="hw-cinema-play-overlay"
                      onClick={startFullFilm}
                      aria-label={hw.playOverlayAria}
                    >
                      <span className="hw-play-orb" aria-hidden="true">
                        <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                      </span>
                      <span className="hw-play-label">{hw.playOverlayLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ==============================================================
            ATO 2 · FAIXA BRANCA FULL-BLEED (#FFFDF9) · FICAR OU VIAJAR + 3 PASSOS
            (Padrão editorial limpo da página de Casas HouseV2)
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label={hw.twoPathsSectionAria}>
          <div className="hw-rail hw-stack-lg">
            {/* Bloco 1: Os 2 Caminhos (Ficar sem viajar vs Viajar para escolher) */}
            <div>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">{hw.twoPathsKicker}</span>
                  <h2 className="v2-serif hw-section-title">
                    {hw.twoPathsTitle}
                  </h2>
                </div>
                <p className="hw-head-note">
                  {hw.twoPathsNote}
                </p>
              </div>

              {(() => {
                const StayVisual = (
                  <div className="hw-path-visual is-stay" aria-hidden="true">
                    <svg className="hw-path-orbit-svg" viewBox="0 0 320 92" fill="none">
                      <defs>
                        <linearGradient id="hwStayArc" x1="156" y1="62" x2="262" y2="42" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#C9A227" stopOpacity="0.25" />
                          <stop offset="50%" stopColor="#D69B2B" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#8D6914" stopOpacity="0.35" />
                        </linearGradient>
                      </defs>
                      <path d="M162 60 Q 206 16 252 46" stroke="url(#hwStayArc)" strokeWidth="1.6" strokeDasharray="4 4" />
                      <circle cx="206" cy="30" r="4.5" fill="#D69B2B" className="hw-orbit-sun-dot" />
                      <circle cx="206" cy="30" r="10" stroke="#D69B2B" strokeOpacity="0.28" strokeWidth="1.2" />
                    </svg>
                    <div className="hw-pv-pin">
                      <span className="hw-pv-pin-dot">
                        <MapPin size={14} />
                      </span>
                      <div>
                        <small>{hw.stayZeroKm}</small>
                        <strong>{hw.stayYourCity}</strong>
                      </div>
                    </div>
                    <img src={cityMysteryUrl} alt="" className="hw-pv-mystery-env" />
                  </div>
                );

                const TravelVisual = (
                  <div className="hw-path-visual is-travel" aria-hidden="true">
                    <div className="hw-pv-fan">
                      <img src={all12EnvUrls[1]} alt="" className="hw-pv-fan-img is-left" />
                      <img src={all12EnvUrls[6]} alt="" className="hw-pv-fan-img is-center" />
                      <img src={all12EnvUrls[9]} alt="" className="hw-pv-fan-img is-right" />
                    </div>
                    <div className="hw-pv-radii">
                      <span>{hw.radiiChips[0]}</span>
                      <span>{hw.radiiChips[1]}</span>
                      <span>{hw.radiiChips[2]}</span>
                    </div>
                  </div>
                );

                const stayHighlights = hw.stayHighlights;
                const travelHighlights = hw.travelHighlights;

                return isMobileVp ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
                    <GooeyNav
                      items={[
                        { label: hw.tabStay },
                        { label: hw.tabTravel }
                      ]}
                      activeIndex={mobilePathIdx}
                      onChange={(idx) => setMobilePathIdx(idx)}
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

                  {/* CARTÃO FÍSICO 3D DUPLA-FACE ILUSTRADO (rotateY 180deg com mola iOS) */}
                  <div className="hw-flip-scene">
                    <motion.div
                      className="hw-flip-card"
                      animate={{ rotateY: mobilePathIdx === 1 ? 180 : 0 }}
                      transition={{ type: "spring", stiffness: 240, damping: 24 }}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* FRENTE · NA SUA CIDADE */}
                      <div className="hw-flip-face hw-flip-front">
                        <div className="hw-path-top">
                          <span className="hw-path-kicker" style={{ margin: 0 }}>✦ {hw.stayKicker}</span>
                          <button
                            type="button"
                            className="hw-flip-trigger"
                            onClick={() => setMobilePathIdx(1)}
                          >
                            <RotateCw size={12} aria-hidden="true" />
                            <span>{hw.flipToTravel}</span>
                          </button>
                        </div>

                        {StayVisual}

                        <h3 className="v2-serif hw-path-title">
                          {hw.stayTitleStart}{" "}
                          <span className="hw-amber-ink">{hw.stayTitleAccent}</span>
                        </h3>
                        <p className="hw-path-desc">
                          <strong>{hw.stayDescStrong}</strong> {hw.stayDescRest}
                        </p>

                        <ul className="hw-path-bullets hw-path-bullets-scannable">
                          {stayHighlights.map((item) => (
                            <li key={item.strong}>
                              <span className="hw-path-check" aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={twoPaths[0].ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{twoPaths[0].ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </div>

                      {/* VERSO · VIAJANDO (OBSIDIAN SOLAR + OURO) */}
                      <div className="hw-flip-face hw-flip-back">
                        <div className="hw-path-top">
                          <span className="hw-kicker-gold" style={{ margin: 0 }}>✦ {hw.travelKickerCard}</span>
                          <button
                            type="button"
                            className="hw-flip-trigger hw-flip-trigger-dark"
                            onClick={() => setMobilePathIdx(0)}
                          >
                            <RotateCw size={12} aria-hidden="true" />
                            <span>{hw.flipToStay}</span>
                          </button>
                        </div>

                        {TravelVisual}

                        <h3 className="v2-serif hw-path-title" style={{ color: "#FFFFFF" }}>
                          {hw.travelTitleStart}{" "}
                          <span className="hw-gold-ink">{hw.travelTitleAccent}</span>
                        </h3>
                        <p className="hw-path-desc" style={{ color: "rgba(255,248,230,0.84)" }}>
                          {hw.travelDescPre} <strong>{hw.travelDescStrong}</strong> {hw.travelDescPost}
                        </p>

                        <ul className="hw-path-bullets hw-path-bullets-dark hw-path-bullets-scannable">
                          {travelHighlights.map((item) => (
                            <li key={item.strong}>
                              <span className="hw-path-check hw-path-check-dark" aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong style={{ color: "#F5D993" }}>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={twoPaths[1].ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{twoPaths[1].ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              ) : (
                <div className="hw-paths-grid">
                  {twoPaths.map((p, idx) => {
                    const isTravel = idx === 1;
                    const list = isTravel ? travelHighlights : stayHighlights;
                    return (
                      <DepthCard
                        key={p.id}
                        glareColor={isTravel ? "rgba(245, 217, 147, 0.14)" : "rgba(16, 22, 34, 0.05)"}
                        className={`hw-path-card${isTravel ? " is-travel is-travel-dark" : " is-stay"}`}
                      >
                        <div className="hw-path-top">
                          <span className={isTravel ? "hw-kicker-gold" : "hw-path-kicker"} style={{ margin: 0 }}>
                            ✦ {p.kicker}
                          </span>
                          <span className={isTravel ? "hw-path-badge hw-path-badge-dark" : "hw-path-badge"}>{p.badge}</span>
                        </div>

                        {isTravel ? TravelVisual : StayVisual}

                        <h3 className="v2-serif hw-path-title" style={isTravel ? { color: "#FFFFFF" } : undefined}>
                          {isTravel ? (
                            <>{hw.travelTitleStart} <span className="hw-gold-ink">{hw.travelTitleAccent}</span></>
                          ) : (
                            <>{hw.stayTitleStart} <span className="hw-amber-ink">{hw.stayTitleAccent}</span></>
                          )}
                        </h3>
                        <p className="hw-path-desc" style={isTravel ? { color: "rgba(255,248,230,0.84)" } : undefined}>
                          {isTravel ? hw.travelDescPlain : hw.stayDescPlain}
                        </p>

                        <ul className={`hw-path-bullets hw-path-bullets-scannable${isTravel ? " hw-path-bullets-dark" : ""}`}>
                          {list.map((item) => (
                            <li key={item.strong}>
                              <span className={`hw-path-check${isTravel ? " hw-path-check-dark" : ""}`} aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong style={isTravel ? { color: "#F5D993" } : undefined}>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={p.ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{p.ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </DepthCard>
                    );
                  })}
                </div>
              );
              })()}
            </div>

            {/* Bloco 2: 3 Passos em Baralho 3D Empilhado (CardSwap + pílulas diretas igual "Outros Destinos" de /resultado) */}
            <div>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">{hw.stepsKicker}</span>
                  <h2 className="v2-serif hw-section-title">
                    {hw.stepsTitle}
                  </h2>
                </div>
                <Link to="/consultar" className="hw-inline-link">
                  <span>{hw.stepsDirectCta}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <SolarBadgeParallaxCarousel
                slides={threeSteps}
                activeIndex={stepFolderIdx}
                onChange={setStepFolderIdx}
                isMobile={isMobileVp}
              />

              {/* 3 Pilares obrigatórios preservados */}
              <div className="hw-pillars-bar">
                <div className="hw-pillars-label">
                  <Sparkles size={14} color="#8D6914" aria-hidden="true" />
                  <span>{hw.pillarsLabel}</span>
                </div>
                <div className="hw-pillars-grid">
                  {hw.pillars.map((p) => (
                    <div key={p.code} className="hw-pillar-item">
                      <span className="hw-pillar-code">{p.code}.</span>
                      <div>
                        <strong>{p.title}</strong>
                        <p>{p.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 3 · FAIXA CROMÁTICA VIVA DA CASA (EXATAMENTE IGUAL A /casas/:id E /resultado)
            ============================================================== */}
        <section
          className="hw-band solar-reveal"
          aria-label={hw.simSectionAria}
          style={{
            background: `linear-gradient(155deg, ${activeHouse.bg1} 0%, ${activeHouse.bg2} 100%)`,
            transition: "background 520ms cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        >
          <div className="hw-rail">
            <div
              className="hw-sim-section"
              style={{
                background: "transparent",
                border: 0,
                boxShadow: "none",
                padding: 0,
                color: "#101622"
              }}
            >
              <div className="hw-sim-header">
                <div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: 999,
                        background: activeHouse.env,
                        color: "#FFFDF9",
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: "0.13em",
                        textTransform: "uppercase"
                      }}
                    >
                      {ui.common.houseUpper} {activeHouse.code} · {activeHouse.cover}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: activeHouse.envDark,
                        opacity: 0.78
                      }}
                    >
                      {hw.simGoldenRule}
                    </span>
                  </div>
                  <h2 className="v2-serif hw-sim-title" style={{ color: activeHouse.envDark }}>
                    {hw.simTitle}
                  </h2>
                </div>
                <p className="hw-sim-intro" style={{ color: "rgba(16, 22, 34, 0.78)" }}>
                  {hw.simIntro}
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                <GooeyNav
                  items={cityScenarios.map((sc) => ({ label: sc.city }))}
                  activeIndex={scenarioIdx}
                  onChange={(idx) => setScenarioIdx(idx)}
                  theme="light"
                  color={activeHouse.envDark}
                  activeTextColor="#FFFDF9"
                  colors={[activeHouse.env, "#E6A94C", activeHouse.envDark]}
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

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="hw-sim-stage"
                >
                {/* Vídeo LIMPO do Theo (mesma moldura luminosa de HouseV2) */}
                <div
                  className="hw-sim-media"
                  style={{
                    border: "1.5px solid rgba(255, 255, 255, 0.78)",
                    boxShadow: `0 22px 44px -18px ${activeHouse.envDark}66`
                  }}
                >
                  <video
                    key={activeScenario.video}
                    src={activeScenario.video}
                    poster={activeScenario.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="hw-sim-video"
                  />
                  <div className="hw-sim-video-overlay" aria-hidden="true" />
                  <div className="hw-sim-media-footer">
                    <span className="hw-sim-coords-badge">
                      {activeScenario.city.toUpperCase()}, {activeScenario.country.toUpperCase()} · {activeScenario.coords}
                    </span>
                  </div>
                </div>

                <PixelCard
                  theme="dark"
                  colors={[activeHouse.env, "#F5D993", "#FFF3CC"]}
                  glowColor="#F5D993"
                  gap={7}
                  pixelSize={2.1}
                  speed={24}
                  opacity={0.34}
                  fade={0.74}
                  glow={0.48}
                  trigger="always"
                  radius={22}
                  clickPulse
                  style={{
                    background: `linear-gradient(150deg, ${activeHouse.envDark} 0%, color-mix(in srgb, ${activeHouse.envDark} 58%, #070B12) 100%)`,
                    boxShadow: `0 20px 42px -18px ${activeHouse.envDark}88`
                  }}
                >
                <div className="hw-sim-readout" style={{ background: "transparent", border: 0 }}>
                  <div className="hw-sim-orbital-row">
                    <div className="hw-orbital-dial" aria-hidden="true">
                      <svg viewBox="0 0 140 140">
                        <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(245,217,147,0.24)" strokeWidth="1.2" strokeDasharray="3 5" />
                        <circle cx="70" cy="70" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                        <g
                          style={{
                            transformOrigin: "70px 70px",
                            transform: `rotate(${activeScenario.angleDeg}deg)`,
                            transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)"
                          }}
                        >
                          <line x1="70" y1="70" x2="70" y2="8" stroke="rgba(245,217,147,0.6)" strokeWidth="1.4" />
                          <circle cx="70" cy="8" r="5" fill="#F5D993" />
                        </g>
                      </svg>
                      <img
                        src={activeEnvUrl}
                        alt={`${ui.common.houseWord} ${activeHouse.code} — ${activeHouse.cover}`}
                        className="hw-sim-envelope"
                      />
                    </div>

                    <div>
                      <span className="hw-kicker-gold">
                        {ui.common.houseUpper} {activeHouse.code} · {activeHouse.cover}
                      </span>
                      <h3 className="v2-serif hw-sim-card-title">{activeScenario.headline}</h3>
                    </div>
                  </div>

                  <p className="hw-sim-desc">{activeScenario.summary}</p>

                  <div className="hw-sim-real-box">
                    <span>{hw.simInPractice}</span> {activeScenario.realLife}
                  </div>

                  <div className="hw-sim-chips">
                    {activeScenario.chips.map((c) => (
                      <span key={c} className="hw-sim-chip">
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="hw-sim-disclaimer">
                    <Compass size={15} color="#F5D993" aria-hidden="true" />
                    <span>
                      <strong>{hw.simDisclaimerStrong}</strong>{" "}
                      {hw.simDisclaimerRest.replace("{city}", activeScenario.city)}
                    </span>
                  </div>
                </div>
                </PixelCard>
              </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 4 · FAIXA BRANCA FULL-BLEED (#FFFDF9) · 3 RAIOS + O QUE VOCÊ RECEBE
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label={hw.deliverSectionAria}>
          <div className="hw-rail">
            <div className="hw-deliver-grid">
              {/* Esquerda: 3 Raios (Se escolher viajar) */}
              <div className="hw-rings-col">
                <div>
                  <span className="hw-kicker-amber">{hw.ringsKicker}</span>
                  <h2 className="v2-serif hw-section-title">
                    {hw.ringsTitle}
                  </h2>
                  <p className="hw-rings-lead">
                    {hw.ringsLead}
                  </p>
                </div>

                {/* Signal Map Interativo em 3 Raios de Distância */}
                <SolarSignalMap
                  rings={hw.rings}
                  activeIndex={ringIdx}
                  onChange={setRingIdx}
                />
              </div>

              {/* Direita: O que você recebe + Mini Passaporte Solar tátil */}
              <BorderGlow
                backgroundColor="#FFFDF9"
                borderRadius={24}
                glowColor="40 80 65"
                glowRadius={26}
                glowIntensity={0.62}
                colors={["#D69B2B", "#F5D993", "#101622"]}
                fillOpacity={0.2}
                animated
              >
              <div className="hw-offer-panel" style={{ background: "transparent", border: 0, boxShadow: "none" }}>
                <span className="hw-kicker-amber">{hw.offerKicker}</span>
                <h2 className="v2-serif hw-offer-title">
                  {hw.offerTitle}
                </h2>

                <div className="hw-mini-passport" aria-label={hw.passportAria} data-hw-passport={identityLevel > 0 ? "tuned" : "example"}>
                  <div className="hw-passport-head">
                    <span>
                      {identityLevel > 0 ? hw.passportPreviewHead : hw.passportExampleHead}
                    </span>
                    <span className="hw-passport-pill">
                      {daysUntilBirthday !== null
                        ? daysUntilBirthday === 0
                          ? hw.passportTurnToday
                          : daysUntilBirthday === 1
                            ? hw.passportOneDayLeft
                            : hw.passportDaysLeft.replace("{days}", String(daysUntilBirthday))
                        : hw.passportWindow24h}
                    </span>
                  </div>
                  <div className="hw-passport-grid">
                    <div>
                      <small>{hw.passportCityLabel}</small>
                      <strong>
                        {natal.birthCity
                          ? hw.passportCityWithBirth.replace("{city}", natal.birthCity)
                          : hw.passportCityDefault}
                      </strong>
                    </div>
                    <div>
                      <small>{hw.passportHouseLabel}</small>
                      <strong className="hw-gold-ink">
                        {identityLevel > 0
                          ? `${ui.common.houseWord} ${personalizedPassportHouse.code} · ${personalizedPassportHouse.cover}`
                          : hw.passportHouseDefault}
                      </strong>
                    </div>
                    <div>
                      <small>{hw.passportTurnLabel}</small>
                      <strong>{personalizedTurnLabel}</strong>
                    </div>
                    <div>
                      <small>{hw.passportReadingLabel}</small>
                      <strong>{hw.passportReadingValue}</strong>
                    </div>
                  </div>
                </div>

                <ul className="hw-deliver-list">
                  {hw.deliverables.map((item) => (
                    <li key={item}>
                      <span className="hw-check-dot" aria-hidden="true">
                        <Check size={13} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="hw-offer-pricing-strip">
                  <div>
                    <span className="hw-price-label">{hw.priceFreeLabel}</span>
                    <strong className="hw-price-free">{hw.priceFreeValue}</strong>
                  </div>
                  <div className="hw-price-divider" aria-hidden="true" />
                  <div>
                    <span className="hw-price-label">{hw.pricePaidLabel}</span>
                    <strong className="hw-price-paid">{hw.pricePaidValue}</strong>
                  </div>
                </div>

                <div className="hw-offer-actions">
                  <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold hw-cta-full">
                    <span>{hw.offerCtaFree}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link to={`/consultar?mode=city${preferredFocus ? `&focus=${preferredFocus}` : ""}`} className="hw-btn-outline-v2 hw-cta-full">
                    <span>{hw.offerCtaCity}</span>
                  </Link>
                </div>
              </div>
              </BorderGlow>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 5 · FAIXA CREME V2 · AS 12 CASAS + FAQ + CTA FINAL
            ============================================================== */}
        <section className="hw-band hw-band-cream hw-closing-band">
          <div className="hw-rail hw-stack-md">
            {/* Vitrine das 12 Casas */}
            <div className="hw-editorial-card solar-reveal" aria-label={hw.housesSectionAria}>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">{hw.housesKicker}</span>
                  <h2 className="v2-serif hw-section-title">
                    {hw.housesTitle}
                  </h2>
                </div>
                <p className="hw-houses-hint">{hw.housesHint}</p>
              </div>

              <div className="hw-houses-strip">
                {all12Houses.map((h, idx) => (
                  <Link
                    key={h.id}
                    to={`/casas/${h.id}`}
                    className="hw-house-tile"
                    style={{
                      ["--tile-env" as string]: h.env,
                      ["--tile-bg" as string]: h.bg1,
                      ["--tile-dark" as string]: h.envDark
                    }}
                  >
                    <img
                      src={all12EnvUrls[idx]}
                      alt={`${ui.common.houseWord} ${h.code} — ${h.cover}`}
                      className="hw-house-env-img"
                      loading="lazy"
                    />
                    <span className="hw-house-code">
                      {h.code} · {h.cover.split(" & ")[0]}
                    </span>
                    <p className="hw-house-title">{h.title}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* FAQ */}
            <div className="hw-editorial-card solar-reveal" aria-label={hw.faqSectionAria}>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">{hw.faqKicker}</span>
                  <h2 className="v2-serif hw-section-title">{hw.faqTitle}</h2>
                </div>
                <span className="hw-faq-trust">
                  <ShieldCheck size={15} color="#8D6914" aria-hidden="true" />
                  {hw.faqTrust}
                </span>
              </div>

              <div className="hw-faq-list">
                {hw.faqs.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className={`hw-faq-item${open ? " open" : ""}`}>
                      <button
                        type="button"
                        className="hw-faq-btn"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <span className="hw-faq-plus" aria-hidden="true">
                          {open ? "−" : "+"}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                            exit={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            style={{ overflow: "hidden" }}
                          >
                            <div className="hw-faq-body">
                              <p>{item.a}</p>
                              {item.ctaTo && (
                                <Link to={item.ctaTo} className="hw-inline-link" style={{ marginTop: 10 }}>
                                  <span>{item.ctaLabel}</span>
                                </Link>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA Final com PixelCard Solar Obsidian */}
            <PixelCard
              theme="dark"
              colors={["#F5D993", "#D69B2B", "#FFF3CC"]}
              glowColor="#F5D993"
              gap={7}
              pixelSize={2.1}
              speed={22}
              opacity={0.34}
              fade={0.74}
              glow={0.5}
              trigger="always"
              radius={26}
              clickPulse
              className="solar-reveal"
              style={{
                background: "radial-gradient(circle at 50% 0%, #192848 0%, #090E1A 74%, #060912 100%)",
                boxShadow: "0 28px 64px -26px rgba(11, 16, 27, 0.56)"
              }}
            >
            <div className="hw-final-cta" style={{ background: "transparent", border: 0, boxShadow: "none" }} aria-label={hw.finalAria}>
              <span className="hw-eyebrow-pill hw-eyebrow-dark">
                <Clock size={13} aria-hidden="true" />
                {hw.finalEyebrow}
              </span>
              <h2 className="v2-serif hw-final-title">
                {hw.finalTitleStart}{" "}
                <span className="hw-gold-ink">{hw.finalTitleAccent}</span>
              </h2>
              <p className="hw-final-sub">
                {hw.finalSub}
              </p>
              <div className="hw-final-actions">
                <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold">
                  <span>{hw.finalCtaFree}</span>
                </Link>
                <Link to="/consultar" className="hw-btn-ghost-dark">
                  <span>{hw.finalCtaConsult}</span>
                </Link>
              </div>
            </div>
            </PixelCard>
          </div>
        </section>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="guide" />
    </div>
  );
}
