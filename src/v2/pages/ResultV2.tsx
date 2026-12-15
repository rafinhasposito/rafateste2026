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
import { resolveRealCityPhoto } from "@/lib/storyCityPhoto";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePricing } from "@/hooks/usePricing";
import {
  ALL_TWELVE_HOUSES,
  FOCUS_AREA_METADATA,
  buildFullMapUnlockedFocuses,
  buildHouseAllFocuses,
  computeRemainingFullMapCost,
  getConsultationGoalHouse,
  getUnlockedHousesList,
  isHouseLockedByConsultation,
  type ConsultationUnlockRecord
} from "@/lib/consultationUnlocks";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import {
  translateSign,
  translateCountry,
  translateCity,
  translateContinent,
  translatePlaceDisplay,
  translateSolarDate
} from "@/lib/astroI18n";
import type { SupportedLocale } from "@/lib/i18n";
import { type DefinitiveGenderProfile } from "@/data/definitiveGuides";
import UnlockPremiumModal, { type UnlockTargetArea } from "@/components/UnlockPremiumModal";
import { AFFINITY_MATRIX_V2 } from "../data/housesV2";
import {
  getEnvelopeBackDataUrl,
  getEnvelopeDataUrl,
  getLanyardBackDataUrl,
  getLanyardFrontDataUrl
} from "../components/envelopeCanvas";
import { Lanyard3D } from "../components/Lanyard3D";
import { type PrismFocusItem } from "../components/SolarPrism3D";
import { SolarFocusShowcase } from "../components/SolarFocusShowcase";
import SolarDossierIos from "../components/SolarDossierIos";
import { SolarA4PreviewModal } from "../components/SolarA4Document";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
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

function normalizeCityPhotoKey(raw?: string): string {
  if (!raw) return "";
  return raw
    .split(",")[0]
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

const CITY_PHOTOS_NORMALIZED: Record<string, string> = {
  "nova york": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1400&q=80",
  "new york": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1400&q=80",
  "toquio": "https://images.unsplash.com/photo-1498036882173-b41c28a8ba34?auto=format&fit=crop&w=1400&q=80",
  "tokyo": "https://images.unsplash.com/photo-1498036882173-b41c28a8ba34?auto=format&fit=crop&w=1400&q=80",
  "dubai": "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80",
  "abu dhabi": "https://images.unsplash.com/photo-1512632578888-169bbbc64f33?auto=format&fit=crop&w=1400&q=80",
  "doha": "https://images.unsplash.com/photo-1559564484-e48b3e040ff4?auto=format&fit=crop&w=1400&q=80",
  "buenos aires": "https://images.unsplash.com/photo-1589909202802-8f4aadce1849?auto=format&fit=crop&w=1400&q=80",
  "santiago": "https://images.unsplash.com/photo-1554254648-2d58a1bc3fd5?auto=format&fit=crop&w=1400&q=80",
  "florianopolis": "https://images.unsplash.com/photo-1565574337618-b08146e94992?auto=format&fit=crop&w=1400&q=80",
  "sao paulo": "https://images.unsplash.com/photo-1543059080-f9b1272213d5?auto=format&fit=crop&w=1400&q=80",
  "rio de janeiro": "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1400&q=80",
  "salvador": "https://images.unsplash.com/photo-1564659907532-6b5f98c8e70f?auto=format&fit=crop&w=1400&q=80",
  "fernando de noronha": "https://images.unsplash.com/photo-1614723141070-2eec18977122?auto=format&fit=crop&w=1400&q=80",
  "curitiba": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80",
  "montevideu": "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1400&q=80",
  "montevideo": "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=1400&q=80",
  "los angeles": "https://images.unsplash.com/photo-1444723121867-7a241cacace9?auto=format&fit=crop&w=1400&q=80",
  "miami": "https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?auto=format&fit=crop&w=1400&q=80",
  "vancouver": "https://images.unsplash.com/photo-1559511260-66a654ae982a?auto=format&fit=crop&w=1400&q=80",
  "cancun": "https://images.unsplash.com/photo-1552074284-5e88ef1aef18?auto=format&fit=crop&w=1400&q=80",
  "cidade do mexico": "https://images.unsplash.com/photo-1518638150340-f706e86654de?auto=format&fit=crop&w=1400&q=80",
  "mexico city": "https://images.unsplash.com/photo-1518638150340-f706e86654de?auto=format&fit=crop&w=1400&q=80",
  "paris": "https://images.unsplash.com/photo-1431274172761-fca41d930114?auto=format&fit=crop&w=1400&q=80",
  "roma": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1400&q=80",
  "rome": "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=1400&q=80",
  "londres": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1400&q=80",
  "london": "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1400&q=80",
  "lisboa": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1400&q=80",
  "lisbon": "https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1400&q=80",
  "porto": "https://images.unsplash.com/photo-1555881400-69a2384edcd4?auto=format&fit=crop&w=1400&q=80",
  "madri": "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
  "madrid": "https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=1400&q=80",
  "barcelona": "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80",
  "amsterda": "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1400&q=80",
  "amsterdam": "https://images.unsplash.com/photo-1534351590666-13e3e96b5017?auto=format&fit=crop&w=1400&q=80",
  "zurique": "/images/abertura/zurich.jpg",
  "zurich": "/images/abertura/zurich.jpg",
  "genebra": "https://images.unsplash.com/photo-1573108037329-37aa135a142e?auto=format&fit=crop&w=1400&q=80",
  "geneva": "https://images.unsplash.com/photo-1573108037329-37aa135a142e?auto=format&fit=crop&w=1400&q=80",
  "dublin": "https://images.unsplash.com/photo-1549918864-48ac978761a4?auto=format&fit=crop&w=1400&q=80",
  "milao": "https://images.unsplash.com/photo-1520440229-6469a149ac59?auto=format&fit=crop&w=1400&q=80",
  "milan": "https://images.unsplash.com/photo-1520440229-6469a149ac59?auto=format&fit=crop&w=1400&q=80",
  "florenca": "https://images.unsplash.com/photo-1543429257-3eb0b65d9c58?auto=format&fit=crop&w=1400&q=80",
  "florence": "https://images.unsplash.com/photo-1543429257-3eb0b65d9c58?auto=format&fit=crop&w=1400&q=80",
  "veneza": "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=1400&q=80",
  "venice": "https://images.unsplash.com/photo-1514890547357-a9ee288728e0?auto=format&fit=crop&w=1400&q=80",
  "berlim": "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=1400&q=80",
  "berlin": "https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&w=1400&q=80",
  "atenas": "https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=1400&q=80",
  "athens": "https://images.unsplash.com/photo-1555993539-1732b0258235?auto=format&fit=crop&w=1400&q=80",
  "santorini": "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1400&q=80",
  "reiquiavique": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1400&q=80",
  "reykjavik": "https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1400&q=80",
  "bali": "https://images.unsplash.com/photo-1501179691627-eeaa65ea017c?auto=format&fit=crop&w=1400&q=80",
  "quioto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80",
  "kyoto": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80",
  "singapura": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1400&q=80",
  "cingapura": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1400&q=80",
  "singapore": "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1400&q=80",
  "seul": "https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1400&q=80",
  "seoul": "https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1400&q=80",
  "bangkok": "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1400&q=80",
  "sydney": "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1400&q=80",
  "melbourne": "https://images.unsplash.com/photo-1514395462725-fb4566210144?auto=format&fit=crop&w=1400&q=80",
  "cairo": "https://images.unsplash.com/photo-1572252009286-268acec5ca0a?auto=format&fit=crop&w=1400&q=80",
  "cidade do cabo": "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1400&q=80",
  "cape town": "https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1400&q=80",
  "marraquexe": "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  "marrakech": "https://images.unsplash.com/photo-1597212618440-806262de4f6b?auto=format&fit=crop&w=1400&q=80",
  "honolulu": "https://images.unsplash.com/photo-1507876466758-bc54f384809c?auto=format&fit=crop&w=1400&q=80"
};

function lookupCuratedCityPhoto(cityName?: string): string | undefined {
  const key = normalizeCityPhotoKey(cityName);
  if (key && CITY_PHOTOS_NORMALIZED[key]) return CITY_PHOTOS_NORMALIZED[key];
  const enKey = normalizeCityPhotoKey(translateCity(cityName, "en"));
  return enKey ? CITY_PHOTOS_NORMALIZED[enKey] : undefined;
}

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
  const toSlug = (raw: string) =>
    raw
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "_");
  const candidates = [cityName, translateCity(cityName, "en")];
  for (const cand of candidates) {
    if (!cand) continue;
    const slug = toSlug(cand);
    if (CITY_VIDEO_ALIASES[slug]) return CITY_VIDEO_ALIASES[slug];
    if (CITY_VIDEO_SLUGS.has(slug)) return `/assets/cities/${slug}.mp4`;
  }
  return null;
}

const RESULT_EXTRA: Record<
  SupportedLocale,
  {
    birthOriginFallback: string;
    computedDestTier: string;
    computedDestSub: string;
    chosenDestTier: string;
    destLinePrefix: string;
    alertTag: string;
    alertTitlePrefix: string;
    alertTitleFallback: string;
    reopeningConsult: string;
    pillarLabel: string;
    phaseWord: string;
    chapOriginTitle: string;
    chapOriginSub: string;
    chapShieldTitle: string;
    chapShieldSub: string;
  }
> = {
  pt: {
    birthOriginFallback: "Sua origem natal",
    computedDestTier: "Destino Calculado",
    computedDestSub: "Rota principal da sua consulta",
    chosenDestTier: "Destino Escolhido",
    destLinePrefix: "O destino exato para",
    alertTag: "O Alerta",
    alertTitlePrefix: "Cuidado:",
    alertTitleFallback: "O Ponto Cego",
    reopeningConsult: "Reabrindo sua consulta salva...",
    pillarLabel: "Pilar",
    phaseWord: "Fase",
    chapOriginTitle: "A Origem",
    chapOriginSub: "Bonus Daemon & Labha Bhava",
    chapShieldTitle: "Blindagem",
    chapShieldSub: "4 armadilhas e defesa"
  },
  es: {
    birthOriginFallback: "Tu origen natal",
    computedDestTier: "Destino Calculado",
    computedDestSub: "Ruta principal de tu consulta",
    chosenDestTier: "Destino Elegido",
    destLinePrefix: "El destino exacto para",
    alertTag: "La Alerta",
    alertTitlePrefix: "Atención:",
    alertTitleFallback: "El Punto Ciego",
    reopeningConsult: "Reabriendo tu consulta guardada...",
    pillarLabel: "Pilar",
    phaseWord: "Fase",
    chapOriginTitle: "El Origen",
    chapOriginSub: "Bonus Daemon & Labha Bhava",
    chapShieldTitle: "Blindaje",
    chapShieldSub: "4 trampas y defensa"
  },
  en: {
    birthOriginFallback: "Your birth origin",
    computedDestTier: "Calculated Destination",
    computedDestSub: "Main route of your reading",
    chosenDestTier: "Chosen Destination",
    destLinePrefix: "The exact destination to",
    alertTag: "The Alert",
    alertTitlePrefix: "Watch out:",
    alertTitleFallback: "The Blind Spot",
    reopeningConsult: "Reopening your saved reading...",
    pillarLabel: "Pillar",
    phaseWord: "Phase",
    chapOriginTitle: "The Origin",
    chapOriginSub: "Bonus Daemon & Labha Bhava",
    chapShieldTitle: "Shield",
    chapShieldSub: "4 traps and defense"
  },
  fr: {
    birthOriginFallback: "Votre origine natale",
    computedDestTier: "Destination Calculée",
    computedDestSub: "Route principale de votre lecture",
    chosenDestTier: "Destination Choisie",
    destLinePrefix: "La destination exacte pour",
    alertTag: "L'Alerte",
    alertTitlePrefix: "Attention :",
    alertTitleFallback: "L'Angle Mort",
    reopeningConsult: "Réouverture de votre lecture enregistrée...",
    pillarLabel: "Pilier",
    phaseWord: "Phase",
    chapOriginTitle: "L'Origine",
    chapOriginSub: "Bonus Daemon & Labha Bhava",
    chapShieldTitle: "Bouclier",
    chapShieldSub: "4 pièges et défense"
  },
  it: {
    birthOriginFallback: "La tua origine natale",
    computedDestTier: "Destinazione Calcolata",
    computedDestSub: "Rotta principale della tua lettura",
    chosenDestTier: "Destinazione Scelta",
    destLinePrefix: "La destinazione esatta per",
    alertTag: "L'Avviso",
    alertTitlePrefix: "Attenzione:",
    alertTitleFallback: "Il Punto Cieco",
    reopeningConsult: "Riapertura della tua lettura salvata...",
    pillarLabel: "Pilastro",
    phaseWord: "Fase",
    chapOriginTitle: "L'Origine",
    chapOriginSub: "Bonus Daemon & Labha Bhava",
    chapShieldTitle: "Scudo",
    chapShieldSub: "4 trappole e difesa"
  }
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
  const {
    locale,
    ui,
    housesV2,
    realHousesData,
    cityDatabase: localizedCityDb,
    focusMatrix,
    dnaMatrix,
    houseThemes: localizedHouseThemes,
    houseResults,
    getHouseV2,
    getDefinitiveGuide
  } = useLocalizedData();
  const ru = ui.result;
  const cm = ui.common;
  const rx = RESULT_EXTRA[locale];
  const ft = formatUiTemplate;

  const routeState = (location.state || {}) as {
    consultationId?: string;
    userName?: string;
    birthDate?: string;
    birthTime?: string;
    birthPlace?: string;
    usedApproximateTime?: boolean;
    targetYear?: string;
    chosenCity?: string;
    unlocked?: boolean;
    payload?: any;
  };

  const consultationId = searchParams.get("consultationId") || searchParams.get("id") || routeState.consultationId || "";
  const [dbRow, setDbRow] = useState<any>(null);
  const [loadingDb, setLoadingDb] = useState(false);

  const resolvedFromData =
    Number(routeState.payload?.house) ||
    (dbRow ? getConsultationGoalHouse(dbRow) : null) ||
    2;
  const numericHouse = Math.min(12, Math.max(1, Number(houseId) || resolvedFromData));
  const house = getHouseV2(numericHouse);
  const envUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);
  const envBackUrl = useMemo(() => getEnvelopeBackDataUrl(house, locale), [house, locale]);
  const houseResultRich = (houseResults as Record<string, any>)[String(numericHouse)] || (houseResults as Record<string, any>)["1"];
  const cityDbRich = localizedCityDb[numericHouse] || localizedCityDb[1];
  const realHouseContent = realHousesData.find((r) => r.num === numericHouse) || realHousesData[0];
  const dnaByHouse = dnaMatrix[numericHouse] || dnaMatrix[1];
  const focusByHouse = focusMatrix[numericHouse] || focusMatrix[1];
  const definitiveGuide = getDefinitiveGuide(numericHouse);
  const themeColor = localizedHouseThemes[numericHouse]?.themeColor || houseResultRich.themeColor || house.env;
  const cinematicText =
    ru.cinematicTexts[String(numericHouse) as keyof typeof ru.cinematicTexts] ||
    ru.cinematicTexts["1"];

  const [previewBalance] = useState(2);
  const [previewUnlocked, setPreviewUnlocked] = useState<number[]>([2, 10, 11]);

  // Estados da narrativa cinematográfica (Opção A aprovada + Carta 3D Viva!)
  const [cardFlipped, setCardFlipped] = useState(false);
  const [selectedCityIdx, setSelectedCityIdx] = useState<number>(0); // Índice 0 = destino principal / escolhido!
  const [resolvedCityPhotos, setResolvedCityPhotos] = useState<Record<string, string>>({});
  const attemptedCityPhotosRef = useRef<Set<string>>(new Set());
  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);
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
  const [checkedSignals, setCheckedSignals] = useState<boolean[]>([true, false, false]);
  const [a4PreviewOpen, setA4PreviewOpen] = useState<boolean>(() => searchParams.get("a4") === "1");
  const savedDossierPrefs = useMemo(() => {
    try {
      const raw = JSON.parse(localStorage.getItem("ps_dossier_personal_prefs") || "{}");
      return {
        gender: (raw.gender || "neutro") as DefinitiveGenderProfile["id"],
        moment: (raw.moment || "carreira") as "livre" | "casal" | "carreira" | "virada"
      };
    } catch {
      return { gender: "neutro" as DefinitiveGenderProfile["id"], moment: "carreira" as const };
    }
  }, []);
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
    const onResize = () => setIsMob(window.innerWidth < 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const map = AFFINITY_MATRIX_V2[numericHouse] || AFFINITY_MATRIX_V2[1];
    const best = Object.entries(map).sort((a, b) => b[1] - a[1])[0]?.[0];
    if (best) setSelectedAreaId(best);
    setSelectedCityIdx(0);
    setPlayingHouseFilm(false);
    setOpenTimelinePhase(0);
    setRitualSealed(false);
    setCheckedRituals([]);
    setCheckedSignals([true, false, false]);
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

  const cachedNatal = (() => {
    try {
      return {
        name: sessionStorage.getItem("ps_natal_name") || "",
        date: sessionStorage.getItem("ps_natal_date") || "",
        time: sessionStorage.getItem("ps_natal_time") || "",
        place: sessionStorage.getItem("ps_natal_place") || "",
        unknownTime: sessionStorage.getItem("ps_natal_unknown_time") === "1"
      };
    } catch {
      return { name: "", date: "", time: "", place: "", unknownTime: false };
    }
  })();
  const userName =
    asText(routeState.userName) ||
    asText(dbRow?.name) ||
    asText(payload?.name) ||
    (isUsingPreviewFixture
      ? PREVIEW_CONSULTATION_FIXTURE.name
      : asText(profile?.full_name) || asText(profile?.display_name) || cachedNatal.name || ui.envelope.travelerTitle);
  const firstName = userName.split(" ")[0] || ui.envelope.travelerTitle;
  const birthDate =
    asText(dbRow?.birthdate) ||
    asText(routeState.birthDate) ||
    asText(payload?.birthdate || payload?.birth_date || payload?.dob) ||
    (isUsingPreviewFixture
      ? PREVIEW_CONSULTATION_FIXTURE.birthdate
      : asText(profile?.birth_date) || cachedNatal.date || undefined);
  const birthTime =
    asText(dbRow?.birthtime) ||
    asText(routeState.birthTime) ||
    asText(payload?.birthtime || payload?.birth_time) ||
    (isUsingPreviewFixture
      ? PREVIEW_CONSULTATION_FIXTURE.birthtime
      : asText(profile?.birth_time) || cachedNatal.time || undefined);
  const usedApproximateTime = Boolean(routeState.usedApproximateTime ?? (!dbRow?.birthtime && !profile?.birth_time && cachedNatal.unknownTime));
  const rawBirthPlace =
    asText(dbRow?.birth_place) ||
    asText(routeState.birthPlace) ||
    asText(payload?.birth_place || payload?.place_of_birth) ||
    (isUsingPreviewFixture
      ? PREVIEW_CONSULTATION_FIXTURE.birth_place
      : asText(profile?.birth_city) || cachedNatal.place);
  const birthPlace = rawBirthPlace ? translatePlaceDisplay(rawBirthPlace, locale) : rx.birthOriginFallback;
  const targetYear =
    asText(routeState.targetYear) ||
    asText(dbRow?.year) ||
    (isUsingPreviewFixture ? PREVIEW_CONSULTATION_FIXTURE.year : String(new Date().getFullYear() + 1));
  const rawSunSign = asText(payload?.sun_sign) || (isUsingPreviewFixture ? "Leão" : "");
  const sunSign = rawSunSign ? translateSign(rawSunSign, locale) : cm.solarWord;
  const rawAscendant = asText(payload?.ascendant) || (isUsingPreviewFixture ? "Virgem" : "");
  const ascendant = rawAscendant ? translateSign(rawAscendant, locale) : cm.individualMap;
  const rawReturnDate = asText(payload?.return_date);
  const returnDate = isUsingPreviewFixture
    ? ru.previewBirthdayReturnDate
    : (rawReturnDate ? translateSolarDate(rawReturnDate, locale) : "") || ft(ru.returnBirthdayYear, { year: targetYear });
  const returnTimeUtc = asText(payload?.return_time_utc) || (isUsingPreviewFixture ? "05:30 UTC" : "Swiss Ephemeris");
  const solarHash = `#SOLAR-${targetYear}-C${house.code}`;

  // Opções reais de cidades calculadas (suporta API por continente {"Ásia": [...], "Europa": [...]} e formato legado {nacional, acessivel, highticket})
  const houseEntry = payload?.results?.[String(numericHouse)] || null;
  const cityOptions = useMemo(() => {
    const opts: Array<{
      tier: string;
      desc: string;
      city: string;
      country: string;
      rawCity: string;
      rawCountry: string;
      coords?: string;
      score: number;
      photoUrl?: string;
    }> = [];
    const seenCities = new Set<string>();
    const pushOpt = (tier: string, desc: string, raw: CityLike | CityLike[] | string | null | undefined, defaultScore: number) => {
      if (!raw) return;
      const list = Array.isArray(raw) ? raw : [raw];
      for (const item of list) {
        if (!item) continue;
        const rawCityStr =
          typeof item === "string"
            ? item
            : asText(item?.city || item?.display_name || (item as any)?.name);
        const parts = rawCityStr
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean);
        const rawCityName = parts[0] || "";
        if (!rawCityName) continue;
        const canonicalEnCity = translateCity(rawCityName, "en") || rawCityName;
        const photoKey = normalizeCityPhotoKey(canonicalEnCity);
        if (seenCities.has(photoKey)) continue;
        seenCities.add(photoKey);
        const rawCountry =
          typeof item === "string"
            ? parts.length >= 2
              ? parts[parts.length - 1]
              : ""
            : asText(item?.country || item?.continent);
        const displayCity = translateCity(rawCityName, locale);
        const displayCountry = rawCountry ? translateCountry(rawCountry, locale) : "";
        const coords =
          typeof item !== "string" && item?.lat != null && item?.lon != null && Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lon))
            ? `${Number(item.lat).toFixed(2)}°, ${Number(item.lon).toFixed(2)}°`
            : undefined;
        const itemScore = typeof item !== "string" && typeof (item as any)?.score === "number" ? (item as any).score : defaultScore;
        const refCityKey = normalizeCityPhotoKey(translateCity(houseResultRich?.city || "", "en") || houseResultRich?.city || "");
        const isRefCity = Boolean(refCityKey) && photoKey === refCityKey;
        opts.push({
          tier,
          desc,
          city: displayCity,
          country: displayCountry,
          rawCity: rawCityName,
          rawCountry,
          coords,
          score: itemScore,
          photoUrl:
            lookupCuratedCityPhoto(rawCityName) ||
            lookupCuratedCityPhoto(displayCity) ||
            resolvedCityPhotos[photoKey] ||
            (isRefCity ? houseResultRich.img : house.poster)
        });
      }
    };

    const chosenCityRaw = payload?.chosen_city || routeState.chosenCity || dbRow?.origin;
    if (chosenCityRaw) {
      pushOpt(rx.chosenDestTier, rx.computedDestSub, chosenCityRaw, 98);
    }

    if (houseEntry?.city) {
      pushOpt(rx.computedDestTier, rx.computedDestSub, houseEntry.city, 98);
    }

    if (houseEntry?.options && typeof houseEntry.options === "object") {
      const o = houseEntry.options as Record<string, any>;
      if (o.nacional || o.acessivel || o.highticket) {
        pushOpt(ru.tierHighTicketTitle, ru.tierHighTicketSub, o.highticket, 98);
        pushOpt(ru.tierAccessibleTitle, ru.tierAccessibleSub, o.acessivel, 96);
        pushOpt(ru.tierNationalTitle, ru.tierNationalSub, o.nacional, 95);
      } else {
        // Formato real da API /find_all_cities: { "Américas": [...], "Europa": [...], "Ásia": [...], ... }
        const allItems: Array<{ label: string; item: any }> = [];
        for (const [continentKey, rawList] of Object.entries(o)) {
          const arr = Array.isArray(rawList) ? rawList : [rawList];
          for (const item of arr) {
            if (!item) continue;
            allItems.push({ label: continentKey, item });
          }
        }
        allItems.sort((a, b) => Number(b.item?.score || 0) - Number(a.item?.score || 0));
        const hasStrong = allItems.some((x) => Number(x.item?.score || 0) >= 86);
        for (const { label, item } of allItems) {
          const sc = Number(item?.score || 0);
          if (hasStrong && sc > 0 && sc <= 85) continue;
          const isNational =
            String(item?.country || "").toLowerCase().includes("brasil") ||
            String(item?.country || "").toLowerCase().includes("brazil");
          const tierLabel = isNational
            ? ru.tierNationalTitle
            : translateContinent(label, locale) || translateCountry(label, locale) || ru.tierAccessibleTitle;
          const itemCountryLabel = asText(item?.country) ? translateCountry(asText(item?.country), locale) : ru.tierFallbackSub;
          pushOpt(tierLabel, itemCountryLabel, item, sc || 95);
          if (opts.length >= 6) break;
        }
      }
    }

    if (opts.length === 0) {
      const refCountry = houseResultRich.country ? translateCountry(houseResultRich.country, locale) : "";
      pushOpt(
        ru.tierFallbackTitle,
        refCountry || ru.tierFallbackSub,
        { city: houseResultRich.city || ru.previewCityPlaceholder, country: houseResultRich.country },
        Math.max(96, Number(houseResultRich.score || 0))
      );
    }

    // Se só houver 1 cidade (ex.: visualização direta de demonstração sem API ou resposta mínima), completa com alternativas reais da Casa
    if (opts.length === 1 && !chosenCityRaw) {
      const demoPool = [
        { tier: ru.tierNationalTitle, desc: ru.tierNationalSub, city: "Florianópolis", country: "Brasil", score: 94 },
        { tier: ru.tierAccessibleTitle, desc: ru.tierAccessibleSub, city: "Santiago", country: "Chile", score: 95 },
        { tier: ru.tierAccessibleTitle, desc: ru.tierAccessibleSub, city: "Buenos Aires", country: "Argentina", score: 95 },
        { tier: ru.tierHighTicketTitle, desc: ru.tierHighTicketSub, city: "Lisboa", country: "Portugal", score: 96 },
        { tier: ru.tierHighTicketTitle, desc: ru.tierHighTicketSub, city: "Roma", country: "Itália", score: 97 }
      ];
      for (const alt of demoPool) {
        if (opts.length >= 3) break;
        pushOpt(alt.tier, alt.desc, { city: alt.city, country: alt.country }, alt.score);
      }
    }

    return opts.slice(0, 6);
  }, [houseEntry, houseResultRich, payload?.chosen_city, routeState.chosenCity, dbRow?.origin, locale, ru, rx, resolvedCityPhotos]);

  // Lista crua das cidades das 12 Casas (usada para pré-carregar fotos reais de TODAS as 12 miniaturas em "Expanda seu Mapa")
  const all12RawCities = useMemo(() => {
    const list: Array<{
      houseId: number;
      city: string;
      rawCity: string;
      country: string;
      rawCountry: string;
      photoKey: string;
      isRef: boolean;
      fallbackImg?: string;
    }> = [];
    for (let hId = 1; hId <= 12; hId++) {
      const entry = payload?.results?.[String(hId)];
      let bestContinentCity: any = undefined;
      if (entry?.options && typeof entry.options === "object" && !entry.options.highticket && !entry.options.acessivel && !entry.options.nacional) {
        const flat: any[] = [];
        for (const rawList of Object.values(entry.options)) {
          const arr = Array.isArray(rawList) ? rawList : [rawList];
          for (const item of arr) {
            if (item && (item.city || item.display_name || item.name)) flat.push(item);
          }
        }
        flat.sort((a, b) => Number(b?.score || 0) - Number(a?.score || 0));
        bestContinentCity = flat[0];
      }
      const rawCity = entry?.city || entry?.options?.highticket || entry?.options?.acessivel || entry?.options?.nacional || bestContinentCity;
      const picked = Array.isArray(rawCity) ? rawCity[0] : rawCity;
      const fallbackRich = (houseResults as Record<string, any>)[String(hId)];
      const realCityName = (picked?.city || picked?.display_name || "").split(",")[0].trim();
      const rawCityName = realCityName || fallbackRich?.city || "";
      const displayCityName = rawCityName ? translateCity(rawCityName, locale) : "";
      const rawCountryName = picked?.country || picked?.continent || fallbackRich?.country || "";
      const countryName = rawCountryName ? translateCountry(rawCountryName, locale) : "";
      const canonicalEnCity = translateCity(rawCityName, "en") || rawCityName;
      const photoKey = normalizeCityPhotoKey(canonicalEnCity);
      const refKey = normalizeCityPhotoKey(translateCity(fallbackRich?.city || "", "en") || fallbackRich?.city || "");
      const isRef = !realCityName || (Boolean(refKey) && photoKey === refKey);
      if (displayCityName) {
        list.push({
          houseId: hId,
          city: displayCityName,
          rawCity: rawCityName,
          country: countryName,
          rawCountry: rawCountryName,
          photoKey,
          isRef,
          fallbackImg: fallbackRich?.img,
        });
      }
    }
    return list;
  }, [payload, houseResults, locale]);

  // Resolve automaticamente fotos reais verificadas (Wikimedia/Wikipedia) para TODAS as cidades (Casa ativa + todas as 12 Casas de "Expanda seu Mapa")
  // Usa sempre nome canônico em inglês na consulta Wikimedia para evitar 404 com exônimos traduzidos (ex.: "Parigi, Francia").
  useEffect(() => {
    const pool: Array<{ rawCity: string; rawCountry?: string; photoKey: string }> = [
      ...cityOptions.map((opt) => ({
        rawCity: opt.rawCity || opt.city,
        rawCountry: opt.rawCountry || opt.country,
        photoKey: normalizeCityPhotoKey(translateCity(opt.rawCity || opt.city, "en") || opt.rawCity || opt.city),
      })),
      ...all12RawCities.map((c) => ({
        rawCity: c.rawCity,
        rawCountry: c.rawCountry,
        photoKey: c.photoKey,
      })),
    ];
    const seenBatch = new Set<string>();
    const missing = pool.filter((item) => {
      const k = item.photoKey;
      if (!k || seenBatch.has(k)) return false;
      seenBatch.add(k);
      return !lookupCuratedCityPhoto(item.rawCity) && !attemptedCityPhotosRef.current.has(k);
    });
    if (missing.length === 0) return;
    missing.forEach((item) => attemptedCityPhotosRef.current.add(item.photoKey));
    void Promise.all(
      missing.map(async (item) => {
        const enCity = translateCity(item.rawCity, "en") || item.rawCity;
        const enCountry = item.rawCountry ? translateCountry(item.rawCountry, "en") || item.rawCountry : "";
        const full = enCountry ? `${enCity}, ${enCountry}` : enCity;
        const url = await resolveRealCityPhoto(full);
        return { key: item.photoKey, url };
      })
    ).then((results) => {
      if (!isMountedRef.current) return;
      const updates: Record<string, string> = {};
      for (const r of results) {
        if (r.key && r.url) updates[r.key] = r.url;
      }
      if (Object.keys(updates).length > 0) {
        setResolvedCityPhotos((prev) => ({ ...prev, ...updates }));
      }
    });
  }, [cityOptions, all12RawCities]);

  const activeCityObj = cityOptions[Math.min(selectedCityIdx, Math.max(0, cityOptions.length - 1))] || cityOptions[0];
  const activePhotoKey = normalizeCityPhotoKey(translateCity(activeCityObj.rawCity || activeCityObj.city, "en") || activeCityObj.rawCity || activeCityObj.city);
  const activeIsRefCity =
    Boolean(houseResultRich?.city) &&
    activePhotoKey === normalizeCityPhotoKey(translateCity(houseResultRich.city, "en") || houseResultRich.city);
  const heroPhotoUrl =
    lookupCuratedCityPhoto(activeCityObj.rawCity || activeCityObj.city) ||
    lookupCuratedCityPhoto(activeCityObj.city) ||
    resolvedCityPhotos[activePhotoKey] ||
    (activeIsRefCity ? houseResultRich.img : house.poster);
  const heroCityVideoUrl = getCityVideoUrl(activeCityObj.rawCity || activeCityObj.city);

  useEffect(() => {
    document.title = ft(ru.pageTitle, { city: activeCityObj.city || house.title, code: house.code });
  }, [activeCityObj.city, house.title, house.code, ru.pageTitle, ft]);

  // Cidade + foto REAL de cada uma das 12 Casas (nunca cai na foto de outra cidade como Paris em Nadi!)
  const houseCitiesMap = useMemo(() => {
    const map: Record<number, { city: string; country?: string; photoUrl?: string }> = {};
    for (const item of all12RawCities) {
      if (item.houseId === numericHouse) {
        map[item.houseId] = {
          city: activeCityObj.city,
          country: activeCityObj.country,
          photoUrl: heroPhotoUrl
        };
        continue;
      }
      const photo =
        lookupCuratedCityPhoto(item.rawCity) ||
        lookupCuratedCityPhoto(item.city) ||
        resolvedCityPhotos[item.photoKey] ||
        (item.isRef ? item.fallbackImg : undefined);
      map[item.houseId] = { city: item.city, country: item.country, photoUrl: photo };
    }
    return map;
  }, [numericHouse, activeCityObj.city, activeCityObj.country, heroPhotoUrl, all12RawCities, resolvedCityPhotos]);

  // Banco completo FOCUS_MATRIX[house][area] + DNA_MATRIX[house][area] com interpolação real {em_cidade} / {cidade}!
  const scoreMap = AFFINITY_MATRIX_V2[numericHouse] || AFFINITY_MATRIX_V2[1];
  const selectedAreaMeta = FOCUS_AREA_METADATA.find((a) => a.id === selectedAreaId) || FOCUS_AREA_METADATA[0];
  const selectedAreaLabel =
    cm.areaLabels[selectedAreaMeta.id as keyof typeof cm.areaLabels] || selectedAreaMeta.label;
  const activeFocusEntry = focusByHouse?.[selectedAreaMeta.id] || Object.values(focusByHouse)[0] || null;
  const selectedScore = activeFocusEntry?.match ?? scoreMap[selectedAreaMeta.id] ?? 90;
  const activeAreaColor = AREA_COLORS[selectedAreaMeta.id] || themeColor;
  const ActiveAreaIcon = AREA_ICONS[selectedAreaMeta.id] || Sparkles;

  const rankedFocusAreas = useMemo(() => {
    return FOCUS_AREA_METADATA.map((meta) => {
      const entry = focusByHouse?.[meta.id];
      const score = entry?.match ?? scoreMap[meta.id] ?? 76;
      const localizedLabel = cm.areaLabels[meta.id as keyof typeof cm.areaLabels] || meta.label;
      const short =
        ru.shortAreaLabels[meta.id as keyof typeof ru.shortAreaLabels] || localizedLabel.split(" ")[0];
      return {
        ...meta,
        label: localizedLabel,
        score,
        Icon: AREA_ICONS[meta.id] || Sparkles,
        shortLabel: short
      };
    }).sort((a, b) => b.score - a.score);
  }, [focusByHouse, scoreMap, cm.areaLabels, ru.shortAreaLabels]);

  const topFocusArea = rankedFocusAreas[0];
  const otherFocusAreas = rankedFocusAreas.slice(1);

  const prismItems: PrismFocusItem[] = useMemo(() => {
    return rankedFocusAreas.map((area, idx) => ({
      id: area.id,
      label: area.label,
      short: area.shortLabel,
      score: area.score,
      isTop: idx === 0
    }));
  }, [rankedFocusAreas]);

  const selectedDna = dnaByHouse?.[selectedAreaMeta.id] || {
    essencia: cityDbRich.realLife,
    metodo: cityDbRich.comoAproveitar || cityDbRich.translation,
    fase: cityDbRich.oSegredo || houseResultRich.segredo
  };

  const cityInterp = (txt?: string) => interpolateCityCopy(txt || "", activeCityObj.city, locale);

  const dynamicHeadline = cityInterp(activeFocusEntry?.headline) || cinematicText;
  const dynamicTheme = activeFocusEntry?.theme
    ? `${activeFocusEntry.theme} — ${cityInterp(activeFocusEntry?.pillars?.[0]?.description) || houseResultRich.tema}`
    : houseResultRich.tema || realHouseContent.tema;
  const dynamicSecret = cityInterp(activeFocusEntry?.secret) || houseResultRich.segredo;
  const dynamicMantra = houseResultRich.mantra || realHouseContent.mantra || definitiveGuide?.mantra || activeFocusEntry?.mantra;
  const dynamicBlindSpot = cityInterp(activeFocusEntry?.blindSpot) || definitiveGuide?.blindSpots?.[0]?.text || cityDbRich.cuidadoCom;
  const dynamicDefense = cityInterp(activeFocusEntry?.defenseProtocol) || definitiveGuide?.shieldProtocol?.[0]?.text || cityDbRich.comoAproveitar;

  const dynamicPillars: Array<{ title: string; description: string }> =
    Array.isArray(activeFocusEntry?.pillars) && activeFocusEntry.pillars.length > 0
      ? activeFocusEntry.pillars.map((p: any) => ({ title: p.title, description: cityInterp(p.description) }))
      : [
          { title: ru.pillar1Title, description: cityDbRich.oTema || houseResultRich.tema },
          { title: ru.pillar2Title, description: cityDbRich.oSegredo || houseResultRich.segredo },
          { title: ru.pillar3Title, description: cityDbRich.cuidadoCom || cityDbRich.comoAproveitar }
        ];

  const dynamicPhases: Array<{ title: string; period: string; description: string }> =
    Array.isArray(activeFocusEntry?.phases) && activeFocusEntry.phases.length > 0
      ? activeFocusEntry.phases.map((ph: any, i: number) => ({
          title: ph.title,
          period: i === 0 ? ru.phaseMonths1 : i === 1 ? ru.phaseMonths2 : ru.phaseMonths3,
          description: cityInterp(ph.description)
        }))
      : [
          { title: ru.phase1Title, period: ru.phaseMonths1, description: realHouseContent.fase1 || cityDbRich.fase1 || "" },
          { title: ru.phase2Title, period: ru.phaseMonths2, description: realHouseContent.fase2 || cityDbRich.fase2 || "" },
          { title: ru.phase3Title, period: ru.phaseMonths3, description: realHouseContent.fase3 || cityDbRich.fase3 || "" }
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
      eyebrow: definitiveGuide.phasesMeta[m.phase - 1]?.title || `${rx.phaseWord} ${m.phase}`,
      title: m.title,
      body: m.action,
      secondaryLabel: ru.monthAttentionLabel,
      secondaryText: m.attention,
      badge: `${rx.phaseWord} ${m.phase}`
    }));
  }, [definitiveGuide, ru.monthAttentionLabel, rx.phaseWord]);

  // Folder sheets para os capítulos profundos do Guia Definitivo (ZERO cara de PDF!)
  const folderSheets: FolderSheetItem[] = useMemo(
    () => [
      { id: "origem", tag: "Cap. 01", title: rx.chapOriginTitle, subtitle: rx.chapOriginSub },
      ...ru.chapterTabs.map((t) => ({ id: t.id, tag: t.tag, title: t.title, subtitle: t.subtitle })),
      { id: "blindagem", tag: "Cap. 05", title: rx.chapShieldTitle, subtitle: rx.chapShieldSub }
    ],
    [ru.chapterTabs, rx]
  );

  // MagicBento items para os 3 Pilares da Ativação (Ato 4)
  const pillarBentoItems: MagicBentoItem[] = useMemo(
    () =>
      dynamicPillars.map((p, idx) => ({
        id: `pillar-${idx}`,
        label: `${rx.pillarLabel} 0${idx + 1} · ${selectedAreaLabel}`,
        title: p.title,
        description: p.description,
        icon: idx === 0 ? <Sparkles className="w-4 h-4" /> : idx === 1 ? <Crown className="w-4 h-4" /> : <Target className="w-4 h-4" />
      })),
    [dynamicPillars, selectedAreaLabel, rx.pillarLabel]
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
        tag: ru.essenceTag,
        title: p0?.title || ru.essenceTitleFallback,
        body: p0?.description || cityDbRich.oTema || houseResultRich.tema,
        tone: "gold" as const
      },
      {
        id: "metodo" as const,
        num: "02",
        tag: ru.methodTag,
        title: p1?.title || ru.methodTitleFallback,
        body: p1?.description || cityDbRich.comoAproveitar || dynamicSecret,
        tone: "house" as const
      },
      {
        id: "alerta" as const,
        num: "03",
        tag: rx.alertTag,
        title: p2?.title ? `${rx.alertTitlePrefix} ${p2.title}` : rx.alertTitleFallback,
        body: dynamicBlindSpot || p2?.description || cityDbRich.cuidadoCom,
        tone: "alert" as const
      }
    ];
  }, [dynamicPillars, dynamicBlindSpot, dynamicSecret, cityDbRich, houseResultRich.tema, ru, rx]);

  const activeGenderObj = definitiveGuide?.genderProfiles.find((g) => g.id === genderId) || definitiveGuide?.genderProfiles[0] || null;
  const activeElementObj = definitiveGuide?.elementsCompass.find((e) => e.element === activeElement) || definitiveGuide?.elementsCompass[0] || null;

  const lanyardFrontUrl = useMemo(
    () =>
      getLanyardFrontDataUrl(house, {
        city: activeCityObj.city,
        firstName,
        year: targetYear,
        locale
      }),
    [house, activeCityObj.city, firstName, targetYear, locale]
  );

  const lanyardBackUrl = useMemo(
    () =>
      getLanyardBackDataUrl(house, {
        firstName,
        city: activeCityObj.city,
        returnDate,
        solarHash,
        score: selectedScore,
        locale
      }),
    [house, firstName, activeCityObj.city, returnDate, solarHash, selectedScore, locale]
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
      label: `${cm.houseWord} ${targetH.code} · ${targetH.title}`,
      color: localizedHouseThemes[targetHouseId]?.themeColor || targetH.env,
      type: "rota",
      houseNum: targetHouseId
    });
  };

  const handleConfirmUnlock = async (_targetId: string, purchaseType: "single" | "full") => {
    const targetHouseNum = unlockModalTarget?.houseNum || numericHouse;
    if (isUsingPreviewFixture) {
      if (purchaseType === "full") {
        setPreviewUnlocked(ALL_TWELVE_HOUSES);
        toast.success(ru.toastPreviewAll12);
      } else {
        setPreviewUnlocked((prev) => Array.from(new Set([...prev, targetHouseNum])));
        toast.success(ft(ru.toastPreviewHouse, { code: String(targetHouseNum).padStart(2, "0") }));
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
      toast.error(msg || ru.errUnlockFailed);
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

    // O RPC já atualizou `houses_unlocked` e `unlocked_houses` no servidor;
    // aqui sincronizamos apenas o JSON `result` para respeitar o trigger `prevent_direct_entitlement_update`.
    await supabase
      .from("consultations")
      .update({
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
        ? ru.toastUnlockedFull
        : ft(ru.toastUnlockedHouse, { code: String(targetHouseNum).padStart(2, "0") })
    );
    const destBase = previewMode ? `/previa-resultado/${targetHouseNum}` : `/resultado/${targetHouseNum}`;
    navigate(`${destBase}?consultationId=${targetDbRow.id}`);
  };

  const isDesktop = !isMob;
  useDesktopSolarChoreography(rootRef, `${numericHouse}-${activeCityObj.city}-${selectedAreaId}`);

  return (
    <div
      ref={rootRef}
      className="v2-root min-h-screen text-[#f5f5f7] [overflow-x:clip] transition-colors duration-1000"
      style={
        {
          "--v2-house-bg": house.bg1,
          "--v2-house-accent": house.env,
          background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg1} 45%, ${house.bg2} 100%)`,
          backgroundColor: house.bg1
        } as React.CSSProperties
      }
    >
      {/* Barra solar de progresso vinculada 1:1 ao scroll no Desktop Web */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[60] origin-left pointer-events-none"
        style={{
          background: `linear-gradient(90deg, ${house.env} 0%, #F5D993 55%, ${house.envDark} 100%)`,
          transform: "scaleX(0)"
        }}
      />

      <V2TopNav
        activeTab="consult"
        backTo={{ label: consultationId ? ru.backMyMaps : ru.backNewConsult, to: consultationId ? "/perfil" : "/consultar" }}
      />

      {/* =====================================================================
          PARTE 1 UNIFICADA (ATO 1 + ATO 2) — RAIL ÚNICO 1120PX NO DESKTOP WEB
          ===================================================================== */}
      <div
        ref={part1WrapRef}
        className="relative w-full overflow-x-clip max-w-[430px] md:max-w-[780px] lg:max-w-[1120px] mx-auto pb-4"
      >
        {/* ATO 1 · CARTÃO DE DESTINO + CRACHÁ 3D PENDURADO (TRADUÇÃO FIEL DO MOBILE PARA WEB!) */}
        <header className="relative z-20 w-full pt-[68px] lg:pt-[78px] pb-6 px-5 lg:px-8">
          {/* CRACHÁ 3D INTERATIVO LIVRE EM TODA A ÁREA DO HERO (100% LARGURA × ALTURA COMPLETA, SEM CORTES AO ARRASTAR!) */}
          <div
            className="absolute left-0 right-0 z-30 pointer-events-none"
            style={{ top: isDesktop ? 0 : 62, height: isDesktop ? 760 : 450 }}
          >
            <Lanyard3D
              key={`hero-lanyard-${isDesktop ? "desk" : "mob"}-${house.id}-${activeCityObj.city}`}
              frontImage={lanyardFrontUrl}
              backImage={lanyardBackUrl}
              cardColor={house.env}
              strapColor={house.envDark}
              metal="gold"
              finish="holographic"
              anchor="right"
              anchorX={isDesktop ? 0.785 : 0.78}
              cornerRadius={0.28}
              size={isDesktop ? 0.43 : 0.27}
              strapLength={isDesktop ? 0.67 : 0.44}
              strapWidth={isDesktop ? 0.56 : 0.46}
              damping={0.74}
              breeze={0.42}
              interactive
              passthrough
              intro={false}
            />
          </div>

          <div className="relative w-full">
            <motion.div
              key={`${numericHouse}-${activeCityObj.city}`}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative rounded-[28px] lg:rounded-[38px] bg-[#FFFDF9] overflow-hidden"
              style={{
                boxShadow: "0 30px 72px -30px rgba(11, 26, 51, 0.26), 0 0 0 1px rgba(255,255,255,0.95)",
                border: "1px solid rgba(255, 255, 255, 0.95)"
              }}
            >
              {/* BANNER WIDESCREEN EM LARGURA TOTAL */}
              <div className="p-3.5 lg:p-5 pb-3 lg:pb-4">
                <div
                  className="relative w-full overflow-hidden bg-[#0A1322] transition-shadow duration-700 h-[180px] sm:h-[240px] lg:h-[300px] rounded-[18px] lg:rounded-[26px]"
                  style={
                    playingHouseFilm
                      ? { boxShadow: `0 0 0 2px ${house.env}55, 0 22px 44px -14px ${house.env}88` }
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

                  {/* Vinheta sutil inferior */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 lg:h-24"
                    style={{ background: "linear-gradient(0deg, rgba(6,13,26,0.36) 0%, transparent 100%)" }}
                  />

                  <div className="absolute top-2.5 left-2.5 lg:top-5 lg:left-5 flex flex-col lg:flex-row items-start lg:items-center gap-1.5 lg:gap-2.5">
                    <span
                      className="inline-flex items-center px-2.5 lg:px-4 py-1 lg:py-1.5 rounded-full text-[11px] lg:text-[10.5px] font-extrabold uppercase tracking-[0.11em] shadow-sm whitespace-nowrap"
                      style={{ backgroundColor: house.env, color: "#FFFDF9" }}
                    >
                      {cm.houseWord} {house.code} · {house.cover}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 h-6 lg:h-7 rounded-full bg-black/55 border border-white/20 backdrop-blur-md text-[11px] lg:text-[10.5px] font-bold uppercase tracking-[0.1em] text-white whitespace-nowrap">
                      <MapPin className="w-3 h-3 shrink-0" style={{ color: house.ticket }} />
                      <span>{activeCityObj.country || translateCountry(houseResultRich.country || "", locale) || activeCityObj.city}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* PICOTE DO BOARDING PASS + CIDADE MONUMENTAL (EXATAMENTE OS MESMOS ELEMENTOS DO MOBILE!) */}
              <div className="relative border-t border-dashed border-[#0B1A33]/18 px-5 lg:px-12 pt-3.5 lg:pt-6 pb-5 lg:pb-8">
                <div className="pr-[118px] lg:pr-[340px] min-h-[54px] lg:min-h-[46px] flex items-center relative z-0 pointer-events-none select-none mb-2 lg:mb-2">
                  <div
                    className="text-[14.5px] lg:text-[15.5px] font-normal leading-[1.35]"
                    style={{ color: house.envDark }}
                  >
                    <span style={{ color: house.env }}>✦</span> {ft(ru.heroSentenceStart, { firstName })}{" "}
                    <br className="lg:hidden" />
                    {ru.heroSentenceEnd}
                  </div>
                </div>

                <h1
                  className="relative z-20 v2-serif text-center lg:text-left tracking-[-0.028em] leading-[0.98] mb-3.5 lg:mb-4 lg:pr-[330px]"
                  style={{
                    fontFamily: "'Marcellus', Georgia, serif",
                    fontWeight: 400,
                    fontSize: isDesktop ? "clamp(64px, 6.2vw, 90px)" : "clamp(28px, 8.2vw, 34px)"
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
                  className="relative z-20 text-[13.5px] lg:text-[17.5px] leading-[1.55] text-center lg:text-left mb-5 lg:mb-7 lg:max-w-[52ch]"
                  style={{ color: `${house.envDark}CC` }}
                >
                  {rx.destLinePrefix}{" "}
                  <strong className="font-semibold" style={{ color: house.envDark }}>
                    {cinematicText}
                  </strong>
                </p>

                <div className="relative z-20 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2.5 w-full">
                  <button
                    type="button"
                    data-desk-magnetic
                    onClick={() => {
                      if (isUnlocked) {
                        envelopeStageRef.current?.scrollIntoView({ behavior: "smooth" });
                        return;
                      }
                      setUnlockModalTarget({
                        id: String(numericHouse),
                        label: `${cm.houseWord} ${house.code} · ${house.title}`,
                        color: localizedHouseThemes[numericHouse]?.themeColor || house.env,
                        type: "rota",
                        houseNum: numericHouse
                      });
                    }}
                    className="v2-specular-btn whitespace-nowrap w-full sm:w-auto lg:min-w-[280px] justify-center"
                    style={{ height: isDesktop ? 54 : 50, padding: isDesktop ? "0 32px" : "0 24px", fontSize: isDesktop ? 14.5 : 13.5 }}
                  >
                    {isUnlocked
                      ? ft(ru.ctaFeelEnergy, { code: house.code })
                      : ft(ru.ctaUnlockHouse, { code: house.code })}
                  </button>
                  {isUnlocked && (
                    <button
                      type="button"
                      onClick={() => setA4PreviewOpen(true)}
                      className="no-print v2-specular-btn v2-specular-gold whitespace-nowrap w-full sm:w-auto inline-flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        height: isDesktop ? 54 : 50,
                        padding: isDesktop ? "0 26px" : "0 22px",
                        fontSize: isDesktop ? 14 : 13.5
                      }}
                    >
                      <Printer className="w-4 h-4 shrink-0" />
                      <span>{ru.printA4Btn}</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </header>

        {/* ATO 2 · PALCO CINEMA CENTRALIZADO (MESMOS ELEMENTOS DO MOBILE EM ESCALA WEB!) */}
        <section
          ref={envelopeStageRef}
          className="relative z-10 w-full pt-10 lg:pt-20 pb-4 px-5 lg:px-8"
          style={{ color: "#0B1A33" }}
        >
          {loadingDb && (
            <p className="relative z-20 text-center py-4 text-[#0B1A33]/70 text-sm">{rx.reopeningConsult}</p>
          )}

          <div className="relative z-10 w-full flex flex-col items-center gap-8 lg:gap-14">
            <div className="w-full flex flex-col items-center text-center">
              {/* 1. TIPOGRAFIA CINÉTICA CENTRALIZADA */}
              <div className="mb-14 lg:mb-10 px-1 relative z-20 flex flex-col items-center max-w-[820px] mx-auto">
                <div
                  className="ps-energy-line text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.24em] mb-2.5"
                  style={{ color: house.env }}
                >
                  {ft(ru.frequencyEyebrow, { code: house.code })}
                </div>

                <h2
                  className="v2-serif text-[34px] lg:text-[48px] leading-[1.06] tracking-[-0.028em]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400 }}
                >
                  <span className="ps-energy-line block" style={{ color: "#0B1A33" }}>
                    {ru.kineticTopLine}
                  </span>
                </h2>
                <div className="ps-energy-line w-full max-w-[340px] lg:max-w-[700px] mx-auto -mt-1">
                  <WarpText
                    text={isDesktop ? ru.kineticDesktop : ru.kineticMobile}
                    color={house.env}
                    fontFamily="'Marcellus', Georgia, serif"
                    fontWeight={400}
                    fontSize={isDesktop ? "48px" : "34px"}
                    letterSpacing="-0.028em"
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
                    style={{ height: isDesktop ? "68px" : "94px" }}
                  />
                </div>
              </div>

              {/* 2. CINEMA WIDESCREEN FULL-RAIL (4:5 MOBILE | 21:9 CINEMA EXPANDINDO NO SCROLL NO DESKTOP) */}
              <div className="relative w-full mx-auto flex flex-col items-center">
                {/* Número gigante vazado centralizado ATRÁS DO VÍDEO */}
                <div
                  ref={energyHollowRef}
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -top-[52px] lg:-top-[86px] left-1/2 -translate-x-1/2 z-0 will-change-transform text-[256px] lg:text-[280px]"
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontWeight: 900,
                    letterSpacing: "-0.06em",
                    lineHeight: 0.85,
                    color: "rgba(255, 255, 255, 0.16)",
                    WebkitTextStroke: "2.2px rgba(255, 255, 255, 0.68)"
                  }}
                >
                  {house.code}
                </div>

                <div
                  ref={energyReelRef}
                  data-desk-cinema
                  className="relative z-10 w-full aspect-[4/5] lg:aspect-[21/9] overflow-hidden bg-[#060D1A] will-change-transform"
                  style={{
                    borderRadius: isDesktop ? 28 : 26,
                    boxShadow: `0 40px 88px -24px ${house.envDark}CC, 0 0 0 1px rgba(255,255,255,0.52)`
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

                  {/* Vinheta ultra-sutil topo e base */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-20 lg:h-28"
                    style={{ background: "linear-gradient(180deg, rgba(6,13,26,0.44) 0%, transparent 100%)" }}
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-24 lg:h-32"
                    style={{ background: "linear-gradient(0deg, rgba(6,13,26,0.68) 0%, transparent 100%)" }}
                  />

                  <div className="absolute top-3.5 left-3.5 lg:top-6 lg:left-6 flex items-center gap-2">
                    <span
                      className="inline-flex items-center gap-2 px-3 lg:px-4 py-1.5 rounded-full text-[9.5px] lg:text-[10.5px] font-extrabold uppercase tracking-[0.15em] text-white backdrop-blur-md"
                      style={{ backgroundColor: `${house.env}E0`, border: "1px solid rgba(255,255,255,0.24)" }}
                    >
                      <span className="inline-flex items-end gap-[2px] h-2.5">
                        <span className="w-[2px] h-2 rounded-full bg-white animate-pulse" />
                        <span className="w-[2px] h-2.5 rounded-full bg-white animate-pulse [animation-delay:160ms]" />
                        <span className="w-[2px] h-1.5 rounded-full bg-white animate-pulse [animation-delay:320ms]" />
                      </span>
                      <span className="whitespace-nowrap">{cm.houseWord} {house.code} · {house.cover}</span>
                    </span>
                  </div>

                  {/* Legenda cinematográfica limpa na base do vídeo */}
                  <div className="absolute bottom-4 left-4 right-4 lg:bottom-7 lg:left-8 lg:right-8 text-left">
                    <p className="text-[12.5px] lg:text-[15.5px] leading-[1.48] font-medium max-w-[54ch]" style={{ color: "rgba(255,255,255,0.94)" }}>
                      {ru.atmosphereCopyPrefix} <strong className="text-white">{activeCityObj.city}</strong> {ru.atmosphereCopySuffix}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* =====================================================================
                CAPÍTULO 02 · ARCO SOLAR 8 ÁREAS (COMPONENTE CANÔNICO COMPARTILHADO)
                ===================================================================== */}
            <SolarFocusShowcase
              id="solar-prism-stage"
              className="mt-8 lg:mt-6 pt-8 lg:pt-12 border-t border-[#0B1A33]/10"
              eyebrow={ru.focusShowcaseEyebrow}
              titleLead={ft(ru.focusShowcaseTitleLead, { code: house.code })}
              titleAccent={ru.focusShowcaseTitleAccent}
              items={prismItems}
              selectedId={selectedAreaId}
              onSelect={setSelectedAreaId}
              accent={house.env}
              accentDark={house.envDark}
              ticket={house.ticket}
              houseCode={house.code}
              contextTag={activeCityObj.city}
              cityPhotoUrl={heroPhotoUrl}
              selectedLabel={selectedAreaLabel}
              selectedScore={selectedScore}
              selectedDescription={dynamicHeadline}
              topItemId={topFocusArea?.id}
            />
          </div>
        </section>
      </div>

      {/* =========================================================================
          DOSSIÊ SOLAR UNIFICADO (MOBILE iOS + DESKTOP WEB RESPONSIVO)
          ========================================================================= */}
      <SolarDossierIos
          house={house}
          allHouses={housesV2}
          numericHouse={numericHouse}
          targetYear={targetYear}
          userName={userName}
          birthPlace={birthPlace}
          birthDate={birthDate}
          returnDate={returnDate}
          returnTimeUtc={returnTimeUtc}
          solarHash={solarHash}
          sunSign={sunSign}
          ascendant={ascendant}
          selectedAreaId={selectedAreaMeta.id}
          selectedAreaLabel={selectedAreaLabel}
          selectedScore={selectedScore}
          activeCity={activeCityObj}
          cityOptions={cityOptions}
          selectedCityIdx={selectedCityIdx}
          onSelectCity={(idx) => {
            setSelectedCityIdx(idx);
            const picked = cityOptions[idx];
            if (picked) toast.success(ft(ru.toastCityUpdated, { city: picked.city }));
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
          checkedSignals={checkedSignals}
          onToggleSignal={(idx) =>
            setCheckedSignals((prev) => prev.map((v, i) => (i === idx ? !v : v)))
          }
          onPrint={() => setA4PreviewOpen(true)}
          onCopyPassport={() => {
            const cityLine = `${activeCityObj.city}${activeCityObj.country ? `, ${activeCityObj.country}` : ""}`;
            const summary = ft(ru.passportSummary, {
              year: targetYear,
              name: userName,
              cityLine,
              code: house.code,
              cover: house.cover,
              area: selectedAreaLabel,
              score: selectedScore,
              returnDate,
              mantra: dynamicMantra
            });
            navigator.clipboard?.writeText(summary);
            toast.success(ru.toastPassportCopied);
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
                  <span>{ft(ru.energyChipLabel, { code: house.code })}</span>
                </span>

                <button
                  type="button"
                  onClick={() => setEnergyCinemaOpen(false)}
                  aria-label={ru.closeEnergyVideoAria}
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
                  {ft(ru.energyOverlayTitle, { city: activeCityObj.city })}
                </div>

                <h3
                  className="v2-serif text-[32px] leading-[1.04]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif", fontWeight: 400, color: "#FFFFFF" }}
                >
                  {house.title}
                </h3>

                <p className="text-[14px] leading-[1.55]" style={{ color: "rgba(255, 255, 255, 0.92)" }}>
                  {ru.energyOverlayBodyStart} <strong style={{ color: "#FFFFFF" }}>{cinematicText}</strong> {ru.energyOverlayBodyEnd}
                </p>

                <div className="pt-2 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setEnergyCinemaOpen(false)}
                    className="flex-1 h-[46px] rounded-full font-bold text-[13px] cursor-pointer active:scale-[0.98] transition-transform"
                    style={{ backgroundColor: "#FFFDF9", color: "#0B1A33" }}
                  >
                    {ru.energyOverlayContinueBtn}
                  </button>
                  <button
                    type="button"
                    data-desk-magnetic
                    onClick={() => {
                      setPlayingHouseFilm(false);
                      setEnergyCinemaOpen(false);
                    }}
                    className="h-[46px] px-4 rounded-full bg-white/12 border border-white/20 text-white text-[12px] font-bold cursor-pointer active:scale-[0.98] transition-transform"
                  >
                    {ru.viewPhotoBtn}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <SolarA4PreviewModal
        isOpen={a4PreviewOpen}
        onClose={() => setA4PreviewOpen(false)}
        house={house}
        allHouses={housesV2}
        numericHouse={numericHouse}
        targetYear={targetYear}
        userName={userName}
        birthPlace={birthPlace}
        birthDate={birthDate}
        birthTime={birthTime}
        usedApproximateTime={usedApproximateTime}
        returnDate={returnDate}
        returnTimeUtc={returnTimeUtc}
        solarHash={solarHash}
        sunSign={sunSign}
        ascendant={ascendant}
        genderId={savedDossierPrefs.gender}
        momentId={savedDossierPrefs.moment}
        selectedAreaId={selectedAreaMeta.id}
        selectedAreaLabel={selectedAreaLabel}
        selectedScore={selectedScore}
        rankedFocusAreas={rankedFocusAreas.map((a) => ({ id: a.id, label: a.label, score: a.score }))}
        activeCity={activeCityObj}
        cityOptions={cityOptions}
        heroPhotoUrl={heroPhotoUrl}
        pillars={deckPillarItems}
        dynamicHeadline={dynamicHeadline}
        destinyLine={cinematicText}
        dynamicTheme={dynamicTheme}
        dynamicSecret={dynamicSecret}
        dynamicMantra={dynamicMantra}
        dynamicBlindSpot={dynamicBlindSpot}
        dynamicDefense={dynamicDefense}
        dynamicRitualSteps={dynamicRitualSteps}
        checkedRituals={checkedRituals}
        checkedSignals={checkedSignals}
        definitiveGuide={definitiveGuide}
        isHouseLocked={(hId) =>
          activeRecord ? isHouseLockedByConsultation(activeRecord, hId) : hId !== numericHouse
        }
        houseCities={houseCitiesMap}
      />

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
