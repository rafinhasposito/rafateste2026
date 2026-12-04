import React, { useEffect, useRef, useState } from "react";
import "./SolarBadgeParallaxCarousel.css";

export interface ParallaxBadgeSlide {
  num: string;
  pillLabel: string;
  tag: string;
  title: string;
  body: string;
  /** CSS gradient for card surface */
  surfaceBg: string;
  /** CSS radial/conic glow aura for parallax background layer */
  auraBg: string;
  /** Rim gradient */
  rimBg: string;
  /** Glow shadow */
  shadow: string;
}

interface SolarBadgeParallaxCarouselProps {
  slides: ParallaxBadgeSlide[];
  activeIndex: number;
  onChange: (idx: number) => void;
  isMobile?: boolean;
}

export default function SolarBadgeParallaxCarousel({
  slides,
  activeIndex,
  onChange,
  isMobile = false
}: SolarBadgeParallaxCarouselProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [pointerPct, setPointerPct] = useState({ x: 72, y: 22 });
  const dragRef = useRef<{ active: boolean; startX: number; deltaX: number; pointerId: number | null }>({
    active: false,
    startX: 0,
    deltaX: 0,
    pointerId: null
  });

  const [viewportWidth, setViewportWidth] = useState(366);

  useEffect(() => {
    const updateWidth = () => {
      if (viewportRef.current) {
        setViewportWidth(viewportRef.current.clientWidth || 366);
      }
    };
    updateWidth();
    const ro = new ResizeObserver(updateWidth);
    if (viewportRef.current) ro.observe(viewportRef.current);
    return () => ro.disconnect();
  }, []);

  const gap = isMobile ? 12 : 18;
  const cardWidth = isMobile
    ? Math.min(312, Math.max(272, viewportWidth - 46))
    : Math.min(430, Math.max(320, viewportWidth * 0.62));
  const stepWidth = cardWidth + gap;
  const centerPad = Math.max(0, (viewportWidth - cardWidth) / 2);
  const baseTranslate = centerPad - activeIndex * stepWidth;
  const currentTranslate = baseTranslate + dragOffset;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      startX: e.clientX,
      deltaX: 0,
      pointerId: e.pointerId
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      const gx = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
      const gy = Math.max(10, Math.min(90, ((e.clientY - rect.top) / rect.height) * 100));
      setPointerPct({ x: gx, y: gy });
    }
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    dragRef.current.deltaX = dx;
    // Rubber-band resistance on edges
    const atStart = activeIndex === 0 && dx > 0;
    const atEnd = activeIndex === slides.length - 1 && dx < 0;
    setDragOffset(atStart || atEnd ? dx * 0.35 : dx);
  };

  const finishDrag = () => {
    if (!dragRef.current.active) return;
    const dx = dragRef.current.deltaX;
    dragRef.current.active = false;
    dragRef.current.deltaX = 0;
    setDragOffset(0);
    const threshold = cardWidth * 0.16;
    if (dx < -threshold && activeIndex < slides.length - 1) {
      onChange(activeIndex + 1);
    } else if (dx > threshold && activeIndex > 0) {
      onChange(activeIndex - 1);
    }
  };

  return (
    <div className="solar-badge-carousel">
      <div
        ref={viewportRef}
        className="solar-badge-viewport"
        style={
          {
            "--sbc-card-w": `${cardWidth}px`,
            "--sbc-gap": `${gap}px`
          } as React.CSSProperties
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onPointerLeave={finishDrag}
      >
        <div
          className="solar-badge-track"
          style={{
            transform: `translate3d(${currentTranslate}px, 0, 0)`,
            transition: dragRef.current.active
              ? "none"
              : "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        >
          {slides.map((st, idx) => {
            const relOffset = idx - activeIndex - dragOffset / stepWidth;
            const px = Math.max(-28, Math.min(28, relOffset * 20));
            const foilX = Math.max(8, Math.min(92, pointerPct.x + relOffset * 18));
            const rot = relOffset * 16;
            const active = idx === activeIndex;

            return (
              <div
                key={st.num}
                className="solar-badge-slide"
                data-active={active ? "true" : "false"}
                onClick={() => {
                  if (Math.abs(dragOffset) < 6 && idx !== activeIndex) {
                    onChange(idx);
                  }
                }}
              >
                <article
                  className="solar-badge-card"
                  style={
                    {
                      "--sbc-bg": st.surfaceBg,
                      "--sbc-aura": st.auraBg,
                      "--sbc-rim": st.rimBg,
                      "--sbc-shadow": st.shadow,
                      "--sbc-px": `${px.toFixed(1)}px`,
                      "--sbc-foil-x": `${foilX.toFixed(1)}%`,
                      "--sbc-gx": `${pointerPct.x.toFixed(1)}%`,
                      "--sbc-gy": `${pointerPct.y.toFixed(1)}%`,
                      "--sbc-rot": `${rot.toFixed(1)}deg`
                    } as React.CSSProperties
                  }
                >
                  <div className="solar-badge-inner">
                    <div className="solar-badge-parallax-bg" aria-hidden="true" />
                    <div className="solar-badge-holo" aria-hidden="true" />
                    <div className="solar-badge-glare" aria-hidden="true" />

                    {/* Orbital Solar Emblem with counter-parallax */}
                    <svg
                      className="solar-badge-emblem"
                      viewBox="0 0 140 140"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="70" cy="70" r="56" stroke="#F5D993" strokeWidth="1.2" strokeDasharray="4 5" />
                      <circle cx="70" cy="70" r="38" stroke="rgba(255,255,255,0.65)" strokeWidth="1" />
                      <path
                        d="M70 18 Q70 70 122 70 Q70 70 70 122 Q70 70 18 70 Q70 70 70 18Z"
                        fill="rgba(245,217,147,0.34)"
                      />
                    </svg>

                    <div className="solar-badge-rim" aria-hidden="true" />

                    <div className="solar-badge-content">
                      <div className="solar-badge-top">
                        <span className="solar-badge-pill">
                          PASSO {st.num} · {st.tag}
                        </span>
                        <span className="solar-badge-count">{st.num}/03</span>
                      </div>

                      <div>
                        <h3 className="solar-badge-title">{st.title}</h3>
                        <p className="solar-badge-body">{st.body}</p>
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>

      {/* Pílulas de seleção direta sincronizadas com o carrossel */}
      <div className="solar-badge-controls">
        {slides.map((st, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={st.num}
              type="button"
              onClick={() => onChange(idx)}
              className="px-3.5 py-2 rounded-full text-[12px] font-extrabold cursor-pointer transition-all active:scale-95"
              style={{
                background: active ? "#101622" : "#FAF6F0",
                color: active ? "#F5D993" : "#101622",
                border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                boxShadow: active ? "0 8px 18px -10px rgba(16,22,34,0.45)" : "none"
              }}
            >
              {st.pillLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
