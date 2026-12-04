import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, Plus, Sparkles } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { useSolarIdentity, type SolarConsultationSummary } from "../context/SolarIdentityContext";

interface PassportCopy {
  eyebrow: string;
  title: string;
  pastBadge: string;
  activeBadge: string;
  futureBadge: string;
  openDossier: string;
  emptyPastTitle: string;
  emptyPastCta: string;
  emptyNowTitle: string;
  emptyNowCta: string;
  emptyFutureTitle: string;
  emptyFutureCta: string;
  housePrefix: string;
  cityFallback: string;
}

const COPY: Record<SupportedLocale, PassportCopy> = {
  pt: {
    eyebrow: "✦ PASSAPORTE DE ANOS · LINHA DO TEMPO",
    title: "Passado × Ciclo Atual × Próxima Virada",
    pastBadge: "PASSADO",
    activeBadge: "ATIVO AGORA",
    futureBadge: "PRÓXIMA VIRADA",
    openDossier: "Abrir dossiê →",
    emptyPastTitle: "Valide seu último aniversário",
    emptyPastCta: "Testar grátis →",
    emptyNowTitle: "Descubra a Casa do ciclo atual",
    emptyNowCta: "Calcular ciclo →",
    emptyFutureTitle: "Destino em aberto",
    emptyFutureCta: "Planejar {year} →",
    housePrefix: "Casa",
    cityFallback: "Mapa calculado",
  },
  es: {
    eyebrow: "✦ PASAPORTE DE AÑOS · LÍNEA DE TIEMPO",
    title: "Pasado × Ciclo Actual × Próxima Vuelta",
    pastBadge: "PASADO",
    activeBadge: "ACTIVO AHORA",
    futureBadge: "PRÓXIMA VUELTA",
    openDossier: "Abrir dosier →",
    emptyPastTitle: "Valida tu último cumpleaños",
    emptyPastCta: "Probar gratis →",
    emptyNowTitle: "Descubre la Casa de este ciclo",
    emptyNowCta: "Calcular ciclo →",
    emptyFutureTitle: "Destino por elegir",
    emptyFutureCta: "Planificar {year} →",
    housePrefix: "Casa",
    cityFallback: "Mapa calculado",
  },
  en: {
    eyebrow: "✦ YEARS PASSPORT · TIMELINE",
    title: "Past × Active Cycle × Next Return",
    pastBadge: "PAST",
    activeBadge: "ACTIVE NOW",
    futureBadge: "NEXT RETURN",
    openDossier: "Open dossier →",
    emptyPastTitle: "Verify your last birthday",
    emptyPastCta: "Free audit →",
    emptyNowTitle: "See your current cycle House",
    emptyNowCta: "Calculate cycle →",
    emptyFutureTitle: "Destination open",
    emptyFutureCta: "Plan {year} →",
    housePrefix: "House",
    cityFallback: "Chart calculated",
  },
  fr: {
    eyebrow: "✦ PASSEPORT DES ANNÉES · CHRONOLOGIE",
    title: "Passé × Cycle Actuel × Prochain Retour",
    pastBadge: "PASSÉ",
    activeBadge: "ACTIF",
    futureBadge: "PROCHAIN RETOUR",
    openDossier: "Ouvrir dossier →",
    emptyPastTitle: "Vérifiez votre dernier anniversaire",
    emptyPastCta: "Tester gratuitement →",
    emptyNowTitle: "Découvrez la Maison en cours",
    emptyNowCta: "Calculer le cycle →",
    emptyFutureTitle: "Destination ouverte",
    emptyFutureCta: "Planifier {year} →",
    housePrefix: "Maison",
    cityFallback: "Carte calculée",
  },
  it: {
    eyebrow: "✦ PASSAPORTO DEGLI ANNI · CRONOLOGIA",
    title: "Passato × Ciclo Attuale × Prossima Svolta",
    pastBadge: "PASSATO",
    activeBadge: "ATTIVO ORA",
    futureBadge: "PROSSIMA SVOLTA",
    openDossier: "Apri dossier →",
    emptyPastTitle: "Verifica l'ultimo compleanno",
    emptyPastCta: "Prova gratis →",
    emptyNowTitle: "Scopri la Casa del ciclo attivo",
    emptyNowCta: "Calcola ciclo →",
    emptyFutureTitle: "Destinazione aperta",
    emptyFutureCta: "Pianifica {year} →",
    housePrefix: "Casa",
    cityFallback: "Mappa calcolata",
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
}

export const SolarYearsPassport: React.FC<SolarYearsPassportProps> = ({
  consultations,
  isMob,
}) => {
  const { locale, getHouseV2 } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const { cycleStatus, preferredFocus } = useSolarIdentity();

  const nowYear = new Date().getFullYear();
  const currentCycleYear = cycleStatus?.cycleStartYear ?? nowYear;
  const pastYear = currentCycleYear - 1;
  const futureYear = cycleStatus?.nextBirthdayYear ?? currentCycleYear + 1;

  const findForYear = (yr: number, fallbackPast = false): SolarConsultationSummary | null => {
    const exact = consultations.find((c) => Number(c.year) === yr);
    if (exact) return exact;
    if (fallbackPast) {
      return consultations.find((c) => c.mode === "past_audit" || Number(c.year) < currentCycleYear) || null;
    }
    return null;
  };

  const slots = [
    {
      kind: "past" as const,
      year: pastYear,
      badge: copy.pastBadge,
      row: findForYear(pastYear, true),
      emptyTitle: copy.emptyPastTitle,
      emptyCta: copy.emptyPastCta,
      emptyTo: "/consulta-gratis",
    },
    {
      kind: "active" as const,
      year: currentCycleYear,
      badge: copy.activeBadge,
      row: findForYear(currentCycleYear),
      emptyTitle: copy.emptyNowTitle,
      emptyCta: copy.emptyNowCta,
      emptyTo: `/consultar?year=${currentCycleYear}${preferredFocus ? `&focus=${preferredFocus}` : ""}`,
    },
    {
      kind: "future" as const,
      year: futureYear,
      badge: copy.futureBadge,
      row: findForYear(futureYear),
      emptyTitle: copy.emptyFutureTitle,
      emptyCta: copy.emptyFutureCta.replace("{year}", String(futureYear)),
      emptyTo: `/consultar?year=${futureYear}${preferredFocus ? `&focus=${preferredFocus}` : ""}`,
    },
  ];

  return (
    <div
      data-years-passport
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        marginBottom: isMob ? 10 : 20,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#9A6E14", marginBottom: 2 }}>
            {copy.eyebrow}
          </div>
          {!isMob && (
            <div style={{ fontSize: 14, fontWeight: 700, color: "#101622" }}>{copy.title}</div>
          )}
        </div>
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
        {slots.map((slot) => {
          const isNow = slot.kind === "active";
          if (slot.row) {
            const hId = getRowHouseId(slot.row);
            const h = getHouseV2(hId);
            const city = getRowCity(slot.row) || copy.cityFallback;
            const url =
              slot.row.mode === "past_audit"
                ? slot.row.isLocalAudit
                  ? "/consulta-gratis"
                  : `/consulta-gratis?consultationId=${encodeURIComponent(slot.row.id)}`
                : `/resultado/${hId}?consultationId=${encodeURIComponent(slot.row.id)}`;

            return (
              <Link
                key={slot.kind}
                to={url}
                style={{
                  flex: isMob ? "0 0 78%" : undefined,
                  scrollSnapAlign: isMob ? "start" : undefined,
                  borderRadius: 18,
                  padding: "14px 15px",
                  background: `linear-gradient(145deg, ${h.bg1}55 0%, #FFFDF9 72%)`,
                  border: isNow ? `1.5px solid ${h.env}` : "1px solid rgba(16, 22, 34, 0.1)",
                  textDecoration: "none",
                  color: "#101622",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 10,
                  boxShadow: isNow ? `0 12px 26px -18px ${h.env}` : "none",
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
                      background: isNow ? h.env : "rgba(16, 22, 34, 0.08)",
                      color: isNow ? "#FFF8E6" : "#384357",
                    }}
                  >
                    {slot.badge}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: h.envDark, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <CheckCircle2 size={13} />
                    {slot.row.year || slot.year}
                  </span>
                </div>

                <div>
                  <div className="v2-serif" style={{ fontSize: 17, lineHeight: 1.15, color: h.envDark, marginBottom: 2 }}>
                    {copy.housePrefix} {h.code} · {h.cover}
                  </div>
                  <div style={{ fontSize: 12, color: "#54637F", fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {city}
                  </div>
                </div>

                <div style={{ fontSize: 11.5, fontWeight: 800, color: h.envDark, display: "inline-flex", alignItems: "center", gap: 4 }}>
                  <span>{copy.openDossier}</span>
                </div>
              </Link>
            );
          }

          return (
            <Link
              key={slot.kind}
              to={slot.emptyTo}
              style={{
                flex: isMob ? "0 0 78%" : undefined,
                scrollSnapAlign: isMob ? "start" : undefined,
                borderRadius: 18,
                padding: "14px 15px",
                background: isNow ? "rgba(245, 217, 147, 0.14)" : "#FAF6F0",
                border: isNow ? "1.5px dashed rgba(154, 110, 20, 0.55)" : "1.5px dashed rgba(16, 22, 34, 0.16)",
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
                    background: isNow ? "#101622" : "rgba(16, 22, 34, 0.08)",
                    color: isNow ? "#F5D993" : "#54637F",
                  }}
                >
                  {slot.badge}
                </span>
                <span style={{ fontSize: 13, fontWeight: 800, color: "#54637F" }}>{slot.year}</span>
              </div>

              <div>
                <div style={{ fontSize: 13.5, fontWeight: 800, color: "#101622", marginBottom: 2, display: "flex", alignItems: "center", gap: 5 }}>
                  {slot.kind === "future" ? <Sparkles size={13} style={{ color: "#C8911E" }} /> : <Plus size={13} style={{ color: "#54637F" }} />}
                  <span>{slot.emptyTitle}</span>
                </div>
              </div>

              <div style={{ fontSize: 11.5, fontWeight: 800, color: "#9A6E14", display: "inline-flex", alignItems: "center", gap: 4 }}>
                <span>{slot.emptyCta}</span>
                <ArrowRight size={12} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
