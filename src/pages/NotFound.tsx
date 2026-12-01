import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Compass } from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "@/v2/components/V2Chrome";
import { useV2Ui } from "@/v2/i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";
import "@/v2/v2.css";

const NF_COPY: Record<SupportedLocale, { eyebrow: string; title: string; body: string; ctaHome: string; ctaConsult: string }> = {
  pt: {
    eyebrow: "✦ Coordenada 404",
    title: "Rota não encontrada",
    body: "Este endereço não existe ou foi movido. Volte para o início do Protocolo Solar ou abra uma nova consulta.",
    ctaHome: "Voltar para o Início →",
    ctaConsult: "Explorar 12 Casas"
  },
  es: {
    eyebrow: "✦ Coordenada 404",
    title: "Ruta no encontrada",
    body: "Esta dirección no existe o fue movida. Vuelve al inicio de Protocolo Solar o inicia una nueva consulta.",
    ctaHome: "Volver al Inicio →",
    ctaConsult: "Explorar 12 Casas"
  },
  en: {
    eyebrow: "✦ Coordinate 404",
    title: "Route not found",
    body: "This page doesn't exist or has moved. Return to Protocolo Solar home or start a new Solar Return reading.",
    ctaHome: "Back to Home →",
    ctaConsult: "Explore 12 Houses"
  },
  fr: {
    eyebrow: "✦ Coordonnée 404",
    title: "Page introuvable",
    body: "Cette adresse n'existe pas ou a été déplacée. Revenez à l'accueil de Protocolo Solar ou lancez une consultation.",
    ctaHome: "Retour à l'accueil →",
    ctaConsult: "Explorer les 12 Maisons"
  },
  it: {
    eyebrow: "✦ Coordinata 404",
    title: "Pagina non trovata",
    body: "Questo indirizzo non esiste o è stato spostato. Torna alla home di Protocolo Solar o avvia una nuova lettura.",
    ctaHome: "Torna alla Home →",
    ctaConsult: "Esplora le 12 Case"
  }
};

const NotFound = () => {
  const location = useLocation();
  const { locale, ui } = useV2Ui();
  const c = NF_COPY[locale] || NF_COPY.pt;

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="v2-root">
      <V2TopNav activeTab="home" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: "108px 20px 96px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <div
          style={{
            maxWidth: 500,
            width: "100%",
            textAlign: "center",
            borderRadius: 32,
            background: "#FFFDF9",
            border: "1px solid rgba(16,22,34,0.08)",
            padding: "40px clamp(22px, 4vw, 44px)",
            boxShadow: "0 28px 68px -28px rgba(16,22,34,0.22)"
          }}
        >
          <div
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              background: "#0B101B",
              color: "#F5D993",
              display: "grid",
              placeItems: "center",
              margin: "0 auto 18px",
              boxShadow: "0 14px 28px -10px rgba(11,16,27,0.45)"
            }}
          >
            <Compass className="w-7 h-7" />
          </div>
          <p style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#B88A1E", marginBottom: 8 }}>
            {c.eyebrow}
          </p>
          <h1 className="v2-serif" style={{ fontSize: "clamp(30px, 4.2vw, 42px)", lineHeight: 1.06, color: "#101622", marginBottom: 12 }}>
            {c.title}
          </h1>
          <p style={{ fontSize: 15, lineHeight: 1.6, color: "#384357", marginBottom: 28 }}>
            {c.body}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
            <Link to="/" className="v2-specular-btn" style={{ height: 48, padding: "0 24px", fontSize: 14 }}>
              {c.ctaHome}
            </Link>
            <Link to="/consultar" className="v2-pill-btn" style={{ height: 48, padding: "0 20px", fontSize: 13.5 }}>
              {c.ctaConsult}
            </Link>
          </div>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
};

export default NotFound;
