import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Download, Pause, Play, Sparkles } from "lucide-react";
import { useV2Ui } from "../../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";

const WALL_COPY: Record<
  SupportedLocale,
  {
    lockDate: string;
    archetypePrefix: string;
    pauseAria: string;
    playAria: string;
    prevAria: string;
    nextAria: string;
    viewAria: string;
    hideClock: string;
    showClock: string;
    saveWallpaper: string;
  }
> = {
  pt: {
    lockDate: "Segunda, 09 de Ago",
    archetypePrefix: "Arquétipo",
    pauseAria: "Pausar story",
    playAria: "Reproduzir story",
    prevAria: "Story anterior",
    nextAria: "Próximo story",
    viewAria: "Ver plano de fundo {n}: {title}",
    hideClock: "Sem relógio",
    showClock: "Tela bloqueada",
    saveWallpaper: "Salvar fundo (9:16)"
  },
  es: {
    lockDate: "Lunes, 09 de Ago",
    archetypePrefix: "Arquetipo",
    pauseAria: "Pausar historia",
    playAria: "Reproducir historia",
    prevAria: "Historia anterior",
    nextAria: "Siguiente historia",
    viewAria: "Ver fondo {n}: {title}",
    hideClock: "Sin reloj",
    showClock: "Pantalla bloqueada",
    saveWallpaper: "Guardar fondo (9:16)"
  },
  en: {
    lockDate: "Monday, Aug 09",
    archetypePrefix: "Archetype",
    pauseAria: "Pause story",
    playAria: "Play story",
    prevAria: "Previous story",
    nextAria: "Next story",
    viewAria: "View wallpaper {n}: {title}",
    hideClock: "Hide clock",
    showClock: "Lock screen",
    saveWallpaper: "Save wallpaper (9:16)"
  },
  fr: {
    lockDate: "Lundi 09 Août",
    archetypePrefix: "Archétype",
    pauseAria: "Mettre en pause",
    playAria: "Lire la story",
    prevAria: "Story précédente",
    nextAria: "Story suivante",
    viewAria: "Voir fond {n} : {title}",
    hideClock: "Sans horloge",
    showClock: "Écran verrouillé",
    saveWallpaper: "Enregistrer (9:16)"
  },
  it: {
    lockDate: "Lunedì, 09 Ago",
    archetypePrefix: "Archetipo",
    pauseAria: "Metti in pausa",
    playAria: "Riproduci story",
    prevAria: "Story precedente",
    nextAria: "Prossima story",
    viewAria: "Vedi sfondo {n}: {title}",
    hideClock: "Senza orologio",
    showClock: "Schermo bloccato",
    saveWallpaper: "Salva sfondo (9:16)"
  }
};

export interface WallpaperStoryItem {
  id: string;
  archetypeIndex: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl?: string;
}

interface WallpaperStoryPlayerProps {
  stories: WallpaperStoryItem[];
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  houseCode: string;
  env: string;
  envDark: string;
  autoAdvanceMs?: number;
}

const PRESET_BACKDROPS = [
  (env: string, envDark: string) => ({
    bg: `radial-gradient(circle at 75% 22%, rgba(245, 217, 147, 0.34) 0%, transparent 46%), radial-gradient(circle at 20% 82%, ${env}55 0%, transparent 55%), linear-gradient(165deg, #071124 0%, ${envDark} 54%, #040812 100%)`,
    ring: "rgba(245, 217, 147, 0.55)"
  }),
  (env: string, envDark: string) => ({
    bg: `radial-gradient(circle at 30% 25%, ${env}66 0%, transparent 48%), radial-gradient(circle at 78% 76%, rgba(214, 155, 43, 0.28) 0%, transparent 46%), linear-gradient(150deg, #090E1C 0%, #0E1F40 50%, ${envDark} 100%)`,
    ring: "rgba(255, 243, 209, 0.45)"
  }),
  (env: string, envDark: string) => ({
    bg: `radial-gradient(circle at 50% 42%, rgba(245, 217, 147, 0.26) 0%, transparent 52%), radial-gradient(circle at 50% 95%, ${env}66 0%, transparent 50%), linear-gradient(175deg, #040710 0%, ${envDark} 48%, #101A32 100%)`,
    ring: "rgba(147, 197, 253, 0.45)"
  })
];

export const WallpaperStoryPlayer: React.FC<WallpaperStoryPlayerProps> = ({
  stories,
  activeIndex,
  onChangeIndex,
  houseCode,
  env,
  envDark,
  autoAdvanceMs = 5200
}) => {
  const { locale, ui, fmt } = useV2Ui();
  const wc = WALL_COPY[locale] || WALL_COPY.pt;
  const [playing, setPlaying] = useState(true);
  const [showLockClock, setShowLockClock] = useState(true);
  const [direction, setDirection] = useState(1);

  const safeIdx = Math.min(Math.max(0, activeIndex), Math.max(0, stories.length - 1));
  const current = stories[safeIdx];

  useEffect(() => {
    if (!playing || stories.length <= 1 || autoAdvanceMs <= 0) return;
    const timer = window.setInterval(() => {
      setDirection(1);
      onChangeIndex((safeIdx + 1) % stories.length);
    }, autoAdvanceMs);
    return () => window.clearInterval(timer);
  }, [playing, stories.length, autoAdvanceMs, safeIdx, onChangeIndex]);

  const goTo = (nextIdx: number) => {
    if (nextIdx === safeIdx) return;
    setDirection(nextIdx > safeIdx ? 1 : -1);
    onChangeIndex(nextIdx);
  };

  const handleTapZone = (side: "left" | "right") => {
    if (stories.length <= 1) return;
    if (side === "left") {
      setDirection(-1);
      onChangeIndex((safeIdx - 1 + stories.length) % stories.length);
    } else {
      setDirection(1);
      onChangeIndex((safeIdx + 1) % stories.length);
    }
  };

  const handleDownloadWallpaper = async () => {
    if (!current) return;
    const W = 1080;
    const H = 1920;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#050A16");
    grad.addColorStop(0.5, envDark);
    grad.addColorStop(1, "#081226");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (current.imageUrl) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const scale = Math.max(W / img.width, H / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          ctx.drawImage(img, (W - drawW) / 2, (H - drawH) / 2, drawW, drawH);
          const shade = ctx.createLinearGradient(0, H * 0.45, 0, H);
          shade.addColorStop(0, "rgba(5,10,22,0.05)");
          shade.addColorStop(1, "rgba(5,10,22,0.82)");
          ctx.fillStyle = shade;
          ctx.fillRect(0, 0, W, H);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = current.imageUrl;
      });
    } else {
      const aura = ctx.createRadialGradient(W * 0.7, H * 0.25, 20, W * 0.7, H * 0.25, 580);
      aura.addColorStop(0, "rgba(245, 217, 147, 0.36)");
      aura.addColorStop(1, "rgba(245, 217, 147, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(245, 217, 147, 0.32)";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.44, 290, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.44, 410, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#F5D993";
    ctx.font = "700 28px 'DM Sans', sans-serif";
    ctx.fillText(`PROTOCOLO SOLAR · ${ui.common.houseUpper} ${houseCode}`, W / 2, H * 0.76);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "400 78px 'Marcellus', Georgia, serif";
    ctx.fillText(current.title, W / 2, H * 0.82);

    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = "500 30px 'DM Sans', sans-serif";
    ctx.fillText(current.subtitle, W / 2, H * 0.865);

    const link = document.createElement("a");
    link.download = `plano-de-fundo-casa-${houseCode}-0${safeIdx + 1}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!current) return null;
  const palette = PRESET_BACKDROPS[safeIdx % PRESET_BACKDROPS.length](env, envDark);

  return (
    <div className="flex flex-col items-center gap-3.5 pt-1">
      {/* Moldura de Celular 9:16 estilo iOS Lockscreen + Story Player */}
      <div
        className="relative w-[244px] h-[432px] rounded-[36px] overflow-hidden select-none"
        style={{
          border: "5px solid #0B1322",
          boxShadow: `0 26px 52px -22px ${envDark}AA, 0 0 0 1px rgba(11,26,51,0.12)`
        }}
      >
        {/* Dynamic Island decorativa */}
        <div
          aria-hidden="true"
          className="absolute top-2.5 left-1/2 -translate-x-1/2 w-[66px] h-[16px] rounded-full bg-[#050811] z-30 pointer-events-none"
        />

        {/* Camada visual animada do Story */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            initial={{ opacity: 0.4, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.3, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
            style={{ background: palette.bg }}
          >
            {current.imageUrl ? (
              <>
                <img
                  src={current.imageUrl}
                  alt={current.title}
                  className="absolute inset-0 w-full h-full object-cover"
                  draggable={false}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(5,8,17,0.45) 0%, rgba(5,8,17,0.08) 42%, rgba(5,8,17,0.88) 100%)"
                  }}
                />
              </>
            ) : (
              /* Arte orbital celestial em SVG quando ainda não há imagem JPG na pasta */
              <svg
                viewBox="0 0 244 432"
                className="absolute inset-0 w-full h-full pointer-events-none"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id={`orb-${safeIdx}`} cx="50%" cy="46%" r="48%">
                    <stop offset="0%" stopColor="#F5D993" stopOpacity="0.28" />
                    <stop offset="60%" stopColor={env} stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#050811" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect width="244" height="432" fill={`url(#orb-${safeIdx})`} />
                <circle
                  cx="122"
                  cy="218"
                  r="78"
                  fill="none"
                  stroke={palette.ring}
                  strokeWidth="1.2"
                  strokeDasharray={safeIdx === 1 ? "4 4" : undefined}
                />
                <circle
                  cx="122"
                  cy="218"
                  r="108"
                  fill="none"
                  stroke="rgba(255,255,255,0.16)"
                  strokeWidth="0.9"
                />
                <circle cx="176" cy="162" r="4" fill="#F5D993" />
                <circle cx="66" cy="272" r="2.5" fill="rgba(255,255,255,0.65)" />
                <text
                  x="122"
                  y="228"
                  textAnchor="middle"
                  fill="rgba(255,255,255,0.12)"
                  fontSize="66"
                  fontFamily="'Marcellus', Georgia, serif"
                >
                  {houseCode}
                </text>
              </svg>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Barras segmentadas de Story no topo */}
        <div className="relative z-20 flex items-center gap-1.5 px-3.5 pt-7">
          {stories.map((s, i) => {
            const done = i < safeIdx;
            const active = i === safeIdx;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={fmt(wc.viewAria, { n: i + 1, title: s.title })}
                onClick={() => goTo(i)}
                className="flex-1 h-[3px] rounded-full bg-white/25 overflow-hidden cursor-pointer"
              >
                {active && playing ? (
                  <motion.div
                    key={`progress-${safeIdx}-${playing}`}
                    className="h-full rounded-full bg-[#F5D993]"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: autoAdvanceMs / 1000, ease: "linear" }}
                  />
                ) : (
                  <div
                    className="h-full rounded-full bg-[#F5D993]"
                    style={{ width: done || active ? "100%" : "0%" }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Cabeçalho interno: Lockscreen Clock opcional + Play/Pause */}
        <div className="relative z-20 px-4 pt-3 text-center">
          <div className="flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.14em] text-white/70">
            <span>{ui.common.houseWord} {houseCode} · 0{safeIdx + 1}/0{stories.length}</span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? wc.pauseAria : wc.playAria}
              className="w-6 h-6 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white cursor-pointer"
            >
              {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
            </button>
          </div>

          {showLockClock && (
            <div className="mt-2.5 pointer-events-none">
              <div className="text-[10px] font-medium text-white/75 tracking-[0.04em]">
                {wc.lockDate}
              </div>
              <div
                className="text-[44px] font-bold leading-none text-white/95 tracking-[-0.04em] mt-0.5"
                style={{ textShadow: "0 4px 18px rgba(0,0,0,0.35)" }}
              >
                09:41
              </div>
            </div>
          )}
        </div>

        {/* Zonas de toque esquerda / direita (estilo Stories) */}
        <button
          type="button"
          aria-label={wc.prevAria}
          onClick={() => handleTapZone("left")}
          className="absolute left-0 top-24 bottom-24 w-1/3 z-20 cursor-pointer bg-transparent"
        />
        <button
          type="button"
          aria-label={wc.nextAria}
          onClick={() => handleTapZone("right")}
          className="absolute right-0 top-24 bottom-24 w-2/3 z-20 cursor-pointer bg-transparent"
        />

        {/* Rodapé do Wallpaper com nome do Arquétipo + Home bar */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-3.5 pt-8 bg-gradient-to-t from-[#050811]/90 via-[#050811]/55 to-transparent text-center pointer-events-none">
          <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/12 backdrop-blur-md border border-white/15 text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-[#F5D993]">
            <Sparkles className="w-2.5 h-2.5" />
            {wc.archetypePrefix} 0{safeIdx + 1}
          </div>
          <div
            className="v2-serif text-[20px] leading-tight text-white mt-1.5"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            {current.title}
          </div>
          <div className="text-[10.5px] leading-snug text-white/75 mt-1 line-clamp-2 px-1">
            {current.subtitle}
          </div>
          <div className="w-20 h-1 rounded-full bg-white/40 mx-auto mt-3" />
        </div>
      </div>

      {/* Barra de controles abaixo do celular */}
      <div className="w-full flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setShowLockClock((v) => !v)}
          className="h-9 px-3 rounded-full text-[11px] font-bold flex items-center gap-1.5 bg-[#0B1A33]/[0.05] text-[#243A59] border border-[#0B1A33]/10 cursor-pointer active:scale-[0.98]"
        >
          <Clock className="w-3.5 h-3.5" />
          {showLockClock ? wc.hideClock : wc.showClock}
        </button>

        <button
          type="button"
          onClick={handleDownloadWallpaper}
          className="h-9 px-3.5 rounded-full text-[11px] font-extrabold flex items-center gap-1.5 text-[#FFFDF9] cursor-pointer active:scale-[0.98] transition-transform"
          style={{
            background: `linear-gradient(135deg, ${env} 0%, ${envDark} 100%)`,
            boxShadow: `0 8px 18px -10px ${envDark}`
          }}
        >
          <Download className="w-3.5 h-3.5" />
          {wc.saveWallpaper}
        </button>
      </div>
    </div>
  );
};

export default WallpaperStoryPlayer;
