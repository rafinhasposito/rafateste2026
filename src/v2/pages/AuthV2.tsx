import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useV2Ui } from "../i18n/useV2Ui";
import "../v2.css";

export default function AuthV2() {
  const { user } = useAuth();
  const { ui } = useV2Ui();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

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
          minHeight: "100svh",
          background: "linear-gradient(155deg, #F4EAE0 0%, #E9DAC9 100%)",
          padding: "96px 20px 84px",
          display: "grid",
          placeItems: "center"
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 460,
            background: "rgba(255,255,255,0.95)",
            border: "1.5px solid rgba(255,255,255,0.99)",
            borderRadius: 28,
            padding: "30px 24px",
            boxShadow: "0 30px 70px -24px rgba(16,22,34,0.22)"
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#C9A227", marginBottom: 8 }}>
              {ui.auth.eyebrow}
            </div>
            <h1 className="v2-serif" style={{ fontSize: 32, lineHeight: 1.06, color: "#101622", marginBottom: 6 }}>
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
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
}
