import React, { useState } from "react";
import type { HouseV2 } from "../data/housesV2";

export interface ExpandingCityOption {
  tier: string;
  city: string;
  country?: string;
  desc?: string;
  score: number;
  photoUrl?: string;
}

interface SolarExpandingDestinationsProps {
  house: HouseV2;
  eyebrow: string;
  title: string;
  subtitle: string;
  cityOptions: ExpandingCityOption[];
  selectedCityIdx: number;
  heroPhotoUrl: string;
  activeLabel: string;
  selectLabel: string;
  onSelectCity: (idx: number) => void;
}

export const SolarExpandingDestinations: React.FC<SolarExpandingDestinationsProps> = ({
  house,
  eyebrow,
  title,
  subtitle,
  cityOptions,
  selectedCityIdx,
  heroPhotoUrl,
  activeLabel,
  selectLabel,
  onSelectCity
}) => {
  const safeSelected = Math.min(Math.max(0, selectedCityIdx), Math.max(0, cityOptions.length - 1));
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const expandedIdx = hoveredIdx !== null ? hoveredIdx : safeSelected;

  return (
    <div className="hidden lg:flex flex-col gap-6 w-full">
      {/* Cabeçalho editorial limpo em 2 pontas */}
      <div className="flex items-end justify-between gap-6 px-1">
        <div className="max-w-[560px]">
          <div
            className="text-[10.5px] font-extrabold uppercase tracking-[0.18em]"
            style={{ color: house.envDark }}
          >
            {eyebrow}
          </div>
          <h2
            className="v2-serif text-[34px] leading-[1.06] mt-1 text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            {title}
          </h2>
          <p className="text-[14.5px] leading-[1.55] text-[#243A59] mt-2">
            {subtitle}
          </p>
        </div>

        {/* Pílulas rápidas sincronizadas com o Expanding Grid */}
        <div className="flex items-center justify-end gap-1.5 flex-wrap max-w-[460px]">
          {cityOptions.map((opt, idx) => {
            const isSelected = idx === safeSelected;
            return (
              <button
                key={`exp-pill-${opt.city}-${idx}`}
                type="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelectCity(idx)}
                className="px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-all cursor-pointer active:scale-[0.97]"
                style={{
                  backgroundColor: isSelected ? house.env : "rgba(255,253,249,0.86)",
                  color: isSelected ? "#FFFDF9" : "#0B1A33",
                  border: isSelected ? `1px solid ${house.env}` : "1px solid rgba(11,26,51,0.12)"
                }}
              >
                {opt.city} · {opt.score}%
              </button>
            );
          })}
        </div>
      </div>

      {/* EXPANDING GRID PANORÂMICO (DESKTOP 60FPS) */}
      <div
        className="flex w-full gap-3 h-[370px]"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {cityOptions.map((opt, idx) => {
          const isExpanded = idx === expandedIdx;
          const isSelected = idx === safeSelected;
          return (
            <button
              key={`exp-card-${opt.tier}-${opt.city}-${idx}`}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              onBlur={() => setHoveredIdx(null)}
              onClick={() => onSelectCity(idx)}
              aria-pressed={isSelected}
              className="group relative h-full rounded-[26px] overflow-hidden text-left cursor-pointer focus:outline-none"
              style={{
                flex: isExpanded ? 3.4 : 1,
                minWidth: 0,
                border: isSelected
                  ? `2px solid ${house.env}`
                  : isExpanded
                    ? "1.5px solid rgba(255,255,255,0.82)"
                    : "1px solid rgba(255,255,255,0.45)",
                boxShadow: isExpanded
                  ? "0 28px 56px -22px rgba(6, 13, 26, 0.52)"
                  : "0 14px 28px -18px rgba(6, 13, 26, 0.28)",
                transition: "flex 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 360ms ease, border-color 260ms ease"
              }}
            >
              <img
                src={opt.photoUrl || heroPhotoUrl}
                alt={opt.city}
                draggable={false}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (img.dataset.fallbackApplied) return;
                  img.dataset.fallbackApplied = "1";
                  if (heroPhotoUrl && img.src !== heroPhotoUrl) {
                    img.src = heroPhotoUrl;
                  }
                }}
                className="absolute inset-0 w-full h-full object-cover"
                style={{
                  transform: isExpanded ? "scale(1.04)" : "scale(1.12)",
                  filter: isExpanded ? "brightness(0.96) saturate(1.06)" : "brightness(0.72) saturate(0.88)",
                  transition: "transform 680ms cubic-bezier(0.22, 1, 0.36, 1), filter 420ms ease"
                }}
              />

              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: isExpanded
                    ? "linear-gradient(180deg, rgba(6,13,26,0.12) 0%, rgba(6,13,26,0.22) 48%, rgba(6,13,26,0.9) 100%)"
                    : "linear-gradient(180deg, rgba(6,13,26,0.22) 0%, rgba(6,13,26,0.82) 100%)",
                  transition: "background 360ms ease"
                }}
              />

              {/* Conteúdo quando EXPANDIDO */}
              <div
                className="relative z-10 h-full p-5 flex flex-col justify-between"
                style={{
                  opacity: isExpanded ? 1 : 0,
                  pointerEvents: isExpanded ? "auto" : "none",
                  transition: "opacity 280ms ease"
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="px-3 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.14em] whitespace-nowrap"
                    style={{
                      backgroundColor: isSelected ? house.ticket : "rgba(255,253,249,0.22)",
                      color: isSelected ? "#0B1A33" : "#FFFDF9",
                      backdropFilter: "blur(10px)"
                    }}
                  >
                    {opt.tier}
                  </span>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-black/50 text-white backdrop-blur-md whitespace-nowrap">
                    ★ {opt.score}%
                  </span>
                </div>

                <div className="flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <div
                      className="v2-serif text-[32px] leading-[1.02] text-white truncate"
                      style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                    >
                      {opt.city}
                    </div>
                    <div className="text-[13px] text-white/85 truncate mt-1">
                      {opt.country || opt.desc}
                    </div>
                  </div>
                  <span
                    className="px-4 py-2 rounded-full text-[12px] font-extrabold shrink-0 whitespace-nowrap"
                    style={{
                      backgroundColor: isSelected ? house.ticket : "#FFFFFF",
                      color: "#0B1A33",
                      boxShadow: "0 10px 24px -10px rgba(0,0,0,0.45)"
                    }}
                  >
                    {isSelected ? activeLabel : selectLabel}
                  </span>
                </div>
              </div>

              {/* Rótulo compacto quando RECOLHIDO */}
              <div
                aria-hidden={isExpanded}
                className="absolute inset-0 z-10 p-3.5 flex flex-col items-center justify-between"
                style={{
                  opacity: isExpanded ? 0 : 1,
                  pointerEvents: "none",
                  transition: "opacity 220ms ease"
                }}
              >
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/50 text-white backdrop-blur-sm">
                  {opt.score}%
                </span>
                <div className="w-full text-center">
                  <div
                    className="v2-serif text-[16px] leading-tight text-white truncate"
                    style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                  >
                    {opt.city}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SolarExpandingDestinations;
