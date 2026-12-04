import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X, Calendar, Compass, CheckCircle2, ArrowRight } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import {
  FOCUS_DOT_COLORS,
  FOCUS_ORDER,
  FOCUS_SYMBOL_URLS,
  FOCUS_TO_CONSULT,
  useSolarIdentity,
  type SolarFocusId,
} from "../context/SolarIdentityContext";

interface PillCopy {
  coldCta: string;
  inlineColdCta: string;
  tunedHousePrefix: string;
  dayShort: string;
  daysToTurn: string;
  birthdayToday: string;
  inYourMap: string;
  openDossier: string;
  modalEyebrow: string;
  modalTitle: string;
  modalSub: string;
  focusLabel: string;
  bdayLabel: string;
  dayPlaceholder: string;
  monthPlaceholder: string;
  applyCta: string;
  updateCta: string;
  openCockpit: string;
  cycleSummary: string;
  months: string[];
}

const COPY: Record<SupportedLocale, PillCopy> = {
  pt: {
    coldCta: "Sintonizar pro meu ano",
    inlineColdCta: "Sintonizar com meu Foco e aniversário",
    tunedHousePrefix: "Casa",
    dayShort: "Dia {day}/365",
    daysToTurn: "{days}d pra virada",
    birthdayToday: "Virada hoje",
    inYourMap: "No seu mapa",
    openDossier: "Abrir dossiê",
    modalEyebrow: "✦ SINTONIA SOLAR · SITE CAMALEÃO",
    modalTitle: "Molde o Protocolo Solar ao seu ano",
    modalSub: "Escolha seu Foco principal e o dia do seu aniversário — o palco 3D e as 12 Casas se adaptam a você na hora.",
    focusLabel: "1. Seu Foco principal",
    bdayLabel: "2. Dia e mês do seu aniversário (opcional)",
    dayPlaceholder: "Dia",
    monthPlaceholder: "Mês",
    applyCta: "Sintonizar site agora →",
    updateCta: "Atualizar minha sintonia →",
    openCockpit: "Abrir meu Cockpit 365d →",
    cycleSummary: "Ciclo ativo · Dia {day} de {total} · Q{q} · Faltam {days}d",
    months: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"],
  },
  es: {
    coldCta: "Sintonizar con mi año",
    inlineColdCta: "Sintonizar con mi Foco y cumpleaños",
    tunedHousePrefix: "Casa",
    dayShort: "Día {day}/365",
    daysToTurn: "{days}d para tu vuelta",
    birthdayToday: "Vuelta hoy",
    inYourMap: "En tu mapa",
    openDossier: "Abrir dosier",
    modalEyebrow: "✦ SINTONÍA SOLAR · SITIO CAMALEÓN",
    modalTitle: "Adapta Protocolo Solar a tu año",
    modalSub: "Elige tu Foco principal y tu cumpleaños — el escenario 3D y las 12 Casas se adaptan a ti al instante.",
    focusLabel: "1. Tu Foco principal",
    bdayLabel: "2. Día y mes de tu cumpleaños (opcional)",
    dayPlaceholder: "Día",
    monthPlaceholder: "Mes",
    applyCta: "Sintonizar sitio ahora →",
    updateCta: "Actualizar mi sintonía →",
    openCockpit: "Abrir mi Cockpit 365d →",
    cycleSummary: "Ciclo activo · Día {day} de {total} · Q{q} · Faltan {days}d",
    months: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
  },
  en: {
    coldCta: "Tune to my year",
    inlineColdCta: "Tune to my Focus & birthday",
    tunedHousePrefix: "House",
    dayShort: "Day {day}/365",
    daysToTurn: "{days}d to return",
    birthdayToday: "Solar Return today",
    inYourMap: "In your map",
    openDossier: "Open dossier",
    modalEyebrow: "✦ SOLAR TUNE · CHAMELEON MODE",
    modalTitle: "Adapt Protocolo Solar to your year",
    modalSub: "Pick your main Focus and birthday — the 3D stage and all 12 Houses adapt to you immediately.",
    focusLabel: "1. Your main Focus",
    bdayLabel: "2. Your birthday (optional)",
    dayPlaceholder: "Day",
    monthPlaceholder: "Month",
    applyCta: "Tune site now →",
    updateCta: "Update my tune →",
    openCockpit: "Open my 365d Cockpit →",
    cycleSummary: "Active cycle · Day {day} of {total} · Q{q} · {days}d left",
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
  fr: {
    coldCta: "Adapter à mon année",
    inlineColdCta: "Adapter à mon Focus et anniversaire",
    tunedHousePrefix: "Maison",
    dayShort: "Jour {day}/365",
    daysToTurn: "J-{days}",
    birthdayToday: "Retour Solaire aujourd'hui",
    inYourMap: "Dans votre carte",
    openDossier: "Ouvrir le dossier",
    modalEyebrow: "✦ SYNTONIE SOLAIRE · MODE CAMÉLÉON",
    modalTitle: "Adaptez Protocolo Solar à votre année",
    modalSub: "Choisissez votre Focus principal et votre anniversaire — la scène 3D et les 12 Maisons s'adaptent instantanément.",
    focusLabel: "1. Votre Focus principal",
    bdayLabel: "2. Jour et mois d'anniversaire (optionnel)",
    dayPlaceholder: "Jour",
    monthPlaceholder: "Mois",
    applyCta: "Adapter le site →",
    updateCta: "Mettre à jour →",
    openCockpit: "Ouvrir mon Cockpit 365j →",
    cycleSummary: "Cycle actif · Jour {day}/{total} · T{q} · J-{days}",
    months: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
  },
  it: {
    coldCta: "Sintonizza sul mio anno",
    inlineColdCta: "Sintonizza con Focus e compleanno",
    tunedHousePrefix: "Casa",
    dayShort: "Giorno {day}/365",
    daysToTurn: "-{days}g alla svolta",
    birthdayToday: "Ritorno Solare oggi",
    inYourMap: "Nella tua mappa",
    openDossier: "Apri dossier",
    modalEyebrow: "✦ SINTONIA SOLARE · SITO CAMALEONTE",
    modalTitle: "Adatta Protocolo Solar al tuo anno",
    modalSub: "Scegli il tuo Focus principale e il compleanno — il palco 3D e le 12 Case si adattano subito a te.",
    focusLabel: "1. Il tuo Focus principale",
    bdayLabel: "2. Giorno e mese di compleanno (opzionale)",
    dayPlaceholder: "Giorno",
    monthPlaceholder: "Mese",
    applyCta: "Sintonizza il sito →",
    updateCta: "Aggiorna sintonia →",
    openCockpit: "Apri il mio Cockpit 365g →",
    cycleSummary: "Ciclo attivo · Giorno {day}/{total} · Q{q} · -{days}g",
    months: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
  },
};

export interface SolarChameleonPillProps {
  variant?: "home-floating" | "inline";
  activeHouseId?: number;
  onTuned?: (recommendedHouseId: number, focus: SolarFocusId) => void;
}

export const SolarChameleonPill: React.FC<SolarChameleonPillProps> = ({
  variant = "home-floating",
  activeHouseId,
  onTuned,
}) => {
  const { locale, ui } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const focusMetas = ui.dossierCards.focusArc.metas as Record<
    SolarFocusId,
    { tag: string; name: string; subtitle: string }
  >;

  const {
    level,
    preferredFocus,
    birthdayMonthDay,
    daysUntilBirthday,
    cycleStatus,
    unlockedHousesMap,
    setQuickTune,
  } = useSolarIdentity();

  const [open, setOpen] = useState(false);
  const [draftFocus, setDraftFocus] = useState<SolarFocusId>(preferredFocus || "dinheiro");
  const [draftMonth, setDraftMonth] = useState<string>(birthdayMonthDay ? String(birthdayMonthDay.month) : "");
  const [draftDay, setDraftDay] = useState<string>(birthdayMonthDay ? String(birthdayMonthDay.day) : "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setDraftFocus(preferredFocus || "dinheiro");
      setDraftMonth(birthdayMonthDay ? String(birthdayMonthDay.month) : "");
      setDraftDay(birthdayMonthDay ? String(birthdayMonthDay.day) : "");
    }
  }, [open, preferredFocus, birthdayMonthDay]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleApply = async () => {
    setSaving(true);
    try {
      const m = draftMonth ? Number(draftMonth) : null;
      const d = draftDay ? Number(draftDay) : null;
      await setQuickTune({ focus: draftFocus, month: m, day: d });
      const recHouse = FOCUS_TO_CONSULT[draftFocus]?.house ?? 1;
      onTuned?.(recHouse, draftFocus);
      setOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const activeFocusMeta = preferredFocus ? focusMetas[preferredFocus] : null;
  const currentHouseUnlocked = activeHouseId ? unlockedHousesMap[activeHouseId] : undefined;

  const daysText =
    daysUntilBirthday === null
      ? null
      : daysUntilBirthday === 0
        ? copy.birthdayToday
        : copy.daysToTurn.replace("{days}", String(daysUntilBirthday));

  const pillContent = (
    <div
      className={variant === "home-floating" ? "v2-chameleon-anchor" : undefined}
      style={
        variant === "home-floating"
          ? {
              position: "absolute",
              top: "clamp(64px, 8.2vh, 84px)",
              left: "50%",
              transform: "translateX(-50%)",
              zIndex: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              maxWidth: "calc(100vw - 24px)",
              pointerEvents: "none",
            }
          : { display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }
      }
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-chameleon-pill
        style={{
          pointerEvents: "auto",
          display: "inline-flex",
          alignItems: "center",
          gap: 7,
          height: variant === "home-floating" ? 34 : 38,
          padding: variant === "home-floating" ? "0 13px" : "0 15px",
          borderRadius: 999,
          border:
            level > 0
              ? "1px solid rgba(214, 155, 43, 0.45)"
              : "1px solid rgba(16, 22, 34, 0.14)",
          background:
            level > 0
              ? "rgba(11, 16, 27, 0.84)"
              : "rgba(255, 253, 249, 0.78)",
          color: level > 0 ? "#FFF8E6" : "#101622",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          boxShadow: "0 8px 24px -10px rgba(11, 16, 27, 0.28)",
          fontSize: 11.5,
          fontWeight: 700,
          letterSpacing: "0.02em",
          cursor: "pointer",
          whiteSpace: "nowrap",
          maxWidth: "100%",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {level === 0 ? (
          <>
            <Sparkles size={13} style={{ color: "#C8911E", flexShrink: 0 }} />
            <span>{variant === "inline" ? copy.inlineColdCta : copy.coldCta}</span>
          </>
        ) : (
          <>
            {preferredFocus && (
              <img
                src={FOCUS_SYMBOL_URLS[preferredFocus]}
                alt=""
                aria-hidden="true"
                style={{ width: 15, height: 15, objectFit: "contain", flexShrink: 0 }}
              />
            )}
            <span>
              {activeFocusMeta?.name ||
                `${copy.tunedHousePrefix} ${String(cycleStatus?.activeHouseId || 1).padStart(2, "0")}`}
            </span>
            {level === 2 && cycleStatus && (
              <>
                <span style={{ opacity: 0.42 }}>·</span>
                <span style={{ color: "#F5D993" }}>
                  {copy.dayShort.replace("{day}", String(cycleStatus.dayOfYear))}
                </span>
              </>
            )}
            {daysText && (
              <>
                <span style={{ opacity: 0.42 }}>·</span>
                <span style={{ opacity: 0.9 }}>{daysText}</span>
              </>
            )}
          </>
        )}
      </button>

      {variant === "home-floating" && currentHouseUnlocked && (
        <Link
          to={
            currentHouseUnlocked.isLocalAudit
              ? "/consulta-gratis"
              : `/resultado/${currentHouseUnlocked.houseId}?consultationId=${encodeURIComponent(currentHouseUnlocked.consultationId)}`
          }
          style={{
            pointerEvents: "auto",
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            height: 34,
            padding: "0 11px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
            color: "#101622",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.02em",
            textDecoration: "none",
            boxShadow: "0 8px 20px -8px rgba(214, 155, 43, 0.55)",
            whiteSpace: "nowrap",
          }}
        >
          <CheckCircle2 size={13} />
          <span>{copy.inYourMap}</span>
        </Link>
      )}
    </div>
  );

  const modal =
    typeof document !== "undefined"
      ? createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                key="chameleon-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
                style={{
                  position: "fixed",
                  inset: 0,
                  zIndex: 9600,
                  background: "rgba(8, 12, 22, 0.62)",
                  backdropFilter: "blur(8px)",
                  WebkitBackdropFilter: "blur(8px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "16px",
                }}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-label={copy.modalTitle}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 12, scale: 0.97 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    width: "100%",
                    maxWidth: 440,
                    maxHeight: "90svh",
                    overflowY: "auto",
                    borderRadius: 24,
                    background: "#FFFDF9",
                    color: "#101622",
                    border: "1px solid rgba(16, 22, 34, 0.1)",
                    boxShadow: "0 30px 70px -20px rgba(8, 12, 22, 0.55)",
                    padding: "20px 20px 22px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#9A6E14", marginBottom: 4 }}>
                        {copy.modalEyebrow}
                      </div>
                      <h2 className="v2-serif" style={{ fontSize: 22, lineHeight: 1.15, margin: 0, color: "#101622" }}>
                        {copy.modalTitle}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Fechar"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: "50%",
                        border: "1px solid rgba(16,22,34,0.12)",
                        background: "#FAF6F0",
                        display: "grid",
                        placeItems: "center",
                        cursor: "pointer",
                        flexShrink: 0,
                      }}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <p style={{ fontSize: 13, lineHeight: 1.48, color: "#54637F", margin: "0 0 14px" }}>
                    {copy.modalSub}
                  </p>

                  {level === 2 && cycleStatus && (
                    <div
                      style={{
                        marginBottom: 14,
                        padding: "11px 13px",
                        borderRadius: 14,
                        background: "#0B101B",
                        color: "#FFF8E6",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, fontSize: 11.5, fontWeight: 700 }}>
                        <span style={{ color: "#F5D993", display: "inline-flex", alignItems: "center", gap: 6 }}>
                          <Compass size={13} />
                          {copy.cycleSummary
                            .replace("{day}", String(cycleStatus.dayOfYear))
                            .replace("{total}", String(cycleStatus.totalDays))
                            .replace("{q}", String(cycleStatus.currentQuarter))
                            .replace("{days}", String(cycleStatus.daysRemaining))}
                        </span>
                      </div>
                      <div style={{ height: 5, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${cycleStatus.progressPct}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: "linear-gradient(90deg, #D69B2B 0%, #F5D993 100%)",
                          }}
                        />
                      </div>
                      <Link
                        to="/perfil"
                        onClick={() => setOpen(false)}
                        style={{
                          alignSelf: "flex-start",
                          fontSize: 11.5,
                          fontWeight: 700,
                          color: "#F5D993",
                          textDecoration: "none",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                        }}
                      >
                        {copy.openCockpit}
                      </Link>
                    </div>
                  )}

                  {/* 1. Seletor de Foco */}
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#54637F", marginBottom: 8 }}>
                    {copy.focusLabel}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 7, marginBottom: 16 }}>
                    {FOCUS_ORDER.map((id) => {
                      const meta = focusMetas[id];
                      const active = id === draftFocus;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setDraftFocus(id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            padding: "9px 10px",
                            borderRadius: 12,
                            border: active ? `1.5px solid ${FOCUS_DOT_COLORS[id]}` : "1px solid rgba(16,22,34,0.1)",
                            background: active ? "#101622" : "#FAF6F0",
                            color: active ? "#FFFDF9" : "#101622",
                            fontSize: 12.5,
                            fontWeight: 700,
                            cursor: "pointer",
                            textAlign: "left",
                            transition: "all 160ms ease",
                          }}
                        >
                          <img
                            src={FOCUS_SYMBOL_URLS[id]}
                            alt=""
                            aria-hidden="true"
                            style={{ width: 18, height: 18, objectFit: "contain", flexShrink: 0 }}
                          />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {meta?.name || id}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* 2. Dia e Mês do aniversário */}
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      color: "#54637F",
                      marginBottom: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Calendar size={12} />
                    <span>{copy.bdayLabel}</span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 8, marginBottom: 18 }}>
                    <select
                      aria-label={copy.dayPlaceholder}
                      value={draftDay}
                      onChange={(e) => setDraftDay(e.target.value)}
                      style={{
                        height: 44,
                        borderRadius: 12,
                        border: "1px solid rgba(16,22,34,0.14)",
                        background: "#FFFFFF",
                        padding: "0 12px",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#101622",
                      }}
                    >
                      <option value="">{copy.dayPlaceholder}</option>
                      {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                        <option key={d} value={String(d)}>
                          {String(d).padStart(2, "0")}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label={copy.monthPlaceholder}
                      value={draftMonth}
                      onChange={(e) => setDraftMonth(e.target.value)}
                      style={{
                        height: 44,
                        borderRadius: 12,
                        border: "1px solid rgba(16,22,34,0.14)",
                        background: "#FFFFFF",
                        padding: "0 12px",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#101622",
                      }}
                    >
                      <option value="">{copy.monthPlaceholder}</option>
                      {copy.months.map((label, idx) => (
                        <option key={label} value={String(idx + 1)}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleApply()}
                    style={{
                      width: "100%",
                      height: 48,
                      borderRadius: 999,
                      border: 0,
                      background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                      color: "#101622",
                      fontSize: 14,
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      boxShadow: "0 14px 28px -12px rgba(214, 155, 43, 0.55)",
                    }}
                  >
                    <span>{level > 0 ? copy.updateCta : copy.applyCta}</span>
                    <ArrowRight size={15} />
                  </button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <>
      {pillContent}
      {modal}
    </>
  );
};
