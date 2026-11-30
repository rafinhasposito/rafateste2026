import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AFFINITY_MATRIX_V2, LIFE_AREAS_V2, getHouseV2 } from "../data/housesV2";
import { HOUSES_SHOWCASE } from "@/data/housesShowcase";
import { houseThemes } from "@/data/houseThemes";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar } from "../components/V2Chrome";
import { CreditsStageV2 } from "../components/CreditsStageV2";
import SolarFocusArc from "../components/SolarFocusArc";
import "../v2.css";

export default function HouseV2() {
  const { houseId } = useParams<{ houseId: string }>();
  const { user, profile } = useAuth();
  const availableCredits = profile?.credits ?? 0;
  const h = getHouseV2(Number(houseId || 1));
  const showcase = HOUSES_SHOWCASE.find((item) => item.id === h.id) || HOUSES_SHOWCASE[0];
  const richTheme = houseThemes[h.id] || houseThemes[1];
  const envUrl = useMemo(() => getEnvelopeDataUrl(h), [h]);

  const [checked, setChecked] = useState<boolean[]>([true, false, false]);
  const [selectedFocus, setSelectedFocus] = useState(0);
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useEffect(() => {
    setChecked([true, false, false]);
    setSelectedFocus(0);
    window.scrollTo({ top: 0 });
    document.title = `Casa ${h.code} · ${h.title} — Protocolo Solar`;
  }, [h.id, h.code, h.title]);

  useEffect(() => {
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const count = checked.filter(Boolean).length;
  const feelStates = [
    { pct: 0, msg: `Toque nos sinais acima para medir sua sintonia com a Casa ${h.code}.` },
    { pct: 38, msg: `1 sinal marcado — a Casa ${h.code} já começou a falar com você.` },
    { pct: 74, msg: `2 sinais marcados — forte alinhamento com a energia da Casa ${h.code}.` },
    { pct: 98, msg: `98% de sintonia — a Casa ${h.code} é exatamente a virada pro seu próximo ano.` }
  ];
  const feel = feelStates[count];
  const scales = isMob ? [0.84, 1.0, 1.15, 1.28] : [0.84, 1.04, 1.24, 1.44];
  const lifts = [0, -10, -22, -34];
  const rots = [-6, -2, 3, 7];

  const sortedFocos = useMemo(() => {
    const scores = AFFINITY_MATRIX_V2[h.id] || AFFINITY_MATRIX_V2[1];
    return LIFE_AREAS_V2.map((area) => ({ ...area, score: scores[area.id] ?? 70 })).sort((a, b) => b.score - a.score);
  }, [h.id]);

  const activeFoco = sortedFocos[selectedFocus] || sortedFocos[0];
  const prevId = h.id === 1 ? 12 : h.id - 1;
  const nextId = h.id === 12 ? 1 : h.id + 1;

  return (
    <div className="v2-root">
      <V2TopNav activeTab="houses" backTo={{ label: "← 12 Casas", to: "/#colecao" }} />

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
                  CASA {h.code} · {h.cover}
                </span>
                <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.12em", opacity: 0.56 }}>
                  PS-{h.code} · 365D
                </span>
              </div>
              <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
                A ENERGIA DA CASA {h.code}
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
                  Consultar Casa {h.code} ({availableCredits} cr.) →
                </Link>
              ) : (
                <a className="v2-specular-btn" style={{ height: 50, padding: "0 24px", flex: isMob ? "1 1 100%" : undefined }} href="#planos">
                  Ativar Casa {h.code} ↓
                </a>
              )}
              <Link className="v2-pill-btn" style={{ height: 50, padding: "0 20px", display: isMob ? "none" : "inline-flex" }} to="/consulta-gratis">
                Consulta Grátis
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

      {/* ATO 2: TERMÔMETRO INTERATIVO "VOCÊ SENTE ISSO?" COM ENVELOPE SALTANDO PRA FORA */}
      <section id="sinais" style={{ padding: isMob ? "56px 20px" : "80px min(4vw, 56px)", background: "#F4EAE0", scrollMarginTop: 60 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
            Toque nos sinais que falam do seu momento
          </div>
          <h2 className="v2-serif" style={{ fontSize: "clamp(28px, 3.8vw, 48px)", lineHeight: 1.02, marginBottom: 24 }}>
            Você Sente Isso?
          </h2>

          <div
            className="v2-feel-shell"
            style={{ background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)` }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {h.signals.map((sig, idx) => {
                const on = checked[idx];
                return (
                  <button
                    key={sig.tag}
                    type="button"
                    onClick={() => setChecked((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      padding: "16px 18px",
                      borderRadius: 20,
                      border: `1.5px solid ${on ? h.env : "rgba(255,255,255,0.92)"}`,
                      background: on ? h.env : "rgba(255,255,255,0.92)",
                      color: on ? "#FFFFFF" : "#101622",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 220ms cubic-bezier(0.22, 1, 0.36, 1)"
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        fontSize: 12,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        background: on ? "rgba(255,255,255,0.16)" : `color-mix(in srgb, ${h.bg1} 55%, #FFFFFF)`,
                        color: on ? "#F5D993" : h.envDark,
                        flexShrink: 0,
                        fontVariantNumeric: "tabular-nums"
                      }}
                    >
                      0{idx + 1}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong style={{ display: "block", fontSize: 13.5, fontWeight: 800, letterSpacing: "0.04em", textTransform: "uppercase", marginBottom: 2 }}>
                        {sig.tag}
                      </strong>
                      <span style={{ fontSize: 13.5, opacity: 0.85, lineHeight: 1.32, display: "block" }}>{sig.line}</span>
                    </div>
                    <span
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: "50%",
                        display: "grid",
                        placeItems: "center",
                        fontWeight: 900,
                        background: on ? "#F5D993" : "rgba(16,22,34,0.06)",
                        color: on ? h.envDark : "#101622",
                        flexShrink: 0
                      }}
                    >
                      {on ? "✓" : "+"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              style={{
                borderRadius: 26,
                padding: isMob ? "24px 20px" : "30px 26px 26px",
                background: `linear-gradient(155deg, ${h.env} 0%, ${h.envDark} 100%)`,
                color: "#FFF8E6",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 18,
                minHeight: isMob ? 236 : 310,
                position: "relative",
                overflow: "visible",
                marginTop: isMob ? 16 : 0,
                boxShadow: "0 24px 52px -18px rgba(16,22,34,0.36)"
              }}
            >
              <div style={{ position: "relative" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", opacity: 0.78, marginBottom: 4 }}>
                  SINTONIA COM A CASA {h.code}
                </div>
                <div className="v2-serif" style={{ fontSize: isMob ? 50 : 64, lineHeight: 1, color: "#F5D993", fontVariantNumeric: "tabular-nums" }}>
                  {feel.pct}%
                </div>
                <img
                  src={envUrl}
                  alt={`Envelope Casa ${h.code}`}
                  style={{
                    position: "absolute",
                    right: isMob ? -2 : -4,
                    top: isMob ? -22 : -28,
                    height: isMob ? 118 : 154,
                    width: "auto",
                    zIndex: 6,
                    transformOrigin: "center bottom",
                    transform: `translateY(${lifts[count]}px) scale(${scales[count]}) rotate(${rots[count]}deg)`,
                    filter: count === 3 ? "drop-shadow(0 28px 36px rgba(245,217,147,0.45))" : "drop-shadow(0 22px 28px rgba(0,0,0,0.44))",
                    transition: "transform 460ms cubic-bezier(0.22, 1, 0.36, 1), filter 380ms ease"
                  }}
                />
              </div>
              <div>
                <div style={{ height: 7, borderRadius: 999, background: "rgba(255,255,255,0.16)", overflow: "hidden", marginBottom: 14 }}>
                  <div style={{ height: "100%", width: `${feel.pct}%`, background: "#F5D993", borderRadius: 999, transition: "width 420ms cubic-bezier(0.22, 1, 0.36, 1)" }} />
                </div>
                <p style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.4, color: "rgba(255,248,230,0.92)", maxWidth: "28ch" }}>
                  {feel.msg}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ATO 2.5: GUIA DECISÓRIO DA CASA — PARA QUEM É + NA PRÁTICA + ENERGIA DO ANO + PERFIS */}
      <section id="guia-pratico" style={{ padding: isMob ? "56px 20px" : "80px min(4vw, 56px)", background: "#FFFDF9", scrollMarginTop: 60 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: isMob ? 40 : 56 }}>
          {/* Bloco 1: Para quem é + Energia + Cidade */}
          <div>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
              Antes de decidir · Visão clara da Casa {h.code}
            </div>
            <h2 className="v2-serif" style={{ fontSize: "clamp(28px, 3.8vw, 48px)", lineHeight: 1.04, marginBottom: 24, color: "#101622" }}>
              Será que a Casa {h.code} é o melhor destino pro seu ano?
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 16 }}>
              <div style={{ padding: "24px 22px", borderRadius: 24, background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`, border: "1px solid rgba(16,22,34,0.08)" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                  01 · Para quem é
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.55, color: "#101622", fontWeight: 500 }}>
                  {showcase.profile}
                </p>
              </div>

              <div style={{ padding: "24px 22px", borderRadius: 24, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#384357", marginBottom: 8 }}>
                  02 · Foco do Ciclo
                </div>
                <p style={{ fontSize: 15, lineHeight: 1.55, color: "#1E293B" }}>
                  {showcase.cycleFocus}
                </p>
              </div>

              <div style={{ padding: "24px 22px", borderRadius: 24, background: "#101622", color: "#FFFDF9" }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993", marginBottom: 8 }}>
                  03 · Cidade Símbolo ({showcase.symbolCity.name})
                </div>
                <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,253,249,0.88)" }}>
                  Muda conforme sua hora e local de nascimento. Como referência arquetípica,{" "}
                  <strong style={{ color: "#FFFFFF" }}>{showcase.symbolCity.name}</strong> simboliza {showcase.symbolCity.reason}
                </p>
              </div>
            </div>
          </div>

          {/* Bloco 2: Como funciona na prática (3 cenas) */}
          <div style={{ padding: isMob ? "24px 18px" : "34px 32px", borderRadius: 28, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
            <div style={{ marginBottom: 22 }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 6 }}>
                Na Vida Real
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.08, color: "#101622" }}>
                Como a Casa {h.code} funciona na prática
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

          {/* Bloco 3: A Energia do Ano + 3 Movimentos + 3 Perfis Ideais */}
          <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1.05fr 0.95fr", gap: 24, alignItems: "start" }}>
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: h.envDark, marginBottom: 8 }}>
                O Que Muda Nos Próximos 12 Meses
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.12, color: "#101622", marginBottom: 14 }}>
                A Energia do Ano
              </h3>
              <p style={{ fontSize: 15.5, lineHeight: 1.58, color: "#1E293B", marginBottom: 20 }}>
                {richTheme.energyIntro}
              </p>

              <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid rgba(16,22,34,0.1)" }}>
                {richTheme.energyPoints.map((pt, i) => (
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
                Perfil Ideal · Casa {h.code}
              </div>
              <h3 className="v2-serif" style={{ fontSize: "clamp(22px, 2.6vw, 30px)", lineHeight: 1.12, color: "#101622", marginBottom: 16 }}>
                Para quem é a Casa {h.code}?
              </h3>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {richTheme.personas.map((persona, i) => (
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

      {/* ATO 3: OS 8 FOCOS DE VIDA INTERATIVOS (PRESERVANDO 01. SUA ESSÊNCIA / 02. SEU MÉTODO / 03. FASE ATUAL) */}
      <section id="focos" style={{ padding: isMob ? "56px 20px" : "80px min(4vw, 56px)", background: "#FFFFFF", scrollMarginTop: 60 }}>
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: h.envDark, opacity: 0.72, marginBottom: 8 }}>
            Toque em cada área da sua vida
          </div>
          <h2 className="v2-serif" style={{ fontSize: "clamp(28px, 3.8vw, 48px)", lineHeight: 1.02, marginBottom: 24 }}>
            Os 8 Focos Desta Casa
          </h2>

          <div className="v2-focos-grid">
            <div>
              <SolarFocusArc
                items={sortedFocos.map((f) => ({
                  id: f.id,
                  label: f.label,
                  score: f.score,
                  unlocked: true,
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
                city={`Casa ${h.code}`}
              />
            </div>

            <div
              style={{
                borderRadius: 26,
                padding: isMob ? "24px 20px" : "30px 28px",
                background: `linear-gradient(155deg, ${h.bg1} 0%, ${h.bg2} 100%)`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 18
              }}
            >
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", color: h.envDark, opacity: 0.75, marginBottom: 8 }}>
                  CASA {h.code} · AFINIDADE COM ESTE FOCO
                </div>
                <div className="v2-serif" style={{ fontSize: isMob ? 50 : 62, lineHeight: 1, color: h.envDark, marginBottom: 8 }}>
                  {activeFoco.score}%
                </div>
                <h3 style={{ fontSize: 22, fontWeight: 800, color: h.envDark, marginBottom: 10 }}>{activeFoco.label}</h3>
                <p style={{ fontSize: 15.5, lineHeight: 1.5, color: "rgba(16,22,34,0.84)" }}>{activeFoco.text}</p>
              </div>
              <div style={{ paddingTop: 14, borderTop: "1px solid rgba(16,22,34,0.12)", display: "grid", gap: 6, fontSize: 12.5, color: "rgba(16,22,34,0.78)" }}>
                <div><strong>01. Sua Essência</strong> — O tom do seu signo solar neste cenário.</div>
                <div><strong>02. Seu Método</strong> — Como seu Ascendente anual executa a virada.</div>
                <div><strong>03. Fase Atual</strong> — Calibrado para o momento da sua idade.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ATO 4: CRÉDITOS + NAVEGAÇÃO ENTRE CASAS */}
      <CreditsStageV2 id="planos" focusHouseId={h.id} initialPkg="3" />

      <div style={{ background: "#F4EAE0", padding: isMob ? "18px 20px 104px" : "22px min(4vw, 56px) 44px" }}>
        <div style={{ maxWidth: 1080, margin: "0 auto", display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
          <Link className="v2-pill-btn" to={`/casas/${prevId}`}>← Casa {String(prevId).padStart(2, "0")}</Link>
          <Link className="v2-pill-btn" to="/#colecao">Todas as 12</Link>
          <Link className="v2-pill-btn" to={`/casas/${nextId}`}>Casa {String(nextId).padStart(2, "0")} →</Link>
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
        .v2-feel-shell {
          border-radius: 30px;
          padding: 30px;
          display: grid;
          grid-template-columns: 1.08fr 0.92fr;
          gap: 28px;
          align-items: center;
          box-shadow: 0 28px 64px -22px rgba(16,22,34,0.16);
        }
        .v2-focos-grid {
          display: grid;
          grid-template-columns: 1.05fr 0.95fr;
          gap: 28px;
          align-items: stretch;
        }
        @media (max-width: 960px) {
          .v2-bp-card, .v2-feel-shell, .v2-focos-grid {
            grid-template-columns: 1fr;
          }
          .v2-bp-right { order: -1; padding: 14px; border-bottom: 2px dashed rgba(16,22,34,0.14); }
          .v2-bp-left { border-right: 0; padding: 20px; }
          .v2-feel-shell { padding: 20px; gap: 36px; border-radius: 26px; }
          .v2-focos-grid { gap: 18px; }
        }
      `}</style>
    </div>
  );
}
