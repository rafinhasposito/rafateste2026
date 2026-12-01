import React, { useEffect, useState } from "react";
import { KeyRound, Sparkles } from "lucide-react";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";

interface SolarSecretCardProps {
  secret: string;
  city: string;
  houseCode: string;
  accent: string;
  accentDark: string;
  focusKey: string;
}

const SECRET_EXTRA: Record<SupportedLocale, { badge: string; flip: string }> = {
  pt: { badge: "Chave do seu ciclo", flip: "↻ Virar" },
  es: { badge: "Llave de tu ciclo", flip: "↻ Voltear" },
  en: { badge: "Key to your cycle", flip: "↻ Flip" },
  fr: { badge: "Clé de votre cycle", flip: "↻ Retourner" },
  it: { badge: "Chiave del tuo ciclo", flip: "↻ Gira" }
};

export default function SolarSecretCard({
  secret,
  city,
  houseCode,
  accent,
  accentDark,
  focusKey
}: SolarSecretCardProps) {
  const { locale, ui, fmt } = useV2Ui();
  const sc = ui.dossierCards.secretCard;
  const sx = SECRET_EXTRA[locale] || SECRET_EXTRA.pt;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [focusKey]);

  const toggle = () => {
    setRevealed((v) => !v);
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(8);
      } catch {
        // noop
      }
    }
  };

  return (
    <div className="w-full" style={{ perspective: 1100 }}>
      <div
        className="relative w-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          transformStyle: "preserve-3d",
          transform: revealed ? "rotateY(180deg)" : "rotateY(0deg)",
          minHeight: 230
        }}
      >
        {/* FRENTE SELADA — SAFIRA + LACRE DE OURO 24K */}
        <button
          type="button"
          onClick={toggle}
          className="absolute inset-0 w-full h-full rounded-[28px] p-6 text-center overflow-hidden flex flex-col items-center justify-center cursor-pointer"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            pointerEvents: revealed ? "none" : "auto",
            background: `linear-gradient(148deg, ${accent} 0%, ${accentDark} 100%)`,
            border: "1px solid rgba(242, 197, 92, 0.55)",
            boxShadow: `0 24px 52px -20px ${accentDark}B8`
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full blur-3xl opacity-35"
            style={{ backgroundColor: "#F2C55C" }}
          />
          <div
            className="relative z-10 w-14 h-14 rounded-full flex items-center justify-center mb-3.5 animate-pulse"
            style={{
              background: "linear-gradient(135deg, #FFF4CC 0%, #F2C55C 55%, #C68B1E 100%)",
              color: "#3A2502",
              boxShadow: "0 0 0 6px rgba(242, 197, 92, 0.2), 0 12px 24px -8px rgba(0,0,0,0.45)"
            }}
          >
            <KeyRound className="w-6 h-6" />
          </div>
          <div className="relative z-10 text-[10px] font-extrabold uppercase tracking-[0.24em] mb-1.5" style={{ color: "#FFF2C2" }}>
            {fmt(sc.frontHeader, { code: houseCode, city })}
          </div>
          <div
            className="relative z-10 v2-serif text-[23px] leading-[1.15] text-white mb-2.5"
            style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
          >
            {sc.tapToReveal}
          </div>
          <span className="relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.16em] bg-white/15 text-white/95 border border-white/20">
            <Sparkles className="w-3 h-3 text-[#FFF2C2]" />
            {sx.badge}
          </span>
        </button>

        {/* VERSO ABERTO — FOLHA DE PAPEL EDITORIAL #FFFDF9 100% NÍTIDA */}
        <div
          onClick={toggle}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              toggle();
            }
          }}
          className="relative w-full min-h-[230px] rounded-[28px] p-6 text-left overflow-hidden flex flex-col justify-between cursor-pointer"
          style={{
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            pointerEvents: revealed ? "auto" : "none",
            backgroundColor: "#FFFDF9",
            border: "1.5px solid rgba(214, 155, 43, 0.45)",
            boxShadow: `0 24px 50px -22px ${accentDark}44`
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px]"
            style={{ background: "linear-gradient(90deg, #F2C55C 0%, #D69B2B 100%)" }}
          />
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.16em]"
                style={{
                  background: "linear-gradient(135deg, #FFF3CC 0%, #F2CA68 100%)",
                  color: "#4A3104"
                }}
              >
                {sc.backHeader}
              </span>
              <span
                className="text-[10px] font-extrabold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full"
                style={{ backgroundColor: "rgba(11,26,51,0.06)", color: "#243A59" }}
              >
                {sx.flip}
              </span>
            </div>
            <p className="text-[14.5px] leading-[1.62] font-normal" style={{ color: "#1C314F" }}>
              {secret}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
