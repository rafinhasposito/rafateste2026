import React, { useCallback, useEffect, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "framer-motion";

export interface SolarDialItem {
  id: string;
  label: string;
  short: string;
  score: number;
  isTop: boolean;
  Icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
}

interface SolarArcDialProps {
  items: SolarDialItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  accent: string;
  accentDark: string;
  ticket: string;
  houseCode: string;
}

const STEP_DEG = 26; // Distância angular entre cada um dos 8 focos no arco
const WHEEL_SIZE = 540; // Raio amplo = curva elegante estilo câmera do iPhone
const RADIUS = 242;
const PX_PER_DEG = 3.1; // Sensibilidade 1:1 natural para o polegar

// Apple WWDC 2018 rubber-banding (apple-design §9)
function rubberband(overshoot: number, dimension = 110, constant = 0.55): number {
  const abs = Math.abs(overshoot);
  const sign = overshoot < 0 ? -1 : 1;
  return sign * ((abs * dimension * constant) / (dimension + constant * abs));
}

// Apple WWDC 2018 momentum projection (apple-design §6)
function projectDeg(velocityDegPerSec: number, decelerationRate = 0.992): number {
  return ((velocityDegPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

interface DialNodeProps {
  item: SolarDialItem;
  index: number;
  rotation: ReturnType<typeof useMotionValue<number>>;
  accent: string;
  accentDark: string;
  ticket: string;
  onTap: (index: number) => void;
}

function DialNode({ item, index, rotation, accent, accentDark, ticket, onTap }: DialNodeProps) {
  const baseAngle = index * STEP_DEG; // 0°, 26°, 52°...
  const rad = ((baseAngle - 90) * Math.PI) / 180;
  const cx = WHEEL_SIZE / 2 + RADIUS * Math.cos(rad);
  const cy = WHEEL_SIZE / 2 + RADIUS * Math.sin(rad);

  // Proximidade contínua ao topo (12h) derivada 1:1 do MotionValue (ZERO re-render durante arraste!)
  const proximity = useTransform(rotation, (r) => {
    const dist = Math.abs(r + baseAngle);
    return Math.max(0, 1 - dist / (STEP_DEG * 1.35));
  });

  const scale = useTransform(proximity, [0, 1], [0.84, 1.18]);
  const opacity = useTransform(proximity, [0, 0.15, 1], [0.42, 0.72, 1]);
  const yLift = useTransform(proximity, [0, 1], [4, -6]);
  const isCentered = useTransform(proximity, (p) => (p > 0.6 ? 1 : 0));
  const bgOpacity = useTransform(proximity, [0.35, 0.85], [0, 1]);
  const ringOpacity = useTransform(proximity, [0.4, 0.9], [0, 1]);

  const Icon = item.Icon;

  return (
    <div
      style={{
        position: "absolute",
        left: cx - 32,
        top: cy - 32,
        width: 64,
        height: 64,
        transform: `rotate(${baseAngle}deg)`
      }}
    >
      <motion.button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTap(index);
        }}
        whileTap={{ scale: 0.92 }}
        style={{ scale, opacity, y: yLift }}
        className="relative w-full h-full rounded-full flex flex-col items-center justify-center cursor-pointer select-none"
      >
        {/* Fundo vidro claro (estado inativo) */}
        <span
          className="absolute inset-0 rounded-full"
          style={{
            backgroundColor: "rgba(255, 253, 249, 0.9)",
            border: item.isTop ? `1.5px solid ${accent}` : "1.5px solid rgba(255,255,255,0.95)",
            boxShadow: "0 10px 22px -12px rgba(11, 26, 51, 0.25)"
          }}
        />

        {/* Fundo royal-blue da Casa (acende continuamente ao cruzar as 12h!) */}
        <motion.span
          className="absolute inset-0 rounded-full"
          style={{
            opacity: bgOpacity,
            background: `linear-gradient(145deg, ${accent} 0%, ${accentDark} 100%)`,
            border: `2px solid ${item.isTop ? "#F5D993" : ticket}`,
            boxShadow: `0 16px 32px -8px ${accentDark}BB`
          }}
        />

        {/* Halo luminoso suave quando focado */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-2 rounded-full"
          style={{
            opacity: ringOpacity,
            border: `1.5px solid ${item.isTop ? "#F5D993" : accent}66`
          }}
        />

        {/* Coroa dourada permanente no #1 foco mais forte da Casa */}
        {item.isTop && (
          <span
            className="absolute -top-2 right-0 w-[18px] h-[18px] rounded-full text-[10px] font-black flex items-center justify-center z-20 shadow"
            style={{ backgroundColor: "#F5D993", color: "#0B1A33" }}
          >
            ★
          </span>
        )}

        {/* Ícone + % (camada inativa e ativa cruzando suavemente) */}
        <span className="relative z-10 flex flex-col items-center justify-center pointer-events-none">
          <span className="relative w-4 h-4">
            <motion.span
              className="absolute inset-0 flex items-center justify-center"
              style={{ opacity: useTransform(isCentered, [0, 1], [1, 0]) }}
            >
              <Icon className="w-4 h-4" style={{ color: accentDark }} />
            </motion.span>
            <motion.span
              className="absolute inset-0 flex items-center justify-center"
              style={{ opacity: isCentered }}
            >
              <Icon className="w-4 h-4" style={{ color: "#FFF4D1" }} />
            </motion.span>
          </span>

          <span className="relative mt-0.5 text-[10px] font-black tabular-nums leading-none">
            <motion.span
              style={{
                color: accent,
                opacity: useTransform(isCentered, [0, 1], [1, 0])
              }}
            >
              {item.score}%
            </motion.span>
            <motion.span
              className="absolute inset-0 flex items-center justify-center"
              style={{
                color: ticket,
                opacity: isCentered
              }}
            >
              {item.score}%
            </motion.span>
          </span>
        </span>
      </motion.button>
    </div>
  );
}

export default function SolarArcDial({
  items,
  selectedId,
  onSelect,
  accent,
  accentDark,
  ticket,
  houseCode
}: SolarArcDialProps) {
  // Ordenação simétrica em leque: coloca o #1 (98%) no centro da curva cercado pelos 2º e 3º melhores dos dois lados!
  const arrangedItems = React.useMemo(() => {
    if (items.length !== 8) return items;
    const order = [6, 4, 2, 0, 1, 3, 5, 7];
    return order.map((i) => items[i]).filter(Boolean);
  }, [items]);

  const selectedIndex = Math.max(0, arrangedItems.findIndex((it) => it.id === selectedId));
  const active = arrangedItems[selectedIndex] || arrangedItems[0];

  const minAngle = -(arrangedItems.length - 1) * STEP_DEG;
  const maxAngle = 0;

  // MotionValue = única fonte de verdade física (1:1 com o dedo!)
  const rotation = useMotionValue(-selectedIndex * STEP_DEG);
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startAngle: number;
    moved: boolean;
    samples: Array<{ angle: number; t: number }>;
  }>({
    active: false,
    pointerId: -1,
    startX: 0,
    startAngle: 0,
    moved: false,
    samples: []
  });
  const lastLiveIdxRef = useRef<number>(selectedIndex);

  // Sincroniza quando a Casa muda externamente
  useEffect(() => {
    if (dragRef.current.active) return;
    lastLiveIdxRef.current = selectedIndex;
    animControlsRef.current?.stop();
    animControlsRef.current = animate(rotation, -selectedIndex * STEP_DEG, {
      type: "spring",
      bounce: 0,
      duration: 0.42
    });
  }, [selectedIndex, rotation]);

  const snapToIndex = useCallback(
    (idx: number, velocityDeg = 0, withBounce = false) => {
      const clamped = Math.max(0, Math.min(arrangedItems.length - 1, idx));
      const targetAngle = -clamped * STEP_DEG;
      lastLiveIdxRef.current = clamped;
      if (arrangedItems[clamped] && arrangedItems[clamped].id !== selectedId) {
        onSelect(arrangedItems[clamped].id);
      }
      animControlsRef.current?.stop();
      animControlsRef.current = animate(rotation, targetAngle, {
        type: "spring",
        bounce: withBounce ? 0.14 : 0,
        duration: withBounce ? 0.48 : 0.38,
        velocity: velocityDeg
      });
    },
    [arrangedItems, onSelect, rotation, selectedId]
  );

  // Atualiza live detent enquanto arrasta (sensação tátil contínua!)
  const emitLiveDetent = useCallback(
    (angle: number) => {
      const nearest = Math.max(0, Math.min(arrangedItems.length - 1, Math.round(-angle / STEP_DEG)));
      if (nearest !== lastLiveIdxRef.current) {
        lastLiveIdxRef.current = nearest;
        if (typeof navigator !== "undefined" && "vibrate" in navigator) {
          try {
            navigator.vibrate(6);
          } catch {
            // Safari iOS ignora silenciosamente
          }
        }
        onSelect(arrangedItems[nearest].id);
      }
    },
    [arrangedItems, onSelect]
  );

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Interrompe imediatamente qualquer mola em voo (apple-design §3!)
    animControlsRef.current?.stop();
    const current = rotation.get();
    dragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startAngle: current,
      moved: false,
      samples: [{ angle: current, t: performance.now() }]
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active || e.pointerId !== d.pointerId) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) d.moved = true;

    let rawAngle = d.startAngle + dx / PX_PER_DEG;
    // Rubber-banding suave nas bordas (apple-design §9!)
    if (rawAngle > maxAngle) {
      rawAngle = maxAngle + rubberband(rawAngle - maxAngle);
    } else if (rawAngle < minAngle) {
      rawAngle = minAngle + rubberband(rawAngle - minAngle);
    }

    rotation.set(rawAngle);
    const now = performance.now();
    d.samples.push({ angle: rawAngle, t: now });
    if (d.samples.length > 6) d.samples.shift();

    emitLiveDetent(rawAngle);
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
    let velocityDeg = 0;
    if (recent.length >= 2) {
      const first = recent[0];
      const last = recent[recent.length - 1];
      const dt = (last.t - first.t) / 1000;
      if (dt > 0.005) velocityDeg = (last.angle - first.angle) / dt;
    }

    const currentAngle = rotation.get();
    // Projeção de momento Apple WWDC 2018 (apple-design §6!)
    const projected = currentAngle + projectDeg(velocityDeg, 0.99);
    const targetIdx = Math.max(0, Math.min(arrangedItems.length - 1, Math.round(-projected / STEP_DEG)));
    snapToIndex(targetIdx, velocityDeg, Math.abs(velocityDeg) > 45);
  };

  // Gera 57 risquinhos de precisão suíça ao longo do arco
  const totalTicks = (arrangedItems.length - 1) * 6 + 1;

  return (
    <div className="w-full flex flex-col items-center select-none">
      {/* 1. DISPLAY EDITORIAL BORDERLESS ACIMA DO DIAL */}
      <div className="text-center mb-2">
        <div className="min-h-[24px] flex items-center justify-center mb-1">
          {active.isTop ? (
            <span
              className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.16em]"
              style={{ backgroundColor: accent, color: "#FFFDF9" }}
            >
              ★ Mais forte na Casa {houseCode}
            </span>
          ) : (
            <span
              className="text-[9.5px] font-extrabold uppercase tracking-[0.18em]"
              style={{ color: `${accentDark}AA` }}
            >
              Sintonia na Casa {houseCode}
            </span>
          )}
        </div>

        {/* Porcentagem gigante óptica */}
        <motion.div
          key={`dial-pct-${active.id}`}
          initial={{ y: 8, opacity: 0.45 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", bounce: 0, duration: 0.32 }}
          className="text-[74px] font-black leading-[0.9] tracking-[-0.045em] tabular-nums"
          style={{ color: accentDark }}
        >
          {active.score}
          <span className="text-[30px] align-top ml-0.5 font-extrabold" style={{ color: accent }}>
            %
          </span>
        </motion.div>

        <motion.div
          key={`dial-lbl-${active.id}`}
          initial={{ y: 6, opacity: 0.4 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", bounce: 0, duration: 0.32 }}
          className="v2-serif text-[26px] leading-[1.1] mt-1.5"
          style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
        >
          {active.label}
        </motion.div>
      </div>

      {/* 2. PALCO FÍSICO DO DIAL (1:1 THUMB DRAG + MOMENTUM + RUBBER-BANDING + CHRONOMETER TICKS!) */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        style={{
          touchAction: "pan-y",
          cursor: "grab",
          maskImage: "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
          WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)"
        }}
        className="relative w-full h-[176px] overflow-hidden flex items-start justify-center -mx-5"
      >
        {/* Agulha Solar fixa às 12h */}
        <div className="pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 flex flex-col items-center z-30">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{
              backgroundColor: active.isTop ? "#F5D993" : accent,
              border: `2px solid ${accentDark}`,
              boxShadow: `0 0 14px ${accent}`
            }}
          />
          <span
            className="w-[2px] h-3 rounded-full mt-0.5"
            style={{ backgroundColor: accent }}
          />
        </div>

        {/* Roda Giratória dirigida 1:1 por MotionValue */}
        <motion.div
          style={{
            width: WHEEL_SIZE,
            height: WHEEL_SIZE,
            rotate: rotation,
            marginTop: 28,
            willChange: "transform"
          }}
          className="relative shrink-0 rounded-full"
        >
          {/* Arco de vidro sutil + 57 risquinhos radiais de precisão suíça */}
          <svg
            viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
            className="pointer-events-none absolute inset-0 w-full h-full"
          >
            <circle
              cx={WHEEL_SIZE / 2}
              cy={WHEEL_SIZE / 2}
              r={RADIUS}
              fill="rgba(255,255,255,0.22)"
              stroke="rgba(255,255,255,0.68)"
              strokeWidth="1.2"
            />
            <circle
              cx={WHEEL_SIZE / 2}
              cy={WHEEL_SIZE / 2}
              r={RADIUS - 42}
              fill="none"
              stroke="rgba(255,255,255,0.34)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
            {Array.from({ length: totalTicks }).map((_, t) => {
              const deg = (t / 6) * STEP_DEG - 90;
              const isMajor = t % 6 === 0;
              const rad = (deg * Math.PI) / 180;
              const rOuter = RADIUS + (isMajor ? 36 : 30);
              const rInner = RADIUS + (isMajor ? 24 : 25);
              const x1 = WHEEL_SIZE / 2 + rInner * Math.cos(rad);
              const y1 = WHEEL_SIZE / 2 + rInner * Math.sin(rad);
              const x2 = WHEEL_SIZE / 2 + rOuter * Math.cos(rad);
              const y2 = WHEEL_SIZE / 2 + rOuter * Math.sin(rad);
              return (
                <line
                  key={t}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMajor ? accent : "rgba(11, 26, 51, 0.28)"}
                  strokeWidth={isMajor ? 2 : 1.1}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Os 8 Nós Táteis ao longo da curva */}
          {arrangedItems.map((item, idx) => (
            <DialNode
              key={item.id}
              item={item}
              index={idx}
              rotation={rotation}
              accent={accent}
              accentDark={accentDark}
              ticket={ticket}
              onTap={(i) => snapToIndex(i, 0, false)}
            />
          ))}
        </motion.div>
      </div>

      {/* 3. INDICADOR SOLAR MINIMALISTA (8 PONTOS — SEM BOTÕES FEIOS "ANTERIOR/PRÓXIMO"!) */}
      <div className="flex items-center justify-center gap-1.5 -mt-3 z-20">
        {arrangedItems.map((item, idx) => {
          const isOn = idx === selectedIndex;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={item.label}
              onClick={() => snapToIndex(idx, 0, false)}
              className="h-2 rounded-full transition-all duration-300 cursor-pointer"
              style={{
                width: isOn ? 22 : 7,
                backgroundColor: isOn
                  ? accent
                  : item.isTop
                    ? "#F5D993"
                    : "rgba(11, 26, 51, 0.22)"
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
