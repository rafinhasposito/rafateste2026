import React, { useEffect, useMemo, useRef, useState } from "react";
import { Compass, ShieldAlert, Sparkles } from "lucide-react";
import GooeyNav from "./reactbits/GooeyNav";
import CardSwap, { SwapCard, type CardSwapHandle } from "./reactbits/CardSwap";

export interface PillarCardItem {
  id: string;
  num: string;
  tag: string;
  title: string;
  body: string;
  tone: "gold" | "house" | "alert";
}

interface SolarPillarsDeckProps {
  items: PillarCardItem[];
  accent: string;
  accentDark: string;
  ticket: string;
  focusLabel: string;
}

export default function SolarPillarsDeck({
  items,
  accent,
  accentDark,
  focusLabel
}: SolarPillarsDeckProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const swapRef = useRef<CardSwapHandle>(null);

  useEffect(() => {
    setActiveIdx(0);
    swapRef.current?.goToCard(0);
  }, [focusLabel]);

  const navItems = useMemo(
    () => items.map((it) => ({ label: it.tag })),
    [items]
  );

  const getEditorialStyle = (tone: PillarCardItem["tone"]) => {
    if (tone === "gold") {
      return {
        topBar: "linear-gradient(90deg, #F2C55C 0%, #D69B2B 100%)",
        pillBg: "linear-gradient(135deg, #FFF3CC 0%, #F2CA68 100%)",
        pillColor: "#4A3104",
        numStroke: "rgba(196, 146, 40, 0.3)",
        accentInk: "#9E6E14",
        Icon: Sparkles
      };
    }
    if (tone === "alert") {
      return {
        topBar: "linear-gradient(90deg, #E11D48 0%, #FB7185 100%)",
        pillBg: "rgba(225, 29, 72, 0.1)",
        pillColor: "#9F1239",
        numStroke: "rgba(190, 18, 60, 0.22)",
        accentInk: "#9F1239",
        Icon: ShieldAlert
      };
    }
    return {
      topBar: `linear-gradient(90deg, ${accent} 0%, ${accentDark} 100%)`,
      pillBg: `${accent}16`,
      pillColor: accentDark,
      numStroke: `${accent}2B`,
      accentInk: accent,
      Icon: Compass
    };
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* WebGL2 Liquid GooeyNav sincronizado com o CardSwap 3D */}
      <div className="mb-4 relative z-30">
        <GooeyNav
          items={navItems}
          activeIndex={activeIdx}
          theme="light"
          size="sm"
          color={activeIdx === 2 ? "#9F1239" : activeIdx === 0 ? "#0B1A33" : accent}
          activeTextColor="#FFFDF9"
          colors={[accent, "#F2C55C", accentDark]}
          particleCount={12}
          spread={38}
          gooeyness={0.58}
          wobble={0.45}
          onChange={(idx) => {
            setActiveIdx(idx);
            swapRef.current?.goToCard(idx);
          }}
        />
      </div>

      {/* CardSwap 3D Real (perspectiva 900px, arraste físico, ZERO sombras cortadas!) */}
      <div className="w-full h-[296px] relative">
        <CardSwap
          ref={swapRef}
          width={318}
          height={252}
          cardDistance={18}
          verticalDistance={22}
          depth={68}
          skewAmount={2.4}
          visibleCards={3}
          autoplay={false}
          draggable
          speed={1.15}
          bounce={0.28}
          dim={0.32}
          cardRadius={26}
          theme="light"
          onChange={(idx) => setActiveIdx(idx)}
        >
          {items.map((item) => {
            const style = getEditorialStyle(item.tone);
            const IconComp = style.Icon;
            return (
              <SwapCard key={`${focusLabel}-${item.id}`} className="!bg-[#FFFDF9]">
                <div className="w-full h-full p-6 text-left flex flex-col justify-between relative overflow-hidden">
                  {/* Filete metálico superior */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px]"
                    style={{ background: style.topBar }}
                  />

                  {/* Número vazado discreto no canto superior direito */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-1 right-4 text-[72px] font-black leading-none"
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      letterSpacing: "-0.05em",
                      color: "transparent",
                      WebkitTextStroke: `1.5px ${style.numStroke}`
                    }}
                  >
                    {item.num}
                  </span>

                  <div className="relative z-10">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.16em] mb-3.5"
                      style={{ background: style.pillBg, color: style.pillColor }}
                    >
                      <IconComp className="w-3 h-3" />
                      {item.tag}
                    </span>

                    <h3
                      className="v2-serif text-[22px] leading-[1.14] tracking-[-0.015em] mb-2"
                      style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
                    >
                      {item.title}
                    </h3>

                    <p
                      className="text-[13.5px] leading-[1.55] font-normal line-clamp-4"
                      style={{ color: "#2D4363" }}
                    >
                      {item.body}
                    </p>
                  </div>

                  <div
                    className="relative z-10 pt-2.5 flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.16em]"
                    style={{ borderTop: "1px solid rgba(11, 26, 51, 0.08)" }}
                  >
                    <span style={{ color: "rgba(11, 26, 51, 0.44)" }}>{focusLabel}</span>
                    <span style={{ color: style.accentInk }}>
                      {item.num} / 0{items.length}
                    </span>
                  </div>
                </div>
              </SwapCard>
            );
          })}
        </CardSwap>
      </div>
    </div>
  );
}
