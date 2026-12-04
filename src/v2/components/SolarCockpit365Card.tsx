import React from "react";
import { Link } from "react-router-dom";
import { Compass, Calendar, Sparkles, ArrowRight } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { useSolarIdentity } from "../context/SolarIdentityContext";

interface CockpitCopy {
  eyebrow: string;
  dayCounter: string;
  daysLeft: string;
  birthdayToday: string;
  activeHouseCity: string;
  activeHouseOnly: string;
  noActiveConsult: string;
  openActiveDossier: string;
  planNextYear: string;
  missingBirthTitle: string;
  missingBirthSub: string;
  fillBirthCta: string;
  quarters: {
    q1Label: string;
    q1Tip: string;
    q2Label: string;
    q2Tip: string;
    q3Label: string;
    q3Tip: string;
    q4Label: string;
    q4Tip: string;
  };
}

const COPY: Record<SupportedLocale, CockpitCopy> = {
  pt: {
    eyebrow: "✦ COCKPIT 365 DIAS · SEU CICLO HOJE",
    dayCounter: "Dia {day} de {total}",
    daysLeft: "Faltam {days}d pra virada {year}",
    birthdayToday: "✦ Virada Solar hoje!",
    activeHouseCity: "Casa {code} · {cover} em {city}",
    activeHouseOnly: "Casa {code} · {cover} ativa neste ciclo",
    noActiveConsult: "Seu relógio solar está rodando — calcule a Casa deste ciclo ou planeje o próximo destino.",
    openActiveDossier: "Abrir dossiê ativo →",
    planNextYear: "Planejar virada {year}",
    missingBirthTitle: "Ative seu Cockpit de 365 Dias",
    missingBirthSub: "Informe sua data de nascimento nos Dados para acompanhar seu trimestre ativo e a contagem regressiva até a próxima virada.",
    fillBirthCta: "Informar data de nascimento →",
    quarters: {
      q1Label: "Q1 · Semeadura",
      q1Tip: "Fase de intenção: firme os movimentos que dão o tom do seu ano.",
      q2Label: "Q2 · Tração",
      q2Tip: "Fase de ritmo: transforme a energia da Casa em rotina visível e entregas.",
      q3Label: "Q3 · Colheita",
      q3Tip: "Fase de virada: acelere o que já deu retorno e corte o que drena energia.",
      q4Label: "Q4 · Fechamento",
      q4Tip: "Fase de preparação: encerre pendências e escolha o destino da próxima virada.",
    },
  },
  es: {
    eyebrow: "✦ COCKPIT 365 DÍAS · TU CICLO HOY",
    dayCounter: "Día {day} de {total}",
    daysLeft: "Faltan {days}d para tu vuelta {year}",
    birthdayToday: "✦ ¡Vuelta Solar hoy!",
    activeHouseCity: "Casa {code} · {cover} en {city}",
    activeHouseOnly: "Casa {code} · {cover} activa en este ciclo",
    noActiveConsult: "Tu reloj solar está activo — calcula la Casa de este ciclo o planifica tu próximo destino.",
    openActiveDossier: "Abrir dosier activo →",
    planNextYear: "Planificar vuelta {year}",
    missingBirthTitle: "Activa tu Cockpit de 365 Días",
    missingBirthSub: "Guarda tu fecha de nacimiento en Datos para seguir tu trimestre activo y la cuenta regresiva.",
    fillBirthCta: "Completar fecha de nacimiento →",
    quarters: {
      q1Label: "T1 · Siembra",
      q1Tip: "Fase de intención: fija las decisiones que marcan el tono de tu año.",
      q2Label: "T2 · Tracción",
      q2Tip: "Fase de ritmo: convierte la energía de tu Casa en acción visible.",
      q3Label: "T3 · Cosecha",
      q3Tip: "Fase de impulso: acelera lo que funciona y suelta lo que drena energía.",
      q4Label: "T4 · Cierre",
      q4Tip: "Fase de preparación: cierra pendientes y elige tu próximo destino.",
    },
  },
  en: {
    eyebrow: "✦ 365-DAY COCKPIT · YOUR CYCLE TODAY",
    dayCounter: "Day {day} of {total}",
    daysLeft: "{days}d until {year} return",
    birthdayToday: "✦ Solar Return today!",
    activeHouseCity: "House {code} · {cover} in {city}",
    activeHouseOnly: "House {code} · {cover} active this cycle",
    noActiveConsult: "Your solar clock is running — calculate this cycle's House or plan your next birthday destination.",
    openActiveDossier: "Open active dossier →",
    planNextYear: "Plan {year} return",
    missingBirthTitle: "Activate your 365-Day Cockpit",
    missingBirthSub: "Add your birth date in Birth Data to track your live quarter and countdown to your next Solar Return.",
    fillBirthCta: "Add birth date →",
    quarters: {
      q1Label: "Q1 · Seed",
      q1Tip: "Intention phase: lock in the core moves that define your solar year.",
      q2Label: "Q2 · Traction",
      q2Tip: "Momentum phase: turn your House energy into consistent visible execution.",
      q3Label: "Q3 · Harvest",
      q3Tip: "Breakthrough phase: double down on winners and cut energy leaks.",
      q4Label: "Q4 · Closing",
      q4Tip: "Preparation phase: wrap loose ends and choose your next Solar Return city.",
    },
  },
  fr: {
    eyebrow: "✦ COCKPIT 365 JOURS · VOTRE CYCLE AUJOURD'HUI",
    dayCounter: "Jour {day} sur {total}",
    daysLeft: "J-{days} avant retour {year}",
    birthdayToday: "✦ Retour Solaire aujourd'hui !",
    activeHouseCity: "Maison {code} · {cover} à {city}",
    activeHouseOnly: "Maison {code} · {cover} active ce cycle",
    noActiveConsult: "Votre horloge solaire tourne — calculez la Maison de ce cycle ou planifiez votre prochaine destination.",
    openActiveDossier: "Ouvrir le dossier actif →",
    planNextYear: "Planifier {year}",
    missingBirthTitle: "Activez votre Cockpit 365 Jours",
    missingBirthSub: "Indiquez votre date de naissance dans Naissance pour suivre votre trimestre actif et votre compte à rebours.",
    fillBirthCta: "Indiquer ma date →",
    quarters: {
      q1Label: "T1 · Semis",
      q1Tip: "Phase d'intention : posez les choix structurants de votre année.",
      q2Label: "T2 · Élan",
      q2Tip: "Phase de rythme : transformez l'énergie de la Maison en résultats concrets.",
      q3Label: "T3 · Récolte",
      q3Tip: "Phase clé : accélérez ce qui porte ses fruits et éliminez le superflu.",
      q4Label: "T4 · Clôture",
      q4Tip: "Phase de préparation : finalisez le cycle et choisissez votre prochaine ville.",
    },
  },
  it: {
    eyebrow: "✦ COCKPIT 365 GIORNI · IL TUO CICLO OGGI",
    dayCounter: "Giorno {day} di {total}",
    daysLeft: "-{days}g alla svolta {year}",
    birthdayToday: "✦ Ritorno Solare oggi!",
    activeHouseCity: "Casa {code} · {cover} a {city}",
    activeHouseOnly: "Casa {code} · {cover} attiva in questo ciclo",
    noActiveConsult: "Il tuo orologio solare è attivo — calcola la Casa di questo ciclo o pianifica la prossima meta.",
    openActiveDossier: "Apri dossier attivo →",
    planNextYear: "Pianifica {year}",
    missingBirthTitle: "Attiva il tuo Cockpit 365 Giorni",
    missingBirthSub: "Inserisci la tua data di nascita in Dati per seguire il trimestre attivo e il conto alla rovescia.",
    fillBirthCta: "Inserisci data di nascita →",
    quarters: {
      q1Label: "Q1 · Semina",
      q1Tip: "Fase di intenzione: fissa le scelte chiave del tuo anno solare.",
      q2Label: "Q2 · Slancio",
      q2Tip: "Fase di ritmo: trasforma l'energia della Casa in azioni concrete.",
      q3Label: "Q3 · Raccolto",
      q3Tip: "Fase di svolta: accelera ciò che funziona e taglia le dispersioni.",
      q4Label: "Q4 · Chiusura",
      q4Tip: "Fase di preparazione: chiudi il ciclo e scegli la prossima destinazione.",
    },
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
  const { locale, getHouseV2 } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const { cycleStatus, preferredFocus } = useSolarIdentity();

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
  const qList = [
    { id: 1 as const, label: copy.quarters.q1Label, tip: copy.quarters.q1Tip },
    { id: 2 as const, label: copy.quarters.q2Label, tip: copy.quarters.q2Tip },
    { id: 3 as const, label: copy.quarters.q3Label, tip: copy.quarters.q3Tip },
    { id: 4 as const, label: copy.quarters.q4Label, tip: copy.quarters.q4Tip },
  ];
  const currentQ = qList[cycleStatus.currentQuarter - 1] || qList[0];

  const activeConsult = cycleStatus.activeConsultation;
  const activeDossierUrl = activeConsult
    ? activeConsult.mode === "past_audit"
      ? activeConsult.isLocalAudit
        ? "/consulta-gratis"
        : `/consulta-gratis?consultationId=${encodeURIComponent(activeConsult.id)}`
      : `/resultado/${cycleStatus.activeHouseId || 1}?consultationId=${encodeURIComponent(activeConsult.id)}`
    : null;

  const countdownBadge =
    cycleStatus.daysRemaining === 0
      ? copy.birthdayToday
      : copy.daysLeft
          .replace("{days}", String(cycleStatus.daysRemaining))
          .replace("{year}", String(cycleStatus.nextBirthdayYear));

  return (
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

      {/* Main status row */}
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
            <span className="v2-serif" style={{ fontSize: isMob ? 24 : 30, lineHeight: 1.05, color: "#FFFDF9" }}>
              {copy.dayCounter
                .replace("{day}", String(cycleStatus.dayOfYear))
                .replace("{total}", String(cycleStatus.totalDays))}
            </span>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: "#F5D993" }}>
              {cycleStatus.progressPct}% · {currentQ.label}
            </span>
          </div>

          <div style={{ fontSize: isMob ? 12.5 : 13.5, color: "rgba(255, 248, 230, 0.8)", lineHeight: 1.42 }}>
            {activeHouse ? (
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
            ) : (
              copy.noActiveConsult
            )}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, width: isMob ? "100%" : "auto", flexShrink: 0 }}>
          {activeDossierUrl && (
            <Link
              to={activeDossierUrl}
              style={{
                height: 38,
                padding: "0 15px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                color: "#101622",
                fontSize: 12,
                fontWeight: 800,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                flex: isMob ? "1 1 auto" : undefined,
              }}
            >
              <span>{copy.openActiveDossier}</span>
            </Link>
          )}
          <Link
            to={`/consultar?year=${cycleStatus.nextBirthdayYear}${preferredFocus ? `&focus=${preferredFocus}` : ""}`}
            style={{
              height: 38,
              padding: "0 14px",
              borderRadius: 999,
              background: activeDossierUrl ? "rgba(255,255,255,0.09)" : "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
              border: activeDossierUrl ? "1px solid rgba(255,255,255,0.18)" : "none",
              color: activeDossierUrl ? "#FFF8E6" : "#101622",
              fontSize: 12,
              fontWeight: 800,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 5,
              flex: isMob ? "1 1 auto" : undefined,
            }}
          >
            <span>{copy.planNextYear.replace("{year}", String(cycleStatus.nextBirthdayYear))}</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      {/* 4-Quarter progress bar + active quarter tactical guidance */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 6 }}>
          {qList.map((q) => {
            const isPast = q.id < cycleStatus.currentQuarter;
            const isNow = q.id === cycleStatus.currentQuarter;
            return (
              <div key={q.id} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <div
                  style={{
                    height: 5,
                    borderRadius: 999,
                    background: isPast
                      ? "#D69B2B"
                      : isNow
                        ? "linear-gradient(90deg, #F5D993 0%, #D69B2B 100%)"
                        : "rgba(255,255,255,0.12)",
                    boxShadow: isNow ? "0 0 12px rgba(245, 217, 147, 0.55)" : "none",
                  }}
                />
                <span
                  style={{
                    fontSize: isMob ? 9.5 : 10.5,
                    fontWeight: isNow ? 800 : 600,
                    color: isNow ? "#F5D993" : isPast ? "rgba(255,248,230,0.68)" : "rgba(255,248,230,0.4)",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {q.label}
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            padding: "9px 12px",
            borderRadius: 12,
            background: "rgba(255,255,255,0.05)",
            border: "1px solid rgba(255,255,255,0.08)",
            fontSize: 12,
            lineHeight: 1.42,
            color: "rgba(255, 248, 230, 0.84)",
          }}
        >
          <strong style={{ color: "#F5D993" }}>{currentQ.label}:</strong> {currentQ.tip}
        </div>
      </div>
    </section>
  );
};
