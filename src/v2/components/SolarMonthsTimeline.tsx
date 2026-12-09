import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Compass } from "lucide-react";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { useSolarIdentity } from "../context/SolarIdentityContext";
import GooeyNav from "./reactbits/GooeyNav";

const LIVE_LOCALE: Record<
  SupportedLocale,
  {
    here: string;
    backToNow: string;
    cockpit: string;
    nowDot: string;
    phaseWord: string;
    monthsOfFocus: string;
    monthOf12: string;
    attentionThisMonth: string;
    monthShort: string;
    startWord: string;
    endWord: string;
  }
> = {
  pt: {
    here: "Você está neste mês · Mês {m} de 12 (Dia {day} de 365)",
    backToNow: "Voltar ao mês atual",
    cockpit: "Ver meu ciclo na conta →",
    nowDot: "Mês atual",
    phaseWord: "Fase",
    monthsOfFocus: "meses de foco",
    monthOf12: "Mês {code} de 12",
    attentionThisMonth: "Atenção neste mês",
    monthShort: "Mês",
    startWord: "Início",
    endWord: "Fim",
  },
  es: {
    here: "Estás en este mes · Mes {m} de 12 (Día {day} de 365)",
    backToNow: "Volver al mes actual",
    cockpit: "Ver mi ciclo en la cuenta →",
    nowDot: "Mes actual",
    phaseWord: "Fase",
    monthsOfFocus: "meses de enfoque",
    monthOf12: "Mes {code} de 12",
    attentionThisMonth: "Atención este mes",
    monthShort: "Mes",
    startWord: "Inicio",
    endWord: "Fin",
  },
  en: {
    here: "You are in this month · Month {m} of 12 (Day {day} of 365)",
    backToNow: "Back to current month",
    cockpit: "Open my cycle →",
    nowDot: "Current month",
    phaseWord: "Phase",
    monthsOfFocus: "months of focus",
    monthOf12: "Month {code} of 12",
    attentionThisMonth: "Watch out this month",
    monthShort: "Month",
    startWord: "Start",
    endWord: "End",
  },
  fr: {
    here: "Vous êtes dans ce mois · Mois {m} sur 12 (Jour {day} sur 365)",
    backToNow: "Revenir au mois en cours",
    cockpit: "Voir mon cycle →",
    nowDot: "Mois en cours",
    phaseWord: "Phase",
    monthsOfFocus: "mois de focus",
    monthOf12: "Mois {code} sur 12",
    attentionThisMonth: "Attention ce mois-ci",
    monthShort: "Mois",
    startWord: "Début",
    endWord: "Fin",
  },
  it: {
    here: "Sei in questo mese · Mese {m} di 12 (Giorno {day} di 365)",
    backToNow: "Torna al mese attuale",
    cockpit: "Vedi il mio ciclo →",
    nowDot: "Mese attuale",
    phaseWord: "Fase",
    monthsOfFocus: "mesi di focus",
    monthOf12: "Mese {code} di 12",
    attentionThisMonth: "Attenzione questo mese",
    monthShort: "Mese",
    startWord: "Inizio",
    endWord: "Fine",
  },
};

interface SolarMonthsTimelineProps {
  guide: DefinitiveHouseGuide;
  accent: string;
  accentDark: string;
}

export default function SolarMonthsTimeline({ guide, accent, accentDark }: SolarMonthsTimelineProps) {
  const { locale } = useLocalizedData();
  const liveCopy = LIVE_LOCALE[locale] || LIVE_LOCALE.pt;
  const { cycleStatus } = useSolarIdentity();

  const months = guide.months;
  const liveMonthIdx = useMemo(() => {
    if (!cycleStatus || months.length === 0) return null;
    return Math.min(
      months.length - 1,
      Math.max(0, Math.floor(((cycleStatus.dayOfYear - 1) / cycleStatus.totalDays) * months.length))
    );
  }, [cycleStatus, months.length]);

  const [monthIdx, setMonthIdx] = useState(() => liveMonthIdx ?? 0);
  const [direction, setDirection] = useState(1);
  const userTouchedRef = useRef(false);

  useEffect(() => {
    if (!userTouchedRef.current && liveMonthIdx !== null) {
      setMonthIdx(liveMonthIdx);
    }
  }, [liveMonthIdx]);

  const safeIdx = Math.min(monthIdx, Math.max(0, months.length - 1));
  const current = months[safeIdx];
  const currentPhase = current?.phase ?? 1;
  const phaseMeta = guide.phasesMeta.find((p) => p.phase === currentPhase) || guide.phasesMeta[0];

  const phaseNavItems = useMemo(
    () =>
      guide.phasesMeta.map((p) => ({
        label: `${liveCopy.phaseWord} ${p.phase}`
      })),
    [guide.phasesMeta, liveCopy.phaseWord]
  );

  const monthsInCurrentPhase = useMemo(
    () =>
      months
        .map((m, idx) => ({ ...m, idx }))
        .filter((m) => m.phase === currentPhase),
    [months, currentPhase]
  );

  if (!current) return null;

  const monthCode = String(current.month).padStart(2, "0");

  const selectPhase = (phaseIndexZeroBased: number) => {
    userTouchedRef.current = true;
    const targetPhase = (phaseIndexZeroBased + 1) as 1 | 2 | 3;
    const firstInPhase = months.findIndex((m) => m.phase === targetPhase);
    if (firstInPhase !== -1) {
      setDirection(firstInPhase >= safeIdx ? 1 : -1);
      setMonthIdx(firstInPhase);
    }
  };

  const jumpToMonth = (idx: number) => {
    userTouchedRef.current = true;
    setDirection(idx >= safeIdx ? 1 : -1);
    setMonthIdx(idx);
  };

  const prev = () => {
    if (safeIdx <= 0) return;
    userTouchedRef.current = true;
    setDirection(-1);
    setMonthIdx(safeIdx - 1);
  };

  const next = () => {
    if (safeIdx >= months.length - 1) return;
    userTouchedRef.current = true;
    setDirection(1);
    setMonthIdx(safeIdx + 1);
  };

  return (
    <div className="w-full flex flex-col items-center">
      {cycleStatus && liveMonthIdx !== null && (
        <div
          data-timeline-live-marker
          className="mb-3.5 px-3.5 py-2 rounded-full flex flex-wrap items-center justify-center gap-2 text-[11px] font-bold"
          style={{
            background: "#0B101B",
            color: "#FFF8E6",
            border: "1px solid rgba(245, 217, 147, 0.35)",
            boxShadow: "0 10px 24px -12px rgba(11, 16, 27, 0.45)",
          }}
        >
          <span className="inline-flex items-center gap-1.5" style={{ color: "#F5D993" }}>
            <Compass size={12} />
            <span>
              ✦{" "}
              {liveCopy.here
                .replace("{m}", String(liveMonthIdx + 1))
                .replace("{day}", String(cycleStatus.dayOfYear))}
            </span>
          </span>
          {safeIdx !== liveMonthIdx && (
            <button
              type="button"
              onClick={() => jumpToMonth(liveMonthIdx)}
              className="px-2 py-0.5 rounded-full cursor-pointer text-[10.5px] font-extrabold"
              style={{
                background: "rgba(245, 217, 147, 0.18)",
                color: "#F5D993",
                border: "1px solid rgba(245, 217, 147, 0.3)",
              }}
            >
              {liveCopy.backToNow}
            </button>
          )}
          <Link
            to="/perfil"
            className="underline decoration-dotted"
            style={{ color: "rgba(255,248,230,0.8)", textDecoration: "none", fontWeight: 700 }}
          >
            {liveCopy.cockpit}
          </Link>
        </div>
      )}

      {/* 1. SELETOR DE FASES LÍQUIDO (FASE 1 · FASE 2 · FASE 3) — LIMPO E ÓBVIO! */}
      <div className="mb-3">
        <GooeyNav
          items={phaseNavItems}
          activeIndex={currentPhase - 1}
          theme="light"
          size="sm"
          color={accent}
          activeTextColor="#FFFDF9"
          colors={[accent, "#F2C55C", accentDark]}
          particleCount={10}
          spread={34}
          gooeyness={0.56}
          wobble={0.42}
          onChange={selectPhase}
        />
      </div>

      {/* Subtítulo da Fase atual (1 linha limpa no céu pastel) */}
      {phaseMeta && (
        <div className="text-center mb-5 px-2">
          <div className="text-[11px] font-extrabold uppercase tracking-[0.16em]" style={{ color: accent }}>
            {phaseMeta.title}
          </div>
          <div className="text-[11.5px] mt-0.5" style={{ color: "#3B5272" }}>
            {phaseMeta.range} · {monthsInCurrentPhase.length} {liveCopy.monthsOfFocus}
          </div>
        </div>
      )}

      {/* 2. FOLHA EDITORIAL LIMPA (#FFFDF9) — APENAS OS MESES DA FASE ATUAL! */}
      <div
        className="relative w-full rounded-[28px] overflow-hidden text-left"
        style={{
          backgroundColor: "#FFFDF9",
          border: "1px solid rgba(255,255,255,0.95)",
          boxShadow: `0 24px 50px -22px ${accentDark}3E`
        }}
      >
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px]"
          style={{ background: `linear-gradient(90deg, ${accent} 0%, #F2C55C 100%)` }}
        />

        {/* Barra única de meses daquela Fase (3 a 5 botões grandes, zero poluição!) */}
        <div
          className="px-5 pt-5 pb-3.5 flex items-center gap-2"
          style={{ borderBottom: "1px solid rgba(11, 26, 51, 0.07)" }}
        >
          {monthsInCurrentPhase.map((m) => {
            const active = m.idx === safeIdx;
            const isLiveNow = liveMonthIdx === m.idx;
            const num = String(m.month).padStart(2, "0");
            return (
              <button
                key={`phase-m-${m.month}`}
                type="button"
                onClick={() => jumpToMonth(m.idx)}
                className="relative flex-1 h-9 rounded-full text-[11px] font-extrabold tracking-[0.08em] transition-all active:scale-[0.95] cursor-pointer"
                style={
                  active
                    ? {
                        background: "linear-gradient(135deg, #FFF2C2 0%, #F2C55C 100%)",
                        color: "#3A2502",
                        boxShadow: "0 6px 14px -8px rgba(196, 146, 40, 0.7)"
                      }
                    : {
                        backgroundColor: "rgba(11, 26, 51, 0.045)",
                        color: "rgba(11, 26, 51, 0.58)",
                        border: isLiveNow ? "1.5px solid #D69B2B" : undefined,
                      }
                }
              >
                M{num}
                {isLiveNow && (
                  <span
                    aria-label={liveCopy.nowDot}
                    style={{
                      position: "absolute",
                      top: -3,
                      right: 6,
                      width: 7,
                      height: 7,
                      borderRadius: "50%",
                      background: "#D69B2B",
                      boxShadow: "0 0 0 2px #FFFDF9",
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Conteúdo animado do mês selecionado */}
        <div className="relative px-5 pt-5 pb-5 min-h-[264px] flex flex-col justify-between overflow-hidden">
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-3 right-5 text-[62px] font-black leading-none"
            style={{
              fontFamily: "'DM Sans', sans-serif",
              letterSpacing: "-0.06em",
              color: "transparent",
              WebkitTextStroke: `1.5px ${accent}24`
            }}
          >
            {monthCode}
          </span>

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={`month-slide-${current.month}`}
              custom={direction}
              initial={{ opacity: 0, x: direction * 20, filter: "blur(4px)" }}
              animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, x: direction * -20, filter: "blur(4px)" }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex flex-col gap-3.5"
            >
              <div className="text-[10.5px] font-extrabold uppercase tracking-[0.2em]" style={{ color: accent }}>
                {liveCopy.monthOf12.replace("{code}", monthCode)}
              </div>

              <h3
                className="v2-serif text-[26px] leading-[1.12] tracking-[-0.015em] pr-14"
                style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
              >
                {current.title}
              </h3>

              <p className="text-[14.5px] leading-[1.6] font-normal" style={{ color: "#243A59" }}>
                {current.action}
              </p>

              {current.attention && (
                <div
                  className="rounded-2xl p-4 mt-1"
                  style={{
                    backgroundColor: "rgba(242, 197, 92, 0.13)",
                    border: "1px solid rgba(196, 146, 40, 0.28)"
                  }}
                >
                  <div className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] mb-1" style={{ color: "#8A5F0A" }}>
                    ✦ {liveCopy.attentionThisMonth}
                  </div>
                  <p className="text-[13px] leading-[1.54]" style={{ color: "#3D2E12" }}>
                    {current.attention}
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Navegação limpa entre os 12 meses (avança fases automaticamente!) */}
          <div
            className="relative z-10 flex items-center justify-between pt-4 mt-5"
            style={{ borderTop: "1px solid rgba(11, 26, 51, 0.08)" }}
          >
            <button
              type="button"
              onClick={prev}
              disabled={safeIdx === 0}
              className="h-9 px-3.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.12em] flex items-center gap-1 disabled:opacity-30 cursor-pointer"
              style={{
                backgroundColor: "rgba(11, 26, 51, 0.05)",
                color: "#0B1A33"
              }}
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {safeIdx > 0 ? `${liveCopy.monthShort} ${String(months[safeIdx - 1].month).padStart(2, "0")}` : liveCopy.startWord}
            </button>

            <span className="text-[10.5px] font-extrabold tracking-[0.16em]" style={{ color: "rgba(11,26,51,0.45)" }}>
              {monthCode} / 12
            </span>

            <button
              type="button"
              onClick={next}
              disabled={safeIdx >= months.length - 1}
              className="h-9 px-4 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.12em] flex items-center gap-1 disabled:opacity-30 active:scale-[0.96] transition-transform cursor-pointer"
              style={{
                backgroundColor: accent,
                color: "#FFFDF9"
              }}
            >
              {safeIdx < months.length - 1 ? `${liveCopy.monthShort} ${String(months[safeIdx + 1].month).padStart(2, "0")}` : liveCopy.endWord}
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
