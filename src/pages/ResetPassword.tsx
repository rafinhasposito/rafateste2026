import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useV2Ui } from "@/v2/i18n/useV2Ui";
import { V2TopNav, V2IosTabBar, V2Footer } from "@/v2/components/V2Chrome";
import "@/v2/v2.css";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { ui } = useV2Ui();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    const hash = window.location.hash || "";
    const search = window.location.search || "";
    const hasRecoveryToken =
      hash.includes("access_token=") ||
      hash.includes("type=recovery") ||
      search.includes("code=") ||
      search.includes("token_hash=") ||
      search.includes("type=recovery");

    // Supabase places a recovery session in the hash; onAuthStateChange picks it up
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setReady(true);
        setExpired(false);
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        setReady(true);
      } else if (!hasRecoveryToken) {
        setExpired(true);
      }
    });

    const timer = window.setTimeout(() => {
      setReady((prev) => {
        if (!prev) setExpired(true);
        return prev;
      });
    }, hasRecoveryToken ? 4500 : 1200);

    return () => {
      subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) { toast.error(ui.resetPassword.errMismatch); return; }
    if (password.length < 8) { toast.error(ui.resetPassword.errShort); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success(ui.resetPassword.toastUpdated);
    navigate("/", { replace: true });
  };

  return (
    <div className="v2-root">
      <V2TopNav activeTab="account" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: "102px 20px 96px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center"
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            width: "100%",
            maxWidth: 460,
            borderRadius: 30,
            background: "#FFFDF9",
            border: "1px solid rgba(16,22,34,0.08)",
            padding: "36px clamp(22px, 4vw, 38px)",
            boxShadow: "0 26px 64px -26px rgba(16,22,34,0.22)"
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#B88A1E", marginBottom: 8 }}>
              {ui.auth.eyebrow}
            </div>
            <h1 className="v2-serif" style={{ fontSize: "clamp(28px, 3.6vw, 34px)", lineHeight: 1.08, color: "#101622", marginBottom: 8 }}>
              {ui.resetPassword.title}
            </h1>
            <p style={{ fontSize: 14, lineHeight: 1.55, color: "#54637F" }}>
              {ui.resetPassword.subtitle}
            </p>
          </div>

          {!ready ? (
            expired ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14, padding: "8px 0" }}>
                <div
                  style={{
                    width: "100%",
                    padding: "14px 16px",
                    borderRadius: 16,
                    background: "#FEF6E7",
                    border: "1px solid rgba(201,162,39,0.34)",
                    color: "#7A5208",
                    fontSize: 13.5,
                    fontWeight: 700
                  }}
                >
                  {ui.resetPassword.expiredTitle}
                </div>
                <p style={{ fontSize: 13.5, color: "#54637F", lineHeight: 1.55 }}>
                  {ui.resetPassword.expiredSub}
                </p>
                <Link
                  to="/entrar"
                  className="v2-specular-btn"
                  style={{ width: "100%", height: 50, fontSize: 14 }}
                >
                  {ui.resetPassword.goToLogin}
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "24px 0", gap: 12 }}>
                <div className="w-6 h-6 border-2 border-[#C9A227]/30 border-t-[#101622] rounded-full animate-spin" />
                <p style={{ fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#54637F" }}>
                  {ui.resetPassword.validatingLink}
                </p>
              </div>
            )
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#54637F", marginBottom: 6 }}>
                  {ui.resetPassword.labelPassword}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{
                    width: "100%",
                    height: 50,
                    padding: "0 16px",
                    borderRadius: 14,
                    border: "1.5px solid rgba(16,22,34,0.14)",
                    fontSize: 15,
                    outline: "none"
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#54637F", marginBottom: 6 }}>
                  {ui.resetPassword.labelConfirm}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  placeholder="••••••••"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  style={{
                    width: "100%",
                    height: 50,
                    padding: "0 16px",
                    borderRadius: 14,
                    border: "1.5px solid rgba(16,22,34,0.14)",
                    fontSize: 15,
                    outline: "none"
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="v2-specular-btn"
                style={{ width: "100%", height: 52, marginTop: 6, opacity: busy ? 0.65 : 1 }}
              >
                {busy ? ui.resetPassword.submitting : ui.resetPassword.submitBtn}
              </button>
            </form>
          )}
        </motion.div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
};

export default ResetPassword;
