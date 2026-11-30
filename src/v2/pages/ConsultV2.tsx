import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import CityAutocomplete, { type CityCoords } from "@/components/CityAutocomplete";
import { API_URL, getNextBirthdayYear, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { chargeAndSaveConsultationV1, enrichResultForTier, saveConsultation } from "@/lib/consultations";
import { ALL_TWELVE_HOUSES, type ConsultationUnlockTier } from "@/lib/consultationUnlocks";
import { chargeConsultation } from "@/lib/credits";
import { usePricing } from "@/hooks/usePricing";
import { prewarmSolarApi } from "@/lib/pastAuditClient";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { HOUSES_V2, getHouseV2 } from "../data/housesV2";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { SolarLoadingOrb, useSolarScrollReveal } from "../components/SolarMotion";
import "../v2.css";

type ConsultMode = "city" | "house" | "intent";
type ConsultScope = "single" | "combo3" | "full_map";

const INTENTIONS = [
  { id: "dinheiro", label: "Dinheiro & Caixa Forte", sub: "Prosperidade, receita e valorização", houseId: 2, icon: "✦" },
  { id: "amor", label: "Amor & Parceria Madura", sub: "Relacionamento sério ou sociedades", houseId: 7, icon: "♥" },
  { id: "carreira", label: "Carreira & Topo", sub: "Autoridade, liderança e visibilidade", houseId: 10, icon: "▲" },
  { id: "saude", label: "Saúde & Rotina Leve", sub: "Constância, corpo e produtividade", houseId: 6, icon: "●" },
  { id: "viagens", label: "Viagens & Expansão", sub: "Liberdade, exterior e novos horizontes", houseId: 9, icon: "✈" },
  { id: "paz", label: "Paz & Recarga Profunda", sub: "Intuição, calma e fechamento de ciclo", houseId: 12, icon: "☾" }
];

export default function ConsultV2() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, refreshProfile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { getCost } = usePricing();
  const houseCost = getCost("cost_house_1", 1);
  const fullMapCost = getCost("cost_full_map", 7);
  const combo3Cost = houseCost * 3;

  const initialMode = (searchParams.get("mode") as ConsultMode) || "house";
  const initialHouse = Number(searchParams.get("house")) || 2;
  const rawTierParam = searchParams.get("tier") || "";

  const [mode, setMode] = useState<ConsultMode>(["city", "house", "intent"].includes(initialMode) ? initialMode : "house");
  const [consultScope, setConsultScope] = useState<ConsultScope>(() => {
    if (rawTierParam === "combo3" || rawTierParam === "3") return "combo3";
    if (rawTierParam === "full_map" || rawTierParam === "full") return "full_map";
    if (rawTierParam === "single") return "single";
    return (profile?.credits ?? 0) >= 7 ? "full_map" : "single";
  });
  const [selectedHouse, setSelectedHouse] = useState<number>(Math.min(12, Math.max(1, initialHouse)));
  const [extraComboHouses, setExtraComboHouses] = useState<number[]>(() => {
    const base = Math.min(12, Math.max(1, initialHouse));
    const prev = base === 1 ? 12 : base - 1;
    const next = base === 12 ? 1 : base + 1;
    return [prev, next];
  });
  const [selectedIntent, setSelectedIntent] = useState<string>("dinheiro");

  const [name, setName] = useState(() => sessionStorage.getItem("ps_natal_name") || profile?.display_name || "");
  const [birthDate, setBirthDate] = useState(() => sessionStorage.getItem("ps_natal_date") || "");
  const [birthTime, setBirthTime] = useState(() => sessionStorage.getItem("ps_natal_time") || "");
  const [noTime, setNoTime] = useState(() => sessionStorage.getItem("ps_natal_unknown_time") === "1");
  const [birthCity, setBirthCity] = useState(() => sessionStorage.getItem("ps_natal_place") || "");
  const [birthCoords, setBirthCoords] = useState<CityCoords | undefined>();

  const [targetCity, setTargetCity] = useState("");
  const [targetCoords, setTargetCoords] = useState<CityCoords | undefined>();
  const [targetYear, setTargetYear] = useState(() => getNextBirthdayYear(sessionStorage.getItem("ps_natal_date")));

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  const envUrls = useMemo(() => HOUSES_V2.map((h) => getEnvelopeDataUrl(h)), []);
  const desiredHouse =
    mode === "intent"
      ? INTENTIONS.find((i) => i.id === selectedIntent)?.houseId || 2
      : selectedHouse;
  const activeHouseObj = getHouseV2(desiredHouse);
  const availableCredits = profile?.credits ?? 0;
  const rootRef = useRef<HTMLDivElement>(null);
  useSolarScrollReveal(rootRef);

  useEffect(() => {
    prewarmSolarApi();
    document.title = "Consultar Meu Próximo Ano — Protocolo Solar";
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (birthDate) setTargetYear(getNextBirthdayYear(birthDate));
  }, [birthDate]);

  async function resolveCityFallback(raw: string): Promise<{ display: string; coords: CityCoords } | null> {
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
    if (!birthDate || !birthCity.trim()) {
      setError("Informe sua data e cidade de nascimento.");
      return;
    }
    if (mode === "city" && !targetCity.trim()) {
      setError("Digite a cidade onde você pensa em passar seu próximo aniversário.");
      return;
    }

    const cleanName = name.trim() || "Viajante";
    const safeTime = normalizeBirthTime(noTime ? "12:00" : birthTime || "12:00") || "12:00";

    try {
      sessionStorage.setItem("ps_natal_name", cleanName);
      sessionStorage.setItem("ps_natal_date", birthDate);
      sessionStorage.setItem("ps_natal_time", safeTime);
      sessionStorage.setItem("ps_natal_place", birthCity.trim());
      sessionStorage.setItem("ps_natal_unknown_time", noTime ? "1" : "0");
    } catch { /* ignore */ }

    const effectiveTier: ConsultationUnlockTier = consultScope === "full_map" ? "full_map" : "single";
    const comboCandidates = [
      ...extraComboHouses.filter((h) => h !== desiredHouse),
      desiredHouse === 1 ? 12 : desiredHouse - 1,
      desiredHouse === 12 ? 1 : desiredHouse + 1,
      desiredHouse === 10 ? 2 : 10,
    ].filter((h, i, arr) => h !== desiredHouse && arr.indexOf(h) === i);
    const selectedThreeHouses = [desiredHouse, comboCandidates[0], comboCandidates[1]].sort((a, b) => a - b);
    const requiredCredits =
      consultScope === "full_map" ? fullMapCost : consultScope === "combo3" ? combo3Cost : houseCost;

    // Gate real: consulta do futuro exige conta + crédito (ou admin)
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent(`/consultar?mode=${mode}&house=${desiredHouse}&tier=${consultScope}`)}`);
      return;
    }
    if (!isAdmin && availableCredits < requiredCredits) {
      const pkg = consultScope === "full_map" ? "full" : consultScope === "combo3" ? "3" : "single";
      navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(`/consultar?mode=${mode}&house=${desiredHouse}&tier=${consultScope}`)}`);
      return;
    }

    setLoading(true);
    try {
      const [yyyy, mm, dd] = birthDate.split("-");
      const dob = `${dd}/${mm}/${yyyy}`;

      if (mode === "city") {
        let coords = targetCoords;
        let cityDisplay = targetCity.trim();
        if (!coords) {
          const fb = await resolveCityFallback(cityDisplay);
          if (fb) { coords = fb.coords; cityDisplay = fb.display; }
        }
        if (!coords) throw new Error("Selecione uma cidade válida na lista de sugestões.");

        const auditResp = await fetch(`${API_URL}/audit_past`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            place_of_birth: birthCity.trim(),
            dob,
            time: safeTime,
            past_city: cityDisplay,
            past_lat: coords.lat,
            past_lon: coords.lon,
            target_year: Number(targetYear)
          })
        });
        const auditData = await auditResp.json().catch(() => ({}));
        if (!auditResp.ok) throw new Error(auditData?.error || "Não foi possível calcular esta cidade agora.");

        const houseNum = Math.min(12, Math.max(1, Number(auditData?.house || auditData?.sun_house || 1)));

        // Enrich with all 12 houses for seamless unlocking later
        let allResults: Record<string, any> = {};
        try {
          const enrichResp = await fetch(`${API_URL}/find_all_cities`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: cleanName,
              place_of_birth: birthCity.trim(),
              dob,
              time: safeTime,
              target_year: targetYear,
              alvoId: houseNum
            })
          });
          if (enrichResp.ok) {
            const enrichData = await enrichResp.json();
            if (enrichData?.results) allResults = enrichData.results;
          }
        } catch { /* non-fatal */ }

        const cityThreeHouses = Array.from(
          new Set([
            houseNum,
            ...selectedThreeHouses.filter((h) => h !== houseNum),
            houseNum === 12 ? 1 : houseNum + 1,
            houseNum === 1 ? 12 : houseNum - 1,
          ])
        ).slice(0, 3);

        const payload = enrichResultForTier(
          {
            results: allResults,
            house: houseNum,
            chosen_city: cityDisplay,
            return_time_utc: auditData?.return_time_utc || null,
            return_date: auditData?.return_date || null,
            sun_sign: auditData?.sun_sign || null,
            ascendant: auditData?.ascendant || null
          },
          effectiveTier,
          houseNum,
          consultScope === "combo3" ? cityThreeHouses : undefined
        );

        let consultationId: string | undefined;
        if (!isAdmin && consultScope === "single") {
          consultationId =
            (await chargeAndSaveConsultationV1({
              id: crypto.randomUUID(),
              userId: user.id,
              name: cleanName,
              birthdate: birthDate,
              birthtime: safeTime,
              birth_place: birthCity.trim(),
              year: targetYear,
              mode: "presente",
              goal: houseNum,
              origin: cityDisplay,
              result: payload
            })) ?? undefined;
          await refreshProfile();
        } else {
          const charge = await chargeConsultation({
            userId: user.id,
            currentCredits: availableCredits,
            isAdmin,
            description:
              consultScope === "full_map"
                ? `Mapa Completo (12 Casas) — ${cityDisplay} em ${targetYear}`
                : consultScope === "combo3"
                  ? `Combo 3 Casas (${cityThreeHouses.join(", ")}) — ${cityDisplay} em ${targetYear}`
                  : `Consulta por Cidade — ${cityDisplay} em ${targetYear}`,
            amount: requiredCredits
          });
          if (!charge.ok) throw new Error("Créditos insuficientes para esta consulta.");
          consultationId =
            (await saveConsultation({
              id: crypto.randomUUID(),
              userId: user.id,
              name: cleanName,
              birthdate: birthDate,
              birthtime: safeTime,
              birth_place: birthCity.trim(),
              year: targetYear,
              mode: "presente",
              goal: houseNum,
              origin: cityDisplay,
              result: payload,
              houses_unlocked: consultScope === "full_map" ? 12 : consultScope === "combo3" ? 3 : 1,
              unlocked_houses:
                consultScope === "full_map"
                  ? ALL_TWELVE_HOUSES
                  : consultScope === "combo3"
                    ? cityThreeHouses
                    : [houseNum]
            })) ?? undefined;
          await refreshProfile();
        }

        navigate(`/resultado/${houseNum}${consultationId ? `?consultationId=${consultationId}` : ""}`, {
          state: {
            consultationId,
            userName: cleanName,
            birthDate,
            birthTime: safeTime,
            birthPlace: birthCity.trim(),
            usedApproximateTime: noTime,
            targetYear,
            chosenCity: cityDisplay,
            unlocked: true,
            payload
          }
        });
        return;
      }

      // Modes "house" or "intent": real POST /find_all_cities
      const resp = await fetch(`${API_URL}/find_all_cities`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          place_of_birth: birthCity.trim(),
          dob,
          time: safeTime,
          target_year: targetYear,
          alvoId: desiredHouse
        })
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(data?.error || "Não foi possível calcular seu mapa agora.");

      const payload = enrichResultForTier(
        {
          results: data?.results || {},
          house: desiredHouse,
          return_time_utc: data?.return_time_utc || null,
          return_date: data?.return_date || null,
          sun_sign: data?.sun_sign || null,
          ascendant: data?.ascendant || null
        },
        effectiveTier,
        desiredHouse,
        consultScope === "combo3" ? selectedThreeHouses : undefined
      );

      let consultationId: string | undefined;
      if (!isAdmin && consultScope === "single") {
        consultationId =
          (await chargeAndSaveConsultationV1({
            id: crypto.randomUUID(),
            userId: user.id,
            name: cleanName,
            birthdate: birthDate,
            birthtime: safeTime,
            birth_place: birthCity.trim(),
            year: targetYear,
            mode: "futuro",
            goal: desiredHouse,
            intent: mode === "intent" ? selectedIntent : null,
            result: payload
          })) ?? undefined;
        await refreshProfile();
      } else {
        const charge = await chargeConsultation({
          userId: user.id,
          currentCredits: availableCredits,
          isAdmin,
          description:
            consultScope === "full_map"
              ? `Mapa Completo (12 Casas) — Casa ${desiredHouse} em ${targetYear}`
              : consultScope === "combo3"
                ? `Combo 3 Casas (${selectedThreeHouses.join(", ")}) em ${targetYear}`
                : `Consulta Solar — Casa ${desiredHouse} em ${targetYear}`,
          amount: requiredCredits
        });
        if (!charge.ok) throw new Error("Créditos insuficientes para esta consulta.");
        consultationId =
          (await saveConsultation({
            id: crypto.randomUUID(),
            userId: user.id,
            name: cleanName,
            birthdate: birthDate,
            birthtime: safeTime,
            birth_place: birthCity.trim(),
            year: targetYear,
            mode: "futuro",
            goal: desiredHouse,
            intent: mode === "intent" ? selectedIntent : null,
            result: payload,
            houses_unlocked: consultScope === "full_map" ? 12 : consultScope === "combo3" ? 3 : 1,
            unlocked_houses:
              consultScope === "full_map"
                ? ALL_TWELVE_HOUSES
                : consultScope === "combo3"
                  ? selectedThreeHouses
                  : [desiredHouse]
          })) ?? undefined;
        await refreshProfile();
      }

      navigate(`/resultado/${desiredHouse}${consultationId ? `?consultationId=${consultationId}` : ""}`, {
        state: {
          consultationId,
          userName: cleanName,
          birthDate,
          birthTime: safeTime,
          birthPlace: birthCity.trim(),
          usedApproximateTime: noTime,
          targetYear,
          unlocked: true,
          payload
        }
      });
    } catch (err: any) {
      setError(err?.message || "Erro ao consultar o motor astronômico.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="v2-root" ref={rootRef}>
      <V2TopNav activeTab="consult" backTo={{ label: "← Home", to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          padding: isMob ? "78px 20px 64px" : "96px min(4vw, 56px) 84px",
          background: `linear-gradient(155deg, ${activeHouseObj.bg1} 0%, ${activeHouseObj.bg2} 100%)`,
          transition: "background 420ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 28px" }}>
            <span
              style={{
                display: "inline-flex",
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.86)",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: activeHouseObj.envDark,
                marginBottom: 14
              }}
            >
              ✦ Consulta Solar {targetYear} · {user ? `${isAdmin ? "Admin" : `${availableCredits} crédito(s)`}` : "Swiss Ephemeris Real"}
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 4.8vw, 54px)", lineHeight: 1.03, color: activeHouseObj.envDark, marginBottom: 12 }}>
              Escolha Onde Passar Seu Aniversário
            </h1>
            <p style={{ fontSize: "clamp(14.5px, 1.4vw, 17px)", lineHeight: 1.5, color: "rgba(16,22,34,0.78)" }}>
              Consulte por <strong>Cidade</strong>, por <strong>Casa Solar</strong> ou pela sua <strong>Intenção</strong> principal — usando o mesmo motor astronômico de precisão do Protocolo Solar.
            </p>
          </div>

          {/* 3-MODE SEGMENTED BAR */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 6,
              padding: 6,
              borderRadius: 999,
              background: "rgba(255,255,255,0.68)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(16,22,34,0.1)",
              maxWidth: 520,
              margin: "0 auto 24px"
            }}
          >
            {[
              { id: "house" as const, label: "Por Casa" },
              { id: "city" as const, label: "Por Cidade" },
              { id: "intent" as const, label: "Por Intenção" }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                style={{
                  height: 44,
                  border: 0,
                  borderRadius: 999,
                  background: mode === tab.id ? "#101622" : "transparent",
                  color: mode === tab.id ? "#FFF8E6" : "#101622",
                  fontSize: 13.5,
                  fontWeight: 800,
                  cursor: "pointer",
                  transition: "background 220ms ease, color 220ms ease"
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              background: "rgba(255,255,255,0.95)",
              border: "1.5px solid rgba(255,255,255,0.99)",
              borderRadius: isMob ? 24 : 30,
              padding: isMob ? "22px 18px" : "32px 32px",
              boxShadow: "0 32px 72px -24px rgba(16,22,34,0.22)"
            }}
          >
            {/* MODE-SPECIFIC PICKER */}
            {mode === "house" && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouseObj.env, marginBottom: 12 }}>
                  1. Qual Casa você quer ativar em {targetYear}?
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMob ? "repeat(3, 1fr)" : "repeat(6, 1fr)",
                    gap: 8
                  }}
                >
                  {HOUSES_V2.map((h, i) => {
                    const active = h.id === selectedHouse;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => setSelectedHouse(h.id)}
                        style={{
                          padding: "10px 6px",
                          borderRadius: 16,
                          border: active ? `2px solid ${h.env}` : "1.5px solid rgba(16,22,34,0.08)",
                          background: active ? h.bg1 : "#FAF6F0",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 6,
                          cursor: "pointer",
                          transition: "transform 180ms ease, border-color 180ms ease"
                        }}
                      >
                        <img src={envUrls[i]} alt={`Casa ${h.code}`} style={{ height: 54, width: "auto" }} />
                        <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", color: h.envDark }}>
                          {h.code} · {h.cover.split(" & ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === "intent" && (
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouseObj.env, marginBottom: 12 }}>
                  1. Qual é seu principal objetivo para {targetYear}?
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 10 }}>
                  {INTENTIONS.map((item) => {
                    const active = selectedIntent === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSelectedIntent(item.id);
                          setSelectedHouse(item.houseId);
                        }}
                        style={{
                          textAlign: "left",
                          padding: "14px 16px",
                          borderRadius: 18,
                          border: active ? "2px solid #101622" : "1.5px solid rgba(16,22,34,0.1)",
                          background: active ? "#101622" : "#FAF6F0",
                          color: active ? "#FFF8E6" : "#101622",
                          cursor: "pointer"
                        }}
                      >
                        <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.12em", color: active ? "#F5D993" : "#C9A227", marginBottom: 4 }}>
                          {item.icon} CASA {String(item.houseId).padStart(2, "0")}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 800, marginBottom: 2 }}>{item.label}</div>
                        <div style={{ fontSize: 12.5, opacity: 0.74 }}>{item.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === "city" && (
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouseObj.env, marginBottom: 8 }}>
                  1. Qual cidade você quer testar para {targetYear}?
                </label>
                <CityAutocomplete
                  value={targetCity}
                  onChange={(val, _valid, coords) => {
                    setTargetCity(val);
                    setTargetCoords(coords);
                  }}
                  placeholder="Ex.: Nova York, Lisboa, Florianópolis..."
                  variant="light"
                />
              </div>
            )}

            {/* NATAL DATA */}
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)", marginBottom: 12 }}>
              2. Seus dados natais (para cálculo astronômico individual)
            </div>

            <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1fr 1fr", gap: 14 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="cName" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  Seu nome
                </label>
                <input
                  id="cName"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex.: Marina"
                  required
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="cYear" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  Ano do aniversário
                </label>
                <input
                  id="cYear"
                  type="number"
                  min={2025}
                  max={2035}
                  value={targetYear}
                  onChange={(e) => setTargetYear(e.target.value)}
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 700 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="cDate" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  Data de nascimento
                </label>
                <input
                  id="cDate"
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  required
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600 }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label htmlFor="cTime" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  Horário de nascimento
                </label>
                <input
                  id="cTime"
                  type="time"
                  value={birthTime}
                  disabled={noTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  style={{ height: 50, padding: "0 14px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, opacity: noTime ? 0.45 : 1 }}
                />
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#384357", cursor: "pointer" }}>
                  <input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} />
                  Não sei a hora exata
                </label>
              </div>

              <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  Cidade onde você nasceu
                </label>
                <CityAutocomplete
                  value={birthCity}
                  onChange={(val, _valid, coords) => {
                    setBirthCity(val);
                    setBirthCoords(coords);
                  }}
                  placeholder="Ex.: São Paulo, Rio de Janeiro, Recife..."
                  variant="light"
                />
              </div>
            </div>

            {error && (
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                {error}
              </div>
            )}

            <div style={{ marginTop: 18, padding: 14, borderRadius: 16, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                  3. Alcance da leitura
                </div>
                {user && !isAdmin && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "3px 10px 3px 6px",
                      borderRadius: 999,
                      background: "rgba(212, 145, 24, 0.14)",
                      border: "1px solid rgba(212, 145, 24, 0.35)",
                      color: "#7A4C05",
                      fontSize: 11.5,
                      fontWeight: 800
                    }}
                  >
                    <SolarCoin size={14} />
                    <span>Seu saldo: {formatCredits(availableCredits)}</span>
                  </span>
                )}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setConsultScope("single")}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 12,
                    border: consultScope === "single" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                    background: consultScope === "single" ? "#101622" : "#FFFFFF",
                    color: consultScope === "single" ? "#FFF8E6" : "#101622",
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800 }}>1 Casa</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800, opacity: 0.92 }}>
                      <SolarCoin size={13} />
                      <span>{formatCredits(houseCost)}</span>
                    </span>
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75 }}>8 Áreas abertas + cidades da Casa</div>
                </button>
                <button
                  type="button"
                  onClick={() => setConsultScope("combo3")}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 12,
                    border: consultScope === "combo3" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                    background: consultScope === "combo3" ? "#101622" : "#FFFFFF",
                    color: consultScope === "combo3" ? "#FFF8E6" : "#101622",
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800 }}>3 Casas</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800, opacity: 0.92 }}>
                      <SolarCoin size={13} />
                      <span>{formatCredits(combo3Cost)}</span>
                    </span>
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75 }}>Compare 3 Casas no mesmo mapa</div>
                </button>
                <button
                  type="button"
                  onClick={() => setConsultScope("full_map")}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 12,
                    border: consultScope === "full_map" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                    background: consultScope === "full_map" ? "#101622" : "#FFFFFF",
                    color: consultScope === "full_map" ? "#FFF8E6" : "#101622",
                    textAlign: "left",
                    cursor: "pointer"
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 13.5, fontWeight: 800 }}>Mapa 12 Casas</span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800, opacity: 0.92 }}>
                      <SolarCoin size={13} />
                      <span>{formatCredits(fullMapCost)}</span>
                    </span>
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.75 }}>Todas as 12 Casas + 8 Focos abertos</div>
                </button>
              </div>

              {consultScope === "combo3" && mode !== "city" && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed rgba(16,22,34,0.12)" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, color: "#101622", marginBottom: 8 }}>
                    Além da Casa {String(desiredHouse).padStart(2, "0")}, escolha outras 2 Casas para abrir juntas:
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {HOUSES_V2.filter((h) => h.id !== desiredHouse).map((h) => {
                      const picked = extraComboHouses.filter((x) => x !== desiredHouse).slice(0, 2).includes(h.id);
                      return (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => {
                            setExtraComboHouses((prev) => {
                              const clean = prev.filter((x) => x !== desiredHouse).slice(0, 2);
                              if (clean.includes(h.id)) {
                                return clean.filter((x) => x !== h.id);
                              }
                              return clean.length >= 2 ? [clean[1], h.id] : [...clean, h.id];
                            });
                          }}
                          style={{
                            padding: "6px 10px",
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 800,
                            border: picked ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                            background: picked ? "#101622" : "#FFFFFF",
                            color: picked ? "#FFF8E6" : "#101622",
                            cursor: "pointer"
                          }}
                        >
                          Casa {h.code}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 20 }}>
              <button type="submit" disabled={loading} className="v2-specular-btn" style={{ flex: "1 1 260px" }}>
                {loading
                  ? <SolarLoadingOrb label="Calculando seu mapa solar..." />
                  : !user
                    ? "Entrar e calcular meu ano →"
                    : !isAdmin &&
                        availableCredits <
                          (consultScope === "full_map" ? fullMapCost : consultScope === "combo3" ? combo3Cost : houseCost)
                      ? "Liberar créditos e consultar →"
                      : consultScope === "full_map"
                        ? "Liberar Mapa das 12 Casas →"
                        : consultScope === "combo3"
                          ? "Comparar 3 Casas agora →"
                          : `Consultar Casa ${activeHouseObj.code} agora →`}
              </button>
              <Link to="/consulta-gratis" className="v2-pill-btn" style={{ height: 54, padding: "0 20px", justifyContent: "center" }}>
                Testar último aniversário grátis
              </Link>
            </div>
          </form>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="consult" />
    </div>
  );
}
