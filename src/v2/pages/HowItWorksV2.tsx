import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Globe2, MapPin, Sparkles } from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useSolarScrollReveal } from "../components/SolarMotion";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import "../v2.css";

const SCENARIO_META = [
  { id: "sp", houseId: 4, coords: "23.55°S · 46.63°W", angleDeg: 112 },
  { id: "bue", houseId: 2, coords: "34.60°S · 58.38°W", angleDeg: 198 },
  { id: "lis", houseId: 10, coords: "38.72°N · 9.13°W", angleDeg: 296 }
];

export default function HowItWorksV2() {
  const [scenarioIdx, setScenarioIdx] = useState(1);
  const [openIdx, setOpenIdx] = useState<number>(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const { locale, ui, getHouseV2 } = useLocalizedData();
  const hw = ui.howItWorks;
  const fmt = formatUiTemplate;
  useSolarScrollReveal(rootRef);

  useEffect(() => {
    document.title = hw.pageTitle;
  }, [hw.pageTitle]);

  const scenarios = useMemo(
    () =>
      SCENARIO_META.map((meta, idx) => ({
        ...meta,
        city: hw.scenarios[idx]?.city || "",
        badge: hw.scenarios[idx]?.badge || "",
        highlight: hw.scenarios[idx]?.highlight || ""
      })),
    [hw.scenarios]
  );

  const active = scenarios[scenarioIdx] || scenarios[0];
  const house = getHouseV2(active.houseId);
  const envUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);

  return (
    <div className="v2-root" ref={rootRef}>
      <V2TopNav activeTab="guide" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "94px min(4vw, 56px) 92px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 36 }}>
          {/* HERO */}
          <header className="solar-hero-in" style={{ textAlign: "center", maxWidth: 740, margin: "0 auto" }}>
            <span
              style={{
                display: "inline-flex",
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.88)",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#101622",
                marginBottom: 14
              }}
            >
              {hw.eyebrow}
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 5vw, 54px)", lineHeight: 1.03, color: "#101622", marginBottom: 14 }}>
              {hw.title}
            </h1>
            <p style={{ fontSize: 16.5, lineHeight: 1.54, color: "#384357" }}>
              {hw.sub}
            </p>
          </header>

          {/* SIMULADOR INTERATIVO AO VIVO */}
          <section
            style={{
              borderRadius: 30,
              background: "#0B101B",
              color: "#FFF8E6",
              padding: "clamp(20px, 4vw, 38px)",
              boxShadow: "0 32px 72px -24px rgba(11,16,27,0.45)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 28,
              alignItems: "center"
            }}
          >
            {/* ESQUERDA: SELETOR DE COORDENADAS */}
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993", marginBottom: 8 }}>
                {hw.exampleBadge}
              </div>
              <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.08, marginBottom: 16 }}>
                {hw.question}
              </h2>

              <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                {scenarios.map((sc, i) => {
                  const scHouse = getHouseV2(sc.houseId);
                  const selected = i === scenarioIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioIdx(i)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "14px 16px",
                        borderRadius: 18,
                        border: `1.5px solid ${selected ? "#F5D993" : "rgba(255,255,255,0.12)"}`,
                        background: selected ? "rgba(245,217,147,0.12)" : "rgba(255,255,255,0.03)",
                        color: "#FFF8E6",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 220ms cubic-bezier(0.22, 1, 0.36, 1)"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                          <MapPin size={14} color="#F5D993" />
                          <strong style={{ fontSize: 15, fontWeight: 800 }}>{sc.city}</strong>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.1)",
                              color: "rgba(255,248,230,0.78)"
                            }}
                          >
                            {sc.badge}
                          </span>
                        </div>
                        <span style={{ fontSize: 12, color: "rgba(255,248,230,0.62)", fontVariantNumeric: "tabular-nums" }}>
                          {sc.coords}
                        </span>
                      </div>
                      <span
                        style={{
                          padding: "6px 12px",
                          borderRadius: 999,
                          background: scHouse.env,
                          color: "#FFF8E6",
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: "0.1em",
                          flexShrink: 0
                        }}
                      >
                        {ui.common.houseUpper} {scHouse.code}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,248,230,0.82)" }}>
                {active.highlight}
              </p>
            </div>

            {/* DIREITA: ORBITAL DIAL + VÍDEO ORBITAL DA TERRA + ENVELOPE DINÂMICO */}
            <div
              style={{
                borderRadius: 24,
                padding: "28px 20px",
                background: `radial-gradient(circle at 50% 35%, ${house.env}55 0%, rgba(11,16,27,0.92) 72%)`,
                border: "1px solid rgba(245,217,147,0.18)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                position: "relative",
                overflow: "hidden"
              }}
            >
              <video
                src="/bg-earth-web.mp4"
                poster="/assets/earth-blue.jpg"
                autoPlay
                muted
                loop
                playsInline
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: 0.28,
                  mixBlendMode: "screen",
                  pointerEvents: "none"
                }}
              />
              <div style={{ position: "relative", zIndex: 2, width: 220, height: 220, display: "grid", placeItems: "center", marginBottom: 16 }}>
                <svg
                  viewBox="0 0 220 220"
                  aria-hidden="true"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
                >
                  <circle cx="110" cy="110" r="98" fill="none" stroke="rgba(245,217,147,0.22)" strokeWidth="1.2" strokeDasharray="4 6" />
                  <circle cx="110" cy="110" r="76" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <g
                    style={{
                      transformOrigin: "110px 110px",
                      transform: `rotate(${active.angleDeg}deg)`,
                      transition: "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)"
                    }}
                  >
                    <line x1="110" y1="110" x2="110" y2="12" stroke="rgba(245,217,147,0.5)" strokeWidth="1.5" />
                    <circle cx="110" cy="12" r="7" fill="#F5D993" />
                    <circle cx="110" cy="12" r="14" fill="rgba(245,217,147,0.2)" />
                  </g>
                </svg>
                <img
                  src={envUrl}
                  alt={`${ui.common.houseWord} ${house.code} — ${house.cover}`}
                  style={{
                    height: 124,
                    width: "auto",
                    position: "relative",
                    zIndex: 2,
                    filter: "drop-shadow(0 18px 32px rgba(0,0,0,0.45))",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  }}
                />
              </div>

              <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993", marginBottom: 4 }}>
                {ui.common.houseUpper} {house.code} · {house.cover}
              </span>
              <div className="v2-serif" style={{ fontSize: 24, color: "#FFFFFF", marginBottom: 6 }}>
                {house.title}
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,248,230,0.72)" }}>
                {hw.swissLine}
              </div>
            </div>
          </section>

          {/* RADAR DE DISTÂNCIAS */}
          <section
            className="solar-reveal"
            style={{
              borderRadius: 28,
              background: "rgba(255,255,255,0.94)",
              padding: "clamp(22px, 3vw, 32px)",
              border: "1px solid rgba(16,22,34,0.08)",
              boxShadow: "0 20px 50px -24px rgba(16,22,34,0.12)"
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 4 }}>
                  {hw.noPassportEyebrow}
                </div>
                <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3.2vw, 34px)", color: "#101622" }}>
                  {hw.distanceTitle}
                </h2>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#384357" }}>
                <Compass size={15} color="#C9A227" />
                {hw.fixedCityRule}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {hw.distanceRings.map((item, idx) => (
                <div
                  key={item.ring}
                  style={{
                    borderRadius: 20,
                    padding: "18px 20px",
                    background: "#FAF6F0",
                    border: "1px solid rgba(16,22,34,0.07)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", color: "#8D6914" }}>
                      {item.ring}
                    </span>
                    {idx === 2 ? <Globe2 size={16} color="#8D6914" /> : <Sparkles size={15} color="#8D6914" />}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#101622", lineHeight: 1.25 }}>{item.tag}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.48, color: "#384357", margin: 0 }}>{item.example}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ ACORDEÃO COMPACTO */}
          <section style={{ background: "rgba(255,255,255,0.94)", borderRadius: 28, padding: "26px clamp(18px, 3vw, 34px)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
              {hw.faqEyebrow}
            </div>
            <h2 className="v2-serif" style={{ fontSize: 28, color: "#101622", marginBottom: 16 }}>
              {hw.faqTitle}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {hw.faqs.map((item, idx) => {
                const open = openIdx === idx;
                return (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 16,
                      border: "1px solid rgba(16,22,34,0.08)",
                      background: open ? "#FAF6F0" : "#FFFFFF",
                      overflow: "hidden"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(open ? -1 : idx)}
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        border: 0,
                        background: "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        textAlign: "left",
                        fontSize: 14.5,
                        fontWeight: 800,
                        color: "#101622",
                        cursor: "pointer"
                      }}
                    >
                      <span>{item.q}</span>
                      <span style={{ fontSize: 18, color: "#8D6914" }}>{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <div style={{ padding: "0 16px 14px", fontSize: 14, lineHeight: 1.54, color: "#384357" }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* CTA FINAL */}
          <section
            style={{
              borderRadius: 28,
              padding: "34px 24px",
              background: "radial-gradient(circle at 80% 20%, rgba(245,217,147,0.16) 0%, #0B101B 62%)",
              color: "#FFF8E6",
              textAlign: "center"
            }}
          >
            <h2 className="v2-serif" style={{ fontSize: "clamp(26px, 3.6vw, 38px)", marginBottom: 10 }}>
              {hw.finalTitle}
            </h2>
            <p style={{ fontSize: 15, color: "rgba(255,248,230,0.78)", maxWidth: "48ch", margin: "0 auto 22px" }}>
              {hw.finalSub}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
              <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold">
                {hw.finalCtaFree}
              </Link>
              <Link to="/consultar" className="v2-pill-btn" style={{ height: 54, padding: "0 22px" }}>
                {hw.finalCtaPlan}
              </Link>
            </div>
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
