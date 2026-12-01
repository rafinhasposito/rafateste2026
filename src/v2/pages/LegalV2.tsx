import { useEffect } from "react";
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

      <main style={{ background: "#F4EAE0", padding: "96px 20px 84px" }}>
        <article
          style={{
            maxWidth: 780,
            margin: "0 auto",
            background: "rgba(255,255,255,0.95)",
            borderRadius: 28,
            padding: "32px clamp(20px, 4vw, 40px)",
            boxShadow: "0 20px 54px -24px rgba(16,22,34,0.14)",
            color: "#384357",
            lineHeight: 1.65,
            fontSize: 15
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 8 }}>
            {ui.legal.eyebrow}
          </div>
          <h1 className="v2-serif" style={{ fontSize: "clamp(28px, 4vw, 42px)", color: "#101622", marginBottom: 20 }}>
            {isTerms ? ui.legal.termsTitle : ui.legal.privacyTitle}
          </h1>

          {isTerms ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP1 }} />
              <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP2 }} />
              <p dangerouslySetInnerHTML={{ __html: ui.legal.termsP3 }} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP1 }} />
              <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP2 }} />
              <p dangerouslySetInnerHTML={{ __html: ui.legal.privacyP3 }} />
            </div>
          )}
        </article>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
