import React, { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import SolarFocusArc from "./SolarFocusArc";

export interface SolarFocusShowcaseItem {
  id: string;
  label: string;
  short?: string;
  score: number;
  unlocked?: boolean;
  isTop?: boolean;
  text?: string;
  headline?: string;
}

export interface SolarFocusPillar {
  num: string;
  title: string;
  desc: string;
}

export interface SolarFocusShowcaseProps {
  id?: string;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  items: SolarFocusShowcaseItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
  contextTag: string;
  cityPhotoUrl?: string;
  selectedLabel: string;
  selectedScore: number;
  selectedDescription: string;
  topItemId?: string;
  pillars?: SolarFocusPillar[];
  className?: string;
}

/**
 * Componente canônico compartilhado de "8 Áreas / 8 Focos da Vida".
 * Garante 100% de harmonia visual (leque 3D centralizado + selo ★ Área mais forte + leitura editorial)
 * em todas as páginas que exibem os 8 Focos (ResultV2 e HouseV2), preservando Mobile (<1024px) e Desktop.
 */
export const SolarFocusShowcase: React.FC<SolarFocusShowcaseProps> = ({
  id,
  eyebrow,
  titleLead,
  titleAccent,
  items,
  selectedId,
  onSelect,
  accent,
  accentDark,
  ticket,
  houseCode,
  contextTag,
  cityPhotoUrl,
  selectedLabel,
  selectedScore,
  selectedDescription,
  topItemId,
  pillars,
  className = ""
}) => {
  const resolvedTopId = useMemo(() => {
    if (topItemId) return topItemId;
    let best = items[0];
    for (const item of items) {
      if (best && item.score > best.score) best = item;
    }
    return best?.id;
  }, [items, topItemId]);

  const enrichedItems = useMemo(
    () =>
      items.map((item) => ({
        ...item,
        isTop: item.isTop ?? item.id === resolvedTopId
      })),
    [items, resolvedTopId]
  );

  const isSelectedTop = selectedId === resolvedTopId;

  return (
    <div id={id} className={`w-full flex flex-col items-center text-center ${className}`}>
      <div className="w-full max-w-[760px] mx-auto flex flex-col items-center mb-2 lg:mb-3 px-1">
        <div
          className="text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.24em] mb-2"
          style={{ color: accent }}
        >
          {eyebrow}
        </div>

        <h2
          className="v2-serif text-[24px] lg:text-[46px] leading-[1.08] tracking-[-0.024em]"
          style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
        >
          <span className="block lg:inline" style={{ color: "#0B1A33" }}>
            {titleLead}{" "}
          </span>
          <span className="block lg:inline" style={{ color: accent }}>
            {titleAccent}
          </span>
        </h2>
      </div>

      {/* Palco centralizado das 8 cartas em leque 3D */}
      <div className="w-[calc(100%+2.5rem)] -mx-5 lg:w-full lg:mx-0 mt-3 lg:mt-1">
        <SolarFocusArc
          items={enrichedItems}
          selectedId={selectedId}
          onSelect={onSelect}
          accent={accent}
          accentDark={accentDark}
          ticket={ticket}
          houseCode={houseCode}
          city={contextTag}
          cityPhotoUrl={cityPhotoUrl}
        />
      </div>

      {/* Leitura editorial harmonizada direto abaixo do arco */}
      <div className="w-full max-w-[660px] mx-auto mt-6 lg:mt-4 px-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={`solar-focus-reading-${selectedId}`}
            initial={{ opacity: 0, y: 8, filter: "blur(3px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -5, filter: "blur(3px)" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full text-left lg:text-center"
          >
            <div className="flex items-center justify-between lg:justify-center gap-2.5 mb-2.5">
              <div
                className="inline-flex items-end gap-[3px] h-4 px-2 py-1 rounded-full"
                style={{ backgroundColor: "rgba(255,253,249,0.85)", border: "1px solid rgba(11,26,51,0.08)" }}
                aria-hidden="true"
              >
                {[1, 2, 3, 4, 5].map((lvl) => {
                  const threshold = 58 + lvl * 8;
                  const lit = selectedScore >= threshold;
                  return (
                    <span
                      key={lvl}
                      className="w-[3px] rounded-full transition-colors duration-300"
                      style={{
                        height: `${35 + lvl * 13}%`,
                        backgroundColor: lit
                          ? isSelectedTop
                            ? "#C98C1A"
                            : accent
                          : "rgba(11,26,51,0.18)"
                      }}
                    />
                  );
                })}
              </div>

              <span className="text-[10.5px] font-mono uppercase tracking-[0.16em]" style={{ color: "rgba(11,26,51,0.58)" }}>
                {contextTag}
              </span>
            </div>

            <h3
              className="v2-serif text-[23px] lg:text-[42px] leading-[1.08] tracking-[-0.022em] mb-2.5"
              style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
            >
              {selectedLabel}
            </h3>

            <p
              className="text-[15px] lg:text-[17px] leading-[1.64] font-normal lg:max-w-[50ch] lg:mx-auto"
              style={{ color: "#1E3250" }}
            >
              {selectedDescription}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pilares opcionais (01. Sua Essência · 02. Seu Método · 03. Fase Atual) alinhados no trilho de 1120px */}
      {pillars && pillars.length > 0 && (
        <div className="w-full max-w-[1056px] mx-auto mt-8 lg:mt-10 pt-6 lg:pt-7 border-t border-[#0B1A33]/10 grid grid-cols-1 md:grid-cols-3 gap-3.5 text-left">
          {pillars.map((pillar) => (
            <div
              key={pillar.num}
              className="rounded-[20px] px-5 py-4"
              style={{
                backgroundColor: "rgba(255, 253, 249, 0.86)",
                border: "1px solid rgba(11, 26, 51, 0.08)"
              }}
            >
              <div
                className="text-[10px] font-extrabold uppercase tracking-[0.18em] mb-1"
                style={{ color: accent }}
              >
                {pillar.num} · {pillar.title}
              </div>
              <p className="text-[13.5px] leading-[1.52] text-[#1E3250]/85 m-0">
                {pillar.desc}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SolarFocusShowcase;
