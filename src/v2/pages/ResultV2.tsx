import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import WarpText from "../components/WarpText";
import {
  ArrowUpCircle,
  Briefcase,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  Crown,
  DollarSign,
  Heart,
  Landmark,
  Leaf,
  Lock,
  MapPin,
  Plane,
  Plus,
  Printer,
  Shield,
  ShieldAlert,
  Sparkles,
  Star,
  Sun,
  Target,
  Users
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePricing } from "@/hooks/usePricing";
import {
  ALL_TWELVE_HOUSES,
  FOCUS_AREA_METADATA,
  buildFullMapUnlockedFocuses,
  buildHouseAllFocuses,
  computeRemainingFullMapCost,
  getUnlockedHousesList,
  isHouseLockedByConsultation,
  type ConsultationUnlockRecord
} from "@/lib/consultationUnlocks";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { DNA_MATRIX } from "@/data/dnaMatrix";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { HOUSE_RESULTS } from "@/data/houseResults";
import { houseThemes } from "@/data/houseThemes";
import { cityDatabase } from "@/data/houses";
import { REAL_HOUSES_DATA } from "@/data/houses_content";
import { DEFINITIVE_GUIDES, type DefinitiveGenderProfile } from "@/data/definitiveGuides";
import UnlockPremiumModal, { type UnlockTargetArea } from "@/components/UnlockPremiumModal";
import { AFFINITY_MATRIX_V2, HOUSES_V2, getHouseV2 } from "../data/housesV2";
import {
  getEnvelopeBackDataUrl,
  getEnvelopeDataUrl,
  getLanyardBackDataUrl,
  getLanyardFrontDataUrl
} from "../components/envelopeCanvas";
import { Lanyard3D } from "../components/Lanyard3D";
import { type PrismFocusItem } from "../components/SolarPrism3D";
import SolarFocusArc from "../components/SolarFocusArc";
import SolarDossierIos from "../components/SolarDossierIos";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import GradientText from "../components/reactbits/GradientText";
import DecryptedText from "../components/reactbits/DecryptedText";
import MagicBento, { type MagicBentoItem } from "../components/reactbits/MagicBento";
import SlideCommit from "../components/reactbits/SlideCommit";
import StoryPlayer, { type StorySlide } from "../components/reactbits/StoryPlayer";
import Folder, { type FolderSheetItem } from "../components/reactbits/Folder";
import "../v2.css";

gsap.registerPlugin(ScrollTrigger);

interface CityLike {
  display_name?: string;
  city?: string;
  country?: string;
  continent?: string;
  lat?: number;
  lon?: number;
}

const CITY_PHOTOS: Record<string, string> = {
  "Nova York": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=2000&q=80",
  "Tóquio": "https://images.unsplash.com/photo-1498036882173-b41c28a8ba34?auto=format&fit=crop&w=2000&q=80",
  "Dubai": "https://images.unsplash.com/photo-1459787915554-b34915863013?auto=format&fit=crop&w=2000&q=80",
  "Buenos Aires": "https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=2000&q=80",
  "Santiago": "https://images.unsplash.com/photo-1554254648-2d58a1bc3fd5?auto=format&fit=crop&w=2000&q=80",
  "Florianópolis": "https://images.unsplash.com/photo-1565574337618-b08146e94992?auto=format&fit=crop&w=2000&q=80",
  "São Paulo": "https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=2000&q=80",
  "Los Angeles": "https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=2000&q=80",
  "Paris": "https://images.unsplash.com/photo-1431274172761-fca41d930114?auto=format&fit=crop&w=2000&q=80",
  "Roma": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=2000&q=80",
  "Londres": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=2000&q=80",
  "Bali": "https://images.unsplash.com/photo-1501179691627-eeaa65ea017c?auto=format&fit=crop&w=2000&q=80",
  "Curitiba": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=2000&q=80",
  "Montevidéu": "https://images.unsplash.com/photo-1598439210625-5067c578f3f6?auto=format&fit=crop&w=2000&q=80"
};

/* Mapeamento real para os 50+ vídeos de cidades em /public/assets/cities/ */
const CITY_VIDEO_SLUGS = new Set([
  "athens", "auckland", "austin", "bali", "bariloche", "belo_horizonte", "berlin", "bora_bora",
  "cairo", "cidade_do_mexico", "dallas", "dubai", "fernando_de_noronha", "florence", "florianopolis",
  "fortaleza", "foz_do_iguacu", "geneva", "ibiza", "innsbruck", "jerusalem", "kyoto", "las_vegas",
  "london", "maceio", "madrid", "monaco", "natal", "new_york", "panama_city", "paris", "patagonia",
  "ponta_delgada", "provence", "recife", "reykjavik", "rio_de_janeiro", "salvador", "san_francisco",
  "santorini", "sao_paulo", "seoul", "singapore", "tokyo", "venice", "zanzibar", "zurich"
]);

const CITY_VIDEO_ALIASES: Record<string, string> = {
  londres: "/assets/cities/london.mp4",
  toquio: "/assets/cities/tokyo.mp4",
  nova_york: "/assets/cities/new_york.mp4",
  roma: "/assets/roma.mp4",
  atenas: "/assets/cities/athens.mp4",
  berlim: "/assets/cities/berlin.mp4",
  florenca: "/assets/cities/florence.mp4",
  genebra: "/assets/cities/geneva.mp4",
  jerusalem: "/assets/cities/jerusalem.mp4",
  quioto: "/assets/cities/kyoto.mp4",
  monaco: "/assets/cities/monaco.mp4",
  patagonia: "/assets/cities/patagonia.mp4",
  seul: "/assets/cities/seoul.mp4",
  singapura: "/assets/cities/singapore.mp4",
  veneza: "/assets/cities/venice.mp4",
  zurique: "/assets/cities/zurich.mp4"
};

function getCityVideoUrl(cityName?: string): string | null {
  if (!cityName) return null;
  const slug = cityName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "_");
  if (CITY_VIDEO_ALIASES[slug]) return CITY_VIDEO_ALIASES[slug];
  if (CITY_VIDEO_SLUGS.has(slug)) return `/assets/cities/${slug}.mp4`;
  return null;
}

/* Textos emocionais cinematográficos originais da V1 — voz 100% humana */
const HOUSE_CINEMATIC_TEXTS: Record<number, string> = {
  1: "colocar você em primeiro lugar, resgatar sua coragem e liderar um novo começo na sua vida.",
  2: "destravar o seu dinheiro, valorizar seu trabalho e construir estabilidade no seu novo ciclo.",
  3: "destravar a sua voz, fechar novos negócios e fazer sua rotina girar com agilidade.",
  4: "criar raízes sólidas, reestruturar seu lar e conquistar um porto seguro de paz interior.",
  5: "reacender a sua paixão, recuperar a alegria de viver e colocar o seu brilho único em evidência.",
  6: "organizar sua rotina, recuperar sua energia física e fazer o seu dia render com máxima eficiência.",
  7: "atrair um relacionamento sério, firmar grandes parcerias e viver a verdadeira reciprocidade a dois.",
  8: "encerrar ciclos antigos, virar a página com coragem e acessar o seu verdadeiro poder pessoal.",
  9: "dar um salto quântico, expandir seus horizontes e viver uma vida sem fronteiras.",
  10: "assumir o topo do seu mercado, ser reconhecido publicamente e brilhar no modo CEO.",
  11: "atrair aliados de peso, multiplicar suas oportunidades pela rede e construir seus grandes projetos de futuro.",
  12: "desacelerar o barulho externo, gestar grandes ideias nos bastidores e renovar sua paz de espírito."
};

const AREA_ICONS: Record<string, React.ComponentType<{ className?: string; style?: React.CSSProperties }>> = {
  dinheiro: DollarSign,
  trabalho: Briefcase,
  identidade: Crown,
  rotina: Calendar,
  networking: Users,
  amor: Heart,
  espiritual: Sparkles,
  saude: Leaf
};

const AREA_COLORS: Record<string, string> = {
  dinheiro: "#10b981",
  trabalho: "#3b82f6",
  identidade: "#e5b84b",
  rotina: "#a855f7",
  networking: "#14b8a6",
  amor: "#f43f5e",
  espiritual: "#818cf8",
  saude: "#22c55e"
};

const PREVIEW_CONSULTATION_FIXTURE: Record<string, any> = {
  id: "preview-saved-demo",
  name: "Rafael Sposito",
  year: "2027",
  birthdate: "1985-08-09",
  birthtime: "05:30",
  birth_place: "Surubim, PE, Brasil",
  goal: 11,
  houses_unlocked: 3,
  unlocked_houses: [2, 10, 11],
  result: {
    house: 11,
    sun_sign: "Leão",
    ascendant: "Virgem",
    return_date: "09 de agosto de 2027",
    return_time_utc: "05:30 UTC",
    full_map_unlocked: false,
    unlocked_houses_list: [2, 10, 11],
    results: {
      "11": {
        city: { city: "Londres", country: "Reino Unido", display_name: "Londres, Reino Unido", lat: 51.5072, lon: -0.1276 },
        options: {
          nacional: { city: "São Paulo", country: "Brasil", display_name: "São Paulo, Brasil", lat: -23.5505, lon: -46.6333 },
          acessivel: { city: "Santiago", country: "Chile", display_name: "Santiago, Chile", lat: -33.4489, lon: -70.6693 },
          highticket: { city: "Londres", country: "Reino Unido", display_name: "Londres, Reino Unido", lat: 51.5072, lon: -0.1276 }
        }
      },
      "10": {
        city: { city: "Roma", country: "Itália", display_name: "Roma, Itália", lat: 41.9028, lon: 12.4964 },
        options: {
          nacional: { city: "Curitiba", country: "Brasil", display_name: "Curitiba, Brasil", lat: -25.4284, lon: -49.2733 },
          acessivel: { city: "Buenos Aires", country: "Argentina", display_name: "Buenos Aires, Argentina", lat: -34.6037, lon: -58.3816 },
          highticket: { city: "Roma", country: "Itália", display_name: "Roma, Itália", lat: 41.9028, lon: 12.4964 }
        }
      },
      "2": {
        city: { city: "Tóquio", country: "Japão", display_name: "Tóquio, Japão", lat: 35.6762, lon: 139.6503 },
        options: {
          nacional: { city: "Florianópolis", country: "Brasil", display_name: "Florianópolis, Brasil", lat: -27.5954, lon: -48.548 },
          acessivel: { city: "Montevidéu", country: "Uruguai", display_name: "Montevidéu, Uruguai", lat: -34.9011, lon: -56.1645 },
          highticket: { city: "Tóquio", country: "Japão", display_name: "Tóquio, Japão", lat: 35.6762, lon: 139.6503 }
        }
      }
    }
  }
};

function asText(value: unknown, fallback = ""): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.length ? asText(value[0], fallback) : fallback;
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    return asText(o.city || o.display_name || o.name || o.sign || o.label || o.title, fallback);
  }
  return fallback;
}

export default function ResultV2({ previewMode = false }: { previewMode?: boolean }) {
  const { houseId } = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { getCost } = usePricing();

  const numericHouse = Math.min(12, Math.max(1, Number(houseId) || 11));
  const house = getHouseV2(numericHouse);
  const envUrl = useMemo(() => getEnvelopeDataUrl(house), [house]);
  const envBackUrl = useMemo(() => getEnvelopeBackDataUrl(house), [house]);
  const houseResultRich = (HOUSE_RESULTS as Record<string, any>)[String(numericHouse)] || (HOUSE_RESULTS as Record<string, any>)["1"];
  const cityDbRich = cityDatabase[numericHouse] || cityDatabase[1];
  const realHouseContent = REAL_HOUSES_DATA.find((r) => r.num === numericHouse) || REAL_HOUSES_DATA[0];
  const dnaByHouse = DNA_MATRIX[numericHouse] || DNA_MATRIX[1];
  const focusByHouse = FOCUS_MATRIX[numericHouse] || FOCUS_MATRIX[1];
  const definitiveGuide = DEFINITIVE_GUIDES[numericHouse] || null;
  const themeColor = houseThemes[numericHouse]?.themeColor || houseResultRich.themeColor || house.env;

  const routeState = (location.state || {}) as {
    consultationId?: string;
    userName?: string;
    targetYear?: string;
    chosenCity?: string;
    unlocked?: boolean;
    payload?: any;
  };

  const consultationId = searchParams.get("consultationId") || searchParams.get("id") || routeState.consultationId || "";
  const [dbRow, setDbRow] = useState<any>(null);
  const [loadingDb, setLoadingDb] = useState(false);

  const [previewBalance] = useState(2);
  const [previewUnlocked, setPreviewUnlocked] = useState<number[]>([2, 10, 11]);

  // Estados da narrativa cinematográfica (Opção A aprovada + Carta 3D Viva!)
  const [cardFlipped, setCardFlipped] = useState(false);
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(2); // Começa no destino principal icônico!
  const [playingHouseFilm, setPlayingHouseFilm] = useState(false);
  const [energyCinemaOpen, setEnergyCinemaOpen] = useState(false);
  const [isBoardingPassOpen, setIsBoardingPassOpen] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState<string>(() => {
    const map = AFFINITY_MATRIX_V2[numericHouse] || AFFINITY_MATRIX_V2[1];
    return Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0] || "dinheiro";
  });
  const [openTimelinePhase, setOpenTimelinePhase] = useState<number | null>(0);
  const [activeFolderSheet, setActiveFolderSheet] = useState<string>("origem");
  const [genderId, setGenderId] = useState<DefinitiveGenderProfile["id"]>("mulher");
  const [activeElement, setActiveElement] = useState<"Fogo" | "Terra" | "Ar" | "Água">("Ar");
  const [openSupIdx, setOpenSupIdx] = useState<number>(0);
  const [ritualSealed, setRitualSealed] = useState(false);
  const [dnaTab, setDnaTab] = useState<"essencia" | "metodo" | "fase">("essencia");
  const [shieldTab, setShieldTab] = useState<"cego" | "defesa">("cego");
  const [checkedRituals, setCheckedRituals] = useState<number[]>([]);
  const [unlockModalTarget, setUnlockModalTarget] = useState<UnlockTargetArea | null>(null);
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 1024);

  const rootRef = useRef<HTMLDivElement>(null);
  const part1WrapRef = useRef<HTMLDivElement>(null);
  const heroAnchorRef = useRef<HTMLDivElement>(null);
  const slotAnchorRef = useRef<HTMLDivElement>(null);
  const travelingCardRef = useRef<HTMLDivElement>(null);
  const envelopeStageRef = useRef<HTMLDivElement>(null);
  const energyReelRef = useRef<HTMLDivElement>(null);
  const energyHollowRef = useRef<HTMLDivElement>(null);
  const dnaSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = `${houseResultRich.city || house.title} · Casa ${house.code} | Protocolo Solar`;
    const onResize = () => setIsMob(window.innerWidth < 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [house, houseResultRich.city]);

  useEffect(() => {
    const map = AFFINITY_MATRIX_V2[numericHouse] || AFFINITY_MATRIX_V2[1];
    const best = Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (best) setSelectedAreaId(best);
    setSelectedCityIdx(2);
    setPlayingHouseFilm(false);
    setOpenTimelinePhase(0);
    setRitualSealed(false);
    setCheckedRituals([]);
    setDnaTab("essencia");
    setShieldTab("cego");
    setActiveFolderSheet("origem");
  }, [numericHouse]);

  // Sempre busca o registro salvo no Supabase quando há consultationId (mesmo se veio routeState.payload)
  // para garantir dbRow.id disponível nos desbloqueios posteriores sem redirecionar indevidamente para /creditos.
  useEffect(() => {
    if (!consultationId || !user) return;
    let alive = true;
    if (!routeState.payload) setLoadingDb(true);
    (async () => {
      const { data } = await supabase
        .from("consultations")
        .select("*")
        .eq("id", consultationId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (alive) {
        if (data) setDbRow(data);
        setLoadingDb(false);
      }
    })();
    return () => { alive = false; };
  }, [consultationId, user, routeState.payload]);

  // GSAP ScrollTrigger — DESKTOP: UMA ÚNICA CARTA VIVA QUE VIAJA DO HERO (DIREITA) ATÉ O SLOT DO ATO 2 (ESQUERDA) E GIRA 180° EM 3D!
  useEffect(() => {
    if (isMob || typeof window === "undefined") return;
    const wrap = part1WrapRef.current;
    const startEl = heroAnchorRef.current;
    const endEl = slotAnchorRef.current;
    const card = travelingCardRef.current;
    const stage = envelopeStageRef.current;
    if (!wrap || !startEl || !endEl || !card || !stage) return;

    const getPos = () => {
      const wr = wrap.getBoundingClientRect();
      const sr = startEl.getBoundingClientRect();
      const er = endEl.getBoundingClientRect();
      return {
        sx: sr.left - wr.left,
        sy: sr.top - wr.top,
        sw: sr.width,
        ex: er.left - wr.left,
        ey: er.top - wr.top,
        ew: er.width
      };
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      const p = getPos();
      gsap.set(card, { x: p.ex, y: p.ey, width: p.ew, rotateY: 0, rotateZ: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      const init = getPos();
      gsap.fromTo(
        card,
        {
          x: () => getPos().sx,
          y: () => getPos().sy,
          width: () => getPos().sw,
          rotateY: 0,
          rotateZ: 1.5
        },
        {
          x: () => getPos().ex,
          y: () => getPos().ey,
          width: () => getPos().ew,
          rotateY: 180,
          rotateZ: -1.5,
          ease: "power1.inOut",
          scrollTrigger: {
            trigger: wrap,
            start: "top top",
            endTrigger: endEl,
            end: "center 48%",
            scrub: 0.45,
            invalidateOnRefresh: true
          }
        }
      );
      // Posicionamento imediato no frame 0
      gsap.set(card, { x: init.sx, y: init.sy, width: init.sw });
    }, part1WrapRef);

    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 220);

    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", onResize);
      ctx.revert();
    };
  }, [numericHouse, isMob]);

  // GSAP ScrollTrigger — PALCO BORDERLESS DA ENERGIA (DESKTOP + MOBILE)
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stage = envelopeStageRef.current;
    if (!stage) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (energyHollowRef.current) {
        gsap.fromTo(
          energyHollowRef.current,
          { y: 55, opacity: 0.45 },
          {
            y: -55,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
              trigger: stage,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6
            }
          }
        );
      }

      gsap.utils.toArray<HTMLElement>(".ps-energy-line").forEach((el, idx) => {
        gsap.fromTo(
          el,
          { opacity: 0.16, y: 24 + idx * 8 },
          {
            opacity: 1,
            y: 0,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              end: "top 58%",
              scrub: 0.45
            }
          }
        );
      });

      if (energyReelRef.current) {
        gsap.fromTo(
          energyReelRef.current,
          { scale: 0.84, y: 32, borderRadius: 38 },
          {
            scale: 1,
            y: 0,
            borderRadius: 24,
            ease: "power2.out",
            scrollTrigger: {
              trigger: energyReelRef.current,
              start: "top 92%",
              end: "center 52%",
              scrub: 0.5
            }
          }
        );
      }
    }, envelopeStageRef);

    return () => ctx.revert();
  }, [isMob, numericHouse]);

  // GSAP ScrollTrigger no Ato 5 (Apple Borderless DNA Narrative — entrada limpa uma vez, sempre 100% nítida!)
  useEffect(() => {
    if (isMob || typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!dnaSectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".ps-dna-beat").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              once: true
            }
          }
        );
      });
    }, dnaSectionRef);
    return () => ctx.revert();
  }, [numericHouse, selectedAreaId, isMob]);

  const isUsingPreviewFixture = previewMode && !consultationId && !routeState.payload && !dbRow;
  const activeRecord: ConsultationUnlockRecord | null = useMemo(() => {
    if (dbRow) return dbRow;
    if (routeState.payload) {
      return {
        goal: routeState.payload?.house ?? numericHouse,
        houses_unlocked: routeState.payload?.full_map_unlocked ? 12 : (routeState.payload?.unlocked_houses_list?.length ?? 1),
        unlocked_houses: routeState.payload?.unlocked_houses_list ?? [numericHouse],
        result: routeState.payload
      };
    }
    if (isUsingPreviewFixture) {
      return {
        ...PREVIEW_CONSULTATION_FIXTURE,
        houses_unlocked: previewUnlocked.length,
        unlocked_houses: previewUnlocked,
        result: {
          ...PREVIEW_CONSULTATION_FIXTURE.result,
          unlocked_houses_list: previewUnlocked,
          full_map_unlocked: previewUnlocked.length >= 12
        }
      };
    }
    return null;
  }, [dbRow, routeState.payload, numericHouse, isUsingPreviewFixture, previewUnlocked]);

  const rawResult = activeRecord?.result as any;
  const payload = useMemo(() => {
    if (!rawResult) return null;
    if (typeof rawResult === "string") {
      try {
        return JSON.parse(rawResult);
      } catch {
        return null;
      }
    }
    return rawResult;
  }, [rawResult]);

  const unlockedHousesList = useMemo(() => getUnlockedHousesList(activeRecord), [activeRecord]);
  const isUnlocked = activeRecord ? !isHouseLockedByConsultation(activeRecord, numericHouse) : Boolean(routeState.unlocked);

  const cachedNatalName = (() => {
    try {
      return sessionStorage.getItem("ps_natal_name") || "";
    } catch {
      return "";
    }
  })();
  const userName =
    asText(routeState.userName) ||
    asText(dbRow?.name) ||
    (isUsingPreviewFixture ? PREVIEW_CONSULTATION_FIXTURE.name : cachedNatalName || "Viajante");
  const firstName = userName.split(" ")[0] || "Viajante";
  const birthPlace =
    asText(dbRow?.birth_place) ||
    (isUsingPreviewFixture ? PREVIEW_CONSULTATION_FIXTURE.birth_place : "Sua origem natal");
  const targetYear =
    asText(routeState.targetYear) ||
    asText(dbRow?.year) ||
    (isUsingPreviewFixture ? PREVIEW_CONSULTATION_FIXTURE.year : String(new Date().getFullYear() + 1));
  const sunSign = asText(payload?.sun_sign) || (isUsingPreviewFixture ? "Leão" : "Solar");
  const ascendant = asText(payload?.ascendant) || (isUsingPreviewFixture ? "Virgem" : "Mapa individual");
  const returnDate = asText(payload?.return_date) || (isUsingPreviewFixture ? "09 de agosto de 2027" : `Aniversário ${targetYear}`);
  const returnTimeUtc = asText(payload?.return_time_utc) || (isUsingPreviewFixture ? "05:30 UTC" : "Swiss Ephemeris");
  const solarHash = `#SOLAR-${targetYear}-C${house.code}`;

  // Opções reais de cidades calculadas (Destino principal no Hero; Rotas Alternativas no Ato 10!)
  const houseEntry = payload?.results?.[String(numericHouse)] || null;
  const cityOptions = useMemo(() => {
    const opts: Array<{ tier: string; desc: string; city: string; country: string; coords?: string; score: number; photoUrl?: string }> = [];
    const pushOpt = (tier: string, desc: string, raw: CityLike | CityLike[] | string | null | undefined, score: number) => {
      if (!raw) return;
      const item = Array.isArray(raw) ? raw[0] : raw;
      const rawCity =
        typeof item === "string"
          ? item
          : asText(item?.city || item?.display_name || (item as any)?.name);
      const city = rawCity.split(",")[0].trim();
      if (!city) return;
      const rawCountry =
        typeof item === "string"
          ? rawCity.split(",").slice(1).join(",").trim()
          : asText(item?.country || item?.continent);
      const coords =
        typeof item !== "string" && item?.lat != null && item?.lon != null && Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lon))
          ? `${Number(item.lat).toFixed(2)}°, ${Number(item.lon).toFixed(2)}°`
          : undefined;
      opts.push({ tier, desc, city, country: rawCountry, coords, score, photoUrl: CITY_PHOTOS[city] || houseResultRich.img });
    };
    if (houseEntry?.options) {
      pushOpt("Nacional", "Perto de casa · sem passaporte", houseEntry.options.nacional, 95);
      pushOpt("Acessível", "Viagem internacional viável", houseEntry.options.acessivel, 96);
      pushOpt("High Ticket", "Destino principal de destaque", houseEntry.options.highticket, 98);
    } else if (houseEntry?.city) {
      pushOpt("Destino Calculado", "Rota principal da sua consulta", houseEntry.city, 98);
    }
    if (opts.length === 0 && (payload?.chosen_city || routeState.chosenCity || dbRow?.origin)) {
      pushOpt("Destino Escolhido", "Rota principal da sua consulta", payload?.chosen_city || routeState.chosenCity || dbRow?.origin, 98);
    }
    if (opts.length === 0) {
      opts.push({
        tier: "Destino Referência",
        desc: houseResultRich.country || "Rota Solar",
        city: houseResultRich.city || "Londres",
        country: houseResultRich.country || "",
        score: houseResultRich.score || 98
      });
    }
    return opts;
  }, [houseEntry, houseResultRich, payload?.chosen_city, routeState.chosenCity, dbRow?.origin]);

  const activeCityObj = cityOptions[Math.min(selectedCityIdx, Math.max(0, cityOptions.length - 1))] || cityOptions[0];
  const heroPhotoUrl = CITY_PHOTOS[activeCityObj.city] || houseResultRich.img;
  const heroCityVideoUrl = getCityVideoUrl(activeCityObj.city);

  // Cidade + foto de cada uma das 12 Casas (da consulta real ou referência)
  const houseCitiesMap = useMemo(() => {
    const map: Record<number, { city: string; country?: string; photoUrl?: string }> = {};
    for (let hId = 1; hId <= 12; hId++) {
      if (hId === numericHouse) {
        map[hId] = {
          city: activeCityObj.city,
          country: activeCityObj.country,
          photoUrl: heroPhotoUrl
        };
        continue;
      }
      const entry = payload?.results?.[String(hId)];
      const rawCity = entry?.options?.highticket || entry?.city;
      const picked = Array.isArray(rawCity) ? rawCity[0] : rawCity;
      const fallbackRich = (HOUSE_RESULTS as Record<string, any>)[String(hId)];
      const cityName =
        (picked?.city || picked?.display_name || "").split(",")[0].trim() ||
        fallbackRich?.city ||
        "";
      const countryName = picked?.country || picked?.continent || fallbackRich?.country || "";
      const photo = (cityName && CITY_PHOTOS[cityName]) || fallbackRich?.img;
      if (cityName) {
        map[hId] = { city: cityName, country: countryName, photoUrl: photo };
      }
    }
    return map;
  }, [numericHouse, activeCityObj.city, activeCityObj.country, heroPhotoUrl, payload]);

  // Banco completo FOCUS_MATRIX[house][area] + DNA_MATRIX[house][area] com interpolação real {em_cidade} / {cidade}!
  const scoreMap = AFFINITY_MATRIX_V2[numericHouse] || AFFINITY_MATRIX_V2[1];
  const selectedAreaMeta = FOCUS_AREA_METADATA.find((a) => a.id === selectedAreaId) || FOCUS_AREA_METADATA[0];
  const activeFocusEntry = focusByHouse?.[selectedAreaMeta.id] || Object.values(focusByHouse)[0] || null;
  const selectedScore = activeFocusEntry?.match ?? scoreMap[selectedAreaMeta.id] ?? 90;
  const activeAreaColor = AREA_COLORS[selectedAreaMeta.id] || themeColor;
  const ActiveAreaIcon = AREA_ICONS[selectedAreaMeta.id] || Sparkles;

  const rankedFocusAreas = useMemo(() => {
    return FOCUS_AREA_METADATA.map((meta) => {
      const entry = focusByHouse?.[meta.id];
      const score = entry?.match ?? scoreMap[meta.id] ?? 76;
      return {
        ...meta,
        score,
        Icon: AREA_ICONS[meta.id] || Sparkles,
        shortLabel: meta.label
          .replace("Dinheiro e Carreira", "Dinheiro & Carreira")
          .replace("Networking e Conexões", "Networking & Conexões")
          .replace("Saúde e Bem-Estar", "Saúde & Vitalidade")
          .replace("Propósito e Espiritualidade", "Propósito & Clareza")
          .replace("Casa, Família e Raízes", "Casa & Família")
          .replace("Viagens e Expansão", "Viagens & Expansão")
          .replace("Criatividade e Projetos", "Criatividade")
      };
    }).sort((a, b) => b.score - a.score);
  }, [focusByHouse, scoreMap]);

  const topFocusArea = rankedFocusAreas[0];
  const otherFocusAreas = rankedFocusAreas.slice(1);

  const prismItems: PrismFocusItem[] = useMemo(() => {
    const shortLabels: Record<string, string> = {
      networking: "Networking",
      trabalho: "Carreira",
      dinheiro: "Dinheiro",
      amor: "Amor",
      identidade: "Identidade",
      espiritual: "Propósito",
      rotina: "Rotina",
      saude: "Saúde"
    };
    return rankedFocusAreas.map((area, idx) => ({
      id: area.id,
      label: area.label,
      short: shortLabels[area.id] || area.label.split(" ")[0],
      score: area.score,
      isTop: idx === 0
    }));
  }, [rankedFocusAreas]);

  const selectedDna = dnaByHouse?.[selectedAreaMeta.id] || {
    essencia: cityDbRich.realLife,
    metodo: cityDbRich.comoAproveitar || cityDbRich.translation,
    fase: cityDbRich.oSegredo || houseResultRich.segredo
  };

  const cityInterp = (txt?: string) => interpolateCityCopy(txt || "", activeCityObj.city);

  const dynamicHeadline = cityInterp(activeFocusEntry?.headline) || HOUSE_CINEMATIC_TEXTS[numericHouse];
  const dynamicTheme = activeFocusEntry?.theme
    ? `${activeFocusEntry.theme} — ${cityInterp(activeFocusEntry?.pillars?.[0]?.description) || houseResultRich.tema}`
    : houseResultRich.tema || realHouseContent.oTema;
  const dynamicSecret = cityInterp(activeFocusEntry?.secret) || houseResultRich.segredo;
  const dynamicMantra = houseResultRich.mantra || realHouseContent.mantra || definitiveGuide?.mantra || activeFocusEntry?.mantra;
  const dynamicBlindSpot = cityInterp(activeFocusEntry?.blindSpot) || definitiveGuide?.blindSpots?.[0]?.text || cityDbRich.cuidadoCom;
  const dynamicDefense = cityInterp(activeFocusEntry?.defenseProtocol) || definitiveGuide?.shieldProtocol?.[0]?.text || cityDbRich.comoAproveitar;

  const dynamicPillars: Array<{ title: string; description: string }> =
    Array.isArray(activeFocusEntry?.pillars) && activeFocusEntry.pillars.length > 0
      ? activeFocusEntry.pillars.map((p: any) => ({ title: p.title, description: cityInterp(p.description) }))
      : [
          { title: "A Essência", description: cityDbRich.oTema || houseResultRich.tema },
          { title: "O Método", description: cityDbRich.oSegredo || houseResultRich.segredo },
          { title: "A Proteção", description: cityDbRich.cuidadoCom || cityDbRich.comoAproveitar }
        ];

  const dynamicPhases: Array<{ title: string; period: string; description: string }> =
    Array.isArray(activeFocusEntry?.phases) && activeFocusEntry.phases.length > 0
      ? activeFocusEntry.phases.map((ph: any, i: number) => ({
          title: ph.title,
          period: i === 0 ? "Meses 1 a 4" : i === 1 ? "Meses 5 a 8" : "Meses 9 a 12",
          description: cityInterp(ph.description)
        }))
      : [
          { title: "Fase 1: Primeiros Passos", period: "Meses 1 a 4", description: realHouseContent.fase1 || cityDbRich.fase1 || "" },
          { title: "Fase 2: Expansão", period: "Meses 5 a 8", description: realHouseContent.fase2 || cityDbRich.fase2 || "" },
          { title: "Fase 3: Colheita", period: "Meses 9 a 12", description: realHouseContent.fase3 || cityDbRich.fase3 || "" }
        ];

  const dynamicRitualSteps: string[] = activeFocusEntry?.ritual
    ? [
        cityInterp(activeFocusEntry.ritual.step1),
        cityInterp(activeFocusEntry.ritual.step2),
        cityInterp(activeFocusEntry.ritual.step3)
      ].filter(Boolean)
    : definitiveGuide?.ritual24hSteps
      ? definitiveGuide.ritual24hSteps.map((s) => `${s.title}: ${s.text}`)
      : [houseResultRich.ritual || cityDbRich.ritual24h];

  // StoryPlayer slides para os 12 Meses do Guia Definitivo
  const monthStorySlides: StorySlide[] = useMemo(() => {
    if (!definitiveGuide) return [];
    return definitiveGuide.months.map((m) => ({
      id: `m-${m.month}`,
      monthNum: m.month,
      eyebrow: definitiveGuide.phasesMeta[m.phase - 1]?.title || `Fase ${m.phase}`,
      title: m.title,
      body: m.action,
      secondaryLabel: "Ponto de atenção neste mês",
      secondaryText: m.attention,
      badge: `Fase ${m.phase}`
    }));
  }, [definitiveGuide]);

  // Folder sheets para os capítulos profundos do Guia Definitivo (ZERO cara de PDF!)
  const folderSheets: FolderSheetItem[] = useMemo(
    () => [
      { id: "origem", tag: "Cap. 01", title: "A Origem", subtitle: "Bonus Daemon & Labha Bhava" },
      { id: "perfil", tag: "Cap. 02", title: "Seu Perfil", subtitle: "Leitura adaptada à sua fase" },
      { id: "arquetipos", tag: "Cap. 03", title: "4 Arquétipos", subtitle: "Forças vivas do seu ano" },
      { id: "mapa", tag: "Cap. 04", title: "Mapa Natal", subtitle: "4 elementos e superposições" },
      { id: "blindagem", tag: "Cap. 05", title: "Blindagem", subtitle: "4 armadilhas e defesa" }
    ],
    []
  );

  // MagicBento items para os 3 Pilares da Ativação (Ato 4)
  const pillarBentoItems: MagicBentoItem[] = useMemo(
    () =>
      dynamicPillars.map((p, idx) => ({
        id: `pillar-${idx}`,
        label: `Pilar 0${idx + 1} · ${selectedAreaMeta.label}`,
        title: p.title,
        description: p.description,
        icon: idx === 0 ? <Sparkles className="w-4 h-4" /> : idx === 1 ? <Crown className="w-4 h-4" /> : <Target className="w-4 h-4" />
      })),
    [dynamicPillars, selectedAreaMeta.label]
  );

  // Os 3 Pilares da Ativação (A Essência · O Método · O Alerta — calibrados ao vivo pelo Prisma 3D!)
  const deckPillarItems = useMemo(() => {
    const p0 = dynamicPillars[0];
    const p1 = dynamicPillars[1];
    const p2 = dynamicPillars[2];
    return [
      {
        id: "essencia" as const,
        num: "01",
        tag: "A Essência",
        title: p0?.title || "A Essência do Ciclo",
        body: p0?.description || cityDbRich.oTema || houseResultRich.tema,
        tone: "gold" as const
      },
      {
        id: "metodo" as const,
        num: "02",
        tag: "O Método",
        title: p1?.title || "Como Ativar na Prática",
        body: p1?.description || cityDbRich.comoAproveitar || dynamicSecret,
        tone: "house" as const
      },
      {
        id: "alerta" as const,
        num: "03",
        tag: "O Alerta",
        title: p2?.title ? `Cuidado: ${p2.title}` : "O Ponto Cego",
        body: dynamicBlindSpot || p2?.description || cityDbRich.cuidadoCom,
        tone: "alert" as const
      }
    ];
  }, [dynamicPillars, dynamicBlindSpot, dynamicSecret, cityDbRich, houseResultRich.tema]);

  const activeGenderObj = definitiveGuide?.genderProfiles.find((g) => g.id === genderId) || definitiveGuide?.genderProfiles[0] || null;
  const activeElementObj = definitiveGuide?.elementsCompass.find((e) => e.element === activeElement) || definitiveGuide?.elementsCompass[0] || null;

  const lanyardFrontUrl = useMemo(
    () =>
      getLanyardFrontDataUrl(house, {
        city: activeCityObj.city,
        firstName,
        year: targetYear
      }),
    [house, activeCityObj.city, firstName, targetYear]
  );

  const lanyardBackUrl = useMemo(
    () =>
      getLanyardBackDataUrl(house, {
        firstName,
        city: activeCityObj.city,
        returnDate,
        solarHash,
        score: selectedScore
      }),
    [house, firstName, activeCityObj.city, returnDate, solarHash, selectedScore]
  );

  const houseCost = getCost("cost_house_1", 1);
  const fullMapCost = getCost("cost_full_map", 7);
  const remainingFullMapCost = computeRemainingFullMapCost(unlockedHousesList.length, fullMapCost, houseCost);

  const handleHouseTileClick = (targetHouseId: number) => {
    const locked = activeRecord ? isHouseLockedByConsultation(activeRecord, targetHouseId) : targetHouseId !== numericHouse;
    if (!locked) {
      const basePath = previewMode ? `/previa-resultado/${targetHouseId}` : `/resultado/${targetHouseId}`;
      navigate(`${basePath}${consultationId ? `?consultationId=${consultationId}` : ""}`, {
        state: routeState.payload ? routeState : undefined
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const targetH = getHouseV2(targetHouseId);
    setUnlockModalTarget({
      id: String(targetHouseId),
      label: `Casa ${targetH.code} · ${targetH.title}`,
      color: houseThemes[targetHouseId]?.themeColor || targetH.env,
      type: "rota",
      houseNum: targetHouseId
    });
  };

  const handleConfirmUnlock = async (_targetId: string, purchaseType: "single" | "full") => {
    const targetHouseNum = unlockModalTarget?.houseNum || numericHouse;
    if (isUsingPreviewFixture) {
      if (purchaseType === "full") {
        setPreviewUnlocked(ALL_TWELVE_HOUSES);
        toast.success("Prévia: todas as 12 Casas liberadas!");
      } else {
        setPreviewUnlocked((prev) => Array.from(new Set([...prev, targetHouseNum])));
        toast.success(`Prévia: Casa ${String(targetHouseNum).padStart(2, "0")} liberada!`);
      }
      setUnlockModalTarget(null);
      navigate(`/previa-resultado/${targetHouseNum}`);
      return;
    }

    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }

    let targetDbRow = dbRow;
    if (!targetDbRow?.id && consultationId) {
      const { data: fetched } = await supabase
        .from("consultations")
        .select("*")
        .eq("id", consultationId)
        .eq("user_id", user.id)
        .maybeSingle();
      if (fetched) {
        targetDbRow = fetched;
        setDbRow(fetched);
      }
    }

    if (!targetDbRow?.id) {
      const pkg = purchaseType === "full" ? "full" : "single";
      navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }

    // Desbloqueio atômico no servidor (FOR UPDATE) via RPC oficial — zero risco de cobrar sem liberar
    const rpcCall =
      purchaseType === "full"
        ? supabase.rpc("unlock_full_map_v1", { p_consultation_id: targetDbRow.id })
        : supabase.rpc("unlock_consultation_houses", {
            p_consultation_id: targetDbRow.id,
            p_target_house: targetHouseNum
          });

    const { data: rpcData, error: rpcError } = await rpcCall;

    if (rpcError) {
      const msg = rpcError.message || "";
      if (msg.toLowerCase().includes("insufficient credits")) {
        const pkg = purchaseType === "full" ? "full" : "single";
        navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      toast.error(msg || "Não foi possível liberar agora. Nenhum crédito foi debitado.");
      return;
    }

    const rpcUnlocked = Array.isArray((rpcData as any)?.unlocked_houses)
      ? ((rpcData as any).unlocked_houses as number[])
      : [];

    const nextUnlocked =
      purchaseType === "full"
        ? ALL_TWELVE_HOUSES
        : Array.from(new Set([...unlockedHousesList, ...rpcUnlocked, targetHouseNum])).sort((a, b) => a - b);

    const parsedOldResult =
      typeof targetDbRow.result === "string"
        ? (() => {
            try {
              return JSON.parse(targetDbRow.result);
            } catch {
              return {};
            }
          })()
        : targetDbRow.result || {};

    const updatedResult = {
      ...parsedOldResult,
      full_map_unlocked: purchaseType === "full" || nextUnlocked.length >= 12,
      unlocked_houses_list: nextUnlocked,
      unlocked_focuses:
        purchaseType === "full"
          ? buildFullMapUnlockedFocuses()
          : buildHouseAllFocuses(parsedOldResult?.unlocked_focuses, targetHouseNum)
    };

    await supabase
      .from("consultations")
      .update({
        houses_unlocked: nextUnlocked.length,
        unlocked_houses: nextUnlocked,
        result: updatedResult
      })
      .eq("id", targetDbRow.id)
      .eq("user_id", user.id);

    setDbRow({
      ...targetDbRow,
      houses_unlocked: nextUnlocked.length,
      unlocked_houses: nextUnlocked,
      result: updatedResult
    });
    await refreshProfile();
    setUnlockModalTarget(null);
    toast.success(
      purchaseType === "full"
        ? "Mapa Completo (12 Casas) liberado!"
        : `Casa ${String(targetHouseNum).padStart(2, "0")} liberada!`
    );
    const destBase = previewMode ? `/previa-resultado/${targetHouseNum}` : `/resultado/${targetHouseNum}`;
    navigate(`${destBase}?consultationId=${targetDbRow.id}`);
  };

  const isDesktop = !isMob;

  return (
    <div
      ref={rootRef}
      className="v2-root min-h-screen text-[#f5f5f7] overflow-x-hidden transition-colors duration-1000"
      style={
        {
          "--v2-house-bg": house.bg1,
          "--v2-house-accent": house.env,
          background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg1} 45%, ${house.bg2} 100%)`,
          backgroundColor: house.bg1
        } as React.CSSProperties
      }
    >
      <V2TopNav
        activeTab="consult"
        backTo={{ label: consultationId ? "← Meus Mapas" : "← Nova Consulta", to: consultationId ? "/perfil" : "/consultar" }}
      />

      {/* =====================================================================
          PARTE 1 UNIFICADA (ATO 1 + ATO 2) — MOBILE-FIRST + DESKTOP WEB EDITORIAL
          ===================================================================== */}
      <div
        ref={part1WrapRef}
        className="relative w-full overflow-x-clip max-w-[430px] md:max-w-[780px] lg:max-w-[1060px] mx-auto pb-4"
      >
        {/* ATO 1 · CARTÃO DE DESTINO + CRACHÁ 3D (MOBILE HANGING TOP-RIGHT | DESKTOP PEDESTAL DEDICADO) */}
        <header className="relative z-20 w-full pt-[68px] lg:pt-24 pb-5 px-5 lg:px-8">
          {/* CRACHÁ 3D FLUTUANTE NO TOPO (APENAS MOBILE / TABLET COMPACTO) */}
          {!isDesktop && (
            <div
              className="absolute left-0 right-0 z-30"
              style={{ top: 0, height: 378 }}
            >
              <Lanyard3D
                key={`hero-lanyard-mob-${house.id}-${activeCityObj.city}`}
                frontImage={lanyardFrontUrl}
                backImage={lanyardBackUrl}
                cardColor={house.env}
                strapColor={house.envDark}
                metal="gold"
                finish="holographic"
                anchor="right"
                cornerRadius={0.28}
                size={0.42}
                strapLength={0.96}
                strapWidth={0.5}
                damping={0.78}
                breeze={0.42}
                interactive
                intro={false}
              />
            </div>
          )}

          <div className="relative w-full">
            <motion.div
              key={`${numericHouse}-${activeCityObj.city}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-[28px] lg:rounded-[34px] bg-[#FFFDF9] overflow-hidden grid grid-cols-1 lg:grid-cols-12"
              style={{
                boxShadow: "0 24px 56px -28px rgba(11, 26, 51, 0.22)",
                border: "1px solid rgba(255, 255, 255, 0.92)"
              }}
            >
              {/* COLUNA ESQUERDA (DESKTOP 7/12 · MOBILE FULL): FOTO/VÍDEO + CIDADE MONUMENTAL */}
              <div className="lg:col-span-7 flex flex-col">
                <div className="p-3.5 lg:p-5 pb-3">
                  <div
                    className="relative w-full overflow-hidden bg-[#0A1322] transition-shadow duration-700 h-[180px] sm:h-[220px] lg:h-[310px] rounded-[18px] lg:rounded-[24px]"
                    style={
                      playingHouseFilm
                        ? { boxShadow: `0 0 0 2px ${house.env}55, 0 18px 36px -12px ${house.env}88` }
                        : undefined
                    }
                  >
                    <AnimatePresence mode="wait">
                      {playingHouseFilm ? (
                        <motion.video
                          key={`vid-${house.id}`}
                          initial={{ opacity: 0, scale: 1.05 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          src={house.video}
                          poster={house.poster}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover block"
                        />
                      ) : heroCityVideoUrl ? (
                        <motion.video
                          key={`city-vid-${heroCityVideoUrl}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.5 }}
                          src={heroCityVideoUrl}
                          poster={heroPhotoUrl}
                          autoPlay
                          muted
                          loop
                          playsInline
                          className="w-full h-full object-cover block"
                        />
                      ) : (
                        <motion.img
                          key={`img-${heroPhotoUrl}`}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.45 }}
                          src={heroPhotoUrl}
                          alt={activeCityObj.city}
                          className="w-full h-full object-cover block"
                        />
                      )}
                    </AnimatePresence>

                    {playingHouseFilm && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="pointer-events-none absolute inset-x-0 bottom-0 pt-8 pb-2.5 px-3 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
                      >
                        <div className="flex items-center gap-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-white/95">
                          <span className="inline-flex items-end gap-[2px] h-2.5">
                            <span className="w-[2px] h-2 rounded-full animate-pulse" style={{ backgroundColor: house.ticket }} />
                            <span className="w-[2px] h-2.5 rounded-full animate-pulse [animation-delay:150ms]" style={{ backgroundColor: house.ticket }} />
                            <span className="w-[2px] h-1.5 rounded-full animate-pulse [animation-delay:300ms]" style={{ backgroundColor: house.ticket }} />
                          </span>
                          <span>Clima da Casa {house.code} · {activeCityObj.city}</span>
                        </div>
                      </motion.div>
                    )}

                    <div className="absolute top-2.5 left-2.5 lg:top-4 lg:left-4 flex flex-col lg:flex-row items-start lg:items-center gap-1.5 lg:gap-2">
                      <span
                        className="inline-flex items-center px-2.5 lg:px-3.5 py-1 rounded-full text-[8.5px] lg:text-[10px] font-extrabold uppercase tracking-[0.12em] shadow-sm whitespace-nowrap"
                        style={{ backgroundColor: house.env, color: "#FFFDF9" }}
                      >
                        Casa {house.code} · {house.cover}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 lg:px-3 h-6 lg:h-7 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-[8.5px] lg:text-[10px] font-bold uppercase tracking-[0.11em] text-white whitespace-nowrap">
                        <MapPin className="w-3 h-3 shrink-0" style={{ color: house.ticket }} />
                        <span>{activeCityObj.country || houseResultRich.country || activeCityObj.city}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* PICOTE + CONVITE + CIDADE MONUMENTAL */}
                <div className="relative border-t border-dashed border-[#0B1A33]/18 px-5 lg:px-8 pt-3.5 lg:pt-5 pb-5 lg:pb-7 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="pr-[138px] lg:pr-0 min-h-[70px] lg:min-h-0 flex items-center relative z-0 pointer-events-none select-none mb-2 lg:mb-1.5">
                      <div
                        className="text-[14.5px] lg:text-[12.5px] lg:uppercase lg:tracking-[0.16em] lg:font-extrabold font-normal leading-[1.35]"
                        style={{ color: house.envDark }}
                      >
                        <span style={{ color: house.env }}>✦</span> {firstName}, o seu próximo{" "}
                        <br className="lg:hidden" />
                        aniversário pode ser em...
                      </div>
                    </div>

                    <h1
                      className="relative z-20 v2-serif text-center lg:text-left tracking-[-0.025em] leading-[0.95] mb-3.5 lg:mb-3"
                      style={{
                        fontFamily: "'Marcellus', Georgia, serif",
                        fontWeight: 400,
                        fontSize: isDesktop ? "clamp(48px, 4.6vw, 68px)" : "clamp(46px, 16vw, 66px)"
                      }}
                    >
                      <GradientText
                        colors={[house.envDark, house.env, house.ticket]}
                        variant="flow"
                        animationSpeed={9}
                      >
                        {activeCityObj.city}
                      </GradientText>
                    </h1>

                    <p
                      className="relative z-20 text-[13.5px] lg:text-[15.5px] leading-[1.52] text-center lg:text-left mb-4 lg:mb-5 lg:max-w-[54ch]"
                      style={{ color: `${house.envDark}CC` }}
                    >
                      O destino exato para{" "}
                      <strong className="font-semibold" style={{ color: house.envDark }}>
                        {HOUSE_CINEMATIC_TEXTS[numericHouse]}
                      </strong>
                    </p>
                  </div>

                  <div className="relative z-20 flex flex-wrap items-center gap-2.5 lg:gap-3 w-full">
                    <button
                      type="button"
                      onClick={() =>
                        isUnlocked
                          ? envelopeStageRef.current?.scrollIntoView({ behavior: "smooth" })
                          : handleHouseTileClick(numericHouse)
                      }
                      className="v2-specular-btn whitespace-nowrap w-full lg:w-auto justify-center"
                      style={{ height: 50, padding: "0 24px", fontSize: 13.5 }}
                    >
                      {isUnlocked
                        ? `Sentir a Energia da Casa ${house.code} ↓`
                        : `Liberar Casa ${house.code} →`}
                    </button>
                    {isDesktop && (
                      <button
                        type="button"
                        onClick={() => setPlayingHouseFilm((v) => !v)}
                        className="h-[50px] px-5 rounded-full border border-[#0B1A33]/16 bg-white text-[#0B1A33] text-[13px] font-bold hover:bg-[#0B1A33]/[0.03] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                      >
                        {playingHouseFilm ? "← Ver Foto" : `▶ Clima da Casa ${house.code}`}
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* COLUNA DIREITA (DESKTOP ONLY): PEDESTAL OFICIAL DO CRACHÁ 3D VIP */}
              {isDesktop && (
                <div
                  className="lg:col-span-5 flex flex-col justify-between p-6 relative overflow-hidden"
                  style={{
                    background: `radial-gradient(circle at 50% 35%, ${house.env}55 0%, #070C18 72%)`,
                    borderLeft: "1px dashed rgba(11,26,51,0.14)"
                  }}
                >
                  <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#F5D993]">
                    <span>✦ Passaporte 3D · Interativo</span>
                    <span className="font-mono text-white/65">{solarHash}</span>
                  </div>

                  <div className="relative h-[430px] w-full">
                    <Lanyard3D
                      key={`hero-lanyard-desk-${house.id}-${activeCityObj.city}`}
                      frontImage={lanyardFrontUrl}
                      backImage={lanyardBackUrl}
                      cardColor={house.env}
                      strapColor={house.envDark}
                      metal="gold"
                      finish="holographic"
                      anchor="center"
                      cornerRadius={0.28}
                      size={0.54}
                      strapLength={0.34}
                      strapWidth={0.56}
                      damping={0.74}
                      breeze={0.42}
                      interactive
                      intro={false}
                    />
                  </div>

                  <div className="pt-3 border-t border-white/12 flex items-center justify-between text-[11px] text-white/75">
                    <span>Sol em <strong className="text-white">{sunSign}</strong> · Asc. <strong className="text-white">{ascendant}</strong></span>
                    <span className="text-[#F5D993] font-bold">Arraste ou clique ↔</span>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </header>

        {/* ATO 2 · PALCO BORDERLESS DA ENERGIA (DESKTOP 2 COLUNAS | MOBILE VERTICAL) */}
        <section
          ref={envelopeStageRef}
          className="relative z-10 w-full pt-10 lg:pt-16 pb-2 px-5 lg:px-8"
          style={{ color: "#0B1A33" }}
        >
          {loadingDb && (
            <p className="relative z-20 text-center py-4 text-[#0B1A33]/70 text-sm">Reabrindo sua consulta salva...</p>
          )}

          <div className="relative z-10 w-full flex flex-col items-center gap-7 lg:gap-16">
            <div className="w-full flex flex-col items-center text-center lg:grid lg:grid-cols-12 lg:items-center lg:gap-12 lg:text-left">
                {/* 1. TIPOGRAFIA CINÉTICA BORDERLESS LIMPA (ESQUERDA NO DESKTOP · TOPO NO MOBILE) */}
                <div className="mb-14 lg:mb-0 px-1 relative z-20 lg:col-span-5 flex flex-col items-center lg:items-start">
                  <div
                    className="ps-energy-line text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.22em] mb-3"
                    style={{ color: house.env }}
                  >
                    ✦ 01 · A frequência da Casa {house.code}
                  </div>

                  <h2
                    className="v2-serif text-[34px] lg:text-[42px] leading-[1.06] tracking-[-0.025em]"
                    style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
                  >
                    <span className="ps-energy-line block" style={{ color: "#0B1A33" }}>
                      Você não muda de cidade.
                    </span>
                  </h2>
                  <div className="ps-energy-line w-full max-w-[340px] lg:max-w-[380px] mx-auto lg:mx-0 -mt-1">
                    <WarpText
                      text={"Você muda de\nfrequência."}
                      color={house.env}
                      fontFamily="'Marcellus', Georgia, serif"
                      fontWeight={400}
                      fontSize={isDesktop ? "42px" : "34px"}
                      letterSpacing="-0.025em"
                      lineHeight={1.06}
                      warpStrength={0.07}
                      warpScale={1.6}
                      speed={0.55}
                      lens="bulge"
                      pointerInfluence={0.42}
                      pointerStrength={0.38}
                      refraction={0.015}
                      chromatic={0.28}
                      idleDrift={0.22}
                      ripple
                      clickRipple
                      intro
                      style={{ height: isDesktop ? "108px" : "94px" }}
                    />
                  </div>
                  <p
                    className="hidden lg:block mt-4 text-[15px] leading-[1.68] max-w-[44ch]"
                    style={{ color: "#1E3250" }}
                  >
                    Ao passar a virada do seu aniversário sob o meridiano de{" "}
                    <strong className="font-semibold text-[#0B1A33]">{activeCityObj.city}</strong>, a{" "}
                    <strong className="font-semibold" style={{ color: house.envDark }}>Casa {house.code}</strong>{" "}
                    passa a reger suas oportunidades, decisões e encontros ao longo de todo o novo ciclo solar.
                  </p>
                </div>

                {/* 2. CINEMA DA ENERGIA BORDERLESS (4:5 VERTICAL NO MOBILE | WIDESCREEN 16:10 PROPORCIONAL NO DESKTOP) */}
                <div className="relative w-full lg:col-span-7 flex flex-col items-center lg:items-end">
                  {/* Número gigante vazado em destaque ATRÁS DO VÍDEO */}
                  <div
                    ref={energyHollowRef}
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-[52px] lg:-top-[68px] left-1/2 lg:left-auto lg:right-8 -translate-x-1/2 lg:translate-x-0 z-0 will-change-transform text-[256px] lg:text-[210px]"
                    style={{
                      fontFamily: "'DM Sans', sans-serif",
                      fontWeight: 900,
                      letterSpacing: "-0.06em",
                      lineHeight: 0.85,
                      color: "rgba(255, 255, 255, 0.14)",
                      WebkitTextStroke: "2.2px rgba(255, 255, 255, 0.65)"
                    }}
                  >
                    {house.code}
                  </div>

                  <div
                    ref={energyReelRef}
                    className="relative z-10 w-full lg:max-w-[580px] aspect-[4/5] lg:aspect-[16/10] overflow-hidden bg-[#060D1A] will-change-transform"
                    style={{
                      borderRadius: 26,
                      boxShadow: `0 32px 68px -22px ${house.envDark}B8, 0 0 0 1px rgba(255,255,255,0.48)`
                    }}
                  >
                    <video
                      key={`borderless-energy-${house.id}`}
                      src={house.video}
                      poster={house.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover block"
                    />

                    {/* Vinheta ultra-sutil topo e base para respiro editorial */}
                    <div
                      className="pointer-events-none absolute inset-x-0 top-0 h-20"
                      style={{ background: "linear-gradient(180deg, rgba(6,13,26,0.42) 0%, transparent 100%)" }}
                    />
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
                      style={{ background: "linear-gradient(0deg, rgba(6,13,26,0.58) 0%, transparent 100%)" }}
                    />

                    <div className="absolute top-3.5 left-3.5 lg:top-4 lg:left-4 flex items-center gap-2">
                      <span
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur-md"
                        style={{ backgroundColor: `${house.env}D9`, border: "1px solid rgba(255,255,255,0.22)" }}
                      >
                        <span className="inline-flex items-end gap-[2px] h-2.5">
                          <span className="w-[2px] h-2 rounded-full bg-white animate-pulse" />
                          <span className="w-[2px] h-2.5 rounded-full bg-white animate-pulse [animation-delay:160ms]" />
                          <span className="w-[2px] h-1.5 rounded-full bg-white animate-pulse [animation-delay:320ms]" />
                        </span>
                        <span className="whitespace-nowrap">Casa {house.code} · {house.cover}</span>
                      </span>
                    </div>

                    {/* Legenda cinematográfica curta na base do vídeo */}
                    <div className="absolute bottom-4 left-4 right-4 text-left">
                      <p className="text-[12.5px] lg:text-[13.5px] leading-[1.45] font-medium" style={{ color: "rgba(255,255,255,0.92)" }}>
                        A atmosfera que a Revolução Solar acende em <strong className="text-white">{activeCityObj.city}</strong> nos seus próximos 365 dias.
                      </p>
                    </div>
                  </div>
                </div>
            </div>

            {/* =====================================================================
                CAPÍTULO 02 · ARCO SOLAR 8 ÁREAS (MOBILE VERTICAL | DESKTOP 2 COLUNAS)
                ===================================================================== */}
            <div id="solar-prism-stage" className="w-full flex flex-col items-center lg:items-stretch text-center lg:text-left mt-7 lg:mt-6 pt-6 lg:pt-12 border-t border-[#0B1A33]/10">
              <div className="w-full flex flex-col items-center lg:flex-row lg:items-end lg:justify-between lg:gap-8 mb-1 lg:mb-6 px-1">
                <div>
                  <div
                    className="text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.22em] mb-2"
                    style={{ color: house.env }}
                  >
                    ✦ 02 · Foco do Ciclo · 8 Áreas da Vida
                  </div>

                  <h2
                    className="v2-serif text-[31px] lg:text-[38px] leading-[1.07] tracking-[-0.024em]"
                    style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
                  >
                    <span className="block lg:inline" style={{ color: "#0B1A33" }}>
                      Onde a Casa {house.code}{" "}
                    </span>
                    <span className="block lg:inline" style={{ color: house.env }}>
                      brilha mais forte.
                    </span>
                  </h2>
                </div>

                <p className="hidden lg:block text-[14px] text-[#0B1A33]/72 max-w-[40ch] text-right leading-[1.55]">
                  Navegue pelas 8 cartas para calibrar o dossiê de <strong className="text-[#0B1A33]">{activeCityObj.city}</strong> de acordo com a sua intenção principal.
                </p>
              </div>

              <div className="w-full grid grid-cols-1 lg:grid-cols-12 lg:items-center lg:gap-10">
                <div className="w-[calc(100%+2.5rem)] -mx-5 lg:w-full lg:mx-0 mt-3 lg:mt-0 lg:col-span-7">
                  <SolarFocusArc
                    items={prismItems}
                    selectedId={selectedAreaId}
                    onSelect={setSelectedAreaId}
                    accent={house.env}
                    accentDark={house.envDark}
                    ticket={house.ticket}
                    houseCode={house.code}
                    city={activeCityObj.city}
                    cityPhotoUrl={heroPhotoUrl}
                  />
                </div>

                {/* LEITURA BORDERLESS (MOBILE) | CARTÃO EDITORIAL CALMO (DESKTOP) */}
                <div className="w-full mt-6 lg:mt-0 px-1 lg:px-0 lg:col-span-5">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`prism-stage-${selectedAreaMeta.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="relative w-full text-left lg:rounded-[28px] lg:p-7 lg:bg-[#FFFDF9]/88 lg:border lg:border-[#0B1A33]/10 lg:shadow-[0_24px_56px_-32px_rgba(11,26,51,0.18)]"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          {/* Medidor estilo Sinal de Wi-Fi / Frequência */}
                          <div
                            className="inline-flex items-end gap-[3px] h-4 px-2 py-1 rounded-full"
                            style={{ backgroundColor: "rgba(255,253,249,0.75)", border: "1px solid rgba(11,26,51,0.08)" }}
                            aria-hidden="true"
                          >
                            {[1, 2, 3, 4, 5].map((lvl) => {
                              const threshold = 58 + lvl * 8;
                              const lit = selectedScore >= threshold;
                              const isTop = selectedAreaMeta.id === topFocusArea?.id;
                              return (
                                <span
                                  key={lvl}
                                  className="w-[3px] rounded-full transition-colors duration-300"
                                  style={{
                                    height: `${35 + lvl * 13}%`,
                                    backgroundColor: lit
                                      ? isTop
                                        ? "#C98C1A"
                                        : house.env
                                      : "rgba(11,26,51,0.18)"
                                  }}
                                />
                              );
                            })}
                          </div>

                          {selectedAreaMeta.id === topFocusArea?.id && (
                            <span
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.15em]"
                              style={{
                                background: "linear-gradient(135deg, #FFF3CC 0%, #F2CA68 100%)",
                                color: "#4A3104"
                              }}
                            >
                              ★ Área mais forte
                            </span>
                          )}
                        </div>

                        <span className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: "rgba(11,26,51,0.52)" }}>
                          {activeCityObj.city}
                        </span>
                      </div>

                      <h3
                        className="v2-serif text-[30px] lg:text-[34px] leading-[1.08] tracking-[-0.02em] mb-2.5"
                        style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
                      >
                        {selectedAreaMeta.label}
                      </h3>

                      <p
                        className="text-[15px] lg:text-[15.5px] leading-[1.64] font-normal"
                        style={{ color: "#1E3250" }}
                      >
                        {dynamicHeadline}
                      </p>

                      <div
                        aria-hidden="true"
                        className="mt-5 h-px w-full"
                        style={{ background: `linear-gradient(90deg, ${house.env}35, transparent)` }}
                      />

                      <div className="hidden lg:flex items-center justify-between pt-4 text-[11px] font-mono uppercase tracking-[0.14em] text-[#0B1A33]/62">
                        <span>Sintonia na Casa {house.code}</span>
                        <span className="font-bold text-[#0B1A33]">{selectedScore}%</span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================================
          DOSSIÊ SOLAR UNIFICADO (MOBILE iOS + DESKTOP WEB RESPONSIVO)
          ========================================================================= */}
      <SolarDossierIos
          house={house}
          allHouses={HOUSES_V2}
          numericHouse={numericHouse}
          targetYear={targetYear}
          userName={userName}
          birthPlace={birthPlace}
          birthDate={dbRow?.birthdate || (isUsingPreviewFixture ? PREVIEW_CONSULTATION_FIXTURE.birthdate : undefined)}
          returnDate={returnDate}
          returnTimeUtc={returnTimeUtc}
          solarHash={solarHash}
          sunSign={sunSign}
          ascendant={ascendant}
          selectedAreaId={selectedAreaMeta.id}
          selectedAreaLabel={selectedAreaMeta.label}
          selectedScore={selectedScore}
          activeCity={activeCityObj}
          cityOptions={cityOptions}
          selectedCityIdx={selectedCityIdx}
          onSelectCity={(idx) => {
            setSelectedCityIdx(idx);
            const picked = cityOptions[idx];
            if (picked) toast.success(`Destino atualizado para ${picked.city}!`);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          heroPhotoUrl={heroPhotoUrl}
          pillars={deckPillarItems}
          dna={{
            essencia: cityInterp(selectedDna.essencia),
            metodo: cityInterp(selectedDna.metodo),
            fase: cityInterp(selectedDna.fase)
          }}
          dynamicTheme={dynamicTheme}
          realLifeSubtitle={cityDbRich.realLife}
          dynamicSecret={dynamicSecret}
          dynamicMantra={dynamicMantra}
          dynamicPhases={dynamicPhases}
          dynamicRitualSteps={dynamicRitualSteps}
          definitiveGuide={definitiveGuide}
          checkedRituals={checkedRituals}
          onToggleRitual={(i) =>
            setCheckedRituals((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))
          }
          onPrint={() => window.print()}
          onCopyPassport={() => {
            const summary = `✦ Protocolo Solar ${targetYear}\nViajante: ${userName}\nDestino: ${activeCityObj.city}${activeCityObj.country ? `, ${activeCityObj.country}` : ""} (Casa ${house.code})\nFoco: ${selectedAreaMeta.label} (${selectedScore}% sintonia)\nRetorno: ${returnDate}\nMantra: "${dynamicMantra}"`;
            navigator.clipboard?.writeText(summary);
            toast.success("Passaporte copiado!");
          }}
          isHouseLocked={(hId) =>
            activeRecord ? isHouseLockedByConsultation(activeRecord, hId) : hId !== numericHouse
          }
          houseCities={houseCitiesMap}
          onSelectHouse={handleHouseTileClick}
        />

      <div className="hidden md:block"><V2Footer /></div>
      <V2IosTabBar activeTab="consult" />

      {/* CINEMA IMERSIVO DA ENERGIA DA CASA (VERTICAL MOBILE STORIES FEEL!) */}
      <AnimatePresence>
        {energyCinemaOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            onClick={() => setEnergyCinemaOpen(false)}
            className="fixed inset-0 z-[120] flex items-center justify-center p-4"
            style={{
              backgroundColor: "rgba(5, 10, 20, 0.84)",
              backdropFilter: "blur(18px)",
              WebkitBackdropFilter: "blur(18px)"
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 18 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[390px] h-[78svh] max-h-[680px] rounded-[32px] overflow-hidden bg-[#060D1A] flex flex-col justify-between"
              style={{
                border: `1.5px solid ${house.ticket}44`,
                boxShadow: `0 32px 80px -16px ${house.envDark}, 0 0 48px -12px ${house.env}99`
              }}
            >
              {/* Vídeo ambiente full-bleed */}
              <video
                key={`cinema-${house.id}`}
                src={house.video}
                poster={house.poster}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />

              {/* Gradientes cinematográficos topo e base */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `linear-gradient(180deg, rgba(6,13,26,0.72) 0%, rgba(6,13,26,0.06) 36%, rgba(6,13,26,0.52) 60%, ${house.envDark}FA 100%)`
                }}
              />

              {/* Barra superior: selo pulsante da energia + botão fechar */}
              <div className="relative z-10 p-4 flex items-center justify-between gap-2">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.16em] text-white backdrop-blur-md"
                  style={{ backgroundColor: `${house.env}E6`, border: "1px solid rgba(255,255,255,0.22)" }}
                >
                  <span className="inline-flex items-end gap-[2px] h-2.5">
                    <span className="w-[2px] h-2 rounded-full bg-white animate-pulse" />
                    <span className="w-[2px] h-2.5 rounded-full bg-white animate-pulse [animation-delay:160ms]" />
                    <span className="w-[2px] h-1.5 rounded-full bg-white animate-pulse [animation-delay:320ms]" />
                  </span>
                  <span>Energia da Casa {house.code}</span>
                </span>

                <button
                  type="button"
                  onClick={() => setEnergyCinemaOpen(false)}
                  aria-label="Fechar vídeo da energia"
                  className="w-9 h-9 rounded-full bg-black/45 border border-white/20 backdrop-blur-md text-white text-sm font-bold flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Narrativa sensorial personalizada na base (100% branca e legível!) */}
              <div className="relative z-10 p-6 flex flex-col gap-3 text-left">
                <div
                  className="text-[10.5px] font-extrabold uppercase tracking-[0.2em]"
                  style={{ color: house.ticket }}
                >
                  ✦ É assim que o seu ano em {activeCityObj.city} vibra
                </div>

                <h3
                  className="v2-serif text-[32px] leading-[1.04]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#FFFFFF" }}
                >
                  {house.title}
                </h3>

                <p className="text-[14px] leading-[1.55]" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  Um ciclo inteiro feito para <strong style={{ color: "#FFFFFF" }}>{HOUSE_CINEMATIC_TEXTS[numericHouse]}</strong> Essa é a frequência viva que a <strong style={{ color: "#FFFFFF" }}>Casa {house.code}</strong> acende nos seus próximos 365 dias.
                </p>

                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEnergyCinemaOpen(false)}
                    className="flex-1 h-[46px] rounded-full font-bold text-[13px] cursor-pointer active:scale-[0.98] transition-transform"
                    style={{ backgroundColor: "#FFFDF9", color: "#0B1A33" }}
                  >
                    Continuar no meu Mapa →
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayingHouseFilm(false);
                      setEnergyCinemaOpen(false);
                    }}
                    className="h-[46px] px-4 rounded-full bg-white/12 border border-white/20 text-white text-[12px] font-bold cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    Ver Foto
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <UnlockPremiumModal
        isOpen={Boolean(unlockModalTarget)}
        onClose={() => setUnlockModalTarget(null)}
        onSuccess={handleConfirmUnlock}
        onBuyCredits={(_required, purchaseType) => {
          const pkg = purchaseType === "full" ? "full" : "single";
          navigate(`/creditos?pkg=${pkg}&returnTo=${encodeURIComponent(location.pathname + location.search)}`);
        }}
        targetArea={unlockModalTarget}
        userCredits={isUsingPreviewFixture ? undefined : (profile?.credits ?? 0)}
        isAdmin={isUsingPreviewFixture ? false : isAdmin}
        houseCost={houseCost}
        fullMapCost={remainingFullMapCost}
        remainingHousesCount={Math.max(1, 12 - unlockedHousesList.length)}
      />
    </div>
  );
}
