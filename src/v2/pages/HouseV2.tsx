import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AFFINITY_MATRIX_V2 } from "../data/housesV2";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar } from "../components/V2Chrome";
import { CreditsStageV2 } from "../components/CreditsStageV2";
import { SolarFocusShowcase } from "../components/SolarFocusShowcase";
import { SolarSignalsMeter } from "../components/SolarSignalsMeter";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
import "../v2.css";

export default function HouseV2() {
  const rootRef = useRef<HTMLDivElement>(null);
  const { houseId } = useParams<{ houseId: string }>();
  const { user, profile } = useAuth();
  const { locale, ui, getHouseV2, housesShowcase, houseThemes, lifeAreasV2 } = useLocalizedData();
  const hp = ui.housePage;
  const fmt = formatUiTemplate;
  const availableCredits = profile?.credits ?? 0;
  const h = getHouseV2(Number(houseId || 1));
  const showcase = housesShowcase.find((item) => item.id === h.id) || housesShowcase[0];
  const richTheme = houseThemes[String(h.id)] || houseThemes["1"];
  const envUrl = useMemo(() => getEnvelopeDataUrl(h, locale), [h, locale]);

  const [selectedFocus, setSelectedFocus] = useState(0);
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useDesktopSolarChoreography(rootRef, h.code);

  useEffect(() => {
    setSelectedFocus(0);
    window.scrollTo({ top: 0 });
    document.title = fmt(hp.pageTitle, { code: h.code, title: h.title });
  }, [h.id, h.code, h.title, hp.pageTitle, fmt]);

  useEffect(() => {
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const sortedFocos = useMemo(() => {
    const scores = AFFINITY_MATRIX_V2[h.id] || AFFINITY_MATRIX_V2[1];
    return lifeAreasV2.map((area) => ({ ...area, score: scores[area.id] ?? 70 })).sort((a, b) => b.score - a.score);
  }, [h.id, lifeAreasV2]);

  const activeFoco = sortedFocos[selectedFocus] || sortedFocos[0];
  const prevId = h.id === 1 ? 12 : h.id - 1;
  const nextId = h.id === 12 ? 1 : h.id + 1;

  return (
    <div ref={rootRef} className="v2-root">
      {/* Barra solar dourada vinculada 1:1 ao scroll — exclusiva Desktop (>=1024px) */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left pointer-events-none"
        style={{
          transform: "scaleX(0)",
          background: `linear-gradient(90deg, ${h.env} 0%, #D69B2B 60%, #F5D993 100%)`
        }}
      />

      <V2TopNav activeTab="houses" backTo={{ label: hp.backLabel, to: "/#colecao" }} />

      {/* ATO 1: BOARDING PASS HERO COM VÍDEO REAL DA CASA */}
      <header
        style={{
          padding: isMob ? "76px 20px 36px" : "96px min(4vw, 56px) 64px",
          background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`
        }}
      >
        <div className="v2-bp-card">
          <div className="v2-bp-left">
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 18 }}>
                <span style={{ padding: "6px 13px", borderRadius: 999, background: h.env, color: "#FFF8E6", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em" }}>
                  {ui.common.houseUpper} {h.code} · {h.cover}
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", opacity: 0.56 }}>
                  PS-{h.code} · 365D
                </span>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
                {fmt(hp.energyEyebrow, { code: h.code })}
              </div>
              <h1 className="v2-serif" style={{ fontSize: "clamp(28px, 3.6vw, 44px)", lineHeight: 1.03, color: h.envDark, marginBottom: 14 }}>
                {h.title}
              </h1>
              <p style={{ fontSize: 15.5, lineHeight: 1.5, color: "rgba(16,22,34,0.8)", marginBottom: 24 }}>
                {h.oneLiner}
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {user && availableCredits > 0 ? (
                <Link
                  className="v2-specular-btn"
                  style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }}
                  to={`/consultar?mode=house&house=${h.id}`}
                >
                  {fmt(hp.consultNow, { code: h.code })}
                </Link>
              ) : (
                <a className="v2-specular-btn" style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }} href="#planos">
                  {fmt(hp.activateHouse, { code: h.code })}
                </a>
              )}
              <Link className="v2-pill-btn" style={{ height: 50, padding: "0 20px", display: isMob ? "none" : "inline-flex" }} to="/consulta-gratis">
                {ui.chrome.navFree}
              </Link>
            </div>
          </div>

          <div className="v2-bp-right">
            <div style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: isMob ? 16 : 20, overflow: "hidden", background: h.envDark, boxShadow: "0 22px 44px -14px rgba(16,22,34,0.24)" }}>
              <video
                key={h.id}
                src={h.video}
                poster={h.poster}
                autoPlay
                muted
                loop
                playsInline
                style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* ATO 2: TERMÔMETRO INTERATIVO */}
      <section
        id="sinais"
        style={{
          padding: isMob ? "56px 20px" : "80px min(4vw, 56px)",
          background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
          scrollMarginTop: 60
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <SolarSignalsMeter
            houseCode={h.code}
            houseCover={h.cover}
            accent={h.env}
            accentDark={h.envDark}
            signals={h.signals}
            envelopeUrl={envUrl}
            initialChecked={[true, false, false]}
            fullMatchMessage={fmt(hp.fullMatchMessage, { code: h.code })}
          />
        </div>
      </section>

      {/* ATO 2.5: GUIA DECISÓRIO DA CASA */}
      <section id="guia-pratico" style={{ padding: isMob ? "56px 20px" : "80px min(4vw, 56px)", background: "#FFFDF9", scrollMarginTop: 60 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: isMob ? 40 : 56 }}>
          {/* Bloco 1: Para quem é + Energia + Cidade */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
              {fmt(hp.beforeDecideEyebrow, { code: h.code })}
            </div>
            <h2 className="v2-serif" style={{ fontSize: "clamp(28px, 3.8vw, 48px)", lineHeight: 1.04, marginBottom: 24, color: "#101622" }}>
              {fmt(hp.beforeDecideTitle, { code: h.code })}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 16 }}>
              <div style={{ padding: "24px 22px", borderRadius: 24, background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`, border: "1px solid rgba(16,22,34,0.08)" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                  {hp.card1Label}
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.55, color: "#101622", fontWeight: 500 }}>
                  {showcase.profile}
                </p>
              </div>

              <div style={{ padding: "24px 22px", borderRadius: 24, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#384357", marginBottom: 8 }}>
                  {hp.card2Label}
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.55, color: "#1E293B" }}>
                  {showcase.cycleFocus}
                </p>
              </div>

              <div style={{ padding: "24px 22px", borderRadius: 24, background: "#101622", color: "#FFFDF9" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993", marginBottom: 8 }}>
                  {fmt(hp.card3Label, { city: showcase.symbolCity.name })}
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,253,249,0.88)" }}>
                  {hp.card3Prefix}{" "}
                  <strong style={{ color: "#FFFFFF" }}>{showcase.symbolCity.name}</strong> {hp.card3Verb} {showcase.symbolCity.reason}
                </p>
              </div>
            </div>
          </div>

          {/* Bloco 2: Como funciona na prática */}
          <div style={{ padding: isMob ? "24px 18px" : "34px 32px", borderRadius: 28, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
            <div style={{ marginBottom: 22 }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 6 }}>
                {hp.inPracticeEyebrow}
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.08, color: "#101622" }}>
                {fmt(hp.inPracticeTitle, { code: h.code })}
              </h3>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 14 }}>
              {showcase.inPractice.map((item, idx) => (
                <div
                  key={`${h.id}-prac-${idx}`}
                  style={{
                    padding: "20px 18px",
                    borderRadius: 20,
                    background: "#FFFFFF",
                    border: "1px solid rgba(16,22,34,0.08)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: h.bg1,
                      color: h.envDark,
                      fontSize: 11,
                      fontWeight: 800
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <h4 style={{ fontSize: 16, fontWeight: 800, color: "#101622", lineHeight: 1.25 }}>
                    {item.area}
                  </h4>
                  <p style={{ fontSize: 14, lineHeight: 1.55, color: "#384357" }}>
                    {item.example}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Bloco 3: A Energia do Ano + 3 Perfis Ideais */}
          <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1.05fr 0.95fr", gap: 24, alignItems: "start" }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                {hp.yearEnergyEyebrow}
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.12, color: "#101622", marginBottom: 14 }}>
                {hp.yearEnergyTitle}
              </h3>
              <p style={{ fontSize: 15.5, lineHeight: 1.58, color: "#1E293B", marginBottom: 20 }}>
                {richTheme.energyIntro}
              </p>

              <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(16,22,34,0.1)" }}>
                {richTheme.energyPoints.map((pt: { title: string; text: string }, i: number) => (
                  <div key={pt.title} style={{ display: "flex", gap: 16, padding: "18px 0", borderBottom: "1px solid rgba(16,22,34,0.1)" }}>
                    <span className="v2-serif" style={{ fontSize: 28, lineHeight: 1, color: h.env, opacity: 0.72, flexShrink: 0 }}>
                      0{i + 1}
                    </span>
                    <div>
                      <h4 style={{ fontSize: 16.5, fontWeight: 800, color: "#101622", marginBottom: 4 }}>{pt.title}</h4>
                      <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "#384357" }}>{pt.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ padding: isMob ? "22px 18px" : "28px 26px", borderRadius: 26, background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`, border: "1px solid rgba(16,22,34,0.08)" }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                {fmt(hp.idealProfileEyebrow, { code: h.code })}
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1.12, color: "#101622", marginBottom: 16 }}>
                {fmt(hp.idealProfileTitle, { code: h.code })}
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {richTheme.personas.map((persona: { text: string }, i: number) => (
                  <div
                    key={i}
                    style={{
                      padding: "16px 16px",
                      borderRadius: 18,
                      background: "rgba(255,255,255,0.92)",
                      border: "1px solid rgba(16,22,34,0.08)",
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 12
                    }}
                  >
                    <span
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: "50%",
                        background: h.env,
                        color: "#FFFDF9",
                        fontSize: 11.5,
                        fontWeight: 800,
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0
                      }}
                    >
                      0{i + 1}
                    </span>
                    <p style={{ fontSize: 14, lineHeight: 1.52, color: "#1E293B" }}>
                      {persona.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ATO 3: OS 8 FOCOS DE VIDA INTERATIVOS */}
      <section
        id="focos"
        style={{
          padding: isMob ? "56px 20px" : "80px min(4vw, 56px)",
          background: `linear-gradient(180deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
          scrollMarginTop: 60
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <SolarFocusShowcase
            eyebrow={fmt(hp.focusEyebrow, { code: h.code })}
            titleLead={fmt(hp.focusTitleLead, { code: h.code })}
            titleAccent={hp.focusTitleAccent}
            items={sortedFocos.map((f, idx) => ({
              id: f.id,
              label: f.label,
              score: f.score,
              unlocked: true,
              isTop: idx === 0,
              text: f.text
            }))}
            selectedId={activeFoco.id}
            onSelect={(focusId) => {
              const foundIdx = sortedFocos.findIndex((item) => item.id === focusId);
              if (foundIdx >= 0) setSelectedFocus(foundIdx);
            }}
            accent={h.env}
            accentDark={h.envDark}
            ticket={h.ticket}
            houseCode={h.code}
            contextTag={`${ui.common.houseWord} ${h.code}`}
            selectedLabel={activeFoco.label}
            selectedScore={activeFoco.score}
            selectedDescription={activeFoco.text}
            topItemId={sortedFocos[0]?.id}
            pillars={[
              { num: "01", title: hp.pillar1Title, desc: hp.pillar1Desc },
              { num: "02", title: hp.pillar2Title, desc: hp.pillar2Desc },
              { num: "03", title: hp.pillar3Title, desc: hp.pillar3Desc }
            ]}
          />
        </div>
      </section>

      {/* ATO 4: CRÉDITOS + NAVEGAÇÃO ENTRE CASAS */}
      <CreditsStageV2 id="planos" focusHouseId={h.id} initialPkg="3" />

      <div style={{ background: "#F4EAE0", padding: isMob ? "18px 20px 104px" : "22px min(4vw, 56px) 44px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <Link className="v2-pill-btn" to={`/casas/${prevId}`}>← {ui.common.houseWord} {String(prevId).padStart(2, "0")}</Link>
          <Link className="v2-pill-btn" to="/#colecao">{hp.all12Link}</Link>
          <Link className="v2-pill-btn" to={`/casas/${nextId}`}>{ui.common.houseWord} {String(nextId).padStart(2, "0")} →</Link>
        </div>
      </div>

      <V2IosTabBar activeTab="houses" />

      <style>{`
        .v2-bp-card {
          max-width: 1120px;
          margin: 0 auto;
          border-radius: 30px;
          background: rgba(255,255,255,0.92);
          border: 1.5px solid rgba(255,255,255,0.98);
          box-shadow: 0 32px 72px -24px rgba(16,22,34,0.2);
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          overflow: hidden;
        }
        .v2-bp-left {
          padding: 34px 32px;
          border-right: 2px dashed rgba(16,22,34,0.12);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .v2-bp-right {
          padding: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.36);
        }
        @media (max-width: 960px) {
          .v2-bp-card {
            grid-template-columns: 1fr;
          }
          .v2-bp-right { order: -1; padding: 14px; border-bottom: 2px dashed rgba(16,22,34,0.14); }
          .v2-bp-left { border-right: 0; padding: 20px; }
        }
      `}</style>
    </div>
  );
}
