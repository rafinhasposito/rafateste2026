import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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
  const [housePickerOpen, setHousePickerOpen] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);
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
    setHousePickerOpen(false);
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
    if (!housePickerOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setHousePickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setHousePickerOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [housePickerOpen]);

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

      {/* ATO 1: BOARDING PASS HERO COM VÍDEO REAL DA CASA */}
      <header
        style={{
          padding: isMob ? "72px 16px 36px" : "100px min(4vw, 56px) 68px",
          background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`
        }}
      >
        <div className="v2-bp-card">
          <div className="v2-bp-left">
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: isMob ? 16 : 20, flexWrap: "nowrap" }}>
                <span
                  style={{
                    padding: isMob ? "5px 10px" : "6px 13px",
                    borderRadius: 999,
                    background: h.env,
                    color: "#FFF8E6",
                    fontSize: isMob ? 9.5 : 10.5,
                    fontWeight: 800,
                    letterSpacing: isMob ? "0.1em" : "0.14em",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    minWidth: 0,
                  }}
                >
                  {ui.common.houseUpper} {h.code} · {h.cover}
                </span>

                {/* Seletor compacto das 12 Casas integrado ao cartão (substitui as 3 pílulas soltas do topo) */}
                <div
                  ref={pickerRef}
                  data-house-switcher
                  style={{ position: "relative", display: "inline-flex", alignItems: "center", flexShrink: 0 }}
                >
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      height: 34,
                      padding: 2,
                      borderRadius: 999,
                      background: "rgba(16, 22, 34, 0.045)",
                      border: "1px solid rgba(16, 22, 34, 0.09)",
                    }}
                  >
                    <Link
                      to={`/casas/${prevId}`}
                      aria-label={fmt(heroCopy.prevHouseAria, { code: String(prevId).padStart(2, "0") })}
                      style={{
                        height: 28,
                        padding: "0 8px",
                        borderRadius: 999,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "rgba(16,22,34,0.68)",
                        textDecoration: "none",
                      }}
                    >
                      <ChevronLeft size={13} />
                      <span>{String(prevId).padStart(2, "0")}</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setHousePickerOpen((v) => !v)}
                      aria-expanded={housePickerOpen}
                      aria-haspopup="menu"
                      aria-label={heroCopy.switchHouseAria}
                      style={{
                        height: 28,
                        padding: "0 9px",
                        borderRadius: 999,
                        border: 0,
                        background: "#FFFFFF",
                        boxShadow: "0 2px 6px rgba(16,22,34,0.08)",
                        color: "#101622",
                        fontSize: 11.5,
                        fontWeight: 800,
                        letterSpacing: "0.02em",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 3,
                        cursor: "pointer",
                      }}
                    >
                      <span>{h.code}/12</span>
                      <ChevronDown
                        size={12}
                        style={{
                          transform: housePickerOpen ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 160ms ease",
                        }}
                      />
                    </button>

                    <Link
                      to={`/casas/${nextId}`}
                      aria-label={fmt(heroCopy.nextHouseAria, { code: String(nextId).padStart(2, "0") })}
                      style={{
                        height: 28,
                        padding: "0 8px",
                        borderRadius: 999,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 2,
                        fontSize: 11.5,
                        fontWeight: 700,
                        color: "rgba(16,22,34,0.68)",
                        textDecoration: "none",
                      }}
                    >
                      <span>{String(nextId).padStart(2, "0")}</span>
                      <ChevronRight size={13} />
                    </Link>
                  </div>

                  {housePickerOpen && (
                    <div
                      role="menu"
                      data-house-switcher-menu
                      style={{
                        position: "absolute",
                        top: "calc(100% + 8px)",
                        right: 0,
                        width: isMob ? "min(256px, calc(100vw - 52px))" : 404,
                        padding: isMob ? 10 : 12,
                        borderRadius: 20,
                        background: "rgba(255, 253, 249, 0.98)",
                        backdropFilter: "blur(20px)",
                        WebkitBackdropFilter: "blur(20px)",
                        border: "1px solid rgba(16, 22, 34, 0.1)",
                        boxShadow: "0 24px 52px -16px rgba(16, 22, 34, 0.28)",
                        zIndex: 60,
                      }}
                    >
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: isMob ? "1fr" : "minmax(0, 1fr) minmax(0, 1fr)",
                          gap: isMob ? 2 : 5,
                          maxHeight: isMob ? 284 : undefined,
                          overflowY: isMob ? "auto" : undefined,
                        }}
                      >
                        {housesV2.map((item) => {
                          const isCurrent = item.id === h.id;
                          const isItemUnlocked = Boolean(unlockedHousesMap[item.id]);
                          return (
                            <Link
                              key={item.id}
                              role="menuitem"
                              to={`/casas/${item.id}`}
                              onClick={() => setHousePickerOpen(false)}
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 7,
                                padding: "7px 9px",
                                borderRadius: 11,
                                textDecoration: "none",
                                background: isCurrent ? `${item.env}16` : "transparent",
                                border: isCurrent ? `1px solid ${item.env}44` : "1px solid transparent",
                                color: "#101622",
                              }}
                            >
                              <span
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: "50%",
                                  background: item.env,
                                  flexShrink: 0,
                                }}
                              />
                              <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.56, fontVariantNumeric: "tabular-nums" }}>
                                {item.code}
                              </span>
                              <span
                                style={{
                                  fontSize: 11.5,
                                  fontWeight: isCurrent ? 800 : 600,
                                  overflow: "hidden",
                                  textOverflow: "ellipsis",
                                  whiteSpace: "nowrap",
                                  flex: 1,
                                }}
                              >
                                {item.cover}
                              </span>
                              {isItemUnlocked && (
                                <CheckCircle2 size={11} style={{ color: "#C98C1A", flexShrink: 0 }} />
                              )}
                            </Link>
                          );
                        })}
                      </div>

                      <Link
                        to="/#colecao"
                        onClick={() => setHousePickerOpen(false)}
                        style={{
                          display: "block",
                          marginTop: 8,
                          paddingTop: 8,
                          borderTop: "1px solid rgba(16, 22, 34, 0.08)",
                          textAlign: "center",
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: h.envDark,
                          textDecoration: "none",
                        }}
                      >
                        {heroCopy.all12Overview}
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {unlockedHouse ? (
                <div
                  data-house-unlocked-chip
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "4px 10px",
                    borderRadius: 999,
                    background: "rgba(214, 155, 43, 0.14)",
                    border: "1px solid rgba(214, 155, 43, 0.34)",
                    color: "#8A5806",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    marginBottom: 10,
                  }}
                >
                  <CheckCircle2 size={12} />
                  <span>
                    {fmt(heroCopy.inYourMap, { year: unlockedHouse.year })}
                    {unlockedCityLabel ? ` · ${unlockedCityLabel}` : ""}
                  </span>
                </div>
              ) : (
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
                  {fmt(hp.energyEyebrow, { code: h.code })}
                </div>
              )}

              <h1 className="v2-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.03, color: h.envDark, marginBottom: 14 }}>
                {h.title}
              </h1>
              <p style={{ fontSize: 15.5, lineHeight: 1.5, color: "rgba(16,22,34,0.8)", marginBottom: 24 }}>
                {h.oneLiner}
              </p>
            </div>

            {/* 1 único CTA protagonista adaptado ao estado real do usuário (sem botões duplicados nem faixa preta concorrente) */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {unlockedHouse && unlockedDossierUrl ? (
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    gap: isMob ? 10 : 16,
                  }}
                >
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
                      fontSize: 13,
                      fontWeight: 700,
                      color: h.envDark,
                      opacity: 0.72,
                      textDecoration: "underline",
                      textUnderlineOffset: 4,
                      width: isMob ? "100%" : undefined,
                      textAlign: isMob ? "center" : undefined,
                      padding: isMob ? "4px 0" : undefined,
                    }}
                  >
                    {heroCopy.simulateAnotherYear}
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
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        columnGap: 8,
                        rowGap: 3,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "rgba(16, 22, 34, 0.64)",
                        lineHeight: 1.45,
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                        <span style={{ color: h.env, fontWeight: 800 }}>✦</span>
                        <span>
                          {fmt(heroCopy.affinityMicro, {
                            score: focusAffinityScore,
                            focus: focusAffinityLabel,
                          })}
                        </span>
                      </span>
                      {daysUntilBirthday !== null && (
                        <span style={{ whiteSpace: "nowrap" }}>
                          ·{" "}
                          {daysUntilBirthday === 0
                            ? heroCopy.birthdayToday
                            : fmt(heroCopy.daysLeft, { days: daysUntilBirthday })}
                        </span>
                      )}
                      {recommendedHouseId && recommendedHouseId !== h.id && (
                        <Link
                          to={`/casas/${recommendedHouseId}`}
                          style={{
                            color: h.envDark,
                            fontWeight: 800,
                            textDecoration: "underline",
                            textUnderlineOffset: 3,
                            whiteSpace: "nowrap",
                          }}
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

          <div className="v2-bp-right">
            <div style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: isMob ? 16 : 20, overflow: "hidden", background: h.envDark, boxShadow: "0 22px 44px -14px rgba(16,22,34,0.24)" }}>
              <video
                key={h.id}
                src={h.video}
                poster={h.poster}
                autoPlay
                muted
                loop
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
          </div>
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
            signals={h.signals}
            envelopeUrl={envUrl}
            initialChecked={[true, false, false]}
            fullMatchMessage={fmt(hp.fullMatchMessage, { code: h.code })}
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
        .v2-bp-card {
          max-width: 1120px;
          width: 100%;
          margin: 0 auto;
          border-radius: 30px;
          background: rgba(255,255,255,0.92);
          border: 1.5px solid rgba(255,255,255,0.98);
          box-shadow: 0 32px 72px -24px rgba(16,22,34,0.2);
          display: grid;
          grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
          overflow: visible;
          position: relative;
        }
        .v2-bp-left {
          min-width: 0;
          padding: 34px 32px;
          border-right: 2px dashed rgba(16,22,34,0.12);
          border-radius: 30px 0 0 30px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .v2-bp-right {
          min-width: 0;
          padding: 24px;
          border-radius: 0 30px 30px 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.36);
        }
        @media (max-width: 960px) {
          .v2-bp-card {
            grid-template-columns: minmax(0, 1fr);
          }
          .v2-bp-right { order: -1; padding: 14px; border-radius: 30px 30px 0 0; border-bottom: 2px dashed rgba(16,22,34,0.14); }
          .v2-bp-left { border-right: 0; border-radius: 0 0 30px 30px; padding: 20px; }
        }
      `}</style>
    </div>
  );
}
