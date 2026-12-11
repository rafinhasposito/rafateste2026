import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";

const SIGNALS_WORD: Record<SupportedLocale, string> = {
  pt: "sinais",
  es: "señales",
  en: "signals",
  fr: "signaux",
  it: "segnali"
};

interface MeterLocaleCopy {
  subtitle: string;
  tapPrompt: string;
  markedLabel: string;
  lockedAll: string;
  lockedOne: string;
  lockedMany: string;
  markedCounter: string;
}

const METER_COPY: Record<SupportedLocale, MeterLocaleCopy> = {
  pt: {
    subtitle: "Toque nos retratos que parecem com a sua vida agora.",
    tapPrompt: "Toque se faz sentido",
    markedLabel: "✓ É o meu caso",
    lockedAll: "Marque os 3 sinais",
    lockedOne: "Falta 1 sinal",
    lockedMany: "Faltam {n} sinais",
    markedCounter: "{n}/3 marcados"
  },
  es: {
    subtitle: "Toca los retratos que se parecen a tu vida ahora.",
    tapPrompt: "Toca si te resuena",
    markedLabel: "✓ Es mi caso",
    lockedAll: "Marca las 3 señales",
    lockedOne: "Falta 1 señal",
    lockedMany: "Faltan {n} señales",
    markedCounter: "{n}/3 marcadas"
  },
  en: {
    subtitle: "Tap the portraits that feel like your life right now.",
    tapPrompt: "Tap if this fits",
    markedLabel: "✓ That's me",
    lockedAll: "Select all 3 signals",
    lockedOne: "1 signal left",
    lockedMany: "{n} signals left",
    markedCounter: "{n}/3 selected"
  },
  fr: {
    subtitle: "Touchez les portraits qui ressemblent à votre vie actuelle.",
    tapPrompt: "Touchez si ça vous parle",
    markedLabel: "✓ C'est mon cas",
    lockedAll: "Cochez les 3 signaux",
    lockedOne: "Plus qu'1 signal",
    lockedMany: "Encore {n} signaux",
    markedCounter: "{n}/3 cochés"
  },
  it: {
    subtitle: "Tocca i ritratti che assomigliano alla tua vita adesso.",
    tapPrompt: "Tocca se ti rispecchia",
    markedLabel: "✓ È il mio caso",
    lockedAll: "Segna tutti e 3 i segnali",
    lockedOne: "Manca 1 segnale",
    lockedMany: "Mancano {n} segnali",
    markedCounter: "{n}/3 segnati"
  }
};

export interface SolarSignalItem {
  tag: string;
  line: string;
  avatar?: string;
}

export interface SolarSignalsCta {
  label: string;
  to?: string;
  href?: string;
}

export interface SolarSignalsMeterProps {
  houseCode: string;
  houseCover: string;
  accent: string;
  accentDark: string;
  bg1?: string;
  bg2?: string;
  signals: SolarSignalItem[];
  envelopeUrl?: string;
  checkedSignals?: boolean[];
  onToggleSignal?: (idx: number) => void;
  initialChecked?: boolean[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  fullMatchMessage?: string;
  cta?: SolarSignalsCta;
}

/**
 * Componente canônico compartilhado de "Você Sente Isso?" (Retratos + Faixa do Anel).
 * - Desktop (>=768px): 3 retratos verticais com avatares + faixa larga do anel embaixo com CTA que destrava em 3/3.
 * - Mobile (<768px): M1 — 3 retratos horizontais empilhados (tudo visível na mesma tela, zero swipe) + faixa compacta horizontal.
 */
export const SolarSignalsMeter: React.FC<SolarSignalsMeterProps> = ({
  houseCode,
  houseCover,
  accent,
  accentDark,
  bg1,
  bg2,
  signals,
  checkedSignals: controlledSignals,
  onToggleSignal,
  initialChecked = [false, false, false],
  title,
  subtitle,
  fullMatchMessage,
  cta
}) => {
  const { locale, ui, fmt } = useV2Ui();
  const sm = ui.dossierCards.signalsMeter;
  const copy = METER_COPY[locale] || METER_COPY.pt;
  const resolvedTitle = title || sm.defaultTitle;
  const resolvedSubtitle = subtitle || copy.subtitle;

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
    { pct: 98, msg: fullMatchMessage || fmt(sm.msg3, { code: houseCode }) }
  ];
  const feel = feelStates[Math.min(signalCount, 3)];
  const remaining = Math.max(0, 3 - signalCount);
  const lockedLabel =
    signalCount === 0
      ? copy.lockedAll
      : remaining === 1
        ? copy.lockedOne
        : copy.lockedMany.replace("{n}", String(remaining));

  const photoBgIdle =
    bg1 && bg2
      ? `linear-gradient(180deg, ${bg1}99 0%, ${bg2}B3 100%)`
      : `linear-gradient(180deg, ${accent}18 0%, ${accent}30 100%)`;

  const ringCircDesk = 2 * Math.PI * 46;
  const ringCircMob = 2 * Math.PI * 44;

  const renderUnlockedCta = (fullWidthMobile = false) => {
    if (!cta) return null;
    const baseClass = `v2-specular-btn v2-specular-gold shrink-0 whitespace-nowrap ${fullWidthMobile ? "w-full" : ""}`;
    const style: React.CSSProperties = { height: fullWidthMobile ? 46 : 50, padding: "0 24px", fontSize: fullWidthMobile ? 13.5 : 14 };
    if (cta.to) {
      return (
        <Link to={cta.to} className={baseClass} style={style}>
          {cta.label}
        </Link>
      );
    }
    return (
      <a href={cta.href || "#planos"} className={baseClass} style={style}>
        {cta.label}
      </a>
    );
  };

  return (
    <div data-solar-signals-meter>
      {/* Cabeçalho limpo — sem eyebrow repetido nem pílula sobrando */}
      <div className="flex items-end justify-between gap-4 flex-wrap mb-5 md:mb-7 px-0.5">
        <div>
          <h2
            className="v2-serif text-[27px] md:text-[40px] leading-[1.06] tracking-[-0.02em] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            {resolvedTitle}
          </h2>
          <p className="text-[13.5px] md:text-[15.5px] leading-[1.48] text-[#0B1A33]/75 mt-1.5 max-w-[52ch]">
            {resolvedSubtitle}
          </p>
        </div>
        <span
          className="hidden md:inline-block text-[12px] font-extrabold uppercase tracking-[0.08em] opacity-65 whitespace-nowrap"
          style={{ color: accentDark }}
        >
          {copy.markedCounter.replace("{n}", String(signalCount))}
        </span>
      </div>

      {/* DESKTOP (>=768px): 3 RETRATOS VERTICAIS ALTOS */}
      <div className="hidden md:grid md:grid-cols-3 gap-[18px]">
        {signals.map((sig, idx) => {
          const on = Boolean(checkedSignals[idx]);
          return (
            <button
              key={`desk-sig-${houseCode}-${sig.tag}`}
              type="button"
              onClick={() => toggleSignal(idx)}
              aria-pressed={on}
              className="group relative rounded-[28px] overflow-hidden text-left flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-1 active:scale-[0.985]"
              style={{
                backgroundColor: on ? accent : "#FFFDF9",
                color: on ? "#FFFFFF" : "#0B1A33",
                border: `1.5px solid ${on ? accent : "rgba(255,255,255,0.95)"}`,
                boxShadow: on
                  ? `0 24px 44px -22px ${accentDark}`
                  : "0 18px 38px -22px rgba(11,26,51,0.26)"
              }}
            >
              <span
                aria-hidden="true"
                className="absolute top-3.5 right-3.5 z-10 w-[30px] h-[30px] rounded-full flex items-center justify-center text-[14px] font-black transition-all duration-200"
                style={{
                  backgroundColor: on ? "#F5D993" : "rgba(255,253,249,0.78)",
                  border: `1.5px solid ${on ? "#F5D993" : "rgba(11,26,51,0.22)"}`,
                  color: on ? "#0B101B" : "rgba(11,26,51,0.45)",
                  backdropFilter: "blur(8px)",
                  boxShadow: on ? "0 6px 14px rgba(0,0,0,0.22)" : "none"
                }}
              >
                {on ? "✓" : "+"}
              </span>

              {sig.avatar && (
                <div
                  className="h-[184px] grid place-items-end justify-items-center transition-colors duration-200"
                  style={{ background: on ? "rgba(255,255,255,0.12)" : photoBgIdle }}
                >
                  <div className="w-[154px] h-[154px] rounded-t-full overflow-hidden">
                    <img
                      src={sig.avatar}
                      alt=""
                      aria-hidden="true"
                      className="w-full h-full object-cover block transition-transform duration-300"
                      style={{ transform: on ? "scale(1.05) translateY(-2px)" : "scale(1)" }}
                    />
                  </div>
                </div>
              )}

              <div className="p-[20px_22px_24px] flex flex-col gap-[7px] flex-1">
                <span className="text-[10.5px] font-extrabold uppercase tracking-[0.16em] opacity-65">
                  {sig.tag}
                </span>
                <span
                  className="v2-serif text-[20px] leading-[1.24]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  {sig.line}
                </span>
                <span
                  className="mt-auto pt-2.5 text-[11.5px] font-bold transition-colors"
                  style={{ color: on ? "#F5D993" : "inherit", opacity: on ? 1 : 0.56 }}
                >
                  {on ? copy.markedLabel : copy.tapPrompt}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* MOBILE (<768px): M1 — 3 RETRATOS HORIZONTAIS EMPILHADOS (TUDO EM 1 TELA, ZERO SWIPE) */}
      <div className="flex flex-col gap-2.5 md:hidden">
        {signals.map((sig, idx) => {
          const on = Boolean(checkedSignals[idx]);
          return (
            <button
              key={`mob-sig-${houseCode}-${sig.tag}`}
              type="button"
              onClick={() => toggleSignal(idx)}
              aria-pressed={on}
              className="w-full rounded-[22px] overflow-hidden text-left grid items-center cursor-pointer transition-all duration-200 active:scale-[0.985]"
              style={{
                gridTemplateColumns: sig.avatar ? "90px minmax(0, 1fr) 38px" : "minmax(0, 1fr) 38px",
                backgroundColor: on ? accent : "#FFFDF9",
                color: on ? "#FFFFFF" : "#0B1A33",
                border: `1.5px solid ${on ? accent : "rgba(255,255,255,0.95)"}`,
                boxShadow: on
                  ? `0 16px 30px -18px ${accentDark}`
                  : "0 12px 26px -18px rgba(11,26,51,0.28)"
              }}
            >
              {sig.avatar && (
                <div
                  className="h-full min-h-[88px] grid place-items-end justify-items-center pt-2"
                  style={{ background: on ? "rgba(255,255,255,0.12)" : photoBgIdle }}
                >
                  <img
                    src={sig.avatar}
                    alt=""
                    aria-hidden="true"
                    className="w-[76px] h-[76px] object-cover block transition-transform duration-200"
                    style={{ transform: on ? "scale(1.06)" : "scale(1)" }}
                  />
                </div>
              )}

              <div className="py-3 pl-3.5 pr-2 min-w-0">
                <div className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] opacity-65">
                  {sig.tag}
                </div>
                <div
                  className="v2-serif text-[15.5px] leading-[1.24] mt-0.5"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  {sig.line}
                </div>
              </div>

              <span
                aria-hidden="true"
                className="w-[26px] h-[26px] rounded-full flex items-center justify-center text-[13px] font-black mr-3 transition-all"
                style={{
                  backgroundColor: on ? "#F5D993" : "transparent",
                  border: `1.5px solid ${on ? "#F5D993" : "rgba(11,26,51,0.22)"}`,
                  color: on ? "#0B101B" : "rgba(11,26,51,0.42)"
                }}
              >
                {on ? "✓" : "+"}
              </span>
            </button>
          );
        })}
      </div>

      {/* DESKTOP: FAIXA LARGA DO ANEL EMBAIXO */}
      <div
        className="hidden md:flex items-center gap-6 mt-[18px] rounded-[28px] px-7 py-[22px] text-white"
        style={{
          background: `linear-gradient(125deg, ${accent} 0%, ${accentDark} 100%)`,
          boxShadow: `0 28px 56px -26px ${accentDark}`,
          border: "1px solid rgba(255,255,255,0.12)"
        }}
      >
        <div className="relative w-[92px] h-[92px] shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 108 108" style={{ overflow: "visible" }} aria-hidden="true">
            <circle cx="54" cy="54" r="46" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="6" />
            <circle
              cx="54"
              cy="54"
              r="46"
              fill="none"
              stroke="#F5D993"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircDesk}
              strokeDashoffset={ringCircDesk * (1 - feel.pct / 100)}
              style={{
                transition: "stroke-dashoffset 620ms cubic-bezier(0.22, 1, 0.36, 1)",
                filter: "drop-shadow(0 0 8px rgba(245, 217, 147, 0.6))"
              }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span
              className="v2-serif text-[29px] leading-none text-[#F5D993]"
              style={{ fontFamily: "'Marcellus', Georgia, serif", fontVariantNumeric: "tabular-nums" }}
            >
              {feel.pct}%
            </span>
            <span className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-white/75 mt-0.5">
              {signalCount}/3 {SIGNALS_WORD[locale] || "sinais"}
            </span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#F5D993] mb-1">
            {fmt(sm.dialLabel, { code: houseCode })} · {houseCover}
          </div>
          <p className="text-[16.5px] font-semibold leading-[1.42] text-white/95 m-0">
            {feel.msg}
          </p>
        </div>

        {cta &&
          (signalCount === 3 ? (
            renderUnlockedCta(false)
          ) : (
            <span
              className="h-[50px] px-6 rounded-full inline-flex items-center justify-center text-[13.5px] font-extrabold whitespace-nowrap shrink-0"
              style={{
                background: "rgba(255,255,255,0.1)",
                color: "rgba(255,255,255,0.62)",
                border: "1px dashed rgba(255,255,255,0.28)"
              }}
            >
              {lockedLabel}
            </span>
          ))}
      </div>

      {/* MOBILE: FAIXA COMPACTA HORIZONTAL EMBAIXO (BOTÃO DOURADO SÓ SURGE EM 3/3) */}
      <div
        className="flex flex-col gap-3 md:hidden mt-3.5 rounded-[22px] p-3.5 px-4 text-white"
        style={{
          background: `linear-gradient(125deg, ${accent} 0%, ${accentDark} 100%)`,
          boxShadow: `0 22px 42px -20px ${accentDark}`,
          border: "1px solid rgba(255,255,255,0.12)"
        }}
      >
        <div className="flex items-center gap-3.5">
          <div className="relative w-[62px] h-[62px] shrink-0">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100" style={{ overflow: "visible" }} aria-hidden="true">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke="#F5D993"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCircMob}
                strokeDashoffset={ringCircMob * (1 - feel.pct / 100)}
                style={{
                  transition: "stroke-dashoffset 580ms cubic-bezier(0.22, 1, 0.36, 1)",
                  filter: "drop-shadow(0 0 6px rgba(245, 217, 147, 0.6))"
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className="v2-serif text-[20px] leading-none text-[#F5D993]"
                style={{ fontFamily: "'Marcellus', Georgia, serif", fontVariantNumeric: "tabular-nums" }}
              >
                {feel.pct}%
              </span>
              <span className="text-[7.5px] font-extrabold uppercase tracking-[0.1em] text-white/75 mt-0.5">
                {signalCount}/3
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#F5D993] mb-0.5">
              {fmt(sm.dialLabel, { code: houseCode })}
            </div>
            <p className="text-[13.5px] font-semibold leading-[1.38] text-white/95 m-0">
              {feel.msg}
            </p>
          </div>
        </div>

        {cta && signalCount === 3 && renderUnlockedCta(true)}
      </div>
    </div>
  );
};

export default SolarSignalsMeter;
