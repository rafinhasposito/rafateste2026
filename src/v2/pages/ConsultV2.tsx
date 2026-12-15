import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { FOCUS_TO_CONSULT, useSolarIdentity, type SolarFocusId } from "../context/SolarIdentityContext";
import { AnimatePresence, motion } from "framer-motion";
import GooeyNav from "../components/reactbits/GooeyNav";
import CityAutocomplete, { resolveCitySingle, type CityCoords } from "@/components/CityAutocomplete";
import { API_URL, getNextBirthdayYear, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { chargeAndSaveConsultationV1, enrichResultForTier, saveConsultation } from "@/lib/consultations";
import { ALL_TWELVE_HOUSES, type ConsultationUnlockTier } from "@/lib/consultationUnlocks";
import { chargeConsultation } from "@/lib/credits";
import { usePricing } from "@/hooks/usePricing";
import { prewarmSolarApi } from "@/lib/pastAuditClient";
import { trackViewContent } from "@/lib/tracking";
import { clearConsultDraft, loadConsultDraft, saveConsultDraft } from "../lib/consultDraft";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getDateLocaleTag } from "@/lib/astroI18n";
import { getCityMysteryEnvelopeDataUrl, getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { SolarLoadingOrb, useSolarScrollReveal } from "../components/SolarMotion";
import { IntentDiagnosticPanel } from "../components/IntentDiagnosticPanel";
import "../v2.css";

type ConsultMode = "city" | "house" | "intent";
type ConsultScope = "single" | "combo3" | "full_map";

const MODE_ROUTE_SLUG: Record<ConsultMode, string> = {
  house: "/consultar/casa",
  city: "/consultar/cidade",
  intent: "/consultar/intencao",
};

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

export default function ConsultV2({ initialRouteMode }: { initialRouteMode?: ConsultMode } = {}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { houseId: routeHouseId, intentId: routeIntentId } = useParams<{ houseId?: string; intentId?: string }>();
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

  const { unlockedHousesMap } = useSolarIdentity();
  const urlHouseRaw = routeHouseId || searchParams.get("house");
  const urlFocusRaw = searchParams.get("focus") as SolarFocusId | null;
  const urlYearRaw = searchParams.get("year");
  const urlIntentRaw = routeIntentId || searchParams.get("intent");
  const focusMappedHouse = urlFocusRaw && FOCUS_TO_CONSULT[urlFocusRaw] ? FOCUS_TO_CONSULT[urlFocusRaw].house : null;
  const intentMappedHouse = urlIntentRaw && INTENT_HOUSE_MAP[urlIntentRaw] ? INTENT_HOUSE_MAP[urlIntentRaw].houseId : null;
  const savedPreferredHouse = (() => {
    if (focusMappedHouse) return focusMappedHouse;
    if (intentMappedHouse) return intentMappedHouse;
    const fromMeta = Number(user?.user_metadata?.preferred_house);
    if (Number.isFinite(fromMeta) && fromMeta >= 1 && fromMeta <= 12) return fromMeta;
    try {
      const fromLs = Number(localStorage.getItem("ps_preferred_house"));
      if (Number.isFinite(fromLs) && fromLs >= 1 && fromLs <= 12) return fromLs;
    } catch { /* ignore */ }
    return 2;
  })();

  const queryModeRaw = searchParams.get("mode") as ConsultMode | null;
  const initialMode: ConsultMode =
    initialRouteMode ||
    (queryModeRaw && ["city", "house", "intent"].includes(queryModeRaw) ? queryModeRaw : "house");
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
  const [selectedIntent, setSelectedIntent] = useState<string>(() => {
    if (urlIntentRaw && INTENT_HOUSE_MAP[urlIntentRaw]) return urlIntentRaw;
    const clamped = Math.min(12, Math.max(1, initialHouse));
    const foundId = Object.entries(INTENT_HOUSE_MAP).find(([, v]) => v.houseId === clamped)?.[0];
    return foundId || "dinheiro";
  });

  // Sincroniza modo/casa/intenção quando o usuário navega diretamente entre /consultar/cidade, /consultar/casa e /consultar/intencao
  useEffect(() => {
    if (initialRouteMode) {
      setMode(initialRouteMode);
    } else if (queryModeRaw && ["city", "house", "intent"].includes(queryModeRaw)) {
      setMode(queryModeRaw);
    }
  }, [initialRouteMode, queryModeRaw]);

  useEffect(() => {
    if (routeHouseId) {
      const parsed = Number(routeHouseId);
      if (Number.isFinite(parsed) && parsed >= 1 && parsed <= 12) {
        setSelectedHouse(parsed);
      }
    }
  }, [routeHouseId]);

  useEffect(() => {
    if (routeIntentId && INTENT_HOUSE_MAP[routeIntentId]) {
      setSelectedIntent(routeIntentId);
      setSelectedHouse(INTENT_HOUSE_MAP[routeIntentId].houseId);
    }
  }, [routeIntentId]);

  function handleSwitchMode(nextMode: ConsultMode) {
    setMode(nextMode);
    const nextParams = new URLSearchParams(location.search);
    nextParams.delete("mode");
    const qs = nextParams.toString();
    navigate(`${MODE_ROUTE_SLUG[nextMode]}${qs ? `?${qs}` : ""}`, { replace: true });
  }

  const savedDraft = useMemo(() => loadConsultDraft(), []);
  const [name, setName] = useState(
    () => profile?.full_name || profile?.display_name || sessionStorage.getItem("ps_natal_name") || ""
  );
  const [birthDate, setBirthDate] = useState(
    () => profile?.birth_date || sessionStorage.getItem("ps_natal_date") || ""
  );
  const [birthTime, setBirthTime] = useState(
    () =>
      (profile?.birth_time ? String(profile.birth_time).slice(0, 5) : "") ||
      sessionStorage.getItem("ps_natal_time") ||
      ""
  );
  const [noTime, setNoTime] = useState(() => !profile?.birth_time && sessionStorage.getItem("ps_natal_unknown_time") === "1");
  const [birthCity, setBirthCity] = useState(
    () => profile?.birth_city || sessionStorage.getItem("ps_natal_place") || ""
  );
  const [birthCoords, setBirthCoords] = useState<CityCoords | undefined>(() =>
    profile?.birth_lat && profile?.birth_lon ? { lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) } : undefined
  );
  const [editingNatal, setEditingNatal] = useState<boolean>(() => {
    const hasDate = Boolean(profile?.birth_date || sessionStorage.getItem("ps_natal_date"));
    const hasCity = Boolean(profile?.birth_city || sessionStorage.getItem("ps_natal_place"));
    return !(hasDate && hasCity);
  });

  const [targetCity, setTargetCity] = useState(() => savedDraft?.targetCity || "");
  const [targetCoords, setTargetCoords] = useState<CityCoords | undefined>(() => savedDraft?.targetCoords);
  const [targetYear, setTargetYear] = useState(() => {
    const parsedUrlYear = Number(urlYearRaw);
    if (Number.isInteger(parsedUrlYear) && parsedUrlYear >= 1950 && parsedUrlYear <= 2050) {
      return String(parsedUrlYear);
    }
    if (savedDraft?.targetYear) return savedDraft.targetYear;
    return getNextBirthdayYear(profile?.birth_date || sessionStorage.getItem("ps_natal_date") || null);
  });
  const profileHydratedSigRef = useRef<string | null>(null);
  const resumeRedirectedRef = useRef(false);

  // Restaura comboHouses salvo no draft (ex.: voltou do login/checkout Pix)
  useEffect(() => {
    if (savedDraft?.comboHouses && savedDraft.comboHouses.length > 0) {
      setComboHouses(savedDraft.comboHouses);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  const envUrls = useMemo(() => housesV2.map((h) => getEnvelopeDataUrl(h, locale)), [housesV2, locale]);
  const desiredHouse = selectedHouse;
  const activeHouseObj = getHouseV2(desiredHouse);
  const availableCredits = profile?.credits ?? 0;
  const rootRef = useRef<HTMLDivElement>(null);
  useSolarScrollReveal(rootRef);

  const currentCalYear = new Date().getFullYear();
  const quickYears = useMemo(
    () => [String(currentCalYear), String(currentCalYear + 1), String(currentCalYear + 2)],
    [currentCalYear]
  );

  // Fonte única da verdade: quando logado, os dados salvos em /perfil SEMPRE vencem qualquer resíduo do sessionStorage (ex.: teste grátis de outra pessoa)
  useEffect(() => {
    if (!profile) return;
    const profName = profile.full_name?.trim() || profile.display_name?.trim() || "";
    const profDate = profile.birth_date || "";
    const profTime = profile.birth_time ? String(profile.birth_time).slice(0, 5) : "";
    const profCity = profile.birth_city?.trim() || "";
    const sig = `${user?.id || ""}|${profName}|${profDate}|${profTime}|${profCity}|${profile.birth_lat ?? ""}|${profile.birth_lon ?? ""}`;

    if (profileHydratedSigRef.current !== sig) {
      profileHydratedSigRef.current = sig;
      if (profName) setName(profName);
      if (profDate) {
        setBirthDate(profDate);
        setTargetYear(getNextBirthdayYear(profDate));
      }
      if (profTime) {
        setBirthTime(profTime);
        setNoTime(false);
      }
      if (profCity) {
        setBirthCity(profCity);
        if (profile.birth_lat && profile.birth_lon) {
          setBirthCoords({ lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) });
        }
      }
      if (profDate && profCity) {
        setEditingNatal(false);
      }
      // Sincroniza sessionStorage com o perfil oficial para evitar resíduos antigos
      try {
        if (profName) sessionStorage.setItem("ps_natal_name", profName);
        if (profDate) sessionStorage.setItem("ps_natal_date", profDate);
        if (profTime) sessionStorage.setItem("ps_natal_time", profTime);
        if (profCity) sessionStorage.setItem("ps_natal_place", profCity);
      } catch { /* ignore */ }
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
  }, [profile, user?.id, user?.user_metadata?.preferred_house]);

  // No modo Por Cidade, sempre é consulta direta de 1 crédito (descobrir qual Casa aquela cidade ativa)
  useEffect(() => {
    if (mode === "city" && consultScope !== "single") {
      setConsultScope("single");
    }
  }, [mode, consultScope]);

  useEffect(() => {
    prewarmSolarApi();
    trackViewContent({ contentName: `consult_${mode}`, contentCategory: "consultation_page" });
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (mode === "city") {
      document.title = `${cn.titleCity} | Protocolo Solar`;
    } else if (mode === "intent") {
      document.title = `${cn.tabIntent || "Por Intenção"} — ${cn.pageTitle}`;
    } else {
      document.title = cn.pageTitle;
    }
  }, [cn.pageTitle, cn.titleCity, cn.tabIntent, mode]);

  useEffect(() => {
    if (birthDate) setTargetYear(getNextBirthdayYear(birthDate));
  }, [birthDate]);

  async function resolveCityFallback(raw: string): Promise<{ display: string; coords: CityCoords } | null> {
    return resolveCitySingle(raw);
  }

  const effectiveScope: ConsultScope = mode === "city" ? "single" : consultScope;
  const requiredCredits =
    effectiveScope === "full_map" ? fullMapCost : effectiveScope === "combo3" ? combo3Cost : houseCost;

  // Elimina ping-pong após login: se voltou com ?resume=1 e saldo insuficiente, encaminha direto ao checkout preservando rascunho
  const isResumingAfterAuth = searchParams.get("resume") === "1";
  const isReadyAfterCheckout = searchParams.get("ready") === "1";
  useEffect(() => {
    if (!isResumingAfterAuth || resumeRedirectedRef.current || !user || !profile) return;
    if (!isAdmin && availableCredits < requiredCredits) {
      resumeRedirectedRef.current = true;
      const pkg = effectiveScope === "full_map" ? "full" : effectiveScope === "combo3" ? "3" : "single";
      const cleanReturnPath = `${MODE_ROUTE_SLUG[mode]}?house=${desiredHouse}&tier=${effectiveScope}&ready=1`;
      navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(cleanReturnPath)}`, { replace: true });
    }
  }, [isResumingAfterAuth, user, profile, isAdmin, availableCredits, requiredCredits, effectiveScope, mode, desiredHouse, navigate]);

  const diagnosticTabCopy = {
    pt: {
      tabLabel: "Qual Casa?",
      heroTitle: "Descubra Sua Casa Ideal",
      heroSub: "Responda em 15 segundos ou escreva o que quer viver — montamos sua combinação exata entre as 12 Casas."
    },
    es: {
      tabLabel: "¿Qué Casa?",
      heroTitle: "Descubre Tu Casa Ideal",
      heroSub: "Responde en 15 segundos o escribe qué quieres vivir — armamos tu combinación exacta entre las 12 Casas."
    },
    en: {
      tabLabel: "Which House?",
      heroTitle: "Find Your Ideal House",
      heroSub: "Answer in 15 seconds or write what you want next year — we match your exact combination across all 12 Houses."
    },
    fr: {
      tabLabel: "Quelle Maison ?",
      heroTitle: "Trouvez Votre Maison Idéale",
      heroSub: "Répondez en 15 secondes ou écrivez votre souhait — nous composons votre combinaison exacte parmi les 12 Maisons."
    },
    it: {
      tabLabel: "Quale Casa?",
      heroTitle: "Scopri la Tua Casa Ideale",
      heroSub: "Rispondi in 15 secondi o scrivi cosa desideri vivere — creiamo la tua combinazione esatta tra le 12 Case."
    }
  }[locale];

  const cityModeCopy = {
    pt: {
      heroSub: "Ficar na sua cidade ou viajar: cada lugar do planeta ativa uma das 12 Casas no seu aniversário. Digite onde você vai estar e descubra qual energia vai reger o seu próximo ano.",
      step1Eyebrow: "1. CIDADE DO ANIVERSÁRIO · {year}",
      step1Label: "Onde você vai estar na hora do seu aniversário de {year}?",
      step1Lead: "Funciona para a sua própria cidade ou para qualquer destino do mundo.",
      placeholder: "Digite sua cidade ou destino...",
      sameAsBirthBtn: "Usar minha cidade ({city})",
      quickLabel: "Ou toque para testar:",
      quickCities: [
        { label: "São Paulo", value: "São Paulo, São Paulo, Brazil", coords: { lat: -23.5505, lon: -46.6333 } },
        { label: "Rio de Janeiro", value: "Rio de Janeiro, Rio de Janeiro, Brazil", coords: { lat: -22.9068, lon: -43.1729 } },
        { label: "Florianópolis", value: "Florianópolis, Santa Catarina, Brazil", coords: { lat: -27.5954, lon: -48.548 } },
        { label: "Lisboa", value: "Lisbon, Portugal", coords: { lat: 38.7223, lon: -9.1393 } }
      ],
      conceptTitle: "Entenda em 5 segundos: por que a cidade muda o seu ano?",
      conceptCards: [
        {
          tag: "01 · NA SUA PRÓPRIA CIDADE",
          title: "Sem precisar viajar",
          body: "Ficar onde você já mora também ativa uma das 12 Casas — e ela muda todo ano. Você descobre exatamente o que o seu próximo ciclo vai pedir."
        },
        {
          tag: "02 · DESTINO AO SEU ALCANCE",
          title: "Teste qualquer lugar do mundo",
          body: "Já tem viagem marcada, vai visitar a família ou pode ir a uma cidade vizinha? Teste antes e veja qual Casa esse lugar desbloqueia."
        }
      ],
      selectedBanner: "Tudo pronto para calcular {city} — vamos revelar qual das 12 Casas será ativada em {year}.",
      scopeTitle: "Descobrir a Casa desta cidade",
      scopeDesc: "Mostra exatamente qual das 12 Casas é ativada em {city} no seu aniversário de {year} — mesmo sem viajar.",
      scopeDescEmpty: "Digite a sua própria cidade ou qualquer destino acima para revelar qual das 12 Casas vai reger o seu próximo ano."
    },
    es: {
      heroSub: "Quedarte en tu ciudad o viajar: cada punto del planeta activa una de las 12 Casas en tu cumpleaños. Escribe dónde estarás y descubre qué energía regirá tu próximo año.",
      step1Eyebrow: "1. CIUDAD DE CUMPLEAÑOS · {year}",
      step1Label: "¿Dónde pasarás tu cumpleaños de {year}?",
      step1Lead: "Funciona para tu propia ciudad o para cualquier destino del mundo.",
      placeholder: "Escribe la ciudad (ej.: Madrid, Buenos Aires, Ciudad de México)...",
      sameAsBirthBtn: "Usar mi ciudad ({city})",
      quickLabel: "O toca para probar:",
      quickCities: [
        { label: "Madrid", value: "Madrid, Spain", coords: { lat: 40.4168, lon: -3.7038 } },
        { label: "Buenos Aires", value: "Buenos Aires, Argentina", coords: { lat: -34.6037, lon: -58.3816 } },
        { label: "Ciudad de México", value: "Mexico City, Mexico", coords: { lat: 19.4326, lon: -99.1332 } },
        { label: "Barcelona", value: "Barcelona, Spain", coords: { lat: 41.3874, lon: 2.1686 } }
      ],
      conceptTitle: "En 5 segundos: ¿por qué la ciudad cambia tu año?",
      conceptCards: [
        {
          tag: "01 · EN TU PROPIA CIUDAD",
          title: "Sin necesidad de viajar",
          body: "Quedarte donde vives también activa una de las 12 Casas — y cambia cada año. Descubre qué tema regirá tus próximos 12 meses."
        },
        {
          tag: "02 · CUALQUIER DESTINO",
          title: "Prueba el lugar a tu alcance",
          body: "¿Tienes un viaje planeado o puedes ir a una ciudad cercana? Pruébala antes y descubre qué Casa activa."
        }
      ],
      selectedBanner: "Listo para calcular {city} — revelaremos qué Casa activarás en {year}.",
      scopeTitle: "Descubrir la Casa de esta ciudad",
      scopeDesc: "Revela exactamente cuál de las 12 Casas se activa en {city} en tu cumpleaños de {year}.",
      scopeDescEmpty: "Escribe tu propia ciudad o cualquier destino arriba para descubrir qué Casa activarás este año."
    },
    en: {
      heroSub: "Staying home or traveling: every coordinate on Earth activates one of the 12 Houses on your birthday. Enter where you'll be to reveal the theme of your next 12 months.",
      step1Eyebrow: "1. BIRTHDAY CITY · {year}",
      step1Label: "Where will you be on your {year} birthday?",
      step1Lead: "Works for your hometown or anywhere else in the world.",
      placeholder: "Type a city (e.g., New York, London, Lisbon, São Paulo)...",
      sameAsBirthBtn: "Use my city ({city})",
      quickLabel: "Or tap to test:",
      quickCities: [
        { label: "New York", value: "New York, New York, United States", coords: { lat: 40.7128, lon: -74.006 } },
        { label: "London", value: "London, United Kingdom", coords: { lat: 51.5072, lon: -0.1276 } },
        { label: "Lisbon", value: "Lisbon, Portugal", coords: { lat: 38.7223, lon: -9.1393 } },
        { label: "São Paulo", value: "São Paulo, São Paulo, Brazil", coords: { lat: -23.5505, lon: -46.6333 } }
      ],
      conceptTitle: "In 5 seconds: why does your birthday city change your year?",
      conceptCards: [
        {
          tag: "01 · YOUR OWN CITY",
          title: "No travel required",
          body: "Staying right where you live still activates one specific House — and it shifts every year. See what your next 12 months are built around."
        },
        {
          tag: "02 · ANY REACHABLE PLACE",
          title: "Test any city in the world",
          body: "Already planning a trip or considering a nearby getaway? Check which House that city unlocks before you decide."
        }
      ],
      selectedBanner: "Ready to calculate {city} — we'll reveal which of the 12 Houses activates in {year}.",
      scopeTitle: "Reveal this city's House",
      scopeDesc: "Shows exactly which of the 12 Houses activates in {city} on your {year} birthday — no travel required.",
      scopeDescEmpty: "Enter your own city or any destination above to reveal which of the 12 Houses your next cycle activates."
    },
    fr: {
      heroSub: "Rester chez vous ou voyager : chaque lieu active l'une des 12 Maisons à votre anniversaire. Indiquez où vous serez pour révéler le thème de votre prochaine année.",
      step1Eyebrow: "1. VILLE D'ANNIVERSAIRE · {year}",
      step1Label: "Où passerez-vous votre anniversaire {year} ?",
      step1Lead: "Fonctionne pour votre propre ville ou n'importe où dans le monde.",
      placeholder: "Tapez une ville (ex. : Paris, Lyon, Lisbonne, Montréal)...",
      sameAsBirthBtn: "Utiliser ma ville ({city})",
      quickLabel: "Ou testez en 1 clic :",
      quickCities: [
        { label: "Paris", value: "Paris, France", coords: { lat: 48.8566, lon: 2.3522 } },
        { label: "Lyon", value: "Lyon, France", coords: { lat: 45.764, lon: 4.8357 } },
        { label: "Lisbonne", value: "Lisbon, Portugal", coords: { lat: 38.7223, lon: -9.1393 } },
        { label: "Montréal", value: "Montreal, Canada", coords: { lat: 45.5017, lon: -73.5673 } }
      ],
      conceptTitle: "En 5 secondes : pourquoi la ville change-t-elle votre année ?",
      conceptCards: [
        {
          tag: "01 · DANS VOTRE VILLE",
          title: "Sans besoin de voyager",
          body: "Rester chez vous active aussi l'une des 12 Maisons — et elle change chaque année. Découvrez le vrai thème de vos 12 prochains mois."
        },
        {
          tag: "02 · N'IMPORTE OÙ",
          title: "Testez une destination accessible",
          body: "Un voyage déjà prévu ou une ville voisine ? Vérifiez quelle Maison ce lieu active avant de choisir."
        }
      ],
      selectedBanner: "Prêt à calculer {city} — nous révélerons la Maison activée en {year}.",
      scopeTitle: "Révéler la Maison de cette ville",
      scopeDesc: "Montre exactement laquelle des 12 Maisons s'active à {city} pour votre anniversaire {year}.",
      scopeDescEmpty: "Indiquez votre ville ou toute destination ci-dessus pour découvrir quelle Maison s'activera."
    },
    it: {
      heroSub: "Restare nella tua città o viaggiare: ogni luogo attiva una delle 12 Case nel giorno del tuo compleanno. Inserisci dove sarai per scoprire il tema del tuo prossimo anno.",
      step1Eyebrow: "1. CITTÀ DEL COMPLEANNO · {year}",
      step1Label: "Dove passerai il tuo compleanno del {year}?",
      step1Lead: "Funziona per la tua città o per qualsiasi destinazione nel mondo.",
      placeholder: "Scrivi una città (es.: Milano, Roma, Firenze, Lisbona)...",
      sameAsBirthBtn: "Usa la mia città ({city})",
      quickLabel: "Oppure prova subito:",
      quickCities: [
        { label: "Milano", value: "Milan, Italy", coords: { lat: 45.4642, lon: 9.19 } },
        { label: "Roma", value: "Rome, Italy", coords: { lat: 41.9028, lon: 12.4964 } },
        { label: "Firenze", value: "Florence, Italy", coords: { lat: 43.7696, lon: 11.2558 } },
        { label: "Lisbona", value: "Lisbon, Portugal", coords: { lat: 38.7223, lon: -9.1393 } }
      ],
      conceptTitle: "In 5 secondi: perché la città cambia il tuo anno?",
      conceptCards: [
        {
          tag: "01 · NELLA TUA CITTÀ",
          title: "Senza dover viaggiare",
          body: "Anche restare dove vivi attiva una delle 12 Case — e cambia ogni anno. Scopri subito l'energia dei tuoi prossimi 12 mesi."
        },
        {
          tag: "02 · QUALSIASI META",
          title: "Testa una meta alla tua portata",
          body: "Hai già un viaggio in programma o puoi andare in una città vicina? Scopri quale Casa sblocca prima di decidere."
        }
      ],
      selectedBanner: "Pronto a calcolare {city} — riveleremo quale delle 12 Case si attiverà nel {year}.",
      scopeTitle: "Scopri la Casa di questa città",
      scopeDesc: "Mostra esattamente quale delle 12 Case si attiva a {city} per il tuo compleanno {year}.",
      scopeDescEmpty: "Inserisci la tua città o qualsiasi destinazione sopra per rivelare quale Casa attiverai."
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

    // Persiste o rascunho completo (cidade alvo, ano, casas escolhidas) para nunca perder ao ir para login ou checkout
    saveConsultDraft({
      mode,
      targetCity: targetCity.trim(),
      targetCoords,
      targetYear: String(targetYear),
      selectedHouse: desiredHouse,
      comboHouses: selectedThreeHouses,
      selectedIntent,
      effectiveScope,
    });

    // Gate real: consulta exige conta + crédito (ou admin)
    const cleanReturnPath = `${MODE_ROUTE_SLUG[mode]}?house=${desiredHouse}&tier=${effectiveScope}`;
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent(`${cleanReturnPath}&resume=1`)}`);
      return;
    }
    if (!isAdmin && availableCredits < requiredCredits) {
      const pkg = effectiveScope === "full_map" ? "full" : effectiveScope === "combo3" ? "3" : "single";
      navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(`${cleanReturnPath}&ready=1`)}`);
      return;
    }

    setLoading(true);
    try {
      const [yyyy, mm, dd] = birthDate.split("-");
      const dob = `${dd}/${mm}/${yyyy}`;

      let resolvedBirthCoords = birthCoords;
      if (!resolvedBirthCoords && birthCity.trim()) {
        const bfb = await resolveCityFallback(birthCity.trim());
        if (bfb) resolvedBirthCoords = bfb.coords;
      }
      const natalCoordPayload = resolvedBirthCoords
        ? { natal_lat: resolvedBirthCoords.lat, natal_lon: resolvedBirthCoords.lon }
        : {};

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
            ...natalCoordPayload,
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
              ...natalCoordPayload,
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

        clearConsultDraft();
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
          ...natalCoordPayload,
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

      clearConsultDraft();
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
    height: isMob ? 46 : 50,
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
          padding: isMob ? "68px 16px calc(88px + env(safe-area-inset-bottom, 0px))" : "96px min(4vw, 56px) 84px",
          background: stageBg,
          transition: "background 420ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          {/* CABEÇALHO EDITORIAL */}
          <div style={{ textAlign: "center", maxWidth: 680, margin: isMob ? "0 auto 16px" : "0 auto 24px" }}>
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
                  ? diagnosticTabCopy.heroTitle
                  : cn.titleHouse}
            </h1>
            <p style={{ fontSize: "clamp(14.5px, 1.35vw, 16.5px)", lineHeight: 1.5, color: "rgba(16,22,34,0.76)" }}>
              {mode === "city"
                ? cityModeCopy.heroSub
                : mode === "intent"
                  ? diagnosticTabCopy.heroSub
                  : cn.subHouse}
            </p>
          </div>

          {/* 3-MODE SIGNATURE SOLAR ENERGY BAR (Mesmo GooeyNav WebGL2 de "Na Vida Real") */}
          <div style={{ display: "flex", justifyContent: "center", margin: "0 auto 22px" }}>
            <GooeyNav
              items={[
                { label: cn.tabHouse },
                { label: cn.tabCity },
                { label: diagnosticTabCopy.tabLabel }
              ]}
              activeIndex={mode === "house" ? 0 : mode === "city" ? 1 : 2}
              onChange={(idx) => handleSwitchMode(idx === 0 ? "house" : idx === 1 ? "city" : "intent")}
              theme="light"
              color="#101622"
              activeTextColor="#FFFDF9"
              colors={["#101622", "#E6A94C", stageAccent]}
              size={isMob ? "sm" : "md"}
              frame
              particleCount={14}
              spread={44}
              animationTime={550}
              timeVariance={240}
              gooeyness={0.55}
              wobble={0.5}
            />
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
            {/* PASSO 1 · ESCOLHA CONTEXTUAL (com transição de energia blur-dissolve igual "Na Vida Real") */}
            <AnimatePresence mode="wait">
              <motion.div
                key={mode}
                initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
            {mode === "house" && (
              <div id="consult-step1" style={{ marginBottom: 26, scrollMarginTop: 88, display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: isMob ? 10 : 12 }}>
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

                {/* Palco Cinema ao Vivo: no mobile aparece ACIMA do grid (visível no exato momento do toque!), no desktop fica abaixo */}
                <div
                  style={{
                    order: isMob ? 1 : 2,
                    marginTop: isMob ? 0 : 14,
                    marginBottom: isMob ? 12 : 0
                  }}
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`consult-stage-${activeHouseObj.id}`}
                      initial={{ opacity: 0, y: 4, filter: "blur(3px)" }}
                      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                      exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        borderRadius: isMob ? 18 : 22,
                        overflow: "hidden",
                        background: "#0B101B",
                        border: `1.5px solid ${activeHouseObj.env}88`,
                        boxShadow: `0 16px 36px -18px ${activeHouseObj.envDark}99`,
                        display: "grid",
                        gridTemplateColumns: isMob ? "118px minmax(0, 1fr)" : "240px minmax(0, 1fr)",
                        alignItems: "stretch"
                      }}
                    >
                      <div style={{ position: "relative", minHeight: isMob ? 112 : 136, background: "#060D1A", overflow: "hidden" }}>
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
                            top: isMob ? 7 : 10,
                            left: isMob ? 7 : 10,
                            padding: isMob ? "3px 7px" : "4px 10px",
                            borderRadius: 999,
                            background: activeHouseObj.env,
                            color: "#FFFDF9",
                            fontSize: isMob ? 9.5 : 10,
                            fontWeight: 800,
                            letterSpacing: "0.1em",
                            textTransform: "uppercase",
                            maxWidth: "calc(100% - 14px)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {isMob ? `${ui.common.houseUpper} ${activeHouseObj.code}` : `${ui.common.houseUpper} ${activeHouseObj.code} · ${activeHouseObj.cover}`}
                        </span>
                      </div>
                      <div
                        style={{
                          padding: isMob ? "11px 12px" : "18px 22px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          gap: isMob ? 4 : 6,
                          color: "#FFF8E6",
                          minWidth: 0
                        }}
                      >
                        {isMob && (
                          <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "#F5D993" }}>
                            ✦ {activeHouseObj.cover}
                          </span>
                        )}
                        <div className="v2-serif" style={{ fontSize: isMob ? 16.5 : 22, lineHeight: 1.15, color: "#FFFFFF" }}>
                          {activeHouseObj.title}
                        </div>
                        <p
                          style={{
                            margin: 0,
                            fontSize: isMob ? 12 : 13.5,
                            lineHeight: isMob ? 1.38 : 1.48,
                            color: "rgba(255,248,230,0.82)",
                            display: "-webkit-box",
                            WebkitLineClamp: isMob ? 2 : 3,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden"
                          }}
                        >
                          {activeHouseObj.oneLiner}
                        </p>
                        <div style={{ marginTop: 2 }}>
                          <Link
                            to={`/casas/${activeHouseObj.id}`}
                            style={{
                              fontSize: isMob ? 11.5 : 12,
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
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div
                  style={{
                    order: isMob ? 2 : 1,
                    display: "grid",
                    gridTemplateColumns: isMob ? "repeat(3, minmax(0, 1fr))" : "repeat(6, minmax(0, 1fr))",
                    gap: isMob ? 6 : 8,
                    width: "100%",
                    maxWidth: "100%"
                  }}
                >
                  {housesV2.map((h, i) => {
                    const isPrimary = h.id === selectedHouse;
                    const comboSlot = effectiveScope === "combo3" ? chosenThreeIds.indexOf(h.id) : -1;
                    const active = effectiveScope === "combo3" ? comboSlot !== -1 : isPrimary;
                    const unlockedEntry = unlockedHousesMap[h.id];
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => handlePickEnvelope(h.id)}
                        style={{
                          position: "relative",
                          minWidth: 0,
                          width: "100%",
                          boxSizing: "border-box",
                          padding: isMob ? "7px 4px" : "10px 6px",
                          borderRadius: isMob ? 14 : 16,
                          border: active
                            ? `2px solid ${h.env}`
                            : unlockedEntry
                              ? "1.5px solid rgba(214, 155, 43, 0.55)"
                              : "1.5px solid rgba(16,22,34,0.08)",
                          background: active ? h.bg1 : "#FAF6F0",
                          boxShadow: active ? `0 8px 18px -8px ${h.env}88` : "none",
                          transform: active ? "translateY(-1px)" : "none",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: isMob ? 4 : 6,
                          cursor: "pointer",
                          overflow: "hidden",
                          transition: "transform 180ms ease, border-color 180ms ease, background 180ms ease, box-shadow 180ms ease"
                        }}
                      >
                        {effectiveScope === "combo3" && comboSlot !== -1 ? (
                          <span
                            style={{
                              position: "absolute",
                              top: 5,
                              right: 5,
                              width: 18,
                              height: 18,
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
                        ) : active ? (
                          <span
                            aria-hidden="true"
                            style={{
                              position: "absolute",
                              top: 5,
                              right: 5,
                              width: 16,
                              height: 16,
                              borderRadius: 999,
                              background: h.env,
                              color: "#FFFDF9",
                              fontSize: 9.5,
                              fontWeight: 900,
                              display: "grid",
                              placeItems: "center"
                            }}
                          >
                            ✓
                          </span>
                        ) : null}
                        <img src={envUrls[i]} alt={`${ui.common.houseWord} ${h.code}`} style={{ height: isMob ? 38 : 52, width: "auto" }} />
                        <span
                          style={{
                            fontSize: isMob ? 9.5 : 10,
                            fontWeight: 800,
                            letterSpacing: isMob ? "0.015em" : "0.04em",
                            color: h.envDark,
                            maxWidth: "100%",
                            textAlign: "center",
                            lineHeight: 1.15,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {isMob ? h.cover.split(" & ")[0] : `${h.code} · ${h.cover.split(" & ")[0]}`}
                        </span>
                        {unlockedEntry && (
                          <span
                            title={`${unlockedEntry.year}${unlockedEntry.city ? ` · ${unlockedEntry.city}` : ""}`}
                            style={{
                              padding: "1px 6px",
                              borderRadius: 999,
                              background: "rgba(11, 16, 27, 0.86)",
                              color: "#F5D993",
                              fontSize: 8.5,
                              fontWeight: 800,
                              letterSpacing: "0.04em",
                              lineHeight: 1.35,
                              whiteSpace: "nowrap",
                            }}
                          >
                            ✦ {unlockedEntry.year}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {mode === "intent" && (
              <IntentDiagnosticPanel
                locale={locale}
                targetYear={targetYear}
                isMob={isMob}
                housesV2={housesV2}
                envUrls={envUrls}
                selectedHouse={selectedHouse}
                consultScope={consultScope}
                chosenThreeIds={chosenThreeIds}
                combo3PriceLabel={formatCredits(combo3Cost, locale)}
                singlePriceLabel={formatCredits(houseCost, locale)}
                onSelectPrimaryOnly={(primaryId, triadIds) => {
                  setSelectedHouse(primaryId);
                  setComboHouses(triadIds);
                  const foundId = Object.entries(INTENT_HOUSE_MAP).find(([, v]) => v.houseId === primaryId)?.[0];
                  if (foundId) setSelectedIntent(foundId);
                }}
                onApplyRecommendation={(primaryId, triadIds, scope) => {
                  setSelectedHouse(primaryId);
                  setComboHouses(triadIds);
                  setConsultScope(scope);
                  const foundId = Object.entries(INTENT_HOUSE_MAP).find(([, v]) => v.houseId === primaryId)?.[0];
                  if (foundId) setSelectedIntent(foundId);
                }}
              />
            )}

            {mode === "city" && (
              <div
                style={{
                  marginBottom: 26,
                  padding: isMob ? "18px 16px" : "22px 24px",
                  borderRadius: 24,
                  background: "linear-gradient(155deg, #FDF8EE 0%, #F7EFE0 100%)",
                  border: "1.5px solid rgba(184, 138, 30, 0.34)",
                  boxShadow: "0 18px 40px -26px rgba(139, 94, 18, 0.38)"
                }}
              >
                {/* Eyebrow + Título focal */}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 }}>
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "4px 10px",
                      borderRadius: 999,
                      background: "rgba(184, 138, 30, 0.14)",
                      border: "1px solid rgba(184, 138, 30, 0.28)",
                      fontSize: 10.5,
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "#8B5E12"
                    }}
                  >
                    <span>✦</span>
                    <span>{formatUiTemplate(cityModeCopy.step1Eyebrow, { year: targetYear })}</span>
                  </span>
                </div>

                <label
                  style={{
                    display: "block",
                    fontSize: isMob ? 19 : 22,
                    fontWeight: 600,
                    lineHeight: 1.2,
                    color: "#101622",
                    marginBottom: 4
                  }}
                  className="v2-serif"
                >
                  {formatUiTemplate(cityModeCopy.step1Label, { year: targetYear })}
                </label>
                <p style={{ margin: "0 0 14px", fontSize: 13, lineHeight: 1.45, color: "rgba(16,22,34,0.72)" }}>
                  {cityModeCopy.step1Lead}
                </p>

                {/* Campo principal em destaque elevado */}
                <div style={{ position: "relative" }}>
                  <svg
                    aria-hidden="true"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#B88A1E"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      position: "absolute",
                      left: 15,
                      top: "50%",
                      transform: "translateY(-50%)",
                      zIndex: 2,
                      pointerEvents: "none"
                    }}
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <CityAutocomplete
                    value={targetCity}
                    onChange={(val, _valid, coords) => {
                      setTargetCity(val);
                      setTargetCoords(coords);
                    }}
                    placeholder={cityModeCopy.placeholder}
                    variant="light"
                    className="!min-h-[48px] sm:!min-h-[56px] !h-[48px] sm:!h-[56px] !pl-11 !pr-4 !rounded-[16px] !border-[1.8px] !border-[#B88A1E]/55 !bg-white !text-[#101622] !text-[16px] !font-semibold !shadow-[0_12px_28px_-14px_rgba(184,138,30,0.42)] focus:!border-[#9A7214] focus:!ring-4 focus:!ring-[#D99B26]/20"
                  />
                </div>

                {/* Atalhos rápidos (sua cidade de nascimento + exemplos em 1 toque) */}
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 7, marginTop: 11 }}>
                  {birthCity.trim() && targetCity.trim().toLowerCase() !== birthCity.trim().toLowerCase() && (
                    <button
                      type="button"
                      onClick={() => {
                        setTargetCity(birthCity.trim());
                        if (birthCoords) setTargetCoords(birthCoords);
                      }}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid rgba(139, 94, 18, 0.38)",
                        background: "#101622",
                        color: "#FFFDF9",
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: "pointer"
                      }}
                    >
                      <span>{formatUiTemplate(cityModeCopy.sameAsBirthBtn, { city: birthCity.split(",")[0].trim() })}</span>
                    </button>
                  )}

                  {!targetCity.trim() && (
                    <>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: "rgba(16,22,34,0.58)" }}>
                        {cityModeCopy.quickLabel}
                      </span>
                      {cityModeCopy.quickCities.map((city) => (
                        <button
                          key={city.label}
                          type="button"
                          onClick={() => {
                            setTargetCity(city.value);
                            setTargetCoords(city.coords);
                          }}
                          style={{
                            padding: "5px 11px",
                            borderRadius: 999,
                            border: "1px solid rgba(16,22,34,0.14)",
                            background: "#FFFFFF",
                            color: "#101622",
                            fontSize: 11.5,
                            fontWeight: 700,
                            cursor: "pointer",
                            transition: "border-color 150ms ease, background 150ms ease"
                          }}
                        >
                          {city.label}
                        </button>
                      ))}
                    </>
                  )}
                </div>

                {/* Feedback imediato quando cidade está preenchida */}
                {targetCity.trim() && (
                  <div
                    style={{
                      marginTop: 12,
                      padding: "10px 13px",
                      borderRadius: 14,
                      background: "rgba(16, 185, 129, 0.09)",
                      border: "1px solid rgba(4, 120, 87, 0.22)",
                      fontSize: 12.5,
                      fontWeight: 600,
                      lineHeight: 1.42,
                      color: "#065F46"
                    }}
                  >
                    ✓ {formatUiTemplate(cityModeCopy.selectedBanner, { city: shortTargetCity || targetCity.trim(), year: targetYear })}
                  </div>
                )}

                {/* Explicação visual do conceito (quebra objeção "não preciso viajar") */}
                <div
                  style={{
                    marginTop: 16,
                    paddingTop: 14,
                    borderTop: "1px solid rgba(139, 94, 18, 0.16)"
                  }}
                >
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 800,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      color: "#8B5E12",
                      marginBottom: 10
                    }}
                  >
                    {cityModeCopy.conceptTitle}
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMob ? "1fr" : "1fr 1fr",
                      gap: 10
                    }}
                  >
                    {cityModeCopy.conceptCards.map((card) => (
                      <div
                        key={card.tag}
                        style={{
                          padding: "12px 14px",
                          borderRadius: 16,
                          background: "rgba(255, 253, 249, 0.88)",
                          border: "1px solid rgba(16, 22, 34, 0.08)"
                        }}
                      >
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "#9A7214",
                            marginBottom: 4
                          }}
                        >
                          {card.tag}
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: "#101622", marginBottom: 4 }}>
                          {card.title}
                        </div>
                        <div style={{ fontSize: 12.5, lineHeight: 1.46, color: "rgba(16,22,34,0.72)" }}>
                          {card.body}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
              </motion.div>
            </AnimatePresence>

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
                      <div style={{ display: "flex", justifyContent: "center", margin: "2px auto 0" }}>
                        <GooeyNav
                          items={scopeOpts.map((opt) => ({ label: opt.tabLabel }))}
                          activeIndex={activeIdx}
                          onChange={(idx) => {
                            const picked = scopeOpts[idx];
                            if (picked) setConsultScope(picked.key);
                          }}
                          theme="light"
                          color="#101622"
                          activeTextColor="#FFFDF9"
                          colors={["#101622", "#E6A94C", stageAccent]}
                          size={isMob ? "sm" : "md"}
                          frame
                          particleCount={14}
                          spread={44}
                          animationTime={550}
                          timeVariance={240}
                          gooeyness={0.55}
                          wobble={0.5}
                        />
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
              {(isReadyAfterCheckout || (isResumingAfterAuth && user && (isAdmin || availableCredits >= requiredCredits))) &&
                hasSavedNatal &&
                (mode !== "city" || Boolean(targetCity.trim())) && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "11px 14px",
                      borderRadius: 14,
                      background: "rgba(21, 128, 61, 0.08)",
                      border: "1px solid rgba(21, 128, 61, 0.28)",
                      color: "#14532D",
                      fontSize: 13,
                      fontWeight: 700,
                      lineHeight: 1.4,
                    }}
                  >
                    <span aria-hidden="true">✓</span>
                    <span>
                      {mode === "city" && targetCity.trim()
                        ? ({
                            pt: `Tudo pronto! Seus dados e ${targetCity.split(",")[0]} estão salvos — clique abaixo para gerar seu dossiê.`,
                            es: `¡Todo listo! Tus datos y ${targetCity.split(",")[0]} están guardados — haz clic abajo para generar tu dossier.`,
                            en: `All set! Your birth data and ${targetCity.split(",")[0]} are saved — click below to generate your dossier.`,
                            fr: `Tout est prêt ! Vos données et ${targetCity.split(",")[0]} sont enregistrées — cliquez ci-dessous.`,
                            it: `Tutto pronto! I tuoi dati e ${targetCity.split(",")[0]} sono salvati — clicca qui sotto.`,
                          }[locale] || `Tudo pronto! Seus dados e ${targetCity.split(",")[0]} estão salvos.`)
                        : ({
                            pt: `Tudo pronto! Sua seleção (${ui.common.houseWord} ${activeHouseObj.code}) e seus dados estão salvos — clique abaixo para calcular.`,
                            es: `¡Todo listo! Tu selección (${ui.common.houseWord} ${activeHouseObj.code}) está guardada — haz clic abajo para calcular.`,
                            en: `All set! Your selection (${ui.common.houseWord} ${activeHouseObj.code}) and data are saved — click below to calculate.`,
                            fr: `Tout est prêt ! Votre sélection (${ui.common.houseWord} ${activeHouseObj.code}) est enregistrée — cliquez ci-dessous.`,
                            it: `Tutto pronto! La tua selezione (${ui.common.houseWord} ${activeHouseObj.code}) è salvata — clicca qui sotto.`,
                          }[locale] || `Tudo pronto! Sua seleção está salva — clique abaixo para calcular.`)}
                    </span>
                  </div>
                )}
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

              {availableCredits <= 0 && (() => {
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
