import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import type { SupportedLocale } from "@/lib/i18n";
import { useV2Ui } from "../i18n/useV2Ui";

interface QuickGuideCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  closeAria: string;
  steps: { num: string; title: string; desc: string }[];
  pathsHeading: string;
  paths: {
    to: string;
    icon: string;
    title: string;
    desc: string;
    badge?: string;
    highlight?: boolean;
  }[];
  fullPageCta: string;
}

const GUIDE_COPY: Record<SupportedLocale, QuickGuideCopy> = {
  pt: {
    eyebrow: "GUIA RÁPIDO · 30 SEGUNDOS",
    title: "Como o Protocolo Solar funciona",
    subtitle: "Sem labirinto: entenda a lógica em 3 pontos e escolha por onde quer começar.",
    closeAria: "Fechar guia rápido",
    steps: [
      {
        num: "01",
        title: "Seu aniversário define a Casa do ano",
        desc: "No instante exato do seu aniversário (Revolução Solar), a cidade onde você está define qual das 12 áreas ganha força nos próximos 365 dias.",
      },
      {
        num: "02",
        title: "Não precisa sair do país",
        desc: "Seu mapa calcula opções no Brasil e no mundo. Muitas vezes, mudar de cidade a poucas horas de distância já ativa outra Casa.",
      },
      {
        num: "03",
        title: "Cálculo astronômico real",
        desc: "Usamos Efemérides Suíças com sua data, hora e cidade natal — funciona mesmo se você não souber a hora exata.",
      },
    ],
    pathsHeading: "Por onde você quer começar?",
    paths: [
      {
        to: "/consulta-gratis",
        icon: "✦",
        title: "Testar grátis no meu passado",
        desc: "Coloque onde passou seu último aniversário e comprove se a Casa bate com o que você viveu.",
        badge: "GRÁTIS",
        highlight: true,
      },
      {
        to: "/consultar/cidade",
        icon: "◎",
        title: "Já tenho uma cidade em mente",
        desc: "Descubra qual das 12 Casas essa cidade ativa no seu próximo aniversário.",
      },
      {
        to: "/consultar/casa",
        icon: "◈",
        title: "Já sei qual Casa quero ativar",
        desc: "Escolha Dinheiro, Amor, Carreira ou outra área e veja suas cidades no mapa.",
      },
      {
        to: "/consultar/intencao",
        icon: "✧",
        title: "Não sei escolher — me guie",
        desc: "Diagnóstico de 15 segundos para descobrir qual Casa combina com o seu momento.",
      },
    ],
    fullPageCta: "Ver página completa “Como funciona” (vídeo + simulador) →",
  },
  es: {
    eyebrow: "GUÍA RÁPIDA · 30 SEGUNDOS",
    title: "Cómo funciona Protocolo Solar",
    subtitle: "Sin rodeos: entiende la lógica en 3 puntos y elige por dónde empezar.",
    closeAria: "Cerrar guía rápida",
    steps: [
      {
        num: "01",
        title: "Tu cumpleaños define la Casa del año",
        desc: "En el instante exacto de tu Revolución Solar, la ciudad donde estás define cuál de las 12 áreas lidera tus próximos 365 días.",
      },
      {
        num: "02",
        title: "No necesitas cruzar el planeta",
        desc: "Tu mapa calcula opciones cercanas e internacionales. Muchas veces una ciudad cercana ya cambia la Casa de tu año.",
      },
      {
        num: "03",
        title: "Cálculo astronómico real",
        desc: "Usamos Efemérides Suizas con tu fecha, hora y ciudad natal — funciona incluso si no sabes tu hora exacta.",
      },
    ],
    pathsHeading: "¿Por dónde quieres empezar?",
    paths: [
      {
        to: "/consulta-gratis",
        icon: "✦",
        title: "Probar gratis con mi pasado",
        desc: "Ingresa dónde pasaste tu último cumpleaños y comprueba si coincide con lo que viviste.",
        badge: "GRATIS",
        highlight: true,
      },
      {
        to: "/consultar/cidade",
        icon: "◎",
        title: "Ya tengo una ciudad en mente",
        desc: "Descubre cuál de las 12 Casas activa esa ciudad en tu próximo cumpleaños.",
      },
      {
        to: "/consultar/casa",
        icon: "◈",
        title: "Ya sé qué Casa quiero activar",
        desc: "Elige Dinero, Amor, Carrera u otra área y mira tus ciudades en el mapa.",
      },
      {
        to: "/consultar/intencao",
        icon: "✧",
        title: "No sé cuál elegir — guíame",
        desc: "Diagnóstico rápido de 15 segundos para encontrar la Casa ideal para tu momento.",
      },
    ],
    fullPageCta: "Ver página completa “Cómo funciona” (video + simulador) →",
  },
  en: {
    eyebrow: "QUICK GUIDE · 30 SECONDS",
    title: "How Protocolo Solar works",
    subtitle: "Zero guesswork: understand the logic in 3 steps and pick your starting point.",
    closeAria: "Close quick guide",
    steps: [
      {
        num: "01",
        title: "Your birthday sets the House of your year",
        desc: "At the exact moment of your Solar Return, the city you are in defines which of the 12 life Houses leads your next 365 days.",
      },
      {
        num: "02",
        title: "No need to fly across the globe",
        desc: "Your map calculates both nearby and global options. Often a city a few hours away already shifts your active House.",
      },
      {
        num: "03",
        title: "True astronomical calculation",
        desc: "Powered by Swiss Ephemeris using your birth date, time, and city — even if you don't know your exact birth time.",
      },
    ],
    pathsHeading: "Where would you like to start?",
    paths: [
      {
        to: "/consulta-gratis",
        icon: "✦",
        title: "Test my past year for free",
        desc: "Enter where you spent your last birthday and verify if the House matches what actually happened.",
        badge: "FREE",
        highlight: true,
      },
      {
        to: "/consultar/cidade",
        icon: "◎",
        title: "I already have a city in mind",
        desc: "See which of the 12 Solar Houses that city activates on your next birthday.",
      },
      {
        to: "/consultar/casa",
        icon: "◈",
        title: "I know which House I want",
        desc: "Pick Money, Love, Career, or any House and see your personalized cities.",
      },
      {
        to: "/consultar/intencao",
        icon: "✧",
        title: "Not sure — guide me by intention",
        desc: "15-second diagnostic to match your current life goal with the right House.",
      },
    ],
    fullPageCta: "Open full “How It Works” page (video + simulator) →",
  },
  fr: {
    eyebrow: "GUIDE RAPIDE · 30 SECONDES",
    title: "Comment fonctionne Protocolo Solar",
    subtitle: "Sans détour : comprenez la logique en 3 points et choisissez par où commencer.",
    closeAria: "Fermer le guide rapide",
    steps: [
      {
        num: "01",
        title: "Votre anniversaire définit la Maison de l'année",
        desc: "À l'instant exact de votre Révolution Solaire, la ville où vous êtes définit laquelle des 12 Maisons guide vos 365 prochains jours.",
      },
      {
        num: "02",
        title: "Pas besoin de traverser la planète",
        desc: "Votre carte calcule des options proches et internationales. Parfois quelques heures de route suffisent pour changer de Maison.",
      },
      {
        num: "03",
        title: "Calcul astronomique réel",
        desc: "Propulsé par les Éphémérides Suisses à partir de vos données natales — même sans connaître votre heure exacte.",
      },
    ],
    pathsHeading: "Par où souhaitez-vous commencer ?",
    paths: [
      {
        to: "/consulta-gratis",
        icon: "✦",
        title: "Tester gratuitement mon passé",
        desc: "Indiquez la ville de votre dernier anniversaire et vérifiez si la Maison correspond à votre année.",
        badge: "GRATUIT",
        highlight: true,
      },
      {
        to: "/consultar/cidade",
        icon: "◎",
        title: "J'ai déjà une ville en tête",
        desc: "Découvrez quelle Maison cette ville active pour votre prochain anniversaire.",
      },
      {
        to: "/consultar/casa",
        icon: "◈",
        title: "Je sais quelle Maison activer",
        desc: "Choisissez Finances, Amour, Carrière ou une autre Maison et voyez vos villes.",
      },
      {
        to: "/consultar/intencao",
        icon: "✧",
        title: "Je ne sais pas — guidez-moi",
        desc: "Diagnostic de 15 secondes pour trouver la Maison adaptée à votre intention.",
      },
    ],
    fullPageCta: "Voir la page complète « Comment ça marche » (vidéo + simulateur) →",
  },
  it: {
    eyebrow: "GUIDA RAPIDA · 30 SECONDI",
    title: "Come funziona Protocolo Solar",
    subtitle: "Senza giri: capisci la logica in 3 punti e scegli da dove iniziare.",
    closeAria: "Chiudi guida rapida",
    steps: [
      {
        num: "01",
        title: "Il tuo compleanno definisce la Casa dell'anno",
        desc: "Nell'istante esatto della Rivoluzione Solare, la città in cui ti trovi decide quale delle 12 Case guida i prossimi 365 giorni.",
      },
      {
        num: "02",
        title: "Non serve attraversare il mondo",
        desc: "La tua mappa calcola opzioni vicine e internazionali. Spesso basta spostarsi di poche ore per cambiare Casa.",
      },
      {
        num: "03",
        title: "Calcolo astronomico reale",
        desc: "Basato sulle Effemeridi Svizzere con i tuoi dati natali — funziona anche senza sapere l'ora esatta di nascita.",
      },
    ],
    pathsHeading: "Da dove vuoi iniziare?",
    paths: [
      {
        to: "/consulta-gratis",
        icon: "✦",
        title: "Prova gratis sul mio passato",
        desc: "Inserisci la città del tuo ultimo compleanno e verifica se la Casa corrisponde a ciò che hai vissuto.",
        badge: "GRATIS",
        highlight: true,
      },
      {
        to: "/consultar/cidade",
        icon: "◎",
        title: "Ho già una città in mente",
        desc: "Scopri quale delle 12 Case attiva quella città nel tuo prossimo compleanno.",
      },
      {
        to: "/consultar/casa",
        icon: "◈",
        title: "So già quale Casa attivare",
        desc: "Scegli Denaro, Amore, Carriera o un'altra Casa e scopri le tue città.",
      },
      {
        to: "/consultar/intencao",
        icon: "✧",
        title: "Non so scegliere — guidami",
        desc: "Diagnosi di 15 secondi per trovare la Casa ideale per il tuo momento.",
      },
    ],
    fullPageCta: "Apri la pagina completa “Come funziona” (video + simulatore) →",
  },
};

export function SolarQuickGuideModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { locale } = useV2Ui();
  const copy = GUIDE_COPY[locale] || GUIDE_COPY.pt;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="ps-guide-modal-root"
          role="dialog"
          aria-modal="true"
          aria-labelledby="psQuickGuideTitle"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1100,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(10, 14, 24, 0.56)",
              backdropFilter: "blur(10px)",
              WebkitBackdropFilter: "blur(10px)",
            }}
          />

          <motion.div
            className="ps-guide-modal-card"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 400, damping: 34, mass: 0.85 }}
            style={{
              position: "relative",
              zIndex: 1,
              width: "100%",
              maxWidth: 640,
              maxHeight: "min(88dvh, 760px)",
              overflowY: "auto",
              WebkitOverflowScrolling: "touch",
              borderRadius: 28,
              background: "#FAF6F0",
              color: "#101622",
              border: "1px solid rgba(16, 22, 34, 0.1)",
              boxShadow: "0 32px 80px -20px rgba(8, 12, 22, 0.48)",
              padding: "clamp(20px, 3vw, 30px)",
              fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif",
            }}
          >
            {/* Header */}
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14, marginBottom: 18 }}>
              <div>
                <div
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "#9C731A",
                    marginBottom: 6,
                  }}
                >
                  {copy.eyebrow}
                </div>
                <h2
                  id="psQuickGuideTitle"
                  style={{
                    margin: 0,
                    fontFamily: "'Marcellus', Georgia, serif",
                    fontSize: "clamp(22px, 3vw, 28px)",
                    lineHeight: 1.12,
                    color: "#101622",
                  }}
                >
                  {copy.title}
                </h2>
                <p style={{ margin: "6px 0 0", fontSize: 13.5, lineHeight: 1.45, color: "rgba(16, 22, 34, 0.72)" }}>
                  {copy.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={copy.closeAria}
                style={{
                  flexShrink: 0,
                  width: 36,
                  height: 36,
                  borderRadius: 999,
                  border: "1px solid rgba(16, 22, 34, 0.12)",
                  background: "#FFFFFF",
                  color: "#101622",
                  fontSize: 16,
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                ✕
              </button>
            </div>

            {/* 3-Step Visual Summary */}
            <div
              className="ps-guide-steps-grid"
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: 8,
                marginBottom: 16,
              }}
            >
              {copy.steps.map((s) => (
                <div
                  key={s.num}
                  className="ps-guide-step-card"
                  style={{
                    background: "#FFFFFF",
                    border: "1px solid rgba(16, 22, 34, 0.08)",
                    borderRadius: 16,
                    padding: "11px 13px",
                  }}
                >
                  <div
                    className="ps-guide-step-num"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 24,
                      height: 24,
                      borderRadius: 999,
                      background: "rgba(201, 162, 39, 0.14)",
                      color: "#8A6310",
                      fontSize: 11,
                      fontWeight: 800,
                      marginBottom: 7,
                      flexShrink: 0,
                    }}
                  >
                    {s.num}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.25, color: "#101622", marginBottom: 3 }}>
                      {s.title}
                    </div>
                    <div style={{ fontSize: 11.8, lineHeight: 1.4, color: "rgba(16, 22, 34, 0.7)" }}>{s.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Guided Compass — Direct Entry Points (Anti-Labyrinth) */}
            <div
              style={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "rgba(16, 22, 34, 0.56)",
                marginBottom: 10,
              }}
            >
              {copy.pathsHeading}
            </div>

            <div style={{ display: "grid", gap: 8, marginBottom: 16 }}>
              {copy.paths.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "13px 15px",
                    borderRadius: 16,
                    textDecoration: "none",
                    background: item.highlight ? "#101622" : "#FFFFFF",
                    color: item.highlight ? "#FAF6F0" : "#101622",
                    border: item.highlight
                      ? "1px solid rgba(230, 169, 76, 0.42)"
                      : "1px solid rgba(16, 22, 34, 0.09)",
                    boxShadow: item.highlight
                      ? "0 12px 26px -14px rgba(16, 22, 34, 0.55)"
                      : "0 2px 8px -6px rgba(16, 22, 34, 0.14)",
                    transition: "transform 160ms ease, border-color 160ms ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 11, minWidth: 0 }}>
                    <span
                      aria-hidden="true"
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 10,
                        flexShrink: 0,
                        display: "grid",
                        placeItems: "center",
                        fontSize: 14,
                        background: item.highlight ? "rgba(230, 169, 76, 0.18)" : "rgba(16, 22, 34, 0.06)",
                        color: item.highlight ? "#F5D993" : "#101622",
                      }}
                    >
                      {item.icon}
                    </span>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                        <span style={{ fontSize: 14, fontWeight: 800, lineHeight: 1.25 }}>{item.title}</span>
                        {item.badge && (
                          <span
                            style={{
                              padding: "2px 8px",
                              borderRadius: 999,
                              background: "linear-gradient(135deg, #F5D993, #E6A94C)",
                              color: "#101622",
                              fontSize: 9.5,
                              fontWeight: 900,
                              letterSpacing: "0.08em",
                            }}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <div
                        style={{
                          fontSize: 12.2,
                          lineHeight: 1.4,
                          marginTop: 2,
                          color: item.highlight ? "rgba(250, 246, 240, 0.78)" : "rgba(16, 22, 34, 0.68)",
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  </div>
                  <span
                    aria-hidden="true"
                    style={{
                      flexShrink: 0,
                      fontSize: 18,
                      fontWeight: 700,
                      color: item.highlight ? "#F5D993" : "rgba(16, 22, 34, 0.4)",
                    }}
                  >
                    →
                  </span>
                </Link>
              ))}
            </div>

            {/* Secondary Link to Full How It Works Page */}
            <div style={{ textAlign: "center", paddingTop: 4 }}>
              <Link
                to="/como-funciona"
                onClick={onClose}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#8A6310",
                  textDecoration: "underline",
                  textUnderlineOffset: "3px",
                }}
              >
                {copy.fullPageCta}
              </Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
