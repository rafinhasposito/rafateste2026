import React, { useCallback, useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export interface PortalFocusItem {
  id: string;
  label: string;
  short: string;
  score: number;
  headline: string;
  isTop: boolean;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

interface SolarPortals3DProps {
  items: PortalFocusItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
  city: string;
}

const CARD_STEP = 236; // Distância horizontal entre centros dos portais

function rubberband(overshoot: number, dim = 140, c = 0.52): number {
  const abs = Math.abs(overshoot);
  const s = overshoot < 0 ? -1 : 1;
  return s * ((abs * dim * c) / (dim + c * abs));
}

function projectPx(vPxPerSec: number, decel = 0.992): number {
  return ((vPxPerSec / 1000) * decel) / (1 - decel);
}

interface PortalCardProps {
  item: PortalFocusItem;
  index: number;
  trackX: ReturnType<typeof useMotionValue<number>>;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
  city: string;
  onTap: (index: number) => void;
}

function PortalCard({
  item,
  index,
  trackX,
  accent,
  accentDark,
  ticket,
  houseCode,
  city,
  onTap
}: PortalCardProps) {
  // Distância normalizada do centro: 0 = frente absoluta, -1 = esquerda, +1 = direita
  const offset = useTransform(trackX, (x) => (x + index * CARD_STEP) / CARD_STEP);

  const x = useTransform(offset, (o) => o * 212);
  const rotateY = useTransform(offset, [-1.5, 0, 1.5], [32, 0, -32]);
  const scale = useTransform(offset, [-1.4, 0, 1.4], [0.82, 1, 0.82]);
  const opacity = useTransform(offset, [-1.8, -1, 0, 1, 1.8], [0, 0.58, 1, 0.58, 0]);
  const zIndex = useTransform(offset, (o) => Math.round(30 - Math.abs(o) * 10));
  const y = useTransform(offset, (o) => Math.min(20, Math.abs(o) * 12));

  const Icon = item.Icon;

  return (
    <motion.div
      onClick={() => onTap(index)}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: 244,
        height: 312,
        marginLeft: -122,
        marginTop: -156,
        x,
        y,
        rotateY,
        scale,
        opacity,
        zIndex,
        transformStyle: "preserve-3d",
        willChange: "transform, opacity"
      }}
      className="cursor-pointer select-none"
    >
      <div
        className="relative w-full h-full rounded-[30px] overflow-hidden p-5 flex flex-col justify-between text-left"
        style={{
          background: `linear-gradient(155deg, ${accent} 0%, ${accentDark} 68%, #040B18 100%)`,
          border: item.isTop ? "1.5px solid #F5D993" : `1.5px solid ${ticket}55`,
          boxShadow: `0 28px 54px -20px ${accentDark}CC, inset 0 1px 0 rgba(255,255,255,0.28)`
        }}
      >
        {/* Halo de luz atmosférica interna */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full blur-3xl opacity-45"
          style={{ backgroundColor: item.isTop ? "#F5D993" : ticket }}
        />

        {/* Topo: selo + ícone */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          {item.isTop ? (
            <span
              className="px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.14em]"
              style={{ backgroundColor: "#F5D993", color: "#071326" }}
            >
              ★ Mais Forte · C{houseCode}
            </span>
          ) : (
            <span
              className="px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-[0.14em]"
              style={{ backgroundColor: "rgba(255,255,255,0.14)", color: "#FFFDF9" }}
            >
              Casa {houseCode} · {city}
            </span>
          )}

          <span
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: "rgba(255,255,255,0.14)", color: "#FFF4D1" }}
          >
            <Icon className="w-4 h-4" />
          </span>
        </div>

        {/* Centro: % gigante + Título editorial */}
        <div className="relative z-10 my-auto py-2">
          <div
            className="text-[58px] font-black leading-[0.88] tracking-[-0.045em] tabular-nums mb-2"
            style={{ color: item.isTop ? "#FFF4D1" : "#FFFFFF" }}
          >
            {item.score}
            <span className="text-[24px] align-top ml-0.5 font-extrabold" style={{ color: ticket }}>
              %
            </span>
          </div>

          <h3
            className="v2-serif text-[23px] leading-[1.08] mb-2"
            style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#FFFFFF" }}
          >
            {item.label}
          </h3>

          <p
            className="text-[12px] leading-[1.45] line-clamp-3"
            style={{ color: "rgba(255, 255, 255, 0.84)" }}
          >
            {item.headline}
          </p>
        </div>

        {/* Barra de sintonia viva na base */}
        <div className="relative z-10 pt-2 border-t border-white/15 flex items-center justify-between gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full"
              style={{
                width: `${item.score}%`,
                background: item.isTop
                  ? `linear-gradient(90deg, ${ticket}, #F5D993)`
                  : ticket
              }}
            />
          </div>
          <span
            className="text-[9.5px] font-extrabold uppercase tracking-[0.14em]"
            style={{ color: ticket }}
          >
            Sintonia
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function SolarPortals3D({
  items,
  selectedId,
  onSelect,
  accent,
  accentDark,
  ticket,
  houseCode,
  city
}: SolarPortals3DProps) {
  const selectedIndex = Math.max(0, items.findIndex((it) => it.id === selectedId));
  const minX = -(items.length - 1) * CARD_STEP;
  const maxX = 0;

  const trackX = useMotionValue(-selectedIndex * CARD_STEP);
  const animRef = useRef<ReturnType<typeof animate> | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startTrack: number;
    samples: Array<{ x: number; t: number }>;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startTrack: 0,
    samples: []
  });
  const lastLiveIdx = useRef<number>(selectedIndex);

  useEffect(() => {
    if (dragRef.current.active) return;
    lastLiveIdx.current = selectedIndex;
    animRef.current?.stop();
    animRef.current = animate(trackX, -selectedIndex * CARD_STEP, {
      type: "spring",
      bounce: 0,
      duration: 0.4
    });
  }, [selectedIndex, trackX]);

  const snapTo = useCallback(
    (idx: number, velocityPx = 0, withBounce = false) => {
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      lastLiveIdx.current = clamped;
      if (items[clamped] && items[clamped].id !== selectedId) {
        onSelect(items[clamped].id);
      }
      animRef.current?.stop();
      animRef.current = animate(trackX, -clamped * CARD_STEP, {
        type: "spring",
        bounce: withBounce ? 0.14 : 0,
        duration: withBounce ? 0.48 : 0.38,
        velocity: velocityPx
      });
    },
    [items, onSelect, selectedId, trackX]
  );

  const emitNearest = useCallback(
    (xVal: number) => {
      const nearest = Math.max(0, Math.min(items.length - 1, Math.round(-xVal / CARD_STEP)));
      if (nearest !== lastLiveIdx.current) {
        lastLiveIdx.current = nearest;
        onSelect(items[nearest].id);
      }
    },
    [items, onSelect]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    animRef.current?.stop();
    const cur = trackX.get();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startTrack: cur,
      samples: [{ x: cur, t: performance.now() }]
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const dx = e.clientX - d.startX;
    let next = d.startTrack + dx * 1.15;
    if (next > maxX) next = maxX + rubberband(next - maxX);
    else if (next < minX) next = minX + rubberband(next - minX);
    trackX.set(next);
    const now = performance.now();
    d.samples.push({ x: next, t: now });
    if (d.samples.length > 6) d.samples.shift();
    emitNearest(next);
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    d.active = false;
    try {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    } catch {
      // noop
    }
    const now = performance.now();
    const recent = d.samples.filter((s) => now - s.t < 110);
    let vel = 0;
    if (recent.length >= 2) {
      const dt = (recent[recent.length - 1].t - recent[0].t) / 1000;
      if (dt > 0.005) vel = (recent[recent.length - 1].x - recent[0].x) / dt;
    }
    const cur = trackX.get();
    const projected = cur + projectPx(vel, 0.99);
    const target = Math.max(0, Math.min(items.length - 1, Math.round(-projected / CARD_STEP)));
    snapTo(target, vel, Math.abs(vel) > 120);
  };

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* Palco 3D Perspective Coverflow */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{
          perspective: "1100px",
          touchAction: "pan-y",
          cursor: "grab"
        }}
        className="relative w-full h-[338px] overflow-hidden -mx-5"
      >
        {items.map((item, idx) => (
          <PortalCard
            key={item.id}
            item={item}
            index={idx}
            trackX={trackX}
            accent={accent}
            accentDark={accentDark}
            ticket={ticket}
            houseCode={houseCode}
            city={city}
            onTap={(i) => snapTo(i, 0, false)}
          />
        ))}
      </div>

      {/* 8 pontos indicadores */}
      <div className="flex items-center justify-center gap-1.5 mt-1 z-20">
        {items.map((item, idx) => {
          const isOn = idx === selectedIndex;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              onClick={() => snapTo(idx, 0, false)}
              className="h-2 rounded-full transition-all duration-300 cursor-pointer"
              style={{
                width: isOn ? 22 : 7,
                backgroundColor: isOn ? accent : item.isTop ? "#F5D993" : "rgba(11, 26, 51, 0.22)"
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
