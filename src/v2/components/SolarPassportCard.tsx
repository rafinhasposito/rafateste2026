import React, { memo, useEffect, useRef } from "react";
import { Copy, Globe, Printer } from "lucide-react";
import { useV2Ui } from "../i18n/useV2Ui";
import { translateSign } from "@/lib/astroI18n";
import "./SolarPassportCard.css";

interface SolarPassportCardProps {
  env: string;
  envDark: string;
  ticket: string;
  houseCode: string;
  city: string;
  country: string;
  score: number;
  photoUrl: string;
  userName: string;
  selectedAreaLabel: string;
  returnDate: string;
  sunSign: string;
  ascendant: string;
  solarHash: string;
  targetYear: string;
  mantra?: string;
  onPrint: () => void;
  onCopyPassport: () => void;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const SolarPassportCard: React.FC<SolarPassportCardProps> = ({
  env,
  envDark,
  ticket: _ticket,
  houseCode,
  city,
  country,
  score: _score,
  photoUrl,
  userName,
  selectedAreaLabel,
  returnDate,
  sunSign,
  ascendant,
  solarHash,
  targetYear,
  mantra,
  onPrint,
  onCopyPassport
}) => {
  const { locale, ui, fmt } = useV2Ui();
  const pc = ui.dossierCards.passportCard;
  const sunDisplay = translateSign(sunSign, locale) || sunSign;
  const ascDisplay = translateSign(ascendant, locale) || ascendant;
  const rootRef = useRef<HTMLDivElement>(null);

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
      const angle = reduced ? 0 : 7;
      const depth = reduced ? 0 : 7;
      const s = root.style;
      s.setProperty("--pc-light-x", `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`);
      s.setProperty("--pc-light-y", `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`);
      s.setProperty("--pc-band-x", `${(50 + x.p * 24).toFixed(2)}%`);
      s.setProperty("--pc-band-y", `${(50 + y.p * 24).toFixed(2)}%`);
      s.setProperty("--pc-rotate-x", `${(y.p * angle).toFixed(3)}deg`);
      s.setProperty("--pc-rotate-y", `${(-x.p * angle).toFixed(3)}deg`);
      s.setProperty("--pc-shift-x", `${(x.p * depth).toFixed(2)}px`);
      s.setProperty("--pc-shift-y", `${(y.p * depth).toFixed(2)}px`);
      s.setProperty("--pc-active", light.p.toFixed(4));
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const h = dt / Math.max(1, Math.ceil(dt / (1 / 120)));
      for (let i = 0; i < Math.ceil(dt / (1 / 120)); i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / (light.target > light.p ? 0.18 : 0.45)));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) raf = requestAnimationFrame(frame);
      else raf = 0;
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

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || e.pointerId === touchId) aimAt(e.clientX, e.clientY, true);
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        x.target = 0;
        y.target = 0;
        light.target = 0;
        wake();
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        touchId = e.pointerId;
        aimAt(e.clientX, e.clientY, true);
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === touchId) {
        touchId = null;
        x.target = 0;
        y.target = 0;
        light.target = 0;
        wake();
      }
    };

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

    if (!reduced) {
      x.p = 0.55;
      y.p = -0.45;
      light.p = 1;
      slowUntil = performance.now() + 1200;
      write();
      wake();
    } else {
      write();
    }

    return () => {
      cancelAnimationFrame(raf);
      obs.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="solar-passport"
      style={
        {
          "--sp-frame": `linear-gradient(155deg, ${env} 0%, ${envDark} 100%)`,
          "--sp-shadow": `${envDark}BB`
        } as React.CSSProperties
      }
    >
      <div className="solar-passport__body text-white">
        {/* Cabeçalho claro explicando para que serve o cartão */}
        <div className="px-1 pt-0.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center border shrink-0"
                style={{ borderColor: "rgba(245, 217, 147, 0.5)", backgroundColor: "rgba(245, 217, 147, 0.1)" }}
              >
                <Globe className="w-3.5 h-3.5 text-[#F5D993]" />
              </span>
              <div>
                <div className="text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#F5D993]">
                  {fmt(pc.titleCycle, { year: targetYear })}
                </div>
                <div className="text-[10px] font-semibold text-white/60 tracking-[0.1em]">
                  {solarHash.startsWith("#") ? solarHash : `#${solarHash}`}
                </div>
              </div>
            </div>
          </div>
          <p className="text-[12px] leading-[1.45] text-white/75">
            {pc.subtitle}
          </p>
        </div>

        {/* Foto da Cidade com Foil Holográfico + Parallax + Carimbo */}
        <div className="solar-passport__tile">
          <img src={photoUrl} alt={city} className="solar-passport__photo" draggable={false} />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "linear-gradient(180deg, rgba(6,13,26,0.08) 15%, rgba(6,13,26,0.86) 100%)"
            }}
          />
          <span className="solar-passport__holo" />
          {/* Carimbo redondo oficial */}
          <div
            aria-hidden="true"
            className="absolute top-3 right-3 w-14 h-14 rounded-full border-2 border-dashed flex flex-col items-center justify-center rotate-[-12deg] pointer-events-none"
            style={{ borderColor: "rgba(245, 217, 147, 0.72)", backgroundColor: "rgba(6, 13, 26, 0.35)" }}
          >
            <span className="text-[8px] font-black tracking-[0.14em] text-[#F5D993]">{fmt(pc.stampHouse, { code: houseCode })}</span>
            <span className="text-[7px] font-bold tracking-[0.1em] text-white/80">{targetYear}</span>
          </div>

          <div className="absolute bottom-3 left-3.5 right-3.5">
            <div className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#F5D993]">
              {pc.destEyebrow}
            </div>
            <div className="v2-serif text-[28px] leading-[1.05] text-white" style={{ fontFamily: "'Marcellus', Georgia, serif" }}>
              {city}
            </div>
            {country && <div className="text-[11px] font-semibold text-white/75">{country}</div>}
          </div>
          <span className="solar-passport__glare" />
        </div>

        {/* Grade de Dados */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl p-2.5 bg-white/[0.08] border border-white/[0.08]">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#F5D993]/80">{pc.fieldName}</div>
            <div className="text-[12.5px] font-bold text-white mt-0.5 truncate">{userName}</div>
          </div>
          <div className="rounded-xl p-2.5 bg-white/[0.08] border border-white/[0.08]">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#F5D993]/80">{pc.fieldMainFocus}</div>
            <div className="text-[12.5px] font-bold text-white mt-0.5 truncate">{selectedAreaLabel}</div>
          </div>
          <div className="rounded-xl p-2.5 bg-white/[0.08] border border-white/[0.08]">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#F5D993]/80">{pc.fieldReturn}</div>
            <div className="text-[11.5px] font-bold text-white mt-0.5 truncate">{returnDate}</div>
          </div>
          <div className="rounded-xl p-2.5 bg-white/[0.08] border border-white/[0.08]">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#F5D993]/80">{pc.fieldNatalMap}</div>
            <div className="text-[11.5px] font-bold text-white mt-0.5 truncate">{fmt(pc.natalSummary, { sun: sunDisplay, asc: ascDisplay })}</div>
          </div>
        </div>

        {/* Lema do Ano (substitui o código MRZ robótico sem sentido) */}
        {mantra && (
          <div className="px-3.5 py-2.5 rounded-xl bg-black/25 border border-white/[0.08]">
            <div className="text-[8.5px] font-bold uppercase tracking-[0.16em] text-[#F5D993]/85 mb-1">
              {pc.mantraTitle}
            </div>
            <p className="text-[12px] italic leading-[1.45] text-white/90">“{mantra}”</p>
          </div>
        )}

        {/* Botões */}
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={onPrint}
            className="flex-1 inline-flex items-center justify-center gap-2 h-11 rounded-full text-[12.5px] font-bold bg-white text-[#0B1A33] cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Printer className="w-4 h-4" />
            {pc.savePrintBtn}
          </button>
          <button
            type="button"
            onClick={onCopyPassport}
            className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-full text-[12.5px] font-bold bg-white/15 text-white border border-white/25 cursor-pointer active:scale-[0.98] transition-transform"
          >
            <Copy className="w-3.5 h-3.5" />
            {pc.copyBtn}
          </button>
        </div>

        <span className="solar-passport__rim" />
      </div>
    </div>
  );
};

export default memo(SolarPassportCard);
