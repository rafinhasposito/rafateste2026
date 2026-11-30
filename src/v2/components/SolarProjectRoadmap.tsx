import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Calendar, CalendarPlus, Compass, Target } from "lucide-react";
import { ATLAS_DO_DESTINO, type ZodiacElement } from "@/data/atlas";
import { cityDatabase } from "@/data/houses";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { HOUSE_RESULTS } from "@/data/houseResults";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { HOUSE_MONTHS_PLAN } from "@/data/houseMonths";
import GooeyNav from "./reactbits/GooeyNav";
import PixelCard from "./reactbits/PixelCard";
import BorderGlow from "./reactbits/BorderGlow";
import Stepper, { Step } from "./reactbits/Stepper";

interface CycleMonthItem {
  n: number;
  label: string;
  phase: 1 | 2 | 3;
}

interface SolarProjectRoadmapProps {
  houseId: number;
  city: string;
  env: string;
  envDark: string;
  sunSign: string;
  sunElement: ZodiacElement;
  selectedAreaId?: string;
  selectedAreaLabel?: string;
  cycleMonths: CycleMonthItem[];
  definitiveGuide: DefinitiveHouseGuide | null;
}

interface QuarterMilestone {
  id: number;
  navLabel: string;
  code: string;
  fullRange: string;
  checkLabel: string;
  checkSummary: string;
  title: string;
  objective: string;
  executionLabel: string;
  executionBody: string;
  focusLensLabel: string;
  focusLensBody: string;
  months: Array<{ month: number; label: string; title: string; action: string; attention: string }>;
}

const PT_MONTH_NUM: Record<string, string> = {
  jan: "01",
  fev: "02",
  mar: "03",
  abr: "04",
  mai: "05",
  jun: "06",
  jul: "07",
  ago: "08",
  set: "09",
  out: "10",
  nov: "11",
  dez: "12"
};

function labelToIcsDate(label: string): string {
  const [mRaw, yRaw] = (label || "").split("/");
  const mKey = (mRaw || "").trim().toLowerCase().slice(0, 3);
  const month = PT_MONTH_NUM[mKey] || "01";
  const yearNum = Number(yRaw);
  const fullYear = yearNum ? (yearNum < 100 ? 2000 + yearNum : yearNum) : new Date().getFullYear() + 1;
  return `${fullYear}${month}15`;
}

function downloadQuarterReminderIcs(params: {
  houseId: number;
  city: string;
  quarterCode: string;
  quarterId: number;
  checkLabel: string;
  summaryText: string;
  areaLabel: string;
}) {
  const ymd = labelToIcsDate(params.checkLabel);
  const nextDay = `${ymd.slice(0, 6)}16`;
  const cleanText = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Protocolo Solar//Roteiro Ciclo//PT-BR",
    "BEGIN:VEVENT",
    `UID:ps-c${params.houseId}-q${params.quarterId + 1}-${ymd}@protocolosolar.com.br`,
    `DTSTAMP:${ymd}T120000Z`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `DTEND;VALUE=DATE:${nextDay}`,
    `SUMMARY:${cleanText(`Protocolo Solar · Revisão Casa ${String(params.houseId).padStart(2, "0")} (${params.city})`)}`,
    `DESCRIPTION:${cleanText(`${params.quarterCode} · Foco: ${params.areaLabel}. ${params.summaryText} Acesse o relatório em ${typeof window !== "undefined" ? window.location.href : "https://protocolosolar.com.br"}`)}`,
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `revisao-casa-${String(params.houseId).padStart(2, "0")}-q${params.quarterId + 1}.ics`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export const SolarProjectRoadmap: React.FC<SolarProjectRoadmapProps> = ({
  houseId,
  city,
  env,
  envDark,
  sunSign,
  sunElement,
  selectedAreaId,
  selectedAreaLabel = "Seu Foco",
  cycleMonths,
  definitiveGuide
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [monthStep, setMonthStep] = useState(1);

  useEffect(() => {
    setActiveIdx(0);
    setDirection(1);
    setMonthStep(1);
  }, [houseId]);

  const quarters = useMemo<QuarterMilestone[]>(() => {
    const atlas = ATLAS_DO_DESTINO[houseId] || ATLAS_DO_DESTINO[10];
    const houseDb = cityDatabase[houseId] || cityDatabase[10];
    const rich = (HOUSE_RESULTS as Record<string, any>)[String(houseId)] || (HOUSE_RESULTS as Record<string, any>)["10"];
    const fases = Array.isArray(rich?.fases) ? rich.fases : [];

    const houseFocusMap = FOCUS_MATRIX[houseId] || FOCUS_MATRIX[10] || {};
    const focusEntry =
      (selectedAreaId && houseFocusMap[selectedAreaId]) ||
      Object.values(houseFocusMap)[0] ||
      null;

    const interp = (txt: string | undefined) =>
      (txt || "")
        .replace(/\{em_cidade\}/gi, `em ${city}`)
        .replace(/\{cidade\}/gi, city)
        .trim();

    const focusPhases = Array.isArray(focusEntry?.phases) ? focusEntry.phases : [];
    const focusPillars = Array.isArray(focusEntry?.pillars) ? focusEntry.pillars : [];

    const rangeLabel = (start: number, end: number) => {
      const a = cycleMonths[start]?.label || `Mês ${start + 1}`;
      const b = cycleMonths[end]?.label || `Mês ${end + 1}`;
      return `${a} → ${b}`;
    };

    const shortStart = (idx: number) => (cycleMonths[idx]?.label || "").split("/")[0] || `M${idx + 1}`;

    const mapDetailedMonths = (startMonth: number, endMonth: number) => {
      const source =
        definitiveGuide?.months && definitiveGuide.months.length >= 12
          ? definitiveGuide.months
          : HOUSE_MONTHS_PLAN[houseId] || HOUSE_MONTHS_PLAN[10] || [];
      return source
        .filter((m) => m.month >= startMonth && m.month <= endMonth)
        .map((m) => ({
          month: m.month,
          label: cycleMonths[m.month - 1]?.label || `Mês ${m.month}`,
          title: m.title,
          action: m.action,
          attention: m.attention
        }));
    };

    const bussolaText = atlas?.bussola?.[sunElement] || "";
    const defenseText = interp(focusEntry?.defenseProtocol) || houseDb?.cuidadoCom || "";

    return [
      {
        id: 0,
        navLabel: `Q1 · ${shortStart(0)}`,
        code: "Q1 · Meses 1–3",
        fullRange: rangeLabel(0, 2),
        checkLabel: cycleMonths[2]?.label || "Mês 3",
        checkSummary: `Conferir o filtro inicial e os primeiros movimentos em ${selectedAreaLabel} na rota de ${city}.`,
        title: focusPhases[0]?.title || fases[0]?.phase || "Marco 1 · Fundação & Corte",
        objective: interp(focusPhases[0]?.description) || atlas?.timeline?.m1_3 || fases[0]?.text || "",
        executionLabel: focusPillars[0]?.title ? `${selectedAreaLabel} · ${focusPillars[0].title}` : `Foco em ${city}`,
        executionBody: interp(focusPillars[0]?.description) || houseDb?.comoAproveitar || "",
        focusLensLabel: `Aplicação em ${selectedAreaLabel}`,
        focusLensBody: interp(focusPillars[0]?.description) || interp(focusEntry?.headline) || "",
        months: mapDetailedMonths(1, 3)
      },
      {
        id: 1,
        navLabel: `Q2 · ${shortStart(3)}`,
        code: "Q2 · Meses 4–6",
        fullRange: rangeLabel(3, 5),
        checkLabel: cycleMonths[5]?.label || "Mês 6",
        checkSummary: `Revisar o avanço real em ${selectedAreaLabel} e ajustar a rotina antes da segunda metade do ano.`,
        title: focusPillars[1]?.title || "Marco 2 · Tração & Execução",
        objective: interp(focusPillars[1]?.description) || atlas?.timeline?.m4_6 || fases[1]?.text || "",
        executionLabel: `Movimento de ${selectedAreaLabel}`,
        executionBody: interp(focusPhases[1]?.description) || houseDb?.trabalho || fases[1]?.text || "",
        focusLensLabel: `Aplicação em ${selectedAreaLabel}`,
        focusLensBody: interp(focusPhases[1]?.description) || interp(focusPillars[1]?.description) || "",
        months: mapDetailedMonths(4, 6)
      },
      {
        id: 2,
        navLabel: `Q3 · ${shortStart(6)}`,
        code: "Q3 · Meses 7–9",
        fullRange: rangeLabel(6, 8),
        checkLabel: cycleMonths[8]?.label || "Mês 9",
        checkSummary: `Avaliar o retorno prático construído em ${selectedAreaLabel} e proteger o que está funcionando.`,
        title: focusPhases[1]?.title || focusPillars[2]?.title || "Marco 3 · Pico & Alavanca",
        objective: interp(focusPillars[2]?.description) || atlas?.timeline?.m7_9 || fases[1]?.text || "",
        executionLabel: `Sol em ${sunSign} (${sunElement}) · ${selectedAreaLabel}`,
        executionBody: bussolaText || interp(focusEntry?.secret) || houseDb?.dinheiro || "",
        focusLensLabel: `Virada em ${selectedAreaLabel}`,
        focusLensBody: interp(focusPillars[2]?.description) || interp(focusEntry?.secret) || "",
        months: mapDetailedMonths(7, 9)
      },
      {
        id: 3,
        navLabel: `Q4 · ${shortStart(9)}`,
        code: "Q4 · Meses 10–12",
        fullRange: rangeLabel(9, 11),
        checkLabel: cycleMonths[11]?.label || "Mês 12",
        checkSummary: `Fechar o balanço anual de ${selectedAreaLabel} e planejar a coordenada do próximo aniversário.`,
        title: focusPhases[2]?.title || fases[2]?.phase || "Marco 4 · Consolidação & Colheita",
        objective: interp(focusPhases[2]?.description) || atlas?.timeline?.m10_12 || fases[2]?.text || "",
        executionLabel: `Proteção em ${selectedAreaLabel}`,
        executionBody: defenseText || houseDb?.oQueVocePodeGanhar || fases[2]?.text || "",
        focusLensLabel: `Colheita em ${selectedAreaLabel}`,
        focusLensBody: defenseText || interp(focusPhases[2]?.description) || "",
        months: mapDetailedMonths(10, 12)
      }
    ];
  }, [houseId, city, sunSign, sunElement, selectedAreaId, selectedAreaLabel, cycleMonths, definitiveGuide]);

  const safeIdx = Math.min(activeIdx, quarters.length - 1);
  const current = quarters[safeIdx];

  const selectQuarter = (idx: number) => {
    setDirection(idx >= safeIdx ? 1 : -1);
    setActiveIdx(idx);
    setMonthStep(1);
  };

  const gooeyItems = useMemo(
    () => quarters.map((q) => ({ label: q.navLabel })),
    [quarters]
  );

  return (
    <BorderGlow
      backgroundColor="#FFFDF9"
      borderRadius={26}
      glowColor="40 80 65"
      glowRadius={28}
      glowIntensity={0.68}
      colors={[env, "#F5D993", envDark]}
      fillOpacity={0.22}
      animated
    >
      {/* Cabeçalho com GooeyNav WebGL2 líquido */}
      <div className="p-5 pb-4" style={{ borderBottom: "1px solid rgba(11, 26, 51, 0.07)" }}>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] whitespace-nowrap" style={{ color: envDark }}>
            <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: env }} />
            2º Passo · 12 Meses
          </span>
          <span className="text-[10px] font-bold text-[#5B708E] whitespace-nowrap">
            {cycleMonths[0]?.label} → {cycleMonths[11]?.label}
          </span>
        </div>

        <h3
          className="v2-serif text-[24px] leading-[1.12] text-[#0B1A33]"
          style={{ fontFamily: "'Marcellus', Georgia, serif" }}
        >
          O Roteiro do Seu Ano
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.12em]"
            style={{ backgroundColor: `${env}16`, color: envDark }}
          >
            Foco: {selectedAreaLabel}
          </span>
          <span className="text-[12.5px] text-[#5B708E]">
            Plano dos 12 meses em {city}.
          </span>
        </div>

        {/* Seletor líquido WebGL2 React Bits */}
        <div className="mt-4 flex justify-center">
          <GooeyNav
            items={gooeyItems}
            activeIndex={safeIdx}
            onChange={(idx) => selectQuarter(idx)}
            theme="light"
            color={envDark}
            activeTextColor="#FFFDF9"
            colors={[env, "#E6A94C", envDark]}
            size="sm"
            frame
            particleCount={14}
            spread={44}
            animationTime={550}
            timeVariance={240}
            gooeyness={0.55}
            wobble={0.5}
          />
        </div>
      </div>

      {/* Palco animado horizontal do trimestre + PixelCard + Stepper Mês a Mês */}
      <div className="p-4 sm:p-6 lg:p-8 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${houseId}-${selectedAreaId || "default"}-q-${current.id}`}
            initial={{ opacity: 0, x: direction * 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -20 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 lg:space-y-6"
          >
            {/* PixelCard em azul profundo da Casa para destacar o brilho dos pixels dourados */}
            <div>
            <PixelCard
              theme="dark"
              colors={["#FFF3CC", "#F5D993", "#93C5FD"]}
              glowColor="#F5D993"
              gap={6}
              pixelSize={2.2}
              speed={26}
              opacity={0.44}
              fade={0.72}
              glow={0.55}
              trigger="always"
              radius={20}
              clickPulse
              style={{
                background: `linear-gradient(155deg, ${envDark} 0%, #071226 100%)`,
                boxShadow: `0 18px 36px -18px ${envDark}99`
              }}
            >
              <div className="p-4 sm:p-5 lg:p-6 space-y-3 md:space-y-0 md:grid md:grid-cols-12 md:gap-6 md:items-center text-white">
                <div className="md:col-span-6 space-y-2">
                  <div className="flex items-center justify-between md:justify-start gap-3 text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#F5D993]">
                    <span>{current.code}</span>
                    <span className="opacity-75">· {current.fullRange}</span>
                  </div>

                  <div>
                    <h4
                      className="v2-serif text-[21px] lg:text-[24px] leading-[1.18] text-white"
                      style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                    >
                      {current.title}
                    </h4>
                    <p className="text-[14px] leading-[1.58] text-white/85 mt-1.5">
                      {current.objective}
                    </p>
                  </div>
                </div>

                <div
                  className="md:col-span-6 rounded-xl p-3.5 lg:p-4"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(245, 217, 147, 0.24)"
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1 text-[#F5D993]">
                    {safeIdx === 2 ? <Compass className="w-3.5 h-3.5" /> : <Target className="w-3.5 h-3.5" />}
                    <span>{current.executionLabel}</span>
                  </div>
                  <p className="text-[13px] leading-[1.54] text-white/90">{current.executionBody}</p>
                </div>
              </div>
            </PixelCard>
            </div>

            {/* Stepper animado conduzindo os 3 meses reais do trimestre */}
            <div className="pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.15em] px-1 mb-2" style={{ color: envDark }}>
                Execução Mês a Mês ({current.fullRange})
              </div>

              <Stepper
                key={`stepper-${houseId}-${selectedAreaId || "default"}-${current.id}`}
                step={monthStep}
                onStepChange={(s) => setMonthStep(s)}
                onFinalStepCompleted={() => {
                  if (safeIdx < quarters.length - 1) selectQuarter(safeIdx + 1);
                  else setMonthStep(1);
                }}
                theme="light"
                accentColor={envDark}
                frame={false}
                transition="slide"
                backButtonText="Mês anterior"
                nextButtonText="Próximo mês"
                completeButtonText={safeIdx < quarters.length - 1 ? `Ir para Q${safeIdx + 2}` : "Reiniciar Q4"}
              >
                {current.months.map((m) => (
                  <Step key={m.month} title={m.label}>
                    <div className="rounded-2xl p-4 bg-white border border-[#0B1A33]/[0.08] space-y-2.5 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.13em]"
                          style={{ backgroundColor: `${env}18`, color: envDark }}
                        >
                          Mês {String(m.month).padStart(2, "0")} · {m.label}
                        </span>
                      </div>

                      <h5
                        className="v2-serif text-[18px] leading-[1.2] text-[#0B1A33]"
                        style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                      >
                        {m.title}
                      </h5>

                      <p className="text-[13.5px] leading-[1.58] text-[#243A59]">
                        {m.action}
                      </p>

                      {current.focusLensBody && (
                        <div
                          className="rounded-xl p-3"
                          style={{ backgroundColor: `${env}0F`, border: `1px solid ${env}26` }}
                        >
                          <div className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] mb-1" style={{ color: envDark }}>
                            {current.focusLensLabel}
                          </div>
                          <p className="text-[12.5px] leading-[1.5] text-[#243A59]">
                            {current.focusLensBody}
                          </p>
                        </div>
                      )}

                      <div
                        className="rounded-xl p-3 flex items-start gap-2"
                        style={{ backgroundColor: "rgba(180, 83, 9, 0.06)", border: "1px solid rgba(180, 83, 9, 0.14)" }}
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-[#92400E] shrink-0 mt-0.5" />
                        <p className="text-[12px] leading-[1.48] text-[#6B370D]">
                          <strong>Atenção:</strong> {m.attention}
                        </p>
                      </div>
                    </div>
                  </Step>
                ))}
              </Stepper>

              {/* Marco real de conferência para reabertura trimestral */}
              <div
                className="mt-4 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: "rgba(11, 26, 51, 0.035)",
                  border: "1px solid rgba(11, 26, 51, 0.09)"
                }}
              >
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: envDark }}>
                    Ponto de Conferência · {current.checkLabel}
                  </div>
                  <p className="text-[12.5px] leading-[1.48] text-[#243A59] mt-0.5">
                    {current.checkSummary}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadQuarterReminderIcs({
                      houseId,
                      city,
                      quarterCode: current.code,
                      quarterId: current.id,
                      checkLabel: current.checkLabel,
                      summaryText: current.checkSummary,
                      areaLabel: selectedAreaLabel
                    })
                  }
                  className="shrink-0 h-9 px-3.5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 text-[#FFFDF9] cursor-pointer active:scale-[0.98] transition-transform"
                  style={{
                    backgroundColor: envDark,
                    boxShadow: `0 8px 16px -10px ${envDark}`
                  }}
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-[#F5D993]" />
                  Lembrar na agenda ({current.checkLabel})
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </BorderGlow>
  );
};

export default SolarProjectRoadmap;
