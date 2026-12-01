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
  { id: "dinheiro", label: "Dinheiro & Caixa Forte", sub: "Prosperidade, receita e valorização pessoal", houseId: 2, icon: "✦" },
  { id: "carreira", label: "Carreira, Status & Topo", sub: "Autoridade, liderança e visibilidade", houseId: 10, icon: "▲" },
  { id: "amor", label: "Amor & Parceria Madura", sub: "Relacionamento sério, casamento ou sociedades", houseId: 7, icon: "♥" },
  { id: "conexoes", label: "Networking & Aliados", sub: "Novos grupos, clientes, indicações e futuro", houseId: 11, icon: "◈" },
  { id: "protagonismo", label: "Coragem & Novo Começo", sub: "Autonomia, imagem pessoal e virada de fase", houseId: 1, icon: "☀" },
  { id: "saude", label: "Saúde, Corpo & Rotina", sub: "Energia diária, disciplina e produtividade leve", houseId: 6, icon: "●" },
  { id: "lar", label: "Lar, Raízes & Família", sub: "Imóvel, paz emocional e base sólida", houseId: 4, icon: "⌂" },
  { id: "viagens", label: "Viagens & Expansão", sub: "Liberdade, exterior, estudos e novos horizontes", houseId: 9, icon: "✈" },
  { id: "comunicacao", label: "Comunicação & Vendas", sub: "Voz ativa, cursos, contratos e negociação", houseId: 3, icon: "◎" },
  { id: "prazer", label: "Criatividade & Romance", sub: "Leveza, paixão, projetos autorais e brilho", houseId: 5, icon: "✧" },
  { id: "renascimento", label: "Transformação Profunda", sub: "Poder pessoal, investimentos e cortar excessos", houseId: 8, icon: "❖" },
  { id: "paz", label: "Paz, Cura & Recarga", sub: "Intuição, calma interior e fechamento de ciclo", houseId: 12, icon: "☾" }
];

function formatBrDate(iso: string): string {
  if (!iso || !iso.includes("-")) return iso;
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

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
  // Padrão honesto: sempre começa em 1 crédito (single), exceto quando a URL solicita explicitamente combo3 ou full_map.
  const [consultScope, setConsultScope] = useState<ConsultScope>(() => {
    if (rawTierParam === "combo3" || rawTierParam === "3") return "combo3";
    if (rawTierParam === "full_map" || rawTierParam === "full") return "full_map";
    return "single";
  });
  const [selectedHouse, setSelectedHouse] = useState<number>(Math.min(12, Math.max(1, initialHouse)));
  const [extraComboHouses, setExtraComboHouses] = useState<number[]>(() => {
    const base = Math.min(12, Math.max(1, initialHouse));
    const prev = base === 1 ? 12 : base - 1;
    const next = base === 12 ? 1 : base + 1;
    return [prev, next];
  });
  const [selectedIntent, setSelectedIntent] = useState<string>(() => {
    const found = INTENTIONS.find((i) => i.houseId === Math.min(12, Math.max(1, initialHouse)));
    return found ? found.id : "dinheiro";
  });

  const [name, setName] = useState(() => sessionStorage.getItem("ps_natal_name") || profile?.full_name || profile?.display_name || "");
  const [birthDate, setBirthDate] = useState(() => sessionStorage.getItem("ps_natal_date") || profile?.birth_date || "");
  const [birthTime, setBirthTime] = useState(() => sessionStorage.getItem("ps_natal_time") || (profile?.birth_time ? String(profile.birth_time).slice(0, 5) : ""));
  const [noTime, setNoTime] = useState(() => sessionStorage.getItem("ps_natal_unknown_time") === "1");
  const [birthCity, setBirthCity] = useState(() => sessionStorage.getItem("ps_natal_place") || profile?.birth_city || "");
  const [birthCoords, setBirthCoords] = useState<CityCoords | undefined>(() =>
    profile?.birth_lat && profile?.birth_lon ? { lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) } : undefined
  );
  const [editingNatal, setEditingNatal] = useState<boolean>(() => {
    const hasDate = Boolean(sessionStorage.getItem("ps_natal_date") || profile?.birth_date);
    const hasCity = Boolean(sessionStorage.getItem("ps_natal_place") || profile?.birth_city);
    return !(hasDate && hasCity);
  });

  const [targetCity, setTargetCity] = useState("");
  const [targetCoords, setTargetCoords] = useState<CityCoords | undefined>();
  const [targetYear, setTargetYear] = useState(() => getNextBirthdayYear(sessionStorage.getItem("ps_natal_date") || profile?.birth_date || null));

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

  const currentCalYear = new Date().getFullYear();
  const quickYears = useMemo(
    () => [String(currentCalYear), String(currentCalYear + 1), String(currentCalYear + 2)],
    [currentCalYear]
  );

  // Hidrata automaticamente os dados natais salvos no perfil assim que a conta carrega
  useEffect(() => {
    if (!profile) return;
    if (!name && (profile.full_name || profile.display_name)) {
      setName(profile.full_name || profile.display_name || "");
    }
    if (!birthDate && profile.birth_date) {
      setBirthDate(profile.birth_date);
    }
    if (!birthTime && profile.birth_time) {
      setBirthTime(String(profile.birth_time).slice(0, 5));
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  // No modo Por Cidade, "combo3" (3 Casas) não faz sentido lógico — volta automaticamente para 1 crédito
  useEffect(() => {
    if (mode === "city" && consultScope === "combo3") {
      setConsultScope("single");
    }
  }, [mode, consultScope]);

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

  const effectiveScope: ConsultScope = mode === "city" && consultScope === "combo3" ? "single" : consultScope;
  const requiredCredits =
    effectiveScope === "full_map" ? fullMapCost : effectiveScope === "combo3" ? combo3Cost : houseCost;

  const hasSavedNatal = Boolean(birthDate && birthCity.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!birthDate || !birthCity.trim()) {
      setEditingNatal(true);
      setError("Informe sua data e cidade de nascimento.");
      return;
    }
    if (mode === "city" && !targetCity.trim()) {
      setError("Digite a cidade onde você pensa em passar seu aniversário.");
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

    const effectiveTier: ConsultationUnlockTier = effectiveScope === "full_map" ? "full_map" : "single";
    const comboCandidates = [
      ...extraComboHouses.filter((h) => h !== desiredHouse),
      desiredHouse === 1 ? 12 : desiredHouse - 1,
      desiredHouse === 12 ? 1 : desiredHouse + 1,
      desiredHouse === 10 ? 2 : 10,
    ].filter((h, i, arr) => h !== desiredHouse && arr.indexOf(h) === i);
    const selectedThreeHouses = [desiredHouse, comboCandidates[0], comboCandidates[1]].sort((a, b) => a - b);

    // Gate real: consulta exige conta + crédito (ou admin)
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent(`/consultar?mode=${mode}&house=${desiredHouse}&tier=${effectiveScope}`)}`);
      return;
    }
    if (!isAdmin && availableCredits < requiredCredits) {
      const pkg = effectiveScope === "full_map" ? "full" : effectiveScope === "combo3" ? "3" : "single";
      navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(`/consultar?mode=${mode}&house=${desiredHouse}&tier=${effectiveScope}`)}`);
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
          houseNum
        );

        let consultationId: string | undefined;
        if (!isAdmin && effectiveScope === "single") {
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
              effectiveScope === "full_map"
                ? `Mapa Completo (12 Casas) — ${cityDisplay} em ${targetYear}`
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
              houses_unlocked: effectiveScope === "full_map" ? 12 : 1,
              unlocked_houses: effectiveScope === "full_map" ? ALL_TWELVE_HOUSES : [houseNum]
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
        effectiveScope === "combo3" ? selectedThreeHouses : undefined
      );

      let consultationId: string | undefined;
      if (!isAdmin && effectiveScope === "single") {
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
            effectiveScope === "full_map"
              ? `Mapa Completo (12 Casas) — Casa ${desiredHouse} em ${targetYear}`
              : effectiveScope === "combo3"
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
            houses_unlocked: effectiveScope === "full_map" ? 12 : effectiveScope === "combo3" ? 3 : 1,
            unlocked_houses:
              effectiveScope === "full_map"
                ? ALL_TWELVE_HOUSES
                : effectiveScope === "combo3"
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

  // Atmosfera neutra solar (#F4EAE0) no modo Por Cidade; cor da Casa em Por Casa / Por Intenção
  const stageBg =
    mode === "city"
      ? "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)"
      : `linear-gradient(155deg, ${activeHouseObj.bg1} 0%, ${activeHouseObj.bg2} 100%)`;
  const stageInk = mode === "city" ? "#101622" : activeHouseObj.envDark;
  const stageAccent = mode === "city" ? "#8B5E12" : activeHouseObj.env;

  const shortTargetCity = targetCity.split(",")[0]?.trim();

  const submitLabel = !user
    ? "Entrar e calcular meu ano →"
    : !isAdmin && availableCredits < requiredCredits
      ? "Liberar créditos e consultar →"
      : mode === "city"
        ? effectiveScope === "full_map"
          ? `Testar ${shortTargetCity || "cidade"} + Abrir 12 Casas →`
          : `Descobrir a Casa de ${shortTargetCity || "sua cidade"} →`
        : effectiveScope === "full_map"
          ? "Liberar Mapa das 12 Casas →"
          : effectiveScope === "combo3"
            ? "Comparar 3 Casas agora →"
            : `Consultar Casa ${activeHouseObj.code} agora →`;

  const inputStyle: React.CSSProperties = {
    height: 50,
    padding: "0 14px",
    borderRadius: 14,
    border: "1.5px solid rgba(16,22,34,0.15)",
    background: "#FFFFFF",
    fontSize: 16,
    fontWeight: 600,
    color: "#101622"
  };

  return (
    <div className="v2-root" ref={rootRef}>
      <V2TopNav activeTab="consult" backTo={{ label: "← Home", to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          padding: isMob ? "80px 18px 88px" : "96px min(4vw, 56px) 84px",
          background: stageBg,
          transition: "background 420ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          {/* CABEÇALHO EDITORIAL */}
          <div style={{ textAlign: "center", maxWidth: 680, margin: "0 auto 24px" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.88)",
                border: "1px solid rgba(16,22,34,0.08)",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: stageInk,
                marginBottom: 14
              }}
            >
              <span>✦ Ciclo Solar {targetYear}</span>
              {user && !isAdmin && (
                <>
                  <span style={{ opacity: 0.3 }}>·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#7A4C05" }}>
                    <SolarCoin size={14} />
                    <span>{formatCredits(availableCredits)}</span>
                  </span>
                </>
              )}
              {user && isAdmin && (
                <>
                  <span style={{ opacity: 0.3 }}>·</span>
                  <span>Admin</span>
                </>
              )}
            </div>

            <h1 className="v2-serif" style={{ fontSize: "clamp(30px, 4.4vw, 50px)", lineHeight: 1.04, color: stageInk, marginBottom: 10 }}>
              {mode === "city"
                ? "Descubra o Que Uma Cidade Ativa no Seu Ano"
                : mode === "intent"
                  ? "Comece Pelo Que Você Quer Viver"
                  : "Escolha Onde Passar Seu Aniversário"}
            </h1>
            <p style={{ fontSize: "clamp(14.5px, 1.35vw, 16.5px)", lineHeight: 1.5, color: "rgba(16,22,34,0.76)" }}>
              {mode === "city"
                ? "Informe a cidade que você tem em mente — calculamos exatamente qual Casa Solar ela acende na sua virada."
                : mode === "intent"
                  ? "Escolha seu foco principal para este ciclo e encontre as melhores cidades do mundo para ativá-lo."
                  : "Selecione a Casa Solar desejada e descubra as cidades exatas do planeta que ativam esse tema no seu mapa."}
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
              background: "rgba(255,255,255,0.78)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(16,22,34,0.1)",
              maxWidth: 520,
              margin: "0 auto 22px",
              boxShadow: "0 10px 26px -16px rgba(16,22,34,0.2)"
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

          {/* FORM CARD PRINCIPAL */}
          <form
            onSubmit={handleSubmit}
            style={{
              background: "rgba(255,255,255,0.96)",
              border: "1.5px solid rgba(255,255,255,0.99)",
              borderRadius: isMob ? 24 : 30,
              padding: isMob ? "22px 18px" : "34px 36px",
              boxShadow: "0 32px 72px -24px rgba(16,22,34,0.2)"
            }}
          >
            {/* PASSO 1 · ESCOLHA CONTEXTUAL */}
            {mode === "house" && (
              <div style={{ marginBottom: 26 }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: stageAccent }}>
                    {effectiveScope === "full_map"
                      ? `1. Todas as 12 Casas serão liberadas — por qual abrir primeiro em ${targetYear}?`
                      : `1. Qual Casa você quer ativar em ${targetYear}?`}
                  </div>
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
                          transition: "transform 180ms ease, border-color 180ms ease, background 180ms ease"
                        }}
                      >
                        <img src={envUrls[i]} alt={`Casa ${h.code}`} style={{ height: 52, width: "auto" }} />
                        <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", color: h.envDark }}>
                          {h.code} · {h.cover.split(" & ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Micro-resumo humano da Casa selecionada */}
                <div
                  style={{
                    marginTop: 12,
                    padding: "12px 16px",
                    borderRadius: 14,
                    background: activeHouseObj.bg1,
                    border: `1px solid ${activeHouseObj.env}26`,
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8
                  }}
                >
                  <div style={{ fontSize: 13.5, color: activeHouseObj.envDark, lineHeight: 1.45 }}>
                    <strong>Casa {activeHouseObj.code} · {activeHouseObj.title}:</strong>{" "}
                    <span style={{ opacity: 0.85 }}>{activeHouseObj.oneLiner}</span>
                  </div>
                  <Link
                    to={`/casas/${activeHouseObj.id}`}
                    style={{
                      fontSize: 12,
                      fontWeight: 800,
                      color: activeHouseObj.envDark,
                      textDecoration: "underline",
                      whiteSpace: "nowrap"
                    }}
                  >
                    Ver detalhes da Casa {activeHouseObj.code} →
                  </Link>
                </div>
              </div>
            )}

            {mode === "intent" && (
              <div style={{ marginBottom: 26 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: stageAccent, marginBottom: 12 }}>
                  1. Qual é o seu principal desejo para {targetYear}? (12 caminhos)
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 9 }}>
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
                          padding: "13px 15px",
                          borderRadius: 16,
                          border: active ? "2px solid #101622" : "1.5px solid rgba(16,22,34,0.09)",
                          background: active ? "#101622" : "#FAF6F0",
                          color: active ? "#FFF8E6" : "#101622",
                          cursor: "pointer",
                          transition: "all 180ms ease"
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 4 }}>
                          <span style={{ fontSize: 14, fontWeight: 800 }}>{item.label}</span>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              letterSpacing: "0.08em",
                              padding: "2px 7px",
                              borderRadius: 999,
                              background: active ? "rgba(245,217,147,0.16)" : "rgba(16,22,34,0.06)",
                              color: active ? "#F5D993" : "rgba(16,22,34,0.62)",
                              whiteSpace: "nowrap"
                            }}
                          >
                            Casa {String(item.houseId).padStart(2, "0")}
                          </span>
                        </div>
                        <div style={{ fontSize: 12.5, opacity: active ? 0.8 : 0.72, lineHeight: 1.38 }}>{item.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === "city" && (
              <div style={{ marginBottom: 26 }}>
                <label style={{ display: "block", fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: stageAccent, marginBottom: 8 }}>
                  1. Qual cidade você quer testar para o seu aniversário de {targetYear}?
                </label>
                <CityAutocomplete
                  value={targetCity}
                  onChange={(val, _valid, coords) => {
                    setTargetCity(val);
                    setTargetCoords(coords);
                  }}
                  placeholder="Ex.: Nova York, Lisboa, Buenos Aires, Florianópolis..."
                  variant="light"
                />
                <div style={{ fontSize: 12.5, color: "rgba(16,22,34,0.62)", marginTop: 7 }}>
                  Calculamos o mapa da sua Revolução Solar exata nessa coordenada e revelamos qual das 12 Casas ela ativa para você.
                </div>
              </div>
            )}

            {/* PASSO 2 · SEUS DADOS NATAIS + ANO DO ANIVERSÁRIO */}
            <div style={{ paddingTop: 20, borderTop: "1px solid rgba(16,22,34,0.08)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  2. Seus dados natais &amp; ano da virada
                </div>
                {hasSavedNatal && !editingNatal && (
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

              {/* Cartão compacto quando o usuário já tem dados natais salvos */}
              {hasSavedNatal && !editingNatal ? (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMob ? "1fr" : "1.35fr 0.65fr",
                    gap: 12,
                    alignItems: "center",
                    padding: "16px 18px",
                    borderRadius: 18,
                    background: "#FAF6F0",
                    border: "1px solid rgba(16,22,34,0.08)"
                  }}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", marginBottom: 3 }}>
                      {name || "Viajante"}
                    </div>
                    <div style={{ fontSize: 13.5, color: "rgba(16,22,34,0.74)", lineHeight: 1.45 }}>
                      Nascido em <strong>{formatBrDate(birthDate)}</strong> ·{" "}
                      <strong>{noTime ? "12:00 (aprox.)" : birthTime || "12:00"}</strong> ·{" "}
                      <strong>{birthCity}</strong>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.58)" }}>
                      Ano do aniversário
                    </span>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      {quickYears.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setTargetYear(yr)}
                          style={{
                            height: 36,
                            padding: "0 13px",
                            borderRadius: 999,
                            border: targetYear === yr ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                            background: targetYear === yr ? "#101622" : "#FFFFFF",
                            color: targetYear === yr ? "#FFF8E6" : "#101622",
                            fontSize: 13,
                            fontWeight: 800,
                            cursor: "pointer"
                          }}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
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
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="cYear" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                      Ano do aniversário
                    </label>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <input
                        id="cYear"
                        type="number"
                        min={2025}
                        max={2035}
                        value={targetYear}
                        onChange={(e) => setTargetYear(e.target.value)}
                        style={{ ...inputStyle, width: 108, fontWeight: 700 }}
                      />
                      <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
                        {quickYears.map((yr) => (
                          <button
                            key={yr}
                            type="button"
                            onClick={() => setTargetYear(yr)}
                            style={{
                              height: 36,
                              padding: "0 11px",
                              borderRadius: 999,
                              border: targetYear === yr ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                              background: targetYear === yr ? "#101622" : "#FAF6F0",
                              color: targetYear === yr ? "#FFF8E6" : "#101622",
                              fontSize: 12.5,
                              fontWeight: 800,
                              cursor: "pointer"
                            }}
                          >
                            {yr}
                          </button>
                        ))}
                      </div>
                    </div>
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
                      style={inputStyle}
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
                      style={{ ...inputStyle, opacity: noTime ? 0.45 : 1 }}
                    />
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, fontWeight: 700, color: "#384357", cursor: "pointer" }}>
                      <input type="checkbox" checked={noTime} onChange={(e) => setNoTime(e.target.checked)} />
                      Não sei a hora exata (usa 12:00)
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
              )}
            </div>

            {error && (
              <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                {error}
              </div>
            )}

            {/* PASSO 3 · ALCANCE DA LEITURA (ADAPTADO LOGICAMENTE AO MODO ESCOLHIDO) */}
            <div style={{ marginTop: 22, padding: 16, borderRadius: 18, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.08)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  3. Quanto você quer abrir agora?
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

              {mode === "city" ? (
                <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(2, 1fr)", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => setConsultScope("single")}
                    style={{
                      padding: "13px 16px",
                      borderRadius: 14,
                      border: effectiveScope === "single" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                      background: effectiveScope === "single" ? "#101622" : "#FFFFFF",
                      color: effectiveScope === "single" ? "#FFF8E6" : "#101622",
                      textAlign: "left",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 14, fontWeight: 800 }}>Só esta cidade</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 800 }}>
                        <SolarCoin size={14} />
                        <span>{formatCredits(houseCost)}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, opacity: 0.78 }}>Revela a Casa ativada por esta cidade + 8 Áreas abertas</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultScope("full_map")}
                    style={{
                      padding: "13px 16px",
                      borderRadius: 14,
                      border: effectiveScope === "full_map" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                      background: effectiveScope === "full_map" ? "#101622" : "#FFFFFF",
                      color: effectiveScope === "full_map" ? "#FFF8E6" : "#101622",
                      textAlign: "left",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 3 }}>
                      <span style={{ fontSize: 14, fontWeight: 800 }}>Cidade + Mapa 12 Casas</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 800 }}>
                        <SolarCoin size={14} />
                        <span>{formatCredits(fullMapCost)}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, opacity: 0.78 }}>Testa esta cidade e já abre todas as outras 11 Casas do ano</div>
                  </button>
                </div>
              ) : (
                <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 9 }}>
                  <button
                    type="button"
                    onClick={() => setConsultScope("single")}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 14,
                      border: effectiveScope === "single" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                      background: effectiveScope === "single" ? "#101622" : "#FFFFFF",
                      color: effectiveScope === "single" ? "#FFF8E6" : "#101622",
                      textAlign: "left",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800 }}>Só a Casa {activeHouseObj.code}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800 }}>
                        <SolarCoin size={13} />
                        <span>{formatCredits(houseCost)}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.76 }}>Cidades desta Casa + 8 Áreas abertas</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultScope("combo3")}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 14,
                      border: effectiveScope === "combo3" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                      background: effectiveScope === "combo3" ? "#101622" : "#FFFFFF",
                      color: effectiveScope === "combo3" ? "#FFF8E6" : "#101622",
                      textAlign: "left",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800 }}>Comparar 3 Casas</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800 }}>
                        <SolarCoin size={13} />
                        <span>{formatCredits(combo3Cost)}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.76 }}>Casa {activeHouseObj.code} + 2 Casas à sua escolha</div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConsultScope("full_map")}
                    style={{
                      padding: "12px 14px",
                      borderRadius: 14,
                      border: effectiveScope === "full_map" ? "2px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                      background: effectiveScope === "full_map" ? "#101622" : "#FFFFFF",
                      color: effectiveScope === "full_map" ? "#FFF8E6" : "#101622",
                      textAlign: "left",
                      cursor: "pointer"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 2 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 800 }}>Mapa 12 Casas</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 11.5, fontWeight: 800 }}>
                        <SolarCoin size={13} />
                        <span>{formatCredits(fullMapCost)}</span>
                      </span>
                    </div>
                    <div style={{ fontSize: 12, opacity: 0.76 }}>Todas as 12 Casas + 8 Áreas liberadas</div>
                  </button>
                </div>
              )}

              {effectiveScope === "combo3" && mode !== "city" && (
                <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed rgba(16,22,34,0.12)" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#101622", marginBottom: 8 }}>
                    Além da Casa {String(desiredHouse).padStart(2, "0")}, escolha mais 2 Casas para comparar:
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
                            padding: "6px 11px",
                            borderRadius: 999,
                            fontSize: 11.5,
                            fontWeight: 800,
                            border: picked ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                            background: picked ? "#101622" : "#FFFFFF",
                            color: picked ? "#FFF8E6" : "#101622",
                            cursor: "pointer"
                          }}
                        >
                          Casa {h.code} · {h.cover.split(" & ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* BARRA FINAL DE AÇÃO TRANSPARENTE */}
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12 }}>
              <button
                type="submit"
                disabled={loading}
                className="v2-specular-btn"
                style={{ width: "100%", height: 56, fontSize: 15.5, justifyContent: "center", gap: 10 }}
              >
                {loading ? (
                  <SolarLoadingOrb label="Calculando seu mapa solar..." />
                ) : (
                  <>
                    <span>{submitLabel}</span>
                    {user && !isAdmin && availableCredits >= requiredCredits && (
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "3px 9px 3px 6px",
                          borderRadius: 999,
                          background: "rgba(255,255,255,0.14)",
                          fontSize: 12,
                          fontWeight: 800
                        }}
                      >
                        <SolarCoin size={13} />
                        <span>{formatCredits(requiredCredits)}</span>
                      </span>
                    )}
                  </>
                )}
              </button>

              <div style={{ textAlign: "center" }}>
                <Link
                  to="/consulta-gratis"
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "rgba(16,22,34,0.68)",
                    textDecoration: "underline",
                    textUnderlineOffset: 3
                  }}
                >
                  Prefere testar seu último aniversário de graça antes?
                </Link>
              </div>
            </div>
          </form>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="consult" />
    </div>
  );
}
