import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShieldCheck, TriangleAlert } from "lucide-react";
import type { DefinitiveGenderProfile, DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { getHouseWallpapers } from "@/data/houseWallpapers";
import Folder, { type FolderSheetItem } from "./reactbits/Folder";
import GooeyNav from "./reactbits/GooeyNav";
import WallpaperStoryPlayer, { type WallpaperStoryItem } from "./reactbits/WallpaperStoryPlayer";

interface SolarDeepLabProps {
  guide: DefinitiveHouseGuide;
  genderProfile: DefinitiveGenderProfile | undefined;
  houseCode: string;
  cityName?: string;
  env: string;
  envDark: string;
}

const FOLDER_TABS = [
  { id: "origem", label: "A Origem" },
  { id: "codigo", label: "O Código" },
  { id: "perfil", label: "Seu Perfil" }
] as const;

export const SolarDeepLab: React.FC<SolarDeepLabProps> = ({
  guide,
  genderProfile,
  houseCode,
  cityName,
  env,
  envDark
}) => {
  const [folderTabIdx, setFolderTabIdx] = useState<number>(0);
  const [pickedArch, setPickedArch] = useState<number>(0);
  const [storyIdx, setStoryIdx] = useState<number>(0);
  const [selectedTrap, setSelectedTrap] = useState<number>(0);

  const activeFolderId = FOLDER_TABS[folderTabIdx]?.id || "origem";

  const folderItems: FolderSheetItem[] = useMemo(
    () => [
      { id: "origem", tag: "01", title: "A Origem", subtitle: `${guide.latinTitle} · ${guide.vedicTitle}` },
      { id: "codigo", tag: "02", title: "O Código", subtitle: "Como a tradição lê este ano" },
      { id: "perfil", tag: "03", title: "Seu Perfil", subtitle: "Trabalho & Amor no ciclo" }
    ],
    [guide.latinTitle, guide.vedicTitle]
  );

  const wallpaperStories: WallpaperStoryItem[] = useMemo(() => {
    const folderUrls = getHouseWallpapers(Number(houseCode) || 11);
    return guide.archetypes.slice(0, 3).map((ar, idx) => ({
      id: `arch-wall-${houseCode}-${idx}`,
      archetypeIndex: idx,
      title: ar.name,
      subtitle: ar.subtitle,
      description: ar.description,
      imageUrl: folderUrls[idx]
    }));
  }, [guide.archetypes, houseCode]);

  const activeArchetype = guide.archetypes[pickedArch] || guide.archetypes[0];
  const activeTrap = guide.blindSpots[selectedTrap] || guide.blindSpots[0];
  const matchingShield =
    guide.shieldProtocol[selectedTrap % guide.shieldProtocol.length] || guide.shieldProtocol[0];

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: "#FFFDF9",
    border: "1px solid rgba(255, 255, 255, 0.96)",
    boxShadow: `0 18px 40px -28px ${envDark}48, 0 1px 2px rgba(11, 26, 51, 0.05)`
  };

  return (
    <div className="space-y-5 lg:space-y-8">
      {/* =====================================================================
          01 · ARQUIVO PROFUNDO (PASTA + GOOEYNAV + LEITURA)
          ===================================================================== */}
      <section className="rounded-[26px] p-5 lg:p-8 space-y-5" style={cardSurfaceStyle}>
        <header className="space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: envDark }}>
            01 · Arquivo Profundo · Casa {houseCode}
          </div>
          <h3
            className="v2-serif text-[24px] leading-[1.12] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            Tradição & Leitura de Perfil
          </h3>
          <p className="text-[13px] leading-[1.45] text-[#5B708E]">
            {guide.latinTitle} · {guide.vedicTitle}
          </p>
        </header>

        <div className="space-y-5 lg:space-y-0 lg:grid lg:grid-cols-12 lg:gap-8 lg:items-center">
          <div className="lg:col-span-5">
            <Folder
              label={`Arquivo · Casa ${houseCode}`}
              color={env}
              items={folderItems}
              activeId={activeFolderId}
              onSelect={(item) => {
                const idx = FOLDER_TABS.findIndex((t) => t.id === item.id);
                if (idx >= 0) setFolderTabIdx(idx);
              }}
              defaultOpen
              theme="light"
              showPills={false}
            />
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex justify-center lg:justify-start">
              <GooeyNav
                items={FOLDER_TABS.map((t) => ({ label: t.label }))}
                activeIndex={folderTabIdx}
                onChange={(idx) => setFolderTabIdx(idx)}
                theme="light"
                color={envDark}
                activeTextColor="#FFFDF9"
                colors={[env, "#E6A94C", envDark]}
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

            <AnimatePresence mode="wait">
              <motion.div
                key={activeFolderId}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="rounded-2xl p-4 lg:p-5 bg-[#0B1A33]/[0.03] border border-[#0B1A33]/[0.07]"
              >
                {activeFolderId === "origem" && (
                  <div className="space-y-2">
                    <div className="text-[10.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: envDark }}>
                      Tradição Helenística & Védica
                    </div>
                    <p className="text-[13.5px] lg:text-[14.5px] leading-[1.6] text-[#243A59]">{guide.intro}</p>
                  </div>
                )}

                {activeFolderId === "codigo" && (
                  <div className="space-y-2.5">
                    {guide.codeSummary.map((line, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-[13.5px] lg:text-[14px] leading-[1.58] text-[#243A59]">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: env }}
                        />
                        <span>{line}</span>
                      </div>
                    ))}
                  </div>
                )}

                {activeFolderId === "perfil" && genderProfile && (
                  <div className="space-y-3">
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1" style={{ color: envDark }}>
                        No Trabalho
                      </div>
                      <p className="text-[13.5px] lg:text-[14px] leading-[1.58] text-[#243A59]">{genderProfile.work}</p>
                    </div>
                    <div className="pt-3 border-t border-[#0B1A33]/[0.08]">
                      <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1" style={{ color: "#9E6E14" }}>
                        No Amor & Alianças
                      </div>
                      <p className="text-[13.5px] lg:text-[14px] leading-[1.58] text-[#243A59]">{genderProfile.love}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* =====================================================================
          02 · FORÇAS VIVAS (4 ARQUÉTIPOS EM LINHA NO DESKTOP, 2×2 NO MOBILE)
          ===================================================================== */}
      <section className="rounded-[26px] p-5 lg:p-8 space-y-4 lg:space-y-5" style={cardSurfaceStyle}>
        <header className="space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: envDark }}>
            02 · Forças Vivas · Escolha 1
          </div>
          <h3
            className="v2-serif text-[24px] lg:text-[28px] leading-[1.12] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            Qual Arquétipo Você Assume?
          </h3>
          <p className="text-[13px] lg:text-[14px] leading-[1.48] text-[#5B708E]">
            Quatro posturas para viver este ciclo. Escolha a que mais traduz o seu momento.
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {guide.archetypes.map((ar, idx) => {
            const active = idx === pickedArch;
            return (
              <button
                key={ar.name}
                type="button"
                data-desk-stagger
                onClick={() => {
                  setPickedArch(idx);
                  if (idx < wallpaperStories.length) setStoryIdx(idx);
                }}
                className="min-h-[82px] rounded-2xl p-3.5 text-left flex flex-col justify-between transition-all cursor-pointer active:scale-[0.98]"
                style={{
                  backgroundColor: active ? envDark : "#FFFFFF",
                  color: active ? "#FFFDF9" : "#0B1A33",
                  border: `1.5px solid ${active ? envDark : "rgba(11, 26, 51, 0.09)"}`,
                  boxShadow: active ? `0 12px 24px -14px ${envDark}` : "none"
                }}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className="text-[10px] font-extrabold uppercase tracking-[0.14em]"
                    style={{ color: active ? "#F5D993" : env }}
                  >
                    0{idx + 1}
                  </span>
                  {active && (
                    <span className="px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase bg-[#F5D993] text-[#0B1A33]">
                      Ativo
                    </span>
                  )}
                </div>
                <div
                  className="v2-serif text-[15px] leading-[1.18] mt-1.5"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  {ar.name}
                </div>
              </button>
            );
          })}
        </div>

        {activeArchetype && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeArchetype.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="rounded-2xl p-4"
              style={{
                backgroundColor: "rgba(245, 217, 147, 0.14)",
                border: "1px solid rgba(214, 155, 43, 0.32)"
              }}
            >
              <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#7A5207]">
                {activeArchetype.subtitle}
              </div>
              <p className="text-[13.5px] leading-[1.58] text-[#0B1A33] mt-1.5">
                {activeArchetype.description}
              </p>
            </motion.div>
          </AnimatePresence>
        )}
      </section>

      {/* =====================================================================
          03 · PLANO DE FUNDO NO CELULAR (STORY PLAYER 9:16 DEDICADO)
          ===================================================================== */}
      <section className="rounded-[26px] p-5 lg:p-8 space-y-5 md:space-y-0 md:grid md:grid-cols-12 md:gap-8 md:items-center" style={cardSurfaceStyle}>
        <header className="space-y-2 md:col-span-5">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: envDark }}>
            03 · Ancoragem Visual · 3 Modelos
          </div>
          <h3
            className="v2-serif text-[24px] lg:text-[28px] leading-[1.12] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            Seu Arquétipo na Tela do Celular
          </h3>
          <p className="text-[13px] lg:text-[14.5px] leading-[1.58] text-[#5B708E]">
            Três variações para sua tela de bloqueio, para levar o arquétipo do ciclo com você todos os dias.
          </p>
        </header>

        <div className="max-w-[310px] mx-auto w-full md:col-span-7">
        <WallpaperStoryPlayer
          stories={wallpaperStories}
          activeIndex={storyIdx}
          onChangeIndex={(next) => {
            setStoryIdx(next);
            if (next < guide.archetypes.length) setPickedArch(next);
          }}
          houseCode={houseCode}
          env={env}
          envDark={envDark}
        />
        </div>
      </section>

      {/* =====================================================================
          04 · SINAIS NO CICLO (GRID 2×2 EDITORIAL NA WEB, LISTA LIMPA NO MOBILE)
          ===================================================================== */}
      <section className="rounded-[26px] p-5 lg:p-8 space-y-4 lg:space-y-5" style={cardSurfaceStyle}>
        <header className="space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: envDark }}>
            04 · Sinais de Confirmação
          </div>
          <h3
            className="v2-serif text-[24px] lg:text-[28px] leading-[1.12] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            Como Saber Que Está Dando Certo?
          </h3>
          <p className="text-[13px] lg:text-[14px] leading-[1.52] text-[#5B708E]">
            {cityName
              ? `Quatro sinais práticos que mostram na rotina quando a energia da Casa ${houseCode} entra em movimento a partir de ${cityName}.`
              : `Quatro sinais práticos que mostram na rotina quando a energia da Casa ${houseCode} entra em movimento.`}
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
          {guide.activationSigns.map((sig, idx) => (
            <div
              key={sig.title}
              data-desk-stagger
              className="rounded-2xl p-4 lg:p-5 bg-[#0B1A33]/[0.028] border border-[#0B1A33]/[0.07] flex items-start gap-3.5"
            >
              <span
                className="v2-serif text-[20px] leading-none shrink-0 mt-0.5 tabular-nums"
                style={{ fontFamily: "'Marcellus', Georgia, serif", color: env }}
              >
                0{idx + 1}
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-[14.5px] font-bold text-[#0B1A33] leading-snug">
                  {sig.title}
                </div>
                <p className="text-[13px] leading-[1.54] text-[#435978]">
                  {sig.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* =====================================================================
          05 · BLINDAGEM ATIVA (4 RISCOS EM LINHA NA WEB + CARD UNIFICADO ARMADILHA → ESCUDO)
          ===================================================================== */}
      <section className="rounded-[26px] p-5 lg:p-8 space-y-4 lg:space-y-5" style={cardSurfaceStyle}>
        <header className="space-y-1">
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: envDark }}>
            05 · Blindagem Ativa
          </div>
          <h3
            className="v2-serif text-[24px] lg:text-[28px] leading-[1.12] text-[#0B1A33]"
            style={{ fontFamily: "'Marcellus', Georgia, serif" }}
          >
            Qual Risco Pode Te Atrapalhar?
          </h3>
          <p className="text-[13px] lg:text-[14px] leading-[1.48] text-[#5B708E]">
            Todo ciclo favorável tem seus excessos. Veja onde mora o tropeço e como se proteger.
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {guide.blindSpots.map((spot, idx) => {
            const active = idx === selectedTrap;
            return (
              <button
                key={spot.title}
                type="button"
                data-desk-stagger
                onClick={() => setSelectedTrap(idx)}
                className="min-h-[54px] rounded-2xl px-3 py-2.5 text-left flex items-center text-[12.5px] font-bold leading-snug transition-all cursor-pointer active:scale-[0.98]"
                style={{
                  backgroundColor: active ? "#0B1322" : "#FFFFFF",
                  color: active ? "#FFFDF9" : "#243A59",
                  border: `1.5px solid ${active ? "#0B1322" : "rgba(11, 26, 51, 0.09)"}`,
                  boxShadow: active ? "0 10px 20px -14px rgba(11, 19, 34, 0.7)" : "none"
                }}
              >
                {spot.title}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTrap.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="rounded-2xl overflow-hidden border border-[#0B1A33]/[0.1] grid grid-cols-1 md:grid-cols-2"
          >
            {/* Parte esquerda/superior: o risco */}
            <div className="p-4 lg:p-6 bg-[#FFFDF9] space-y-2 flex flex-col justify-center">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#BE123C]">
                <TriangleAlert className="w-3.5 h-3.5" />
                Armadilha · {activeTrap.title}
              </div>
              <p className="text-[13.5px] lg:text-[14.5px] leading-[1.58] text-[#243A59]">
                {activeTrap.text}
              </p>
            </div>

            {/* Parte direita/inferior integrada: a defesa */}
            {matchingShield && (
              <div
                className="p-4 lg:p-6 text-white space-y-2 flex flex-col justify-center border-t md:border-t-0 md:border-l border-[#F5D993]/30"
                style={{
                  background: `linear-gradient(155deg, ${envDark} 0%, #071226 100%)`
                }}
              >
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#F5D993]">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Escudo · {matchingShield.title}
                </div>
                <p className="text-[13.5px] lg:text-[14.5px] leading-[1.58] text-white/90">
                  {matchingShield.text}
                </p>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
};

export default SolarDeepLab;
