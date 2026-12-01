import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import CityAutocomplete from "@/components/CityAutocomplete";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useIsAffiliate } from "@/hooks/useIsAffiliate";
import { supabase } from "@/integrations/supabase/client";
import { normalizeBirthTime } from "@/lib/astro";
import { getUnlockedHousesList } from "@/lib/consultationUnlocks";
import { getDateLocaleTag } from "@/lib/astroI18n";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import type { V2UiMessages } from "../i18n/v2UiPt";
import type { HouseV2 } from "../data/housesV2";
import { SolarIdentityPhotoCard, type SolarCardStyleId } from "../components/SolarIdentityPhotoCard";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import "../v2.css";

interface ConsultRow {
  id: string;
  name: string;
  year: string;
  mode: string;
  goal: number | null;
  origin: string | null;
  houses_unlocked?: number | null;
  unlocked_houses?: number[] | null;
  result?: any;
  created_at: string;
}

function asCleanCityText(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "object") {
    const o = val as Record<string, unknown>;
    const c = typeof o.city === "string" ? o.city.trim() : "";
    const country = typeof o.country === "string" ? o.country.trim() : "";
    if (c && country && !c.toLowerCase().includes(country.toLowerCase())) return `${c}, ${country}`;
    if (c) return c;
    if (typeof o.display_name === "string") return o.display_name.trim();
    if (typeof o.name === "string") return o.name.trim();
  }
  return "";
}

function normalizeCityLabel(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  const parts = clean.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return `${parts[0]}, ${parts[parts.length - 1]}`;
  }
  return parts.join(", ");
}

function parseResultJson(raw: unknown): Record<string, any> | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return p && typeof p === "object" ? p : null;
    } catch {
      return null;
    }
  }
  return typeof raw === "object" ? (raw as Record<string, any>) : null;
}

function getConsultCardMeta(row: ConsultRow, getHouseV2: (id: number) => HouseV2, ui: V2UiMessages) {
  const fmt = formatUiTemplate;
  const targetHouse = Math.min(12, Math.max(1, Number(row.goal) || 1));
  const house = getHouseV2(targetHouse);
  const resObj = parseResultJson(row.result);
  const bucket = resObj?.results?.[String(targetHouse)] || resObj?.results?.[targetHouse];

  const revealedCity = normalizeCityLabel(
    asCleanCityText(resObj?.chosen_city) ||
      asCleanCityText(bucket?.city) ||
      asCleanCityText(bucket?.options?.highticket) ||
      asCleanCityText(bucket?.options?.acessivel) ||
      asCleanCityText(bucket?.options?.nacional)
  );
  const originCity = normalizeCityLabel(asCleanCityText(row.origin));
  const cityTitle = revealedCity || originCity || fmt(ui.account.routeOfHouse, { code: house.code });
  const distinctOrigin = originCity && originCity !== cityTitle ? originCity : "";

  const unlockedList = getUnlockedHousesList({
    goal: row.goal,
    houses_unlocked: row.houses_unlocked,
    unlocked_houses: row.unlocked_houses,
    result: resObj
  });
  const unlockedCount = Math.max(1, unlockedList.length || Number(row.houses_unlocked) || 1);
  const isFreePastAudit = row.mode === "passado" || Boolean(resObj?.free_past_audit);
  const scopeLabel = isFreePastAudit
    ? ui.account.cardFreeSub
    : unlockedCount >= 12
      ? ui.account.cardFullSub
      : unlockedCount > 1
        ? `${unlockedCount} / 12`
        : ui.account.cardSingleSub;
  const returnDate = typeof resObj?.return_date === "string" ? resObj.return_date.trim() : "";

  return { targetHouse, house, cityTitle, distinctOrigin, scopeLabel, unlockedCount, returnDate };
}

export default function AccountV2() {
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { isAffiliate } = useIsAffiliate();
  const { locale, ui, getHouseV2 } = useLocalizedData();
  const ac = ui.account;
  const fmt = formatUiTemplate;
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCoords, setBirthCoords] = useState<{ lat: number; lon: number } | undefined>();
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [cardStyleId, setCardStyleId] = useState<SolarCardStyleId>(() => {
    try {
      const saved = localStorage.getItem("ps_solar_card_style") as SolarCardStyleId | null;
      if (saved === "escultural" || saved === "talisma" || saved === "prisma") return saved;
    } catch { /* ignore */ }
    return "escultural";
  });
  const [consultations, setConsultations] = useState<ConsultRow[]>([]);
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useEffect(() => {
    document.title = ac.pageTitle;
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [ac.pageTitle]);

  useEffect(() => {
    if (!loading && !user) navigate("/entrar?returnTo=/perfil", { replace: true });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      const { data: prof } = await supabase
        .from("profiles")
        .select("full_name, birth_date, birth_time, birth_city, birth_lat, birth_lon")
        .eq("user_id", user.id)
        .maybeSingle();

      if (alive && prof) {
        setFullName(prof.full_name || profile?.display_name || sessionStorage.getItem("ps_natal_name") || "");
        setBirthDate(prof.birth_date || sessionStorage.getItem("ps_natal_date") || "");
        setBirthTime(prof.birth_time ? String(prof.birth_time).slice(0, 5) : sessionStorage.getItem("ps_natal_time") || "");
        setBirthCity(prof.birth_city || sessionStorage.getItem("ps_natal_place") || "");
        if (prof.birth_lat && prof.birth_lon) {
          setBirthCoords({ lat: Number(prof.birth_lat), lon: Number(prof.birth_lon) });
        }
      }

      const { data: rows } = await supabase
        .from("consultations")
        .select("id, name, year, mode, goal, origin, houses_unlocked, unlocked_houses, result, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (alive && rows) setConsultations(rows as ConsultRow[]);
    })();
    return () => { alive = false; };
  }, [user, profile?.display_name]);

  const cardMeta = useMemo(() => {
    const latest = consultations[0];
    if (!latest) {
      return {
        topBadge: ui.common.brand.toUpperCase(),
        scoreBadge: "✦",
        headline: ui.envelope.travelerTitle,
        subtitle: ac.cardFallbackSub
      };
    }
    const meta = getConsultCardMeta(latest, getHouseV2, ui);
    return {
      topBadge: `${ui.common.houseUpper} ${meta.house.code}`,
      scoreBadge: latest.year || "✦",
      headline: meta.house.cover.charAt(0) + meta.house.cover.slice(1).toLowerCase(),
      subtitle: `${meta.cityTitle.split(",")[0]} · ${meta.house.element.toUpperCase()}`
    };
  }, [consultations, getHouseV2, ui, ac.cardFallbackSub]);

  const handleChangeCardStyle = (id: SolarCardStyleId) => {
    setCardStyleId(id);
    try { localStorage.setItem("ps_solar_card_style", id); } catch { /* ignore */ }
  };

  const handleUploadPhoto = async (dataUrl: string) => {
    if (!user) return;
    setPhotoPreview(dataUrl);
    setUploadingPhoto(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: dataUrl })
        .eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(ac.toastPhotoSaved);
    } catch (err: any) {
      toast.error(err?.message || ac.toastPhotoErr);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const safeTime = normalizeBirthTime(birthTime || "12:00") || "12:00";
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          birth_date: birthDate || null,
          birth_time: safeTime,
          birth_city: birthCity.trim() || null,
          ...(birthCoords ? { birth_lat: birthCoords.lat, birth_lon: birthCoords.lon } : {})
        })
        .eq("user_id", user.id);

      if (error) throw error;
      sessionStorage.setItem("ps_natal_name", fullName.trim());
      if (birthDate) sessionStorage.setItem("ps_natal_date", birthDate);
      sessionStorage.setItem("ps_natal_time", safeTime);
      if (birthCity) sessionStorage.setItem("ps_natal_place", birthCity.trim());
      await refreshProfile();
      toast.success(ac.toastProfileSaved);
    } catch (err: any) {
      toast.error(err?.message || ac.toastProfileErr);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return null;

  return (
    <div className="v2-root">
      <V2TopNav activeTab="account" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: isMob ? "78px 20px 64px" : "96px min(4vw, 56px) 84px"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 28 }}>
          <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "0.85fr 1.15fr", gap: 24, alignItems: "center" }}>
            {/* CARTÃO SOLAR COM FOTO DO USUÁRIO (3 ESTILOS) */}
            <SolarIdentityPhotoCard
              photoUrl={photoPreview || profile?.avatar_url}
              name={fullName || profile?.display_name || ui.envelope.travelerTitle}
              headline={cardMeta.headline}
              subtitle={cardMeta.subtitle}
              topBadge={cardMeta.topBadge}
              scoreBadge={cardMeta.scoreBadge}
              credits={profile?.credits ?? 0}
              styleId={cardStyleId}
              onChangeStyle={handleChangeCardStyle}
              onUploadPhoto={handleUploadPhoto}
              uploading={uploadingPhoto}
            />

            {/* NATAL DATA + QUICK ACTIONS */}
            <div
              style={{
                background: "rgba(255,255,255,0.95)",
                borderRadius: 28,
                padding: isMob ? "22px 18px" : "30px 30px",
                boxShadow: "0 24px 60px -24px rgba(16,22,34,0.16)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 20
              }}
            >
              <div>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227" }}>
                      {ac.eyebrow}
                    </div>
                    <h1 className="v2-serif" style={{ fontSize: "clamp(26px, 3.2vw, 36px)", color: "#101622" }}>
                      {fullName || profile?.display_name || user.email}
                    </h1>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {(profile?.credits ?? 0) > 0 && (
                      <Link to="/consultar" className="v2-specular-btn" style={{ height: 42, padding: "0 18px", fontSize: 13 }}>
                        {ac.newConsultBtn}
                      </Link>
                    )}
                    <Link to="/creditos" className={(profile?.credits ?? 0) > 0 ? "v2-pill-btn" : "v2-specular-btn"} style={{ height: 42, padding: "0 16px", fontSize: 13 }}>
                      {ac.buyCreditsBtn}
                    </Link>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#384357", marginBottom: 12, paddingTop: 12, borderTop: "1px solid rgba(16,22,34,0.08)" }}>
                  {ac.updateBirthHeader}
                </div>

                <form onSubmit={handleSaveProfile} style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1fr 1fr", gap: 12 }}>
                  <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 5 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                      {ac.labelFullName}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      style={{ height: 48, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                      {ac.labelBirthDate}
                    </label>
                    <input
                      type="date"
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      style={{ height: 48, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                    />
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                      {ac.labelBirthTime}
                    </label>
                    <input
                      type="time"
                      value={birthTime}
                      onChange={(e) => setBirthTime(e.target.value)}
                      style={{ height: 48, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 5 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                      {ac.labelBirthCity}
                    </label>
                    <CityAutocomplete
                      value={birthCity}
                      onChange={(val, _valid, coords) => {
                        setBirthCity(val);
                        if (coords) setBirthCoords(coords);
                      }}
                      placeholder={ac.placeholderBirthCity}
                      variant="light"
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: 10, marginTop: 6 }}>
                    <button type="submit" disabled={saving} className="v2-specular-btn" style={{ height: 48, padding: "0 22px" }}>
                      {saving ? ui.common.saving : ac.saveBirthBtn}
                    </button>
                    <Link to="/consultar" className="v2-pill-btn" style={{ height: 48, padding: "0 18px" }}>
                      {ac.newConsultBtn}
                    </Link>
                    {isAffiliate && (
                      <Link to="/afiliado" className="v2-pill-btn" style={{ height: 48, padding: "0 18px" }}>
                        {ac.partnerBtn}
                      </Link>
                    )}
                    {isAdmin && (
                      <Link to="/admin" className="v2-pill-btn" style={{ height: 48, padding: "0 18px" }}>
                        {ac.adminBtn}
                      </Link>
                    )}
                    <button
                      type="button"
                      className="v2-pill-btn"
                      style={{ height: 48, padding: "0 18px" }}
                      onClick={async () => {
                        await signOut();
                        navigate("/");
                      }}
                    >
                      {ac.signOutBtn}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* HISTÓRICO DE CONSULTAS */}
          <section
            style={{
              background: "rgba(255,255,255,0.95)",
              borderRadius: 28,
              padding: isMob ? "22px 18px" : "30px 30px",
              boxShadow: "0 20px 54px -24px rgba(16,22,34,0.14)"
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14, marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
                  {ac.historyEyebrow}
                </div>
                <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 30px)", color: "#101622", marginBottom: 4 }}>
                  {fmt(ac.historyTitle, { count: consultations.length })}
                </h2>
                <p style={{ fontSize: 13.5, color: "#384357", maxWidth: "56ch", lineHeight: 1.45 }}>
                  {ac.historySub}
                </p>
              </div>

              {consultations.length > 0 && (() => {
                const years = Array.from(new Set(consultations.map((c) => String(c.year || "")).filter(Boolean))).sort((a, b) => b.localeCompare(a));
                if (years.length <= 1) return null;
                return (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {["all", ...years].map((yr) => {
                      const active = yearFilter === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setYearFilter(yr)}
                          style={{
                            height: 34,
                            padding: "0 13px",
                            borderRadius: 999,
                            border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                            background: active ? "#101622" : "#FAF6F0",
                            color: active ? "#FFF8E6" : "#101622",
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: "pointer"
                          }}
                        >
                          {yr === "all" ? ac.filterAllCycles : fmt(ac.filterCycleYear, { year: yr })}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {consultations.length === 0 ? (
              <div style={{ padding: 24, borderRadius: 20, background: "#FAF6F0", textAlign: "center" }}>
                <p style={{ fontSize: 15, color: "#384357", marginBottom: 14 }}>
                  {ac.emptyHistoryTitle}
                </p>
                <Link to="/consultar" className="v2-specular-btn">
                  {ac.doPaidConsultBtn}
                </Link>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(2, 1fr)", gap: 14 }}>
                {consultations
                  .filter((row) => yearFilter === "all" || String(row.year) === yearFilter)
                  .map((row) => {
                    const meta = getConsultCardMeta(row, getHouseV2, ui);
                    const emitDate = new Date(row.created_at).toLocaleDateString(getDateLocaleTag(locale));
                    const shortCode = row.id.slice(0, 6).toUpperCase();
                    return (
                      <Link
                        key={row.id}
                        to={`/resultado/${meta.targetHouse}?consultationId=${row.id}`}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "60px 1fr",
                          gap: 14,
                          alignItems: "center",
                          padding: "16px 18px",
                          borderRadius: 22,
                          background: "#FFFDF9",
                          border: "1px solid rgba(16,22,34,0.09)",
                          borderLeft: `4px solid ${meta.house.env}`,
                          boxShadow: "0 14px 32px -22px rgba(16,22,34,0.22)",
                          textDecoration: "none",
                          color: "#101622",
                          transition: "transform 180ms ease, box-shadow 180ms ease"
                        }}
                      >
                        <img
                          src={getEnvelopeDataUrl(meta.house, locale)}
                          alt={`${ui.common.houseWord} ${meta.house.code}`}
                          style={{
                            width: 56,
                            height: "auto",
                            borderRadius: 8,
                            filter: "drop-shadow(0 8px 14px rgba(16,22,34,0.18))"
                          }}
                        />
                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 8, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              letterSpacing: "0.12em",
                              textTransform: "uppercase",
                              color: meta.house.envDark
                            }}
                          >
                            {fmt(ac.rowTitleLine, { year: row.year, code: meta.house.code, cover: meta.house.cover })}
                          </span>
                          <span
                            style={{
                              padding: "3px 9px",
                              borderRadius: 999,
                              fontSize: 10,
                              fontWeight: 800,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              background: meta.unlockedCount >= 12 ? "#101622" : "rgba(16,22,34,0.08)",
                              color: meta.unlockedCount >= 12 ? "#F5D993" : "#101622"
                            }}
                          >
                            {meta.scopeLabel}
                          </span>
                        </div>

                        <div>
                          <div className="v2-serif" style={{ fontSize: 21, lineHeight: 1.15, color: "#101622", marginBottom: 4 }}>
                            {meta.cityTitle}
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600, color: "#384357" }}>
                            {meta.house.title}
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 10,
                            paddingTop: 10,
                            borderTop: "1px dashed rgba(16,22,34,0.14)",
                            fontSize: 12,
                            color: "rgba(16,22,34,0.68)"
                          }}
                        >
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px 10px" }}>
                            <span><strong style={{ color: "#101622" }}>{row.name || fullName || ui.envelope.travelerTitle}</strong></span>
                            {meta.distinctOrigin && (
                              <>
                                <span>•</span>
                                <span><strong style={{ color: "#101622" }}>{meta.distinctOrigin}</strong></span>
                              </>
                            )}
                            <span>•</span>
                            <span>{meta.returnDate ? fmt(ac.rowMetaCycle, { date: meta.returnDate }) : fmt(ac.rowMetaIssued, { date: emitDate })}</span>
                            <span>•</span>
                            <span style={{ fontFamily: "monospace" }}>#{shortCode}</span>
                          </div>
                          <span
                            style={{
                              padding: "6px 12px",
                              borderRadius: 999,
                              background: "#101622",
                              color: "#FFF8E6",
                              fontSize: 11.5,
                              fontWeight: 800,
                              whiteSpace: "nowrap",
                              flexShrink: 0
                            }}
                          >
                            {ac.openDossierBtn}
                          </span>
                        </div>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            )}
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
}
