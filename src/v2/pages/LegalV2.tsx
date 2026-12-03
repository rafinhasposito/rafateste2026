import { useEffect } from "react";
import { Link } from "react-router-dom";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useV2Ui } from "../i18n/useV2Ui";
import "../v2.css";

export default function LegalV2({ doc }: { doc: "terms" | "privacy" }) {
  const isTerms = doc === "terms";
  const { ui } = useV2Ui();

  useEffect(() => {
    document.title = isTerms ? ui.legal.termsPageTitle : ui.legal.privacyPageTitle;
  }, [isTerms, ui.legal.termsPageTitle, ui.legal.privacyPageTitle]);

  return (
    <div className="v2-root">
      <V2TopNav activeTab="home" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        className="v2-page-main"
        style={{
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: "102px 20px 96px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center"
        }}
      >
        <div style={{ width: "100%", maxWidth: 820 }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 20 }}>
            <Link
              to="/termos"
              className={`v2-pill-btn${isTerms ? " v2-pill-dark" : ""}`}
              style={{ height: 38, padding: "0 18px" }}
            >
              {ui.chrome.footerTerms}
            </Link>
            <Link
              to="/privacidade"
              className={`v2-pill-btn${!isTerms ? " v2-pill-dark" : ""}`}
              style={{ height: 38, padding: "0 18px" }}
            >
              {ui.chrome.footerPrivacy}
            </Link>
          </div>

          <article
            style={{
              background: "#FFFDF9",
              borderRadius: 28,
              border: "1px solid rgba(16,22,34,0.08)",
              padding: "clamp(28px, 4vw, 48px)",
              boxShadow: "0 24px 64px -26px rgba(16,22,34,0.16)",
              color: "#384357",
              lineHeight: 1.72,
              fontSize: 15.5
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#B88A1E", marginBottom: 10 }}>
              {ui.legal.eyebrow}
            </div>
            <h1 className="v2-serif" style={{ fontSize: "clamp(30px, 4vw, 44px)", lineHeight: 1.08, color: "#101622", marginBottom: 22 }}>
              {isTerms ? ui.legal.termsTitle : ui.legal.privacyTitle}
            </h1>

            {isTerms ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP1 }} />
                <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP2 }} />
                <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP3 }} />
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP1 }} />
                <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP2 }} />
                <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP3 }} />
              </div>
            )}
          </article>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
