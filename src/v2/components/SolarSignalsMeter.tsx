import React, { useEffect, useState } from "react";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";

const SIGNALS_WORD: Record<SupportedLocale, string> = {
  pt: "sinais",
  es: "señales",
  en: "signals",
  fr: "signaux",
  it: "segnali"
};

export interface SolarSignalItem {
  tag: string;
  line: string;
}

export interface SolarSignalsMeterProps {
  houseCode: string;
  houseCover: string;
  accent: string;
  accentDark: string;
  signals: SolarSignalItem[];
  envelopeUrl: string;
  checkedSignals?: boolean[];
  onToggleSignal?: (idx: number) => void;
  initialChecked?: boolean[];
  eyebrow?: string;
  title?: string;
  fullMatchMessage?: string;
}

const ENV_SCALES = [0.88, 0.94, 1.0, 1.06];
const ENV_ROTS = [-3, -1, 1.5, 3];

/**
 * Componente canônico compartilhado de "Você Sente Isso?" (Sinais da Casa + Sintonia Orbital).
 * Garante 100% de harmonia visual entre ResultV2 (SolarDossierIos) e HouseV2 (/casas/:id),
 * preservando o layout aprovado no Mobile (<1024px) e o Anel Orbital SVG animado no Desktop (>=1024px).
 */
export const SolarSignalsMeter: React.FC<SolarSignalsMeterProps> = ({
  houseCode,
  houseCover,
  accent,
  accentDark,
  signals,
  envelopeUrl,
  checkedSignals: controlledSignals,
  onToggleSignal,
  initialChecked = [false, false, false],
  eyebrow,
  title,
  fullMatchMessage
}) => {
  const { locale, ui, fmt } = useV2Ui();
  const sm = ui.dossierCards.signalsMeter;
  const resolvedTitle = title || sm.defaultTitle;
  const [internalSignals, setInternalSignals] = useState<boolean[]>(initialChecked);

  useEffect(() => {
    if (!controlledSignals) {
      setInternalSignals(initialChecked);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [houseCode]);

  const checkedSignals = controlledSignals ?? internalSignals;
  const toggleSignal = (idx: number) => {
    if (onToggleSignal) {
      onToggleSignal(idx);
      return;
    }
    setInternalSignals((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const signalCount = checkedSignals.filter(Boolean).length;
  const feelStates = [
    { pct: 0, msg: fmt(sm.msg0, { code: houseCode }) },
    { pct: 38, msg: fmt(sm.msg1, { code: houseCode }) },
    { pct: 74, msg: fmt(sm.msg2, { code: houseCode }) },
    {
      pct: 98,
      msg: fullMatchMessage || fmt(sm.msg3, { code: houseCode })
    }
  ];
  const feel = feelStates[Math.min(signalCount, 3)];

  return (
    <div>
      <div className="px-1 mb-3.5 lg:mb-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.2em] whitespace-nowrap"
            style={{ color: accentDark }}
          >
            {eyebrow || fmt(sm.eyebrow, { code: houseCode })}
          </span>
          <span
            className="px-3 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0"
            style={{ backgroundColor: "rgba(255,253,249,0.88)", color: accentDark }}
          >
            {houseCover}
          </span>
        </div>
        <h2
          className="v2-serif text-[24px] lg:text-[38px] leading-[1.08] mt-1.5 text-[#0B1A33]"
          style={{ fontFamily: "'Marcellus', Georgia, serif" }}
        >
          {resolvedTitle}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1.06fr_0.94fr] gap-4 items-stretch">
        <div className="space-y-2.5">
          {signals.map((sig, idx) => {
            const on = checkedSignals[idx];
            return (
              <button
                key={`sig-${houseCode}-${sig.tag}`}
                type="button"
                onClick={() => toggleSignal(idx)}
                className="w-full flex items-center gap-3.5 p-3.5 rounded-[20px] text-left transition-all cursor-pointer active:scale-[0.99]"
                style={{
                  backgroundColor: on ? accent : "rgba(255, 253, 249, 0.92)",
                  color: on ? "#FFFFFF" : "#0B1A33",
                  border: `1.5px solid ${on ? accent : "rgba(255,255,255,0.95)"}`,
                  boxShadow: on ? `0 14px 28px -18px ${accentDark}` : "0 8px 20px -16px rgba(11,26,51,0.15)"
                }}
              >
                <span
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 v2-serif text-[14px]"
                  style={{
                    fontFamily: "'Marcellus', Georgia, serif",
                    backgroundColor: on ? "rgba(245, 217, 147, 0.2)" : "rgba(11, 26, 51, 0.05)",
                    color: on ? "#F5D993" : accentDark,
                    border: `1px solid ${on ? "rgba(245, 217, 147, 0.45)" : "rgba(11, 26, 51, 0.1)"}`
                  }}
                >
                  0{idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] leading-tight">
                    {sig.tag}
                  </div>
                  <div className="text-[12.5px] leading-snug mt-0.5" style={{ opacity: on ? 0.9 : 0.72 }}>
                    {sig.line}
                  </div>
                </div>
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-black shrink-0"
                  style={{
                    backgroundColor: on ? "#F5D993" : "rgba(11, 26, 51, 0.06)",
                    color: on ? accentDark : "#0B1A33"
                  }}
                >
                  {on ? "✓" : "+"}
                </span>
              </button>
            );
          })}
        </div>

        <div
          data-desk-tilt="3.2"
          className="mt-0 rounded-[24px] p-5 lg:p-7 relative overflow-hidden flex flex-col justify-between"
          style={{
            background: `linear-gradient(155deg, ${accent} 0%, ${accentDark} 100%)`,
            color: "#FFF8E6",
            boxShadow: `0 22px 44px -18px ${accentDark}AA`
          }}
        >
          {/* Mobile (<1024px): layout original aprovado preservado */}
          <div className="flex lg:hidden items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] opacity-80">
                {fmt(sm.dialLabel, { code: houseCode })}
              </div>
              <div
                className="v2-serif text-[46px] leading-none mt-1.5"
                style={{ fontFamily: "'Marcellus', Georgia, serif", color: "#F5D993", fontVariantNumeric: "tabular-nums" }}
              >
                {feel.pct}%
              </div>
            </div>

            <div
              className="relative w-[78px] h-[90px] rounded-2xl flex items-center justify-center shrink-0"
              style={{
                background:
                  signalCount === 3
                    ? "radial-gradient(circle at 50% 50%, rgba(245,217,147,0.28) 0%, rgba(255,255,255,0.08) 72%)"
                    : "rgba(255,255,255,0.08)",
                border: `1px solid ${signalCount === 3 ? "rgba(245,217,147,0.45)" : "rgba(255,255,255,0.16)"}`
              }}
            >
              <img
                src={envelopeUrl}
                alt={fmt(sm.cardAlt, { code: houseCode })}
                className="h-[74px] w-auto pointer-events-none"
                style={{
                  transform: `scale(${ENV_SCALES[signalCount]}) rotate(${ENV_ROTS[signalCount]}deg)`,
                  filter:
                    signalCount === 3
                      ? "drop-shadow(0 8px 16px rgba(245,217,147,0.45))"
                      : "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
                  transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease"
                }}
              />
            </div>
          </div>

          {/* Desktop (>=1024px): 2 andares harmonizados — anel orbital + envelope em cima, leitura + barra dourada na base */}
          <div className="hidden lg:flex flex-col justify-between flex-1 gap-6">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-5 min-w-0">
                <div className="relative w-[116px] h-[116px] shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="-12 -12 132 132" style={{ overflow: "visible" }} aria-hidden="true">
                    <circle
                      cx="54"
                      cy="54"
                      r="46"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r="46"
                      fill="none"
                      stroke="#F5D993"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={2 * Math.PI * 46 * (1 - feel.pct / 100)}
                      style={{
                        transition: "stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1)",
                        filter: "drop-shadow(0 0 8px rgba(245, 217, 147, 0.65))"
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="v2-serif text-[30px] leading-none"
                      style={{ fontFamily: "'Marcellus', Georgia, serif", color: "#F5D993", fontVariantNumeric: "tabular-nums" }}
                    >
                      {feel.pct}%
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/70 mt-1">
                      {signalCount}/3 {SIGNALS_WORD[locale] || "sinais"}
                    </span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <div className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#F5D993]">
                    {fmt(sm.dialLabel, { code: houseCode })}
                  </div>
                  <div
                    className="v2-serif text-[22px] leading-tight text-white"
                    style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                  >
                    {houseCover}
                  </div>
                </div>
              </div>

              <div
                className="relative w-[90px] h-[106px] rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  background:
                    signalCount === 3
                      ? "radial-gradient(circle at 50% 50%, rgba(245,217,147,0.32) 0%, rgba(255,255,255,0.08) 72%)"
                      : "rgba(255,255,255,0.08)",
                  border: `1px solid ${signalCount === 3 ? "rgba(245,217,147,0.5)" : "rgba(255,255,255,0.16)"}`
                }}
              >
                <img
                  src={envelopeUrl}
                  alt={fmt(sm.cardAlt, { code: houseCode })}
                  className="h-[84px] w-auto pointer-events-none"
                  style={{
                    transform: `scale(${ENV_SCALES[signalCount]}) rotate(${ENV_ROTS[signalCount]}deg)`,
                    filter:
                      signalCount === 3
                        ? "drop-shadow(0 10px 18px rgba(245,217,147,0.5))"
                        : "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease"
                  }}
                />
              </div>
            </div>

            <div className="pt-5 border-t border-white/15 space-y-3.5">
              <div className="h-[6px] rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${feel.pct}%`,
                    background: "linear-gradient(90deg, #D69B2B 0%, #F5D993 100%)",
                    transition: "width 460ms cubic-bezier(0.22, 1, 0.36, 1)"
                  }}
                />
              </div>
              <p className="text-[15px] font-semibold leading-relaxed text-white/95">
                {feel.msg}
              </p>
            </div>
          </div>

          <div className="mt-4 lg:hidden">
            <div className="h-[6px] rounded-full bg-white/15 overflow-hidden mb-3">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${feel.pct}%`,
                  backgroundColor: "#F5D993",
                  transition: "width 400ms cubic-bezier(0.22, 1, 0.36, 1)"
                }}
              />
            </div>
            <p className="text-[13.5px] font-semibold leading-snug text-white/90">
              {feel.msg}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SolarSignalsMeter;
