import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface StorySlide {
  id: string;
  monthNum?: number;
  eyebrow: string;
  title: string;
  body: string;
  secondaryLabel?: string;
  secondaryText?: string;
  badge?: string;
}

interface StoryPlayerProps {
  slides: StorySlide[];
  accentColor?: string;
  autoAdvanceMs?: number;
  theme?: "dark" | "light";
  className?: string;
}

export default function StoryPlayer({
  slides,
  accentColor = "#14b8a6",
  autoAdvanceMs = 0,
  theme = "dark",
  className = ""
}: StoryPlayerProps) {
  const isLight = theme === "light";
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(autoAdvanceMs > 0);
  const [direction, setDirection] = useState(1);
  const stripRef = useRef<HTMLDivElement>(null);
  const pillRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const safeIdx = Math.min(index, Math.max(0, slides.length - 1));
  const current = slides[safeIdx];
  const monthCode = String(current?.monthNum ?? safeIdx + 1).padStart(2, "0");

  useEffect(() => {
    if (!playing || autoAdvanceMs <= 0 || slides.length <= 1) return;
    const t = window.setInterval(() => {
      setDirection(1);
      setIndex((i) => (i + 1) % slides.length);
    }, autoAdvanceMs);
    return () => window.clearInterval(t);
  }, [playing, autoAdvanceMs, slides.length]);

  useEffect(() => {
    const strip = stripRef.current;
    const activeBtn = pillRefs.current[safeIdx];
    if (!strip || !activeBtn) return;
    const left = activeBtn.offsetLeft - (strip.clientWidth - activeBtn.clientWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }, [safeIdx]);

  const jumpTo = (i: number) => {
    setDirection(i >= safeIdx ? 1 : -1);
    setIndex(i);
  };

  const prev = () => {
    setDirection(-1);
    setIndex((i) => Math.max(0, i - 1));
  };

  const next = () => {
    setDirection(1);
    setIndex((i) => Math.min(slides.length - 1, i + 1));
  };

  if (!current) return null;

  return (
    <div
      className={`relative rounded-[28px] overflow-hidden select-none ${
        isLight
          ? "border border-white/95 bg-[#FFFDF9] shadow-[0_24px_50px_-22px_rgba(11,26,51,0.24)]"
          : "border border-white/10 bg-[#070B12] shadow-[0_30px_90px_-30px_rgba(0,0,0,0.85)]"
      } ${className}`}
    >
      {/* Filete superior metálico no modo solar */}
      {isLight && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[3px] z-30"
          style={{ background: `linear-gradient(90deg, ${accentColor} 0%, #F2C55C 100%)` }}
        />
      )}

      {/* Aura sutil no modo escuro */}
      {!isLight && (
        <div
          className="absolute -top-24 right-0 w-80 h-80 rounded-full blur-[110px] opacity-25 pointer-events-none"
          style={{ backgroundColor: accentColor }}
        />
      )}

      {/* Barras de progresso estilo Story */}
      <div className="relative z-20 flex items-center gap-1 px-5 pt-5 pb-2.5">
        {slides.map((s, i) => {
          const filled = i < safeIdx;
          const active = i === safeIdx;
          return (
            <button
              key={s.id}
              type="button"
              aria-label={`Ir para ${s.eyebrow}`}
              onClick={() => jumpTo(i)}
              className={`h-1.5 flex-1 rounded-full overflow-hidden cursor-pointer transition-opacity ${
                isLight ? "bg-[#0B1A33]/10 hover:bg-[#0B1A33]/20" : "bg-white/15 hover:bg-white/25"
              }`}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: active ? "#D69B2B" : accentColor }}
                initial={false}
                animate={{ width: filled || active ? "100%" : "0%" }}
                transition={{ duration: active ? 0.42 : 0.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </button>
          );
        })}
      </div>

      {/* Seletor rápido tátil MÊS 01 → MÊS 12 (destaque imediato de cada mês!) */}
      {isLight && slides.length > 1 && (
        <div
          ref={stripRef}
          className="relative z-20 flex items-center gap-1.5 overflow-x-auto px-5 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s, i) => {
            const active = i === safeIdx;
            const mNum = String(s.monthNum ?? i + 1).padStart(2, "0");
            return (
              <button
                key={`pill-${s.id}`}
                ref={(el) => {
                  pillRefs.current[i] = el;
                }}
                type="button"
                onClick={() => jumpTo(i)}
                className="shrink-0 px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.14em] transition-all active:scale-[0.95] cursor-pointer"
                style={
                  active
                    ? {
                        background: `linear-gradient(135deg, ${accentColor} 0%, #091836 100%)`,
                        color: "#FFFDF9",
                        boxShadow: `0 8px 18px -8px ${accentColor}AA`,
                        border: "1px solid rgba(242, 197, 92, 0.65)"
                      }
                    : {
                        backgroundColor: "rgba(11, 26, 51, 0.05)",
                        color: "rgba(11, 26, 51, 0.62)",
                        border: "1px solid rgba(11, 26, 51, 0.08)"
                      }
                }
              >
                Mês {mNum}
              </button>
            );
          })}
        </div>
      )}

      {/* Palco principal do Mês com numeral vazado em destaque */}
      <div className="relative z-10 min-h-[296px] px-5 md:px-10 py-4 flex flex-col justify-between overflow-hidden">
        {/* Número gigante arquitetônico do mês atual (limpo no canto superior direito, zero conflito com texto!) */}
        {isLight && (
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute top-2 right-5 text-[64px] font-black leading-none"
            style={{
              fontFamily: "'DM Sans', sans-serif",
              letterSpacing: "-0.06em",
              color: "transparent",
              WebkitTextStroke: `1.5px ${accentColor}28`
            }}
          >
            {monthCode}
          </span>
        )}

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0, x: direction * 26, filter: "blur(5px)" }}
            animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, x: direction * -26, filter: "blur(5px)" }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col gap-3.5 text-left"
          >
            {/* Selo de destaque do Mês + Fase */}
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.16em]"
                style={
                  isLight
                    ? {
                        background: "linear-gradient(135deg, #FFF3CC 0%, #F2CA68 100%)",
                        color: "#3A2502"
                      }
                    : { backgroundColor: `${accentColor}22`, color: accentColor }
                }
              >
                Mês {monthCode}
              </span>
              {current.badge && (
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-[0.14em] px-2.5 py-1 rounded-full ${
                    isLight
                      ? "bg-[#0B1A33]/[0.06] text-[#1D314F]"
                      : "bg-white/5 border border-white/10 text-white/75"
                  }`}
                >
                  {current.badge}
                </span>
              )}
              {autoAdvanceMs > 0 && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pausar stories" : "Reproduzir stories"}
                  className="ml-auto w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/70"
                >
                  {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            <div
              className="text-[10.5px] font-bold uppercase tracking-[0.16em]"
              style={{ color: isLight ? accentColor : "rgba(255,255,255,0.65)" }}
            >
              {current.eyebrow}
            </div>

            <h3
              className={`tracking-tight leading-[1.12] ${
                isLight
                  ? "v2-serif text-[26px] text-[#0B1A33]"
                  : "font-ps-display text-2xl md:text-4xl font-bold text-white"
              }`}
              style={isLight ? { fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 } : undefined}
            >
              {current.title}
            </h3>

            <p
              className={`leading-[1.6] ${
                isLight
                  ? "text-[14.5px] text-[#243A59] font-normal"
                  : "text-white/85 text-base md:text-lg font-light max-w-3xl"
              }`}
            >
              {current.body}
            </p>

            {current.secondaryText && (
              <div
                className="rounded-2xl p-4 border mt-0.5"
                style={
                  isLight
                    ? {
                        backgroundColor: "rgba(242, 197, 92, 0.13)",
                        borderColor: "rgba(196, 146, 40, 0.32)"
                      }
                    : {
                        backgroundColor: "rgba(255,255,255,0.03)",
                        borderColor: "rgba(255,255,255,0.09)"
                      }
                }
              >
                <div
                  className={`text-[9.5px] font-extrabold uppercase tracking-[0.18em] mb-1 ${
                    isLight ? "text-[#8A5F0A]" : "text-amber-300/90"
                  }`}
                >
                  ✦ {current.secondaryLabel || "Ponto de atenção"}
                </div>
                <p
                  className={`text-[13px] leading-[1.54] ${
                    isLight ? "text-[#3D2E12] font-normal" : "text-white/70 font-light"
                  }`}
                >
                  {current.secondaryText}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Controles táteis */}
        <div
          className={`relative z-10 flex items-center justify-between pt-5 mt-5 border-t ${
            isLight ? "border-[#0B1A33]/10" : "border-white/10"
          }`}
        >
          <button
            type="button"
            onClick={prev}
            disabled={safeIdx === 0}
            className={`h-10 px-3.5 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] flex items-center gap-1 disabled:opacity-30 transition-colors cursor-pointer ${
              isLight
                ? "border border-[#0B1A33]/12 bg-[#0B1A33]/[0.04] text-[#0B1A33]"
                : "border border-white/15 bg-white/5 text-white hover:bg-white/10"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" /> Ant
          </button>

          <span
            className={`text-[11px] font-extrabold tracking-[0.18em] ${
              isLight ? "text-[#0B1A33]/55" : "text-white/50"
            }`}
          >
            MÊS {monthCode} / {String(slides.length).padStart(2, "0")}
          </span>

          <button
            type="button"
            onClick={next}
            disabled={safeIdx >= slides.length - 1}
            className="h-10 px-4 rounded-full text-[11px] font-extrabold uppercase tracking-[0.14em] flex items-center gap-1 disabled:opacity-30 transition-transform active:scale-95 cursor-pointer"
            style={{
              backgroundColor: accentColor,
              color: isLight ? "#FFFDF9" : "#05070B"
            }}
          >
            Próx <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
