import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  Play,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useSolarScrollReveal } from "../components/SolarMotion";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
import { useLocalizedData } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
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
  video: string;
  poster: string;
  headline: string;
  summary: string;
  realLife: string;
  chips: string[];
}

const CITY_SCENARIO_MEDIA: Record<
  string,
  { coords: string; houseId: number; video: string; poster: string }
> = {
  zurique: {
    coords: "47.37°N · 8.54°E",
    houseId: 2,
    video: "/videos/v3/theo-zurique-v3.mp4",
    poster: "/videos/v3/theo-zurique-v3-poster.jpg",
  },
  paris: {
    coords: "48.86°N · 2.35°E",
    houseId: 9,
    video: "/videos/v3/theo-paris-v3.mp4",
    poster: "/videos/v3/theo-paris-v3-poster.jpg",
  },
  roma: {
    coords: "41.90°N · 12.49°E",
    houseId: 7,
    video: "/videos/v3/theo-roma-v3.mp4",
    poster: "/videos/v3/theo-roma-v3-poster.jpg",
  },
  ny: {
    coords: "40.71°N · 74.00°W",
    houseId: 10,
    video: "/videos/v3/theo-ny-v3.mp4",
    poster: "/videos/v3/theo-ny-v3-poster.jpg",
  },
};

const RING_ACCENTS = ["#5EEAD4", "#F5D993", "#93C5FD"];

export default function HowItWorksV2() {
  const [filmStarted, setFilmStarted] = useState(false);
  const [scenarioIdx, setScenarioIdx] = useState(0); // Zurique default
  const [applyTab, setApplyTab] = useState<0 | 1 | 2>(0); // 0 = Sem viajar | 1 = Viajando | 2 = O que recebe
  const [activeRingIdx, setActiveRingIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const filmVideoRef = useRef<HTMLVideoElement>(null);
  const { locale, ui, getHouseV2 } = useLocalizedData();
  const hw = HOW_IT_WORKS_COPY[locale] || HOW_IT_WORKS_COPY.pt;

  const cityScenarios: CityDemoScenario[] = useMemo(
    () =>
      hw.scenarios.map((sc) => ({
        ...sc,
        ...(CITY_SCENARIO_MEDIA[sc.id] || CITY_SCENARIO_MEDIA.zurique),
      })),
    [hw.scenarios]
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
  useDesktopSolarChoreography(rootRef, `how-it-works-${scenarioIdx}-${applyTab}`);

  useEffect(() => {
    document.title = ui.howItWorks?.pageTitle || hw.pageTitle;
  }, [ui.howItWorks?.pageTitle, hw.pageTitle]);

  const activeScenario = cityScenarios[scenarioIdx] || cityScenarios[0];
  const activeHouse = getHouseV2(activeScenario.houseId);
  const activeEnvUrl = useMemo(
    () => getEnvelopeDataUrl(activeHouse, locale),
    [activeHouse, locale]
  );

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

  return (
    <div className="v2-root hw-v2-root" ref={rootRef}>
      {/* Barra solar dourada vinculada 1:1 ao scroll — padrão de HouseV2 e ResultV2 */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left pointer-events-none"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #C9A227 0%, #F5D993 55%, #101622 100%)",
        }}
      />

      <V2TopNav activeTab="guide" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main className="hw-v2-main">
        {/* ==============================================================
            ATO 1 · HERO EDITORIAL CREME + VÍDEO PROTAGONISTA + FAIXA OBSIDIAN DE CONVERSÃO
            ============================================================== */}
        <header className="hw-hero-section">
          <div className="hw-rail hw-hero-inner solar-hero-in">
            <div className="hw-hero-copy">
              <h1 className="v2-serif hw-hero-title">
                {hw.heroTitleStart}
                <br className="hw-hero-br" />{" "}
                <span className="hw-amber-ink">{hw.heroTitleAccent}</span>
              </h1>
              <p className="hw-hero-sub">{hw.heroSubShort}</p>
            </div>

            <div className="hw-hero-video-wrap">
              <div className="hw-cinema-player">
                <video
                  ref={filmVideoRef}
                  src="/videos/v3/filme-protocolo-16x9.mp4"
                  poster="/videos/v3/filme-protocolo-16x9-v3-poster.jpg"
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
                      <Play size={26} fill="currentColor" style={{ marginLeft: 3 }} />
                    </span>
                    <span className="hw-play-label">{hw.playOverlayLabel}</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Faixa Obsidian de Conversão imediatamente abaixo do vídeo */}
          <div className="hw-hero-cta-strip">
            <div className="hw-rail hw-hero-cta-inner">
              <Link
                to="/consulta-gratis"
                className="v2-specular-btn v2-specular-gold hw-cta-dominant"
              >
                <span>{hw.heroCtaFree}</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>

              <ul className="hw-trust-strip" aria-label={hw.faqTrust}>
                {hw.heroTrust.map((item) => (
                  <li key={item}>
                    <Check size={14} className="hw-trust-check" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </header>

        {/* ==============================================================
            ATO 2 · PROVA REAL DO THEO (4 MINIATURAS + CARD CROMÁTICO COM ENVELOPE)
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label={hw.simSectionAria}>
          <div className="hw-rail">
            <div className="hw-section-head-stack">
              <span className="hw-kicker-amber">{hw.simKicker}</span>
              <h2 className="v2-serif hw-section-title">{hw.simHeading}</h2>
              <p className="hw-section-lead">{hw.simSub}</p>
            </div>

            {/* 4 Miniaturas Fotográficas Clicáveis */}
            <div className="hw-city-thumb-grid" role="tablist" aria-label={hw.simSectionAria}>
              {cityScenarios.map((sc, idx) => {
                const scHouse = getHouseV2(sc.houseId);
                const isSelected = idx === scenarioIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`hw-city-thumb${isSelected ? " is-active" : ""}`}
                    onClick={() => setScenarioIdx(idx)}
                  >
                    <img
                      src={sc.poster}
                      alt={`${sc.city} — ${ui.common.houseWord} ${scHouse.code}`}
                      loading="lazy"
                    />
                    <div className="hw-city-thumb-cap">
                      <strong>{sc.city}</strong>
                      <span>
                        {ui.common.houseUpper} {scHouse.code} · {scHouse.cover.split(" & ")[0]}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Palco Cromático Dinâmico da Casa Ativa */}
            <div
              className="hw-sim-chromatic-shell"
              style={{
                background: `linear-gradient(155deg, ${activeHouse.bg1} 0%, ${activeHouse.bg2} 100%)`,
              }}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, filter: "blur(3px)" }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="hw-sim-editorial-card"
                >
                  {/* Vídeo do Theo na cidade */}
                  <div className="hw-sim-media">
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
                    <span className="hw-sim-coords-badge">
                      {activeScenario.city.toUpperCase()}, {activeScenario.country.toUpperCase()} ·{" "}
                      {activeScenario.coords}
                    </span>
                  </div>

                  {/* Ficha Editorial Limpa com Envelope Real da Casa */}
                  <div className="hw-sim-info">
                    <div>
                      <div className="hw-sim-info-top">
                        <img
                          src={activeEnvUrl}
                          alt={`${ui.common.houseWord} ${activeHouse.code} — ${activeHouse.cover}`}
                          className="hw-sim-env-img"
                        />
                        <div className="hw-sim-info-titles">
                          <span
                            className="hw-sim-house-pill"
                            style={{ background: activeHouse.env }}
                          >
                            {ui.common.houseUpper} {activeHouse.code} · {activeHouse.cover}
                          </span>
                          <h3 className="v2-serif hw-sim-headline">
                            {activeScenario.headline}
                          </h3>
                        </div>
                      </div>

                      <p className="hw-sim-summary">{activeScenario.summary}</p>
                    </div>

                    <div className="hw-sim-bottom">
                      <div
                        className="hw-sim-real-box"
                        style={{ borderLeftColor: activeHouse.env }}
                      >
                        <strong>{hw.simInPractice}</strong> {activeScenario.realLife}
                      </div>

                      <p className="hw-sim-disclaimer">
                        <Compass size={14} aria-hidden="true" className="hw-sim-disclaimer-ico" />
                        <span>
                          <strong>{hw.simDisclaimerStrong}</strong>{" "}
                          {hw.simDisclaimerRest.replace("{city}", activeScenario.city)}
                        </span>
                      </p>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 3 · COMO VOCÊ APLICA NA SUA VIDA (3 ABAS LIMPAS)
            ============================================================== */}
        <section className="hw-band hw-band-cream solar-reveal" aria-label={hw.twoPathsSectionAria}>
          <div className="hw-rail">
            <div className="hw-section-head-stack">
              <span className="hw-kicker-amber">{hw.applyKicker}</span>
              <h2 className="v2-serif hw-section-title">{hw.applyTitle}</h2>
            </div>

            {/* Barra de 3 abas com indicador deslizante Apple/iOS */}
            <div className="hw-apply-tabs" role="tablist" aria-label={hw.applyTitle}>
              {hw.applyTabs.map((label, idx) => {
                const isSelected = applyTab === idx;
                return (
                  <button
                    key={label}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`hw-apply-tab${isSelected ? " is-active" : ""}`}
                    onClick={() => setApplyTab(idx as 0 | 1 | 2)}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="hwApplyActivePill"
                        className="hw-apply-tab-bg"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                      />
                    )}
                    <span className="hw-apply-tab-label">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Painel Editorial Branco das 3 Abas */}
            <div className="hw-apply-stage">
              <AnimatePresence mode="wait">
                {applyTab === 0 && (
                  <motion.div
                    key="tab-stay"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="hw-apply-grid"
                  >
                    <div className="hw-apply-col-copy">
                      <span className="hw-kicker-amber">{hw.applyStayKicker}</span>
                      <h3 className="v2-serif hw-apply-h3">{hw.applyStayTitle}</h3>
                      <p className="hw-apply-desc">{hw.applyStayBody}</p>
                      <Link
                        to={`/consultar/cidade${preferredFocus ? `?focus=${preferredFocus}` : ""}`}
                        className="v2-specular-btn v2-specular-gold hw-apply-cta"
                      >
                        <span>{hw.heroCtaCity}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>

                    {/* 3 Pilares obrigatórios preservados com elegância editorial */}
                    <div className="hw-pillars-card">
                      <div className="hw-pillars-label">
                        <Sparkles size={14} aria-hidden="true" />
                        <span>{hw.pillarsLabel}</span>
                      </div>
                      <div className="hw-pillars-list">
                        {hw.pillars.map((p) => (
                          <div key={p.code} className="hw-pillar-row">
                            <span className="hw-pillar-num">{p.code}.</span>
                            <div>
                              <strong>{p.title}:</strong> <span>{p.desc}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {applyTab === 1 && (
                  <motion.div
                    key="tab-travel"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="hw-apply-grid"
                  >
                    <div className="hw-apply-col-copy">
                      <span className="hw-kicker-amber">{hw.applyTravelKicker}</span>
                      <h3 className="v2-serif hw-apply-h3">{hw.applyTravelTitle}</h3>
                      <p className="hw-apply-desc">{hw.applyTravelBody}</p>
                      <Link
                        to={`/consultar/casa${preferredFocus ? `?focus=${preferredFocus}` : ""}`}
                        className="v2-specular-btn v2-specular-gold hw-apply-cta"
                      >
                        <span>{hw.travelCta}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>

                    {/* 3 Raios Interativos Limpos (100% traduzidos, zero inglês vazando) */}
                    <div className="hw-radii-stack">
                      {hw.rings.map((ring, idx) => {
                        const isSel = idx === activeRingIdx;
                        const accent = RING_ACCENTS[idx] || RING_ACCENTS[0];
                        return (
                          <button
                            key={ring.id}
                            type="button"
                            className={`hw-radius-card${isSel ? " is-selected" : ""}`}
                            onClick={() => setActiveRingIdx(idx)}
                            aria-expanded={isSel}
                          >
                            <div className="hw-radius-card-top">
                              <span
                                className="hw-radius-code"
                                style={isSel ? { color: accent } : undefined}
                              >
                                {hw.radiusWord} 0{idx + 1} · {ring.ring}
                              </span>
                              <span className="hw-radius-city">{ring.exampleCity}</span>
                            </div>
                            <strong className="hw-radius-tag">{ring.tag}</strong>
                            {isSel && <p className="hw-radius-desc">{ring.desc}</p>}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}

                {applyTab === 2 && (
                  <motion.div
                    key="tab-receive"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="hw-apply-grid"
                  >
                    <div className="hw-apply-col-copy">
                      <span className="hw-kicker-amber">{hw.applyReceiveKicker}</span>
                      <h3 className="v2-serif hw-apply-h3">{hw.applyReceiveTitle}</h3>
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
                      <Link
                        to="/consulta-gratis"
                        className="v2-specular-btn v2-specular-gold hw-apply-cta"
                      >
                        <span>{hw.offerCtaFree}</span>
                        <ArrowRight size={16} aria-hidden="true" />
                      </Link>
                    </div>

                    {/* Passaporte Solar Obsidian + Investimento Transparente */}
                    <div
                      className="hw-passport-card"
                      aria-label={hw.passportAria}
                      data-hw-passport={identityLevel > 0 ? "tuned" : "example"}
                    >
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

                      <div className="hw-passport-pricing">
                        <div>
                          <small>{hw.priceFreeLabel}</small>
                          <strong className="hw-price-emerald">{hw.priceFreeValue}</strong>
                        </div>
                        <div>
                          <small>{hw.pricePaidLabel}</small>
                          <strong className="hw-gold-ink">{hw.pricePaidValue}</strong>
                        </div>
                      </div>

                      <p className="hw-passport-note">{hw.swissNote}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 4 · COMO FUNCIONA NA PRÁTICA EM 3 PASSOS (GRADE LIMPA 3 COLUNAS)
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label={hw.stepsTitle}>
          <div className="hw-rail">
            <div className="hw-steps-head">
              <div>
                <span className="hw-kicker-amber">{hw.stepsKicker}</span>
                <h2 className="v2-serif hw-section-title">{hw.stepsTitle}</h2>
              </div>
              <Link to="/consultar" className="hw-inline-link">
                <span>{hw.stepsDirectCta}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="hw-steps-grid">
              {hw.steps.map((step) => (
                <article key={step.num} className="hw-step-card">
                  <div className="hw-step-card-top">
                    <span className="v2-serif hw-step-num">{step.num}</span>
                    <span className="hw-step-tag">{step.tag}</span>
                  </div>
                  <h3 className="hw-step-title">{step.title}</h3>
                  <p className="hw-step-body">{step.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 5 · DÚVIDAS RÁPIDAS (FAQ) + FECHAMENTO OBSIDIAN
            ============================================================== */}
        <section className="hw-band hw-band-cream hw-closing-band" aria-label={hw.faqSectionAria}>
          <div className="hw-rail hw-closing-stack">
            {/* FAQ limpo */}
            <div className="hw-faq-card solar-reveal">
              <div className="hw-faq-head">
                <div>
                  <span className="hw-kicker-amber">{hw.faqKicker}</span>
                  <h2 className="v2-serif hw-section-title">{hw.faqTitle}</h2>
                </div>
                <span className="hw-faq-trust">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>{hw.faqTrust}</span>
                </span>
              </div>

              <div className="hw-faq-list">
                {hw.faqs.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className={`hw-faq-item${open ? " is-open" : ""}`}>
                      <button
                        type="button"
                        className="hw-faq-btn"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <span className="hw-faq-plus" aria-hidden="true">
                          <Plus size={16} />
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            style={{ overflow: "hidden" }}
                          >
                            <div className="hw-faq-body">
                              <p>{item.a}</p>
                              {item.ctaTo && (
                                <Link to={item.ctaTo} className="hw-inline-link hw-faq-cta-link">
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

            {/* Fechamento Obsidian Limpo (zero pílula quebrada, 1 CTA dominante) */}
            <div className="hw-final-cta solar-reveal" aria-label={hw.finalAria}>
              <span className="hw-final-pill">
                <Clock size={12} aria-hidden="true" />
                <span>{hw.finalEyebrow}</span>
              </span>
              <h2 className="v2-serif hw-final-title">{hw.finalTitleAccent}</h2>
              <p className="hw-final-sub">{hw.finalShortSub}</p>
              <div className="hw-final-actions">
                <Link
                  to="/consulta-gratis"
                  className="v2-specular-btn v2-specular-gold hw-cta-dominant"
                >
                  <span>{hw.finalCtaFree.replace(" →", "")}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </Link>
                <Link to="/consultar" className="hw-final-quiet-link">
                  <span>{hw.finalCtaConsult}</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="guide" />
    </div>
  );
}
