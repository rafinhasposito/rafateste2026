import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import CityAutocomplete, { type CityCoords } from "@/components/CityAutocomplete";
import { API_URL, getCurrentSolarYear, getNextBirthdayYear, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { prewarmSolarApi } from "@/lib/pastAuditClient";
import { saveConsultation } from "@/lib/consultations";
import { FOCUS_AREA_METADATA, buildHouseAllFocuses } from "@/lib/consultationUnlocks";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { useAuth } from "@/hooks/useAuth";
import { AFFINITY_MATRIX_V2, getHouseV2, type HouseV2 } from "../data/housesV2";
import { V2TopNav, V2IosTabBar } from "../components/V2Chrome";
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

function formatBrDate(iso: string) {
  if (!iso || !iso.includes("-")) return iso;
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default function FreeAuditV2() {
  const { user, profile } = useAuth();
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
      return { ...p, house: getHouseV2(p.houseId) };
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
    document.title = "Consulta Grátis — Protocolo Solar";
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
        toast.success("Resultado grátis salvo no seu histórico!");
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
    if (!birthDate) { setError("Informe sua data de nascimento."); return; }
    const targetCityRaw = sameCity ? birthCity : pastCity;
    if (!birthCity.trim() || !targetCityRaw.trim()) {
      setError("Informe onde nasceu e onde passou seu último aniversário.");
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
        throw new Error("Selecione na lista a cidade onde passou seu último aniversário.");
      }

      const cleanName = name.trim() || "Viajante";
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
      if (!res.ok) throw new Error(data?.error || "Não foi possível calcular agora. Tente novamente.");

      const rawHouseNum = Number(data?.house || data?.sun_house);
      if (!Number.isFinite(rawHouseNum) || rawHouseNum < 1 || rawHouseNum > 12) {
        throw new Error("Cálculo incompleto: não foi possível identificar sua Casa Solar com os dados enviados. Confira a cidade e tente novamente.");
      }

      const houseId = Math.trunc(rawHouseNum);
      const house = getHouseV2(houseId);
      const cityShort = resolvedPastDisplay.split(",")[0].trim() || resolvedPastDisplay;
      const usedApproximateTime = Boolean(noTime || !birthTime.trim());
      setCipherText(`CASA ${house.code} · ${house.cover}`);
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
      setError(err?.message || "Erro ao conectar ao motor astronômico.");
    } finally {
      setLoading(false);
    }
  };

  const bg1 = result ? result.house.bg1 : "#F4EAE0";
  const bg2 = result ? result.house.bg2 : "#EADAC8";
  const deep = result ? result.house.envDark : "#101622";

  return (
    <div className="v2-root">
      <V2TopNav activeTab="free" backTo={{ label: "← Home", to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          padding: isMob ? "78px 20px calc(108px + env(safe-area-inset-bottom, 0px))" : "96px min(4vw, 56px) 84px",
          background: `linear-gradient(155deg, ${bg1} 0%, ${bg2} 100%)`,
          transition: "background 520ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 28px" }}>
            <span style={{ display: "inline-flex", padding: "6px 14px", borderRadius: 999, background: "rgba(255,255,255,0.84)", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: deep, marginBottom: 14 }}>
              ✦ Consulta Grátis · Cálculo Astronômico Real
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 4.8vw, 56px)", lineHeight: 1.03, color: deep, marginBottom: 12 }}>
              Por Que Seu Ano Está Assim?
            </h1>
            <p style={{ fontSize: "clamp(15px, 1.5vw, 17px)", lineHeight: 1.48, color: "rgba(16,22,34,0.78)" }}>
              Descubra grátis qual das 12 Casas você ativou no seu último aniversário — e veja na prática se bate com o que você viveu.
            </p>
          </div>

          {!loading && !result && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMob ? "1fr" : "0.86fr 1.14fr",
                gap: isMob ? 18 : 28,
                alignItems: "stretch"
              }}
            >
              {/* PAINEL EDITORIAL DO THEO NO ESTÚDIO COM MAPA ORBITAL */}
              <div
                style={{
                  position: "relative",
                  borderRadius: isMob ? 24 : 28,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  minHeight: isMob ? undefined : 460,
                  background: "#0B101B",
                  border: "1.5px solid rgba(255,255,255,0.85)",
                  boxShadow: "0 28px 64px -22px rgba(16,22,34,0.2)"
                }}
              >
                <div style={{ position: isMob ? "relative" : "absolute", inset: isMob ? undefined : 0, aspectRatio: isMob ? "16 / 9" : undefined, width: "100%" }}>
                  <img
                    src="/images/abertura/theo-studio.jpg"
                    alt="Theo no estúdio analisando a órbita solar"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "52% 16%",
                      display: "block"
                    }}
                  />
                  {!isMob && (
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(180deg, rgba(11,16,27,0.05) 38%, rgba(11,16,27,0.9) 100%)"
                      }}
                    />
                  )}
                </div>
                <div style={{ position: "relative", zIndex: 2, padding: isMob ? "16px 18px 18px" : "20px 22px", color: "#FFFDF9" }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993", marginBottom: 6 }}>
                    ✦ Guia Theo · Prova Real
                  </div>
                  <div className="v2-serif" style={{ fontSize: isMob ? 20 : 24, lineHeight: 1.15, marginBottom: 6 }}>
                    O seu último aniversário explica o ano que você está vivendo.
                  </div>
                  <p style={{ fontSize: 13, lineHeight: 1.45, color: "rgba(255,253,249,0.82)", margin: 0 }}>
                    Calculamos a coordenada exata onde você celebrou para mostrar qual Casa foi ativada — antes de você planejar o próximo ciclo.
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.94)",
                  border: "1.5px solid rgba(255,255,255,0.98)",
                  borderRadius: isMob ? 24 : 28,
                  padding: isMob ? "24px 20px" : "32px 30px",
                  boxShadow: "0 32px 72px -24px rgba(16,22,34,0.22)"
                }}
              >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: deep, opacity: 0.7 }}>
                  {birthDate && birthCity.trim() && !editingNatal ? "Seus dados natais salvos" : "Seus dados natais"}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {sign && (
                    <span style={{ padding: "5px 12px", borderRadius: 999, background: deep, color: "#F5D993", fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                      Sol em {sign}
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
                      Editar dados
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
                      {name || "Viajante"}
                    </div>
                    <div style={{ fontSize: 13.5, color: "rgba(16,22,34,0.74)", lineHeight: 1.45 }}>
                      Nascido em <strong>{formatBrDate(birthDate)}</strong> ·{" "}
                      <strong>{noTime ? "12:00 (aprox.)" : birthTime || "12:00"}</strong> ·{" "}
                      <strong>{birthCity}</strong>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Name" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        Seu nome
                      </label>
                      <input
                        id="v2Name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ex.: Marina"
                        required
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#FFFFFF" }}
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Date" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        Data de nascimento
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
                        Horário de nascimento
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
                        Não sei a hora exata
                      </label>
                    </div>

                    {/* REUTILIZANDO 100% O CityAutocomplete.tsx REAL DA V1 (COM cityAliases.ts!) */}
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        Cidade onde nasceu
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
                        placeholder="Digite e escolha na lista (ex.: Recife, Nova York...)"
                        required
                        className="!h-[50px] !rounded-[14px] !text-[16px] !font-semibold"
                      />
                    </div>
                  </>
                )}

                <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                    Onde você passou seu último aniversário?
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
                      placeholder="Digite a cidade e escolha na lista..."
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
                    Passei na mesma cidade em que nasci
                  </label>
                </div>
              </div>

              {error && (
                <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                  {error}
                </div>
              )}

              <button className="v2-specular-btn" style={{ width: "100%", marginTop: 20 }} type="submit">
                Descobrir o que ativei no último aniversário →
              </button>
              <p style={{ marginTop: 14, textAlign: "center", fontSize: 12, color: "rgba(16,22,34,0.56)" }}>
                Cálculo astronômico real (Swiss Ephemeris) · 100% gratuito · Sem cadastro obrigatório.
              </p>
            </form>
            </div>
          )}

          {loading && (
            <div style={{ maxWidth: 740, margin: "0 auto", background: "#0B101B", color: "#FFF8E6", borderRadius: 28, padding: "48px 28px", textAlign: "center", boxShadow: "0 32px 72px -20px rgba(11,16,27,0.45)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 14, color: "#F5D993", fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase" }}>
                <SolarLoadingOrb label="Calculando sua Revolução Solar" />
              </div>
              <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: "clamp(22px, 4vw, 34px)", fontWeight: 800, letterSpacing: "0.14em", marginBottom: 12 }}>
                {cipherText}
              </div>
              <p style={{ fontSize: 14, color: "rgba(255,248,230,0.68)" }}>
                Posicionando o Sol exato do seu último aniversário...
              </p>
            </div>
          )}

          {result && (
            <div style={{ maxWidth: 740, margin: "0 auto" }}>
              {/* RESULTADO + VÍDEO REAL DA CASA + DIAGNÓSTICO + PONTE PARA O PRÓXIMO ANO */}
              <div
                style={{
                  background: "rgba(255,255,255,0.94)",
                  border: "1.5px solid rgba(255,255,255,0.98)",
                  borderRadius: isMob ? 24 : 28,
                  padding: isMob ? "22px 20px" : 28,
                  boxShadow: "0 28px 64px -22px rgba(16,22,34,0.18)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 18
                }}
              >
                <div style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 18, overflow: "hidden", background: result.house.envDark }}>
                  <video
                    src={result.house.video}
                    poster={result.house.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </div>

                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: result.house.env, marginBottom: 6 }}>
                    DIAGNÓSTICO {result.pastYear} · {result.cityShort.toUpperCase()} · CASA {result.house.code}
                  </div>
                  <h2 className="v2-serif" style={{ fontSize: "clamp(26px, 3vw, 38px)", lineHeight: 1.06, color: result.house.envDark, marginBottom: 8 }}>
                    {result.house.title}
                  </h2>
                  <p style={{ fontSize: 15, lineHeight: 1.54, color: "#1E293B" }}>
                    Ao passar seu aniversário de <strong>{result.pastYear}</strong> em <strong>{result.cityShort}</strong>, você ativou a{" "}
                    <strong>Casa {result.house.code} ({result.house.cover})</strong>. {result.house.copy}
                  </p>
                  {result.usedApproximateTime && (
                    <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 12, background: "rgba(217, 119, 6, 0.1)", border: "1px solid rgba(217, 119, 6, 0.25)", fontSize: 12.5, color: "#92400E", fontWeight: 600 }}>
                      Horário aproximado (12:00) usado no cálculo — para precisão exata das 12 Casas, confirme a hora na certidão.
                    </div>
                  )}
                </div>

                {/* SINAIS NA PRÁTICA — BATEU COM O QUE VOCÊ VIVEU? */}
                <div style={{ borderRadius: 20, padding: 18, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.08)" }}>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: result.house.envDark, marginBottom: 10 }}>
                    ✦ É por isso que seu ano tem sido assim · Sinais da Casa {result.house.code}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {result.house.signals.map((sig) => (
                      <div
                        key={sig.tag}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 10,
                          padding: "10px 12px",
                          borderRadius: 12,
                          background: "#FFFFFF",
                          border: "1px solid rgba(16,22,34,0.06)"
                        }}
                      >
                        <span style={{ color: result.house.env, fontWeight: 900, fontSize: 14, lineHeight: 1.3 }}>✓</span>
                        <div style={{ fontSize: 13.5, lineHeight: 1.4, color: "#1E293B" }}>
                          <strong style={{ color: "#101622" }}>{sig.tag}:</strong> {sig.line}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TERMÔMETRO DAS 8 ÁREAS NO ÚLTIMO CICLO */}
                {(() => {
                  const matrixHouse = (FOCUS_MATRIX as Record<string, any>)[String(result.house.id)] || {};
                  const aff = AFFINITY_MATRIX_V2[result.house.id] || AFFINITY_MATRIX_V2[1];
                  return (
                    <div style={{ borderRadius: 20, padding: 18, background: "#FAF6F0", border: "1.5px solid rgba(16,22,34,0.08)" }}>
                      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: result.house.envDark, marginBottom: 10 }}>
                        ✦ Intensidade desse ciclo nas 8 áreas da sua vida
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(4, 1fr)", gap: 8 }}>
                        {FOCUS_AREA_METADATA.map((area) => {
                          const sc = matrixHouse[area.id]?.match ?? aff[area.id] ?? 80;
                          const isTop = sc >= 88;
                          return (
                            <div
                              key={area.id}
                              style={{
                                padding: "10px 12px",
                                borderRadius: 12,
                                background: "#FFFFFF",
                                border: isTop ? `1.5px solid ${result.house.env}` : "1px solid rgba(16,22,34,0.07)"
                              }}
                            >
                              <div style={{ fontSize: 11.5, fontWeight: 700, color: "#384357", marginBottom: 4 }}>
                                {area.label.split(" ")[0]}
                              </div>
                              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                                <span style={{ fontSize: 15, fontWeight: 800, color: isTop ? result.house.env : "#101622" }}>
                                  {sc}%
                                </span>
                                <div style={{ flex: 1, height: 5, borderRadius: 999, background: "rgba(16,22,34,0.08)", overflow: "hidden" }}>
                                  <div style={{ width: `${sc}%`, height: "100%", borderRadius: 999, background: isTop ? result.house.env : "rgba(16,22,34,0.38)" }} />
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
                    ✦ SEU PRÓXIMO ANIVERSÁRIO ({result.nextYear}) · ESCOLHA CONSCIENTE
                  </div>
                  <p style={{ fontSize: 14.5, lineHeight: 1.5, color: "rgba(255,248,230,0.9)" }}>
                    Se essa leitura bate com o que você viveu em <strong>{result.cityShort}</strong>, você não precisa deixar <strong>{result.nextYear}</strong> no piloto automático — escolha qual Casa quer ativar no seu próximo aniversário e descubra as cidades exatas.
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
                      ? `Escolher meu destino de ${result.nextYear} →`
                      : `Escolher minha Casa para ${result.nextYear} →`}
                  </button>

                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10, paddingTop: 4 }}>
                    <button
                      type="button"
                      onClick={() => {
                        try { sessionStorage.removeItem(FREE_AUDIT_STORAGE_KEY); } catch { /* ignore */ }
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
                      ↺ Testar outra cidade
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
                          color: result.savedId ? "#0A4B37" : result.house.env,
                          cursor: result.savedId ? "default" : "pointer"
                        }}
                      >
                        {result.savedId ? "✓ Salvo no seu histórico" : savingFree ? "Salvando..." : "Salvar no meu histórico"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <V2IosTabBar activeTab="free" />
    </div>
  );
}
