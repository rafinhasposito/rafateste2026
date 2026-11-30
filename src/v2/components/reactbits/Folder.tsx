import React, { useState } from "react";
import { motion } from "framer-motion";

export interface FolderSheetItem {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
}

interface FolderProps {
  label?: string;
  color?: string;
  items: FolderSheetItem[];
  activeId?: string | null;
  onSelect: (item: FolderSheetItem) => void;
  defaultOpen?: boolean;
  theme?: "dark" | "light";
  showPills?: boolean;
}

export default function Folder({
  label = "Guia Definitivo",
  color = "#14b8a6",
  items,
  activeId,
  onSelect,
  defaultOpen = true,
  theme = "dark",
  showPills = true
}: FolderProps) {
  const isLight = theme === "light";
  const [open, setOpen] = useState(defaultOpen);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const isSmall = typeof window !== "undefined" && window.innerWidth < 520;

  const visible = items.slice(0, 5);
  const mid = (visible.length - 1) / 2;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Pasta Física Interativa (React Bits Folder) */}
      <div className="relative w-full max-w-[640px] h-[245px] md:h-[268px] flex items-end justify-center pt-10">
        <div
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="relative w-[270px] sm:w-[360px] h-[164px] md:h-[186px] rounded-[24px] cursor-pointer select-none"
          style={{
            background: `linear-gradient(180deg, ${color}55 0%, ${color}24 100%)`,
            border: `1px solid ${color}77`,
            boxShadow: `0 28px 60px -22px ${color}44`
          }}
        >
          {/* Aba superior direita da pasta */}
          <span
            className="absolute -top-7 right-6 px-4 h-8 rounded-t-2xl flex items-center text-[10.5px] font-bold uppercase tracking-[0.2em]"
            style={{
              background: `${color}48`,
              borderTop: `1px solid ${color}77`,
              borderLeft: `1px solid ${color}77`,
              borderRight: `1px solid ${color}77`,
              color: "#FFFDF9"
            }}
          >
            {label}
          </span>

          {/* Folhas físicas em leque saindo de dentro da pasta */}
          <div className="absolute inset-x-0 bottom-5 flex items-end justify-center pointer-events-none">
            {visible.map((item, i) => {
              const offset = i - mid;
              const isSelected = activeId === item.id;
              const isHov = hoveredIdx === i;
              const spreadX = open ? offset * (isSmall ? 54 : 84) : offset * 8;
              const spreadY = open ? -82 + Math.abs(offset) * 10 - (isHov || isSelected ? 22 : 0) : -12 - i * 3;
              const rot = open ? offset * (isSmall ? 4.5 : 5.5) : offset * 1.4;

              return (
                <motion.div
                  key={item.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!open) setOpen(true);
                    else onSelect(item);
                  }}
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  initial={false}
                  animate={{
                    x: spreadX,
                    y: spreadY,
                    rotate: rot,
                    scale: isSelected ? 1.07 : isHov ? 1.04 : 1
                  }}
                  transition={{ type: "spring", stiffness: 260, damping: 24 }}
                  className="pointer-events-auto absolute w-[96px] sm:w-[132px] h-[132px] sm:h-[154px] rounded-2xl p-2.5 sm:p-3 text-left flex flex-col justify-between shadow-2xl cursor-pointer"
                  style={{
                    zIndex: isSelected ? 32 : isHov ? 28 : 10 + i,
                    background: isSelected
                      ? "linear-gradient(180deg, #FFFDF9 0%, #F2E8D8 100%)"
                      : "linear-gradient(180deg, #FBF8F3 0%, #E7DED0 100%)",
                    border: isSelected ? `2px solid ${color}` : "1px solid rgba(15,20,30,0.14)",
                    color: "#111622"
                  }}
                >
                  <div>
                    <div
                      className="text-[8.5px] sm:text-[9px] font-extrabold uppercase tracking-[0.14em] mb-1"
                      style={{ color }}
                    >
                      {item.tag}
                    </div>
                    <div className="font-ps-display text-[11.5px] sm:text-sm font-bold leading-tight text-[#111622]">
                      {item.title}
                    </div>
                  </div>
                  <div className="text-[9.5px] sm:text-[10px] leading-snug text-[#4B5565] line-clamp-2">
                    {item.subtitle}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Capa frontal de vidro translúcido */}
          <motion.div
            initial={false}
            animate={{
              rotateX: open ? -34 : 0,
              y: open ? 8 : 0
            }}
            transition={{ type: "spring", stiffness: 240, damping: 22 }}
            className="absolute inset-0 rounded-[24px] flex flex-col justify-end p-5 text-left pointer-events-none"
            style={{
              zIndex: 40,
              transformOrigin: "bottom center",
              background: `linear-gradient(160deg, rgba(255,255,255,0.16) 0%, ${color}42 45%, rgba(6,10,18,0.75) 100%)`,
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: "1px solid rgba(255,255,255,0.22)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.32)"
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/75">
              {open ? "Leitura Estrutural" : "Toque para abrir"}
            </div>
            <div className="font-ps-display text-lg font-bold text-white mt-0.5">
              {label} · {visible.length} capítulos
            </div>
          </motion.div>
        </div>
      </div>

      {/* Índice tátil opcional (desativado quando controlado por GooeyNav externo) */}
      {showPills && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {visible.map((item) => {
            const on = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setOpen(true);
                  onSelect(item);
                }}
                className="h-10 px-4 rounded-full text-xs font-extrabold border transition-all cursor-pointer active:scale-[0.97]"
                style={
                  isLight
                    ? {
                        backgroundColor: on ? color : "#FFFDF9",
                        borderColor: on ? color : "rgba(11,26,51,0.12)",
                        color: on ? "#FFFDF9" : "#0B1A33",
                        boxShadow: on ? "0 10px 22px -12px rgba(11,26,51,0.45)" : "0 6px 14px -10px rgba(11,26,51,0.15)"
                      }
                    : {
                        backgroundColor: on ? color : "rgba(255,255,255,0.06)",
                        borderColor: on ? color : "rgba(255,255,255,0.14)",
                        color: on ? "#05070B" : "#FFFFFF"
                      }
                }
              >
                {item.title}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
