import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useV2Ui } from "@/v2/i18n/useV2Ui";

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
    <div className="min-h-[100dvh] flex items-center justify-center px-4 pt-20 pb-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl bg-[#08111F]/95 border border-[#C9A227]/30 backdrop-blur-xl p-7 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
      >
        <h1 className="font-ps-display text-2xl sm:text-3xl font-bold text-white text-center mb-1.5">{ui.resetPassword.title}</h1>
        <p className="font-ps-ui text-white/60 text-xs sm:text-sm text-center mb-8">{ui.resetPassword.subtitle}</p>
        {!ready ? (
          expired ? (
            <div className="flex flex-col items-center justify-center py-4 text-center space-y-4">
              <p className="text-amber-300 text-sm font-semibold">
                {ui.resetPassword.expiredTitle}
              </p>
              <p className="text-white/60 text-xs leading-relaxed">
                {ui.resetPassword.expiredSub}
              </p>
              <Link
                to="/entrar"
                className="w-full py-3.5 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] transition-all font-ps-ui text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center"
              >
                {ui.resetPassword.goToLogin}
              </Link>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6">
              <div className="w-6 h-6 border-2 border-[#C9A227]/30 border-t-[#C9A227] rounded-full animate-spin mb-3" />
              <p className="text-white/60 text-xs font-ps-ui uppercase tracking-widest">{ui.resetPassword.validatingLink}</p>
            </div>
          )
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="text-left">
              <label className="font-ps-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5DE98]/85 mb-1.5 block">{ui.resetPassword.labelPassword}</label>
              <input
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#040914]/90 border border-white/15 text-white px-4 py-3.5 rounded-xl focus:outline-none focus:border-[#C9A227] transition-all font-ps-ui text-base sm:text-sm placeholder:text-white/30"
              />
            </div>
            <div className="text-left">
              <label className="font-ps-ui text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F5DE98]/85 mb-1.5 block">{ui.resetPassword.labelConfirm}</label>
              <input
                type="password"
                required
                minLength={8}
                placeholder="••••••••"
                value={confirm}
                onChange={e => setConfirm(e.target.value)}
                className="w-full bg-[#040914]/90 border border-white/15 text-white px-4 py-3.5 rounded-xl focus:outline-none focus:border-[#C9A227] transition-all font-ps-ui text-base sm:text-sm placeholder:text-white/30"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full py-4 mt-3 rounded-xl bg-[#C9A227] hover:bg-[#E5C158] text-[#02050A] disabled:opacity-40 transition-all font-ps-ui text-xs uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 shadow-[0_10px_28px_rgba(201,162,39,0.28)]"
            >
              {busy ? <div className="w-4 h-4 border-2 border-[#02050A]/30 border-t-[#02050A] rounded-full animate-spin" /> : null}
              {busy ? ui.resetPassword.submitting : ui.resetPassword.submitBtn}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
};

export default ResetPassword;
