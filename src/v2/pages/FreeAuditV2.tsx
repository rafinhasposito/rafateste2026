import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import CityAutocomplete, { type CityCoords } from "@/components/CityAutocomplete";
import { API_URL, getCurrentSolarYear, getNextBirthdayYear, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { prewarmSolarApi } from "@/lib/pastAuditClient";
import { saveConsultation } from "@/lib/consultations";
import { FOCUS_AREA_METADATA, buildHouseAllFocuses } from "@/lib/consultationUnlocks";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getDateLocaleTag, translateSign } from "@/lib/astroI18n";
import { useAuth } from "@/hooks/useAuth";
import { AFFINITY_MATRIX_V2, getHouseV2 as getHouseV2Default, type HouseV2 } from "../data/housesV2";
import { PAST_AUDIT_UI, getPastHouseDiagnostic } from "../data/pastAuditCopy";
import { getLanyardBackDataUrl, getLanyardFrontDataUrl } from "../components/envelopeCanvas";
import { Lanyard3D } from "../components/Lanyard3D";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarLoadingOrb } from "../components/SolarMotion";
import "../v2.css";

const FREE_AUDIT_STORAGE_KEY = "ps_v2_free_audit_result_v1";

interface FreeAuditStored {
  houseId: number;
  pastYear: string;
  nextYear: string;
  cityDisplay: string;
  cityShort: string;
  sign: string;
  userName: string;
  birthDate: string;
  birthTime: string;
  birthCity: string;
  usedApproximateTime: boolean;
  savedId?: string;
}

const SIGNS: [string, number, number][] = [
  ["Capricórnio", 1, 19], ["Aquário", 2, 18], ["Peixes", 3, 20], ["Áries", 4, 19],
  ["Touro", 5, 20], ["Gêmeos", 6, 20], ["Câncer", 7, 22], ["Leão", 8, 22],
  ["Virgem", 9, 22], ["Libra", 10, 22], ["Escorpião", 11, 21], ["Sagitário", 12, 21], ["Capricórnio", 12, 31]
];

function getSolarSign(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return "";
  const [, mm, dd] = isoDate.split("-").map(Number);
  for (const [name, m, d] of SIGNS) {
    if (mm < m || (mm === m && dd <= d)) return name;
  }
  return "Capricórnio";
}

function formatLocalizedDate(iso: string, localeTag: string) {
  if (!iso || !iso.includes("-")) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString(localeTag);
}

export default function FreeAuditV2() {
  const { user, profile } = useAuth();
  const { locale, ui, focusMatrix, getHouseV2 } = useLocalizedData();
  const fa = ui.freeAudit;
  const dateTag = getDateLocaleTag(locale);
  const availableCredits = profile?.credits ?? 0;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [name, setName] = useState(() => sessionStorage.getItem("ps_natal_name") || profile?.full_name || profile?.display_name || "");
  const [birthDate, setBirthDate] = useState(() => sessionStorage.getItem("ps_natal_date") || profile?.birth_date || "");
  const [birthTime, setBirthTime] = useState(() => {
    const t = sessionStorage.getItem("ps_natal_time") || (profile?.birth_time ? String(profile.birth_time).slice(0, 5) : "");
    return t && t !== "12:00" ? t : "";
  });
  const [noTime, setNoTime] = useState(() => sessionStorage.getItem("ps_natal_unknown_time") === "1");
  const [birthCity, setBirthCity] = useState(() => sessionStorage.getItem("ps_natal_place") || profile?.birth_city || "");
  const [birthCoords, setBirthCoords] = useState<CityCoords | undefined>(() =>
    profile?.birth_lat && profile?.birth_lon ? { lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) } : undefined
  );
  const [editingNatal, setEditingNatal] = useState(() => {
    const hasDate = Boolean(sessionStorage.getItem("ps_natal_date") || profile?.birth_date);
    const hasCity = Boolean(sessionStorage.getItem("ps_natal_place") || profile?.birth_city);
    return !(hasDate && hasCity);
  });
  const [pastCity, setPastCity] = useState("");
  const [pastCoords, setPastCoords] = useState<CityCoords | undefined>();
  const [sameCity, setSameCity] = useState(false);

  const [loading, setLoading] = useState(false);
  const [savingFree, setSavingFree] = useState(false);
  const [cipherText, setCipherText] = useState("CALCULANDO");
  const [error, setError] = useState("");
  const [checkedSignals, setCheckedSignals] = useState<number[]>([]);
  const [result, setResult] = useState<{
    house: HouseV2;
    pastYear: string;
    nextYear: string;
    cityDisplay: string;
    cityShort: string;
    sign: string;
    userName: string;
    birthDate: string;
    birthTime: string;
    birthCity: string;
    usedApproximateTime: boolean;
    savedId?: string;
  } | null>(() => {
    try {
      const raw = sessionStorage.getItem(FREE_AUDIT_STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw) as FreeAuditStored;
      if (!p?.houseId || !p?.cityDisplay) return null;
      return { ...p, house: getHouseV2Default(p.houseId) };
    } catch {
      return null;
    }
  });

  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useEffect(() => {
    if (!profile) return;
    if (!name && (profile.full_name || profile.display_name)) {
      setName(profile.full_name || profile.display_name || "");
    }
    if (!birthDate && profile.birth_date) {
      setBirthDate(profile.birth_date);
    }
    if (!birthTime && profile.birth_time) {
      const t = String(profile.birth_time).slice(0, 5);
      if (t !== "12:00") setBirthTime(t);
    }
    if (!birthCity && profile.birth_city) {
      setBirthCity(profile.birth_city);
      if (profile.birth_lat && profile.birth_lon) {
        setBirthCoords({ lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) });
      }
    }
    if (profile.birth_date && profile.birth_city) {
      setEditingNatal(false);
    }
  }, [profile]);

  useEffect(() => {
    prewarmSolarApi();
  }, []);

  useEffect(() => {
    document.title = fa.pageTitle;
  }, [fa.pageTitle]);

  useEffect(() => {
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const handleSaveFreeResult = async () => {
    if (!result) return;
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent("/consulta-gratis?autosave=1")}`);
      return;
    }
    if (result.savedId) return;
    setSavingFree(true);
    try {
      const freePayload = {
        house: result.house.id,
        chosen_city: result.cityDisplay,
        sun_sign: result.sign,
        free_past_audit: true,
        all_focuses_unlocked: true,
        unlocked_houses_list: [result.house.id],
        unlocked_focuses: buildHouseAllFocuses(undefined, result.house.id)
      };
      const savedId = await saveConsultation({
        id: crypto.randomUUID(),
        userId: user.id,
        name: result.userName,
        birthdate: result.birthDate,
        birthtime: result.birthTime,
        birth_place: result.birthCity,
        year: result.pastYear,
        mode: "passado",
        goal: result.house.id,
        origin: result.cityDisplay,
        result: freePayload,
        houses_unlocked: 1,
        unlocked_houses: [result.house.id]
      });
      if (savedId) {
        const updated = { ...result, savedId };
        setResult(updated);
        try {
          sessionStorage.setItem(
            FREE_AUDIT_STORAGE_KEY,
            JSON.stringify({
              houseId: updated.house.id,
              pastYear: updated.pastYear,
              nextYear: updated.nextYear,
              cityDisplay: updated.cityDisplay,
              cityShort: updated.cityShort,
              sign: updated.sign,
              userName: updated.userName,
              birthDate: updated.birthDate,
              birthTime: updated.birthTime,
              birthCity: updated.birthCity,
              usedApproximateTime: updated.usedApproximateTime,
              savedId
            } satisfies FreeAuditStored)
          );
        } catch { /* ignore */ }
        toast.success(fa.toastSaved);
      }
    } finally {
      setSavingFree(false);
    }
  };

  useEffect(() => {
    if (user && result && !result.savedId && searchParams.get("autosave") === "1") {
      searchParams.delete("autosave");
      setSearchParams(searchParams, { replace: true });
      void handleSaveFreeResult();
    }
  }, [user, result, searchParams]);

  useEffect(() => {
    if (!loading) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const words = ["SWISS EPHEMERIS", "SOLAR RETURN", "ORBITA 365D"];
    let step = 0;
    const id = window.setInterval(() => {
      const w = words[Math.floor(step / 12) % words.length];
      setCipherText(w.split("").map((c) => (c === " " ? " " : chars[Math.floor(Math.random() * chars.length)])).join(""));
      step++;
    }, 65);
    return () => window.clearInterval(id);
  }, [loading]);

  const sign = getSolarSign(birthDate);

  async function resolveFallback(raw: string): Promise<{ display: string; coords: CityCoords } | null> {
    const q = resolveSearchTerm(raw.trim());
    if (q.length < 2) return null;
    const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=en`);
    if (!r.ok) return null;
    const d = await r.json();
    const f = (d?.features || [])[0];
    if (!f?.geometry?.coordinates) return null;
    const [lon, lat] = f.geometry.coordinates;
    const p = f.properties || {};
    return {
      display: [p.name || raw.trim(), p.state, p.country].filter(Boolean).join(", "),
      coords: { lat: Number(lat), lon: Number(lon) }
    };
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!birthDate) { setError(fa.errBirthDate); return; }
    const targetCityRaw = sameCity ? birthCity : pastCity;
    if (!birthCity.trim() || !targetCityRaw.trim()) {
      setError(fa.errCitiesRequired);
      return;
    }

    setLoading(true);
    try {
      let resolvedPastCoords = sameCity ? birthCoords : pastCoords;
      let resolvedPastDisplay = targetCityRaw.trim();

      if (!resolvedPastCoords) {
        const fb = await resolveFallback(resolvedPastDisplay);
        if (fb) {
          resolvedPastCoords = fb.coords;
          resolvedPastDisplay = fb.display;
        }
      }
      if (!resolvedPastCoords) {
        throw new Error(fa.errSelectPastCity);
      }

      const cleanName = name.trim() || fa.travelerDefault;
      const safeTime = normalizeBirthTime(noTime ? "12:00" : birthTime || "12:00") || "12:00";
      const [yyyy, mm, dd] = birthDate.split("-");
      const dob = `${dd}/${mm}/${yyyy}`;
      const pastYear = getCurrentSolarYear(birthDate);
      const nextYear = getNextBirthdayYear(birthDate);

      // Persistir dados natais para retomada automática em /credits e /perfil
      try {
        sessionStorage.setItem("ps_natal_name", cleanName);
        sessionStorage.setItem("ps_natal_date", birthDate);
        sessionStorage.setItem("ps_natal_time", safeTime);
        sessionStorage.setItem("ps_natal_place", birthCity.trim());
        sessionStorage.setItem("ps_natal_unknown_time", noTime ? "1" : "0");
      } catch { /* ignore */ }

      // APENAS pastYear (ZERO spoiler do próximo aniversário!)
      const res = await fetch(`${API_URL}/audit_past`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          place_of_birth: birthCity.trim(),
          dob,
          time: safeTime,
          past_city: resolvedPastDisplay,
          past_lat: resolvedPastCoords.lat,
          past_lon: resolvedPastCoords.lon,
          target_year: Number(pastYear)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || fa.errCalcFailed);

      const rawHouseNum = Number(data?.house || data?.sun_house);
      if (!Number.isFinite(rawHouseNum) || rawHouseNum < 1 || rawHouseNum > 12) {
        throw new Error(fa.errIncomplete);
      }

      const houseId = Math.trunc(rawHouseNum);
      const house = getHouseV2(houseId);
      const cityShort = resolvedPastDisplay.split(",")[0].trim() || resolvedPastDisplay;
      const usedApproximateTime = Boolean(noTime || !birthTime.trim());
      setCipherText(`${ui.common.houseUpper} ${house.code} · ${house.cover}`);
      await new Promise((r) => setTimeout(r, 360));

      const nextResult = {
        house,
        pastYear,
        nextYear,
        cityDisplay: resolvedPastDisplay,
        cityShort,
        sign: getSolarSign(birthDate),
        userName: cleanName,
        birthDate,
        birthTime: safeTime,
        birthCity: birthCity.trim(),
        usedApproximateTime
      };
      try {
        sessionStorage.setItem(
          FREE_AUDIT_STORAGE_KEY,
          JSON.stringify({
            houseId: house.id,
            pastYear,
            nextYear,
            cityDisplay: resolvedPastDisplay,
            cityShort,
            sign: nextResult.sign,
            userName: cleanName,
            birthDate,
            birthTime: safeTime,
            birthCity: birthCity.trim(),
            usedApproximateTime
          } satisfies FreeAuditStored)
        );
      } catch { /* ignore */ }
      setResult(nextResult);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      setError(err?.message || fa.errConnect);
    } finally {
      setLoading(false);
    }
  };

  const activeHouse = result ? getHouseV2(result.house.id) : null;
  const pastUi = PAST_AUDIT_UI[locale] || PAST_AUDIT_UI.pt;
  const pastDiag = activeHouse ? getPastHouseDiagnostic(activeHouse.id, locale) : null;
  const firstTravelerName = (result?.userName || name || fa.travelerDefault).trim().split(" ")[0];

  const lanyardFrontUrl = useMemo(
    () =>
      activeHouse && result
        ? getLanyardFrontDataUrl(activeHouse, {
            city: result.cityShort,
            firstName: firstTravelerName,
            year: result.pastYear,
            locale
          })
        : "",
    [activeHouse, result, firstTravelerName, locale]
  );

  const lanyardBackUrl = useMemo(
    () =>
      activeHouse && result
        ? getLanyardBackDataUrl(activeHouse, {
            firstName: firstTravelerName,
            city: result.cityShort,
            returnDate: result.pastYear,
            solarHash: `${translateSign(result.sign || "SOL", locale).toUpperCase()}`,
            score: 98,
            locale
          })
        : "",
    [activeHouse, result, firstTravelerName, locale]
  );

  const bg1 = activeHouse ? activeHouse.bg1 : "#F4EAE0";
  const bg2 = activeHouse ? activeHouse.bg2 : "#EADAC8";
  const deep = activeHouse ? activeHouse.envDark : "#101622";

  return (
    <div className="v2-root">
      <V2TopNav activeTab="free" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          padding: isMob ? "74px 16px calc(104px + env(safe-area-inset-bottom, 0px))" : "94px min(4vw, 56px) 84px",
          background: `linear-gradient(155deg, ${bg1} 0%, ${bg2} 100%)`,
          transition: "background 520ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 1140, margin: "0 auto" }}>
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 26px" }}>
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 10 }}>
              {fa.heroEyebrow}
            </div>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 4.8vw, 56px)", lineHeight: 1.02, letterSpacing: "-0.02em", color: deep, marginBottom: 12 }}>
              {fa.heroTitle}
            </h1>
            <p style={{ fontSize: "clamp(14.5px, 1.4vw, 16.5px)", lineHeight: 1.5, color: "rgba(16,22,34,0.74)", margin: 0 }}>
              {fa.heroSub}
            </p>
          </div>

          {!loading && !result && (
            <div
              style={{
                borderRadius: isMob ? 26 : 34,
                overflow: "hidden",
                background: "#FFFDF9",
                border: "1px solid rgba(16,22,34,0.08)",
                boxShadow: "0 36px 84px -30px rgba(16,22,34,0.28)",
                display: "grid",
                gridTemplateColumns: isMob ? "1fr" : "0.94fr 1.06fr",
                alignItems: "stretch"
              }}
            >
              {/* PALCO CINEMA EDITORIAL ESQUERDO: THEO NO ESTÚDIO + ÓRBITA + ROTA AO VIVO */}
              <div
                style={{
                  position: "relative",
                  background: "#0B101B",
                  color: "#FFFDF9",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  padding: isMob ? "200px 18px 20px" : "240px 30px 28px",
                  minHeight: isMob ? 340 : 540,
                  overflow: "hidden"
                }}
              >
                {/* Retrato editorial do Theo em cena inteira (derretendo suavemente para o palco escuro) */}
                <img
                  src="/images/abertura/theo-studio.jpg"
                  alt={fa.studioImgAlt}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "78%",
                    objectFit: "cover",
                    objectPosition: "50% 16%",
                    display: "block",
                    pointerEvents: "none"
                  }}
                />
                {/* Vídeo orbital sutil sobreposto em baixa opacidade */}
                <video
                  src="/bg-earth-web.mp4"
                  poster="/assets/earth-blue.jpg"
                  autoPlay
                  muted
                  loop
                  playsInline
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    opacity: 0.2,
                    mixBlendMode: "screen",
                    pointerEvents: "none"
                  }}
                />
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(11,16,27,0.12) 0%, rgba(11,16,27,0.28) 38%, rgba(11,16,27,0.92) 64%, #0B101B 74%, #0B101B 100%)",
                    pointerEvents: "none"
                  }}
                />

                <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 14 }}>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993", marginBottom: 6 }}>
                      {fa.studioEyebrow}
                    </div>
                    <h2 className="v2-serif" style={{ fontSize: isMob ? 22 : 27, lineHeight: 1.12, color: "#FFFFFF", margin: 0 }}>
                      {fa.studioTitle}
                    </h2>
                  </div>

                  {/* Faixa compacta de Rota Orbital reagindo em tempo real sem duplicar formulário */}
                  <div
                    style={{
                      borderRadius: 16,
                      padding: "12px 14px",
                      background: "rgba(255,255,255,0.06)",
                      border: "1px solid rgba(245,217,147,0.24)",
                      backdropFilter: "blur(12px)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(255,248,230,0.58)", marginBottom: 2 }}>
                        {fa.labelPastCity.split("?")[0]}
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "#F5D993", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {birthCity.split(",")[0].trim() || "—"} → {(sameCity ? birthCity : pastCity).split(",")[0].trim() || "?"}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: sign ? "rgba(245,217,147,0.18)" : "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(245,217,147,0.34)",
                        color: "#FFF4CC",
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        flexShrink: 0
                      }}
                    >
                      {sign ? formatUiTemplate(ui.storyShare.sunIn, { sun: translateSign(sign, locale) }) : "SWISS EPHEMERIS"}
                    </span>
                  </div>

                  <p style={{ fontSize: 13, lineHeight: 1.5, color: "rgba(255,253,249,0.72)", margin: 0 }}>
                    {pastUi.heroProofNote}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                style={{
                  width: "100%",
                  background: "#FFFDF9",
                  padding: isMob ? "24px 20px" : "36px 36px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center"
                }}
              >
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: deep, opacity: 0.7 }}>
                  {birthDate && birthCity.trim() && !editingNatal ? fa.savedDataHeader : ui.chrome.navMyData}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {sign && (
                    <span style={{ padding: "5px 11px", borderRadius: 999, background: deep, color: "#F5D993", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                      {formatUiTemplate(ui.storyShare.sunIn, { sun: translateSign(sign, locale) })}
                    </span>
                  )}
                  {birthDate && birthCity.trim() && !editingNatal && (
                    <button
                      type="button"
                      onClick={() => setEditingNatal(true)}
                      style={{
                        border: "1px solid rgba(16,22,34,0.14)",
                        background: "#FFFFFF",
                        color: "#101622",
                        borderRadius: 999,
                        padding: "4px 12px",
                        fontSize: 11.5,
                        fontWeight: 800,
                        cursor: "pointer"
                      }}
                    >
                      {fa.changeBtn}
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1fr 1fr", gap: 14 }}>
                {birthDate && birthCity.trim() && !editingNatal ? (
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      padding: "14px 16px",
                      borderRadius: 16,
                      background: "#FAF6F0",
                      border: "1px solid rgba(16,22,34,0.08)"
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", marginBottom: 2 }}>
                      {name || fa.travelerDefault}
                    </div>
                    <div style={{ fontSize: 13.5, color: "rgba(16,22,34,0.74)", lineHeight: 1.45 }}>
                      <strong>{formatLocalizedDate(birthDate, dateTag)}</strong> · {fa.bornAtSuffix}{" "}
                      <strong>{noTime ? "12:00 (~)" : birthTime || "12:00"}</strong> ·{" "}
                      <strong>{birthCity}</strong>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Name" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelYourName}
                      </label>
                      <input
                        id="v2Name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={fa.placeholderName}
                        required
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#FFFFFF" }}
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Date" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthDate}
                      </label>
                      <input
                        id="v2Date"
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        required
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#FFFFFF" }}
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Time" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthTime}
                      </label>
                      <input
                        id="v2Time"
                        type="time"
                        disabled={noTime}
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: noTime ? "#F1F5F9" : "#FFFFFF" }}
                      />
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "rgba(16,22,34,0.72)", cursor: "pointer" }}>
                        <input type="checkbox" checked={noTime} onChange={(e) => { setNoTime(e.target.checked); if (e.target.checked) setBirthTime(""); }} />
                        {fa.noTimeLabel}
                      </label>
                    </div>

                    {/* REUTILIZANDO 100% O CityAutocomplete.tsx REAL DA V1 (COM cityAliases.ts!) */}
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthCity}
                      </label>
                      <CityAutocomplete
                        variant="light"
                        value={birthCity}
                        onChange={(val, _valid, coords) => {
                          setBirthCity(val);
                          setBirthCoords(coords);
                          if (sameCity) {
                            setPastCity(val);
                            setPastCoords(coords);
                          }
                        }}
                        placeholder={fa.placeholderBirthCity}
                        required
                        className="!h-[50px] !rounded-[14px] !text-[16px] !font-semibold"
                      />
                    </div>
                  </>
                )}

                <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                    {fa.labelPastCity}
                  </label>
                  {sameCity ? (
                    <input
                      type="text"
                      disabled
                      value={birthCity}
                      style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#F1F5F9" }}
                    />
                  ) : (
                    <CityAutocomplete
                      variant="light"
                      value={pastCity}
                      onChange={(val, _valid, coords) => {
                        setPastCity(val);
                        setPastCoords(coords);
                      }}
                      placeholder={fa.placeholderPastCity}
                      required
                      className="!h-[50px] !rounded-[14px] !text-[16px] !font-semibold"
                    />
                  )}
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "rgba(16,22,34,0.72)", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={sameCity}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSameCity(checked);
                        if (checked) {
                          setPastCity(birthCity);
                          setPastCoords(birthCoords);
                        }
                      }}
                    />
                    {fa.sameCityLabel}
                  </label>
                </div>
              </div>

              {error && (
                <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                  {error}
                </div>
              )}

              <button className="v2-specular-btn" style={{ width: "100%", marginTop: 20 }} type="submit">
                {fa.submitBtn}
              </button>
              <p style={{ marginTop: 14, textAlign: "center", fontSize: 12, color: "rgba(16,22,34,0.56)" }}>
                {fa.complianceLine}
              </p>
            </form>
            </div>
          )}

          {loading && (
            <div style={{ maxWidth: 740, margin: "0 auto", background: "#0B101B", color: "#FFF8E6", borderRadius: 28, padding: "48px 28px", textAlign: "center", boxShadow: "0 32px 72px -20px rgba(11,16,27,0.45)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 14, color: "#F5D993", fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase" }}>
                <SolarLoadingOrb label={fa.loadingLabel} />
              </div>
              <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "clamp(22px, 4vw, 34px)", fontWeight: 800, letterSpacing: "0.14em", marginBottom: 12 }}>
                {cipherText}
              </div>
              <p style={{ fontSize: 14, color: "rgba(255,248,230,0.68)" }}>
                {fa.loadingSub}
              </p>
            </div>
          )}

          {result && activeHouse && pastDiag && (
            <div
              style={{
                maxWidth: 1120,
                margin: "0 auto",
                display: "grid",
                gridTemplateColumns: isMob ? "1fr" : "0.86fr 1.14fr",
                gap: isMob ? 18 : 28,
                alignItems: "start"
              }}
            >
              {/* ESQUERDA: CRACHÁ LANYARD 3D HOLOGRÁFICO COM FÍSICA REAL */}
              <div
                style={{
                  position: isMob ? "relative" : "sticky",
                  top: isMob ? undefined : 90,
                  background: `radial-gradient(circle at 50% 38%, ${activeHouse.env}36 0%, #0B101B 68%)`,
                  border: "1.5px solid rgba(255,255,255,0.14)",
                  borderRadius: isMob ? 24 : 28,
                  minHeight: isMob ? 430 : 540,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                  boxShadow: "0 30px 70px -20px rgba(11,16,27,0.48)"
                }}
              >
                <div style={{ width: "100%", height: isMob ? 390 : 495, position: "relative" }}>
                  <Lanyard3D
                    key={`free-lanyard-${isMob ? "mob" : "desk"}-${activeHouse.id}-${result.cityShort}-${result.pastYear}`}
                    frontImage={lanyardFrontUrl}
                    backImage={lanyardBackUrl}
                    cardColor={activeHouse.env}
                    orientation="portrait"
                    finish="holographic"
                    cornerRadius={0.3}
                    size={isMob ? 0.6 : 0.56}
                    anchor="center"
                    strapLength={isMob ? 0.34 : 0.32}
                    strapColor="#11141D"
                    metal="gold"
                    interactive
                    intro
                  />
                </div>
                <div
                  style={{
                    padding: "0 16px 16px",
                    textAlign: "center",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    color: "rgba(255,248,230,0.62)"
                  }}
                >
                  {pastUi.lanyardHint}
                </div>
              </div>

              {/* DIREITA: VÍDEO DA CASA + PROVA REAL RETROSPECTIVA + PONTE PARA O PRÓXIMO ANO */}
              <div
                style={{
                  background: "rgba(255,255,255,0.95)",
                  border: "1.5px solid rgba(255,255,255,0.98)",
                  borderRadius: isMob ? 24 : 28,
                  padding: isMob ? "20px 18px" : 28,
                  boxShadow: "0 28px 64px -22px rgba(16,22,34,0.18)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18
                }}
              >
                <div style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 18, overflow: "hidden", background: activeHouse.envDark }}>
                  <video
                    src={activeHouse.video}
                    poster={activeHouse.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouse.env, marginBottom: 6 }}>
                    {formatUiTemplate(fa.diagBadge, { year: result.pastYear, city: result.cityShort.toUpperCase(), code: activeHouse.code })}
                  </div>
                  <h2 className="v2-serif" style={{ fontSize: "clamp(26px, 3vw, 38px)", lineHeight: 1.06, color: activeHouse.envDark, marginBottom: 8 }}>
                    {activeHouse.title}
                  </h2>
                  <p style={{ fontSize: 15, lineHeight: 1.56, color: "#1E293B", margin: 0 }}>
                    {formatUiTemplate(pastUi.diagSummaryTemplate, {
                      year: result.pastYear,
                      city: result.cityShort,
                      code: activeHouse.code,
                      cover: activeHouse.cover,
                      summary: pastDiag.summary
                    })}
                  </p>
                  {result.usedApproximateTime && (
                    <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 12, background: "rgba(217, 119, 6, 0.1)", border: "1px solid rgba(217, 119, 6, 0.25)", fontSize: 12.5, color: "#92400E", fontWeight: 600 }}>
                      {fa.approxTimeNote}
                    </div>
                  )}
                </div>

                {/* PROVA REAL INTERATIVA NO PASSADO — BATEU COM O QUE VOCÊ VIVEU? */}
                <div style={{ borderRadius: 20, padding: 18, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.08)" }}>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                    <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouse.envDark }}>
                      {formatUiTemplate(pastUi.checkEyebrow, { code: activeHouse.code })}
                    </div>
                    {checkedSignals.length > 0 && (
                      <span
                        style={{
                          padding: "3px 9px",
                          borderRadius: 999,
                          background: activeHouse.env,
                          color: "#FFFFFF",
                          fontSize: 10.5,
                          fontWeight: 800
                        }}
                      >
                        {formatUiTemplate(pastUi.matchedCount, { count: checkedSignals.length })}
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12.5, color: "#54637F", marginBottom: 10 }}>
                    {pastUi.checkPrompt}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {pastDiag.signals.map((sig, idx) => {
                      const picked = checkedSignals.includes(idx);
                      return (
                        <button
                          key={sig.tag}
                          type="button"
                          onClick={() =>
                            setCheckedSignals((prev) =>
                              prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
                            )
                          }
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: 10,
                            padding: "11px 13px",
                            borderRadius: 12,
                            background: picked ? `${activeHouse.env}12` : "#FFFFFF",
                            border: picked ? `1.5px solid ${activeHouse.env}` : "1px solid rgba(16,22,34,0.08)",
                            cursor: "pointer",
                            textAlign: "left",
                            transition: "all 150ms ease"
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: 999,
                              display: "grid",
                              placeItems: "center",
                              background: picked ? activeHouse.env : "rgba(16,22,34,0.08)",
                              color: picked ? "#FFFFFF" : "rgba(16,22,34,0.45)",
                              fontWeight: 900,
                              fontSize: 11,
                              flexShrink: 0,
                              marginTop: 1
                            }}
                          >
                            ✓
                          </span>
                          <div style={{ fontSize: 13.5, lineHeight: 1.42, color: "#1E293B" }}>
                            <strong style={{ color: "#101622" }}>{sig.tag}:</strong> {sig.line}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {checkedSignals.length >= 2 && (
                    <div
                      style={{
                        marginTop: 10,
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: activeHouse.envDark,
                        color: "#FFF8E6",
                        fontSize: 12.5,
                        fontWeight: 600,
                        lineHeight: 1.45
                      }}
                    >
                      {formatUiTemplate(pastUi.matchedAllNote, { nextYear: result.nextYear })}
                    </div>
                  )}
                </div>

                {/* TERMÔMETRO DAS 8 ÁREAS NO ÚLTIMO CICLO */}
                {(() => {
                  const matrixHouse = (focusMatrix as Record<string, any>)[String(activeHouse.id)] || {};
                  const aff = AFFINITY_MATRIX_V2[activeHouse.id] || AFFINITY_MATRIX_V2[1];
                  return (
                    <div style={{ borderRadius: 20, padding: 18, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.08)" }}>
                      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouse.envDark, marginBottom: 10 }}>
                        {fa.areasEyebrow}
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(4, 1fr)", gap: 8 }}>
                        {FOCUS_AREA_METADATA.map((area) => {
                          const sc = matrixHouse[area.id]?.match ?? aff[area.id] ?? 80;
                          const isTop = sc >= 88;
                          const localizedAreaLabel = ui.common.areaLabels[area.id as keyof typeof ui.common.areaLabels] || area.label;
                          return (
                            <div
                              key={area.id}
                              style={{
                                padding: "10px 12px",
                                borderRadius: 12,
                                background: "#FFFFFF",
                                border: isTop ? `1.5px solid ${activeHouse.env}` : "1px solid rgba(16,22,34,0.07)"
                              }}
                            >
                              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#384357", marginBottom: 4 }}>
                                {localizedAreaLabel.split(" ")[0]}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                                <span style={{ fontSize: 15, fontWeight: 800, color: isTop ? activeHouse.env : "#101622" }}>
                                  {sc}%
                                </span>
                                <div style={{ flex: 1, height: 5, borderRadius: 999, background: "rgba(16,22,34,0.08)", overflow: "hidden" }}>
                                  <div style={{ width: `${sc}%`, height: "100%", borderRadius: 999, background: isTop ? activeHouse.env : "rgba(16,22,34,0.38)" }} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                <div style={{ borderRadius: 18, padding: 18, background: "#0B101B", color: "#FFF8E6" }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5D993", marginBottom: 6 }}>
                    {formatUiTemplate(pastUi.bridgeTitle, { year: result.nextYear })}
                  </div>
                  <p style={{ fontSize: 14.5, lineHeight: 1.5, color: "rgba(255,248,230,0.9)", margin: 0 }}>
                    {formatUiTemplate(pastUi.bridgeBody, {
                      code: activeHouse.code,
                      city: result.cityShort,
                      year: result.nextYear
                    })}
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <button
                    type="button"
                    className="v2-specular-btn"
                    style={{ width: "100%", height: 54 }}
                    onClick={() => navigate("/consultar")}
                  >
                    {user && availableCredits > 0
                      ? formatUiTemplate(fa.ctaWithCredits, { year: result.nextYear })
                      : formatUiTemplate(fa.ctaPickHouse, { year: result.nextYear })}
                  </button>

                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => {
                        try { sessionStorage.removeItem(FREE_AUDIT_STORAGE_KEY); } catch { /* ignore */ }
                        setCheckedSignals([]);
                        setResult(null);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        padding: "6px 4px",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "rgba(16,22,34,0.68)",
                        cursor: "pointer"
                      }}
                    >
                      {fa.tryOtherCity}
                    </button>

                    {user && (
                      <button
                        type="button"
                        disabled={savingFree || Boolean(result.savedId)}
                        onClick={handleSaveFreeResult}
                        style={{
                          background: "none",
                          border: "none",
                          padding: "6px 4px",
                          fontSize: 13,
                          fontWeight: 700,
                          color: result.savedId ? "#0A4B37" : activeHouse.env,
                          cursor: result.savedId ? "default" : "pointer"
                        }}
                      >
                        {result.savedId ? fa.savedInHistory : savingFree ? ui.common.saving : fa.saveInHistory}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="free" />
    </div>
  );
}
