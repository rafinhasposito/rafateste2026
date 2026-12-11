import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Calendar, Sparkles, ChevronLeft, ChevronRight, MapPin, Edit3 } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { translateCity } from "@/lib/astroI18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { useSolarIdentity } from "../context/SolarIdentityContext";
import { SolarPassportCityModal } from "./SolarPassportCityModal";

interface CockpitCopy {
  eyebrow: string;
  dayCounter: string;
  daysLeftPlural: string;
  daysLeftSingular: string;
  birthdayToday: string;
  activeHouseCity: string;
  activeHouseOnly: string;
  changeCity: string;
  addWhereSpentCta: string;
  addWhereSpentSub: string;
  monthHeading: string;
  youAreHere: string;
  backToCurrent: string;
  attentionLabel: string;
  openActiveDossier: string;
  planNextYear: string;
  missingBirthTitle: string;
  missingBirthSub: string;
  fillBirthCta: string;
  fullMonths: string[];
  ordinals: string[];
}

const COPY: Record<SupportedLocale, CockpitCopy> = {
  pt: {
    eyebrow: "Seu ciclo de 365 dias · Roteiro do ano",
    dayCounter: "Dia {day} de {total}",
    daysLeftPlural: "Faltam {days} dias para sua virada de {year}",
    daysLeftSingular: "Falta 1 dia para sua virada de {year}",
    birthdayToday: "Sua virada solar é hoje",
    activeHouseCity: "Casa {code} · {cover} em {city}",
    activeHouseOnly: "Casa {code} · {cover} ativa neste ciclo",
    changeCity: "Alterar cidade",
    addWhereSpentCta: "Informar onde passei meu aniversário de {year}",
    addWhereSpentSub: "Informe a cidade real onde você passou a virada de {year} para ver sua Casa ativa e o roteiro exato de cada mês aqui no perfil.",
    monthHeading: "{ord} mês do ciclo · {month} de {year}",
    youAreHere: "Você está neste mês",
    backToCurrent: "Voltar ao mês atual",
    attentionLabel: "Atenção",
    openActiveDossier: "Abrir dossiê completo →",
    planNextYear: "Planejar virada de {year} →",
    missingBirthTitle: "Ative o roteiro do seu ano",
    missingBirthSub: "Informe sua data de nascimento nos Dados para acompanhar seu roteiro mês a mês e a contagem regressiva até a próxima virada.",
    fillBirthCta: "Informar data de nascimento →",
    fullMonths: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"],
    ordinals: ["1º", "2º", "3º", "4º", "5º", "6º", "7º", "8º", "9º", "10º", "11º", "12º"],
  },
  es: {
    eyebrow: "Tu ciclo de 365 días · Ruta del año",
    dayCounter: "Día {day} de {total}",
    daysLeftPlural: "Faltan {days} días para tu vuelta de {year}",
    daysLeftSingular: "Falta 1 día para tu vuelta de {year}",
    birthdayToday: "Tu vuelta solar es hoy",
    activeHouseCity: "Casa {code} · {cover} en {city}",
    activeHouseOnly: "Casa {code} · {cover} activa en este ciclo",
    changeCity: "Cambiar ciudad",
    addWhereSpentCta: "Indicar dónde pasé mi cumpleaños de {year}",
    addWhereSpentSub: "Indica la ciudad real de tu vuelta de {year} para ver tu Casa activa y la guía mes a mes aquí en tu perfil.",
    monthHeading: "{ord} mes del ciclo · {month} de {year}",
    youAreHere: "Estás en este mes",
    backToCurrent: "Volver al mes actual",
    attentionLabel: "Atención",
    openActiveDossier: "Abrir dosier completo →",
    planNextYear: "Planificar vuelta de {year} →",
    missingBirthTitle: "Activa la ruta de tu año",
    missingBirthSub: "Guarda tu fecha de nacimiento en Datos para seguir tu guía mes a mes y la cuenta regresiva.",
    fillBirthCta: "Completar fecha de nacimiento →",
    fullMonths: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
    ordinals: ["1.º", "2.º", "3.º", "4.º", "5.º", "6.º", "7.º", "8.º", "9.º", "10.º", "11.º", "12.º"],
  },
  en: {
    eyebrow: "Your 365-day cycle · Year roadmap",
    dayCounter: "Day {day} of {total}",
    daysLeftPlural: "{days} days until your {year} Solar Return",
    daysLeftSingular: "1 day until your {year} Solar Return",
    birthdayToday: "Your Solar Return is today",
    activeHouseCity: "House {code} · {cover} in {city}",
    activeHouseOnly: "House {code} · {cover} active this cycle",
    changeCity: "Change city",
    addWhereSpentCta: "Enter where I spent my {year} birthday",
    addWhereSpentSub: "Enter the real city of your {year} Solar Return to unlock your active House and month-by-month roadmap here.",
    monthHeading: "{ord} month of cycle · {month} {year}",
    youAreHere: "You are in this month",
    backToCurrent: "Back to current month",
    attentionLabel: "Watch out",
    openActiveDossier: "Open full dossier →",
    planNextYear: "Plan {year} return →",
    missingBirthTitle: "Activate your year roadmap",
    missingBirthSub: "Add your birth date in Birth Data to unlock your live month-by-month guide and countdown.",
    fillBirthCta: "Add birth date →",
    fullMonths: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    ordinals: ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"],
  },
  fr: {
    eyebrow: "Votre cycle de 365 jours · Feuille de route",
    dayCounter: "Jour {day} sur {total}",
    daysLeftPlural: "{days} jours avant votre retour solaire de {year}",
    daysLeftSingular: "1 jour avant votre retour solaire de {year}",
    birthdayToday: "Votre retour solaire est aujourd'hui",
    activeHouseCity: "Maison {code} · {cover} à {city}",
    activeHouseOnly: "Maison {code} · {cover} active ce cycle",
    changeCity: "Changer la ville",
    addWhereSpentCta: "Indiquer où j'ai passé mon anniversaire de {year}",
    addWhereSpentSub: "Indiquez la ville réelle de votre retour de {year} pour afficher votre Maison active et votre guide mensuel.",
    monthHeading: "{ord} mois du cycle · {month} {year}",
    youAreHere: "Vous êtes dans ce mois",
    backToCurrent: "Revenir au mois en cours",
    attentionLabel: "Attention",
    openActiveDossier: "Ouvrir le dossier complet →",
    planNextYear: "Planifier {year} →",
    missingBirthTitle: "Activez la feuille de route de votre année",
    missingBirthSub: "Indiquez votre date de naissance dans Naissance pour débloquer votre guide mensuel.",
    fillBirthCta: "Indiquer ma date →",
    fullMonths: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
    ordinals: ["1er", "2e", "3e", "4e", "5e", "6e", "7e", "8e", "9e", "10e", "11e", "12e"],
  },
  it: {
    eyebrow: "Il tuo ciclo di 365 giorni · Guida dell'anno",
    dayCounter: "Giorno {day} di {total}",
    daysLeftPlural: "Mancano {days} giorni al tuo ritorno solare del {year}",
    daysLeftSingular: "Manca 1 giorno al tuo ritorno solare del {year}",
    birthdayToday: "Il tuo ritorno solare è oggi",
    activeHouseCity: "Casa {code} · {cover} a {city}",
    activeHouseOnly: "Casa {code} · {cover} attiva in questo ciclo",
    changeCity: "Cambia città",
    addWhereSpentCta: "Inserisci dove ho passato il compleanno del {year}",
    addWhereSpentSub: "Inserisci la città reale del tuo compleanno del {year} per attivare la Casa del ciclo e la guida mese per mese.",
    monthHeading: "{ord} mese del ciclo · {month} {year}",
    youAreHere: "Sei in questo mese",
    backToCurrent: "Torna al mese attuale",
    attentionLabel: "Attenzione",
    openActiveDossier: "Apri dossier completo →",
    planNextYear: "Pianifica il {year} →",
    missingBirthTitle: "Attiva la guida del tuo anno",
    missingBirthSub: "Inserisci la tua data di nascita in Dati per sbloccare la guida mensile e il conto alla rovescia.",
    fillBirthCta: "Inserisci data di nascita →",
    fullMonths: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
    ordinals: ["1º", "2º", "3º", "4º", "5º", "6º", "7º", "8º", "9º", "10º", "11º", "12º"],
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
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", color: "#F5D993", marginBottom: 5 }}>
            <Sparkles size={12} />
            <span>{copy.eyebrow}</span>
          </div>
          <div className="v2-serif" style={{ fontSize: isMob ? 18 : 22, color: "#FFFDF9", marginBottom: 4 }}>
            {copy.missingBirthTitle}
          </div>
          <p style={{ fontSize: 13, lineHeight: 1.48, color: "rgba(255, 248, 230, 0.74)", margin: 0, maxWidth: "60ch" }}>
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
  const monthHeaderLabel = copy.monthHeading
    .replace("{ord}", copy.ordinals[viewMonthIdx] || `${viewMonthIdx + 1}º`)
    .replace("{month}", copy.fullMonths[calDate.getMonth()] || "")
    .replace("{year}", String(calDate.getFullYear()));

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
      : cycleStatus.daysRemaining === 1
        ? copy.daysLeftSingular.replace("{year}", String(cycleStatus.nextBirthdayYear))
        : copy.daysLeftPlural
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
        {/* Top row: Eyebrow + Countdown por extenso */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: "0.04em", color: "#F5D993" }}>
            <Compass size={13} />
            <span>{copy.eyebrow}</span>
          </div>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 12px",
              borderRadius: 999,
              background: "rgba(245, 217, 147, 0.14)",
              border: "1px solid rgba(245, 217, 147, 0.28)",
              color: "#F5D993",
              fontSize: 11.5,
              fontWeight: 700,
            }}
          >
            <Calendar size={12} />
            <span>{countdownBadge}</span>
          </span>
        </div>

        {/* Main status row: Dia X de 365 + Real House/City + Alterar cidade */}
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
              <span style={{ fontSize: 12.5, fontWeight: 700, color: "#F5D993" }}>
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
                        .replace("{city}", translateCity(cycleStatus.activeCity, locale))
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
                    padding: "3px 10px",
                    borderRadius: 999,
                    border: "1px solid rgba(255,255,255,0.2)",
                    background: "rgba(255,255,255,0.08)",
                    color: "#F5D993",
                    fontSize: 11,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <Edit3 size={10} />
                  <span>{copy.changeCity}</span>
                </button>
              </div>
            ) : (
              <div style={{ fontSize: isMob ? 12.5 : 13.5, color: "rgba(255, 248, 230, 0.78)", lineHeight: 1.48, maxWidth: "58ch" }}>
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
                aria-label={`${copy.ordinals[idx] || idx + 1} mês`}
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

        {/* REAL MONTHLY GUIDE ("O Roteiro do Seu Ano") — ZERO ABREVIAÇÕES */}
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
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: "#F5D993" }}>
                  {monthHeaderLabel}
                </span>
                {viewMonthIdx === liveMonthIdx ? (
                  <span style={{ fontSize: 12, fontWeight: 600, color: "rgba(255, 248, 230, 0.72)" }}>
                    · {copy.youAreHere}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setViewMonthIdx(liveMonthIdx)}
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: 999,
                      border: "1px solid rgba(245, 217, 147, 0.35)",
                      background: "transparent",
                      color: "#F5D993",
                      cursor: "pointer",
                    }}
                  >
                    {copy.backToCurrent}
                  </button>
                )}
              </div>

              <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                <button
                  type="button"
                  aria-label={locale === "en" ? "Previous month" : locale === "es" ? "Mes anterior" : locale === "fr" ? "Mois précédent" : locale === "it" ? "Mese precedente" : "Mês anterior"}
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
                  aria-label={locale === "en" ? "Next month" : locale === "es" ? "Mes siguiente" : locale === "fr" ? "Mois suivant" : locale === "it" ? "Mese successivo" : "Próximo mês"}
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
