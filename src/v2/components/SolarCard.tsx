import React, { memo, useEffect, useRef } from "react";
import { useV2Ui } from "../i18n/useV2Ui";
import "./SolarCard.css";

const SOLAR_PATTERN = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='90' height='90' viewBox='0 0 90 90'><g fill='none' stroke='%23ffffff' stroke-width='2'><circle cx='45' cy='45' r='16'/><path d='M45 14v10M45 66v10M14 45h10M66 45h10M23 23l7 7M60 60l7 7M67 23l-7 7M30 60l-7 7'/></g></svg>"
)}`;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export interface SolarCardTheme {
  frame: string;
  bg: string;
  glow: string;
  rim: string;
  shadow: string;
  theme: "dark" | "light";
}

export const SOLAR_CARD_THEMES: Record<string, SolarCardTheme> = {
  dinheiro: {
    frame: "linear-gradient(155deg, rgba(255, 240, 200, 0.72) 0%, rgba(168, 118, 42, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #8C6429 0%, #563B14 58%, #2E1E08 100%)",
    glow: "rgba(255, 215, 120, 0.65)",
    rim: "rgba(255, 236, 185, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  trabalho: {
    frame: "linear-gradient(155deg, rgba(225, 238, 255, 0.72) 0%, rgba(56, 98, 168, 0.52) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #294A80 0%, #15294C 60%, #0A152B 100%)",
    glow: "rgba(135, 200, 255, 0.62)",
    rim: "rgba(215, 232, 255, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  identidade: {
    frame: "linear-gradient(155deg, rgba(255, 255, 255, 0.92) 0%, rgba(226, 214, 202, 0.7) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #FAF5F0 0%, #EDE3DA 62%, #DDD0C4 100%)",
    glow: "rgba(255, 215, 160, 0.55)",
    rim: "rgba(255, 255, 255, 0.95)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.06)",
    theme: "light"
  },
  networking: {
    frame: "linear-gradient(155deg, rgba(235, 210, 255, 0.72) 0%, rgba(102, 46, 168, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #5A288E 0%, #341257 62%, #1C0833 100%)",
    glow: "rgba(220, 155, 255, 0.62)",
    rim: "rgba(232, 204, 255, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  rotina: {
    frame: "linear-gradient(155deg, rgba(186, 245, 248, 0.72) 0%, rgba(12, 112, 122, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #0D6B73 0%, #063E45 62%, #032226 100%)",
    glow: "rgba(110, 242, 245, 0.58)",
    rim: "rgba(182, 246, 248, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  saude: {
    frame: "linear-gradient(155deg, rgba(190, 248, 212, 0.72) 0%, rgba(14, 118, 62, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #11753F 0%, #084724 62%, #042813 100%)",
    glow: "rgba(120, 245, 165, 0.58)",
    rim: "rgba(186, 248, 210, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  amor: {
    frame: "linear-gradient(155deg, rgba(255, 210, 232, 0.72) 0%, rgba(168, 26, 84, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #9E1953 0%, #5E0C30 62%, #36051B 100%)",
    glow: "rgba(255, 155, 205, 0.62)",
    rim: "rgba(255, 206, 232, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  },
  espiritual: {
    frame: "linear-gradient(155deg, rgba(214, 216, 255, 0.72) 0%, rgba(56, 54, 168, 0.55) 100%)",
    bg: "radial-gradient(circle at 50% 42%, #343496 0%, #1B1B5E 62%, #0E0E38 100%)",
    glow: "rgba(165, 170, 255, 0.62)",
    rim: "rgba(210, 212, 255, 0.75)",
    shadow: "0 4px 12px rgba(11, 26, 51, 0.08)",
    theme: "dark"
  }
};

export interface SolarCardProps {
  focusId: string;
  archetypeTag: string;
  name: string;
  subtitle: string;
  symbolUrl: string;
  score: number;
  isTop?: boolean;
  holo?: number;
  glare?: number;
  enableTilt?: boolean;
  tiltStrength?: number;
  parallax?: number;
  intro?: boolean;
  enableMobileTilt?: boolean;
}

const SolarCard: React.FC<SolarCardProps> = ({
  focusId,
  archetypeTag,
  name,
  subtitle,
  symbolUrl,
  score,
  isTop = false,
  holo = 0.68,
  glare = 0.38,
  enableTilt = true,
  tiltStrength = 8,
  parallax = 7,
  intro = true,
  enableMobileTilt = false
}) => {
  const { ui } = useV2Ui();
  const rootRef = useRef<HTMLDivElement>(null);
  const settings = { enableTilt, tiltStrength, parallax, intro };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = { width: root.offsetWidth, height: root.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;
    let touchId: number | null = null;

    const write = () => {
      const { enableTilt: tiltOn, tiltStrength: strength, parallax: depth } = settingsRef.current;
      const angle = tiltOn && !reduced ? strength : 0;
      const s = root.style;
      s.setProperty("--pc-light-x", `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`);
      s.setProperty("--pc-light-y", `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`);
      s.setProperty("--pc-band-x", `${(50 + x.p * 18).toFixed(2)}%`);
      s.setProperty("--pc-band-y", `${(50 + y.p * 18).toFixed(2)}%`);
      s.setProperty("--pc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
      s.setProperty("--pc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
      s.setProperty("--pc-shift-x", `${(x.p * (reduced ? 0 : depth)).toFixed(2)}px`);
      s.setProperty("--pc-shift-y", `${(y.p * (reduced ? 0 : depth)).toFixed(2)}px`);
      s.setProperty("--pc-active", light.p.toFixed(4));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) raf = requestAnimationFrame(frame);
      else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aimAt = (cx: number, cy: number, on = true) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      x.target = clamp(((cx - rect.left) / rect.width) * 2 - 1, -1, 1);
      y.target = clamp(((cy - rect.top) / rect.height) * 2 - 1, -1, 1);
      light.target = on ? 1 : 0;
      slowUntil = 0;
      wake();
    };

    const onEnter = (e: PointerEvent) => { if (e.pointerType === "mouse") aimAt(e.clientX, e.clientY, true); };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse" || e.pointerId === touchId) aimAt(e.clientX, e.clientY, true); };
    const onLeave = (e: PointerEvent) => { if (e.pointerType === "mouse") { x.target = 0; y.target = 0; light.target = 0; wake(); } };
    const onDown = (e: PointerEvent) => { if (e.pointerType !== "mouse") { touchId = e.pointerId; aimAt(e.clientX, e.clientY, true); } };
    const onUp = (e: PointerEvent) => { if (e.pointerId === touchId) { touchId = null; x.target = 0; y.target = 0; light.target = 0; wake(); } };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);

    const obs = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });
    obs.observe(root);

    if (intro && !reduced) {
      x.p = 0.62;
      y.p = -0.52;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    } else {
      write();
    }

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
    };
  }, [intro]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !enableMobileTilt) return;
    let listening = false;
    const onOri = (e: DeviceOrientationEvent) => {
      if (e.beta == null || e.gamma == null) return;
      root.style.setProperty("--pc-rotate-y", `${clamp((e.gamma * 0.25), -8, 8).toFixed(2)}deg`);
      root.style.setProperty("--pc-rotate-x", `${clamp(((e.beta - 25) * 0.2), -8, 8).toFixed(2)}deg`);
    };
    const start = () => {
      if (listening) return;
      listening = true;
      window.addEventListener("deviceorientation", onOri);
    };
    const onClick = () => {
      const M = window.DeviceOrientationEvent as any;
      if (M && typeof M.requestPermission === "function") {
        M.requestPermission().then((s: string) => { if (s === "granted") start(); }).catch(() => {});
      } else {
        start();
      }
    };
    root.addEventListener("click", onClick);
    return () => {
      root.removeEventListener("click", onClick);
      window.removeEventListener("deviceorientation", onOri);
    };
  }, [enableMobileTilt]);

  const themeObj = SOLAR_CARD_THEMES[focusId] || SOLAR_CARD_THEMES.trabalho;
  const isLight = themeObj.theme === "light";

  return (
    <div
      ref={rootRef}
      className={`solar-card solar-card--${focusId}`}
      style={
        {
          "--sc-frame": themeObj.frame,
          "--sc-bg": themeObj.bg,
          "--sc-glow": themeObj.glow,
          "--sc-rim": themeObj.rim,
          "--sc-shadow": themeObj.shadow,
          "--sc-prism-blend": isLight ? "multiply" : "screen",
          "--pc-blend": isLight ? "multiply" : "color-dodge",
          "--pc-holo": clamp(holo, 0, 1),
          "--pc-glare": clamp(glare, 0, 1),
          "--pc-pattern": `url("${SOLAR_PATTERN}")`
        } as React.CSSProperties
      }
    >
      <div className="solar-card__body">
        <div className="solar-card__tile">
          {/* Camada 2: Aura Radiante + Prismática + Padrão Holográfico atrás do símbolo */}
          <span className="solar-card__aura" aria-hidden="true" />
          <span className="solar-card__prism-edge" aria-hidden="true" />
          <span className="solar-card__holo" aria-hidden="true" />

          {/* Camada 4 (Topo): Etiqueta dourada do arquétipo + % real dinâmico */}
          <div className="relative z-10 flex items-center justify-between gap-1 min-w-0">
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] sm:text-[8.5px] font-extrabold uppercase tracking-[0.03em] whitespace-nowrap min-w-0"
              style={{
                background: isTop
                  ? "linear-gradient(135deg, #FFF5D1 0%, #F2C14E 100%)"
                  : "linear-gradient(135deg, #F6DF9F 0%, #DFB357 100%)",
                color: "#3D2702",
                boxShadow: isTop
                  ? "0 3px 10px rgba(242, 193, 78, 0.42)"
                  : "0 2px 6px rgba(0, 0, 0, 0.14)"
              }}
            >
              {isTop ? ui.dossierCards.solarCard.topAreaBadge : `✦ ${archetypeTag}`}
            </span>
            <span
              className="v2-serif text-[16px] leading-none shrink-0"
              style={{
                fontFamily: "'Marcellus', Georgia, serif",
                color: isLight ? "#0B1A33" : "#FFFFFF"
              }}
            >
              {score}%
            </span>
          </div>

          {/* Camada 3: Símbolo 3D Transparente com Parallax real */}
          <div className="solar-card__symbol-wrap">
            <img
              src={symbolUrl}
              alt={name}
              draggable={false}
              className="solar-card__symbol"
            />
          </div>

          {/* Camada 4 (Base): Tipografia HTML real e traduzível (Marcellus + DM Sans) */}
          <div className="relative z-10 text-center">
            <h3
              className="v2-serif text-[25px] leading-[1.04] tracking-[-0.015em]"
              style={{
                fontFamily: "'Marcellus', Georgia, serif",
                color: isLight ? "#0B1A33" : "#FFFFFF"
              }}
            >
              {name}
            </h3>
            <p
              className="text-[10px] font-bold uppercase tracking-[0.12em] mt-1"
              style={{ color: isLight ? "#7A5512" : "#F5D993" }}
            >
              {subtitle}
            </p>
          </div>

          {/* Camada 5: Reflexo Glare e Borda de Vidro */}
          <span className="solar-card__glare" aria-hidden="true" />
          <span className="solar-card__rim" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
};

export default memo(SolarCard);
