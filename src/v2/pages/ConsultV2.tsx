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
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getDateLocaleTag } from "@/lib/astroI18n";
import { getCityMysteryEnvelopeDataUrl, getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { SolarLoadingOrb, useSolarScrollReveal } from "../components/SolarMotion";
import "../v2.css";

type ConsultMode = "city" | "house" | "intent";
type ConsultScope = "single" | "combo3" | "full_map";

const INTENT_HOUSE_MAP: Record<string, { houseId: number; icon: string }> = {
  dinheiro: { houseId: 2, icon: "✦" },
  carreira: { houseId: 10, icon: "▲" },
  amor: { houseId: 7, icon: "♥" },
  conexoes: { houseId: 11, icon: "◈" },
  protagonismo: { houseId: 1, icon: "☀" },
  saude: { houseId: 6, icon: "●" },
  lar: { houseId: 4, icon: "⌂" },
  viagens: { houseId: 9, icon: "✈" },
  comunicacao: { houseId: 3, icon: "◎" },
  prazer: { houseId: 5, icon: "✧" },
  renascimento: { houseId: 8, icon: "❖" },
  paz: { houseId: 12, icon: "☾" },
};

function formatLocalizedDate(iso: string, localeTag: string): string {
  if (!iso || !iso.includes("-")) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString(localeTag);
}

export default function ConsultV2() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, profile, refreshProfile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { locale, ui, housesV2, getHouseV2 } = useLocalizedData();
  const cn = ui.consult;
  const dateTag = getDateLocaleTag(locale);
  const { getCost } = usePricing();
  const houseCost = getCost("cost_house_1", 1);
  const fullMapCost = getCost("cost_full_map", 7);
  const combo3Cost = houseCost * 3;

  const intentions = useMemo(
    () =>
      cn.intents12.map((item) => ({
        ...item,
        houseId: INTENT_HOUSE_MAP[item.id]?.houseId || 2,
        icon: INTENT_HOUSE_MAP[item.id]?.icon || "✦",
      })),
    [cn.intents12]
  );

  const urlHouseRaw = searchParams.get("house");
  const savedPreferredHouse = (() => {
    const fromMeta = Number(user?.user_metadata?.preferred_house);
    if (Number.isFinite(fromMeta) && fromMeta >= 1 && fromMeta <= 12) return fromMeta;
    try {
      const fromLs = Number(localStorage.getItem("ps_preferred_house"));
      if (Number.isFinite(fromLs) && fromLs >= 1 && fromLs <= 12) return fromLs;
    } catch { /* ignore */ }
    return 2;
  })();

  const initialMode = (searchParams.get("mode") as ConsultMode) || "house";
  const initialHouse = Number(urlHouseRaw) || savedPreferredHouse;
  const rawTierParam = searchParams.get("tier") || "";

  const [mode, setMode] = useState<ConsultMode>(["city", "house", "intent"].includes(initialMode) ? initialMode : "house");
  // Padrão honesto: sempre começa em 1 crédito (single), exceto quando a URL solicita explicitamente combo3 ou full_map.
  const [consultScope, setConsultScope] = useState<ConsultScope>(() => {
    if (rawTierParam === "combo3" || rawTierParam === "3") return "combo3";
    if (rawTierParam === "full_map" || rawTierParam === "full") return "full_map";
    return "single";
  });
  const [selectedHouse, setSelectedHouse] = useState<number>(Math.min(12, Math.max(1, initialHouse)));
  const [comboHouses, setComboHouses] = useState<number[]>(() => {
    const base = Math.min(12, Math.max(1, initialHouse));
    const prev = base === 1 ? 12 : base - 1;
    const next = base === 12 ? 1 : base + 1;
    return [base, prev, next];
  });
  const urlIntentRaw = searchParams.get("intent");
  const [selectedIntent, setSelectedIntent] = useState<string>(() => {
    if (urlIntentRaw && INTENT_HOUSE_MAP[urlIntentRaw]) return urlIntentRaw;
    const clamped = Math.min(12, Math.max(1, initialHouse));
    const foundId = Object.entries(INTENT_HOUSE_MAP).find(([, v]) => v.houseId === clamped)?.[0];
    return foundId || "dinheiro";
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

  const envUrls = useMemo(() => housesV2.map((h) => getEnvelopeDataUrl(h, locale)), [housesV2, locale]);
  const desiredHouse =
    mode === "intent"
      ? intentions.find((i) => i.id === selectedIntent)?.houseId || 2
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
    if (!urlHouseRaw) {
      const metaHouse = Number(user?.user_metadata?.preferred_house);
      if (Number.isFinite(metaHouse) && metaHouse >= 1 && metaHouse <= 12) {
        setSelectedHouse(metaHouse);
        const foundId = Object.entries(INTENT_HOUSE_MAP).find(([, v]) => v.houseId === metaHouse)?.[0];
        if (foundId) setSelectedIntent(foundId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile, user?.user_metadata?.preferred_house]);

  // No modo Por Cidade, sempre é consulta direta de 1 crédito (descobrir qual Casa aquela cidade ativa)
  useEffect(() => {
    if (mode === "city" && consultScope !== "single") {
      setConsultScope("single");
    }
  }, [mode, consultScope]);

  useEffect(() => {
    prewarmSolarApi();
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    document.title = cn.pageTitle;
  }, [cn.pageTitle]);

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

  const effectiveScope: ConsultScope = mode === "city" ? "single" : consultScope;
  const requiredCredits =
    effectiveScope === "full_map" ? fullMapCost : effectiveScope === "combo3" ? combo3Cost : houseCost;

  const cityModeCopy = {
    pt: {
      heroSub: "Não vai viajar ou já sabe onde vai estar? Pesquise a cidade onde você mora ou o destino do seu aniversário para descobrir qual das 12 Casas será ativada.",
      step1Label: "1. Onde você vai passar seu aniversário de {year}?",
      placeholder: "Digite a cidade onde você mora ou onde vai passar...",
      helper: "Ex.: \"Moro em São Paulo e vou passar em São Paulo — em qual Casa vou cair?\" Funciona para a sua própria cidade ou qualquer lugar do mundo.",
      sameAsBirthBtn: "Vou passar em {city}",
      scopeTitle: "Descobrir a Casa da sua cidade",
      scopeDesc: "Mostra exatamente qual das 12 Casas é ativada em {city} no seu aniversário de {year} — sem precisar viajar.",
      scopeDescEmpty: "Digite a cidade onde você mora ou vai celebrar para revelar qual das 12 Casas será ativada no seu próximo ciclo."
    },
    es: {
      heroSub: "¿No vas a viajar o ya sabes dónde estarás? Busca la ciudad donde vives o tu destino de cumpleaños para descubrir cuál de las 12 Casas activarás.",
      step1Label: "1. ¿Dónde pasarás tu cumpleaños de {year}?",
      placeholder: "Escribe la ciudad donde vives o donde lo pasarás...",
      helper: "Ej.: \"Vivo en Madrid y pasaré mi cumpleaños en Madrid — ¿en qué Casa caeré?\" Sirve para tu propia ciudad o cualquier destino.",
      sameAsBirthBtn: "Lo pasaré en {city}",
      scopeTitle: "Descubrir la Casa de tu ciudad",
      scopeDesc: "Revela exactamente cuál de las 12 Casas se activa en {city} en tu cumpleaños de {year}.",
      scopeDescEmpty: "Escribe la ciudad donde vives o celebrarás para descubrir qué Casa activarás este año."
    },
    en: {
      heroSub: "Staying home or already have a trip booked? Search the city where you live or where you'll spend your birthday to see which of the 12 Houses it activates.",
      step1Label: "1. Where will you spend your {year} birthday?",
      placeholder: "Type the city where you live or plan to celebrate...",
      helper: "E.g. \"I live in São Paulo and I'm staying in São Paulo — which House do I land in?\" Works for your hometown or anywhere in the world.",
      sameAsBirthBtn: "I'll spend it in {city}",
      scopeTitle: "Reveal this city's House",
      scopeDesc: "Shows exactly which of the 12 Houses activates in {city} on your {year} birthday — no travel required.",
      scopeDescEmpty: "Enter the city where you live or plan to be to reveal which of the 12 Houses your next cycle activates."
    },
    fr: {
      heroSub: "Vous restez chez vous ou votre destination est déjà fixée ? Recherchez votre ville ou le lieu de votre anniversaire pour savoir quelle Maison sera activée.",
      step1Label: "1. Où passerez-vous votre anniversaire {year} ?",
      placeholder: "Tapez la ville où vous vivez ou celle du séjour...",
      helper: "Ex. : « Je vis à Paris et je reste à Paris — dans quelle Maison vais-je tomber ? » Fonctionne pour votre ville ou n'importe où.",
      sameAsBirthBtn: "Je le passe à {city}",
      scopeTitle: "Révéler la Maison de cette ville",
      scopeDesc: "Montre exactement laquelle des 12 Maisons s'active à {city} pour votre anniversaire {year}.",
      scopeDescEmpty: "Indiquez la ville où vous vivez ou célébrerez pour découvrir quelle Maison s'activera."
    },
    it: {
      heroSub: "Resti a casa o sai già dove sarai? Cerca la città in cui vivi o dove passerai il compleanno per scoprire quale delle 12 Case si attiverà.",
      step1Label: "1. Dove passerai il tuo compleanno del {year}?",
      placeholder: "Scrivi la città in cui vivi o dove festeggerai...",
      helper: "Es.: \"Vivo a Milano e resto a Milano — in quale Casa cadrò?\" Funziona per la tua città o qualsiasi destinazione.",
      sameAsBirthBtn: "Lo passerò a {city}",
      scopeTitle: "Scopri la Casa della tua città",
      scopeDesc: "Mostra esattamente quale delle 12 Case si attiva a {city} per il tuo compleanno {year}.",
      scopeDescEmpty: "Inserisci la città in cui vivi o festeggerai per rivelare quale Casa attiverai."
    }
  }[locale];

  const cityMysteryEnvUrl = useMemo(
    () => getCityMysteryEnvelopeDataUrl(targetCity, locale),
    [targetCity, locale]
  );

  const chosenThreeIds = comboHouses;

  const freeComboCopy = {
    pt: { step1: "1. Escolha livremente 3 das 12 Casas para comparar:", desc: "Escolha livremente quaisquer 3 Casas acima para comparar lado a lado", errNeed3: "Escolha 3 Casas acima para comparar no pacote." },
    es: { step1: "1. Elige libremente 3 de las 12 Casas para comparar:", desc: "Elige libremente cualesquiera 3 Casas arriba para comparar", errNeed3: "Elige 3 Casas arriba para comparar en el paquete." },
    en: { step1: "1. Freely pick any 3 of the 12 Houses to compare:", desc: "Freely pick any 3 Houses above to compare side by side", errNeed3: "Pick 3 Houses above to compare in the pack." },
    fr: { step1: "1. Choisissez librement 3 des 12 Maisons à comparer :", desc: "Choisissez librement 3 Maisons ci-dessus à comparer", errNeed3: "Choisissez 3 Maisons ci-dessus pour comparer." },
    it: { step1: "1. Scegli liberamente 3 delle 12 Case da confrontare:", desc: "Scegli liberamente 3 Case qui sopra da confrontare", errNeed3: "Scegli 3 Case qui sopra da confrontare." }
  }[locale];

  const handlePickEnvelope = (houseId: number) => {
    if (effectiveScope !== "combo3") {
      setSelectedHouse(houseId);
      return;
    }
    setComboHouses((prev) => {
      if (prev.includes(houseId)) {
        if (prev.length <= 1) return prev;
        const next = prev.filter((x) => x !== houseId);
        if (houseId === selectedHouse && next.length > 0) {
          setSelectedHouse(next[0]);
        }
        return next;
      }
      setSelectedHouse(houseId);
      return prev.length >= 3 ? [...prev.slice(1), houseId] : [...prev, houseId];
    });
  };

  const hasSavedNatal = Boolean(birthDate && birthCity.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!birthDate || !birthCity.trim()) {
      setEditingNatal(true);
      setError(cn.errBirthMissing);
      return;
    }
    if (mode === "city" && !targetCity.trim()) {
      setError(cn.errTargetCityMissing);
      return;
    }

    const cleanName = name.trim() || ui.freeAudit.travelerDefault;
    const safeTime = normalizeBirthTime(noTime ? "12:00" : birthTime || "12:00") || "12:00";
    const derivedMode =
      Number(targetYear) < currentCalYear
        ? "passado"
        : Number(targetYear) === currentCalYear
          ? "presente"
          : "futuro";

    try {
      sessionStorage.setItem("ps_natal_name", cleanName);
      sessionStorage.setItem("ps_natal_date", birthDate);
      sessionStorage.setItem("ps_natal_time", safeTime);
      sessionStorage.setItem("ps_natal_place", birthCity.trim());
      sessionStorage.setItem("ps_natal_unknown_time", noTime ? "1" : "0");
    } catch { /* ignore */ }

    if (effectiveScope === "combo3" && mode !== "city" && chosenThreeIds.length < 3) {
      setError(freeComboCopy.errNeed3);
      document.getElementById("consult-step1")?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    const effectiveTier: ConsultationUnlockTier = effectiveScope === "full_map" ? "full_map" : "single";
    const selectedThreeHouses = [...chosenThreeIds].slice(0, 3).sort((a, b) => a - b);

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
        if (!coords) throw new Error(cn.errSelectSuggestion);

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
        if (!auditResp.ok) throw new Error(auditData?.error || cn.errCityCalc);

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
              mode: derivedMode,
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
                ? formatUiTemplate(cn.descCityFull, { city: cityDisplay, year: targetYear })
                : formatUiTemplate(cn.descCitySingle, { city: cityDisplay, year: targetYear }),
            amount: requiredCredits
          });
          if (!charge.ok) throw new Error(cn.errNoCredits);
          consultationId =
            (await saveConsultation({
              id: crypto.randomUUID(),
              userId: user.id,
              name: cleanName,
              birthdate: birthDate,
              birthtime: safeTime,
              birth_place: birthCity.trim(),
              year: targetYear,
              mode: derivedMode,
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
      if (!resp.ok) throw new Error(data?.error || cn.errMapCalc);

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
            mode: derivedMode,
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
              ? formatUiTemplate(cn.descHouseFull, { house: desiredHouse, year: targetYear })
              : effectiveScope === "combo3"
                ? `${cn.scopeHouseComboTitle} (${selectedThreeHouses.join(", ")}) — ${targetYear}`
                : formatUiTemplate(cn.descHouseSingle, { house: desiredHouse, year: targetYear }),
          amount: requiredCredits
        });
        if (!charge.ok) throw new Error(cn.errNoCredits);
        consultationId =
          (await saveConsultation({
            id: crypto.randomUUID(),
            userId: user.id,
            name: cleanName,
            birthdate: birthDate,
            birthtime: safeTime,
            birth_place: birthCity.trim(),
            year: targetYear,
            mode: derivedMode,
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
      setError(err?.message || cn.errAstroConnect);
    } finally {
      setLoading(false);
    }
  };

  // Atmosfera editorial creme com aura suave da Casa selecionada no topo (unificada ao Design System V2)
  const stageBg =
    mode === "city"
      ? "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)"
      : `radial-gradient(ellipse 92% 40% at 50% 0%, ${activeHouseObj.bg1} 0%, #F4EAE0 56%, #EADAC8 100%)`;
  const stageInk = "#101622";
  const stageAccent = mode === "city" ? "#8B5E12" : activeHouseObj.env;

  const shortTargetCity = targetCity.split(",")[0]?.trim();

  const submitLabel = !user
    ? cn.submitLogin
    : !isAdmin && availableCredits < requiredCredits
      ? cn.submitBuyCredits
      : mode === "city"
        ? effectiveScope === "full_map"
          ? cn.submitCityFull
          : formatUiTemplate(cn.submitCitySingle, { city: shortTargetCity || cn.submitCityFallback })
        : effectiveScope === "full_map"
          ? cn.submitFullMap
          : effectiveScope === "combo3"
            ? cn.submitCombo3
            : formatUiTemplate(cn.submitHouseSingle, { code: activeHouseObj.code });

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
      <V2TopNav activeTab="consult" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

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
              <span>{formatUiTemplate(cn.eyebrowYear, { year: targetYear })}</span>
              {user && !isAdmin && (
                <>
                  <span style={{ opacity: 0.3 }}>·</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#7A4C05" }}>
                    <SolarCoin size={14} />
                    <span>{formatCredits(availableCredits, locale)}</span>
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
                ? cn.titleCity
                : mode === "intent"
                  ? cn.titleIntent
                  : cn.titleHouse}
            </h1>
            <p style={{ fontSize: "clamp(14.5px, 1.35vw, 16.5px)", lineHeight: 1.5, color: "rgba(16,22,34,0.76)" }}>
              {mode === "city"
                ? cityModeCopy.heroSub
                : mode === "intent"
                  ? cn.subIntent
                  : cn.subHouse}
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
              { id: "house" as const, label: cn.tabHouse },
              { id: "city" as const, label: cn.tabCity },
              { id: "intent" as const, label: cn.tabIntent }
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
              <div id="consult-step1" style={{ marginBottom: 26, scrollMarginTop: 88 }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: stageAccent }}>
                    {effectiveScope === "full_map"
                      ? formatUiTemplate(cn.step1HouseFullMap, { year: targetYear })
                      : effectiveScope === "combo3"
                        ? freeComboCopy.step1
                        : formatUiTemplate(cn.step1HouseSingle, { year: targetYear })}
                  </div>
                  {effectiveScope === "combo3" && (
                    <span
                      style={{
                        padding: "3px 10px",
                        borderRadius: 999,
                        background: "#101622",
                        color: "#F5D993",
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: "0.08em"
                      }}
                    >
                      {chosenThreeIds.length}/3
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: isMob ? "repeat(3, 1fr)" : "repeat(6, 1fr)",
                    gap: 8
                  }}
                >
                  {housesV2.map((h, i) => {
                    const isPrimary = h.id === selectedHouse;
                    const comboSlot = effectiveScope === "combo3" ? chosenThreeIds.indexOf(h.id) : -1;
                    const active = effectiveScope === "combo3" ? comboSlot !== -1 : isPrimary;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handlePickEnvelope(h.id)}
                        style={{
                          position: "relative",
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
                        {effectiveScope === "combo3" && comboSlot !== -1 && (
                          <span
                            style={{
                              position: "absolute",
                              top: 6,
                              right: 6,
                              width: 19,
                              height: 19,
                              borderRadius: 999,
                              background: h.env,
                              color: "#FFFDF9",
                              fontSize: 10,
                              fontWeight: 900,
                              display: "grid",
                              placeItems: "center",
                              boxShadow: "0 4px 10px rgba(0,0,0,0.22)"
                            }}
                          >
                            {comboSlot + 1}
                          </span>
                        )}
                        <img src={envUrls[i]} alt={`${ui.common.houseWord} ${h.code}`} style={{ height: 52, width: "auto" }} />
                        <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.06em", color: h.envDark }}>
                          {h.code} · {h.cover.split(" & ")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Palco Cinema ao Vivo da Casa selecionada (vídeo real casa-01..12.mp4 + resumo editorial) */}
                <div
                  style={{
                    marginTop: 14,
                    borderRadius: 22,
                    overflow: "hidden",
                    background: "#0B101B",
                    border: `1px solid ${activeHouseObj.env}55`,
                    boxShadow: "0 20px 44px -22px rgba(11,16,27,0.45)",
                    display: "grid",
                    gridTemplateColumns: isMob ? "1fr" : "240px 1fr",
                    alignItems: "stretch"
                  }}
                >
                  <div style={{ position: "relative", aspectRatio: isMob ? "16 / 9" : undefined, minHeight: isMob ? undefined : 136, background: "#060D1A", overflow: "hidden" }}>
                    <video
                      key={`consult-preview-${activeHouseObj.id}`}
                      src={activeHouseObj.video}
                      poster={activeHouseObj.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        padding: "4px 10px",
                        borderRadius: 999,
                        background: activeHouseObj.env,
                        color: "#FFFDF9",
                        fontSize: 9.5,
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase"
                      }}
                    >
                      {ui.common.houseUpper} {activeHouseObj.code} · {activeHouseObj.cover}
                    </span>
                  </div>
                  <div
                    style={{
                      padding: isMob ? "14px 16px" : "18px 22px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: 6,
                      color: "#FFF8E6"
                    }}
                  >
                    <div className="v2-serif" style={{ fontSize: isMob ? 19 : 22, lineHeight: 1.15, color: "#FFFFFF" }}>
                      {activeHouseObj.title}
                    </div>
                    <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.48, color: "rgba(255,248,230,0.8)" }}>
                      {activeHouseObj.oneLiner}
                    </p>
                    <div style={{ marginTop: 4 }}>
                      <Link
                        to={`/casas/${activeHouseObj.id}`}
                        style={{
                          fontSize: 12,
                          fontWeight: 800,
                          color: "#F5D993",
                          textDecoration: "underline",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {formatUiTemplate(cn.viewHouseDetails, { code: activeHouseObj.code })}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {mode === "intent" && (
              <div style={{ marginBottom: 26 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: stageAccent, marginBottom: 12 }}>
                  {formatUiTemplate(cn.step1Intent, { year: targetYear })}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(3, 1fr)", gap: 9 }}>
                  {intentions.map((item) => {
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
                            {ui.common.houseWord} {String(item.houseId).padStart(2, "0")}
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
                  {formatUiTemplate(cityModeCopy.step1Label, { year: targetYear })}
                </label>
                <CityAutocomplete
                  value={targetCity}
                  onChange={(val, _valid, coords) => {
                    setTargetCity(val);
                    setTargetCoords(coords);
                  }}
                  placeholder={cityModeCopy.placeholder}
                  variant="light"
                />
                {birthCity.trim() && targetCity.trim().toLowerCase() !== birthCity.trim().toLowerCase() && (
                  <button
                    type="button"
                    onClick={() => {
                      setTargetCity(birthCity.trim());
                      if (birthCoords) setTargetCoords(birthCoords);
                    }}
                    style={{
                      marginTop: 9,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "6px 12px",
                      borderRadius: 999,
                      border: "1px solid rgba(139, 94, 18, 0.28)",
                      background: "rgba(245, 217, 147, 0.22)",
                      color: "#5C3D0A",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer"
                    }}
                  >
                    <span>📍</span>
                    <span>{formatUiTemplate(cityModeCopy.sameAsBirthBtn, { city: birthCity.split(",")[0].trim() })}</span>
                  </button>
                )}
                <div style={{ fontSize: 12.5, lineHeight: 1.48, color: "rgba(16,22,34,0.66)", marginTop: 8 }}>
                  {cityModeCopy.helper}
                </div>
              </div>
            )}

            {/* PASSO 2 · SEUS DADOS NATAIS + ANO DO ANIVERSÁRIO */}
            <div style={{ paddingTop: 20, borderTop: "1px solid rgba(16,22,34,0.08)" }}>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                  {cn.step2Header}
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
                    {cn.changeBtn}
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
                      {name || ui.freeAudit.travelerDefault}
                    </div>
                    <div style={{ fontSize: 13.5, color: "rgba(16,22,34,0.74)", lineHeight: 1.45 }}>
                      <strong>{formatLocalizedDate(birthDate, dateTag)}</strong> · {ui.freeAudit.bornAtSuffix}{" "}
                      <strong>{noTime ? "12:00 (~)" : birthTime || "12:00"}</strong> ·{" "}
                      <strong>{birthCity}</strong>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.58)" }}>
                      {cn.birthdayYearLabel}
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
                      {cn.labelYourName}
                    </label>
                    <input
                      id="cName"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={cn.placeholderYourName}
                      required
                      style={inputStyle}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <label htmlFor="cYear" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                      {cn.birthdayYearLabel}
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
                      {cn.labelBirthDate}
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
                      {cn.labelBirthTime}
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
                      {cn.noTimeLabel}
                    </label>
                  </div>

                  <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                    <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                      {cn.labelBirthCity}
                    </label>
                    <CityAutocomplete
                      value={birthCity}
                      onChange={(val, _valid, coords) => {
                        setBirthCity(val);
                        setBirthCoords(coords);
                      }}
                      placeholder={cn.placeholderBirthCity}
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
                  {cn.step3Header}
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
                    <span>{formatUiTemplate(cn.balanceNote, { amount: formatCredits(availableCredits, locale) })}</span>
                  </span>
                )}
              </div>

              {(() => {
                const scopeOpts: Array<{ key: ConsultScope; tabLabel: string; title: string; desc: string; cost: number }> =
                  mode === "city"
                    ? [
                        {
                          key: "single",
                          tabLabel: formatCredits(houseCost, locale),
                          title: cityModeCopy.scopeTitle,
                          desc: shortTargetCity
                            ? formatUiTemplate(cityModeCopy.scopeDesc, { city: shortTargetCity, year: targetYear })
                            : cityModeCopy.scopeDescEmpty,
                          cost: houseCost
                        }
                      ]
                    : [
                        {
                          key: "single",
                          tabLabel: ui.creditsPage.buy.tab1,
                          title: formatUiTemplate(cn.scopeHouseSingleTitle, { code: activeHouseObj.code }),
                          desc: cn.scopeHouseSingleDesc,
                          cost: houseCost
                        },
                        {
                          key: "combo3",
                          tabLabel: ui.creditsPage.buy.tab3,
                          title: cn.scopeHouseComboTitle,
                          desc: freeComboCopy.desc,
                          cost: combo3Cost
                        },
                        {
                          key: "full_map",
                          tabLabel: ui.creditsPage.buy.tab12,
                          title: cn.scopeHouseFullTitle,
                          desc: cn.scopeHouseFullDesc,
                          cost: fullMapCost
                        }
                      ];

                const activeIdx = Math.max(0, scopeOpts.findIndex((o) => o.key === effectiveScope));
                const activeOpt = scopeOpts[activeIdx] || scopeOpts[0];
                const colCount = scopeOpts.length;

                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {colCount > 1 && (
                      <div
                        className="v2-tier-seg"
                        role="tablist"
                        style={{
                          gridTemplateColumns: `repeat(${colCount}, 1fr)`,
                          maxWidth: 460,
                          width: "100%",
                          margin: "2px auto 0"
                        }}
                      >
                        <div
                          className="v2-tier-thumb"
                          style={{
                            width: `calc((100% - 10px) / ${colCount})`,
                            transform: `translateX(${activeIdx * 100}%)`
                          }}
                        />
                        {scopeOpts.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            role="tab"
                            aria-selected={effectiveScope === opt.key}
                            className={`v2-tier-btn${effectiveScope === opt.key ? " active" : ""}`}
                            onClick={() => setConsultScope(opt.key)}
                          >
                            {opt.tabLabel}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* PALCO MORPHING 1 → 3 → 12 ENVELOPES (OU ENVELOPE MISTERIOSO SEM CASA NO MODO POR CIDADE) */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: isMob ? "1fr" : "1.05fr 0.95fr",
                        gap: isMob ? 14 : 24,
                        alignItems: "center",
                        padding: isMob ? "18px 14px" : "22px 26px",
                        borderRadius: 22,
                        background: "#FFFFFF",
                        border: "1px solid rgba(16,22,34,0.08)",
                        boxShadow: "0 16px 36px -24px rgba(16,22,34,0.16)"
                      }}
                    >
                      <div className="v2-morph-deck" aria-hidden="true" style={{ height: isMob ? 176 : 228 }}>
                        {mode === "city" ? (
                          <img
                            src={cityMysteryEnvUrl}
                            alt={shortTargetCity || cityModeCopy.scopeTitle}
                            className="v2-morph-card"
                            style={{
                              opacity: 1,
                              zIndex: 15,
                              transform: `translate3d(0, 0, 0) scale(${isMob ? 1.02 : 1.06}) rotate(-3deg)`
                            }}
                          />
                        ) : (
                          housesV2.map((h, i) => {
                            let opacity = 0;
                            let transform = "translate3d(0, 24px, 0) scale(0.72)";
                            let zIndex = 1;
                            if (effectiveScope === "single") {
                              if (h.id === desiredHouse) {
                                opacity = 1;
                                zIndex = 15;
                                transform = `translate3d(0, 0, 0) scale(${isMob ? 1.02 : 1.06}) rotate(-3deg)`;
                              }
                            } else if (effectiveScope === "combo3") {
                              const ordered =
                                chosenThreeIds.length === 3
                                  ? [chosenThreeIds[1], chosenThreeIds[0], chosenThreeIds[2]]
                                  : chosenThreeIds;
                              const slot = ordered.indexOf(h.id);
                              if (slot !== -1) {
                                const offset = ordered.length === 1 ? 0 : ordered.length === 2 ? (slot === 0 ? -0.55 : 0.55) : slot - 1;
                                opacity = 1;
                                zIndex = offset === 0 ? 16 : 10 + slot;
                                transform = `translate3d(${(offset * (isMob ? 50 : 76)).toFixed(1)}px, ${offset === 0 ? -10 : 8}px, 0) scale(${offset === 0 ? 1.02 : 0.9}) rotate(${(offset * 14).toFixed(1)}deg)`;
                              }
                            } else {
                              const angle = -28 + i * (56 / 11);
                              const dx = (i - 5.5) * (isMob ? 11.5 : 16);
                              const dy = Math.abs(i - 5.5) * (isMob ? 2 : 2.6) - 4;
                              opacity = 1;
                              zIndex = 10 + i;
                              transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${isMob ? 0.76 : 0.84}) rotate(${angle.toFixed(1)}deg)`;
                            }
                            return (
                              <img
                                key={h.id}
                                src={envUrls[i]}
                                alt={`${ui.common.houseWord} ${h.code}`}
                                className="v2-morph-card"
                                style={{ opacity, transform, zIndex }}
                              />
                            );
                          })
                        )}
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: isMob ? "center" : "left", alignItems: isMob ? "center" : "flex-start" }}>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "5px 12px 5px 8px",
                            borderRadius: 999,
                            background: "#101622",
                            color: "#FFF8E6",
                            fontSize: 12,
                            fontWeight: 800,
                            whiteSpace: "nowrap"
                          }}
                        >
                          <SolarCoin size={14} />
                          <span>{formatCredits(activeOpt.cost, locale)}</span>
                        </span>

                        <div>
                          <div className="v2-serif" style={{ fontSize: isMob ? 22 : 26, lineHeight: 1.08, color: "#101622" }}>
                            {activeOpt.title}
                          </div>
                          <div style={{ fontSize: 13.5, color: "#54637F", marginTop: 4, lineHeight: 1.45 }}>
                            {activeOpt.desc}
                          </div>
                        </div>

                        {effectiveScope === "combo3" && mode !== "city" && (
                          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: isMob ? "center" : "flex-start", gap: 6, marginTop: 2 }}>
                            {chosenThreeIds.map((hid) => {
                              const hObj = getHouseV2(hid);
                              return (
                                <span
                                  key={`sel-chip-${hid}`}
                                  style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                    padding: "4px 10px",
                                    borderRadius: 999,
                                    background: hObj.bg1,
                                    color: hObj.envDark,
                                    fontSize: 11,
                                    fontWeight: 800
                                  }}
                                >
                                  {ui.common.houseWord} {hObj.code}
                                </span>
                              );
                            })}
                            {mode === "house" && (
                              <button
                                type="button"
                                onClick={() => document.getElementById("consult-step1")?.scrollIntoView({ behavior: "smooth" })}
                                style={{
                                  border: 0,
                                  background: "none",
                                  padding: "4px 6px",
                                  fontSize: 11.5,
                                  fontWeight: 800,
                                  color: "#101622",
                                  textDecoration: "underline",
                                  cursor: "pointer"
                                }}
                              >
                                {ui.freeAudit.changeBtn} ↑
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}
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
                  <SolarLoadingOrb label={cn.submitWait} />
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
                        <span>{formatCredits(requiredCredits, locale)}</span>
                      </span>
                    )}
                  </>
                )}
              </button>

              {(() => {
                const freeHook = {
                  pt: {
                    badge: "PROVA REAL · 100% GRÁTIS",
                    headline: "Quer provar antes? Descubra grátis por que seu último ano foi assim.",
                    cta: "Fazer minha Prova Real grátis",
                    meta: "Cálculo astronômico real do seu último aniversário · leva 30s"
                  },
                  es: {
                    badge: "PRUEBA REAL · 100% GRATIS",
                    headline: "¿Quieres probar antes? Descubre gratis por qué tu último año fue así.",
                    cta: "Hacer mi Prueba Real gratis",
                    meta: "Cálculo astronómico real de tu último cumpleaños · 30s"
                  },
                  en: {
                    badge: "REAL-WORLD PROOF · 100% FREE",
                    headline: "Want proof first? See for free why your last year unfolded like this.",
                    cta: "Run my free Real-World Proof",
                    meta: "Real Swiss Ephemeris reading of your last birthday · 30s"
                  },
                  fr: {
                    badge: "PREUVE RÉELLE · 100% GRATUIT",
                    headline: "Envie d'une preuve avant ? Découvrez gratuitement pourquoi votre dernière année a été ainsi.",
                    cta: "Faire ma Preuve Réelle gratuite",
                    meta: "Calcul astronomique réel de votre dernier anniversaire · 30s"
                  },
                  it: {
                    badge: "PROVA REALE · 100% GRATIS",
                    headline: "Vuoi una prova prima? Scopri gratis perché il tuo ultimo anno è andato così.",
                    cta: "Fai la mia Prova Reale gratis",
                    meta: "Calcolo astronomico reale del tuo ultimo compleanno · 30s"
                  }
                }[locale];

                return (
                  <Link
                    to="/consulta-gratis"
                    title={cn.preferFreeAudit}
                    className="v2-free-hook-card"
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 7,
                          padding: "4px 10px",
                          borderRadius: 999,
                          background: "rgba(245, 217, 147, 0.14)",
                          border: "1px solid rgba(245, 217, 147, 0.34)",
                          fontSize: 10,
                          fontWeight: 800,
                          letterSpacing: "0.14em",
                          textTransform: "uppercase",
                          color: "#F5D993"
                        }}
                      >
                        <span className="v2-free-hook-dot" aria-hidden="true" />
                        <span>{freeHook.badge}</span>
                      </span>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: "rgba(255,248,230,0.62)" }}>
                        {freeHook.meta}
                      </span>
                    </div>

                    <div
                      className="v2-serif"
                      style={{
                        fontSize: isMob ? 19 : 22,
                        lineHeight: 1.18,
                        color: "#FFFDF9",
                        letterSpacing: "-0.01em"
                      }}
                    >
                      {freeHook.headline}
                    </div>

                    <div className="v2-free-hook-btn">
                      <span aria-hidden="true">✦</span>
                      <span>{freeHook.cta}</span>
                      <span className="v2-free-hook-arrow" aria-hidden="true">→</span>
                    </div>
                  </Link>
                );
              })()}
            </div>
          </form>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="consult" />
    </div>
  );
}
