import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Calendar, CalendarPlus, Compass, Target } from "lucide-react";
import type { ZodiacElement } from "@/data/atlas";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { translateElement, translateSign } from "@/lib/astroI18n";
import { interpolateCityCopy } from "@/lib/cityCopy";
import type { SupportedLocale } from "@/lib/i18n";
import GooeyNav from "./reactbits/GooeyNav";
import PixelCard from "./reactbits/PixelCard";
import BorderGlow from "./reactbits/BorderGlow";
import Stepper, { Step } from "./reactbits/Stepper";

const ROADMAP_EXTRA: Record<
  SupportedLocale,
  {
    focusPrefix: string;
    planSub: string;
    goToQuarter: string;
    restartQ4: string;
    remindBtn: string;
    defaultArea: string;
  }
> = {
  pt: {
    focusPrefix: "Foco:",
    planSub: "Plano dos 12 meses em {city}.",
    goToQuarter: "Ir para Q{n}",
    restartQ4: "Reiniciar Q4",
    remindBtn: "Lembrar na agenda ({label})",
    defaultArea: "Seu Foco"
  },
  es: {
    focusPrefix: "Enfoque:",
    planSub: "Plan de 12 meses en {city}.",
    goToQuarter: "Ir a Q{n}",
    restartQ4: "Reiniciar Q4",
    remindBtn: "Añadir al calendario ({label})",
    defaultArea: "Tu Enfoque"
  },
  en: {
    focusPrefix: "Focus:",
    planSub: "12-month plan in {city}.",
    goToQuarter: "Go to Q{n}",
    restartQ4: "Restart Q4",
    remindBtn: "Add to calendar ({label})",
    defaultArea: "Your Focus"
  },
  fr: {
    focusPrefix: "Focus :",
    planSub: "Plan sur 12 mois à {city}.",
    goToQuarter: "Aller au Q{n}",
    restartQ4: "Recommencer Q4",
    remindBtn: "Ajouter à l'agenda ({label})",
    defaultArea: "Votre Focus"
  },
  it: {
    focusPrefix: "Focus:",
    planSub: "Piano dei 12 mesi a {city}.",
    goToQuarter: "Vai a Q{n}",
    restartQ4: "Ricomincia Q4",
    remindBtn: "Salva in agenda ({label})",
    defaultArea: "Il Tuo Focus"
  }
};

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

function labelToIcsDate(label: string, shortMonths: string[]): string {
  const [mRaw, yRaw] = (label || "").split("/");
  const mKey = (mRaw || "").trim().toLowerCase().slice(0, 3);
  const localizedIdx = shortMonths.findIndex((s) => s.toLowerCase().slice(0, 3) === mKey);
  const month = localizedIdx >= 0 ? String(localizedIdx + 1).padStart(2, "0") : PT_MONTH_NUM[mKey] || "01";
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
  shortMonths: string[];
  icsProdId: string;
  icsSummary: string;
  icsDescription: string;
}) {
  const ymd = labelToIcsDate(params.checkLabel, params.shortMonths);
  const nextDay = `${ymd.slice(0, 6)}16`;
  const cleanText = (s: string) => s.replace(/[\r\n]+/g, " ").replace(/,/g, "\\,").replace(/;/g, "\\;");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${params.icsProdId}`,
    "BEGIN:VEVENT",
    `UID:ps-c${params.houseId}-q${params.quarterId + 1}-${ymd}@protocolosolar.com.br`,
    `DTSTAMP:${ymd}T120000Z`,
    `DTSTART;VALUE=DATE:${ymd}`,
    `DTEND;VALUE=DATE:${nextDay}`,
    `SUMMARY:${cleanText(params.icsSummary)}`,
    `DESCRIPTION:${cleanText(params.icsDescription)}`,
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
  selectedAreaLabel,
  cycleMonths,
  definitiveGuide
}) => {
  const { locale, ui, atlas: atlasMap, cityDatabase, focusMatrix, houseResults, houseMonths } = useLocalizedData();
  const rm = ui.dossierCards.roadmap;
  const rx = ROADMAP_EXTRA[locale] || ROADMAP_EXTRA.pt;
  const resolvedAreaLabel = selectedAreaLabel || rx.defaultArea;

  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [monthStep, setMonthStep] = useState(1);

  useEffect(() => {
    setActiveIdx(0);
    setDirection(1);
    setMonthStep(1);
  }, [houseId]);

  const quarters = useMemo<QuarterMilestone[]>(() => {
    const atlas = atlasMap[String(houseId)] || atlasMap["10"];
    const houseDb = cityDatabase[String(houseId)] || cityDatabase["10"];
    const rich = (houseResults as Record<string, any>)[String(houseId)] || (houseResults as Record<string, any>)["10"];
    const fases = Array.isArray(rich?.fases) ? rich.fases : [];

    const houseFocusMap = focusMatrix[String(houseId)] || focusMatrix["10"] || {};
    const focusEntry =
      (selectedAreaId && houseFocusMap[selectedAreaId]) ||
      Object.values(houseFocusMap)[0] ||
      null;

    const interp = (txt: string | undefined) => interpolateCityCopy(txt || "", city, locale).trim();

    const focusPhases = Array.isArray(focusEntry?.phases) ? focusEntry.phases : [];
    const focusPillars = Array.isArray(focusEntry?.pillars) ? focusEntry.pillars : [];

    const rangeLabel = (start: number, end: number) => {
      const a = cycleMonths[start]?.label || formatUiTemplate(ui.common.monthShort, { n: start + 1 });
      const b = cycleMonths[end]?.label || formatUiTemplate(ui.common.monthShort, { n: end + 1 });
      return `${a} → ${b}`;
    };

    const shortStart = (idx: number) => (cycleMonths[idx]?.label || "").split("/")[0] || `M${idx + 1}`;

    const mapDetailedMonths = (startMonth: number, endMonth: number) => {
      const source =
        definitiveGuide?.months && definitiveGuide.months.length >= 12
          ? definitiveGuide.months
          : houseMonths[String(houseId)] || houseMonths["10"] || [];
      return source
        .filter((m) => m.month >= startMonth && m.month <= endMonth)
        .map((m) => ({
          month: m.month,
          label: cycleMonths[m.month - 1]?.label || formatUiTemplate(ui.common.monthShort, { n: m.month }),
          title: m.title,
          action: m.action,
          attention: m.attention
        }));
    };

    const bussolaText = atlas?.bussola?.[sunElement] || "";
    const defenseText = interp(focusEntry?.defenseProtocol) || houseDb?.cuidadoCom || "";
    const sunSignDisplay = translateSign(sunSign, locale) || sunSign;
    const sunElDisplay = translateElement(sunElement, locale) || sunElement;

    return [
      {
        id: 0,
        navLabel: formatUiTemplate(rm.q1Nav, { month: shortStart(0) }),
        code: rm.q1Code,
        fullRange: rangeLabel(0, 2),
        checkLabel: cycleMonths[2]?.label || formatUiTemplate(ui.common.monthShort, { n: 3 }),
        checkSummary: formatUiTemplate(rm.q1Summary, { area: resolvedAreaLabel, city }),
        title: focusPhases[0]?.title || fases[0]?.phase || rm.q1FallbackTitle,
        objective: interp(focusPhases[0]?.description) || atlas?.timeline?.m1_3 || fases[0]?.text || "",
        executionLabel: focusPillars[0]?.title ? `${resolvedAreaLabel} · ${focusPillars[0].title}` : formatUiTemplate(rm.q1ExecCity, { city }),
        executionBody: interp(focusPillars[0]?.description) || houseDb?.comoAproveitar || "",
        focusLensLabel: formatUiTemplate(rm.q1Lens, { area: resolvedAreaLabel }),
        focusLensBody: interp(focusPillars[0]?.description) || interp(focusEntry?.headline) || "",
        months: mapDetailedMonths(1, 3)
      },
      {
        id: 1,
        navLabel: formatUiTemplate(rm.q2Nav, { month: shortStart(3) }),
        code: rm.q2Code,
        fullRange: rangeLabel(3, 5),
        checkLabel: cycleMonths[5]?.label || formatUiTemplate(ui.common.monthShort, { n: 6 }),
        checkSummary: formatUiTemplate(rm.q2Summary, { area: resolvedAreaLabel }),
        title: focusPillars[1]?.title || rm.q2FallbackTitle,
        objective: interp(focusPillars[1]?.description) || atlas?.timeline?.m4_6 || fases[1]?.text || "",
        executionLabel: formatUiTemplate(rm.q2Exec, { area: resolvedAreaLabel }),
        executionBody: interp(focusPhases[1]?.description) || houseDb?.trabalho || fases[1]?.text || "",
        focusLensLabel: formatUiTemplate(rm.q1Lens, { area: resolvedAreaLabel }),
        focusLensBody: interp(focusPhases[1]?.description) || interp(focusPillars[1]?.description) || "",
        months: mapDetailedMonths(4, 6)
      },
      {
        id: 2,
        navLabel: formatUiTemplate(rm.q3Nav, { month: shortStart(6) }),
        code: rm.q3Code,
        fullRange: rangeLabel(6, 8),
        checkLabel: cycleMonths[8]?.label || formatUiTemplate(ui.common.monthShort, { n: 9 }),
        checkSummary: formatUiTemplate(rm.q3Summary, { area: resolvedAreaLabel }),
        title: focusPhases[1]?.title || focusPillars[2]?.title || rm.q3FallbackTitle,
        objective: interp(focusPillars[2]?.description) || atlas?.timeline?.m7_9 || fases[1]?.text || "",
        executionLabel: formatUiTemplate(rm.q3Exec, { sun: sunSignDisplay, element: sunElDisplay, area: resolvedAreaLabel }),
        executionBody: bussolaText || interp(focusEntry?.secret) || houseDb?.dinheiro || "",
        focusLensLabel: formatUiTemplate(rm.q3Lens, { area: resolvedAreaLabel }),
        focusLensBody: interp(focusPillars[2]?.description) || interp(focusEntry?.secret) || "",
        months: mapDetailedMonths(7, 9)
      },
      {
        id: 3,
        navLabel: formatUiTemplate(rm.q4Nav, { month: shortStart(9) }),
        code: rm.q4Code,
        fullRange: rangeLabel(9, 11),
        checkLabel: cycleMonths[11]?.label || formatUiTemplate(ui.common.monthShort, { n: 12 }),
        checkSummary: formatUiTemplate(rm.q4Summary, { area: resolvedAreaLabel }),
        title: focusPhases[2]?.title || fases[2]?.phase || rm.q4FallbackTitle,
        objective: interp(focusPhases[2]?.description) || atlas?.timeline?.m10_12 || fases[2]?.text || "",
        executionLabel: formatUiTemplate(rm.q4Exec, { area: resolvedAreaLabel }),
        executionBody: defenseText || houseDb?.oQueVocePodeGanhar || fases[2]?.text || "",
        focusLensLabel: formatUiTemplate(rm.q4Lens, { area: resolvedAreaLabel }),
        focusLensBody: defenseText || interp(focusPhases[2]?.description) || "",
        months: mapDetailedMonths(10, 12)
      }
    ];
  }, [atlasMap, cityDatabase, focusMatrix, houseResults, houseMonths, houseId, city, sunSign, sunElement, selectedAreaId, resolvedAreaLabel, cycleMonths, definitiveGuide, locale, rm, ui.common.monthShort]);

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

  const showFocusLens =
    Boolean(current.focusLensBody?.trim()) &&
    current.focusLensBody.trim().toLowerCase() !== current.executionBody.trim().toLowerCase();

  return (
    <BorderGlow
      backgroundColor="#FFFDF9"
      borderRadius={24}
      glowColor="40 80 65"
      glowRadius={28}
      glowIntensity={0.68}
      colors={[env, "#F5D993", envDark]}
      fillOpacity={0.22}
      animated
    >
      {/* Cabeçalho com GooeyNav WebGL2 líquido */}
      <div className="px-4 pt-4 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 lg:px-8 min-w-0" style={{ borderBottom: "1px solid rgba(11, 26, 51, 0.07)" }}>
        <div className="flex items-center justify-between gap-2 mb-1.5 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[10.5px] sm:text-[11px] font-extrabold uppercase tracking-[0.12em] whitespace-nowrap" style={{ color: envDark }}>
            <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: env }} />
            {rm.eyebrow}
          </span>
          <span
            className="text-[10.5px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap shrink-0"
            style={{ backgroundColor: "rgba(11, 26, 51, 0.05)", color: "#475B78" }}
          >
            {cycleMonths[0]?.label} → {cycleMonths[11]?.label}
          </span>
        </div>

        <h3
          className="v2-serif text-[22px] sm:text-[24px] leading-[1.14] text-[#0B1A33]"
          style={{ fontFamily: "'Marcellus', Georgia, serif" }}
        >
          {rm.title}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.1em]"
            style={{
              backgroundColor: `${env}1A`,
              border: `1px solid ${env}30`,
              color: envDark
            }}
          >
            {rx.focusPrefix} {resolvedAreaLabel}
          </span>
          <span className="text-[12.5px] sm:text-[13px] text-[#5B708E]">
            {formatUiTemplate(rx.planSub, { city })}
          </span>
        </div>

        {/* Seletor líquido WebGL2 React Bits */}
        <div className="mt-3.5 sm:mt-4 flex justify-center w-full min-w-0">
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
      <div className="p-4 sm:p-6 lg:p-8 overflow-hidden min-w-0">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${houseId}-${selectedAreaId || "default"}-q-${current.id}`}
            initial={{ opacity: 0, x: direction * 12, filter: "blur(3px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: direction * -12, filter: "blur(3px)" }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4 sm:space-y-5 lg:space-y-6 min-w-0"
          >
            {/* PixelCard na cor profunda da Casa para destacar o brilho dos pixels solares */}
            <div className="min-w-0">
            <PixelCard
              theme="dark"
              colors={[env, "#F5D993", "#FFF3CC"]}
              glowColor="#F5D993"
              gap={6}
              pixelSize={2.2}
              speed={26}
              opacity={0.38}
              fade={0.72}
              glow={0.52}
              trigger="always"
              radius={18}
              clickPulse
              style={{
                background: `linear-gradient(150deg, ${envDark} 0%, color-mix(in srgb, ${envDark} 58%, #070B12) 100%)`,
                boxShadow: `0 16px 32px -18px ${envDark}88`
              }}
            >
              <div className="p-4 sm:p-5 lg:p-6 space-y-3 md:space-y-0 md:grid md:grid-cols-12 md:gap-6 md:items-center text-white">
                <div className="md:col-span-6 space-y-1.5 sm:space-y-2">
                  <div className="flex flex-wrap items-center justify-between md:justify-start gap-2 text-[10.5px] font-extrabold uppercase tracking-[0.13em] text-[#F5D993]">
                    <span>{current.code}</span>
                    <span className="opacity-80">· {current.fullRange}</span>
                  </div>

                  <div>
                    <h4
                      className="v2-serif text-[20px] sm:text-[22px] lg:text-[24px] leading-[1.18] text-white"
                      style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                    >
                      {current.title}
                    </h4>
                    <p className="text-[13.5px] sm:text-[14px] leading-[1.56] text-white/88 mt-1.5">
                      {current.objective}
                    </p>
                  </div>
                </div>

                <div
                  className="md:col-span-6 rounded-xl p-3 sm:p-3.5 lg:p-4"
                  style={{
                    backgroundColor: "rgba(255, 255, 255, 0.08)",
                    border: "1px solid rgba(245, 217, 147, 0.26)",
                    backdropFilter: "blur(8px)"
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.12em] mb-1 text-[#F5D993]">
                    {safeIdx === 2 ? <Compass className="w-3.5 h-3.5 shrink-0" /> : <Target className="w-3.5 h-3.5 shrink-0" />}
                    <span>{current.executionLabel}</span>
                  </div>
                  <p className="text-[13px] leading-[1.52] text-white/92">{current.executionBody}</p>
                </div>
              </div>
            </PixelCard>
            </div>

            {/* Stepper animado conduzindo os 3 meses reais do trimestre */}
            <div className="min-w-0">
              <div className="text-[10.5px] font-extrabold uppercase tracking-[0.13em] px-0.5 mb-2" style={{ color: envDark }}>
                {formatUiTemplate(rm.executionTitle, { range: current.fullRange })}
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
                backButtonText={rm.backBtn}
                nextButtonText={rm.nextBtn}
                completeButtonText={safeIdx < quarters.length - 1 ? formatUiTemplate(rx.goToQuarter, { n: safeIdx + 2 }) : rx.restartQ4}
              >
                {current.months.map((m) => (
                  <Step key={m.month} title={m.label}>
                    <div
                      className="rounded-2xl p-4 bg-white space-y-2.5"
                      style={{
                        border: `1px solid ${env}26`,
                        boxShadow: `0 10px 24px -18px ${envDark}55`
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.11em]"
                          style={{
                            backgroundColor: `${env}18`,
                            border: `1px solid ${env}2E`,
                            color: envDark
                          }}
                        >
                          {formatUiTemplate(rm.monthLineTitle, { num: String(m.month).padStart(2, "0"), label: m.label })}
                        </span>
                      </div>

                      <h5
                        className="v2-serif text-[17.5px] sm:text-[18px] leading-[1.22] text-[#0B1A33]"
                        style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                      >
                        {m.title}
                      </h5>

                      <p className="text-[13.5px] leading-[1.56] text-[#243A59]">
                        {m.action}
                      </p>

                      {showFocusLens && (
                        <div
                          className="rounded-xl p-3"
                          style={{ backgroundColor: `${env}0F`, border: `1px solid ${env}26` }}
                        >
                          <div className="text-[10px] font-extrabold uppercase tracking-[0.13em] mb-1" style={{ color: envDark }}>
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
                        <p className="text-[12.5px] leading-[1.48] text-[#6B370D]">
                          <strong>{rm.attentionStrong}</strong> {m.attention}
                        </p>
                      </div>
                    </div>
                  </Step>
                ))}
              </Stepper>

              {/* Marco real de conferência para reabertura trimestral */}
              <div
                className="mt-3.5 sm:mt-4 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: `${env}0A`,
                  border: `1px solid ${env}24`
                }}
              >
                <div className="min-w-0">
                  <div className="text-[10.5px] font-extrabold uppercase tracking-[0.12em]" style={{ color: envDark }}>
                    {formatUiTemplate(rm.checkpointTitle, { label: current.checkLabel })}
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
                      areaLabel: resolvedAreaLabel,
                      shortMonths: ui.common.shortMonths,
                      icsProdId: rm.icsProdId,
                      icsSummary: formatUiTemplate(rm.icsSummary, {
                        code: String(houseId).padStart(2, "0"),
                        city
                      }),
                      icsDescription: formatUiTemplate(rm.icsDescription, {
                        quarter: current.code,
                        area: resolvedAreaLabel,
                        summary: current.checkSummary,
                        url: typeof window !== "undefined" ? window.location.href : "https://protocolosolar.com.br"
                      })
                    })
                  }
                  className="w-full sm:w-auto shrink-0 min-h-[42px] px-4 rounded-full text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1.5 text-[#FFFDF9] cursor-pointer active:scale-[0.98] transition-transform"
                  style={{
                    backgroundColor: envDark,
                    boxShadow: `0 8px 16px -10px ${envDark}`
                  }}
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-[#F5D993]" />
                  {formatUiTemplate(rx.remindBtn, { label: current.checkLabel })}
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
