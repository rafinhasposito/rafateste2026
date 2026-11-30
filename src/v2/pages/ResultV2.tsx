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

  // GSAP ScrollTrigger — MOBILE: PALCO BORDERLESS DA ENERGIA (PARALLAX + TIPOGRAFIA CINÉTICA + EXPANSÃO DO VÍDEO NO SCROLL!)
  useEffect(() => {
    if (!isMob || typeof window === "undefined") return;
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

  const showMobileExperience = isMob;

  return (
    <div
      ref={rootRef}
      className="v2-root min-h-screen text-[#f5f5f7] overflow-x-hidden transition-colors duration-1000"
      style={
        {
          "--v2-house-bg": house.bg1,
          "--v2-house-accent": house.env,
          background: showMobileExperience
            ? `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg1} 45%, ${house.bg2} 100%)`
            : undefined,
          backgroundColor: showMobileExperience ? house.bg1 : `color-mix(in srgb, ${activeAreaColor} 6%, #030A0F)`
        } as React.CSSProperties
      }
    >
      <V2TopNav
        activeTab="consult"
        backTo={{ label: consultationId ? "← Meus Mapas" : "← Nova Consulta", to: consultationId ? "/perfil" : "/consultar" }}
      />

      {showMobileExperience ? (
        <>
          {/* =====================================================================
              MOBILE / TABLET (< 1024px) — EXPERIÊNCIA MOBILE APROVADA (iOS SCROLLYTELLING)
              ===================================================================== */}
          <div
            ref={part1WrapRef}
            className="relative w-full overflow-x-clip max-w-[430px] mx-auto pb-4"
          >
            {/* ATO 1 · CARTÃO DE DESTINO + CRACHÁ 3D FLUTUANTE */}
            <header className="relative z-20 w-full pt-[68px] pb-5 px-5">
              <div className="absolute left-0 right-0 z-30" style={{ top: 0, height: 378 }}>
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

              <div className="relative w-full">
                <motion.div
                  key={`mob-${numericHouse}-${activeCityObj.city}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="relative rounded-[28px] bg-[#FFFDF9] overflow-hidden flex flex-col"
                  style={{
                    boxShadow: "0 24px 56px -28px rgba(11, 26, 51, 0.22)",
                    border: "1px solid rgba(255, 255, 255, 0.92)"
                  }}
                >
                  <div className="p-3.5 pb-3">
                    <div
                      className="relative w-full overflow-hidden bg-[#0A1322] transition-shadow duration-700 h-[180px] rounded-[18px]"
                      style={
                        playingHouseFilm
                          ? { boxShadow: `0 0 0 2px ${house.env}55, 0 18px 36px -12px ${house.env}88` }
                          : undefined
                      }
                    >
                      <AnimatePresence mode="wait">
                        {playingHouseFilm ? (
                          <motion.video
                            key={`vid-mob-${house.id}`}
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
                            key={`city-vid-mob-${heroCityVideoUrl}`}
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
                            key={`img-mob-${heroPhotoUrl}`}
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

                      <div className="absolute top-2.5 left-2.5 flex flex-col items-start gap-1.5">
                        <span
                          className="inline-flex items-center px-2.5 py-1 rounded-full text-[8.5px] font-extrabold uppercase tracking-[0.12em] shadow-sm whitespace-nowrap"
                          style={{ backgroundColor: house.env, color: "#FFFDF9" }}
                        >
                          Casa {house.code} · {house.cover}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 h-6 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-[8.5px] font-bold uppercase tracking-[0.11em] text-white whitespace-nowrap">
                          <MapPin className="w-3 h-3 shrink-0" style={{ color: house.ticket }} />
                          <span>{activeCityObj.country || houseResultRich.country || activeCityObj.city}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="relative border-t border-dashed border-[#0B1A33]/18 px-5 pt-3.5 pb-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="pr-[138px] min-h-[70px] flex items-center relative z-0 pointer-events-none select-none mb-2">
                        <div className="text-[14.5px] font-normal leading-[1.35]" style={{ color: house.envDark }}>
                          <span style={{ color: house.env }}>✦</span> {firstName}, o seu próximo
                          <br />
                          aniversário pode ser em...
                        </div>
                      </div>

                      <h1
                        className="relative z-20 v2-serif text-center tracking-[-0.025em] leading-[0.95] mb-3.5"
                        style={{
                          fontFamily: "'Marcellus', Georgia, serif",
                          fontWeight: 400,
                          fontSize: "clamp(46px, 16vw, 66px)"
                        }}
                      >
                        <GradientText colors={[house.envDark, house.env, house.ticket]} variant="flow" animationSpeed={9}>
                          {activeCityObj.city}
                        </GradientText>
                      </h1>

                      <p className="relative z-20 text-[13.5px] leading-[1.52] text-center mb-4" style={{ color: `${house.envDark}CC` }}>
                        O destino exato para{" "}
                        <strong className="font-semibold" style={{ color: house.envDark }}>
                          {HOUSE_CINEMATIC_TEXTS[numericHouse]}
                        </strong>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        isUnlocked
                          ? envelopeStageRef.current?.scrollIntoView({ behavior: "smooth" })
                          : handleHouseTileClick(numericHouse)
                      }
                      className="v2-specular-btn whitespace-nowrap w-full justify-center"
                      style={{ height: 50, padding: "0 24px", fontSize: 13.5 }}
                    >
                      {isUnlocked
                        ? `Sentir a Energia da Casa ${house.code} ↓`
                        : `Liberar Casa ${house.code} →`}
                    </button>
                  </div>
                </motion.div>
              </div>
            </header>

            {/* ATO 2 · PALCO BORDERLESS DA ENERGIA (MOBILE) */}
            <section ref={envelopeStageRef} className="relative z-10 w-full pt-10 pb-2 px-5" style={{ color: "#0B1A33" }}>
              {loadingDb && (
                <p className="relative z-20 text-center py-4 text-[#0B1A33]/70 text-sm">Reabrindo sua consulta salva...</p>
              )}

              <div className="relative z-10 w-full flex flex-col items-center gap-7">
                <div className="w-full flex flex-col items-center text-center">
                  <div className="mb-14 px-1 relative z-20">
                    <div className="ps-energy-line text-[10px] font-extrabold uppercase tracking-[0.22em] mb-3" style={{ color: house.env }}>
                      ✦ 01 · A frequência da Casa {house.code}
                    </div>
                    <h2 className="v2-serif text-[34px] leading-[1.06] tracking-[-0.025em]" style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}>
                      <span className="ps-energy-line block" style={{ color: "#0B1A33" }}>
                        Você não muda de cidade.
                      </span>
                    </h2>
                    <div className="ps-energy-line w-full max-w-[340px] mx-auto -mt-1">
                      <WarpText
                        text={"Você muda de\nfrequência."}
                        color={house.env}
                        fontFamily="'Marcellus', Georgia, serif"
                        fontWeight={400}
                        fontSize="34px"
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
                        style={{ height: "94px" }}
                      />
                    </div>
                  </div>

                  <div className="relative w-full flex flex-col items-center">
                    <div
                      ref={energyHollowRef}
                      aria-hidden="true"
                      className="pointer-events-none select-none absolute -top-[52px] left-1/2 -translate-x-1/2 z-0 will-change-transform text-[256px]"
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
                      className="relative z-10 w-full aspect-[4/5] overflow-hidden bg-[#060D1A] will-change-transform"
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
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-20" style={{ background: "linear-gradient(180deg, rgba(6,13,26,0.42) 0%, transparent 100%)" }} />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24" style={{ background: "linear-gradient(0deg, rgba(6,13,26,0.58) 0%, transparent 100%)" }} />
                      <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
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
                      <div className="absolute bottom-4 left-4 right-4 text-left">
                        <p className="text-[12.5px] leading-[1.45] font-medium" style={{ color: "rgba(255,255,255,0.92)" }}>
                          A atmosfera que a Revolução Solar acende em <strong className="text-white">{activeCityObj.city}</strong> nos seus próximos 365 dias.
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CAPÍTULO 02 · ARCO SOLAR 8 ÁREAS (MOBILE) */}
                  <div id="solar-prism-stage" className="w-full flex flex-col items-center text-center mt-14 pt-6 border-t border-[#0B1A33]/10">
                    <div className="text-[10px] font-extrabold uppercase tracking-[0.22em] mb-2.5" style={{ color: house.env }}>
                      ✦ 02 · Foco do Ciclo · 8 Áreas da Vida
                    </div>
                    <h2 className="v2-serif text-[31px] leading-[1.07] tracking-[-0.024em] mb-1 px-1" style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}>
                      <span className="block" style={{ color: "#0B1A33" }}>Onde a Casa {house.code}</span>
                      <span className="block" style={{ color: house.env }}>brilha mais forte.</span>
                    </h2>

                    <div className="w-[calc(100%+2.5rem)] -mx-5 mt-3">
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

                    <div className="w-full mt-6 px-1">
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`prism-stage-mob-${selectedAreaMeta.id}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="relative w-full text-left"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2.5">
                            <div className="flex items-center gap-2">
                              <div className="inline-flex items-end gap-[3px] h-4 px-2 py-1 rounded-full" style={{ backgroundColor: "rgba(255,253,249,0.75)" }} aria-hidden="true">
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
                                        backgroundColor: lit ? (isTop ? "#C98C1A" : house.env) : "rgba(11,26,51,0.18)"
                                      }}
                                    />
                                  );
                                })}
                              </div>
                              {selectedAreaMeta.id === topFocusArea?.id && (
                                <span
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.15em]"
                                  style={{ background: "linear-gradient(135deg, #FFF3CC 0%, #F2CA68 100%)", color: "#4A3104" }}
                                >
                                  ★ Área mais forte
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] font-mono uppercase tracking-[0.16em]" style={{ color: "rgba(11,26,51,0.52)" }}>
                              {activeCityObj.city}
                            </span>
                          </div>

                          <h3 className="v2-serif text-[30px] leading-[1.08] tracking-[-0.02em] mb-2" style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}>
                            {selectedAreaMeta.label}
                          </h3>
                          <p className="text-[15px] leading-[1.64] font-normal" style={{ color: "#1E3250" }}>
                            {dynamicHeadline}
                          </p>
                          <div aria-hidden="true" className="mt-5 h-px w-full" style={{ background: `linear-gradient(90deg, ${house.env}35, transparent)` }} />
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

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
        </>
      ) : (
        <>
          {/* =====================================================================
              DESKTOP WEB (>= 1024px) — EXPERIÊNCIA OFICIAL COMPLETA (4e14cf9 RESTAURADA)
              PARTE 1: HERO PANORÂMICO + CARTA 3D VIAJANTE + BOARDING PASS SOLAR
              ===================================================================== */}
          <div
            ref={part1WrapRef}
            className="relative w-full overflow-x-clip"
            style={{ background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg1} 45%, ${house.bg2} 100%)` }}
          >
            {/* CARTA 3D VIAJANTE (VOA DO HERO DIREITA PARA O SLOT DO ATO 2 ESQUERDA E GIRA 180°) */}
            <div className="pointer-events-none absolute inset-0 z-30" style={{ perspective: "1400px" }}>
              <div
                ref={travelingCardRef}
                onClick={() => setCardFlipped((f) => !f)}
                title={`Carta da Casa ${house.code} · Toque para girar Frente ↔ Verso`}
                className="pointer-events-auto absolute top-0 left-0 cursor-pointer will-change-transform"
                style={{ transformStyle: "preserve-3d", aspectRatio: "260 / 408" }}
              >
                <motion.div
                  animate={{ rotateY: cardFlipped ? 180 : 0 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformStyle: "preserve-3d", position: "relative", width: "100%", height: "100%" }}
                >
                  <img
                    src={envUrl}
                    alt={`Carta Oficial Casa ${house.code} — ${house.title}`}
                    className="w-full h-full object-contain block select-none"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      filter: `drop-shadow(0 24px 36px ${house.envDark}58)`
                    }}
                    draggable={false}
                  />
                  <img
                    src={envBackUrl}
                    alt={`Verso Raio-X da Carta Casa ${house.code}`}
                    className="w-full h-full object-contain block select-none absolute inset-0"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg)",
                      filter: `drop-shadow(0 24px 36px ${house.envDark}58)`
                    }}
                    draggable={false}
                  />
                </motion.div>
              </div>
            </div>

            {/* ATO 1 · HERO PANORÂMICO DESKTOP */}
            <header className="relative w-full pt-28 pb-24 px-10">
              <div className="relative max-w-[1160px] mx-auto">
                <motion.div
                  key={`desk-${numericHouse}-${activeCityObj.city}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="relative rounded-[38px] bg-[#FFFDF9] overflow-hidden flex flex-col"
                  style={{
                    boxShadow: "0 24px 56px -28px rgba(11, 26, 51, 0.22)",
                    border: "1px solid rgba(255, 255, 255, 0.92)"
                  }}
                >
                  <div className="p-6 pb-4">
                    <div
                      className="relative w-full overflow-hidden bg-[#0A1322] transition-shadow duration-700 h-[455px] rounded-[28px]"
                      style={
                        playingHouseFilm
                          ? { boxShadow: `0 0 0 2px ${house.env}55, 0 18px 36px -12px ${house.env}88` }
                          : undefined
                      }
                    >
                      <AnimatePresence mode="wait">
                        {playingHouseFilm ? (
                          <motion.video
                            key={`vid-desk-${house.id}`}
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
                            key={`city-vid-desk-${heroCityVideoUrl}`}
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
                            key={`img-desk-${heroPhotoUrl}`}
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
                          className="pointer-events-none absolute inset-x-0 bottom-0 pt-8 pb-3 px-4 bg-gradient-to-t from-black/75 via-black/35 to-transparent"
                        >
                          <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white/95">
                            <span className="inline-flex items-end gap-[2px] h-2.5">
                              <span className="w-[2px] h-2 rounded-full animate-pulse" style={{ backgroundColor: house.ticket }} />
                              <span className="w-[2px] h-2.5 rounded-full animate-pulse [animation-delay:150ms]" style={{ backgroundColor: house.ticket }} />
                              <span className="w-[2px] h-1.5 rounded-full animate-pulse [animation-delay:300ms]" style={{ backgroundColor: house.ticket }} />
                            </span>
                            <span>Clima da Casa {house.code} · {activeCityObj.city}</span>
                          </div>
                        </motion.div>
                      )}

                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center px-4 py-1.5 rounded-full text-[10.5px] font-extrabold uppercase tracking-[0.18em] shadow-sm whitespace-nowrap"
                          style={{ backgroundColor: house.env, color: "#FFFDF9" }}
                        >
                          Casa {house.code} · {house.cover}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 h-8 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-[10.5px] font-bold uppercase tracking-[0.18em] text-white whitespace-nowrap">
                          <MapPin className="w-3 h-3 shrink-0" style={{ color: house.ticket }} />
                          <span>{activeCityObj.country || houseResultRich.country || activeCityObj.city}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-dashed border-[#0B1A33]/14 px-12 py-8 pr-[380px]">
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] mb-2" style={{ color: house.env }}>
                      ✦ {firstName}, o seu próximo aniversário pode ser em...
                    </div>

                    <h1
                      className="v2-serif text-[78px] tracking-[-0.02em] leading-[0.94] mb-4"
                      style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
                    >
                      <GradientText colors={[house.envDark, house.env, house.ticket]} variant="flow" animationSpeed={9}>
                        {activeCityObj.city}
                      </GradientText>
                    </h1>

                    <p className="text-[17px] leading-[1.56] max-w-xl mb-6" style={{ color: "#324158" }}>
                      O destino exato para{" "}
                      <strong className="font-semibold" style={{ color: house.envDark }}>
                        {HOUSE_CINEMATIC_TEXTS[numericHouse]}
                      </strong>
                    </p>

                    <div className="relative z-20 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          isUnlocked
                            ? envelopeStageRef.current?.scrollIntoView({ behavior: "smooth" })
                            : handleHouseTileClick(numericHouse)
                        }
                        className="v2-specular-btn whitespace-nowrap"
                        style={{ height: 46, padding: "0 22px", fontSize: 13 }}
                      >
                        {isUnlocked ? "Ver meu Dossiê ↓" : `Liberar Casa ${house.code} →`}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlayingHouseFilm((v) => !v)}
                        className="h-[46px] px-5 rounded-full border border-[#0B1A33]/16 bg-white text-[#0B1A33] text-[13px] font-bold hover:bg-[#0B1A33]/[0.03] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
                      >
                        {playingHouseFilm ? "← Foto" : `▶ Ver Clima da Casa ${house.code}`}
                      </button>
                    </div>
                  </div>
                </motion.div>

                <div
                  ref={heroAnchorRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-12 -bottom-16 w-[298px]"
                  style={{ aspectRatio: "260 / 408" }}
                />
              </div>
            </header>

            {/* ATO 2 · SLOT FÍSICO DA CARTA 3D + RESULTADO PERSONALIZADO + BOARDING PASS SOLAR */}
            <section ref={envelopeStageRef} className="relative w-full py-24 px-10" style={{ color: "#0B1A33" }}>
              <div
                ref={energyHollowRef}
                aria-hidden="true"
                className="pointer-events-none select-none absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 will-change-transform"
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontWeight: 900,
                  letterSpacing: "-0.04em",
                  fontSize: "clamp(240px, 34vw, 420px)",
                  lineHeight: 0.9,
                  color: "transparent",
                  WebkitTextStroke: "2px rgba(255, 255, 255, 0.56)"
                }}
              >
                {house.code}
              </div>

              {loadingDb && (
                <p className="relative z-20 text-center py-4 text-[#0B1A33]/70 text-sm">Reabrindo sua consulta salva...</p>
              )}

              <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-12 gap-12 items-center">
                <div className="col-span-5 flex flex-col items-center justify-center">
                  <div
                    className="relative p-6 rounded-[34px] flex flex-col items-center justify-center"
                    style={{
                      background: "rgba(255,255,255,0.28)",
                      border: `1.5px dashed ${house.env}55`,
                      boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.45)"
                    }}
                  >
                    <span
                      className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.2em] whitespace-nowrap shadow-sm"
                      style={{ backgroundColor: house.env, color: "#FFFDF9" }}
                    >
                      Casa {house.code} · {house.cover}
                    </span>

                    <div ref={slotAnchorRef} className="w-[272px] rounded-2xl flex items-center justify-center" style={{ aspectRatio: "260 / 408" }} />

                    <button
                      type="button"
                      onClick={() => setCardFlipped((f) => !f)}
                      className="mt-4 px-4 py-2 rounded-full bg-white/80 border border-[#0B1A33]/12 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#0B1A33] active:scale-[0.98] hover:bg-white transition-all cursor-pointer relative z-40"
                    >
                      ↻ Girar Carta (Frente ↔ Verso)
                    </button>
                  </div>
                </div>

                <div className="col-span-7 flex flex-col items-start text-left">
                  <div
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] uppercase font-extrabold tracking-[0.18em] mb-4"
                    style={{ backgroundColor: "rgba(255,255,255,0.62)", border: `1px solid ${house.env}33`, color: house.env }}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Seu Resultado Personalizado · Casa {house.code}</span>
                  </div>

                  <h2
                    className="v2-serif tracking-[-0.02em] leading-[1.08] text-[56px] mb-4"
                    style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#0B1A33" }}
                  >
                    O foco é <span style={{ color: house.env }}>{selectedAreaMeta.label}.</span>
                  </h2>

                  <p className="text-lg max-w-2xl mb-8 leading-relaxed font-normal" style={{ color: "#1D314F" }}>
                    {dynamicHeadline}
                  </p>

                  {/* BOARDING PASS SOLAR */}
                  <div className="w-full text-left">
                    <div
                      className="rounded-[26px] overflow-hidden transition-all duration-500"
                      style={{
                        background: `linear-gradient(145deg, ${house.env} 0%, ${house.envDark} 100%)`,
                        border: "1px solid rgba(255,255,255,0.22)",
                        boxShadow: `0 24px 54px -20px ${house.envDark}88`
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setIsBoardingPassOpen((v) => !v)}
                        className="w-full flex items-center justify-between gap-3 px-7 py-4 flex-wrap cursor-pointer"
                        style={{ borderBottom: "1px solid rgba(255,255,255,0.14)" }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Plane className="w-4 h-4 shrink-0" style={{ color: house.ticket }} />
                          <span className="font-ps-display font-bold uppercase tracking-[0.16em] text-[11px] text-white truncate">
                            Boarding Pass Solar
                          </span>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="inline-flex items-center gap-2 text-xs font-mono tracking-widest" style={{ color: house.bg1 }}>
                            <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: house.ticket }} />
                            <DecryptedText text={`${solarHash} • ATIVO`} animateOn="view" effect="flip" speed={35} sequential />
                          </span>
                          <span className="text-[10px] uppercase font-bold tracking-widest px-3 py-1 rounded-full" style={{ backgroundColor: "rgba(255,255,255,0.14)", color: "#FFFDF9" }}>
                            {isBoardingPassOpen ? "Recolher" : "Passaporte"}
                          </span>
                          <ChevronDown className={`w-4 h-4 text-white transition-transform duration-300 ${isBoardingPassOpen ? "rotate-180" : ""}`} />
                        </div>
                      </button>

                      {!isBoardingPassOpen && (
                        <div
                          onClick={() => setIsBoardingPassOpen(true)}
                          className="flex flex-wrap items-center justify-between gap-3 px-7 py-4 text-sm cursor-pointer hover:bg-white/[0.04] transition-colors"
                        >
                          <div className="flex flex-col gap-1 text-white/85">
                            <div className="flex items-center gap-2 text-[13px]">
                              <span className="font-bold text-white">{firstName}</span>
                              <span className="text-white/30">·</span>
                              <span>{returnDate}</span>
                            </div>
                            <div className="flex items-center gap-2 text-[11.5px] font-mono tracking-wider" style={{ color: house.bg1 }}>
                              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: house.ticket }} />
                              <DecryptedText text={`${solarHash} • ATIVO`} animateOn="view" effect="flip" speed={35} sequential />
                            </div>
                          </div>
                          <span className="font-bold text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/20" style={{ color: house.ticket }}>
                            <Star className="w-3.5 h-3.5" />
                            {selectedScore}% MATCH
                          </span>
                        </div>
                      )}

                      <AnimatePresence initial={false}>
                        {isBoardingPassOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="p-8 flex flex-col gap-6 text-white">
                              <div className="flex flex-wrap items-end justify-between gap-3">
                                <div>
                                  <p className="text-white/55 text-[10px] uppercase font-bold tracking-[0.22em] mb-1">Viajante</p>
                                  <p className="text-white font-serif text-2xl">{userName}</p>
                                </div>
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-widest" style={{ backgroundColor: house.ticket, color: "#061529" }}>
                                  {selectedScore}% MATCH · CASA {house.code}
                                </span>
                              </div>

                              <div className="bg-black/20 rounded-2xl p-4 border border-white/15 flex flex-col gap-3">
                                <div>
                                  <p className="text-white/55 text-[10px] uppercase tracking-widest mb-1">Origem Natal</p>
                                  <p className="text-white text-sm font-medium flex items-center gap-2">
                                    <MapPin className="w-4 h-4 text-white/60" /> {birthPlace}
                                  </p>
                                </div>
                                <div className="border-t border-dashed border-white/15 pt-3">
                                  <p className="text-white/55 text-[10px] uppercase tracking-widest mb-1">Destino do Aniversário</p>
                                  <p className="text-lg font-bold uppercase tracking-tight" style={{ color: house.ticket }}>
                                    {activeCityObj.city}{activeCityObj.country ? `, ${activeCityObj.country}` : ""}
                                  </p>
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="rounded-2xl p-4 bg-black/20 border border-white/15 space-y-2">
                                  <p className="text-white/55 text-[10px] uppercase font-bold tracking-widest">Retorno Solar</p>
                                  <p className="text-white text-sm flex items-center gap-2">
                                    <Calendar className="w-4 h-4" style={{ color: house.ticket }} /> {returnDate}
                                  </p>
                                  <p className="text-white/85 text-xs font-mono flex items-center gap-2">
                                    <Clock className="w-4 h-4 shrink-0" style={{ color: house.ticket }} />
                                    <DecryptedText text={`${returnTimeUtc}${activeCityObj.coords ? ` · ${activeCityObj.coords}` : ""}`} animateOn="view" effect="scramble" speed={30} sequential />
                                  </p>
                                </div>

                                <div className="rounded-2xl p-4 bg-black/20 border border-white/15 space-y-2">
                                  <p className="text-[10px] uppercase font-bold tracking-widest" style={{ color: house.ticket }}>Assinatura Astral</p>
                                  <p className="text-white text-sm flex items-center gap-2">
                                    <Sun className="w-4 h-4 text-amber-300" /> Sol em {sunSign}
                                  </p>
                                  <p className="text-white/85 text-sm flex items-center gap-2">
                                    <ArrowUpCircle className="w-4 h-4" style={{ color: house.bg1 }} /> Ascendente em {ascendant}
                                  </p>
                                </div>
                              </div>
                            </div>

                            <div className="bg-black/30 px-5 py-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/70 tracking-widest uppercase">
                              <span>Protocolo Solar · 24h de Imantação</span>
                              <span className="font-bold" style={{ color: house.ticket }}>{isUnlocked ? "Acesso Liberado" : "Prévia"}</span>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* =====================================================================
              PARTE 2 DESKTOP — DARK SPATIAL OBSIDIAN (MAGICBENTO · DNA · SLIDECOMMIT · STORYPLAYER · FOLDER · VISÃO 360°)
              ===================================================================== */}
          <main className="max-w-[1200px] mx-auto px-8 pb-24">
            {/* ATO 3 · VISÃO 360° DAS 8 ÁREAS + ATO 4 · MAGICBENTO 3 PILARES */}
            <section className="py-16">
              <div className="text-center max-w-3xl mx-auto mb-10">
                <span className="text-[11px] font-bold uppercase tracking-[0.24em] block mb-3" style={{ color: activeAreaColor }}>
                  Visão 360º da Casa {house.code}
                </span>
                <h2 className="font-ps-display text-5xl font-bold tracking-tight text-white mb-3">
                  Explore pelas 8 áreas da sua vida
                </h2>
                <p className="text-white/60 text-lg font-light">
                  Já abrimos o seu melhor foco nesta Casa. Toque em outra área para recalibrar Pilares, DNA, Ritual e Mantra para essa lente.
                </p>
              </div>

              <div className="grid grid-cols-4 gap-3 mb-8">
                {FOCUS_AREA_METADATA.map((area) => {
                  const IconComp = AREA_ICONS[area.id] || Sparkles;
                  const areaColor = AREA_COLORS[area.id] || themeColor;
                  const sc = focusByHouse?.[area.id]?.match ?? scoreMap[area.id] ?? 80;
                  const active = area.id === selectedAreaMeta.id;

                  return (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => setSelectedAreaId(area.id)}
                      className="text-left p-4 rounded-2xl border transition-all duration-300 cursor-pointer relative overflow-hidden"
                      style={{
                        backgroundColor: active ? `${areaColor}20` : "rgba(255,255,255,0.03)",
                        borderColor: active ? `${areaColor}88` : "rgba(255,255,255,0.08)",
                        boxShadow: active ? `0 12px 32px -12px ${areaColor}55` : "none"
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center border"
                          style={{ backgroundColor: `${areaColor}1C`, borderColor: `${areaColor}44` }}
                        >
                          <IconComp className="w-4 h-4" style={{ color: areaColor }} />
                        </span>
                        <span className="text-xs font-extrabold tracking-wider" style={{ color: active ? "#FFFFFF" : areaColor }}>
                          {sc}%
                        </span>
                      </div>
                      <div className="font-ps-display text-base font-bold text-white leading-snug">
                        {area.label}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-14">
                <div className="flex items-center gap-3.5 mb-7">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center border"
                    style={{ backgroundColor: `${activeAreaColor}18`, borderColor: `${activeAreaColor}44` }}
                  >
                    <ActiveAreaIcon className="w-5 h-5" style={{ color: activeAreaColor }} />
                  </div>
                  <div>
                    <div className="text-[10.5px] uppercase tracking-[0.22em] font-bold" style={{ color: activeAreaColor }}>
                      {selectedAreaMeta.label} · {selectedScore}% Sintonia
                    </div>
                    <h3 className="font-ps-display text-4xl font-bold text-white tracking-tight">
                      Os 3 Pilares da Ativação
                    </h3>
                  </div>
                </div>

                <MagicBento
                  items={pillarBentoItems}
                  columns={3}
                  rowHeight={230}
                  gap={16}
                  radius={26}
                  theme="dark"
                  glowColor={activeAreaColor}
                  enableBorderGlow
                  enableSpotlight
                  spotlightRadius={280}
                  textAutoHide={false}
                  clickEffect
                />
              </div>
            </section>

            {/* ATO 5 · DNA BORDERLESS DIAGONAL */}
            <section ref={dnaSectionRef} className="py-28 relative">
              <div
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[70%] opacity-10 pointer-events-none blur-[140px]"
                style={{ backgroundColor: activeAreaColor }}
              />
              <div className="flex flex-col gap-28 relative z-10">
                <div className="ps-dna-beat flex flex-col items-start text-left max-w-3xl">
                  <span className="uppercase tracking-[0.28em] text-xs font-bold mb-4" style={{ color: activeAreaColor }}>
                    01. Sua Essência
                  </span>
                  <h3 className="font-ps-display text-7xl font-bold text-white mb-6 tracking-tighter leading-none">
                    Sol em {sunSign}.
                  </h3>
                  <p className="text-white/70 text-2xl font-light leading-relaxed">
                    {cityInterp(selectedDna.essencia)}
                  </p>
                </div>

                <div className="ps-dna-beat flex flex-col items-end text-right max-w-3xl self-end">
                  <span className="uppercase tracking-[0.28em] text-xs font-bold mb-4" style={{ color: activeAreaColor }}>
                    02. Seu Método
                  </span>
                  <h3 className="font-ps-display text-7xl font-bold text-white mb-6 tracking-tighter leading-none">
                    Ascendente em {ascendant}.
                  </h3>
                  <p className="text-white/70 text-2xl font-light leading-relaxed">
                    {cityInterp(selectedDna.metodo)}
                  </p>
                </div>

                <div className="ps-dna-beat flex flex-col items-center text-center max-w-3xl self-center">
                  <span className="uppercase tracking-[0.28em] text-xs font-bold mb-4" style={{ color: activeAreaColor }}>
                    03. Fase Atual
                  </span>
                  <h3 className="font-ps-display text-7xl font-bold text-white mb-6 tracking-tighter leading-none">
                    Maturidade.
                  </h3>
                  <p className="text-white/70 text-2xl font-light leading-relaxed">
                    {cityInterp(selectedDna.fase)}
                  </p>
                </div>
              </div>
            </section>

            {/* ATO 6 · CIDADE SPLIT APPLE + RITUAL 24H COM SLIDECOMMIT */}
            <section className="py-16 flex flex-col gap-10">
              <div className="relative rounded-[34px] overflow-hidden border border-white/10 min-h-[540px] flex flex-row justify-end shadow-2xl">
                <img src={heroPhotoUrl} alt={activeCityObj.city} className="absolute inset-0 w-full h-full object-cover opacity-85" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/25 via-black/75 to-black/92" />

                <div className="relative z-10 w-[48%] p-12 flex flex-col justify-center backdrop-blur-xl bg-black/25 border-l border-white/10">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-black/45 rounded-full border border-white/15 w-fit mb-6">
                    <MapPin className="w-4 h-4" style={{ color: activeAreaColor }} />
                    <span className="text-xs tracking-[0.22em] uppercase text-white font-bold">{activeCityObj.city}</span>
                  </div>
                  <h3 className="font-ps-display text-3xl font-bold text-white mb-4 leading-tight">
                    Por que {activeCityObj.city} ativa sua Casa {house.code}
                  </h3>
                  <p className="text-white/80 text-lg font-light leading-relaxed">
                    A frequência magnética de {activeCityObj.city} entra em ressonância exata com{" "}
                    <strong className="text-white font-semibold">{selectedAreaMeta.label}</strong> no seu mapa de {targetYear}.
                    Passar as 24 horas do seu aniversário neste ponto do globo sintoniza o seu novo ciclo com clareza e direção.
                  </p>
                </div>
              </div>

              <div className="max-w-4xl mx-auto w-full bg-[#06090F] rounded-[32px] p-14 border border-white/10 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-[420px] h-[420px] blur-[120px] opacity-12 pointer-events-none" style={{ backgroundColor: activeAreaColor }} />
                <div className="relative z-10 space-y-10">
                  <div>
                    <span className="text-xs tracking-[0.22em] uppercase font-bold block mb-3" style={{ color: activeAreaColor }}>
                      O Tema do Seu Ano
                    </span>
                    <p className="text-white text-2xl font-ps-display font-medium leading-snug">{dynamicTheme}</p>
                  </div>

                  <div className="w-full h-px bg-white/10" />

                  <div>
                    <span className="text-xs tracking-[0.22em] uppercase font-bold block mb-3" style={{ color: activeAreaColor }}>
                      O Segredo Deste Ano
                    </span>
                    <p className="text-white/75 text-lg font-light leading-relaxed">{dynamicSecret}</p>
                  </div>

                  <div className="w-full h-px bg-white/10" />

                  <div>
                    <span className="text-xs tracking-[0.22em] uppercase font-bold block mb-6" style={{ color: activeAreaColor }}>
                      Os Gestos que Ancoram (Ritual 24h em {activeCityObj.city})
                    </span>
                    <div className="space-y-5">
                      {dynamicRitualSteps.map((step, i) => (
                        <div key={i} className="flex items-start gap-4">
                          <span
                            className="w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-extrabold border mt-0.5"
                            style={{ backgroundColor: `${activeAreaColor}18`, borderColor: `${activeAreaColor}44`, color: activeAreaColor }}
                          >
                            0{i + 1}
                          </span>
                          <p className="text-white/85 text-lg font-light leading-relaxed">{step}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-9 pt-7 border-t border-white/10 flex flex-row items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-white">
                          {ritualSealed ? "Pacto de 24h selado para o seu novo ciclo." : "Pronto para ancorar esse ciclo?"}
                        </div>
                        <div className="text-xs text-white/50">
                          Deslize para confirmar sua intenção para {activeCityObj.city} em {targetYear}.
                        </div>
                      </div>
                      <SlideCommit
                        label="Deslize para selar"
                        doneLabel="Ciclo Selado"
                        handleColor={activeAreaColor}
                        successColor="#10b981"
                        width={280}
                        height={52}
                        onConfirm={() => {
                          setRitualSealed(true);
                          toast.success(`Ritual 24h em ${activeCityObj.city} selado!`);
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ATO 7 · O MANTRA DE ATIVAÇÃO */}
            <section className="py-28 text-center relative flex flex-col items-center">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[65%] h-[65%] blur-[120px] opacity-18 pointer-events-none" style={{ backgroundColor: activeAreaColor }} />
              <div className="relative z-10 flex flex-col items-center max-w-4xl mx-auto">
                <div className="flex items-center gap-2.5 mb-8 px-5 py-2 bg-white/5 rounded-full border border-white/10 backdrop-blur-md">
                  <Sparkles className="w-4 h-4" style={{ color: activeAreaColor }} />
                  <span className="text-xs tracking-[0.22em] uppercase font-bold" style={{ color: activeAreaColor }}>
                    O Mantra de Ativação
                  </span>
                </div>
                <blockquote className="text-6xl font-ps-display font-bold tracking-tight leading-[1.14]">
                  <GradientText colors={["#FFFFFF", "#FFF4D6", activeAreaColor]} variant="flow" animationSpeed={8} glow={0.28}>
                    “{dynamicMantra}”
                  </GradientText>
                </blockquote>
              </div>
            </section>

            {/* ATO 8 · 3 FASES + STORYPLAYER 12 MESES */}
            <section className="py-20 max-w-4xl mx-auto">
              <div className="text-center mb-14">
                <h2 className="font-ps-display text-6xl font-bold tracking-tight text-white mb-4">
                  O Seu Ano em 3 Fases.
                </h2>
                <p className="text-white/60 text-xl font-light max-w-2xl mx-auto">
                  Como <strong className="text-white font-medium">{selectedAreaMeta.label}</strong> se desdobra ao longo dos próximos 12 meses em {activeCityObj.city}.
                </p>
              </div>

              <div className="flex flex-col border-t border-white/10">
                {dynamicPhases.map((phase, index) => {
                  const isOpen = openTimelinePhase === index;
                  return (
                    <div key={index} className="border-b border-white/10">
                      <button
                        type="button"
                        onClick={() => setOpenTimelinePhase(isOpen ? null : index)}
                        className="w-full py-9 flex items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors cursor-pointer px-4"
                      >
                        <div className="flex flex-row items-center gap-10">
                          <span className="text-xs tracking-[0.22em] uppercase font-bold w-36 shrink-0" style={{ color: isOpen ? activeAreaColor : "rgba(255,255,255,0.45)" }}>
                            {phase.period}
                          </span>
                          <h3 className={`font-ps-display text-4xl font-bold tracking-tight transition-colors ${isOpen ? "text-white" : "text-white/50"}`}>
                            {phase.title}
                          </h3>
                        </div>
                        <div
                          className="w-10 h-10 rounded-full border flex items-center justify-center shrink-0"
                          style={{
                            borderColor: isOpen ? activeAreaColor : "rgba(255,255,255,0.14)",
                            backgroundColor: isOpen ? `${activeAreaColor}18` : "transparent"
                          }}
                        >
                          <Plus className={`w-4 h-4 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} style={{ color: isOpen ? activeAreaColor : "rgba(255,255,255,0.5)" }} />
                        </div>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="pb-8 pl-48 pr-10">
                              <p className="text-white/75 text-xl leading-relaxed font-light">{phase.description}</p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              {monthStorySlides.length > 0 && (
                <div className="mt-16">
                  <div className="text-center mb-8">
                    <span className="text-[11px] font-bold uppercase tracking-[0.24em] block mb-2" style={{ color: themeColor }}>
                      Bússola Mês a Mês · Guia Definitivo da Casa {house.code}
                    </span>
                    <h3 className="font-ps-display text-3xl font-bold text-white">
                      Deslize pelos seus 12 meses em formato Stories
                    </h3>
                  </div>
                  <StoryPlayer slides={monthStorySlides} accentColor={themeColor} />
                </div>
              )}
            </section>

            {/* ATO 9 · FOLDER GUIA DEFINITIVO + PONTO CEGO */}
            {definitiveGuide && (
              <section className="py-24 max-w-4xl mx-auto">
                <div className="text-center mb-10">
                  <span className="text-[11px] font-bold uppercase tracking-[0.24em] block mb-2" style={{ color: themeColor }}>
                    Acervo Colecionável · Casa {house.code}
                  </span>
                  <h2 className="font-ps-display text-5xl font-bold text-white tracking-tight mb-3">
                    Abra a Pasta do Guia Definitivo
                  </h2>
                  <p className="text-white/60 text-lg font-light max-w-xl mx-auto">
                    Em vez de um texto longo cansativo, escolha qualquer folha do dossiê abaixo para ler apenas o que você precisa agora.
                  </p>
                </div>

                <Folder
                  label={`Dossiê Casa ${house.code}`}
                  color={themeColor}
                  items={folderSheets}
                  activeId={activeFolderSheet}
                  onSelect={(item) => setActiveFolderSheet(item.id)}
                  defaultOpen
                />

                <AnimatePresence mode="wait">
                  <motion.article
                    key={activeFolderSheet}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="mt-8 rounded-[30px] bg-[#090E17] border border-white/12 p-11 shadow-2xl"
                  >
                    {activeFolderSheet === "origem" && (
                      <div className="space-y-5">
                        <div className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: themeColor }}>
                          {definitiveGuide.latinTitle} · {definitiveGuide.vedicTitle}
                        </div>
                        <h3 className="font-ps-display text-3xl font-bold text-white">
                          O Código Secreto da Casa {house.code}
                        </h3>
                        {definitiveGuide.codeSummary.map((p, i) => (
                          <p key={i} className="text-white/80 text-lg font-light leading-relaxed">{p}</p>
                        ))}
                      </div>
                    )}

                    {activeFolderSheet === "perfil" && (
                      <div className="space-y-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <h3 className="font-ps-display text-3xl font-bold text-white">Leitura para o Seu Perfil</h3>
                          <div className="flex flex-wrap gap-2">
                            {definitiveGuide.genderProfiles.map((g) => (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() => setGenderId(g.id)}
                                className="px-3.5 h-9 rounded-full text-xs font-bold border transition-colors cursor-pointer"
                                style={{
                                  backgroundColor: genderId === g.id ? themeColor : "rgba(255,255,255,0.06)",
                                  borderColor: genderId === g.id ? themeColor : "rgba(255,255,255,0.14)",
                                  color: genderId === g.id ? "#05070B" : "#FFFFFF"
                                }}
                              >
                                {g.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        {activeGenderObj && (
                          <div className="grid grid-cols-3 gap-6 pt-2">
                            <div className="rounded-2xl p-5 bg-white/[0.03] border border-white/10">
                              <div className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: themeColor }}>Amor</div>
                              <p className="text-white/80 text-base font-light leading-relaxed">{activeGenderObj.love}</p>
                            </div>
                            <div className="rounded-2xl p-5 bg-white/[0.03] border border-white/10">
                              <div className="text-[11px] font-bold uppercase tracking-[0.18em] mb-2" style={{ color: themeColor }}>Carreira & Rede</div>
                              <p className="text-white/80 text-base font-light leading-relaxed">{activeGenderObj.work}</p>
                            </div>
                            <div className="rounded-2xl p-5 bg-white/[0.03] border border-amber-400/25">
                              <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300 mb-2">Ponto de Cuidado</div>
                              <p className="text-white/80 text-base font-light leading-relaxed">{activeGenderObj.alert}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {activeFolderSheet === "arquetipos" && (
                      <div className="space-y-6">
                        <h3 className="font-ps-display text-3xl font-bold text-white">4 Arquétipos que Guiam Este Ciclo</h3>
                        <div className="grid grid-cols-2 gap-4">
                          {definitiveGuide.archetypes.map((a, i) => (
                            <div key={i} className="rounded-2xl p-5 bg-white/[0.03] border border-white/10">
                              <div className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1" style={{ color: themeColor }}>
                                Arquétipo 0{i + 1} · {a.subtitle}
                              </div>
                              <div className="font-ps-display text-xl font-bold text-white mb-2">{a.name}</div>
                              <p className="text-white/75 text-base font-light leading-relaxed">{a.description}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeFolderSheet === "mapa" && (
                      <div className="grid grid-cols-2 gap-8">
                        <div>
                          <h3 className="font-ps-display text-2xl font-bold text-white mb-4">Bússola dos 4 Elementos</h3>
                          <div className="flex flex-wrap gap-2 mb-5">
                            {definitiveGuide.elementsCompass.map((el) => (
                              <button
                                key={el.element}
                                type="button"
                                onClick={() => setActiveElement(el.element)}
                                className="px-3.5 h-9 rounded-full text-xs font-bold border cursor-pointer"
                                style={{
                                  backgroundColor: activeElement === el.element ? themeColor : "rgba(255,255,255,0.06)",
                                  borderColor: activeElement === el.element ? themeColor : "rgba(255,255,255,0.14)",
                                  color: activeElement === el.element ? "#05070B" : "#FFFFFF"
                                }}
                              >
                                {el.element}
                              </button>
                            ))}
                          </div>
                          {activeElementObj && (
                            <div className="rounded-2xl p-5 bg-white/[0.03] border border-white/10">
                              <div className="text-xs font-bold mb-1" style={{ color: themeColor }}>{activeElementObj.signs}</div>
                              <div className="text-white font-semibold mb-2">{activeElementObj.style}</div>
                              <p className="text-white/75 text-sm leading-relaxed">{activeElementObj.opportunity}</p>
                            </div>
                          )}
                        </div>

                        <div>
                          <h3 className="font-ps-display text-2xl font-bold text-white mb-4">Superposições no Mapa Natal</h3>
                          <div className="divide-y divide-white/10 border-t border-b border-white/10">
                            {definitiveGuide.superpositions.map((sp, i) => {
                              const open = openSupIdx === i;
                              return (
                                <div key={i}>
                                  <button
                                    type="button"
                                    onClick={() => setOpenSupIdx(open ? -1 : i)}
                                    className="w-full py-3 flex items-center justify-between text-left text-sm font-semibold text-white cursor-pointer"
                                  >
                                    <span>{sp.natalHouse}</span>
                                    <span style={{ color: themeColor }}>{open ? "−" : "+"}</span>
                                  </button>
                                  {open && <p className="pb-3 text-sm text-white/70 font-light leading-relaxed">{sp.effect}</p>}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {activeFolderSheet === "blindagem" && (
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h3 className="font-ps-display text-2xl font-bold text-red-400">4 Armadilhas para Evitar</h3>
                          {definitiveGuide.blindSpots.map((b, i) => (
                            <div key={i} className="pl-4 border-l-2 border-red-500/45">
                              <div className="text-white font-semibold text-sm mb-1">{b.title}</div>
                              <p className="text-white/70 text-sm font-light leading-relaxed">{b.text}</p>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-4">
                          <h3 className="font-ps-display text-2xl font-bold text-emerald-400">Protocolo de Blindagem</h3>
                          {definitiveGuide.shieldProtocol.map((s, i) => (
                            <div key={i} className="pl-4 border-l-2 border-emerald-400/60">
                              <div className="text-white font-semibold text-sm mb-1">{s.title}</div>
                              <p className="text-white/75 text-sm font-light leading-relaxed">{s.text}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.article>
                </AnimatePresence>
              </section>
            )}

            {/* O PONTO CEGO + PROTOCOLO DE DEFESA */}
            <section className="max-w-4xl mx-auto py-12">
              <div className="bg-[#040406] rounded-[32px] border border-red-900/35 p-1 relative overflow-hidden shadow-[0_0_60px_rgba(239,68,68,0.14)]">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[2px] blur-[6px] bg-red-500" />
                <div className="bg-[#07070A] rounded-[28px] p-14 text-center flex flex-col items-center">
                  <div className="flex items-center gap-2.5 mb-6 px-4 py-1.5 bg-red-500/10 rounded-full border border-red-500/25">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] tracking-[0.22em] uppercase text-red-400 font-bold">Risco de Autossabotagem</span>
                  </div>

                  <h3 className="font-ps-display text-5xl font-bold text-white mb-6 tracking-tight">O Ponto Cego.</h3>

                  <p className="text-red-50/75 text-xl font-light leading-relaxed max-w-2xl mb-10">{dynamicBlindSpot}</p>

                  <div className="w-full max-w-2xl text-left bg-black/50 p-8 rounded-2xl border border-red-900/25">
                    <div className="flex items-center gap-2.5 mb-4 pb-3 border-b border-red-900/30">
                      <ShieldAlert className="w-4 h-4 text-red-400" />
                      <span className="text-xs tracking-[0.2em] uppercase text-red-400 font-bold">Protocolo de Defesa</span>
                    </div>
                    <p className="text-white text-xl font-serif italic leading-relaxed">“{dynamicDefense}”</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ATO 10 · ROTAS ALTERNATIVAS + VISÃO 360° (12 CASAS) */}
            {isUnlocked && cityOptions.length > 1 && (
              <section className="py-16 max-w-5xl mx-auto">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-6 border-b border-white/10">
                  <div className="flex items-center gap-3.5">
                    <Compass className="w-7 h-7 text-white/60" />
                    <div>
                      <h2 className="font-ps-display text-4xl font-bold tracking-tight text-white">Rotas Alternativas</h2>
                      <p className="text-white/55 text-base font-light">
                        Se {activeCityObj.city} ficar longe este ano, toque em qualquer rota abaixo — todas ativam a mesma Casa {house.code}.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-6">
                  {cityOptions.map((opt, idx) => {
                    const isSelected = idx === selectedCityIdx;
                    const photo = opt.photoUrl || CITY_PHOTOS[opt.city] || houseResultRich.img;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSelectedCityIdx(idx);
                          setPlayingHouseFilm(false);
                          toast.success(`Destino atualizado para ${opt.city}!`);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        className="text-left bg-black rounded-[28px] overflow-hidden relative h-60 flex flex-col justify-end p-6 cursor-pointer group border transition-all duration-300"
                        style={{
                          borderColor: isSelected ? activeAreaColor : "rgba(255,255,255,0.1)",
                          boxShadow: isSelected ? `0 20px 50px -20px ${activeAreaColor}66` : "none"
                        }}
                      >
                        <img
                          src={photo}
                          alt={opt.city}
                          className="absolute inset-0 w-full h-full object-cover opacity-65 group-hover:scale-105 group-hover:opacity-85 transition-all duration-700"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
                        <div className="relative z-10">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: activeAreaColor }}>
                              {opt.tier}
                            </span>
                            <span
                              className="text-[10px] font-bold px-2.5 py-1 rounded-full border"
                              style={{
                                backgroundColor: isSelected ? activeAreaColor : "rgba(0,0,0,0.45)",
                                borderColor: `${activeAreaColor}55`,
                                color: isSelected ? "#05070B" : "#FFFFFF"
                              }}
                            >
                              {isSelected ? "Ativa no dossiê ✓" : `${opt.score}% MATCH`}
                            </span>
                          </div>
                          <h4 className="font-ps-display text-2xl font-bold text-white">{opt.city}</h4>
                          <p className="text-white/60 text-xs mt-1">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            <section className="py-16">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/5 rounded-full border border-white/10 mb-5">
                  <Sparkles className="w-3.5 h-3.5 text-white/60" />
                  <span className="text-[10px] tracking-[0.22em] uppercase text-white/75 font-bold">
                    Visão 360º · {unlockedHousesList.length} de 12 Casas liberadas
                  </span>
                </div>
                <h2 className="font-ps-display text-6xl font-bold tracking-tight text-white mb-4">Expanda o Seu Mapa.</h2>
                <p className="text-white/60 text-lg font-light">
                  Reabra suas Casas liberadas gratuitamente quando quiser ou desbloqueie novas dimensões do seu ano.
                </p>
                {unlockedHousesList.length < 12 && (
                  <button
                    type="button"
                    onClick={() =>
                      setUnlockModalTarget({
                        id: String(numericHouse),
                        label: "Mapa Completo · Todas as 12 Casas",
                        color: themeColor,
                        type: "full_map",
                        houseNum: numericHouse
                      })
                    }
                    className="mt-6 h-12 px-7 rounded-full font-bold text-xs uppercase tracking-[0.18em] cursor-pointer transition-transform active:scale-95"
                    style={{ backgroundColor: "#FFFFFF", color: "#070B12" }}
                  >
                    Completar as 12 Casas ({remainingFullMapCost} cr.) →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-5">
                {HOUSES_V2.map((h) => {
                  const isCurrent = h.id === numericHouse;
                  const tileUnlocked = activeRecord ? !isHouseLockedByConsultation(activeRecord, h.id) : isCurrent;
                  const hr = (HOUSE_RESULTS as Record<string, any>)[String(h.id)];
                  const hCity = houseCitiesMap[h.id]?.city || hr?.city;
                  const hPhoto = houseCitiesMap[h.id]?.photoUrl || hr?.img || heroPhotoUrl;
                  const hColor = houseThemes[h.id]?.themeColor || h.env;

                  return (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => handleHouseTileClick(h.id)}
                      className="text-left rounded-[26px] border overflow-hidden flex flex-col h-[230px] relative group cursor-pointer transition-all duration-300"
                      style={{
                        backgroundColor: "#06090F",
                        borderColor: isCurrent ? "#FFFFFF" : tileUnlocked ? `${hColor}55` : "rgba(255,255,255,0.08)"
                      }}
                    >
                      {tileUnlocked ? (
                        <>
                          <div className="relative h-[112px] w-full shrink-0 overflow-hidden">
                            <img src={hPhoto} alt={hCity || h.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#06090F] via-transparent to-transparent" />
                          </div>
                          <div className="flex flex-col flex-1 px-5 pb-5 pt-2 justify-end relative">
                            <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest mb-1">
                              <span style={{ color: hColor }}>Casa {h.code}</span>
                              <span className="text-white/75">{hCity || "Liberada"}</span>
                            </div>
                            <div className="font-ps-display text-lg font-bold text-white leading-tight">{h.title}</div>
                          </div>
                        </>
                      ) : (
                        <div className="p-5 flex flex-col justify-between h-full">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-1">Casa {h.code}</div>
                              <div className="font-ps-display text-lg font-bold text-white/65 group-hover:text-white leading-tight">{h.title}</div>
                            </div>
                            <span className="w-9 h-9 rounded-full border border-white/10 bg-black/50 flex items-center justify-center shrink-0">
                              <Lock className="w-4 h-4 text-white/40 group-hover:text-white/80" />
                            </span>
                          </div>
                          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] uppercase tracking-widest text-white/35">
                            <span>Destino Restrito</span>
                            <span className="font-bold">Bloqueado</span>
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          </main>
        </>
      )}

      {!showMobileExperience ? <V2Footer /> : <div className="hidden md:block"><V2Footer /></div>}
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
