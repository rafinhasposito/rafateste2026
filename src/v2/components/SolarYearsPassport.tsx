import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Edit3, MapPin, Sparkles } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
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
  pastBadge: string;
  activeBadge: string;
  futureBadge: string;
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
}

const COPY: Record<SupportedLocale, PassportCopy> = {
  pt: {
    eyebrow: "✦ PASSAPORTE DE ANOS · SUA LINHA DO TEMPO",
    title: "Onde você passou × Ciclo Atual × Mais indicada pro próximo ano",
    pastBadge: "PASSADO",
    activeBadge: "ESTE ANO",
    futureBadge: "RECOMENDADA",
    openDossier: "Abrir dossiê →",
    seeHouse: "Explorar Casa →",
    editCity: "Alterar",
    addPastTitle: "Onde você passou em {year}?",
    addPastCta: "+ Incluir cidade de {year}",
    addNowTitle: "Onde você passou em {year}?",
    addNowCta: "+ Informar cidade de {year}",
    recommendedLabel: "Mais indicada pro seu Foco em {focus}",
    planNextCta: "Ver cidades para {year} →",
    housePrefix: "Casa",
  },
  es: {
    eyebrow: "✦ PASAPORTE DE AÑOS · TU LÍNEA DE TIEMPO",
    title: "Dónde estuviste × Ciclo Actual × Más indicada para el próximo año",
    pastBadge: "PASADO",
    activeBadge: "ESTE AÑO",
    futureBadge: "RECOMENDADA",
    openDossier: "Abrir dosier →",
    seeHouse: "Explorar Casa →",
    editCity: "Cambiar",
    addPastTitle: "¿Dónde pasaste {year}?",
    addPastCta: "+ Añadir ciudad de {year}",
    addNowTitle: "¿Dónde pasaste {year}?",
    addNowCta: "+ Indicar ciudad de {year}",
    recommendedLabel: "Más indicada para tu Foco en {focus}",
    planNextCta: "Ver ciudades para {year} →",
    housePrefix: "Casa",
  },
  en: {
    eyebrow: "✦ YEARS PASSPORT · YOUR TIMELINE",
    title: "Where you spent it × Current Cycle × Best match for next year",
    pastBadge: "PAST",
    activeBadge: "THIS YEAR",
    futureBadge: "RECOMMENDED",
    openDossier: "Open dossier →",
    seeHouse: "Explore House →",
    editCity: "Change",
    addPastTitle: "Where were you in {year}?",
    addPastCta: "+ Add {year} city",
    addNowTitle: "Where were you in {year}?",
    addNowCta: "+ Add {year} city",
    recommendedLabel: "Top match for your {focus} Focus",
    planNextCta: "Explore {year} cities →",
    housePrefix: "House",
  },
  fr: {
    eyebrow: "✦ PASSEPORT DES ANNÉES · VOTRE CHRONOLOGIE",
    title: "Où vous l'avez passé × Cycle Actuel × Recommandée l'an prochain",
    pastBadge: "PASSÉ",
    activeBadge: "CETTE ANNÉE",
    futureBadge: "RECOMMANDÉE",
    openDossier: "Ouvrir dossier →",
    seeHouse: "Explorer Maison →",
    editCity: "Modifier",
    addPastTitle: "Où étiez-vous en {year} ?",
    addPastCta: "+ Ajouter la ville {year}",
    addNowTitle: "Où étiez-vous en {year} ?",
    addNowCta: "+ Indiquer la ville {year}",
    recommendedLabel: "Idéale pour votre Focus {focus}",
    planNextCta: "Voir les villes {year} →",
    housePrefix: "Maison",
  },
  it: {
    eyebrow: "✦ PASSAPORTO DEGLI ANNI · LA TUA CRONOLOGIA",
    title: "Dove sei stato × Ciclo Attuale × Consigliata per il prossimo anno",
    pastBadge: "PASSATO",
    activeBadge: "QUEST'ANNO",
    futureBadge: "CONSIGLIATA",
    openDossier: "Apri dossier →",
    seeHouse: "Esplora Casa →",
    editCity: "Cambia",
    addPastTitle: "Dove hai passato il {year}?",
    addPastCta: "+ Aggiungi città {year}",
    addNowTitle: "Dove hai passato il {year}?",
    addNowCta: "+ Inserisci città {year}",
    recommendedLabel: "Più indicata per il tuo Focus {focus}",
    planNextCta: "Vedi città per il {year} →",
    housePrefix: "Casa",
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

  const nowYear = new Date().getFullYear();
  const currentCycleYear = cycleStatus?.cycleStartYear ?? nowYear;
  const pastYear = currentCycleYear - 1;
  const futureYear = cycleStatus?.nextBirthdayYear ?? currentCycleYear + 1;

  // Past year: official passport entry OR explicit past_audit consultation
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

  // Current year: ONLY confirmed official passport entry (so random simulations don't impersonate where user spent their birthday!)
  const officialCurrent = officialPassportYears[String(currentCycleYear)] || null;

  // Future year: recommended House for the user's Focus (with direct link to plan)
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
          gap: 10,
          marginBottom: isMob ? 12 : 20,
        }}
      >
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#9A6E14", marginBottom: 2 }}>
            {copy.eyebrow}
          </div>
          {!isMob && (
            <div style={{ fontSize: 14, fontWeight: 700, color: "#101622" }}>{copy.title}</div>
          )}
        </div>

        <div
          style={
            isMob
              ? {
                  display: "flex",
                  gap: 10,
                  overflowX: "auto",
                  scrollSnapType: "x mandatory",
                  paddingBottom: 4,
                  WebkitOverflowScrolling: "touch",
                }
              : {
                  display: "grid",
                  gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                  gap: 12,
                }
          }
        >
          {/* SLOT 1: PASSADO (ex: 2025) */}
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
                  style={{
                    flex: isMob ? "0 0 80%" : undefined,
                    scrollSnapAlign: isMob ? "start" : undefined,
                    borderRadius: 18,
                    padding: "14px 15px",
                    background: `linear-gradient(145deg, ${h.bg1}55 0%, #FFFDF9 72%)`,
                    border: "1px solid rgba(16, 22, 34, 0.1)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 999, background: "rgba(16,22,34,0.08)", color: "#384357" }}>
                      {copy.pastBadge}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: h.envDark, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle2 size={13} />
                      {resolvedPast.year}
                    </span>
                  </div>
                  <div>
                    <div className="v2-serif" style={{ fontSize: 17, lineHeight: 1.15, color: h.envDark, marginBottom: 2 }}>
                      {copy.housePrefix} {h.code} · {h.cover}
                    </div>
                    {resolvedPast.city && (
                      <div style={{ fontSize: 12, color: "#54637F", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {resolvedPast.city}
                      </div>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <Link to={detailLink} style={{ fontSize: 11.5, fontWeight: 800, color: h.envDark, textDecoration: "none" }}>
                      {resolvedPast.consultationId ? copy.openDossier : copy.seeHouse}
                    </Link>
                    <button
                      type="button"
                      onClick={() => openModalFor(pastYear, resolvedPast.city)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#54637F",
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
              );
            })()
          ) : (
            <button
              type="button"
              onClick={() => openModalFor(pastYear)}
              style={{
                flex: isMob ? "0 0 80%" : undefined,
                scrollSnapAlign: isMob ? "start" : undefined,
                borderRadius: 18,
                padding: "14px 15px",
                background: "#FAF6F0",
                border: "1.5px dashed rgba(16, 22, 34, 0.18)",
                color: "#101622",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 6 }}>
                <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 999, background: "rgba(16,22,34,0.08)", color: "#54637F" }}>
                  {copy.pastBadge}
                </span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#54637F" }}>{pastYear}</span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: "#101622", display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={14} style={{ color: "#9A6E14", flexShrink: 0 }} />
                <span>{copy.addPastTitle.replace("{year}", String(pastYear))}</span>
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#9A6E14" }}>
                {copy.addPastCta.replace("{year}", String(pastYear))}
              </div>
            </button>
          )}

          {/* SLOT 2: CICLO ATUAL (ex: 2026 — SEMPRE REAL/CONFIRMADO) */}
          {officialCurrent ? (
            (() => {
              const h = getHouseV2(officialCurrent.houseId);
              const detailLink = officialCurrent.consultationId
                ? `/resultado/${h.id}?consultationId=${encodeURIComponent(officialCurrent.consultationId)}`
                : `/casas/${h.id}`;
              return (
                <div
                  style={{
                    flex: isMob ? "0 0 80%" : undefined,
                    scrollSnapAlign: isMob ? "start" : undefined,
                    borderRadius: 18,
                    padding: "14px 15px",
                    background: `linear-gradient(145deg, ${h.bg1}66 0%, #FFFDF9 72%)`,
                    border: `1.5px solid ${h.env}`,
                    boxShadow: `0 12px 26px -18px ${h.env}`,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 999, background: h.env, color: "#FFF8E6" }}>
                      {copy.activeBadge}
                    </span>
                    <span style={{ fontSize: 13, fontWeight: 800, color: h.envDark, display: "inline-flex", alignItems: "center", gap: 4 }}>
                      <CheckCircle2 size={13} />
                      {officialCurrent.year}
                    </span>
                  </div>
                  <div>
                    <div className="v2-serif" style={{ fontSize: 17, lineHeight: 1.15, color: h.envDark, marginBottom: 2 }}>
                      {copy.housePrefix} {h.code} · {h.cover}
                    </div>
                    <div style={{ fontSize: 12, color: "#54637F", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {officialCurrent.city}
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                    <Link to={detailLink} style={{ fontSize: 11.5, fontWeight: 800, color: h.envDark, textDecoration: "none" }}>
                      {officialCurrent.consultationId ? copy.openDossier : copy.seeHouse}
                    </Link>
                    <button
                      type="button"
                      onClick={() => openModalFor(currentCycleYear, officialCurrent.city)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#54637F",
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
              );
            })()
          ) : (
            <button
              type="button"
              onClick={() => openModalFor(currentCycleYear)}
              style={{
                flex: isMob ? "0 0 80%" : undefined,
                scrollSnapAlign: isMob ? "start" : undefined,
                borderRadius: 18,
                padding: "14px 15px",
                background: "rgba(245, 217, 147, 0.14)",
                border: "1.5px dashed rgba(154, 110, 20, 0.58)",
                color: "#101622",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 10,
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: 6 }}>
                <span style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.1em", padding: "3px 8px", borderRadius: 999, background: "#101622", color: "#F5D993" }}>
                  {copy.activeBadge}
                </span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#9A6E14" }}>{currentCycleYear}</span>
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 800, color: "#101622", display: "flex", alignItems: "center", gap: 6 }}>
                <MapPin size={14} style={{ color: "#9A6E14", flexShrink: 0 }} />
                <span>{copy.addNowTitle.replace("{year}", String(currentCycleYear))}</span>
              </div>
              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#9A6E14" }}>
                {copy.addNowCta.replace("{year}", String(currentCycleYear))}
              </div>
            </button>
          )}

          {/* SLOT 3: PRÓXIMA VIRADA (ex: 2027 — A CASA MAIS INDICADA PRO SEU FOCO) */}
          <Link
            to={`/consultar?mode=house&house=${recHouse.id}&year=${futureYear}&focus=${recFocusKey}`}
            style={{
              flex: isMob ? "0 0 80%" : undefined,
              scrollSnapAlign: isMob ? "start" : undefined,
              borderRadius: 18,
              padding: "14px 15px",
              background: `linear-gradient(145deg, ${recHouse.bg1}4A 0%, #FFFDF9 75%)`,
              border: `1px solid ${recHouse.env}44`,
              textDecoration: "none",
              color: "#101622",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 800,
                  letterSpacing: "0.1em",
                  padding: "3px 8px",
                  borderRadius: 999,
                  background: "rgba(214, 155, 43, 0.16)",
                  color: "#8B5E12",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <Sparkles size={10} />
                {copy.futureBadge}
              </span>
              <span style={{ fontSize: 13, fontWeight: 800, color: recHouse.envDark }}>{futureYear}</span>
            </div>
            <div>
              <div className="v2-serif" style={{ fontSize: 17, lineHeight: 1.15, color: recHouse.envDark, marginBottom: 2 }}>
                {copy.housePrefix} {recHouse.code} · {recHouse.cover}
              </div>
              <div style={{ fontSize: 11.5, color: "#54637F", fontWeight: 600 }}>
                {copy.recommendedLabel.replace("{focus}", recFocusName)}
              </div>
            </div>
            <div style={{ fontSize: 11.5, fontWeight: 800, color: recHouse.envDark }}>
              {copy.planNextCta.replace("{year}", String(futureYear))}
            </div>
          </Link>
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
