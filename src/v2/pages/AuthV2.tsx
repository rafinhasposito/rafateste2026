import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";
import "../v2.css";

const AUTH_STAGE_COPY: Record<
  SupportedLocale,
  { badge: string; headline: string; sub: string; perks: [string, string, string] }
> = {
  pt: {
    badge: "✦ Passaporte Solar · 12 Casas",
    headline: "Seu mapa, suas cidades e seus créditos em um só lugar.",
    sub: "Reabra seus dossiês em qualquer aparelho, baixe o PDF A4 e compare destinos do seu próximo aniversário.",
    perks: ["Dossiês e PDF A4 salvos na nuvem", "Créditos sem prazo de validade", "Acesso imediato no celular e desktop"]
  },
  es: {
    badge: "✦ Pasaporte Solar · 12 Casas",
    headline: "Tu mapa, tus ciudades y tus créditos en un solo lugar.",
    sub: "Reabre tus dossiers en cualquier dispositivo, descarga el PDF A4 y compara destinos de tu próximo cumpleaños.",
    perks: ["Dossiers y PDF A4 guardados en la nube", "Créditos sin fecha de vencimiento", "Acceso inmediato en móvil y escritorio"]
  },
  en: {
    badge: "✦ Solar Passport · 12 Houses",
    headline: "Your chart, your cities, and your credits in one place.",
    sub: "Reopen your dossiers on any device, export your A4 PDF, and compare destinations for your next birthday.",
    perks: ["Dossiers & A4 PDFs saved in the cloud", "Credits never expire", "Instant access on mobile & desktop"]
  },
  fr: {
    badge: "✦ Passeport Solaire · 12 Maisons",
    headline: "Votre carte, vos villes et vos crédits au même endroit.",
    sub: "Rouvrez vos dossiers sur tout appareil, téléchargez le PDF A4 et comparez vos destinations d'anniversaire.",
    perks: ["Dossiers et PDF A4 sauvegardés", "Crédits sans date d'expiration", "Accès immédiat sur mobile et ordinateur"]
  },
  it: {
    badge: "✦ Passaporto Solare · 12 Case",
    headline: "La tua mappa, le tue città e i tuoi crediti in un unico posto.",
    sub: "Riapri i tuoi dossier su ogni dispositivo, scarica il PDF A4 e confronta le mete del tuo prossimo compleanno.",
    perks: ["Dossier e PDF A4 salvati nel cloud", "Crediti senza scadenza", "Accesso immediato su mobile e desktop"]
  }
};

export default function AuthV2() {
  const { user } = useAuth();
  const { locale, ui } = useV2Ui();
  const stageCopy = AUTH_STAGE_COPY[locale] || AUTH_STAGE_COPY.pt;
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && window.innerWidth >= 920);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 920);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const rawReturnTo = searchParams.get("returnTo");
  const safeReturnTo = rawReturnTo && rawReturnTo.startsWith("/") && !rawReturnTo.startsWith("//") ? rawReturnTo : "/perfil";

  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [name, setName] = useState(() => sessionStorage.getItem("ps_natal_name") || "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = ui.auth.pageTitle;
    if (user) navigate(safeReturnTo, { replace: true });
  }, [user, navigate, safeReturnTo, ui.auth.pageTitle]);

  const handleGoogleLogin = async () => {
    setError(null);
    setMessage(null);
    setGoogleLoading(true);
    try {
      sessionStorage.setItem("ps_auth_return_to", safeReturnTo);
      const { error: err } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth?returnTo=${encodeURIComponent(safeReturnTo)}`
        }
      });
      if (err) throw err;
    } catch (err: any) {
      setError(err?.message || ui.auth.errGoogle);
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (mode === "reset") {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/reset-password`
        });
        if (err) throw err;
        setMessage(ui.auth.msgResetSent);
        toast.success(ui.auth.toastResetSent);
      } else if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: name.trim() || ui.envelope.travelerTitle },
            emailRedirectTo: `${window.location.origin}${safeReturnTo}`
          }
        });
        if (err) throw err;
        toast.success(ui.auth.toastSignupSuccess);
        navigate(safeReturnTo, { replace: true });
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });
        if (err) throw err;
        toast.success(ui.auth.toastLoginSuccess);
        navigate(safeReturnTo, { replace: true });
      }
    } catch (err: any) {
      setError(err?.message || ui.auth.errAuthGeneric);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="v2-root">
      <V2TopNav activeTab="account" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          background: "linear-gradient(155deg, #F4EAE0 0%, #E9DAC9 100%)",
          padding: isDesktop ? "96px min(4vw, 56px) 84px" : "80px 18px 96px",
          display: "grid",
          placeItems: "center"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: isDesktop ? 1020 : 460,
            background: "#FFFDF9",
            border: "1px solid rgba(16,22,34,0.08)",
            borderRadius: 32,
            overflow: "hidden",
            boxShadow: "0 34px 80px -28px rgba(16,22,34,0.26)",
            display: "grid",
            gridTemplateColumns: isDesktop ? "1.05fr 1fr" : "1fr"
          }}
        >
          {/* PALCO CINEMA EDITORIAL ESQUERDO (DESKTOP) / BANNER COMPACTO (MOBILE) */}
          <div
            style={{
              position: "relative",
              background: "#0B101B",
              color: "#FFF8E6",
              padding: isDesktop ? "42px 38px" : "24px 22px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              minHeight: isDesktop ? 560 : 184,
              overflow: "hidden"
            }}
          >
            <video
              src="/assets/roma.mp4"
              poster="/images/abertura/roma.jpg"
              autoPlay
              muted
              loop
              playsInline
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.44
              }}
            />
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                background: "linear-gradient(180deg, rgba(11,16,27,0.48) 0%, rgba(11,16,27,0.72) 55%, rgba(11,16,27,0.96) 100%)"
              }}
            />
            <div style={{ position: "relative", zIndex: 2 }}>
              <span
                style={{
                  display: "inline-flex",
                  padding: "6px 13px",
                  borderRadius: 999,
                  background: "rgba(11,16,27,0.72)",
                  border: "1px solid rgba(245,217,147,0.38)",
                  color: "#F5D993",
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.15em",
                  textTransform: "uppercase"
                }}
              >
                {stageCopy.badge}
              </span>
            </div>

            <div style={{ position: "relative", zIndex: 2, marginTop: isDesktop ? 0 : 14 }}>
              <h2 className="v2-serif" style={{ fontSize: isDesktop ? 34 : 24, lineHeight: 1.08, color: "#FFFFFF", marginBottom: isDesktop ? 12 : 4 }}>
                {stageCopy.headline}
              </h2>
              {isDesktop && (
                <>
                  <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,248,230,0.8)", marginBottom: 22, maxWidth: "40ch" }}>
                    {stageCopy.sub}
                  </p>
                  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 9 }}>
                    {stageCopy.perks.map((perk) => (
                      <li key={perk} style={{ display: "flex", alignItems: "center", gap: 9, fontSize: 13.5, fontWeight: 600, color: "rgba(255,248,230,0.92)" }}>
                        <span style={{ color: "#F5D993", fontWeight: 900 }}>✦</span>
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          <div style={{ padding: isDesktop ? "38px 36px" : "26px 22px" }}>
          <div style={{ textAlign: isDesktop ? "left" : "center", marginBottom: 22 }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#B88A1E", marginBottom: 8 }}>
              {ui.auth.eyebrow}
            </div>
            <h1 className="v2-serif" style={{ fontSize: isDesktop ? 34 : 30, lineHeight: 1.06, color: "#101622", marginBottom: 6 }}>
              {mode === "login" ? ui.auth.titleLogin : mode === "signup" ? ui.auth.titleSignup : ui.auth.titleReset}
            </h1>
            <p style={{ fontSize: 14, color: "#384357" }}>
              {ui.auth.sub}
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              padding: 4,
              borderRadius: 999,
              background: "#FAF6F0",
              marginBottom: 20
            }}
          >
            <button
              type="button"
              onClick={() => setMode("login")}
              style={{
                height: 40,
                border: 0,
                borderRadius: 999,
                background: mode === "login" ? "#101622" : "transparent",
                color: mode === "login" ? "#FFF8E6" : "#101622",
                fontWeight: 800,
                fontSize: 13,
                cursor: "pointer"
              }}
            >
              {ui.auth.tabHaveAccount}
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              style={{
                height: 40,
                border: 0,
                borderRadius: 999,
                background: mode === "signup" ? "#101622" : "transparent",
                color: mode === "signup" ? "#FFF8E6" : "#101622",
                fontWeight: 800,
                fontSize: 13,
                cursor: "pointer"
              }}
            >
              {ui.auth.tabSignup}
            </button>
          </div>

          {mode !== "reset" && (
            <>
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                style={{
                  width: "100%",
                  height: 50,
                  borderRadius: 14,
                  border: "1.5px solid rgba(16,22,34,0.16)",
                  backgroundColor: "#FFFFFF",
                  color: "#101622",
                  fontSize: 14.5,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  cursor: "pointer",
                  boxShadow: "0 8px 20px -12px rgba(16,22,34,0.18)"
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>{googleLoading ? ui.auth.googleLoading : ui.auth.googleCta}</span>
              </button>

              <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "16px 0", color: "rgba(16,22,34,0.45)", fontSize: 11.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em" }}>
                <span style={{ flex: 1, height: 1, background: "rgba(16,22,34,0.12)" }} />
                <span>{ui.auth.orEmail}</span>
                <span style={{ flex: 1, height: 1, background: "rgba(16,22,34,0.12)" }} />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {mode === "signup" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="authName" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  {ui.auth.labelName}
                </label>
                <input
                  id="authName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={ui.auth.placeholderName}
                  required
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", backgroundColor: "#FFFDF9", color: "#0B1A33", fontSize: 16 }}
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="authEmail" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                {ui.auth.labelEmail}
              </label>
              <input
                id="authEmail"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={ui.auth.placeholderEmail}
                required
                style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", backgroundColor: "#FFFDF9", color: "#0B1A33", fontSize: 16 }}
              />
            </div>

            {mode !== "reset" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="authPass" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  {ui.auth.labelPassword}
                </label>
                <input
                  id="authPass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={ui.auth.placeholderPassword}
                  required
                  minLength={6}
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", backgroundColor: "#FFFDF9", color: "#0B1A33", fontSize: 16 }}
                />
              </div>
            )}

            {error && (
              <div style={{ padding: "11px 14px", borderRadius: 12, background: "#FEF2F2", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                {error}
              </div>
            )}
            {message && (
              <div style={{ padding: "11px 14px", borderRadius: 12, background: "#ECFDF5", color: "#065F46", fontSize: 13.5, fontWeight: 600 }}>
                {message}
              </div>
            )}

            <button type="submit" disabled={loading} className="v2-specular-btn" style={{ width: "100%", marginTop: 6 }}>
              {loading
                ? ui.auth.submitWaiting
                : mode === "login"
                  ? ui.auth.submitLogin
                  : mode === "signup"
                    ? ui.auth.submitSignup
                    : ui.auth.submitReset}
            </button>
          </form>

          <div style={{ marginTop: 18, textAlign: "center", display: "flex", flexDirection: "column", gap: 8 }}>
            {mode !== "reset" ? (
              <button
                type="button"
                onClick={() => setMode("reset")}
                style={{ background: "none", border: 0, color: "#384357", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
              >
                {ui.auth.forgotLink}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMode("login")}
                style={{ background: "none", border: 0, color: "#384357", fontSize: 13, fontWeight: 700, cursor: "pointer" }}
              >
                {ui.auth.backToLogin}
              </button>
            )}
            <Link to="/consulta-gratis" style={{ fontSize: 13, fontWeight: 800, color: "#101622", textDecoration: "none" }}>
              {ui.auth.preferFreeTest}
            </Link>
          </div>
          </div>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
}
