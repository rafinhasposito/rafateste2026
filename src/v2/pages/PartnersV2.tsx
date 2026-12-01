import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Link2, ShieldCheck, Wallet } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsAffiliate } from "@/hooks/useIsAffiliate";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useV2Ui } from "../i18n/useV2Ui";
import "../v2.css";

const PACKAGE_PRICES = [19.9, 49.9, 99.9];

export default function PartnersV2() {
  const { user } = useAuth();
  const { isAffiliate } = useIsAffiliate();
  const { ui, fmt } = useV2Ui();
  const navigate = useNavigate();

  const [selectedPkg, setSelectedPkg] = useState(1);
  const [referralsCount, setReferralsCount] = useState(20);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = ui.partners.pageTitle;
  }, [ui.partners.pageTitle]);

  const handleOpenPanel = () => {
    if (user) navigate("/afiliado");
    else navigate("/entrar?returnTo=/afiliado");
  };

  const packages = ui.partners.plans.map((p, idx) => ({
    ...p,
    price: PACKAGE_PRICES[idx] ?? 19.9
  }));
  const pkg = packages[selectedPkg] || packages[1];
  const monthlyCommission = pkg.price * 0.2 * referralsCount;

  return (
    <div className="v2-root">
      <V2TopNav activeTab="home" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "94px min(4vw, 56px) 92px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>
          <header
            style={{
              borderRadius: 32,
              overflow: "hidden",
              background: "linear-gradient(135deg, #0B101B 0%, #141E33 65%, #0B101B 100%)",
              border: "1px solid rgba(245,217,147,0.22)",
              boxShadow: "0 32px 72px -28px rgba(11,16,27,0.48)",
              color: "#FFF8E6",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              alignItems: "center"
            }}
          >
            <div style={{ padding: "clamp(28px, 4vw, 48px)", textAlign: "left" }}>
              <span
                style={{
                  display: "inline-flex",
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "rgba(245,217,147,0.12)",
                  border: "1px solid rgba(245,217,147,0.34)",
                  color: "#F5D993",
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  marginBottom: 16
                }}
              >
                {ui.partners.eyebrow}
              </span>
              <h1 className="v2-serif" style={{ fontSize: "clamp(30px, 4vw, 48px)", lineHeight: 1.05, marginBottom: 14, color: "#FFFFFF" }}>
                {ui.partners.headline}
              </h1>
              <p style={{ fontSize: 15.5, lineHeight: 1.56, color: "rgba(255,248,230,0.78)", maxWidth: "46ch", marginBottom: 24 }}>
                {ui.partners.sub}
              </p>
              <button type="button" className="v2-specular-btn v2-specular-gold" onClick={handleOpenPanel}>
                {isAffiliate ? ui.partners.ctaPartner : user ? ui.partners.ctaActivate : ui.partners.ctaLoginActivate}
              </button>
            </div>

            <div
              style={{
                position: "relative",
                minHeight: 360,
                height: "100%",
                alignSelf: "stretch",
                background: "#0B101B",
                overflow: "hidden"
              }}
            >
              <img
                src="/images/abertura/theo-midia-kit.png"
                alt={ui.partners.eyebrow}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "50% 15%",
                  display: "block"
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(90deg, #0B101B 0%, rgba(11,16,27,0.12) 24%, transparent 60%), linear-gradient(0deg, rgba(11,16,27,0.72) 0%, transparent 45%)"
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  left: 18,
                  right: 18,
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8
                }}
              >
                <span style={{ padding: "5px 12px", borderRadius: 999, background: "rgba(11,16,27,0.78)", border: "1px solid rgba(245,217,147,0.34)", backdropFilter: "blur(10px)", fontSize: 11, fontWeight: 800, color: "#F5D993" }}>
                  {ui.partners.simPixBalance}
                </span>
                <span style={{ padding: "5px 12px", borderRadius: 999, background: "rgba(11,16,27,0.78)", border: "1px solid rgba(255,255,255,0.16)", backdropFilter: "blur(10px)", fontSize: 11, fontWeight: 700, color: "#FFF8E6" }}>
                  {ui.partners.simLinkExample}
                </span>
              </div>
            </div>
          </header>

          {/* SIMULADOR INTERATIVO DE COMISSÃO 20% VIA PIX */}
          <section
            style={{
              borderRadius: 28,
              background: "rgba(255,255,255,0.95)",
              padding: "clamp(22px, 3.5vw, 34px)",
              boxShadow: "0 24px 60px -24px rgba(16,22,34,0.14)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 28,
              alignItems: "center"
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
                {ui.partners.simEyebrow}
              </div>
              <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 32px)", color: "#101622", marginBottom: 14 }}>
                {ui.partners.simTitle}
              </h2>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8, marginBottom: 18 }}>
                {packages.map((item, idx) => {
                  const active = idx === selectedPkg;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPkg(idx)}
                      style={{
                        padding: "10px 8px",
                        borderRadius: 16,
                        border: `1.5px solid ${active ? "#101622" : "rgba(16,22,34,0.12)"}`,
                        background: active ? "#101622" : "#FAF6F0",
                        color: active ? "#FFF8E6" : "#101622",
                        fontSize: 12.5,
                        fontWeight: 800,
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 2,
                        textAlign: "center"
                      }}
                    >
                      <span>{item.label}</span>
                      <span style={{ fontSize: 11.5, opacity: active ? 0.85 : 0.65, fontVariantNumeric: "tabular-nums" }}>
                        R$ {item.price.toFixed(2).replace(".", ",")}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, fontWeight: 800, color: "#384357", marginBottom: 8 }}>
                <span>{ui.partners.simReferralsLabel}</span>
                <span style={{ color: "#101622", fontVariantNumeric: "tabular-nums" }}>
                  {fmt(ui.partners.simSalesCount, { count: referralsCount })}
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={referralsCount}
                onChange={(e) => setReferralsCount(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#101622", cursor: "pointer" }}
              />
            </div>

            <div
              style={{
                borderRadius: 24,
                padding: "26px 24px",
                background: "linear-gradient(155deg, #101622 0%, #1C2942 100%)",
                color: "#FFF8E6",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14
              }}
            >
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                {ui.partners.simEstimatedPayout}
              </div>
              <div className="v2-serif" style={{ fontSize: "clamp(38px, 5vw, 52px)", lineHeight: 1, color: "#FFF8E6", fontVariantNumeric: "tabular-nums" }}>
                R$ {monthlyCommission.toFixed(2).replace(".", ",")}
              </div>
              <div style={{ fontSize: 13.5, color: "rgba(255,248,230,0.74)", lineHeight: 1.45 }}>
                {fmt(ui.partners.simSummary, {
                  count: referralsCount,
                  label: pkg.label,
                  perUnit: `R$ ${(pkg.price * 0.2).toFixed(2).replace(".", ",")}`
                })}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.12)", fontSize: 12, color: "rgba(255,248,230,0.8)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Link2 size={13} color="#F5D993" /> {ui.partners.simLinkExample}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Wallet size={13} color="#F5D993" /> {ui.partners.simPixBalance}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><ShieldCheck size={13} color="#F5D993" /> {ui.partners.simInformativeBadge}</span>
              </div>
            </div>
          </section>

          {/* 3 PASSOS HORIZONTAIS COMPACTOS */}
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            {ui.partners.steps.map((item) => (
              <div
                key={item.step}
                style={{
                  background: "rgba(255,255,255,0.92)",
                  borderRadius: 20,
                  padding: "18px 20px",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start"
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 900, color: "#C9A227", letterSpacing: "0.08em", paddingTop: 2 }}>{item.step}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", marginBottom: 4 }}>{item.title}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.48, color: "#384357", margin: 0 }}>{item.text}</p>
                </div>
              </div>
            ))}
          </section>

          {/* FAQ ACORDEÃO COMPACTO */}
          <section style={{ background: "rgba(255,255,255,0.94)", borderRadius: 24, padding: 24 }}>
            <h2 className="v2-serif" style={{ fontSize: 24, color: "#101622", marginBottom: 14 }}>{ui.partners.faqTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {ui.partners.faqs.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} style={{ borderRadius: 14, border: "1px solid rgba(16,22,34,0.08)", background: open ? "#FAF6F0" : "#FFFFFF" }}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : i)}
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        border: 0,
                        background: "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        textAlign: "left",
                        fontSize: 14.5,
                        fontWeight: 800,
                        color: "#101622",
                        cursor: "pointer"
                      }}
                    >
                      <span>{f.q}</span>
                      <span style={{ color: "#8D6914", fontSize: 18 }}>{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <div style={{ padding: "0 16px 14px", fontSize: 13.5, lineHeight: 1.52, color: "#384357" }}>
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" onClick={handleOpenPanel} className="v2-pill-btn">
                {ui.partners.goToPanelBtn} <ArrowRight size={14} />
              </button>
            </div>
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
