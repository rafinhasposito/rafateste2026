import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Calendar, Sparkles, ChevronLeft, ChevronRight, MapPin, Edit3 } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { useSolarIdentity } from "../context/SolarIdentityContext";
import { SolarPassportCityModal } from "./SolarPassportCityModal";

interface CockpitCopy {
  eyebrow: string;
  dayCounter: string;
  daysLeft: string;
  birthdayToday: string;
  activeHouseCity: string;
  activeHouseOnly: string;
  confirmedBadge: string;
  changeCity: string;
  addWhereSpentCta: string;
  addWhereSpentSub: string;
  roadmapEyebrow: string;
  monthLabel: string;
  nowPill: string;
  backToNow: string;
  attentionLabel: string;
  openActiveDossier: string;
  planNextYear: string;
  missingBirthTitle: string;
  missingBirthSub: string;
  fillBirthCta: string;
  shortMonths: string[];
}

const COPY: Record<SupportedLocale, CockpitCopy> = {
  pt: {
    eyebrow: "✦ COCKPIT 365 DIAS · O ROTEIRO DO SEU ANO",
    dayCounter: "Dia {day} de {total}",
    daysLeft: "Faltam {days}d pra virada {year}",
    birthdayToday: "✦ Virada Solar hoje!",
    activeHouseCity: "Casa {code} · {cover} em {city}",
    activeHouseOnly: "Casa {code} · {cover} ativa neste ciclo",
    confirmedBadge: "Confirmado",
    changeCity: "Alterar cidade",
    addWhereSpentCta: "+ Informar onde passei meu aniversário de {year}",
    addWhereSpentSub: "Informe a cidade real onde você passou a virada de {year} para ver sua Casa ativa e o roteiro exato de cada mês aqui no perfil.",
    roadmapEyebrow: "O ROTEIRO DO SEU ANO",
    monthLabel: "Mês {num} · {mon}/{yr}",
    nowPill: "MÊS ATUAL",
    backToNow: "Voltar ao atual",
    attentionLabel: "Atenção",
    openActiveDossier: "Abrir dossiê completo →",
    planNextYear: "Planejar virada {year} →",
    missingBirthTitle: "Ative seu Cockpit de 365 Dias",
    missingBirthSub: "Informe sua data de nascimento nos Dados para acompanhar seu roteiro mês a mês e a contagem regressiva até a próxima virada.",
    fillBirthCta: "Informar data de nascimento →",
    shortMonths: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  },
  es: {
    eyebrow: "✦ COCKPIT 365 DÍAS · LA RUTA DE TU AÑO",
    dayCounter: "Día {day} de {total}",
    daysLeft: "Faltan {days}d para {year}",
    birthdayToday: "✦ ¡Vuelta Solar hoy!",
    activeHouseCity: "Casa {code} · {cover} en {city}",
    activeHouseOnly: "Casa {code} · {cover} activa en este ciclo",
    confirmedBadge: "Confirmado",
    changeCity: "Cambiar ciudad",
    addWhereSpentCta: "+ Indicar dónde pasé mi cumpleaños de {year}",
    addWhereSpentSub: "Indica la ciudad real de tu vuelta {year} para ver tu Casa activa y la guía mes a mes aquí en tu perfil.",
    roadmapEyebrow: "LA RUTA DE TU AÑO",
    monthLabel: "Mes {num} · {mon}/{yr}",
    nowPill: "MES ACTUAL",
    backToNow: "Volver al actual",
    attentionLabel: "Atención",
    openActiveDossier: "Abrir dosier completo →",
    planNextYear: "Planificar {year} →",
    missingBirthTitle: "Activa tu Cockpit de 365 Días",
    missingBirthSub: "Guarda tu fecha de nacimiento en Datos para seguir tu guía mes a mes y la cuenta regresiva.",
    fillBirthCta: "Completar fecha de nacimiento →",
    shortMonths: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  },
  en: {
    eyebrow: "✦ 365-DAY COCKPIT · YOUR YEAR ROADMAP",
    dayCounter: "Day {day} of {total}",
    daysLeft: "{days}d until {year} return",
    birthdayToday: "✦ Solar Return today!",
    activeHouseCity: "House {code} · {cover} in {city}",
    activeHouseOnly: "House {code} · {cover} active this cycle",
    confirmedBadge: "Confirmed",
    changeCity: "Change city",
    addWhereSpentCta: "+ Add where I spent my {year} birthday",
    addWhereSpentSub: "Enter the real city of your {year} Solar Return to unlock your live House and month-by-month roadmap here.",
    roadmapEyebrow: "YOUR YEAR ROADMAP",
    monthLabel: "Month {num} · {mon}/{yr}",
    nowPill: "CURRENT MONTH",
    backToNow: "Back to current",
    attentionLabel: "Watch out",
    openActiveDossier: "Open full dossier →",
    planNextYear: "Plan {year} return →",
    missingBirthTitle: "Activate your 365-Day Cockpit",
    missingBirthSub: "Add your birth date in Birth Data to unlock your live month-by-month guide and countdown.",
    fillBirthCta: "Add birth date →",
    shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  fr: {
    eyebrow: "✦ COCKPIT 365 JOURS · FEUILLE DE ROUTE",
    dayCounter: "Jour {day} sur {total}",
    daysLeft: "J-{days} avant {year}",
    birthdayToday: "✦ Retour Solaire aujourd'hui !",
    activeHouseCity: "Maison {code} · {cover} à {city}",
    activeHouseOnly: "Maison {code} · {cover} active ce cycle",
    confirmedBadge: "Confirmé",
    changeCity: "Changer la ville",
    addWhereSpentCta: "+ Indiquer où j'ai passé mon anniversaire {year}",
    addWhereSpentSub: "Indiquez la ville réelle de votre retour {year} pour afficher votre Maison active et votre guide mois par mois.",
    roadmapEyebrow: "FEUILLE DE ROUTE DE L'ANNÉE",
    monthLabel: "Mois {num} · {mon}/{yr}",
    nowPill: "MOIS ACTUEL",
    backToNow: "Mois en cours",
    attentionLabel: "Attention",
    openActiveDossier: "Ouvrir le dossier →",
    planNextYear: "Planifier {year} →",
    missingBirthTitle: "Activez votre Cockpit 365 Jours",
    missingBirthSub: "Indiquez votre date de naissance dans Naissance pour débloquer votre guide mensuel.",
    fillBirthCta: "Indiquer ma date →",
    shortMonths: ["Jan", "Fév", "Mar", "Avr", "Mai", "Jun", "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc"],
  },
  it: {
    eyebrow: "✦ COCKPIT 365 GIORNI · LA TUA GUIDA",
    dayCounter: "Giorno {day} di {total}",
    daysLeft: "-{days}g alla svolta {year}",
    birthdayToday: "✦ Ritorno Solare oggi!",
    activeHouseCity: "Casa {code} · {cover} a {city}",
    activeHouseOnly: "Casa {code} · {cover} attiva in questo ciclo",
    confirmedBadge: "Confermato",
    changeCity: "Cambia città",
    addWhereSpentCta: "+ Inserisci dove ho passato il compleanno {year}",
    addWhereSpentSub: "Inserisci la città reale del tuo compleanno {year} per attivare la Casa del ciclo e la guida mese per mese.",
    roadmapEyebrow: "LA GUIDA DEL TUO ANNO",
    monthLabel: "Mese {num} · {mon}/{yr}",
    nowPill: "MESE ATTUALE",
    backToNow: "Torna all'attuale",
    attentionLabel: "Attenzione",
    openActiveDossier: "Apri dossier completo →",
    planNextYear: "Pianifica {year} →",
    missingBirthTitle: "Attiva il tuo Cockpit 365 Giorni",
    missingBirthSub: "Inserisci la tua data di nascita in Dati per sbloccare la guida mensile e il conto alla rovescia.",
    fillBirthCta: "Inserisci data di nascita →",
    shortMonths: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
  },
};

export interface SolarCockpit365CardProps {
  isMob: boolean;
  onRequestEditBirth?: () => void;
}

export const SolarCockpit365Card: React.FC<SolarCockpit365CardProps> = ({
  isMob,
  onRequestEditBirth,
}) => {
  const { locale, getHouseV2, getDefinitiveGuide } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const { cycleStatus, birthdayMonthDay, preferredFocus } = useSolarIdentity();

  const liveMonthIdx = useMemo(() => {
    if (!cycleStatus) return 0;
    return Math.min(11, Math.max(0, Math.floor(((cycleStatus.dayOfYear - 1) / cycleStatus.totalDays) * 12)));
  }, [cycleStatus]);

  const [viewMonthIdx, setViewMonthIdx] = useState(liveMonthIdx);
  const [cityModalOpen, setCityModalOpen] = useState(false);

  useEffect(() => {
    setViewMonthIdx(liveMonthIdx);
  }, [liveMonthIdx]);

  if (!cycleStatus) {
    return (
      <section
        data-cockpit-365="missing-birth"
        style={{
          borderRadius: isMob ? 20 : 26,
          background: "#0B101B",
          color: "#FFF8E6",
          border: "1px solid rgba(245, 217, 147, 0.24)",
          padding: isMob ? "16px" : "22px 26px",
          display: "flex",
          flexDirection: isMob ? "column" : "row",
          alignItems: isMob ? "stretch" : "center",
          justifyContent: "space-between",
          gap: 14,
          boxShadow: "0 18px 42px -24px rgba(11, 16, 27, 0.5)",
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#F5D993", marginBottom: 5 }}>
            <Sparkles size={12} />
            <span>{copy.eyebrow}</span>
          </div>
          <div className="v2-serif" style={{ fontSize: isMob ? 18 : 22, color: "#FFFDF9", marginBottom: 4 }}>
            {copy.missingBirthTitle}
          </div>
          <p style={{ fontSize: 12.5, lineHeight: 1.45, color: "rgba(255, 248, 230, 0.72)", margin: 0, maxWidth: "60ch" }}>
            {copy.missingBirthSub}
          </p>
        </div>
        {onRequestEditBirth && (
          <button
            type="button"
            onClick={onRequestEditBirth}
            style={{
              height: 42,
              padding: "0 18px",
              borderRadius: 999,
              border: 0,
              background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
              color: "#101622",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
            }}
          >
            {copy.fillBirthCta}
          </button>
        )}
      </section>
    );
  }

  const activeHouse = cycleStatus.activeHouseId ? getHouseV2(cycleStatus.activeHouseId) : null;
  const guide = activeHouse ? getDefinitiveGuide(activeHouse.id) : null;
  const monthEntry = guide?.months?.[Math.min(11, Math.max(0, viewMonthIdx))] || null;

  const calDate = birthdayMonthDay
    ? new Date(cycleStatus.cycleStartYear, birthdayMonthDay.month - 1 + viewMonthIdx, 1)
    : new Date(cycleStatus.cycleStartYear, viewMonthIdx, 1);
  const monthHeaderLabel = copy.monthLabel
    .replace("{num}", String(viewMonthIdx + 1).padStart(2, "0"))
    .replace("{mon}", copy.shortMonths[calDate.getMonth()] || "")
    .replace("{yr}", String(calDate.getFullYear()).slice(-2));

  const activeConsult = cycleStatus.activeConsultation;
  const activeDossierUrl = activeConsult
    ? activeConsult.mode === "past_audit"
      ? activeConsult.isLocalAudit
        ? "/consulta-gratis"
        : `/consulta-gratis?consultationId=${encodeURIComponent(activeConsult.id)}`
      : `/resultado/${cycleStatus.activeHouseId || 1}?consultationId=${encodeURIComponent(activeConsult.id)}`
    : activeHouse
      ? `/casas/${activeHouse.id}`
      : null;

  const countdownBadge =
    cycleStatus.daysRemaining === 0
      ? copy.birthdayToday
      : copy.daysLeft
          .replace("{days}", String(cycleStatus.daysRemaining))
          .replace("{year}", String(cycleStatus.nextBirthdayYear));

  return (
    <>
      <section
        data-cockpit-365="active"
        style={{
          borderRadius: isMob ? 20 : 28,
          background: "linear-gradient(145deg, #0D1422 0%, #090E18 100%)",
          color: "#FFF8E6",
          border: "1px solid rgba(245, 217, 147, 0.28)",
          padding: isMob ? "16px" : "24px 28px",
          boxShadow: "0 22px 50px -24px rgba(11, 16, 27, 0.58)",
          display: "flex",
          flexDirection: "column",
          gap: isMob ? 12 : 16,
        }}
      >
        {/* Top row: Eyebrow + Countdown pill */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#F5D993" }}>
            <Compass size={13} />
            <span>{copy.eyebrow}</span>
          </div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "4px 10px",
              borderRadius: 999,
              background: "rgba(245, 217, 147, 0.14)",
              border: "1px solid rgba(245, 217, 147, 0.3)",
              color: "#F5D993",
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            <Calendar size={11} />
            <span>{countdownBadge}</span>
          </span>
        </div>

        {/* Main status row: Day X/365 + Real House/City + Edit where spent */}
        <div
          style={{
            display: "flex",
            flexDirection: isMob ? "column" : "row",
            alignItems: isMob ? "flex-start" : "flex-end",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 10, flexWrap: "wrap", marginBottom: 4 }}>
              <span className="v2-serif" style={{ fontSize: isMob ? 23 : 28, lineHeight: 1.05, color: "#FFFDF9" }}>
                {copy.dayCounter
                  .replace("{day}", String(cycleStatus.dayOfYear))
                  .replace("{total}", String(cycleStatus.totalDays))}
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: "#F5D993" }}>
                {cycleStatus.progressPct}%
              </span>
            </div>

            {activeHouse ? (
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, fontSize: isMob ? 12.5 : 13.5, color: "rgba(255, 248, 230, 0.86)" }}>
                <strong style={{ color: "#FFFDF9", fontWeight: 700 }}>
                  {cycleStatus.activeCity
                    ? copy.activeHouseCity
                        .replace("{code}", activeHouse.code)
                        .replace("{cover}", activeHouse.cover)
                        .replace("{city}", cycleStatus.activeCity)
                    : copy.activeHouseOnly
                        .replace("{code}", activeHouse.code)
                        .replace("{cover}", activeHouse.cover)}
                </strong>
                <button
                  type="button"
                  onClick={() => setCityModalOpen(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "2px 9px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "rgba(255,255,255,0.08)",
                    color: "#F5D993",
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <Edit3 size={10} />
                  <span>{copy.changeCity}</span>
                </button>
              </div>
            ) : (
              <div style={{ fontSize: isMob ? 12.5 : 13.5, color: "rgba(255, 248, 230, 0.78)", lineHeight: 1.45, maxWidth: "58ch" }}>
                {copy.addWhereSpentSub.replace("{year}", String(cycleStatus.cycleStartYear))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, width: isMob ? "100%" : "auto", flexShrink: 0 }}>
            {activeHouse && activeDossierUrl ? (
              <Link
                to={activeDossierUrl}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 999,
                  background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                  color: "#101622",
                  fontSize: 12,
                  fontWeight: 800,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flex: isMob ? "1 1 auto" : undefined,
                }}
              >
                {copy.openActiveDossier}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                style={{
                  height: 40,
                  padding: "0 16px",
                  borderRadius: 999,
                  border: 0,
                  background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                  color: "#101622",
                  fontSize: 12.5,
                  fontWeight: 800,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  flex: isMob ? "1 1 100%" : undefined,
                }}
              >
                <MapPin size={13} />
                <span>{copy.addWhereSpentCta.replace("{year}", String(cycleStatus.cycleStartYear))}</span>
              </button>
            )}
            <Link
              to={`/consultar?year=${cycleStatus.nextBirthdayYear}${preferredFocus ? `&focus=${preferredFocus}` : ""}`}
              style={{
                height: activeHouse ? 36 : 40,
                padding: "0 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.09)",
                border: "1px solid rgba(255,255,255,0.18)",
                color: "#FFF8E6",
                fontSize: 12,
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flex: isMob ? "1 1 auto" : undefined,
              }}
            >
              {copy.planNextYear.replace("{year}", String(cycleStatus.nextBirthdayYear))}
            </Link>
          </div>
        </div>

        {/* Clean 12-month thin progress bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(12, minmax(0, 1fr))", gap: 4 }}>
          {Array.from({ length: 12 }, (_, idx) => {
            const isPast = idx < liveMonthIdx;
            const isNow = idx === liveMonthIdx;
            const isViewing = idx === viewMonthIdx;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Mês ${idx + 1}`}
                onClick={() => activeHouse && setViewMonthIdx(idx)}
                style={{
                  height: 6,
                  padding: 0,
                  border: 0,
                  borderRadius: 999,
                  cursor: activeHouse ? "pointer" : "default",
                  background: isViewing
                    ? "#FFF3D1"
                    : isNow
                      ? "#F5D993"
                      : isPast
                        ? "#D69B2B"
                        : "rgba(255,255,255,0.14)",
                  boxShadow: isViewing || isNow ? "0 0 10px rgba(245, 217, 147, 0.55)" : "none",
                }}
              />
            );
          })}
        </div>

        {/* REAL MONTHLY GUIDE ("O Roteiro do Seu Ano") FROM DEFINITIVE GUIDES */}
        {monthEntry && (
          <div
            data-cockpit-monthly-guide
            style={{
              padding: isMob ? "14px" : "18px 20px",
              borderRadius: 18,
              background: "rgba(255, 255, 255, 0.05)",
              border: "1px solid rgba(245, 217, 147, 0.18)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#F5D993" }}>
                  {monthHeaderLabel}
                </span>
                {viewMonthIdx === liveMonthIdx ? (
                  <span
                    style={{
                      fontSize: 9.5,
                      fontWeight: 800,
                      letterSpacing: "0.1em",
                      padding: "2px 8px",
                      borderRadius: 999,
                      background: "rgba(245, 217, 147, 0.2)",
                      color: "#FFF3D1",
                    }}
                  >
                    {copy.nowPill}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewMonthIdx(liveMonthIdx)}
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: "2px 8px",
                      borderRadius: 999,
                      border: "1px solid rgba(245, 217, 147, 0.35)",
                      background: "transparent",
                      color: "#F5D993",
                      cursor: "pointer",
                    }}
                  >
                    {copy.backToNow}
                  </button>
                )}
              </div>

              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  aria-label="Mês anterior"
                  disabled={viewMonthIdx === 0}
                  onClick={() => setViewMonthIdx((m) => Math.max(0, m - 1))}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#FFF8E6",
                    display: "grid",
                    placeItems: "center",
                    cursor: viewMonthIdx === 0 ? "default" : "pointer",
                    opacity: viewMonthIdx === 0 ? 0.32 : 1,
                  }}
                >
                  <ChevronLeft size={14} />
                </button>
                <button
                  type="button"
                  aria-label="Próximo mês"
                  disabled={viewMonthIdx === 11}
                  onClick={() => setViewMonthIdx((m) => Math.min(11, m + 1))}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: "50%",
                    border: "1px solid rgba(255,255,255,0.16)",
                    background: "rgba(255,255,255,0.06)",
                    color: "#FFF8E6",
                    display: "grid",
                    placeItems: "center",
                    cursor: viewMonthIdx === 11 ? "default" : "pointer",
                    opacity: viewMonthIdx === 11 ? 0.32 : 1,
                  }}
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>

            <div className="v2-serif" style={{ fontSize: isMob ? 17.5 : 20, lineHeight: 1.2, color: "#FFFDF9" }}>
              {monthEntry.title}
            </div>

            <p style={{ fontSize: isMob ? 13 : 13.8, lineHeight: 1.55, color: "rgba(255, 248, 230, 0.84)", margin: 0 }}>
              {monthEntry.action}
            </p>

            {monthEntry.attention && (
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  background: "rgba(245, 217, 147, 0.1)",
                  border: "1px solid rgba(245, 217, 147, 0.24)",
                  fontSize: 12.5,
                  lineHeight: 1.48,
                  color: "#F8E7B8",
                }}
              >
                <strong style={{ color: "#F5D993" }}>{copy.attentionLabel}:</strong> {monthEntry.attention}
              </div>
            )}
          </div>
        )}
      </section>

      <SolarPassportCityModal
        open={cityModalOpen}
        year={cycleStatus.cycleStartYear}
        initialCity={cycleStatus.activeCity || ""}
        onClose={() => setCityModalOpen(false)}
        onRequestEditBirth={onRequestEditBirth}
      />
    </>
  );
};
