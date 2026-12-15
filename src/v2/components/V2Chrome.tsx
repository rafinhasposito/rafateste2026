import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { LOCALE_OPTIONS, extractLocaleFromPath, useI18n, type SupportedLocale } from "@/lib/i18n";
import { useAuth } from "@/hooks/useAuth";
import { useV2Ui } from "../i18n/useV2Ui";
import { SolarCoin, formatCredits } from "./SolarCoin";
import "../v2.css";

export type V2Tab = "home" | "free" | "houses" | "credits" | "consult" | "account" | "guide";

interface V2ChromeProps {
  activeTab: V2Tab;
  backTo?: { label: string; to: string };
  forceMobile?: boolean;
}

export function V2TopNav({ activeTab, backTo, forceMobile = false }: V2ChromeProps) {
  const { locale, setLocale } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLocaleSwitch = (next: SupportedLocale) => {
    setLocale(next);
    const { locale: activePrefix, strippedPath } = extractLocaleFromPath(location.pathname);
    if (activePrefix) {
      const targetPath = `/${next}${strippedPath === "/" ? "" : strippedPath}`;
      navigate(`${targetPath}${location.search}${location.hash}`, { replace: true });
    }
  };
  const { user, profile } = useAuth();
  const { ui, fmt } = useV2Ui();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const BrandEl = (
    <Link className="v2-brand" to="/">
      <span className="v2-brand-mark" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="8.5" stroke="#C9A227" strokeWidth="1.4" />
          <path d="M12 4.5 Q12 12 19.5 12 Q12 12 12 19.5 Q12 12 4.5 12 Q12 12 12 4.5Z" fill="#C9A227" />
        </svg>
      </span>
      <span className="v2-brand-name">Protocolo Solar</span>
    </Link>
  );

  return (
    <nav
      className={`v2-nav${scrolled ? " scrolled" : ""}${forceMobile ? " v2-nav-mobile-preview" : ""}${backTo ? " has-back" : ""}`}
      aria-label={ui.chrome.topNavAria}
    >
      <div className="v2-nav-left">
        {backTo && (
          <Link className="v2-pill-btn v2-back-btn" to={backTo.to} aria-label={backTo.label} title={backTo.label}>
            <span className="v2-back-arrow" aria-hidden="true">←</span>
            <span className="v2-back-text">{backTo.label.replace(/^←\s*/, "")}</span>
          </Link>
        )}
        <div className={backTo ? "v2-brand-desktop" : undefined}>{BrandEl}</div>
      </div>

      {backTo && <div className="v2-brand-center">{BrandEl}</div>}

      <div className="v2-nav-center">
        <Link className={`v2-nav-link${activeTab === "home" ? " active" : ""}`} to="/">{ui.chrome.navHome}</Link>
        <Link className={`v2-nav-link${activeTab === "consult" ? " active" : ""}`} to="/consultar">{ui.chrome.navConsult}</Link>
        <Link className={`v2-nav-link${activeTab === "free" ? " active" : ""}`} to="/consulta-gratis">{ui.chrome.navFree}</Link>
        <Link className={`v2-nav-link${activeTab === "credits" ? " active" : ""}`} to="/creditos">{ui.chrome.navCredits}</Link>
        <Link className={`v2-nav-link${activeTab === "guide" ? " active" : ""}`} to="/como-funciona">{ui.chrome.footerHowItWorks}</Link>
      </div>

      <div className="v2-nav-right" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <select
          aria-label={ui.chrome.langAria}
          className="v2-lang-select"
          value={locale}
          onChange={(e) => handleLocaleSwitch(e.target.value as SupportedLocale)}
        >
          {LOCALE_OPTIONS.map((opt) => (
            <option key={opt.code} value={opt.code}>{opt.short}</option>
          ))}
        </select>

        {user ? (
          <Link
            className="v2-pill-btn v2-pill-dark v2-nav-account-desktop"
            to="/perfil"
            title={
              typeof profile?.credits === "number"
                ? fmt(ui.chrome.creditsAvailableTitle, { credits: formatCredits(profile.credits, locale) })
                : ui.chrome.navAccount
            }
          >
            <span>{ui.chrome.navAccount}</span>
            {typeof profile?.credits === "number" && (
              <>
                <span className="v2-nav-account-divider" aria-hidden="true" />
                <span className="v2-nav-credits-inline">
                  <SolarCoin size={14} />
                  <span>{profile.credits}</span>
                </span>
              </>
            )}
          </Link>
        ) : (
          <>
            <Link className={`v2-pill-btn${activeTab === "free" ? " v2-pill-dark" : " v2-nav-login-btn"}`} to="/entrar">
              {ui.chrome.navSignIn}
            </Link>
            {activeTab !== "free" && (
              <Link className="v2-pill-btn v2-pill-dark v2-nav-cta-desktop" to="/consulta-gratis">
                {ui.chrome.navFree}
              </Link>
            )}
          </>
        )}
      </div>
    </nav>
  );
}

export function V2IosTabBar({ activeTab, forceMobile = false }: { activeTab: V2Tab; forceMobile?: boolean }) {
  const { user, profile } = useAuth();
  const { ui, fmt, locale } = useV2Ui();
  const [menuOpen, setMenuOpen] = useState(false);
  const credits = profile?.credits ?? 0;
  const menuLabel = locale === "es" ? "Menú" : "Menu";

  const navNode = (
    <nav className={`v2-ios-tabbar${forceMobile ? " v2-ios-tabbar-force" : ""}`} aria-label={ui.chrome.bottomNavAria}>
        <Link className={activeTab === "home" ? "on" : ""} to="/">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
          </svg>
          <span>{ui.chrome.navHome}</span>
        </Link>
        <Link className={activeTab === "free" ? "on" : ""} to="/consulta-gratis">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>{ui.chrome.navFreeShort}</span>
        </Link>
        <Link className={activeTab === "consult" || activeTab === "houses" ? "on" : ""} to="/consultar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
          <span>{ui.chrome.navConsult}</span>
        </Link>
        {user ? (
          <Link className={activeTab === "account" || activeTab === "credits" ? "on" : ""} to="/perfil">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 20c0-3.5 3.6-6 8-6s8 2.5 8 6" />
            </svg>
            <span>{credits > 0 ? fmt(ui.chrome.navAccountWithCredits, { count: credits }) : ui.chrome.navMyData}</span>
          </Link>
        ) : (
          <Link className={activeTab === "credits" ? "on" : ""} to="/creditos">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <rect x="2" y="5" width="20" height="14" rx="2.5" />
              <path d="M2 10h20" />
            </svg>
            <span>{ui.chrome.navCredits}</span>
          </Link>
        )}
        <button
          type="button"
          className={menuOpen || activeTab === "guide" ? "on" : ""}
          onClick={() => setMenuOpen(true)}
          aria-expanded={menuOpen}
          aria-haspopup="dialog"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
            <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
            <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
            <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
          </svg>
          <span>{menuLabel}</span>
        </button>
    </nav>
  );

  return (
    <>
      {typeof document !== "undefined" ? createPortal(navNode, document.body) : navNode}
      <V2MenuSheet open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

export function V2MenuSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { ui, locale } = useV2Ui();
  const { setLocale } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSheetLocale = (next: SupportedLocale) => {
    setLocale(next);
    const { locale: activePrefix, strippedPath } = extractLocaleFromPath(location.pathname);
    if (activePrefix) {
      const targetPath = `/${next}${strippedPath === "/" ? "" : strippedPath}`;
      navigate(`${targetPath}${location.search}${location.hash}`, { replace: true });
    }
  };

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const sheetCopy = {
    pt: { title: "Explorar Protocolo Solar", g1: "Jornada Solar", g2: "Conta & Parceiros", g3: "Legal", close: "Fechar menu" },
    es: { title: "Explorar Protocolo Solar", g1: "Jornada Solar", g2: "Cuenta y Socios", g3: "Legal", close: "Cerrar menú" },
    en: { title: "Explore Protocolo Solar", g1: "Solar Journey", g2: "Account & Partners", g3: "Legal", close: "Close menu" },
    fr: { title: "Explorer Protocolo Solar", g1: "Parcours Solaire", g2: "Compte & Partenaires", g3: "Légal", close: "Fermer le menu" },
    it: { title: "Esplora Protocolo Solar", g1: "Percorso Solare", g2: "Account e Partner", g3: "Legale", close: "Chiudi menu" }
  }[locale] || { title: "Explorar Protocolo Solar", g1: "Jornada Solar", g2: "Conta & Parceiros", g3: "Legal", close: "Fechar menu" };

  const groups = [
    {
      title: sheetCopy.g1,
      items: [
        { to: "/consultar", label: ui.chrome.navConsult, icon: "✦" },
        { to: "/consulta-gratis", label: ui.chrome.navFree, icon: "◔" },
        { to: "/creditos", label: ui.chrome.navCredits, icon: "◎" },
        { to: "/como-funciona", label: ui.chrome.footerHowItWorks, icon: "◈" }
      ]
    },
    {
      title: sheetCopy.g2,
      items: [
        { to: "/perfil", label: ui.chrome.navAccount, icon: "◉" },
        { to: "/resgatar", label: ui.chrome.footerRedeem, icon: "✧" },
        { to: "/parceiros", label: ui.chrome.footerPartners, icon: "◇" }
      ]
    },
    {
      title: sheetCopy.g3,
      items: [
        { to: "/termos", label: ui.chrome.footerTerms, icon: "§" },
        { to: "/privacidade", label: ui.chrome.footerPrivacy, icon: "⛨" }
      ]
    }
  ];

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="v2-sheet-root" role="dialog" aria-modal="true" aria-label={sheetCopy.title}>
          <motion.div
            className="v2-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.div
            className="v2-sheet-panel"
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 420, damping: 38, mass: 0.9 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.06, bottom: 0.55 }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 90 || info.velocity.y > 420) {
                onClose();
              }
            }}
          >
            <div className="v2-sheet-handle" aria-hidden="true" />
            <div className="v2-sheet-head">
              <span className="v2-sheet-title">{sheetCopy.title}</span>
              <button
                type="button"
                className="v2-sheet-close"
                onClick={onClose}
                aria-label={sheetCopy.close}
              >
                ✕
              </button>
            </div>

            <div className="v2-sheet-body">
              {groups.map((g) => (
                <div key={g.title} className="v2-sheet-group">
                  <div className="v2-sheet-group-lbl">{g.title}</div>
                  <div className="v2-sheet-card">
                    {g.items.map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="v2-sheet-row"
                        onClick={onClose}
                      >
                        <span className="v2-sheet-row-left">
                          <span className="v2-sheet-row-ico" aria-hidden="true">{item.icon}</span>
                          <span>{item.label}</span>
                        </span>
                        <span className="v2-sheet-row-chev" aria-hidden="true">›</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}

              {/* Seletor de idioma compacto no Super Menu mobile */}
              <div className="v2-sheet-group">
                <div className="v2-sheet-group-lbl">
                  {locale === "en" ? "Language" : locale === "fr" ? "Langue" : locale === "it" ? "Lingua" : "Idioma"}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
                  {LOCALE_OPTIONS.map((opt) => {
                    const active = opt.code === locale;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          handleSheetLocale(opt.code as SupportedLocale);
                        }}
                        style={{
                          height: 36,
                          borderRadius: 10,
                          border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                          background: active ? "#101622" : "#FFFDF9",
                          color: active ? "#FFFDF9" : "#101622",
                          fontSize: 11.5,
                          fontWeight: 800,
                          cursor: "pointer"
                        }}
                      >
                        {opt.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}

export function V2Footer() {
  const { ui, fmt, locale } = useV2Ui();
  const [sheetOpen, setSheetOpen] = useState(false);

  const btnLabel = {
    pt: "Menu completo",
    es: "Menú completo",
    en: "Full menu",
    fr: "Menu complet",
    it: "Menu completo"
  }[locale] || "Menu completo";

  return (
    <>
      <footer
        className="v2-footer"
        style={{
          marginTop: "auto",
          background: "#0B101B",
          color: "rgba(255,248,230,0.76)",
          padding: "44px min(4vw, 56px) calc(96px + env(safe-area-inset-bottom, 0px))",
          borderTop: "1px solid rgba(245,217,147,0.14)"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <Link to="/" style={{ fontFamily: "'Marcellus', Georgia, serif", fontSize: 16, letterSpacing: "0.16em", textTransform: "uppercase", color: "#FFF8E6", textDecoration: "none" }}>
              ✦ Protocolo Solar
            </Link>

            {/* Desktop: linha horizontal limpa */}
            <div className="v2-footer-links-desktop" style={{ display: "flex", flexWrap: "wrap", gap: 16, fontSize: 13, fontWeight: 600 }}>
              <Link to="/consultar" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.navConsult}</Link>
              <Link to="/consulta-gratis" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.navFree}</Link>
              <Link to="/creditos" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.navCredits}</Link>
              <Link to="/resgatar" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.footerRedeem}</Link>
              <Link to="/como-funciona" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.footerHowItWorks}</Link>
              <Link to="/parceiros" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.footerPartners}</Link>
              <Link to="/perfil" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.navAccount}</Link>
              <Link to="/termos" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.footerTerms}</Link>
              <Link to="/privacidade" style={{ color: "inherit", textDecoration: "none" }}>{ui.chrome.footerPrivacy}</Link>
            </div>

            {/* Mobile: botão único que abre Bottom Sheet estilo Apple */}
            <button
              type="button"
              className="v2-footer-menu-mobile-btn"
              onClick={() => setSheetOpen(true)}
              aria-expanded={sheetOpen}
              aria-haspopup="dialog"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
              <span>{btnLabel}</span>
            </button>
          </div>
          <div style={{ fontSize: 12, color: "rgba(255,248,230,0.48)", lineHeight: 1.55 }}>
            {fmt(ui.chrome.footerCopyright, { year: new Date().getFullYear() })}
          </div>
        </div>
      </footer>

      <V2MenuSheet open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
