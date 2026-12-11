import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useLocalizedData } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar } from "../components/V2Chrome";
import type { HouseV2 } from "../data/housesV2";
import "../v2.css";

type IdeaFilter = "all" | "a" | "b" | "c";
type DemoState = "unlocked" | "visitor";

/* ============================================================================
   MICRO-NAVEGAÇÃO 100% TIPOGRÁFICA (ZERO PÍLULA, ZERO BORDA, ZERO SOMBRA)
   Permite ir para Casa anterior, próxima ou abrir o popover das 12 Casas.
   ============================================================================ */
const EditorialHouseNav: React.FC<{
  house: HouseV2;
  allHouses: HouseV2[];
  onPickHouse: (id: number) => void;
  tone?: "light" | "dark";
  isMob: boolean;
}> = ({ house, allHouses, onPickHouse, tone = "light", isMob }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const prevId = house.id === 1 ? 12 : house.id - 1;
  const nextId = house.id === 12 ? 1 : house.id + 1;
  const prevCode = String(prevId).padStart(2, "0");
  const nextCode = String(nextId).padStart(2, "0");

  useEffect(() => {
    setOpen(false);
  }, [house.id]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const ink = tone === "dark" ? "rgba(255, 253, 249, 0.78)" : house.envDark;
  const inkStrong = tone === "dark" ? "#FFFDF9" : house.envDark;

  return (
    <div
      ref={wrapRef}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        width: "100%",
      }}
    >
      <button
        type="button"
        onClick={() => onPickHouse(prevId)}
        style={{
          background: "transparent",
          border: 0,
          padding: "6px 2px",
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          color: ink,
          opacity: 0.72,
          fontSize: isMob ? 12 : 12.5,
          fontWeight: 600,
          letterSpacing: "0.02em",
          cursor: "pointer",
        }}
      >
        <ChevronLeft size={14} />
        <span>Casa {prevCode}</span>
      </button>

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        style={{
          background: "transparent",
          border: 0,
          padding: "6px 8px",
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          color: inkStrong,
          fontSize: isMob ? 12 : 12.5,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          cursor: "pointer",
        }}
      >
        <span>Casa {house.code} de 12</span>
        <ChevronDown
          size={13}
          style={{
            opacity: 0.72,
            transform: open ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 160ms ease",
          }}
        />
      </button>

      <button
        type="button"
        onClick={() => onPickHouse(nextId)}
        style={{
          background: "transparent",
          border: 0,
          padding: "6px 2px",
          display: "inline-flex",
          alignItems: "center",
          gap: 4,
          color: ink,
          opacity: 0.72,
          fontSize: isMob ? 12 : 12.5,
          fontWeight: 600,
          letterSpacing: "0.02em",
          cursor: "pointer",
        }}
      >
        <span>Casa {nextCode}</span>
        <ChevronRight size={14} />
      </button>

      {open && (
        <div
          role="menu"
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: isMob ? "min(276px, calc(100vw - 36px))" : 412,
            padding: 12,
            borderRadius: 20,
            background: "rgba(255, 253, 249, 0.98)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            border: "1px solid rgba(16, 22, 34, 0.1)",
            boxShadow: "0 24px 56px -18px rgba(16, 22, 34, 0.3)",
            zIndex: 80,
          }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: isMob ? "1fr" : "minmax(0, 1fr) minmax(0, 1fr)",
              gap: isMob ? 2 : 5,
              maxHeight: isMob ? 280 : undefined,
              overflowY: isMob ? "auto" : undefined,
            }}
          >
            {allHouses.map((item) => {
              const cur = item.id === house.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onPickHouse(item.id);
                    setOpen(false);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 10px",
                    borderRadius: 11,
                    border: cur ? `1px solid ${item.env}44` : "1px solid transparent",
                    background: cur ? `${item.env}14` : "transparent",
                    color: "#101622",
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.env, flexShrink: 0 }} />
                  <span style={{ fontSize: 11, fontWeight: 800, opacity: 0.55, fontVariantNumeric: "tabular-nums" }}>
                    {item.code}
                  </span>
                  <span style={{ fontSize: 11.5, fontWeight: cur ? 800 : 600, flex: 1, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {item.cover}
                  </span>
                </button>
              );
            })}
          </div>
          <Link
            to="/#colecao"
            style={{
              display: "block",
              marginTop: 8,
              paddingTop: 8,
              borderTop: "1px solid rgba(16,22,34,0.08)",
              textAlign: "center",
              fontSize: 11.5,
              fontWeight: 800,
              color: house.envDark,
              textDecoration: "none",
            }}
          >
            Ver vitrine das 12 Casas →
          </Link>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   IDEIA A — "CAPA EDITORIAL ABERTA" (SEM CAIXA BRANCA · NÚMERO 11 MONUMENTAL)
   Zero pílulas, zero caixas dentro de caixas. Tipografia pura sobre o fundo da
   Casa + vídeo cinematográfico com o Envelope 3D pousado no canto.
   ============================================================================ */
const IdeaAEditorialOpen: React.FC<{
  house: HouseV2;
  allHouses: HouseV2[];
  envUrl: string;
  demoState: DemoState;
  isMob: boolean;
  onPickHouse: (id: number) => void;
}> = ({ house, allHouses, envUrl, demoState, isMob, onPickHouse }) => {
  const isUnlocked = demoState === "unlocked";

  return (
    <section
      data-idea="A"
      style={{
        background: `linear-gradient(155deg, ${house.bg1} 0%, ${house.bg2} 100%)`,
        padding: isMob ? "24px 20px 44px" : "36px min(4vw, 56px) 72px",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Barra 100% tipográfica (ZERO pílulas) */}
        <div style={{ marginBottom: isMob ? 24 : 42 }}>
          <EditorialHouseNav house={house} allHouses={allHouses} onPickHouse={onPickHouse} isMob={isMob} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMob ? "1fr" : "minmax(0, 0.94fr) minmax(0, 1.06fr)",
            gap: isMob ? 28 : 52,
            alignItems: "center",
          }}
        >
          {/* ESQUERDA: TIPOGRAFIA MONUMENTAL PURA — ZERO CAIXAS / ZERO PÍLULAS */}
          <div style={{ order: isMob ? 2 : 1, minWidth: 0 }}>
            {/* Lockup Arquitetônico do Número + Nome da Casa */}
            <div style={{ display: "flex", alignItems: "center", gap: isMob ? 14 : 20, marginBottom: isMob ? 18 : 22 }}>
              <div
                className="v2-serif"
                style={{
                  fontSize: isMob ? 64 : 88,
                  lineHeight: 0.84,
                  letterSpacing: "-0.04em",
                  color: house.envDark,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {house.code}
              </div>
              <div
                aria-hidden="true"
                style={{
                  width: 1.5,
                  height: isMob ? 42 : 56,
                  background: `${house.envDark}2E`,
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.24em",
                    textTransform: "uppercase",
                    color: house.env,
                    marginBottom: 4,
                  }}
                >
                  CASA {house.code}
                </div>
                <div
                  style={{
                    fontSize: isMob ? 13 : 14.5,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: house.envDark,
                  }}
                >
                  {house.cover}
                </div>
              </div>
            </div>

            {/* Título Editorial */}
            <h1
              className="v2-serif"
              style={{
                fontSize: isMob ? "clamp(28px, 7.6vw, 34px)" : "clamp(32px, 3.2vw, 44px)",
                lineHeight: 1.06,
                letterSpacing: "-0.02em",
                color: house.envDark,
                margin: "0 0 14px",
              }}
            >
              {house.title}
            </h1>

            {/* Descrição Real (substância de verdade, não só slogan) */}
            <p
              style={{
                fontSize: isMob ? 15 : 16.5,
                lineHeight: 1.62,
                color: "rgba(16, 22, 34, 0.82)",
                margin: "0 0 26px",
                maxWidth: "46ch",
              }}
            >
              {house.copy}
            </p>

            {/* 1 único CTA sólido + ação silenciosa sem underline */}
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: isMob ? 12 : 20 }}>
                {isUnlocked ? (
                  <>
                    <Link
                      to={`/previa-resultado/${house.id}`}
                      className="v2-specular-btn v2-specular-gold"
                      style={{ height: 52, padding: "0 26px", flex: isMob ? "1 1 100%" : undefined }}
                    >
                      Abrir meu dossiê salvo →
                    </Link>
                    <Link
                      to={`/consultar/casa/${house.id}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: house.envDark,
                        opacity: 0.76,
                        textDecoration: "none",
                        margin: isMob ? "0 auto" : undefined,
                      }}
                    >
                      <span>Simular outro ano</span>
                      <ArrowRight size={14} />
                    </Link>
                  </>
                ) : (
                  <Link
                    to={`/consultar/casa/${house.id}`}
                    className="v2-specular-btn"
                    style={{ height: 52, padding: "0 28px", flex: isMob ? "1 1 100%" : undefined }}
                  >
                    Descobrir minhas cidades da Casa {house.code} →
                  </Link>
                )}
              </div>

              {/* Metadado silencioso em texto puro (ZERO caixa bege!) */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: house.envDark,
                  opacity: 0.72,
                  justifyContent: isMob ? "center" : "flex-start",
                }}
              >
                {isUnlocked ? (
                  <>
                    <CheckCircle2 size={14} style={{ color: "#9A6E14", flexShrink: 0 }} />
                    <span>Desbloqueada no seu mapa · Ciclo 2026 · Nova York</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={13} style={{ color: house.env, flexShrink: 0 }} />
                    <span>85% de afinidade com seu Foco em Dinheiro · 365 dias de ciclo</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* DIREITA: PALCO DE VÍDEO LIMPO + ENVELOPE 3D POUSADO NO CANTO */}
          <div style={{ order: isMob ? 1 : 2, position: "relative", minWidth: 0 }}>
            <div
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: isMob ? "16 / 10" : "4 / 3",
                borderRadius: isMob ? 24 : 30,
                overflow: "hidden",
                background: house.envDark,
                boxShadow: `0 36px 76px -26px ${house.envDark}99`,
                border: "1px solid rgba(255,255,255,0.45)",
              }}
            >
              <img
                src={house.poster}
                alt=""
                aria-hidden="true"
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
              <video
                key={`a-${house.id}`}
                src={house.video}
                poster={house.poster}
                preload="auto"
                autoPlay
                muted
                loop
                playsInline
                style={{ position: "relative", zIndex: 1, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>

            {/* Envelope oficial da Casa pousado discretamente — conecta com a Home 3D */}
            {!isMob && (
              <img
                src={envUrl}
                alt={`Envelope Casa ${house.code}`}
                style={{
                  position: "absolute",
                  left: -24,
                  bottom: -18,
                  height: 124,
                  width: "auto",
                  filter: "drop-shadow(0 18px 28px rgba(10, 18, 36, 0.36))",
                  transform: "rotate(-6deg)",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   IDEIA B — "PALCO CINEMA FULL-BLEED" (ESTILO APPLE TV+ / TRAILER DE LUXO)
   O vídeo preenche o cartaz panorâmico inteiro; o número 11 gigante e a
   descrição brilham em alto contraste cinematográfico com o Envelope flutuando.
   ============================================================================ */
const IdeaBCinemaFullBleed: React.FC<{
  house: HouseV2;
  allHouses: HouseV2[];
  envUrl: string;
  demoState: DemoState;
  isMob: boolean;
  onPickHouse: (id: number) => void;
}> = ({ house, allHouses, envUrl, demoState, isMob, onPickHouse }) => {
  const isUnlocked = demoState === "unlocked";

  return (
    <section
      data-idea="B"
      style={{
        background: `linear-gradient(155deg, ${house.bg1} 0%, ${house.bg2} 100%)`,
        padding: isMob ? "20px 16px 40px" : "32px min(4vw, 56px) 68px",
      }}
    >
      <div style={{ maxWidth: 1140, margin: "0 auto" }}>
        {/* Barra 100% tipográfica fora do cartaz */}
        <div style={{ marginBottom: isMob ? 14 : 20, padding: "0 4px" }}>
          <EditorialHouseNav house={house} allHouses={allHouses} onPickHouse={onPickHouse} isMob={isMob} />
        </div>

        {/* Cartaz Cinema Panorâmico */}
        <div
          style={{
            position: "relative",
            width: "100%",
            minHeight: isMob ? 530 : 510,
            borderRadius: isMob ? 26 : 32,
            overflow: "hidden",
            background: house.envDark,
            boxShadow: `0 38px 84px -26px ${house.envDark}BB`,
            display: "flex",
            flexDirection: "column",
            justifyContent: isMob ? "flex-end" : "center",
          }}
        >
          {/* Poster instantâneo + Vídeo Full-Bleed */}
          <img
            src={house.poster}
            alt=""
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: isMob ? "center 24%" : "center center",
              display: "block",
            }}
          />
          <video
            key={`b-${house.id}`}
            src={house.video}
            poster={house.poster}
            preload="auto"
            autoPlay
            muted
            loop
            playsInline
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: isMob ? "center 24%" : "center center",
              display: "block",
            }}
          />

          {/* Gradiente cinematográfico na cor profunda da Casa */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              background: isMob
                ? `linear-gradient(180deg, rgba(6,12,24,0.05) 0%, ${house.envDark}55 34%, ${house.envDark}ED 66%, ${house.envDark} 100%)`
                : `linear-gradient(96deg, ${house.envDark}F2 0%, ${house.envDark}D6 34%, ${house.envDark}52 58%, transparent 82%)`,
            }}
          />

          {/* Conteúdo Editorial em Alto Contraste */}
          <div
            style={{
              position: "relative",
              zIndex: 2,
              padding: isMob ? "190px 22px 26px" : "52px 54px",
              maxWidth: isMob ? "100%" : 580,
              color: "#FFFDF9",
            }}
          >
            {/* Assinatura Casa 11 (Número protagonista em ouro quente + linha vertical + tema) */}
            <div style={{ display: "flex", alignItems: "center", gap: isMob ? 14 : 18, marginBottom: 16 }}>
              <span
                className="v2-serif"
                style={{
                  fontSize: isMob ? 56 : 74,
                  lineHeight: 0.84,
                  color: "#F5D993",
                  letterSpacing: "-0.04em",
                }}
              >
                {house.code}
              </span>
              <span
                aria-hidden="true"
                style={{
                  width: 1.5,
                  height: isMob ? 38 : 48,
                  background: "rgba(245, 217, 147, 0.36)",
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.24em", textTransform: "uppercase", color: "rgba(245,217,147,0.82)" }}>
                  CASA {house.code}
                </div>
                <div style={{ fontSize: 13.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#FFFDF9", marginTop: 3 }}>
                  {house.cover}
                </div>
              </div>
            </div>

            <h1
              className="v2-serif"
              style={{
                fontSize: isMob ? "clamp(28px, 7.6vw, 34px)" : "clamp(34px, 3.6vw, 48px)",
                lineHeight: 1.04,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                margin: "0 0 14px",
              }}
            >
              {house.title}
            </h1>

            <p
              style={{
                fontSize: isMob ? 14.5 : 16,
                lineHeight: 1.6,
                color: "rgba(255, 253, 249, 0.86)",
                margin: "0 0 26px",
                maxWidth: "46ch",
              }}
            >
              {house.copy}
            </p>

            {/* 1 CTA Dourado + ação fantasma silenciosa */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: isMob ? 12 : 20, marginBottom: 14 }}>
              {isUnlocked ? (
                <>
                  <Link
                    to={`/previa-resultado/${house.id}`}
                    className="v2-specular-btn v2-specular-gold"
                    style={{ height: 52, padding: "0 26px", flex: isMob ? "1 1 100%" : undefined }}
                  >
                    Abrir meu dossiê salvo →
                  </Link>
                  <Link
                    to={`/consultar/casa/${house.id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: "rgba(255, 253, 249, 0.78)",
                      textDecoration: "none",
                      margin: isMob ? "0 auto" : undefined,
                    }}
                  >
                    <span>Simular outro ano</span>
                    <ArrowRight size={14} />
                  </Link>
                </>
              ) : (
                <Link
                  to={`/consultar/casa/${house.id}`}
                  className="v2-specular-btn v2-specular-gold"
                  style={{ height: 52, padding: "0 28px", flex: isMob ? "1 1 100%" : undefined }}
                >
                  Descobrir minhas cidades da Casa {house.code} →
                </Link>
              )}
            </div>

            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                fontWeight: 600,
                color: "rgba(245, 217, 147, 0.88)",
              }}
            >
              {isUnlocked ? (
                <>
                  <CheckCircle2 size={13} />
                  <span>No seu mapa · Ciclo 2026 · Nova York</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>85% de afinidade com seu Foco em Dinheiro · 365 dias</span>
                </>
              )}
            </div>
          </div>

          {/* Envelope flutuante discreto no canto inferior direito (Desktop) */}
          {!isMob && (
            <img
              src={envUrl}
              alt={`Envelope Casa ${house.code}`}
              style={{
                position: "absolute",
                right: 36,
                bottom: 28,
                height: 136,
                width: "auto",
                zIndex: 3,
                filter: "drop-shadow(0 22px 34px rgba(0, 0, 0, 0.55))",
                transform: "rotate(5deg)",
                pointerEvents: "none",
              }}
            />
          )}
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   IDEIA C — "CARTÃO ARQUITETÔNICO LIMPO" (VÍDEO EDGE-TO-EDGE + ZERO PÍLULAS)
   Evolução suíça do cartão branco: remove todas as 3 pílulas, coloca o vídeo
   encostado de ponta a ponta (sem moldura dentro da moldura) e dá escala real
   ao número 11 + descrição completa.
   ============================================================================ */
const IdeaCArchitecturalSplit: React.FC<{
  house: HouseV2;
  allHouses: HouseV2[];
  demoState: DemoState;
  isMob: boolean;
  onPickHouse: (id: number) => void;
}> = ({ house, allHouses, demoState, isMob, onPickHouse }) => {
  const isUnlocked = demoState === "unlocked";

  return (
    <section
      data-idea="C"
      style={{
        background: `linear-gradient(155deg, ${house.bg1} 0%, ${house.bg2} 100%)`,
        padding: isMob ? "20px 16px 44px" : "32px min(4vw, 56px) 68px",
      }}
    >
      <div style={{ maxWidth: 1120, margin: "0 auto" }}>
        {/* Navegação editorial silenciosa fora do card */}
        <div style={{ marginBottom: isMob ? 14 : 18, padding: "0 4px" }}>
          <EditorialHouseNav house={house} allHouses={allHouses} onPickHouse={onPickHouse} isMob={isMob} />
        </div>

        <div
          style={{
            borderRadius: isMob ? 24 : 30,
            overflow: "hidden",
            background: "#FFFDF9",
            boxShadow: `0 34px 74px -26px ${house.envDark}44`,
            border: "1px solid rgba(255,255,255,0.92)",
            display: "grid",
            gridTemplateColumns: isMob ? "1fr" : "minmax(0, 0.96fr) minmax(0, 1.04fr)",
            minHeight: isMob ? undefined : 470,
          }}
        >
          {/* ESQUERDA: ZERO PÍLULAS, SÓ ESCALA E RESPIRO */}
          <div
            style={{
              order: isMob ? 2 : 1,
              padding: isMob ? "24px 22px 26px" : "42px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: 24,
              minWidth: 0,
            }}
          >
            <div>
              {/* Número monumental + Linha de assinatura limpa (sem pílula azul!) */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingBottom: 18, marginBottom: 20, borderBottom: `1px solid ${house.envDark}14` }}>
                <div style={{ display: "flex", alignItems: "center", gap: isMob ? 12 : 16 }}>
                  <span
                    className="v2-serif"
                    style={{
                      fontSize: isMob ? 54 : 68,
                      lineHeight: 0.82,
                      color: house.env,
                      letterSpacing: "-0.04em",
                    }}
                  >
                    {house.code}
                  </span>
                  <span
                    aria-hidden="true"
                    style={{
                      width: 1.5,
                      height: isMob ? 34 : 44,
                      background: `${house.envDark}24`,
                      flexShrink: 0,
                    }}
                  />
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(16,22,34,0.45)" }}>
                      CASA {house.code}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: house.envDark, marginTop: 2 }}>
                      {house.cover}
                    </div>
                  </div>
                </div>

                {isUnlocked && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#8A5806",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <CheckCircle2 size={13} />
                    <span>No mapa · 2026</span>
                  </span>
                )}
              </div>

              <h1
                className="v2-serif"
                style={{
                  fontSize: isMob ? "clamp(26px, 7vw, 32px)" : "clamp(28px, 2.8vw, 38px)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.02em",
                  color: house.envDark,
                  margin: "0 0 14px",
                }}
              >
                {house.title}
              </h1>

              <p
                style={{
                  fontSize: isMob ? 14.5 : 15.5,
                  lineHeight: 1.62,
                  color: "rgba(16, 22, 34, 0.78)",
                  margin: 0,
                  maxWidth: "44ch",
                }}
              >
                {house.copy}
              </p>
            </div>

            {/* 1 Único Botão Sólido */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: isMob ? 12 : 18 }}>
              {isUnlocked ? (
                <>
                  <Link
                    to={`/previa-resultado/${house.id}`}
                    className="v2-specular-btn v2-specular-gold"
                    style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }}
                  >
                    Abrir meu dossiê salvo →
                  </Link>
                  <Link
                    to={`/consultar/casa/${house.id}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      fontSize: 13,
                      fontWeight: 700,
                      color: house.envDark,
                      opacity: 0.7,
                      textDecoration: "none",
                      margin: isMob ? "0 auto" : undefined,
                    }}
                  >
                    <span>Simular outro ano</span>
                    <ArrowRight size={13} />
                  </Link>
                </>
              ) : (
                <Link
                  to={`/consultar/casa/${house.id}`}
                  className="v2-specular-btn"
                  style={{ height: 50, padding: "0 26px", flex: isMob ? "1 1 100%" : undefined }}
                >
                  Descobrir minhas cidades da Casa {house.code} →
                </Link>
              )}
            </div>
          </div>

          {/* DIREITA: VÍDEO EDGE-TO-EDGE SEM MOLDURA INTERNA SOBRANDO */}
          <div
            style={{
              order: isMob ? 1 : 2,
              position: "relative",
              minHeight: isMob ? 240 : 470,
              background: house.envDark,
            }}
          >
            <img
              src={house.poster}
              alt=""
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
            <video
              key={`c-${house.id}`}
              src={house.video}
              poster={house.poster}
              preload="auto"
              autoPlay
              muted
              loop
              playsInline
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: "auto 0 0 0",
                height: 92,
                background: "linear-gradient(0deg, rgba(6,12,24,0.68) 0%, transparent 100%)",
                pointerEvents: "none",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: 20,
                bottom: 16,
                fontSize: 11.5,
                fontWeight: 600,
                color: "rgba(255, 253, 249, 0.88)",
                letterSpacing: "0.04em",
              }}
            >
              ✦ {house.oneLiner}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/* ============================================================================
   PÁGINA DE LABORATÓRIO: /lab-casa-hero
   Permite comparar as 3 Ideias ao vivo, trocar entre as 12 Casas e alternar
   o estado "Desbloqueada no Mapa" × "Visitante", sem tocar em /casas/:id.
   ============================================================================ */
export default function LabHouseHeroV2() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { locale, housesV2, getHouseV2 } = useLocalizedData();
  const initialHouse = Math.min(12, Math.max(1, Number(searchParams.get("casa") || 11)));
  const [houseId, setHouseId] = useState(initialHouse);
  const [ideaFilter, setIdeaFilter] = useState<IdeaFilter>("all");
  const [demoState, setDemoState] = useState<DemoState>("unlocked");
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 860);

  const house = getHouseV2(houseId);
  const envUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);

  useEffect(() => {
    document.title = `Lab Hero · Casa ${house.code} | Protocolo Solar`;
    const onResize = () => setIsMob(window.innerWidth < 860);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [house.code]);

  const pickHouse = (id: number) => {
    setHouseId(id);
    const next = new URLSearchParams(searchParams);
    next.set("casa", String(id));
    setSearchParams(next, { replace: true });
  };

  return (
    <div
      className="v2-root"
      style={
        {
          "--v2-house-bg": house.bg1,
          "--v2-house-accent": house.env,
          background: "#0B101B",
        } as React.CSSProperties
      }
    >
      <V2TopNav activeTab="houses" />

      {/* PAINEL DE CONTROLE DO LAB (FIXO NO TOPO LOGO ABAIXO DA NAVBAR) */}
      <div
        style={{
          paddingTop: isMob ? 64 : 76,
          paddingBottom: 16,
          paddingLeft: isMob ? 14 : 28,
          paddingRight: isMob ? 14 : 28,
          background: "#0B101B",
          color: "#FFFDF9",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        <div
          style={{
            maxWidth: 1140,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#F5D993" }}>
                LABORATÓRIO DE DIREÇÃO · ATO 1 DE /CASAS/:ID
              </div>
              <div className="v2-serif" style={{ fontSize: isMob ? 19 : 23, color: "#FFFDF9", marginTop: 2 }}>
                3 Propostas de Hierarquia (Número + Descrição como Protagonistas)
              </div>
            </div>

            {/* Alternador de Estado: Já no Mapa vs Visitante */}
            <div
              style={{
                display: "inline-flex",
                padding: 3,
                borderRadius: 999,
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.14)",
              }}
            >
              {(
                [
                  { id: "unlocked", label: "Já no mapa (2026)" },
                  { id: "visitor", label: "Visitante novo" },
                ] as const
              ).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setDemoState(st.id)}
                  style={{
                    height: 30,
                    padding: "0 12px",
                    borderRadius: 999,
                    border: 0,
                    background: demoState === st.id ? "#F5D993" : "transparent",
                    color: demoState === st.id ? "#0B101B" : "rgba(255,253,249,0.75)",
                    fontSize: 11.5,
                    fontWeight: 800,
                    cursor: "pointer",
                  }}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Filtros de Ideia + Seletor Rápido das 12 Casas */}
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {(
                [
                  { id: "all", label: "Ver todas (A + B + C)" },
                  { id: "a", label: "Ideia A · Editorial Aberto" },
                  { id: "b", label: "Ideia B · Cinema Full-Bleed" },
                  { id: "c", label: "Ideia C · Cartão Limpo" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setIdeaFilter(tab.id)}
                  style={{
                    height: 32,
                    padding: "0 13px",
                    borderRadius: 999,
                    border: ideaFilter === tab.id ? "1px solid #F5D993" : "1px solid rgba(255,255,255,0.16)",
                    background: ideaFilter === tab.id ? "rgba(245,217,147,0.16)" : "transparent",
                    color: ideaFilter === tab.id ? "#F5D993" : "rgba(255,253,249,0.74)",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
              {housesV2.map((item) => {
                const active = item.id === houseId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => pickHouse(item.id)}
                    title={`Casa ${item.code} · ${item.cover}`}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      border: active ? "2px solid #F5D993" : "1px solid rgba(255,255,255,0.18)",
                      background: active ? item.env : "rgba(255,255,255,0.06)",
                      color: "#FFFDF9",
                      fontSize: 10.5,
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {item.code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ====================================================================
          VITRINE DAS 3 PROPOSTAS EM ESCALA REAL (100% INTERATIVAS)
          ==================================================================== */}
      <main style={{ paddingBottom: isMob ? 90 : 60 }}>
        {(ideaFilter === "all" || ideaFilter === "a") && (
          <div>
            <div style={{ background: "#111827", color: "#FFFDF9", padding: "12px 20px", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 12.5, letterSpacing: "0.08em", color: "#F5D993" }}>
                  IDEIA A · CAPA EDITORIAL ABERTA (ZERO CAIXA BRANCA · NÚMERO 11 MONUMENTAL + ENVELOPE)
                </strong>
                <span style={{ fontSize: 12, color: "rgba(255,253,249,0.68)" }}>
                  Respiro máximo, tipografia pura no fundo da Casa e vídeo protagonista
                </span>
              </div>
            </div>
            <IdeaAEditorialOpen
              house={house}
              allHouses={housesV2}
              envUrl={envUrl}
              demoState={demoState}
              isMob={isMob}
              onPickHouse={pickHouse}
            />
          </div>
        )}

        {(ideaFilter === "all" || ideaFilter === "b") && (
          <div>
            <div style={{ background: "#111827", color: "#FFFDF9", padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.12)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 12.5, letterSpacing: "0.08em", color: "#F5D993" }}>
                  IDEIA B · PALCO CINEMA FULL-BLEED (ESTILO APPLE TV+ · VÍDEO TOTAL + 11 EM OURO)
                </strong>
                <span style={{ fontSize: 12, color: "rgba(255,253,249,0.68)" }}>
                  Impacto emocional imediato — o vídeo vira o palco inteiro da Casa
                </span>
              </div>
            </div>
            <IdeaBCinemaFullBleed
              house={house}
              allHouses={housesV2}
              envUrl={envUrl}
              demoState={demoState}
              isMob={isMob}
              onPickHouse={pickHouse}
            />
          </div>
        )}

        {(ideaFilter === "all" || ideaFilter === "c") && (
          <div>
            <div style={{ background: "#111827", color: "#FFFDF9", padding: "12px 20px", borderTop: "1px solid rgba(255,255,255,0.12)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: 12.5, letterSpacing: "0.08em", color: "#F5D993" }}>
                  IDEIA C · CARTÃO ARQUITETÔNICO LIMPO (ZERO PÍLULAS · VÍDEO EDGE-TO-EDGE)
                </strong>
                <span style={{ fontSize: 12, color: "rgba(255,253,249,0.68)" }}>
                  Evolução suíça do cartão claro — sem bordas sobrando nem caixas dentro de caixas
                </span>
              </div>
            </div>
            <IdeaCArchitecturalSplit
              house={house}
              allHouses={housesV2}
              demoState={demoState}
              isMob={isMob}
              onPickHouse={pickHouse}
            />
          </div>
        )}
      </main>

      <V2IosTabBar activeTab="houses" />
    </div>
  );
}
