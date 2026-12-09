import { useEffect, useState } from "react";
import type { SupportedLocale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { DNA_MATRIX } from "@/data/dnaMatrix";
import { prefixosSol, prefixosAscendente, prefixosFase } from "@/data/modifiers";
import { houseThemes, type HouseTheme } from "@/data/houseThemes";
import { BASE_HOUSE_PROFILES } from "@/data/baseHouseProfiles";
import { HOUSE_STORY_METAS, type HouseStoryMeta } from "@/data/storyHouseMetas";
import { HOUSE_RESULTS } from "@/data/houseResults";
import { HOUSE_MONTHS_PLAN, type HouseMonthPlanItem } from "@/data/houseMonths";
import { DEFINITIVE_GUIDES, type DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { getDefinitiveGuide as getDefinitiveGuidePt } from "@/data/definitiveGuidesAll";
import { HOUSES_SHOWCASE, type HouseShowcaseItem } from "@/data/housesShowcase";
import { REAL_HOUSES_DATA } from "@/data/houses_content";
import { ATLAS_DO_DESTINO, type HouseAtlasData } from "@/data/atlas";
import { cityDatabase, type HouseData } from "@/data/houses";
import { HOUSES_V2, LIFE_AREAS_V2, type HouseV2 } from "@/v2/data/housesV2";
import { V2_UI_PT, type V2UiMessages } from "@/v2/i18n/v2UiPt";
import { HOME3D_PT, type Home3DPack } from "@/v2/i18n/home3dPt";

export interface CombinedLocaleBundle {
  focusMatrix: Record<string, Record<string, any>>;
  dnaMatrix: Record<string, Record<string, { essencia: string; metodo: string; fase: string }>>;
  modifiers: {
    prefixosSol: Record<string, string>;
    prefixosAscendente: Record<string, string>;
    prefixosFase: Record<string, string>;
  };
  houseThemes: Record<string, HouseTheme>;
  baseHouseProfiles: Record<string, any>;
  storyHouseMetas: Record<string, HouseStoryMeta>;
  houseResults: Record<string, any>;
  houseMonths: Record<string, HouseMonthPlanItem[]>;
  definitiveGuides: Record<string, DefinitiveHouseGuide>;
  definitiveGuidesAll: Record<string, DefinitiveHouseGuide>;
  housesV2: HouseV2[];
  lifeAreasV2: typeof LIFE_AREAS_V2;
  housesShowcase: HouseShowcaseItem[];
  realHousesData: typeof REAL_HOUSES_DATA;
  atlas: Record<string, HouseAtlasData>;
  cityDatabase: Record<string, HouseData>;
  home3d: Home3DPack;
  ui: V2UiMessages;
}

const PT_DEFINITIVE_ALL: Record<string, DefinitiveHouseGuide> = {};
for (let h = 1; h <= 12; h++) {
  PT_DEFINITIVE_ALL[String(h)] = getDefinitiveGuidePt(h);
}

const PT_BUNDLE: CombinedLocaleBundle = {
  focusMatrix: FOCUS_MATRIX as unknown as Record<string, Record<string, any>>,
  dnaMatrix: DNA_MATRIX as unknown as Record<string, Record<string, { essencia: string; metodo: string; fase: string }>>,
  modifiers: {
    prefixosSol,
    prefixosAscendente,
    prefixosFase,
  },
  houseThemes: houseThemes as unknown as Record<string, HouseTheme>,
  baseHouseProfiles: BASE_HOUSE_PROFILES as unknown as Record<string, any>,
  storyHouseMetas: HOUSE_STORY_METAS as unknown as Record<string, HouseStoryMeta>,
  houseResults: HOUSE_RESULTS as unknown as Record<string, any>,
  houseMonths: HOUSE_MONTHS_PLAN as unknown as Record<string, HouseMonthPlanItem[]>,
  definitiveGuides: DEFINITIVE_GUIDES as unknown as Record<string, DefinitiveHouseGuide>,
  definitiveGuidesAll: PT_DEFINITIVE_ALL,
  housesV2: HOUSES_V2,
  lifeAreasV2: LIFE_AREAS_V2,
  housesShowcase: HOUSES_SHOWCASE,
  realHousesData: REAL_HOUSES_DATA,
  atlas: ATLAS_DO_DESTINO as unknown as Record<string, HouseAtlasData>,
  cityDatabase: cityDatabase as unknown as Record<string, HouseData>,
  home3d: HOME3D_PT,
  ui: V2_UI_PT,
};

const BUNDLE_CACHE: Partial<Record<SupportedLocale, CombinedLocaleBundle>> = {
  pt: PT_BUNDLE,
};
const INFLIGHT: Partial<Record<SupportedLocale, Promise<CombinedLocaleBundle>>> = {};
const LISTENERS = new Set<() => void>();

function notifyListeners() {
  LISTENERS.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore listener errors
    }
  });
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

/**
 * Recursively merges a localized JSON bundle on top of the canonical PT_BUNDLE so
 * non-translatable visual/media/structural fields (colors, video/poster URLs, icons,
 * coords, scores, etc.) are always preserved even when omitted from translation packs.
 */
function mergeWithBase<T>(base: T, override: unknown): T {
  if (override === undefined || override === null) return base;
  if (Array.isArray(base) && Array.isArray(override)) {
    const hasObjectItems = base.some(isPlainObject) || override.some(isPlainObject);
    if (!hasObjectItems) return override as unknown as T;
    return override.map((item, idx) =>
      idx < base.length ? mergeWithBase(base[idx], item) : item
    ) as unknown as T;
  }
  if (isPlainObject(base) && isPlainObject(override)) {
    const out: Record<string, unknown> = { ...base };
    for (const key of Object.keys(override)) {
      out[key] = key in base ? mergeWithBase(base[key], override[key]) : override[key];
    }
    return out as T;
  }
  return override as T;
}

const GUIDE_LOCALE_META: Record<
  Exclude<SupportedLocale, "pt">,
  {
    workDim: string;
    workImpact: string;
    moneyDim: string;
    moneyImpact: string;
    loveDim: string;
    loveImpact: string;
    routineDim: string;
    phase1Title: string;
    phase1Range: string;
    phase2Title: string;
    phase2Range: string;
    phase3Title: string;
    phase3Range: string;
    genderDirect: string;
    genderFemale: string;
    genderMale: string;
    fireSigns: string;
    fireStyle: string;
    earthSigns: string;
    earthStyle: string;
    airSigns: string;
    airStyle: string;
    waterSigns: string;
    waterStyle: string;
    ritual1Title: string;
    ritual2Title: string;
    ritual3Title: string;
    mantraPrefix: string;
    houseClassicalPrefix: string;
    houseVedicPrefix: string;
  }
> = {
  es: {
    workDim: "Trabajo y Carrera",
    workImpact: "Dirección práctica del ciclo",
    moneyDim: "Dinero y Recursos",
    moneyImpact: "Flujo financiero y margen",
    loveDim: "Amor y Vínculos",
    loveImpact: "Dinámica relacional del año",
    routineDim: "Rutina y Ritmo",
    phase1Title: "Apertura y Calibración",
    phase1Range: "Meses 1 a 4",
    phase2Title: "Acción y Expansión",
    phase2Range: "Meses 5 a 8",
    phase3Title: "Cosecha y Consolidación",
    phase3Range: "Meses 9 a 12",
    genderDirect: "Lectura Directa",
    genderFemale: "Femenino",
    genderMale: "Masculino",
    fireSigns: "Aries, Leo, Sagitario",
    fireStyle: "Iniciativa directa y presencia",
    earthSigns: "Tauro, Virgo, Capricornio",
    earthStyle: "Método, constancia y resultado",
    airSigns: "Géminis, Libra, Acuario",
    airStyle: "Visión estratégica y conexiones",
    waterSigns: "Cáncer, Escorpio, Piscis",
    waterStyle: "Intuición y profundidad emocional",
    ritual1Title: "Vuelta Solar",
    ritual2Title: "Primera Acción",
    ritual3Title: "Compromiso del Ciclo",
    mantraPrefix: "Mantra de anclaje:",
    houseClassicalPrefix: "Casa Solar",
    houseVedicPrefix: "Bhava · Enfoque del Ciclo",
  },
  en: {
    workDim: "Work & Career",
    workImpact: "Practical direction for the cycle",
    moneyDim: "Money & Resources",
    moneyImpact: "Cash flow and financial margin",
    loveDim: "Love & Bonds",
    loveImpact: "Relational dynamics of the year",
    routineDim: "Routine & Pace",
    phase1Title: "Opening & Calibration",
    phase1Range: "Months 1 to 4",
    phase2Title: "Action & Expansion",
    phase2Range: "Months 5 to 8",
    phase3Title: "Harvest & Consolidation",
    phase3Range: "Months 9 to 12",
    genderDirect: "Direct Reading",
    genderFemale: "Feminine",
    genderMale: "Masculine",
    fireSigns: "Aries, Leo, Sagittarius",
    fireStyle: "Direct initiative and presence",
    earthSigns: "Taurus, Virgo, Capricorn",
    earthStyle: "Method, consistency, and results",
    airSigns: "Gemini, Libra, Aquarius",
    airStyle: "Strategic vision and connections",
    waterSigns: "Cancer, Scorpio, Pisces",
    waterStyle: "Intuition and emotional depth",
    ritual1Title: "Solar Return",
    ritual2Title: "First Action",
    ritual3Title: "Cycle Commitment",
    mantraPrefix: "Anchor mantra:",
    houseClassicalPrefix: "Solar House",
    houseVedicPrefix: "Bhava · Cycle Focus",
  },
  fr: {
    workDim: "Travail & Carrière",
    workImpact: "Direction pratique du cycle",
    moneyDim: "Argent & Ressources",
    moneyImpact: "Flux financier et marge",
    loveDim: "Amour & Liens",
    loveImpact: "Dynamique relationnelle de l'année",
    routineDim: "Routine & Rythme",
    phase1Title: "Ouverture & Calibrage",
    phase1Range: "Mois 1 à 4",
    phase2Title: "Action & Expansion",
    phase2Range: "Mois 5 à 8",
    phase3Title: "Récolte & Consolidation",
    phase3Range: "Mois 9 à 12",
    genderDirect: "Lecture Directe",
    genderFemale: "Féminin",
    genderMale: "Masculin",
    fireSigns: "Bélier, Lion, Sagittaire",
    fireStyle: "Initiative directe et présence",
    earthSigns: "Taureau, Vierge, Capricorne",
    earthStyle: "Méthode, constance et résultats",
    airSigns: "Gémeaux, Balance, Verseau",
    airStyle: "Vision stratégique et réseau",
    waterSigns: "Cancer, Scorpion, Poissons",
    waterStyle: "Intuition et profondeur émotionnelle",
    ritual1Title: "Retour Solaire",
    ritual2Title: "Première Action",
    ritual3Title: "Engagement du Cycle",
    mantraPrefix: "Mantra d'ancrage :",
    houseClassicalPrefix: "Maison Solaire",
    houseVedicPrefix: "Bhava · Axe du Cycle",
  },
  it: {
    workDim: "Lavoro e Carriera",
    workImpact: "Direzione pratica del ciclo",
    moneyDim: "Denaro e Risorse",
    moneyImpact: "Flusso finanziario e margine",
    loveDim: "Amore e Legami",
    loveImpact: "Dinamica relazionale dell'anno",
    routineDim: "Routine e Ritmo",
    phase1Title: "Apertura e Calibrazione",
    phase1Range: "Mesi 1 a 4",
    phase2Title: "Azione ed Espansione",
    phase2Range: "Mesi 5 a 8",
    phase3Title: "Raccolto e Consolidamento",
    phase3Range: "Mesi 9 a 12",
    genderDirect: "Lettura Diretta",
    genderFemale: "Femminile",
    genderMale: "Maschile",
    fireSigns: "Ariete, Leone, Sagittario",
    fireStyle: "Iniziativa diretta e presenza",
    earthSigns: "Toro, Vergine, Capricorno",
    earthStyle: "Metodo, costanza e risultati",
    airSigns: "Gemelli, Bilancia, Acquario",
    airStyle: "Visione strategica e connessioni",
    waterSigns: "Cancro, Scorpione, Pesci",
    waterStyle: "Intuizione e profondità emotiva",
    ritual1Title: "Ritorno Solare",
    ritual2Title: "Prima Azione",
    ritual3Title: "Impegno del Ciclo",
    mantraPrefix: "Mantra di ancoraggio:",
    houseClassicalPrefix: "Casa Solare",
    houseVedicPrefix: "Bhava · Focus del Ciclo",
  },
};

function stripCityPlaceholders(text?: string): string {
  if (!text) return "";
  return text
    .replace(/\s*\{em_cidade\}/gi, "")
    .replace(/\s*\{cidade\}/gi, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([.,;:!?])/g, "$1")
    .trim();
}

function buildLocalizedDefinitiveGuidesAll(
  locale: SupportedLocale,
  bundle: CombinedLocaleBundle,
  rawOverride?: Partial<CombinedLocaleBundle>
): Record<string, DefinitiveHouseGuide> {
  if (locale === "pt") return PT_DEFINITIVE_ALL;
  const meta = GUIDE_LOCALE_META[locale];
  const out: Record<string, DefinitiveHouseGuide> = {};

  for (let h = 1; h <= 12; h++) {
    const key = String(h);
    const ptGuide = PT_DEFINITIVE_ALL[key] || getDefinitiveGuidePt(h);
    const explicitDefinitive = rawOverride?.definitiveGuides?.[key];
    const localizedMonths = (bundle.houseMonths?.[key] || []).map((m) => ({
      month: m.month,
      title: m.title,
      phase: (m.month <= 4 ? 1 : m.month <= 8 ? 2 : 3) as 1 | 2 | 3,
      action: m.action,
      attention: m.attention,
    }));

    // If this house already has a full translated DefinitiveHouseGuide in the bundle (e.g. House 11)
    if (explicitDefinitive && Object.keys(explicitDefinitive).length > 3) {
      const merged = mergeWithBase(ptGuide, explicitDefinitive);
      out[key] = {
        ...merged,
        months:
          merged.months?.length === 12
            ? merged.months
            : localizedMonths.length === 12
              ? localizedMonths
              : merged.months,
      };
      continue;
    }

    // Otherwise synthesize 100% localized guide from the already-translated bundle sections
    const rawHouse = bundle.realHousesData?.find((r) => r.num === h) || bundle.realHousesData?.[h - 1];
    const houseV2 = bundle.housesV2?.[h - 1];
    const theme = bundle.houseThemes?.[key];
    const baseProf = bundle.baseHouseProfiles?.[key];
    const focus = bundle.focusMatrix?.[key] || {};

    const trabalho = stripCityPlaceholders(focus.trabalho?.theme || focus.trabalho?.headline) || rawHouse?.tema || "";
    const dinheiro = stripCityPlaceholders(focus.dinheiro?.theme || focus.dinheiro?.headline) || rawHouse?.tema || "";
    const amor = stripCityPlaceholders(focus.amor?.theme || focus.amor?.headline) || rawHouse?.tema || "";
    const intro = stripCityPlaceholders(baseProf?.understand || rawHouse?.tema || theme?.subtitle) || ptGuide.intro;
    const vibe = stripCityPlaceholders(baseProf?.vibe || houseV2?.hook || "");
    const mantra = rawHouse?.mantra || stripCityPlaceholders(focus.identidade?.mantra) || ptGuide.mantra;

    const codeSummary = [
      rawHouse?.tema,
      vibe,
      stripCityPlaceholders(baseProf?.realLife),
    ].filter((s): s is string => Boolean(s && s.trim()));

    const activationSigns: Array<{ title: string; text: string }> = [
      ...((theme?.energyPoints || []).map((ep: any) => ({
        title: ep.title,
        text: ep.text,
      }))),
    ];
    if (activationSigns.length < 4 && focus.identidade?.pillars?.[0]) {
      activationSigns.push({
        title: focus.identidade.pillars[0].title,
        text: stripCityPlaceholders(focus.identidade.pillars[0].description),
      });
    }

    const pillarSourceAreas = ["identidade", "trabalho", "dinheiro", "amor"] as const;
    const archetypes = pillarSourceAreas
      .map((areaKey) => {
        const entry = focus[areaKey];
        const firstPillar = entry?.pillars?.[0];
        if (!firstPillar) return null;
        return {
          name: firstPillar.title,
          subtitle: stripCityPlaceholders(entry?.theme || ""),
          description: stripCityPlaceholders(firstPillar.description),
        };
      })
      .filter((x): x is { name: string; subtitle: string; description: string } => Boolean(x));

    const shieldAreas: Array<{ key: string; title: string }> = [
      { key: "trabalho", title: meta.workDim },
      { key: "dinheiro", title: meta.moneyDim },
      { key: "amor", title: meta.loveDim },
      { key: "rotina", title: meta.routineDim },
    ];
    const blindSpots = shieldAreas
      .map((a) => {
        const txt = stripCityPlaceholders(focus[a.key]?.blindSpot);
        return txt ? { title: a.title, text: txt } : null;
      })
      .filter((x): x is { title: string; text: string } => Boolean(x));
    const shieldProtocol = shieldAreas
      .map((a) => {
        const txt = stripCityPlaceholders(focus[a.key]?.defenseProtocol);
        return txt ? { title: a.title, text: txt } : null;
      })
      .filter((x): x is { title: string; text: string } => Boolean(x));

    const latinBase = ptGuide.latinTitle.split("·")[0].trim();
    const vedicBase = ptGuide.vedicTitle.split("·")[0].trim();

    out[key] = {
      ...ptGuide,
      houseId: h,
      latinTitle: `${latinBase} · ${houseV2?.title || `${meta.houseClassicalPrefix} ${h}`}`,
      vedicTitle: `${vedicBase} · ${houseV2?.cover || meta.houseVedicPrefix}`,
      intro,
      codeSummary: codeSummary.length > 0 ? codeSummary : [intro],
      structuralMatrix: [
        { dimension: meta.workDim, manifestation: trabalho, impact: meta.workImpact },
        { dimension: meta.moneyDim, manifestation: dinheiro, impact: meta.moneyImpact },
        { dimension: meta.loveDim, manifestation: amor, impact: meta.loveImpact },
      ],
      dailyLife: { trabalho, dinheiro, amor },
      phasesMeta: [
        { phase: 1, title: meta.phase1Title, range: meta.phase1Range, summary: rawHouse?.fase1 || "" },
        { phase: 2, title: meta.phase2Title, range: meta.phase2Range, summary: rawHouse?.fase2 || "" },
        { phase: 3, title: meta.phase3Title, range: meta.phase3Range, summary: rawHouse?.fase3 || "" },
      ],
      months: localizedMonths.length === 12 ? localizedMonths : ptGuide.months,
      genderProfiles: [
        { id: "neutro", label: meta.genderDirect, love: amor, work: trabalho, alert: blindSpots[0]?.text || "" },
        { id: "mulher", label: meta.genderFemale, love: amor, work: trabalho, alert: blindSpots[0]?.text || "" },
        { id: "homem", label: meta.genderMale, love: amor, work: trabalho, alert: blindSpots[0]?.text || "" },
        { id: "lgbtqia", label: "LGBTQIA+", love: amor, work: trabalho, alert: blindSpots[0]?.text || "" },
      ],
      archetypes: archetypes.length > 0 ? archetypes : ptGuide.archetypes,
      elementsCompass: [
        { element: "Fogo", signs: meta.fireSigns, style: meta.fireStyle, opportunity: trabalho },
        { element: "Terra", signs: meta.earthSigns, style: meta.earthStyle, opportunity: dinheiro },
        { element: "Ar", signs: meta.airSigns, style: meta.airStyle, opportunity: intro },
        { element: "Água", signs: meta.waterSigns, style: meta.waterStyle, opportunity: amor },
      ],
      activationSigns: activationSigns.length > 0 ? activationSigns : ptGuide.activationSigns,
      ritual24hSteps: [
        { step: "01", title: meta.ritual1Title, text: rawHouse?.ritual || "" },
        { step: "02", title: meta.ritual2Title, text: localizedMonths[0]?.action || rawHouse?.fase1 || "" },
        { step: "03", title: meta.ritual3Title, text: `${meta.mantraPrefix} ${mantra}` },
      ],
      mantra,
      blindSpots: blindSpots.length > 0 ? blindSpots : ptGuide.blindSpots,
      shieldProtocol: shieldProtocol.length > 0 ? shieldProtocol : ptGuide.shieldProtocol,
    };
  }
  return out;
}

async function importLocaleBundle(locale: SupportedLocale): Promise<CombinedLocaleBundle> {
  if (locale === "pt") return PT_BUNDLE;
  let mod: any;
  if (locale === "es") {
    mod = await import("./bundles/es.json");
  } else if (locale === "en") {
    mod = await import("./bundles/en.json");
  } else if (locale === "fr") {
    mod = await import("./bundles/fr.json");
  } else if (locale === "it") {
    mod = await import("./bundles/it.json");
  } else {
    return PT_BUNDLE;
  }
  const data = (mod?.default || mod) as Partial<CombinedLocaleBundle> | undefined;
  if (!data) return PT_BUNDLE;
  const merged = mergeWithBase(PT_BUNDLE, data);
  return {
    ...merged,
    definitiveGuidesAll: buildLocalizedDefinitiveGuidesAll(locale, merged, data),
  };
}

export function preloadLocaleBundle(locale: SupportedLocale): Promise<CombinedLocaleBundle> {
  const existing = BUNDLE_CACHE[locale];
  if (existing) return Promise.resolve(existing);
  const pending = INFLIGHT[locale];
  if (pending) return pending;

  const p = importLocaleBundle(locale)
    .then((bundle) => {
      BUNDLE_CACHE[locale] = bundle;
      delete INFLIGHT[locale];
      notifyListeners();
      return bundle;
    })
    .catch((err) => {
      console.error(`[i18n] Failed to load bundle for locale "${locale}":`, err);
      delete INFLIGHT[locale];
      return PT_BUNDLE;
    });

  INFLIGHT[locale] = p;
  return p;
}

export function getLocalizedBundleSync(locale: SupportedLocale): CombinedLocaleBundle {
  return BUNDLE_CACHE[locale] || PT_BUNDLE;
}

export function isLocaleBundleReady(locale: SupportedLocale): boolean {
  return Boolean(BUNDLE_CACHE[locale]);
}

export function getV2UiSync(locale: SupportedLocale): V2UiMessages {
  return (BUNDLE_CACHE[locale]?.ui || V2_UI_PT) as V2UiMessages;
}

export function formatUiTemplate(
  template: string,
  vars?: Record<string, string | number | undefined | null>
): string {
  if (!template || !vars) return template || "";
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => {
    const val = vars[key];
    return val === undefined || val === null ? "" : String(val);
  });
}

export function useLocalizedData() {
  const { locale } = useI18n();
  const [, setVersion] = useState(0);

  useEffect(() => {
    const listener = () => setVersion((v) => v + 1);
    LISTENERS.add(listener);
    if (!BUNDLE_CACHE[locale]) {
      void preloadLocaleBundle(locale);
    }
    return () => {
      LISTENERS.delete(listener);
    };
  }, [locale]);

  const ready = isLocaleBundleReady(locale);
  const bundle = getLocalizedBundleSync(locale);

  const getHouseV2 = (id: number): HouseV2 => {
    const safe = Math.min(12, Math.max(1, Math.round(id || 1)));
    return bundle.housesV2[safe - 1] || HOUSES_V2[safe - 1];
  };

  const getDefinitiveGuide = (id: number): DefinitiveHouseGuide => {
    const safe = Math.min(12, Math.max(1, Math.round(id || 1)));
    return bundle.definitiveGuidesAll[String(safe)] || getDefinitiveGuidePt(safe);
  };

  return {
    locale,
    ready,
    bundle,
    ui: bundle.ui,
    home3d: bundle.home3d,
    housesV2: bundle.housesV2,
    lifeAreasV2: bundle.lifeAreasV2,
    housesShowcase: bundle.housesShowcase,
    realHousesData: bundle.realHousesData,
    atlas: bundle.atlas,
    cityDatabase: bundle.cityDatabase,
    focusMatrix: bundle.focusMatrix,
    dnaMatrix: bundle.dnaMatrix,
    modifiers: bundle.modifiers,
    houseThemes: bundle.houseThemes,
    baseHouseProfiles: bundle.baseHouseProfiles,
    storyHouseMetas: bundle.storyHouseMetas,
    houseResults: bundle.houseResults,
    houseMonths: bundle.houseMonths,
    definitiveGuides: bundle.definitiveGuides,
    getHouseV2,
    getDefinitiveGuide,
  };
}
