import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  Compass,
  Coins,
  Crown,
  Flame,
  Globe2,
  HeartHandshake,
  Home,
  Megaphone,
  MoonStar,
  Plane,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { translateCity } from "@/lib/astroI18n";
import type { SupportedLocale } from "@/lib/i18n";
import { AFFINITY_MATRIX_V2 } from "../data/housesV2";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { CreditsStageV2 } from "../components/CreditsStageV2";
import { SolarFocusShowcase } from "../components/SolarFocusShowcase";
import { SolarSignalsMeter } from "../components/SolarSignalsMeter";
import { useSolarIdentity, type SolarFocusId } from "../context/SolarIdentityContext";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
import DepthCard from "../components/reactbits/DepthCard";
import AnimatedList from "../components/reactbits/AnimatedList";
import "../v2.css";

interface HouseHeroCopy {
  inYourMap: string;
  openSavedDossier: string;
  simulateAnotherYear: string;
  affinityMicro: string;
  daysLeft: string;
  birthdayToday: string;
  seePrimaryHouse: string;
  switchHouseAria: string;
  all12Overview: string;
  prevHouseAria: string;
  nextHouseAria: string;
}

const HOUSE_HERO_COPY: Record<SupportedLocale, HouseHeroCopy> = {
  pt: {
    inYourMap: "No seu mapa · {year}",
    openSavedDossier: "Abrir meu dossiê salvo →",
    simulateAnotherYear: "Simular outro ano",
    affinityMicro: "{score}% de afinidade com seu Foco em {focus}",
    daysLeft: "{days}d pra virada",
    birthdayToday: "Virada hoje",
    seePrimaryHouse: "Ver Casa {code}",
    switchHouseAria: "Escolher outra das 12 Casas",
    all12Overview: "Ver vitrine das 12 Casas →",
    prevHouseAria: "Ir para Casa {code}",
    nextHouseAria: "Ir para Casa {code}",
  },
  es: {
    inYourMap: "En tu mapa · {year}",
    openSavedDossier: "Abrir mi dosier guardado →",
    simulateAnotherYear: "Simular otro año",
    affinityMicro: "{score}% de afinidad con tu Foco en {focus}",
    daysLeft: "{days}d para tu vuelta",
    birthdayToday: "Vuelta hoy",
    seePrimaryHouse: "Ver Casa {code}",
    switchHouseAria: "Elegir otra de las 12 Casas",
    all12Overview: "Ver las 12 Casas →",
    prevHouseAria: "Ir a Casa {code}",
    nextHouseAria: "Ir a Casa {code}",
  },
  en: {
    inYourMap: "In your map · {year}",
    openSavedDossier: "Open saved dossier →",
    simulateAnotherYear: "Calculate another year",
    affinityMicro: "{score}% match with your {focus} Focus",
    daysLeft: "{days}d to birthday",
    birthdayToday: "Solar Return today",
    seePrimaryHouse: "See House {code}",
    switchHouseAria: "Switch among all 12 Houses",
    all12Overview: "Explore all 12 Houses →",
    prevHouseAria: "Go to House {code}",
    nextHouseAria: "Go to House {code}",
  },
  fr: {
    inYourMap: "Dans votre carte · {year}",
    openSavedDossier: "Ouvrir mon dossier →",
    simulateAnotherYear: "Simuler une autre année",
    affinityMicro: "{score}% d'affinité avec votre Focus {focus}",
    daysLeft: "J-{days}",
    birthdayToday: "Retour solaire aujourd'hui",
    seePrimaryHouse: "Voir Maison {code}",
    switchHouseAria: "Choisir parmi les 12 Maisons",
    all12Overview: "Voir les 12 Maisons →",
    prevHouseAria: "Aller à Maison {code}",
    nextHouseAria: "Aller à Maison {code}",
  },
  it: {
    inYourMap: "Nella tua mappa · {year}",
    openSavedDossier: "Apri il mio dossier →",
    simulateAnotherYear: "Simula un altro anno",
    affinityMicro: "{score}% di affinità con il tuo Focus {focus}",
    daysLeft: "-{days}g al ritorno",
    birthdayToday: "Ritorno solare oggi",
    seePrimaryHouse: "Vedi Casa {code}",
    switchHouseAria: "Scegli tra le 12 Case",
    all12Overview: "Esplora tutte le 12 Case →",
    prevHouseAria: "Vai a Casa {code}",
    nextHouseAria: "Vai a Casa {code}",
  },
};

const HOUSE_ENERGY_ICON: Record<number, React.ComponentType<{ className?: string }>> = {
  1: Flame,
  2: Coins,
  3: Megaphone,
  4: Home,
  5: Sparkles,
  6: Activity,
  7: HeartHandshake,
  8: Zap,
  9: Plane,
  10: Crown,
  11: Users,
  12: MoonStar,
};

const stripNumberPrefix = (label: string) => label.replace(/^\s*0?\d+\s*[·•:\-–—]\s*/i, "").trim();

export default function HouseV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { houseId } = useParams<{ houseId: string }>();
  const { user, profile } = useAuth();
  const { locale, ui, getHouseV2, housesV2, housesShowcase, houseThemes, lifeAreasV2 } = useLocalizedData();
  const hp = ui.housePage;
  const heroCopy = HOUSE_HERO_COPY[locale] || HOUSE_HERO_COPY.pt;
  const fmt = formatUiTemplate;
  const availableCredits = profile?.credits ?? 0;
  const h = getHouseV2(Number(houseId || 1));
  const showcase = housesShowcase.find((item) => item.id === h.id) || housesShowcase[0];
  const richTheme = houseThemes[String(h.id)] || houseThemes["1"];
  const envUrl = useMemo(() => getEnvelopeDataUrl(h, locale), [h, locale]);

  const [selectedFocus, setSelectedFocus] = useState(0);
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);
  const {
    level: identityLevel,
    preferredFocus,
    recommendedHouseId,
    daysUntilBirthday,
    unlockedHousesMap,
  } = useSolarIdentity();
  const unlockedHouse = unlockedHousesMap[h.id];
  const unlockedCityLabel = unlockedHouse?.city ? translateCity(unlockedHouse.city, locale) : "";
  const unlockedDossierUrl = unlockedHouse
    ? unlockedHouse.isLocalAudit
      ? "/consulta-gratis"
      : `/resultado/${h.id}?consultationId=${encodeURIComponent(unlockedHouse.consultationId)}`
    : null;
  const focusMetas = ui.dossierCards.focusArc.metas as Record<
    SolarFocusId,
    { tag: string; name: string; subtitle: string }
  >;
  const activeFocusKey: SolarFocusId = preferredFocus || "dinheiro";
  const focusAffinityScore = AFFINITY_MATRIX_V2[h.id]?.[activeFocusKey] ?? 75;
  const focusAffinityLabel = focusMetas[activeFocusKey]?.name || activeFocusKey;

  useDesktopSolarChoreography(rootRef, h.code);

  const sortedFocos = useMemo(() => {
    const scores = AFFINITY_MATRIX_V2[h.id] || AFFINITY_MATRIX_V2[1];
    return lifeAreasV2.map((area) => ({ ...area, score: scores[area.id] ?? 70 })).sort((a, b) => b.score - a.score);
  }, [h.id, lifeAreasV2]);

  useEffect(() => {
    if (preferredFocus) {
      const idx = sortedFocos.findIndex((f) => f.id === preferredFocus);
      setSelectedFocus(idx >= 0 ? idx : 0);
    } else {
      setSelectedFocus(0);
    }
    window.scrollTo({ top: 0 });
    document.title = fmt(hp.pageTitle, { code: h.code, title: h.title });
  }, [h.id, h.code, h.title, hp.pageTitle, fmt, preferredFocus, sortedFocos]);

  useEffect(() => {
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const activeFoco = sortedFocos[selectedFocus] || sortedFocos[0];
  const prevId = h.id === 1 ? 12 : h.id - 1;
  const nextId = h.id === 12 ? 1 : h.id + 1;

  return (
    <div
      ref={rootRef}
      className="v2-root"
      style={
        {
          "--v2-house-bg": h.bg1,
          "--v2-house-accent": h.env
        } as React.CSSProperties
      }
    >
      {/* Barra solar dourada vinculada 1:1 ao scroll — exclusiva Desktop (>=1024px) */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left pointer-events-none"
        style={{
          transform: "scaleX(0)",
          background: `linear-gradient(90deg, ${h.env} 0%, #D69B2B 60%, #F5D993 100%)`
        }}
      />

      <V2TopNav activeTab="houses" />

      {/* ATO 1: CARTÃO ARQUITETÔNICO LIMPO — Nº DA CASA + DESCRIÇÃO COMO PROTAGONISTAS, VÍDEO EDGE-TO-EDGE, TRILHO CROMÁTICO DAS 12 CASAS */}
      <header
        style={{
          padding: isMob ? "72px 16px 36px" : "100px min(4vw, 72px) 64px",
          background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`
        }}
      >
        <div className="v2-hero-rail">
          <div className="v2-hero-card" style={{ boxShadow: `0 34px 74px -26px ${h.envDark}44` }}>
            <div className="v2-hero-left">
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    paddingBottom: 18,
                    marginBottom: 20,
                    borderBottom: `1px solid ${h.envDark}16`,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: isMob ? 12 : 16 }}>
                    <span
                      className="v2-serif"
                      style={{ fontSize: isMob ? 54 : 68, lineHeight: 0.82, color: h.env, letterSpacing: "-0.04em" }}
                    >
                      {h.code}
                    </span>
                    <span aria-hidden="true" style={{ width: 1.5, height: isMob ? 34 : 44, background: `${h.envDark}24`, flexShrink: 0 }} />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(16,22,34,0.44)" }}>
                        {ui.common.houseUpper}
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: h.envDark, marginTop: 2 }}>
                        {h.cover}
                      </div>
                    </div>
                  </div>
                  {unlockedHouse && (
                    <span
                      data-house-unlocked-chip
                      style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "#8A5806", whiteSpace: "nowrap" }}
                    >
                      <CheckCircle2 size={13} />
                      <span>{fmt(heroCopy.inYourMap, { year: unlockedHouse.year })}</span>
                    </span>
                  )}
                </div>

                <h1
                  className="v2-serif"
                  style={{ fontSize: isMob ? "clamp(26px, 7vw, 30px)" : "clamp(28px, 2.8vw, 38px)", lineHeight: 1.08, letterSpacing: "-0.02em", color: h.envDark, margin: "0 0 14px" }}
                >
                  {h.title}
                </h1>
                <p style={{ fontSize: isMob ? 14.5 : 15.5, lineHeight: 1.62, color: "rgba(16,22,34,0.78)", margin: 0, maxWidth: "44ch" }}>
                  {h.copy}
                </p>
                {unlockedHouse && unlockedCityLabel && (
                  <p style={{ fontSize: 12.5, fontWeight: 600, color: h.envDark, opacity: 0.72, margin: "14px 0 0" }}>
                    ✦ {unlockedCityLabel}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {unlockedHouse && unlockedDossierUrl ? (
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: isMob ? 12 : 18 }}>
                    <Link
                      className="v2-specular-btn v2-specular-gold"
                      style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }}
                      to={unlockedDossierUrl}
                    >
                      {heroCopy.openSavedDossier}
                    </Link>
                    <Link
                      to={`/consultar?mode=house&house=${h.id}${preferredFocus ? `&focus=${preferredFocus}` : ""}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        color: h.envDark,
                        opacity: 0.72,
                        textDecoration: "none",
                        margin: isMob ? "0 auto" : undefined,
                      }}
                    >
                      {heroCopy.simulateAnotherYear} →
                    </Link>
                  </div>
                ) : (
                  <>
                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                      {user && availableCredits > 0 ? (
                        <Link
                          className="v2-specular-btn"
                          style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }}
                          to={`/consultar?mode=house&house=${h.id}${preferredFocus ? `&focus=${preferredFocus}` : ""}`}
                        >
                          {fmt(hp.consultNow, { code: h.code })}
                        </Link>
                      ) : (
                        <a className="v2-specular-btn" style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }} href="#planos">
                          {fmt(hp.activateHouse, { code: h.code })}
                        </a>
                      )}
                    </div>
                    {identityLevel >= 1 && (
                      <div
                        data-house-affinity-micro
                        style={{ display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 3, fontSize: 12, fontWeight: 600, color: "rgba(16,22,34,0.64)", lineHeight: 1.45 }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          <span style={{ color: h.env, fontWeight: 800 }}>✦</span>
                          <span>{fmt(heroCopy.affinityMicro, { score: focusAffinityScore, focus: focusAffinityLabel })}</span>
                        </span>
                        {daysUntilBirthday !== null && (
                          <span style={{ whiteSpace: "nowrap" }}>
                            · {daysUntilBirthday === 0 ? heroCopy.birthdayToday : fmt(heroCopy.daysLeft, { days: daysUntilBirthday })}
                          </span>
                        )}
                        {recommendedHouseId && recommendedHouseId !== h.id && (
                          <Link
                            to={`/casas/${recommendedHouseId}`}
                            style={{ color: h.envDark, fontWeight: 800, textDecoration: "underline", textUnderlineOffset: 3, whiteSpace: "nowrap" }}
                          >
                            {fmt(heroCopy.seePrimaryHouse, { code: String(recommendedHouseId).padStart(2, "0") })} →
                          </Link>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="v2-hero-media" style={{ background: h.envDark }}>
              <img src={h.poster} alt="" aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
              <video
                key={h.id}
                src={h.video}
                poster={h.poster}
                preload="auto"
                autoPlay
                muted
                loop
                playsInline
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <div aria-hidden="true" style={{ position: "absolute", inset: "auto 0 0 0", height: 92, background: "linear-gradient(0deg, rgba(6,12,24,0.72) 0%, transparent 100%)", pointerEvents: "none" }} />
              <div style={{ position: "absolute", left: 20, right: 20, bottom: 16, fontSize: 11.5, fontWeight: 600, color: "rgba(255,253,249,0.92)", letterSpacing: "0.03em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                ✦ {h.oneLiner}
              </div>
            </div>
          </div>

          {/* Trilho cromático das 12 Casas — cada tracinho na cor oficial da Casa; setas discretas ‹ › */}
          <nav className="v2-chroma-dock" aria-label={heroCopy.switchHouseAria}>
            <Link
              to={`/casas/${prevId}`}
              className="v2-chroma-arrow v2-nudge-l"
              style={{ color: h.envDark }}
              aria-label={fmt(heroCopy.prevHouseAria, { code: String(prevId).padStart(2, "0") })}
            >
              ‹
            </Link>
            {housesV2.map((item) => {
              const active = item.id === h.id;
              return (
                <Link
                  key={item.id}
                  to={`/casas/${item.id}`}
                  className={`v2-chroma-chip${active ? " on" : ""}`}
                  style={{ background: item.env }}
                  title={`${ui.common.houseWord} ${item.code} · ${item.cover}`}
                  aria-label={`${ui.common.houseWord} ${item.code} · ${item.cover}`}
                  aria-current={active ? "page" : undefined}
                >
                  {active ? (isMob ? item.code : `${item.code} · ${item.cover}`) : ""}
                </Link>
              );
            })}
            <Link
              to={`/casas/${nextId}`}
              className="v2-chroma-arrow v2-nudge-r"
              style={{ color: h.envDark }}
              aria-label={fmt(heroCopy.nextHouseAria, { code: String(nextId).padStart(2, "0") })}
            >
              ›
            </Link>
          </nav>
        </div>
      </header>

      {/* ATO 2: TERMÔMETRO INTERATIVO */}
      <section
        id="sinais"
        style={{
          padding: isMob ? "34px 16px" : "80px min(4vw, 56px)",
          background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
          scrollMarginTop: 60
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <SolarSignalsMeter
            houseCode={h.code}
            houseCover={h.cover}
            accent={h.env}
            accentDark={h.envDark}
            bg1={h.bg1}
            bg2={h.bg2}
            signals={h.signals}
            envelopeUrl={envUrl}
            initialChecked={[false, false, false]}
            fullMatchMessage={fmt(hp.fullMatchMessage, { code: h.code })}
            cta={
              unlockedHouse && unlockedDossierUrl
                ? { label: heroCopy.openSavedDossier, to: unlockedDossierUrl }
                : user && availableCredits > 0
                  ? {
                      label: fmt(hp.consultNow, { code: h.code }),
                      to: `/consultar?mode=house&house=${h.id}${preferredFocus ? `&focus=${preferredFocus}` : ""}`
                    }
                  : { label: fmt(hp.activateHouse, { code: h.code }), href: "#planos" }
            }
          />
        </div>
      </section>

      {/* ATO 2.5: GUIA DECISÓRIO DA CASA */}
      <section id="guia-pratico" style={{ padding: isMob ? "34px 16px" : "80px min(4vw, 56px)", background: "#FFFDF9", scrollMarginTop: 60 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: isMob ? 24 : 56 }}>
          {/* Bloco 1: Para quem é + Energia + Cidade */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
              {fmt(hp.beforeDecideEyebrow, { code: h.code })}
            </div>
            <h2 className="v2-serif" style={{ fontSize: isMob ? "clamp(22px, 5.8vw, 25px)" : "clamp(28px, 3.8vw, 48px)", lineHeight: 1.08, marginBottom: isMob ? 16 : 24, color: "#101622" }}>
              {fmt(hp.beforeDecideTitle, { code: h.code })}
            </h2>

            {/* Bento Assimétrico 2 Colunas no Desktop (esquerda: 01 Para quem é com imagem editorial + 02 Foco do ciclo | direita: Sua Cidade É Única em destaque escuro) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMob ? "1fr" : "1.08fr 0.92fr",
                gap: isMob ? 14 : 18,
                alignItems: "stretch",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: isMob ? 14 : 18 }}>
                {/* 01 · PARA QUEM É — Nota editorial com ilustração visual da energia (sem ícone quadrado no canto) */}
                <DepthCard
                  glareColor="rgba(16, 22, 34, 0.05)"
                  style={{
                    padding: isMob ? "20px 18px" : "24px 26px",
                    borderRadius: 24,
                    background: "#FAF6F0",
                    border: `1px solid ${h.bg2}`,
                    borderLeft: `3.5px solid ${h.env}`,
                    boxShadow: "0 14px 32px -24px rgba(16,22,34,0.16)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: isMob ? 14 : 18 }}>
                    <img
                      src={h.poster}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      style={{
                        width: isMob ? 64 : 84,
                        height: isMob ? 64 : 84,
                        borderRadius: 18,
                        objectFit: "cover",
                        flexShrink: 0,
                        border: `1.5px solid ${h.env}33`,
                        boxShadow: "0 10px 22px -12px rgba(16,22,34,0.35)",
                      }}
                    />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 8 }}>
                        <span className="v2-serif" style={{ fontSize: 18, color: h.env, lineHeight: 1 }}>01</span>
                        <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark }}>
                          {stripNumberPrefix(hp.card1Label)}
                        </span>
                      </div>
                      <p style={{ fontSize: isMob ? 14.5 : 15.5, lineHeight: 1.58, color: "#101622", fontWeight: 500, margin: 0 }}>
                        {showcase.profile}
                      </p>
                    </div>
                  </div>
                </DepthCard>

                {/* 02 · FOCO DO CICLO — Superfície cromática suave da Casa com pill editorial à direita */}
                <DepthCard
                  glareColor="rgba(255, 255, 255, 0.34)"
                  style={{
                    padding: isMob ? "20px 18px" : "24px 26px",
                    borderRadius: 24,
                    background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
                    border: "1px solid rgba(16,22,34,0.08)",
                    boxShadow: "0 16px 36px -22px rgba(16,22,34,0.2)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, paddingBottom: 12, marginBottom: 12, borderBottom: `1px solid ${h.envDark}18` }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span className="v2-serif" style={{ fontSize: 18, color: h.envDark, lineHeight: 1 }}>02</span>
                      <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark }}>
                        {stripNumberPrefix(hp.card2Label)}
                      </span>
                    </div>
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 999,
                        background: "rgba(255,253,249,0.72)",
                        color: h.envDark,
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {h.cover}
                    </span>
                  </div>
                  <p style={{ fontSize: isMob ? 14.5 : 15.5, lineHeight: 1.58, color: "#101622", fontWeight: 500, margin: 0 }}>
                    {showcase.cycleFocus}
                  </p>
                </DepthCard>
              </div>

              {/* 03 · SUA CIDADE É ÚNICA — Card editorial escuro em destaque vertical com órbita solar sutil */}
              {(() => {
                const uniqueCityCard = {
                  pt: {
                    label: "Sua Cidade É Única",
                    headline: "Coordenadas exclusivas do seu Sol natal",
                    bodyBefore: "Não existe uma cidade fixa para a ",
                    bodyMid: ". Cada pessoa nasce em uma data, hora e local diferentes — por isso o seu Sol natal define ",
                    bodyBold: "coordenadas exclusivas no planeta",
                    bodyAfter: ", inclusive opções perto de você.",
                    cta: `Descobrir minhas cidades da Casa ${h.code} →`
                  },
                  es: {
                    label: "Tu Ciudad Es Única",
                    headline: "Coordenadas exclusivas de tu Sol natal",
                    bodyBefore: "No existe una ciudad fija para la ",
                    bodyMid: ". Cada persona nace en una fecha, hora y lugar distintos — tu Sol natal define ",
                    bodyBold: "coordenadas exclusivas en el planeta",
                    bodyAfter: ", incluso destinos cerca de ti.",
                    cta: `Descubrir mis ciudades de la Casa ${h.code} →`
                  },
                  en: {
                    label: "Your City Is Unique",
                    headline: "Exclusive coordinates mapped to your natal Sun",
                    bodyBefore: "There is no fixed city for ",
                    bodyMid: ". Because every person is born on a unique date, time, and place, your natal Sun maps ",
                    bodyBold: "exclusive coordinates on Earth",
                    bodyAfter: ", including options closer than you think.",
                    cta: `Find my House ${h.code} cities →`
                  },
                  fr: {
                    label: "Votre Ville Est Unique",
                    headline: "Des coordonnées propres à votre Soleil natal",
                    bodyBefore: "Il n'existe pas de ville fixe pour la ",
                    bodyMid: ". Votre date, heure et lieu de naissance définissent des ",
                    bodyBold: "coordonnées uniques sur Terre",
                    bodyAfter: " pour activer ce cycle.",
                    cta: `Découvrir mes villes Maison ${h.code} →`
                  },
                  it: {
                    label: "La Tua Città È Unica",
                    headline: "Coordinate esclusive del tuo Sole natale",
                    bodyBefore: "Non esiste una città fissa per la ",
                    bodyMid: ". La tua data, ora e luogo di nascita definiscono ",
                    bodyBold: "coordinate esclusive sul pianeta",
                    bodyAfter: " per attivare questa energia.",
                    cta: `Scopri le mie città Casa ${h.code} →`
                  }
                }[locale];

                return (
                  <DepthCard
                    glareColor="rgba(245, 217, 147, 0.22)"
                    style={{
                      padding: isMob ? "24px 20px" : "30px 28px",
                      borderRadius: 24,
                      background: `linear-gradient(155deg, ${h.env} 0%, ${h.envDark} 100%)`,
                      color: "#FFFDF9",
                      border: "1px solid rgba(255,255,255,0.14)",
                      boxShadow: `0 22px 44px -22px ${h.envDark}`,
                      justifyContent: "space-between",
                      gap: 20,
                    }}
                  >
                    {/* Marca d'água orbital sutil no canto superior direito */}
                    <svg
                      aria-hidden="true"
                      width="150"
                      height="150"
                      viewBox="0 0 150 150"
                      style={{ position: "absolute", top: -28, right: -28, opacity: 0.16, pointerEvents: "none" }}
                    >
                      <circle cx="75" cy="75" r="64" fill="none" stroke="#F5D993" strokeWidth="1" strokeDasharray="4 6" />
                      <circle cx="75" cy="75" r="40" fill="none" stroke="#FFFDF9" strokeWidth="1" />
                      <circle cx="75" cy="11" r="3.5" fill="#F5D993" />
                    </svg>

                    <div style={{ position: "relative" }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 12 }}>
                        <span className="v2-serif" style={{ fontSize: 18, color: "#F5D993", lineHeight: 1 }}>03</span>
                        <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993" }}>
                          {uniqueCityCard.label}
                        </span>
                      </div>
                      <h3 className="v2-serif" style={{ fontSize: isMob ? 21 : 25, lineHeight: 1.15, color: "#FFFDF9", margin: "0 0 14px" }}>
                        {uniqueCityCard.headline}
                      </h3>
                      <p style={{ fontSize: 15, lineHeight: 1.62, color: "rgba(255,253,249,0.9)", margin: 0 }}>
                        {uniqueCityCard.bodyBefore}
                        <strong style={{ color: "#FFFFFF" }}>
                          {ui.common.houseWord} {h.code}
                        </strong>
                        {uniqueCityCard.bodyMid}
                        <strong style={{ color: "#FFFFFF" }}>{uniqueCityCard.bodyBold}</strong>
                        {uniqueCityCard.bodyAfter}
                      </p>
                    </div>

                    <Link
                      to={`/consultar?mode=house&house=${h.id}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        alignSelf: isMob ? "stretch" : "flex-start",
                        height: 44,
                        padding: "0 20px",
                        borderRadius: 999,
                        background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                        fontSize: 13,
                        fontWeight: 800,
                        color: "#101622",
                        textDecoration: "none",
                        boxShadow: "0 12px 24px -12px rgba(245, 217, 147, 0.5)",
                      }}
                    >
                      <span>{uniqueCityCard.cta}</span>
                    </Link>
                  </DepthCard>
                );
              })()}
            </div>
          </div>

          {/* Bloco 2: Como funciona na prática — Editorial Split sem cards repetidos nem estrelinhas no canto */}
          <div
            style={{
              padding: isMob ? "22px 18px" : "40px 38px",
              borderRadius: isMob ? 22 : 30,
              background: "#FAF6F0",
              border: "1px solid rgba(16,22,34,0.08)",
              display: "grid",
              gridTemplateColumns: isMob ? "1fr" : "0.78fr 1.22fr",
              gap: isMob ? 18 : 42,
              alignItems: "start",
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                {hp.inPracticeEyebrow}
              </div>
              <h3 className="v2-serif" style={{ fontSize: isMob ? "clamp(22px, 5.6vw, 25px)" : "clamp(26px, 3vw, 36px)", lineHeight: 1.08, color: "#101622", margin: "0 0 14px" }}>
                {fmt(hp.inPracticeTitle, { code: h.code })}
              </h3>
              {!isMob && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: 10, paddingTop: 10 }}>
                  <img
                    src={envUrl}
                    alt=""
                    aria-hidden="true"
                    style={{ height: 54, width: "auto", filter: "drop-shadow(0 8px 14px rgba(16,22,34,0.16))" }}
                  />
                  <span style={{ fontSize: 12.5, lineHeight: 1.45, color: "#54637F", maxWidth: "24ch" }}>
                    {h.oneLiner}
                  </span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column" }}>
              {showcase.inPractice.map((item, idx) => (
                <div
                  key={`${h.id}-prac-${idx}`}
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMob ? "36px 1fr" : "48px 1fr",
                    gap: isMob ? 10 : 16,
                    padding: isMob ? "14px 0" : "18px 0",
                    borderTop: idx === 0 ? "1px solid rgba(16,22,34,0.14)" : "1px solid rgba(16,22,34,0.1)",
                    borderBottom: idx === showcase.inPractice.length - 1 ? "1px solid rgba(16,22,34,0.14)" : "none",
                    alignItems: "baseline",
                  }}
                >
                  <span
                    className="v2-serif"
                    style={{
                      fontSize: isMob ? 20 : 24,
                      lineHeight: 1,
                      color: h.env,
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <h4 style={{ fontSize: isMob ? 15.5 : 17, fontWeight: 800, color: "#101622", lineHeight: 1.25, margin: "0 0 5px" }}>
                      {item.area}
                    </h4>
                    <p style={{ fontSize: isMob ? 13.8 : 14.5, lineHeight: 1.58, color: "#384357", margin: 0 }}>
                      {item.example}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bloco 3: A Energia do Ano + AnimatedList de Perfis Ideais */}
          {(() => {
            const HouseGlyph = HOUSE_ENERGY_ICON[h.id] || Sparkles;
            const pillarIcons = [HouseGlyph, TrendingUp, ShieldCheck];
            const personaBadges =
              locale === "en"
                ? ["ENERGY MATCH", "IDEAL MOMENT", "WHAT YOU SEEK"]
                : locale === "es"
                  ? ["SEÑAL DE SINTONÍA", "MOMENTO IDEAL", "LO QUE BUSCAS"]
                  : locale === "fr"
                    ? ["SIGNAL D'HARMONIE", "MOMENT IDÉAL", "CE QUE VOUS CHERCHEZ"]
                    : locale === "it"
                      ? ["SEGNALE DI SINTONIA", "MOMENTO IDEALE", "CIÒ CHE CERCHI"]
                      : ["SINAL DE SINTONIA", "MOMENTO IDEAL", "O QUE VOCÊ BUSCA"];
            const personaIcons = [
              <HouseGlyph key="p0" className="w-4 h-4" />,
              <Sparkles key="p1" className="w-4 h-4" />,
              <Compass key="p2" className="w-4 h-4" />,
            ];
            return (
              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1.05fr 0.95fr", gap: 24, alignItems: "start" }}>
                <div>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                    {hp.yearEnergyEyebrow}
                  </div>
                  <h3 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.12, color: "#101622", marginBottom: 14 }}>
                    {hp.yearEnergyTitle}
                  </h3>
                  <p style={{ fontSize: 15.5, lineHeight: 1.58, color: "#1E293B", marginBottom: 20 }}>
                    {richTheme.energyIntro}
                  </p>

                  <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(16,22,34,0.1)" }}>
                    {richTheme.energyPoints.map((pt: { title: string; text: string }, i: number) => {
                      const PillarIcon = pillarIcons[i % pillarIcons.length];
                      return (
                        <motion.div
                          key={pt.title}
                          initial={{ opacity: 0, y: 12 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.36, delay: i * 0.08 }}
                          style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: "1px solid rgba(16,22,34,0.1)" }}
                        >
                          <span
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: 13,
                              background: h.bg1,
                              color: h.envDark,
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                              marginTop: 2
                            }}
                          >
                            <PillarIcon className="w-[18px] h-[18px]" />
                          </span>
                          <div>
                            <h4 style={{ fontSize: 16.5, fontWeight: 800, color: "#101622", marginBottom: 4 }}>{pt.title}</h4>
                            <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "#384357" }}>{pt.text}</p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                <div style={{ padding: isMob ? "22px 18px" : "28px 26px", borderRadius: 26, background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`, border: "1px solid rgba(16,22,34,0.08)" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 8 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark }}>
                      {fmt(hp.idealProfileEyebrow, { code: h.code })}
                    </div>
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 999,
                        background: "rgba(255,253,249,0.75)",
                        color: h.envDark,
                        display: "grid",
                        placeItems: "center"
                      }}
                      aria-hidden="true"
                    >
                      <HouseGlyph className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="v2-serif" style={{ fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1.12, color: "#101622", marginBottom: 16 }}>
                    {fmt(hp.idealProfileTitle, { code: h.code })}
                  </h3>

                  <AnimatedList
                    accentColor={h.env}
                    accentSoft={h.bg1}
                    items={richTheme.personas.map((persona: { text: string }, i: number) => ({
                      id: `${h.id}-persona-${i}`,
                      icon: personaIcons[i % personaIcons.length],
                      badge: personaBadges[i % personaBadges.length],
                      text: persona.text,
                    }))}
                  />
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ATO 3: OS 8 FOCOS DE VIDA INTERATIVOS */}
      <section
        id="focos"
        style={{
          padding: isMob ? "56px 20px" : "80px min(4vw, 56px)",
          background: `linear-gradient(180deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
          scrollMarginTop: 60
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <SolarFocusShowcase
            eyebrow={fmt(hp.focusEyebrow, { code: h.code })}
            titleLead={fmt(hp.focusTitleLead, { code: h.code })}
            titleAccent={hp.focusTitleAccent}
            items={sortedFocos.map((f, idx) => ({
              id: f.id,
              label: f.label,
              score: f.score,
              unlocked: true,
              isTop: idx === 0,
              text: f.text
            }))}
            selectedId={activeFoco.id}
            onSelect={(focusId) => {
              const foundIdx = sortedFocos.findIndex((item) => item.id === focusId);
              if (foundIdx >= 0) setSelectedFocus(foundIdx);
            }}
            accent={h.env}
            accentDark={h.envDark}
            ticket={h.ticket}
            houseCode={h.code}
            contextTag={`${ui.common.houseWord} ${h.code}`}
            selectedLabel={activeFoco.label}
            selectedScore={activeFoco.score}
            selectedDescription={activeFoco.text}
            topItemId={sortedFocos[0]?.id}
            pillars={[
              { num: "01", title: hp.pillar1Title, desc: hp.pillar1Desc },
              { num: "02", title: hp.pillar2Title, desc: hp.pillar2Desc },
              { num: "03", title: hp.pillar3Title, desc: hp.pillar3Desc }
            ]}
          />
        </div>
      </section>

      {/* ATO 4: CRÉDITOS + NAVEGAÇÃO ENTRE CASAS */}
      <CreditsStageV2 id="planos" focusHouseId={h.id} initialPkg="3" />

      <div style={{ background: "#F4EAE0", padding: isMob ? "18px 20px 28px" : "22px min(4vw, 56px) 44px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <Link className="v2-pill-btn" to={`/casas/${prevId}`}>← {ui.common.houseWord} {String(prevId).padStart(2, "0")}</Link>
          <Link className="v2-pill-btn" to="/#colecao">{hp.all12Link}</Link>
          <Link className="v2-pill-btn" to={`/casas/${nextId}`}>{ui.common.houseWord} {String(nextId).padStart(2, "0")} →</Link>
        </div>
      </div>

      <V2Footer />
      <V2IosTabBar activeTab="houses" />

      <style>{`
        .v2-hero-rail { max-width: 1120px; margin: 0 auto; }
        .v2-hero-card {
          border-radius: 30px;
          background: #FFFDF9;
          border: 1px solid rgba(255,255,255,0.92);
          display: grid;
          grid-template-columns: minmax(0, 0.96fr) minmax(0, 1.04fr);
          min-height: 470px;
          overflow: hidden;
        }
        .v2-hero-left {
          min-width: 0;
          padding: 42px 44px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 24px;
        }
        .v2-hero-media { position: relative; min-height: 470px; overflow: hidden; margin-right: -1px; }
        .v2-chroma-dock {
          margin: 22px auto 0;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .v2-chroma-chip {
          height: 8px;
          width: 18px;
          border-radius: 999px;
          opacity: 0.34;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          text-decoration: none;
          transition: all 240ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .v2-chroma-chip:hover { opacity: 0.88; transform: translateY(-1px); }
        .v2-chroma-chip.on {
          width: auto;
          height: 26px;
          padding: 0 11px;
          opacity: 1;
          color: #FFFDF9;
          font-size: 10.5px;
          font-weight: 800;
          letter-spacing: 0.08em;
          white-space: nowrap;
          box-shadow: 0 8px 18px -8px rgba(16,22,34,0.45);
        }
        .v2-chroma-arrow {
          width: 22px;
          height: 30px;
          display: inline-grid;
          place-items: center;
          font-size: 22px;
          line-height: 1;
          text-decoration: none;
          opacity: 0.55;
          flex-shrink: 0;
          transition: opacity 160ms ease;
        }
        .v2-chroma-arrow:hover { opacity: 1; }
        .v2-nudge-r { animation: v2NudgeR 1.6s ease-in-out 1.2s 2; }
        .v2-nudge-l { animation: v2NudgeL 1.6s ease-in-out 1.2s 2; }
        @keyframes v2NudgeR { 0%,100% { transform: translateX(0); } 40% { transform: translateX(5px); } 70% { transform: translateX(0); } }
        @keyframes v2NudgeL { 0%,100% { transform: translateX(0); } 40% { transform: translateX(-5px); } 70% { transform: translateX(0); } }
        @media (prefers-reduced-motion: reduce) { .v2-nudge-r, .v2-nudge-l { animation: none; } }
        @media (max-width: 960px) {
          .v2-hero-card { grid-template-columns: minmax(0, 1fr); border-radius: 24px; min-height: auto; }
          .v2-hero-media { order: -1; min-height: 230px; }
          .v2-hero-left { padding: 22px 20px 24px; gap: 18px; }
          .v2-chroma-dock { gap: 4px; margin-top: 16px; }
          .v2-chroma-chip { width: 11px; height: 7px; }
          .v2-chroma-chip.on { width: auto; height: 24px; padding: 0 9px; font-size: 10px; }
          .v2-chroma-arrow { width: 20px; height: 28px; font-size: 20px; }
        }
      `}</style>
    </div>
  );
}
