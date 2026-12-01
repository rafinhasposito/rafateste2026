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
  return data ? mergeWithBase(PT_BUNDLE, data) : PT_BUNDLE;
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
