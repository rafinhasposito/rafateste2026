import React, { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Calendar,
  Crown,
  DollarSign,
  Heart,
  Leaf,
  Sparkles,
  Users
} from "lucide-react";
import { FOCUS_AREA_METADATA } from "@/lib/consultationUnlocks";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { AFFINITY_MATRIX_V2, getHouseV2 } from "../data/housesV2";
import SolarArcDial from "../components/SolarArcDial";
import SolarPrism3D from "../components/SolarPrism3D";
import SolarPortals3D from "../components/SolarPortals3D";
import "../v2.css";

interface FocusItem {
  id: string;
  label: string;
  short: string;
  score: number;
  headline: string;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  isTop: boolean;
}

const ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  dinheiro: DollarSign,
  trabalho: Briefcase,
  identidade: Crown,
  rotina: Calendar,
  networking: Users,
  amor: Heart,
  espiritual: Sparkles,
  saude: Leaf
};

const SHORT_NAMES: Record<string, string> = {
  networking: "Networking",
  trabalho: "Carreira",
  dinheiro: "Dinheiro",
  amor: "Amor",
  identidade: "Identidade",
  espiritual: "Propósito",
  rotina: "Rotina",
  saude: "Saúde"
};

const EQ_CODES: Record<string, string> = {
  networking: "NET",
  trabalho: "CARR",
  dinheiro: "DIN",
  amor: "AMOR",
  identidade: "ID",
  espiritual: "PROP",
  rotina: "ROT",
  saude: "SAÚD"
};

const CONSTELLATION_POS: Array<{ x: number; y: number }> = [
  { x: 50, y: 20 }, // #1 estrela polar no topo centro
  { x: 22, y: 36 },
  { x: 78, y: 35 },
  { x: 35, y: 56 },
  { x: 67, y: 57 },
  { x: 18, y: 74 },
  { x: 51, y: 79 },
  { x: 83, y: 75 }
];

const CONSTELLATION_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [0, 4],
  [1, 3], [2, 4], [3, 4],
  [1, 5], [3, 6], [4, 6], [4, 7], [5, 6], [6, 7]
];

const BUBBLE_POS: Array<{ x: number; y: number }> = [
  { x: 50, y: 42 }, // #1 destaque central
  { x: 21, y: 24 },
  { x: 79, y: 24 },
  { x: 18, y: 56 },
  { x: 82, y: 56 },
  { x: 32, y: 79 },
  { x: 68, y: 79 },
  { x: 50, y: 12 }
];

export default function FocusLabV2() {
  const [houseId, setHouseId] = useState<number>(11);
  const [activeOption, setActiveOption] = useState<number>(6);
  const house = useMemo(() => getHouseV2(houseId), [houseId]);
  const city = houseId === 11 ? "Londres" : houseId === 2 ? "Tóquio" : "Roma";

  const items: FocusItem[] = useMemo(() => {
    const scoreMap = AFFINITY_MATRIX_V2[houseId] || AFFINITY_MATRIX_V2[11];
    const focusMap = (FOCUS_MATRIX as Record<number, Record<string, any>>)[houseId] || {};
    const list = FOCUS_AREA_METADATA.map((meta) => {
      const entry = focusMap[meta.id];
      const score = entry?.match ?? scoreMap[meta.id] ?? 74;
      const headline = interpolateCityCopy(entry?.headline || "", city);
      return {
        id: meta.id,
        label: meta.label,
        short: SHORT_NAMES[meta.id] || meta.label.split(" ")[0],
        score,
        headline,
        Icon: ICONS[meta.id] || Sparkles,
        isTop: false
      };
    }).sort((a, b) => b.score - a.score);
    if (list[0]) list[0].isTop = true;
    return list;
  }, [houseId, city]);

  const [selectedId, setSelectedId] = useState<string>("networking");

  // Sempre ajusta para o melhor foco ao trocar de casa
  const switchHouse = (id: number) => {
    setHouseId(id);
    const scoreMap = AFFINITY_MATRIX_V2[id] || AFFINITY_MATRIX_V2[11];
    const focusMap = (FOCUS_MATRIX as Record<number, Record<string, any>>)[id] || {};
    const top = [...FOCUS_AREA_METADATA].sort(
      (a, b) => (focusMap[b.id]?.match ?? scoreMap[b.id] ?? 0) - (focusMap[a.id]?.match ?? scoreMap[a.id] ?? 0)
    )[0];
    if (top) setSelectedId(top.id);
  };

  const selectedIndex = Math.max(0, items.findIndex((it) => it.id === selectedId));
  const active = items[selectedIndex] || items[0];

  // Suporte a deslizar o dedo nas barras do Equalizador (Opção 5)
  const eqRef = useRef<HTMLDivElement>(null);
  const handleEqPointer = (clientX: number) => {
    const el = eqRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (clientX - rect.left) / rect.width));
    const idx = Math.floor(ratio * items.length);
    if (items[idx] && items[idx].id !== selectedId) {
      setSelectedId(items[idx].id);
    }
  };

  // Suporte a swipe horizontal no Dial em Arco (Opção 2)
  const dialTouchX = useRef<number | null>(null);

  const OPTIONS = [
    { id: 6, tag: "06", name: "Prisma 3D", title: "Anel / Prisma Solar 3D (WebGL)", desc: "Objeto metálico 3D real com aros dourados e 8 faces gravadas — gire com o polegar e sinta a inércia." },
    { id: 7, tag: "07", name: "Portais 3D", title: "Portais 3D em Coverflow", desc: "Deslize pelos 8 portais em perspectiva 3D — cada foco já traz a % gigante e a prévia real em Londres." },
    { id: 2, tag: "02", name: "Dial Arco", title: "Dial em Arco (Apple Fluid)", desc: "Deslize 1:1 no cronômetro curvo ou toque nos nós — cada foco encaixa com inércia." },
    { id: 1, tag: "01", name: "Bússola", title: "Bússola Solar Orbital 360°", desc: "Todos os 8 focos orbitando o sol. Toque em qualquer ponto — o ponteiro gira em física de mola." },
    { id: 3, tag: "03", name: "Estrelas", title: "Constelação Viva", desc: "Cada foco é uma estrela cujo brilho e tamanho refletem a % real na Casa. Toque para acender a rota." },
    { id: 4, tag: "04", name: "Bolhas", title: "Orbes Gravitacionais", desc: "Bolhas de cristal proporcionais à sintonia — toque em qualquer orbe para trazê-lo ao foco." },
    { id: 5, tag: "05", name: "Frequência", title: "Sintonizador de Frequência", desc: "Arraste o polegar pelas 8 colunas como um equalizador para sintonizar o foco do seu ano." }
  ];

  const currentOpt = OPTIONS.find((o) => o.id === activeOption) || OPTIONS[0];

  return (
    <div
      className="v2-root min-h-screen overflow-x-hidden transition-colors duration-700"
      style={{
        background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg2} 100%)`,
        color: "#0B1A33"
      }}
    >
      {/* Container Mobile-First 430px */}
      <div className="max-w-[430px] mx-auto min-h-screen flex flex-col px-5 pt-4 pb-12">
        {/* Topo compacto */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <Link
            to={`/previa-resultado/${houseId}`}
            className="h-9 px-3.5 rounded-full bg-white/80 backdrop-blur-md border border-[#0B1A33]/10 text-[12px] font-bold text-[#0B1A33] inline-flex items-center gap-1.5 no-underline"
          >
            ← Prévia
          </Link>

          <span
            className="text-[11px] font-extrabold uppercase tracking-[0.16em]"
            style={{ color: house.envDark }}
          >
            Lab · 8 Focos
          </span>

          <div className="flex items-center gap-1 bg-white/65 p-1 rounded-full border border-white/70">
            {[
              { id: 11, label: "C11" },
              { id: 2, label: "C02" },
              { id: 10, label: "C10" }
            ].map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => switchHouse(h.id)}
                className="px-2.5 py-1 rounded-full text-[10px] font-extrabold cursor-pointer transition-all"
                style={{
                  backgroundColor: houseId === h.id ? house.env : "transparent",
                  color: houseId === h.id ? "#FFFDF9" : house.envDark
                }}
              >
                {h.label}
              </button>
            ))}
          </div>
        </div>

        {/* Seletor das 5 Opções (1 toque troca a experiência inteira!) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 no-scrollbar">
          {OPTIONS.map((opt) => {
            const on = activeOption === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setActiveOption(opt.id)}
                className="shrink-0 h-9 px-3.5 rounded-full text-[11.5px] font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1.5"
                style={{
                  backgroundColor: on ? "#0B1A33" : "rgba(255,255,255,0.68)",
                  color: on ? "#FFFDF9" : "#0B1A33",
                  border: on ? "1px solid transparent" : "1px solid rgba(255,255,255,0.85)"
                }}
              >
                <span style={{ color: on ? house.ticket : house.env }}>{opt.tag}</span>
                <span>{opt.name}</span>
              </button>
            );
          })}
        </div>

        {/* Título da Opção Ativa */}
        <div className="text-center mb-2">
          <div
            className="text-[10px] font-extrabold uppercase tracking-[0.2em] mb-1"
            style={{ color: house.env }}
          >
            ✦ Opção {currentOpt.tag} de 07 · Casa {house.code} ({city})
          </div>
          <h1
            className="v2-serif text-[26px] leading-[1.08] tracking-[-0.02em] mb-1"
            style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
          >
            {currentOpt.title}
          </h1>
          <p className="text-[12.5px] leading-[1.45] max-w-[330px] mx-auto" style={{ color: `${house.envDark}CC` }}>
            {currentOpt.desc}
          </p>
        </div>

        {/* =================================================================
            PALCO INTERATIVO DA OPÇÃO SELECIONADA (ZERO CAIXINHAS!)
            ================================================================= */}
        <div className="relative w-full my-3 flex items-center justify-center min-h-[340px]">
          <AnimatePresence mode="wait">
            {/* ===========================================================
                OPÇÃO 1 · BÚSSOLA SOLAR ORBITAL 360°
                =========================================================== */}
            {activeOption === 1 && (
              <motion.div
                key="opt-1"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.35 }}
                className="relative w-[332px] h-[332px] flex items-center justify-center select-none"
              >
                {/* Anéis orbitais SVG + Ponteiro luminoso giratório */}
                <svg viewBox="0 0 332 332" className="absolute inset-0 w-full h-full pointer-events-none">
                  {/* Órbita externa tracejada */}
                  <circle
                    cx="166"
                    cy="166"
                    r="128"
                    fill="none"
                    stroke="rgba(255,255,255,0.68)"
                    strokeWidth="1.5"
                    strokeDasharray="5 5"
                  />
                  {/* Órbita média */}
                  <circle
                    cx="166"
                    cy="166"
                    r="86"
                    fill="rgba(255,255,255,0.22)"
                    stroke="rgba(255,255,255,0.55)"
                    strokeWidth="1"
                  />
                  {/* Arco de progresso da % real */}
                  <motion.circle
                    cx="166"
                    cy="166"
                    r="72"
                    fill="none"
                    stroke={house.env}
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 72}
                    animate={{
                      strokeDashoffset: 2 * Math.PI * 72 * (1 - active.score / 100)
                    }}
                    transition={{ type: "spring", stiffness: 180, damping: 24 }}
                    transform="rotate(-90 166 166)"
                  />
                  {/* Raio-ponteiro girando até o foco ativo */}
                  <motion.g
                    style={{ originX: "166px", originY: "166px" }}
                    animate={{ rotate: selectedIndex * 45 }}
                    transition={{ type: "spring", stiffness: 220, damping: 24 }}
                  >
                    <line
                      x1="166"
                      y1="94"
                      x2="166"
                      y2="52"
                      stroke={house.env}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="166" cy="94" r="4" fill={house.env} />
                  </motion.g>
                </svg>

                {/* Miolo central: % gigante + nome do foco */}
                <div className="relative z-10 w-[134px] h-[134px] rounded-full bg-white/88 backdrop-blur-md flex flex-col items-center justify-center text-center px-2 shadow-sm">
                  {active.isTop && (
                    <span
                      className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] mb-0.5"
                      style={{ color: house.env }}
                    >
                      ★ Mais Forte
                    </span>
                  )}
                  <motion.div
                    key={`pct1-${active.id}`}
                    initial={{ scale: 0.82, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    className="text-[36px] font-black leading-none tracking-[-0.04em] tabular-nums"
                    style={{ color: house.envDark }}
                  >
                    {active.score}%
                  </motion.div>
                  <div className="text-[11px] font-bold leading-tight mt-1 text-[#0B1A33]">
                    {active.short}
                  </div>
                </div>

                {/* Os 8 Orbes Orbitando a 360° */}
                {items.map((item, idx) => {
                  const angleDeg = idx * 45 - 90;
                  const rad = (angleDeg * Math.PI) / 180;
                  const radius = 128;
                  const cx = 166 + radius * Math.cos(rad);
                  const cy = 166 + radius * Math.sin(rad);
                  const isOn = item.id === active.id;
                  const Icon = item.Icon;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      whileTap={{ scale: 0.9 }}
                      animate={{ scale: isOn ? 1.16 : 1 }}
                      transition={{ type: "spring", stiffness: 360, damping: 24 }}
                      style={{
                        position: "absolute",
                        left: cx - 28,
                        top: cy - 28,
                        width: 56,
                        height: 56,
                        background: isOn
                          ? `linear-gradient(145deg, ${house.env} 0%, ${house.envDark} 100%)`
                          : "rgba(255,253,249,0.94)",
                        border: item.isTop
                          ? `2px solid ${isOn ? "#F5D993" : house.env}`
                          : "1.5px solid rgba(255,255,255,0.92)",
                        boxShadow: isOn
                          ? `0 12px 24px -8px ${house.envDark}AA`
                          : "0 8px 18px -12px rgba(11,26,51,0.28)"
                      }}
                      className="rounded-full flex flex-col items-center justify-center cursor-pointer z-20"
                    >
                      <Icon
                        className="w-4 h-4"
                        style={{ color: isOn ? "#FFF4D1" : house.envDark }}
                      />
                      <span
                        className="text-[9px] font-extrabold tabular-nums mt-0.5 leading-none"
                        style={{ color: isOn ? house.ticket : house.env }}
                      >
                        {item.score}%
                      </span>
                      {item.isTop && (
                        <span
                          className="absolute -top-2 -right-1 w-4 h-4 rounded-full text-[9px] flex items-center justify-center shadow"
                          style={{ backgroundColor: "#F5D993", color: "#0B1A33" }}
                        >
                          ★
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 6 · ANEL / PRISMA SOLAR 3D REAL EM WEBGL (THREE.JS PBR!)
                =========================================================== */}
            {activeOption === 6 && (
              <motion.div
                key="opt-6"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="w-full"
              >
                <SolarPrism3D
                  items={items}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  accent={house.env}
                  accentDark={house.envDark}
                  ticket={house.ticket}
                  houseCode={house.code}
                  city={city}
                />
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 7 · PORTAIS 3D EM COVERFLOW (APPLE VISIONOS / WALLET!)
                =========================================================== */}
            {activeOption === 7 && (
              <motion.div
                key="opt-7"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="w-full"
              >
                <SolarPortals3D
                  items={items}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  accent={house.env}
                  accentDark={house.envDark}
                  ticket={house.ticket}
                  houseCode={house.code}
                  city={city}
                />
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 2 · DIAL EM ARCO APPLE FLUID (1:1 DRAG + INÉRCIA + CRONÔMETRO!)
                =========================================================== */}
            {activeOption === 2 && (
              <motion.div
                key="opt-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                className="w-full"
              >
                <SolarArcDial
                  items={items}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  accent={house.env}
                  accentDark={house.envDark}
                  ticket={house.ticket}
                  houseCode={house.code}
                />
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 3 · CONSTELAÇÃO VIVA (ESTRELAS PROPORCIONAIS À %)
                =========================================================== */}
            {activeOption === 3 && (
              <motion.div
                key="opt-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="relative w-full h-[330px] rounded-[30px] overflow-hidden select-none"
                style={{
                  background: `radial-gradient(circle at 50% 28%, ${house.env} 0%, ${house.envDark} 74%, #050C1B 100%)`,
                  boxShadow: `0 26px 56px -22px ${house.envDark}BB`
                }}
              >
                {/* Linhas estelares SVG */}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                  {CONSTELLATION_EDGES.map(([a, b], i) => {
                    const p1 = CONSTELLATION_POS[a];
                    const p2 = CONSTELLATION_POS[b];
                    const lit = a === selectedIndex || b === selectedIndex;
                    return (
                      <line
                        key={i}
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={lit ? house.ticket : "rgba(255,244,209,0.22)"}
                        strokeWidth={lit ? "0.65" : "0.3"}
                        strokeDasharray={lit ? undefined : "1.5 1.5"}
                      />
                    );
                  })}
                </svg>

                {/* As 8 Estrelas Interativas (centralizadas no vértice exato da constelação!) */}
                {items.map((item, idx) => {
                  const pos = CONSTELLATION_POS[idx];
                  const isOn = item.id === active.id;
                  const orbSize = Math.round(30 + ((item.score - 55) / 45) * 24);
                  return (
                    <div
                      key={item.id}
                      style={{
                        position: "absolute",
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        transform: "translate(-50%, -50%)",
                        zIndex: isOn ? 30 : 20
                      }}
                    >
                      <motion.button
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        whileTap={{ scale: 0.88 }}
                        animate={{ scale: isOn ? 1.18 : 1 }}
                        transition={{ type: "spring", stiffness: 320, damping: 22 }}
                        className="flex flex-col items-center cursor-pointer"
                      >
                        <span
                          className="relative rounded-full flex items-center justify-center font-black tabular-nums transition-all"
                          style={{
                            width: orbSize,
                            height: orbSize,
                            fontSize: orbSize > 44 ? 12 : 10,
                            backgroundColor: isOn ? "#FFF4D1" : item.isTop ? house.ticket : "rgba(255,255,255,0.22)",
                            color: isOn || item.isTop ? "#061529" : "#FFFFFF",
                            border: isOn ? `2px solid ${house.ticket}` : "1px solid rgba(255,255,255,0.45)",
                            boxShadow: isOn
                              ? `0 0 28px ${house.ticket}, 0 0 10px #FFF4D1`
                              : item.isTop
                                ? `0 0 18px ${house.ticket}AA`
                                : "none"
                          }}
                        >
                          {item.score}%
                        </span>
                        <span
                          className="mt-1 text-[10px] font-bold tracking-wide whitespace-nowrap px-1.5 py-0.5 rounded-full"
                          style={{
                            color: isOn ? "#FFF4D1" : "rgba(255,255,255,0.85)",
                            backgroundColor: isOn ? "rgba(0,0,0,0.45)" : "transparent"
                          }}
                        >
                          {item.isTop ? `★ ${item.short}` : item.short}
                        </span>
                      </motion.button>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 4 · ORBES GRAVITACIONAIS (APPLE MUSIC BUBBLE CLOUD)
                =========================================================== */}
            {activeOption === 4 && (
              <motion.div
                key="opt-4"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="relative w-full h-[340px] select-none"
              >
                {items.map((item, idx) => {
                  const pos = BUBBLE_POS[idx];
                  const isOn = item.id === active.id;
                  const baseSize = item.isTop ? 104 : Math.round(62 + ((item.score - 55) / 45) * 26);
                  const Icon = item.Icon;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      whileTap={{ scale: 0.9 }}
                      animate={{
                        scale: isOn ? 1.14 : 0.96,
                        y: isOn ? -4 : [0, idx % 2 === 0 ? -4 : 4, 0]
                      }}
                      transition={{
                        scale: { type: "spring", stiffness: 320, damping: 22 },
                        y: isOn
                          ? { type: "spring", stiffness: 300, damping: 22 }
                          : { duration: 3.4 + idx * 0.35, repeat: Infinity, ease: "easeInOut" }
                      }}
                      style={{
                        position: "absolute",
                        left: `${pos.x}%`,
                        top: `${pos.y}%`,
                        width: baseSize,
                        height: baseSize,
                        marginLeft: -baseSize / 2,
                        marginTop: -baseSize / 2,
                        zIndex: isOn ? 30 : item.isTop ? 20 : 10,
                        background: isOn
                          ? `linear-gradient(145deg, ${house.env} 0%, ${house.envDark} 100%)`
                          : "rgba(255, 253, 249, 0.86)",
                        backdropFilter: "blur(14px)",
                        border: isOn
                          ? `2px solid ${house.ticket}`
                          : item.isTop
                            ? `2px solid ${house.env}`
                            : "1.5px solid rgba(255,255,255,0.92)",
                        boxShadow: isOn
                          ? `0 20px 36px -12px ${house.envDark}AA`
                          : "0 12px 24px -14px rgba(11,26,51,0.22)"
                      }}
                      className="rounded-full flex flex-col items-center justify-center text-center px-1 cursor-pointer"
                    >
                      <Icon className="w-4 h-4 mb-0.5" style={{ color: isOn ? "#FFF4D1" : house.env }} />
                      <span
                        className="font-bold leading-none"
                        style={{ fontSize: baseSize > 90 ? 12 : 10, color: isOn ? "#FFFFFF" : "#0B1A33" }}
                      >
                        {item.short}
                      </span>
                      <span
                        className="font-black tabular-nums mt-0.5 leading-none"
                        style={{ fontSize: baseSize > 90 ? 15 : 11, color: isOn ? house.ticket : house.env }}
                      >
                        {item.score}%
                      </span>
                      {item.isTop && (
                        <span
                          className="absolute -top-1.5 px-2 py-0.5 rounded-full text-[8px] font-extrabold uppercase tracking-wider shadow"
                          style={{ backgroundColor: "#F5D993", color: "#0B1A33" }}
                        >
                          ★ Top
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </motion.div>
            )}

            {/* ===========================================================
                OPÇÃO 5 · SINTONIZADOR DE FREQUÊNCIA (8 BARRAS DESLIZÁVEIS!)
                =========================================================== */}
            {activeOption === 5 && (
              <motion.div
                key="opt-5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full flex flex-col items-center select-none"
              >
                {/* Display de Sintonia Ativa */}
                <div className="flex items-end justify-between w-full px-1 mb-5">
                  <div>
                    <div
                      className="text-[10px] font-extrabold uppercase tracking-[0.16em]"
                      style={{ color: house.env }}
                    >
                      {active.isTop ? `★ Frequência Máxima · Casa ${house.code}` : "Frequência Sintonizada"}
                    </div>
                    <div
                      className="v2-serif text-[28px] leading-tight"
                      style={{ fontFamily: "'Marcellus', Georgia, serif", color: "#0B1A33" }}
                    >
                      {active.label}
                    </div>
                  </div>
                  <motion.div
                    key={`pct5-${active.id}`}
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-[38px] font-black leading-none tabular-nums"
                    style={{ color: house.envDark }}
                  >
                    {active.score}%
                  </motion.div>
                </div>

                {/* As 8 Colunas de Frequência — arraste o dedo por cima ou toque! */}
                <div
                  ref={eqRef}
                  onPointerDown={(e) => handleEqPointer(e.clientX)}
                  onPointerMove={(e) => {
                    if (e.buttons === 1) handleEqPointer(e.clientX);
                  }}
                  onTouchMove={(e) => {
                    if (e.touches[0]) handleEqPointer(e.touches[0].clientX);
                  }}
                  style={{ touchAction: "pan-y" }}
                  className="w-full h-[210px] grid grid-cols-8 gap-2 items-end px-1"
                >
                  {items.map((item) => {
                    const isOn = item.id === active.id;
                    const Icon = item.Icon;
                    const hPct = Math.max(36, item.score);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedId(item.id)}
                        className="h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                      >
                        <span
                          className="text-[10px] font-black tabular-nums transition-opacity"
                          style={{
                            color: isOn ? house.envDark : `${house.envDark}88`,
                            opacity: isOn || item.isTop ? 1 : 0.72
                          }}
                        >
                          {item.score}
                        </span>
                        <motion.div
                          animate={{
                            height: `${hPct}%`,
                            scaleX: isOn ? 1.08 : 1
                          }}
                          transition={{ type: "spring", stiffness: 280, damping: 24 }}
                          className="w-full rounded-full flex flex-col items-center justify-between py-2.5 transition-colors"
                          style={{
                            background: isOn
                              ? `linear-gradient(180deg, ${house.ticket} 0%, ${house.env} 42%, ${house.envDark} 100%)`
                              : "rgba(255, 253, 249, 0.76)",
                            border: isOn
                              ? "1.5px solid rgba(255,255,255,0.65)"
                              : item.isTop
                                ? `1.5px solid ${house.env}88`
                                : "1px solid rgba(255,255,255,0.85)",
                            boxShadow: isOn ? `0 14px 28px -10px ${house.envDark}AA` : "none"
                          }}
                        >
                          <span className="text-[9px]" style={{ color: isOn ? "#061529" : house.env }}>
                            {item.isTop ? "★" : "•"}
                          </span>
                          <Icon className="w-3.5 h-3.5" style={{ color: isOn ? "#FFF4D1" : house.envDark }} />
                        </motion.div>
                      </button>
                    );
                  })}
                </div>

                {/* Legenda limpa da barra ativa */}
                <div className="w-full grid grid-cols-8 gap-2 px-1 mt-2 text-center">
                  {items.map((item) => {
                    const isOn = item.id === active.id;
                    return (
                      <span
                        key={item.id}
                        className="text-[9px] font-extrabold tracking-[0.04em]"
                        style={{ color: isOn ? "#0B1A33" : `${house.envDark}88` }}
                      >
                        {EQ_CODES[item.id] || item.short.slice(0, 4).toUpperCase()}
                      </span>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* =================================================================
            LEITURA REAL RECALIBRADA AO VIVO (CONECTADA À FOCUS_MATRIX!)
            ================================================================= */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${houseId}-${active.id}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28 }}
            className="mt-2 pt-4 border-t border-dashed border-[#0B1A33]/18 text-center"
          >
            <div
              className="text-[10px] font-extrabold uppercase tracking-[0.18em] mb-1.5"
              style={{ color: house.env }}
            >
              ✦ Resultado calibrado · {active.label} ({active.score}%)
            </div>
            <p className="text-[14.5px] leading-[1.52] mb-4" style={{ color: "#15253E" }}>
              {active.headline}
            </p>
            <button
              type="button"
              className="v2-specular-btn w-full justify-center"
              style={{ height: 48, fontSize: 13.5 }}
            >
              Abrir Dossiê em {active.short} ↓
            </button>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
