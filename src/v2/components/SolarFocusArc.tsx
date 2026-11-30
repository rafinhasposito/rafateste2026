import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import type { PrismFocusItem } from "./SolarPrism3D";
import SolarCard from "./SolarCard";

interface SolarFocusArcProps {
  items: PrismFocusItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
  city: string;
  cityPhotoUrl?: string;
}

const SOLAR_CARDS_META: Record<string, { tag: string; name: string; subtitle: string; symbol: string }> = {
  dinheiro: {
    tag: "Ouro Solar",
    name: "Dinheiro",
    subtitle: "O OURO · ABUNDÂNCIA",
    symbol: "/v2-assets/focus-symbols/dinheiro.png"
  },
  trabalho: {
    tag: "Coroa de Ascensão",
    name: "Carreira",
    subtitle: "O SOBERANO · ASCENSÃO",
    symbol: "/v2-assets/focus-symbols/trabalho.png"
  },
  identidade: {
    tag: "Prisma de Essência",
    name: "Identidade",
    subtitle: "A ESSÊNCIA · PRESENÇA",
    symbol: "/v2-assets/focus-symbols/identidade.png"
  },
  networking: {
    tag: "Constelação de Alianças",
    name: "Conexões",
    subtitle: "ALIANÇAS · INFLUÊNCIA",
    symbol: "/v2-assets/focus-symbols/networking.png"
  },
  rotina: {
    tag: "Ampulheta do Foco",
    name: "Rotina",
    subtitle: "FOCO · REALIZAÇÃO",
    symbol: "/v2-assets/focus-symbols/rotina.png"
  },
  saude: {
    tag: "Fonte Vital",
    name: "Vitalidade",
    subtitle: "EQUILÍBRIO · ENERGIA",
    symbol: "/v2-assets/focus-symbols/saude.png"
  },
  amor: {
    tag: "Laço de Afinidade",
    name: "Amor",
    subtitle: "ADMIRAÇÃO · PARCERIA",
    symbol: "/v2-assets/focus-symbols/amor.png"
  },
  espiritual: {
    tag: "Bússola da Alma",
    name: "Propósito",
    subtitle: "CONSCIÊNCIA · DIREÇÃO",
    symbol: "/v2-assets/focus-symbols/espiritual.png"
  }
};

export const SolarFocusArc: React.FC<SolarFocusArcProps> = ({
  items,
  selectedId,
  onSelect,
  accent
}) => {
  const N = items.length;
  const activeIdx = Math.max(0, items.findIndex((it) => it.id === selectedId));
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [isWide, setIsWide] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => setIsWide(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const step = useCallback(
    (delta: number) => {
      if (!N) return;
      const nextIdx = ((activeIdx + delta) % N + N) % N;
      onSelect(items[nextIdx].id);
    },
    [activeIdx, N, items, onSelect]
  );

  const circularOffset = (idx: number) => {
    let d = idx - activeIdx;
    if (d > N / 2) d -= N;
    if (d < -N / 2) d += N;
    return d;
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Arco 3D em leque da Home com o <SolarCard /> em 5 camadas */}
      <div
        className={`relative w-full flex items-center justify-center overflow-x-clip overflow-y-visible ${
          isWide ? "h-[350px]" : "h-[332px]"
        }`}
        style={{
          perspective: isWide ? "1400px" : "1200px",
          touchAction: "pan-y",
          WebkitMaskImage: isWide
            ? "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)"
            : "linear-gradient(90deg, transparent 0%, #000 9%, #000 91%, transparent 100%)",
          maskImage: isWide
            ? "linear-gradient(90deg, transparent 0%, #000 7%, #000 93%, transparent 100%)"
            : "linear-gradient(90deg, transparent 0%, #000 9%, #000 91%, transparent 100%)"
        }}
        onPointerDown={(e) => {
          swipeStart.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={(e) => {
          if (!swipeStart.current) return;
          const dx = e.clientX - swipeStart.current.x;
          const dy = e.clientY - swipeStart.current.y;
          swipeStart.current = null;
          if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) {
            step(dx < 0 ? 1 : -1);
          }
        }}
      >
        {items.map((item, idx) => {
          const offset = circularOffset(idx);
          const abs = Math.abs(offset);
          if (abs > 3) return null;

          const tx = offset * (isWide ? 158 : 116);
          const ty = abs * abs * (isWide ? 8 : 7);
          const scale = isWide
            ? offset === 0
              ? 1.12
              : abs === 1
                ? 0.92
                : abs === 2
                  ? 0.78
                  : 0.64
            : offset === 0
              ? 1
              : abs === 1
                ? 0.84
                : abs === 2
                  ? 0.68
                  : 0.56;
          const rotZ = offset * (isWide ? 3.8 : 4.5);
          const rotY = -offset * (isWide ? 11 : 12);
          const zIndex = 30 - abs * 6;
          const opacity = offset === 0 ? 1 : abs === 1 ? 0.94 : abs === 2 ? 0.78 : 0.48;
          const meta = SOLAR_CARDS_META[item.id] || SOLAR_CARDS_META.trabalho;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-label={`${meta.name} ${item.score}%`}
              className="absolute left-1/2 top-1/2 cursor-pointer border-0 bg-transparent p-0 focus:outline-none"
              style={{
                zIndex,
                opacity,
                transform: `translate(-50%, -50%) translate3d(${tx}px, ${ty}px, 0) scale(${scale}) rotateZ(${rotZ}deg) rotateY(${rotY}deg)`,
                transition: "transform 440ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease"
              }}
            >
              <SolarCard
                focusId={item.id}
                archetypeTag={meta.tag}
                name={meta.name}
                subtitle={meta.subtitle}
                symbolUrl={meta.symbol}
                score={item.score}
                isTop={item.isTop}
                holo={offset === 0 ? 0.68 : 0.35}
                glare={offset === 0 ? 0.42 : 0.15}
                enableTilt={offset === 0}
                tiltStrength={8}
                parallax={7}
                intro={offset === 0}
                enableMobileTilt={offset === 0}
              />
            </button>
          );
        })}
      </div>

      {/* Controles idênticos ao Print 4 da Home */}
      <div className="flex items-center justify-center gap-2.5 mt-1 z-20">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Área anterior"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFFDF9] text-[#0B1A33] shadow-sm active:scale-95 transition-transform cursor-pointer"
          style={{ border: "1px solid rgba(11,26,51,0.08)" }}
        >
          <ArrowLeft className="w-4 h-4" />
        </button>

        <div
          className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full text-[12px] font-bold bg-[#FFFDF9] text-[#0B1A33] shadow-sm"
          style={{ border: "1px solid rgba(11,26,51,0.08)" }}
        >
          <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
          <span>
            {items[activeIdx]?.short || SOLAR_CARDS_META[items[activeIdx]?.id || ""]?.name || items[activeIdx]?.label} · {items[activeIdx]?.score}%
          </span>
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Próxima área"
          className="w-10 h-10 rounded-full flex items-center justify-center bg-[#FFFDF9] text-[#0B1A33] shadow-sm active:scale-95 transition-transform cursor-pointer"
          style={{ border: "1px solid rgba(11,26,51,0.08)" }}
        >
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default SolarFocusArc;
