import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Globe2, MapPin, Radio, Sparkles } from "lucide-react";
import { useI18n, type SupportedLocale } from "@/lib/i18n";
import GooeyNav from "./reactbits/GooeyNav";

const SIGNAL_MAP_LABELS: Record<
  SupportedLocale,
  { aria: string; origin: string; radiusWord: string; activeSignal: string; mapTitle: string }
> = {
  pt: { aria: "Mapa de sinais em 3 raios de distância", origin: "SUA ORIGEM", radiusWord: "RAIO", activeSignal: "Sinal Ativo ✦", mapTitle: "MAPA DE RAIOS" },
  es: { aria: "Mapa de señales en 3 radios de distancia", origin: "TU ORIGEN", radiusWord: "RADIO", activeSignal: "Señal Activa ✦", mapTitle: "MAPA DE RADIOS" },
  en: { aria: "Signal map across 3 distance rings", origin: "YOUR ORIGIN", radiusWord: "RING", activeSignal: "Active Signal ✦", mapTitle: "DISTANCE MAP" },
  fr: { aria: "Carte des signaux en 3 rayons de distance", origin: "VOTRE ORIGINE", radiusWord: "RAYON", activeSignal: "Signal Actif ✦", mapTitle: "CARTE DES RAYONS" },
  it: { aria: "Mappa dei segnali in 3 raggi di distanza", origin: "TUA ORIGINE", radiusWord: "RAGGIO", activeSignal: "Segnale Attivo ✦", mapTitle: "MAPPA DEI RAGGI" },
};

export interface SignalRingNode {
  id: string;
  shortLabel: string;
  ring: string;
  tag: string;
  exampleCity: string;
  exampleRegion: string;
  desc: string;
  icon: "pin" | "sparkles" | "globe";
  /** Coordinates in the 360x220 SVG radar canvas */
  cx: number;
  cy: number;
  radiusR: number;
  accent: string;
}

const DEFAULT_RING_POSITIONS: Array<{ cx: number; cy: number; radiusR: number; accent: string }> = [
  { cx: 144, cy: 118, radiusR: 50, accent: "#5EEAD4" },
  { cx: 204, cy: 84, radiusR: 102, accent: "#F5D993" },
  { cx: 282, cy: 48, radiusR: 162, accent: "#93C5FD" }
];

const ORIGIN = { cx: 88, cy: 138 };

interface SolarSignalMapProps {
  rings: Array<{
    id: string;
    shortLabel: string;
    ring: string;
    tag: string;
    exampleCity: string;
    exampleRegion: string;
    desc: string;
    icon: "pin" | "sparkles" | "globe";
  }>;
  activeIndex: number;
  onChange: (idx: number) => void;
}

export default function SolarSignalMap({ rings, activeIndex, onChange }: SolarSignalMapProps) {
  const { locale } = useI18n();
  const labels = SIGNAL_MAP_LABELS[locale] || SIGNAL_MAP_LABELS.pt;
  const nodes: SignalRingNode[] = rings.map((r, i) => ({
    ...r,
    ...(DEFAULT_RING_POSITIONS[i] || DEFAULT_RING_POSITIONS[0])
  }));
  const activeNode = nodes[activeIndex] || nodes[0];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {/* INTERACTIVE SIGNAL MAP CANVAS (Radar Meridian Map in Obsidian Solar) */}
      <div
        style={{
          position: "relative",
          borderRadius: 22,
          overflow: "hidden",
          background: "radial-gradient(circle at 26% 74%, #152544 0%, #0A101E 62%, #060912 100%)",
          border: "1px solid rgba(245, 217, 147, 0.24)",
          boxShadow: "0 22px 48px -22px rgba(6, 13, 26, 0.56)",
          padding: "14px 14px 12px",
          color: "#FFFDF9"
        }}
      >
        {/* Header overlay bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 8,
            marginBottom: 4,
            position: "relative",
            zIndex: 2
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "4px 10px",
              borderRadius: 999,
              background: "rgba(245, 217, 147, 0.14)",
              border: "1px solid rgba(245, 217, 147, 0.34)",
              color: "#F5D993",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: "0.12em",
              textTransform: "uppercase"
            }}
          >
            <Radio size={12} />
            {labels.mapTitle} · {activeNode.ring}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: "rgba(255, 248, 230, 0.72)",
              fontVariantNumeric: "tabular-nums"
            }}
          >
            {activeNode.exampleCity}
          </span>
        </div>

        {/* SVG Signal Map clipped cleanly inside its own radar viewport */}
        <div
          style={{
            borderRadius: 14,
            overflow: "hidden",
            marginTop: 6,
            background: "rgba(6, 10, 18, 0.36)",
            border: "1px solid rgba(255, 255, 255, 0.06)"
          }}
        >
        <svg
          viewBox="0 0 360 184"
          style={{ width: "100%", height: "auto", display: "block" }}
          role="img"
          aria-label={labels.aria}
        >
          <defs>
            <pattern id="smDots" x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1" fill="rgba(255,255,255,0.09)" />
            </pattern>
            <linearGradient id="smBeam" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#F5D993" stopOpacity="0.35" />
              <stop offset="100%" stopColor={activeNode.accent} stopOpacity="0.98" />
            </linearGradient>
          </defs>

          {/* Subtle meridian coordinate dot grid */}
          <rect x="0" y="0" width="360" height="184" fill="url(#smDots)" />

          {/* Meridian curved lines */}
          <path d="M 10 176 Q 175 110 350 18" stroke="rgba(255,255,255,0.07)" strokeWidth="1" fill="none" />
          <path d="M 30 198 Q 200 140 354 88" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none" />

          {/* Concentric Radius Rings anchored at Origin */}
          {nodes.map((node, idx) => {
            const isSel = idx === activeIndex;
            return (
              <circle
                key={node.id}
                cx={ORIGIN.cx}
                cy={ORIGIN.cy}
                r={node.radiusR}
                fill="none"
                stroke={isSel ? node.accent : "rgba(245, 217, 147, 0.18)"}
                strokeWidth={isSel ? 1.8 : 1}
                strokeDasharray={isSel ? "none" : "4 5"}
                style={{ transition: "stroke 320ms ease, stroke-width 320ms ease" }}
              />
            );
          })}

          {/* Active animated trajectory arc from Origin -> Active Destination Node */}
          {(() => {
            const mx = (ORIGIN.cx + activeNode.cx) / 2 - 12;
            const my = Math.min(ORIGIN.cy, activeNode.cy) - 24;
            const d = `M ${ORIGIN.cx} ${ORIGIN.cy} Q ${mx} ${my} ${activeNode.cx} ${activeNode.cy}`;
            return (
              <motion.path
                key={activeNode.id}
                d={d}
                fill="none"
                stroke="url(#smBeam)"
                strokeWidth="2.4"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              />
            );
          })()}

          {/* Origin Anchor Node */}
          <g>
            <circle cx={ORIGIN.cx} cy={ORIGIN.cy} r="13" fill="rgba(245, 217, 147, 0.14)" />
            <circle cx={ORIGIN.cx} cy={ORIGIN.cy} r="5.5" fill="#F5D993" stroke="#0B101B" strokeWidth="2" />
            <text
              x={ORIGIN.cx}
              y={ORIGIN.cy + 23}
              textAnchor="middle"
              fill="rgba(255,248,230,0.78)"
              fontSize="9.5"
              fontWeight="800"
              letterSpacing="0.06em"
            >
              {labels.origin}
            </text>
          </g>

          {/* Clickable City Signal Nodes */}
          {nodes.map((node, idx) => {
            const isSel = idx === activeIndex;
            return (
              <g
                key={node.id}
                onClick={() => onChange(idx)}
                style={{ cursor: "pointer" }}
              >
                {isSel && (
                  <motion.circle
                    cx={node.cx}
                    cy={node.cy}
                    r="18"
                    fill={node.accent}
                    initial={{ opacity: 0.35, scale: 0.6 }}
                    animate={{ opacity: [0.32, 0.08, 0.32], scale: [0.85, 1.3, 0.85] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                    style={{ transformOrigin: `${node.cx}px ${node.cy}px` }}
                  />
                )}
                <circle
                  cx={node.cx}
                  cy={node.cy}
                  r={isSel ? 8.5 : 6}
                  fill={isSel ? node.accent : "#FFFDF9"}
                  stroke="#0B101B"
                  strokeWidth="2"
                />
                {/* Label chip positioned cleanly away from trajectory arc */}
                <g transform={`translate(${node.cx}, ${idx < 2 ? node.cy + 19 : node.cy - 15})`}>
                  <text
                    textAnchor="middle"
                    fill={isSel ? "#FFFFFF" : "rgba(255,248,230,0.82)"}
                    fontSize={isSel ? "11" : "9.5"}
                    fontWeight="800"
                    style={{
                      paintOrder: "stroke",
                      stroke: "#090E19",
                      strokeWidth: 4.5,
                      strokeLinejoin: "round",
                    }}
                  >
                    {node.exampleCity}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
        </div>

        {/* Bottom Live Route Bar inside Signal Map */}
        <div
          style={{
            marginTop: 6,
            padding: "9px 12px",
            borderRadius: 14,
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10
          }}
        >
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", color: activeNode.accent }}>
              {labels.radiusWord} 0{activeIndex + 1} · {activeNode.ring}
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 700, color: "#FFFFFF" }}>
              {activeNode.exampleCity} · <span style={{ color: "rgba(255,248,230,0.7)", fontWeight: 500 }}>{activeNode.exampleRegion}</span>
            </div>
          </div>
          <span
            style={{
              padding: "4px 9px",
              borderRadius: 999,
              background: "rgba(245, 217, 147, 0.16)",
              color: "#F5D993",
              fontSize: 10,
              fontWeight: 800,
              whiteSpace: "nowrap"
            }}
          >
            {labels.activeSignal}
          </span>
        </div>
      </div>

      {/* Unified GooeyNav Distance Filter */}
      <div className="flex justify-center">
        <GooeyNav
          items={nodes.map((r) => ({ label: r.shortLabel }))}
          activeIndex={activeIndex}
          onChange={onChange}
          theme="light"
          color="#101622"
          activeTextColor="#FFFDF9"
          colors={["#101622", "#E6A94C", "#8D6914"]}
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

      {/* Readout Card with blur-dissolve */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="hw-ring-row"
        >
          <div className="hw-ring-icon" aria-hidden="true">
            {activeNode.icon === "globe" ? (
              <Globe2 size={17} />
            ) : activeNode.icon === "sparkles" ? (
              <Sparkles size={17} />
            ) : (
              <MapPin size={17} />
            )}
          </div>
          <div>
            <span className="hw-ring-code">{activeNode.ring}</span>
            <h3>{activeNode.tag}</h3>
            <p>{activeNode.desc}</p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
