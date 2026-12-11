import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Edit3, MapPin, Play, Sparkles } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { translatePlaceDisplay } from "@/lib/astroI18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import {
  useSolarIdentity,
  type SolarConsultationSummary,
  type SolarFocusId,
} from "../context/SolarIdentityContext";
import { SolarPassportCityModal } from "./SolarPassportCityModal";

interface PassportCopy {
  eyebrow: string;
  title: string;
  pastLabel: string;
  activeLabel: string;
  futureLabel: string;
  openDossier: string;
  seeHouse: string;
  editCity: string;
  addPastTitle: string;
  addPastCta: string;
  addNowTitle: string;
  addNowCta: string;
  recommendedLabel: string;
  planNextCta: string;
  housePrefix: string;
  previewEnergyAria: string;
}

const COPY: Record<SupportedLocale, PassportCopy> = {
  pt: {
    eyebrow: "Sua jornada ano a ano",
    title: "Do seu último aniversário ao próximo destino",
    pastLabel: "Ciclo anterior · {year}",
    activeLabel: "Ciclo atual · {year}",
    futureLabel: "Indicação para {year}",
    openDossier: "Abrir dossiê →",
    seeHouse: "Explorar Casa →",
    editCity: "Alterar cidade",
    addPastTitle: "Onde você passou seu aniversário de {year}?",
    addPastCta: "Informar cidade de {year}",
    addNowTitle: "Onde você passou seu aniversário de {year}?",
    addNowCta: "Informar cidade de {year}",
    recommendedLabel: "Mais indicada para o seu foco em {focus}",
    planNextCta: "Ver cidades para {year} →",
    housePrefix: "Casa",
    previewEnergyAria: "Reproduzir energia da Casa",
  },
  es: {
    eyebrow: "Tu recorrido año tras año",
    title: "Desde tu último cumpleaños hasta tu próximo destino",
    pastLabel: "Ciclo anterior · {year}",
    activeLabel: "Ciclo actual · {year}",
    futureLabel: "Indicación para {year}",
    openDossier: "Abrir dosier →",
    seeHouse: "Explorar Casa →",
    editCity: "Cambiar ciudad",
    addPastTitle: "¿Dónde pasaste tu cumpleaños de {year}?",
    addPastCta: "Indicar ciudad de {year}",
    addNowTitle: "¿Dónde pasaste tu cumpleaños de {year}?",
    addNowCta: "Indicar ciudad de {year}",
    recommendedLabel: "Más indicada para tu foco en {focus}",
    planNextCta: "Ver ciudades para {year} →",
    housePrefix: "Casa",
    previewEnergyAria: "Reproducir energía de la Casa",
  },
  en: {
    eyebrow: "Your journey year by year",
    title: "From your last birthday to your next destination",
    pastLabel: "Previous cycle · {year}",
    activeLabel: "Current cycle · {year}",
    futureLabel: "Recommended for {year}",
    openDossier: "Open dossier →",
    seeHouse: "Explore House →",
    editCity: "Change city",
    addPastTitle: "Where did you spend your {year} birthday?",
    addPastCta: "Enter {year} city",
    addNowTitle: "Where did you spend your {year} birthday?",
    addNowCta: "Enter {year} city",
    recommendedLabel: "Top match for your focus in {focus}",
    planNextCta: "Explore {year} cities →",
    housePrefix: "House",
    previewEnergyAria: "Play House energy preview",
  },
  fr: {
    eyebrow: "Votre parcours année après année",
    title: "De votre dernier anniversaire à votre prochaine destination",
    pastLabel: "Cycle précédent · {year}",
    activeLabel: "Cycle en cours · {year}",
    futureLabel: "Suggestion pour {year}",
    openDossier: "Ouvrir le dossier →",
    seeHouse: "Explorer la Maison →",
    editCity: "Changer la ville",
    addPastTitle: "Où avez-vous passé votre anniversaire {year} ?",
    addPastCta: "Indiquer la ville de {year}",
    addNowTitle: "Où avez-vous passé votre anniversaire {year} ?",
    addNowCta: "Indiquer la ville de {year}",
    recommendedLabel: "La plus indiquée pour votre focus en {focus}",
    planNextCta: "Voir les villes pour {year} →",
    housePrefix: "Maison",
    previewEnergyAria: "Lire l'aperçu de la Maison",
  },
  it: {
    eyebrow: "Il tuo percorso anno dopo anno",
    title: "Dal tuo ultimo compleanno alla prossima destinazione",
    pastLabel: "Ciclo precedente · {year}",
    activeLabel: "Ciclo attuale · {year}",
    futureLabel: "Indicazione per il {year}",
    openDossier: "Apri dossier →",
    seeHouse: "Esplora Casa →",
    editCity: "Cambia città",
    addPastTitle: "Dove hai trascorso il tuo compleanno del {year}?",
    addPastCta: "Inserisci la città del {year}",
    addNowTitle: "Dove hai trascorso il tuo compleanno del {year}?",
    addNowCta: "Inserisci la città del {year}",
    recommendedLabel: "Più indicata per il tuo focus in {focus}",
    planNextCta: "Scopri le città per il {year} →",
    housePrefix: "Casa",
    previewEnergyAria: "Riproduci energia della Casa",
  },
};

function getRowHouseId(row: SolarConsultationSummary): number {
  const n = Number(row.goal || row.result?.house?.id || row.result?.house_number || 1);
  return Number.isInteger(n) && n >= 1 && n <= 12 ? n : 1;
}

function getRowCity(row: SolarConsultationSummary): string | null {
  const res = row.result;
  if (typeof res?.city === "string" && res.city.trim()) return res.city.trim();
  if (typeof res?.selected_city === "string" && res.selected_city.trim()) return res.selected_city.trim();
  if (typeof res?.destination?.city === "string" && res.destination.city.trim()) return res.destination.city.trim();
  if (Array.isArray(res?.cities) && res.cities[0]?.name) return String(res.cities[0].name);
  if (typeof row.origin === "string" && row.origin.trim()) return row.origin.trim();
  return null;
}

interface EnergyMediaBannerProps {
  poster: string;
  video: string;
  label: string;
  accent: string;
  isPlaying: boolean;
  reducedMotion: boolean;
  onTogglePlay: (e: React.MouseEvent) => void;
  playAria: string;
  isActiveBadge?: boolean;
  isRecommended?: boolean;
}

const EnergyMediaBanner: React.FC<EnergyMediaBannerProps> = ({
  poster,
  video,
  label,
  accent,
  isPlaying,
  reducedMotion,
  onTogglePlay,
  playAria,
  isActiveBadge,
  isRecommended,
}) => (
  <div
    style={{
      position: "relative",
      width: "100%",
      height: 108,
      overflow: "hidden",
      background: "#0B101B",
    }}
  >
    <img
      src={poster}
      alt=""
      aria-hidden="true"
      loading="lazy"
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
        transform: isPlaying ? "scale(1.03)" : "scale(1)",
        transition: "transform 480ms cubic-bezier(0.22, 1, 0.36, 1)",
      }}
    />
    {isPlaying && !reducedMotion && (
      <video
        src={video}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        }}
      />
    )}
    <div
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(180deg, rgba(8,12,22,0.52) 0%, rgba(8,12,22,0.12) 48%, rgba(8,12,22,0.68) 100%)",
        pointerEvents: "none",
      }}
    />
    <div
      style={{
        position: "absolute",
        top: 10,
        left: 12,
        right: 12,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          padding: "4px 10px",
          borderRadius: 999,
          background: isActiveBadge
            ? accent
            : isRecommended
              ? "rgba(245, 217, 147, 0.94)"
              : "rgba(11, 16, 27, 0.72)",
          color: isRecommended ? "#101622" : "#FFFDF9",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: "0.02em",
        }}
      >
        {isRecommended && <Sparkles size={11} />}
        {isActiveBadge && <CheckCircle2 size={11} />}
        <span>{label}</span>
      </span>

      {!reducedMotion && (
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={playAria}
          style={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.28)",
            background: isPlaying ? "rgba(245, 217, 147, 0.92)" : "rgba(11, 16, 27, 0.62)",
            color: isPlaying ? "#101622" : "#FFFDF9",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <Play size={11} fill="currentColor" style={{ marginLeft: 1 }} />
        </button>
      )}
    </div>
  </div>
);

export interface SolarYearsPassportProps {
  consultations: SolarConsultationSummary[];
  isMob: boolean;
  onRequestEditBirth?: () => void;
}

export const SolarYearsPassport: React.FC<SolarYearsPassportProps> = ({
  consultations,
  isMob,
  onRequestEditBirth,
}) => {
  const { locale, ui, getHouseV2 } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const focusMetas = ui.dossierCards.focusArc.metas as Record<
    SolarFocusId,
    { tag: string; name: string; subtitle: string }
  >;

  const {
    cycleStatus,
    preferredFocus,
    recommendedHouseId,
    officialPassportYears,
  } = useSolarIdentity();

  const [modalYear, setModalYear] = useState<number | null>(null);
  const [modalInitialCity, setModalInitialCity] = useState("");
  const [playingSlot, setPlayingSlot] = useState<"past" | "active" | "future" | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const nowYear = new Date().getFullYear();
  const currentCycleYear = cycleStatus?.cycleStartYear ?? nowYear;
  const pastYear = currentCycleYear - 1;
  const futureYear = cycleStatus?.nextBirthdayYear ?? currentCycleYear + 1;

  const officialPast = officialPassportYears[String(pastYear)] || null;
  const pastAuditRow = consultations.find(
    (c) => c.mode === "past_audit" && (Number(c.year) === pastYear || Number(c.year) < currentCycleYear)
  );
  const resolvedPast = officialPast
    ? {
        year: officialPast.year,
        houseId: officialPast.houseId,
        city: officialPast.city,
        consultationId: officialPast.consultationId || null,
        isPastAudit: false,
      }
    : pastAuditRow
      ? {
          year: Number(pastAuditRow.year) || pastYear,
          houseId: getRowHouseId(pastAuditRow),
          city: getRowCity(pastAuditRow) || "",
          consultationId: pastAuditRow.id,
          isPastAudit: true,
        }
      : null;

  const officialCurrent = officialPassportYears[String(currentCycleYear)] || null;

  const recFocusKey: SolarFocusId = preferredFocus || "dinheiro";
  const recFocusName = focusMetas[recFocusKey]?.name || recFocusKey;
  const recHouse = getHouseV2(recommendedHouseId || 2);

  const openModalFor = (year: number, initCity = "") => {
    setModalInitialCity(initCity);
    setModalYear(year);
  };

  return (
    <>
      <div
        data-years-passport
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          marginBottom: isMob ? 14 : 22,
        }}
      >
        <div>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 3 }}>
            {copy.eyebrow}
          </div>
          {!isMob && (
            <div style={{ fontSize: 15, fontWeight: 700, color: "#101622" }}>{copy.title}</div>
          )}
        </div>

        <div
          style={
            isMob
              ? {
                  display: "flex",
                  gap: 12,
                  overflowX: "auto",
                  scrollSnapType: "x mandatory",
                  paddingBottom: 4,
                  WebkitOverflowScrolling: "touch",
                }
              : {
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 14,
                }
          }
        >
          {/* SLOT 1: CICLO ANTERIOR (2025) */}
          {resolvedPast ? (
            (() => {
              const h = getHouseV2(resolvedPast.houseId);
              const detailLink = resolvedPast.consultationId
                ? resolvedPast.isPastAudit
                  ? `/consulta-gratis?consultationId=${encodeURIComponent(resolvedPast.consultationId)}`
                  : `/resultado/${h.id}?consultationId=${encodeURIComponent(resolvedPast.consultationId)}`
                : `/casas/${h.id}`;
              return (
                <div
                  onMouseEnter={() => !isMob && setPlayingSlot("past")}
                  onMouseLeave={() => !isMob && setPlayingSlot((cur) => (cur === "past" ? null : cur))}
                  style={{
                    flex: isMob ? "0 0 82%" : undefined,
                    scrollSnapAlign: isMob ? "start" : undefined,
                    borderRadius: 20,
                    overflow: "hidden",
                    background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
                    border: `1.5px solid ${h.env}38`,
                    boxShadow: `0 16px 34px -22px ${h.envDark}66`,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <EnergyMediaBanner
                    poster={h.poster}
                    video={h.video}
                    label={copy.pastLabel.replace("{year}", String(resolvedPast.year))}
                    accent={h.env}
                    isPlaying={playingSlot === "past"}
                    reducedMotion={reducedMotion}
                    playAria={copy.previewEnergyAria}
                    onTogglePlay={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setPlayingSlot((cur) => (cur === "past" ? null : "past"));
                    }}
                  />
                  <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10, flex: 1 }}>
                    <div>
                      <div className="v2-serif" style={{ fontSize: 18, lineHeight: 1.15, color: h.envDark, marginBottom: 3 }}>
                        {copy.housePrefix} {h.code} · {h.cover}
                      </div>
                      {resolvedPast.city && (
                        <div style={{ fontSize: 12.5, color: h.envDark, opacity: 0.78, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {translatePlaceDisplay(resolvedPast.city, locale)}
                        </div>
                      )}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingTop: 8, borderTop: `1px solid ${h.envDark}18` }}>
                      <Link to={detailLink} style={{ fontSize: 12, fontWeight: 800, color: h.envDark, textDecoration: "none" }}>
                        {resolvedPast.consultationId ? copy.openDossier : copy.seeHouse}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openModalFor(pastYear, resolvedPast.city)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: h.envDark,
                          opacity: 0.72,
                          background: "transparent",
                          border: 0,
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        <Edit3 size={11} />
                        <span>{copy.editCity}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <button
              type="button"
              onClick={() => openModalFor(pastYear)}
              style={{
                flex: isMob ? "0 0 82%" : undefined,
                scrollSnapAlign: isMob ? "start" : undefined,
                borderRadius: 20,
                padding: "18px 16px",
                background: "#FAF6F0",
                border: "1.5px dashed rgba(16, 22, 34, 0.18)",
                color: "#101622",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
                textAlign: "left",
                cursor: "pointer",
                minHeight: 204,
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, color: "#54637F" }}>
                {copy.pastLabel.replace("{year}", String(pastYear))}
              </span>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", lineHeight: 1.35, display: "flex", alignItems: "flex-start", gap: 7 }}>
                <MapPin size={16} style={{ color: "#9A6E14", flexShrink: 0, marginTop: 2 }} />
                <span>{copy.addPastTitle.replace("{year}", String(pastYear))}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "#9A6E14" }}>
                {copy.addPastCta.replace("{year}", String(pastYear))} →
              </div>
            </button>
          )}

          {/* SLOT 2: CICLO ATUAL (2026) */}
          {officialCurrent ? (
            (() => {
              const h = getHouseV2(officialCurrent.houseId);
              const detailLink = officialCurrent.consultationId
                ? `/resultado/${h.id}?consultationId=${encodeURIComponent(officialCurrent.consultationId)}`
                : `/casas/${h.id}`;
              return (
                <div
                  onMouseEnter={() => !isMob && setPlayingSlot("active")}
                  onMouseLeave={() => !isMob && setPlayingSlot((cur) => (cur === "active" ? null : cur))}
                  style={{
                    flex: isMob ? "0 0 82%" : undefined,
                    scrollSnapAlign: isMob ? "start" : undefined,
                    borderRadius: 20,
                    overflow: "hidden",
                    background: `linear-gradient(155deg, ${h.env} 0%, ${h.envDark} 100%)`,
                    border: "1.5px solid rgba(245, 217, 147, 0.42)",
                    boxShadow: `0 20px 40px -20px ${h.envDark}`,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <EnergyMediaBanner
                    poster={h.poster}
                    video={h.video}
                    label={copy.activeLabel.replace("{year}", String(officialCurrent.year))}
                    accent={h.env}
                    isActiveBadge
                    isPlaying={playingSlot === "active"}
                    reducedMotion={reducedMotion}
                    playAria={copy.previewEnergyAria}
                    onTogglePlay={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setPlayingSlot((cur) => (cur === "active" ? null : "active"));
                    }}
                  />
                  <div style={{ padding: "14px 16px 16px", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10, flex: 1 }}>
                    <div>
                      <div className="v2-serif" style={{ fontSize: 18, lineHeight: 1.15, color: "#FFFDF9", marginBottom: 3 }}>
                        {copy.housePrefix} {h.code} · {h.cover}
                      </div>
                      <div style={{ fontSize: 12.5, color: "rgba(255, 248, 230, 0.8)", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {translatePlaceDisplay(officialCurrent.city, locale)}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingTop: 8, borderTop: "1px solid rgba(255, 255, 255, 0.16)" }}>
                      <Link to={detailLink} style={{ fontSize: 12, fontWeight: 800, color: "#F5D993", textDecoration: "none" }}>
                        {officialCurrent.consultationId ? copy.openDossier : copy.seeHouse}
                      </Link>
                      <button
                        type="button"
                        onClick={() => openModalFor(currentCycleYear, officialCurrent.city)}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: "rgba(255, 248, 230, 0.78)",
                          background: "transparent",
                          border: 0,
                          cursor: "pointer",
                          padding: 0,
                        }}
                      >
                        <Edit3 size={11} />
                        <span>{copy.editCity}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <button
              type="button"
              onClick={() => openModalFor(currentCycleYear)}
              style={{
                flex: isMob ? "0 0 82%" : undefined,
                scrollSnapAlign: isMob ? "start" : undefined,
                borderRadius: 20,
                padding: "18px 16px",
                background: "rgba(245, 217, 147, 0.14)",
                border: "1.5px dashed rgba(154, 110, 20, 0.58)",
                color: "#101622",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14,
                textAlign: "left",
                cursor: "pointer",
                minHeight: 204,
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 800, color: "#9A6E14" }}>
                {copy.activeLabel.replace("{year}", String(currentCycleYear))}
              </span>
              <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", lineHeight: 1.35, display: "flex", alignItems: "flex-start", gap: 7 }}>
                <MapPin size={16} style={{ color: "#9A6E14", flexShrink: 0, marginTop: 2 }} />
                <span>{copy.addNowTitle.replace("{year}", String(currentCycleYear))}</span>
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 800, color: "#9A6E14" }}>
                {copy.addNowCta.replace("{year}", String(currentCycleYear))} →
              </div>
            </button>
          )}

          {/* SLOT 3: INDICAÇÃO PARA O PRÓXIMO ANO (2027) */}
          <div
            onMouseEnter={() => !isMob && setPlayingSlot("future")}
            onMouseLeave={() => !isMob && setPlayingSlot((cur) => (cur === "future" ? null : cur))}
            style={{
              flex: isMob ? "0 0 82%" : undefined,
              scrollSnapAlign: isMob ? "start" : undefined,
              borderRadius: 20,
              overflow: "hidden",
              background: `linear-gradient(155deg, ${recHouse.bg1} 0%, ${recHouse.bg2} 100%)`,
              border: `1.5px solid ${recHouse.env}44`,
              boxShadow: `0 16px 34px -22px ${recHouse.envDark}66`,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <EnergyMediaBanner
              poster={recHouse.poster}
              video={recHouse.video}
              label={copy.futureLabel.replace("{year}", String(futureYear))}
              accent={recHouse.env}
              isRecommended
              isPlaying={playingSlot === "future"}
              reducedMotion={reducedMotion}
              playAria={copy.previewEnergyAria}
              onTogglePlay={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setPlayingSlot((cur) => (cur === "future" ? null : "future"));
              }}
            />
            <Link
              to={`/consultar?mode=house&house=${recHouse.id}&year=${futureYear}&focus=${recFocusKey}`}
              style={{
                padding: "14px 16px 16px",
                textDecoration: "none",
                color: "#101622",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 10,
                flex: 1,
              }}
            >
              <div>
                <div className="v2-serif" style={{ fontSize: 18, lineHeight: 1.15, color: recHouse.envDark, marginBottom: 3 }}>
                  {copy.housePrefix} {recHouse.code} · {recHouse.cover}
                </div>
                <div style={{ fontSize: 12, color: recHouse.envDark, opacity: 0.78, fontWeight: 600 }}>
                  {copy.recommendedLabel.replace("{focus}", recFocusName)}
                </div>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: recHouse.envDark, paddingTop: 8, borderTop: `1px solid ${recHouse.envDark}18` }}>
                {copy.planNextCta.replace("{year}", String(futureYear))}
              </div>
            </Link>
          </div>
        </div>
      </div>

      <SolarPassportCityModal
        open={modalYear !== null}
        year={modalYear ?? currentCycleYear}
        initialCity={modalInitialCity}
        onClose={() => setModalYear(null)}
        onRequestEditBirth={onRequestEditBirth}
      />
    </>
  );
};
