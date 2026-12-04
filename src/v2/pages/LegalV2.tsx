import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import GooeyNav from "../components/reactbits/GooeyNav";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useV2Ui } from "../i18n/useV2Ui";
import "../v2.css";

export default function LegalV2({ doc }: { doc: "terms" | "privacy" }) {
  const isTerms = doc === "terms";
  const navigate = useNavigate();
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
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 20 }}>
            <GooeyNav
              items={[
                { label: ui.chrome.footerTerms },
                { label: ui.chrome.footerPrivacy }
              ]}
              activeIndex={isTerms ? 0 : 1}
              onChange={(idx) => navigate(idx === 0 ? "/termos" : "/privacidade")}
              theme="light"
              color="#101622"
              activeTextColor="#FFFDF9"
              colors={["#101622", "#E6A94C", "#9A7214"]}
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
            <motion.article
              key={doc}
              initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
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
            </motion.article>
          </AnimatePresence>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
