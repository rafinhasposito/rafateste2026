import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { isNatalProfileComplete } from "@/lib/profile";

export type SolarFocusId =
  | "dinheiro"
  | "trabalho"
  | "identidade"
  | "amor"
  | "saude"
  | "networking"
  | "rotina"
  | "espiritual";

export const FOCUS_ORDER: SolarFocusId[] = [
  "identidade",
  "dinheiro",
  "trabalho",
  "amor",
  "saude",
  "networking",
  "rotina",
  "espiritual",
];

export const FOCUS_SYMBOL_URLS: Record<SolarFocusId, string> = {
  dinheiro: "/v2-assets/focus-symbols/dinheiro.png",
  trabalho: "/v2-assets/focus-symbols/trabalho.png",
  identidade: "/v2-assets/focus-symbols/identidade.png",
  amor: "/v2-assets/focus-symbols/amor.png",
  saude: "/v2-assets/focus-symbols/saude.png",
  networking: "/v2-assets/focus-symbols/networking.png",
  rotina: "/v2-assets/focus-symbols/rotina.png",
  espiritual: "/v2-assets/focus-symbols/espiritual.png",
};

export const FOCUS_DOT_COLORS: Record<SolarFocusId, string> = {
  dinheiro: "#8C6429",
  trabalho: "#294A80",
  identidade: "#C9A227",
  amor: "#9E1953",
  saude: "#11753F",
  networking: "#5A288E",
  rotina: "#0D6B73",
  espiritual: "#343496",
};

export const FOCUS_TO_CONSULT: Record<SolarFocusId, { house: number; intent: string }> = {
  dinheiro: { house: 2, intent: "dinheiro" },
  trabalho: { house: 10, intent: "carreira" },
  identidade: { house: 1, intent: "protagonismo" },
  amor: { house: 7, intent: "amor" },
  saude: { house: 6, intent: "saude" },
  networking: { house: 11, intent: "conexoes" },
  rotina: { house: 6, intent: "saude" },
  espiritual: { house: 12, intent: "paz" },
};

export interface BirthdayMonthDay {
  month: number; // 1-12
  day: number;   // 1-31
}

export interface NatalSummary {
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  birthTime: string; // HH:MM
  birthCity: string;
  birthLat: number | null;
  birthLon: number | null;
  isComplete: boolean;
}

export interface SolarConsultationSummary {
  id: string;
  name: string;
  year: string;
  mode: string;
  goal: number | null;
  origin: string | null;
  houses_unlocked: number | null;
  unlocked_houses?: number[] | null;
  result: any;
  created_at: string;
  isLocalAudit?: boolean;
}

export interface UnlockedHouseEntry {
  houseId: number;
  consultationId: string;
  year: string;
  city: string | null;
  isPast: boolean;
  mode: string;
  isLocalAudit?: boolean;
}

export interface PassportYearEntry {
  year: number;
  city: string;
  houseId: number;
  returnDate?: string | null;
  consultationId?: string | null;
  source: "manual" | "audit" | "consultation";
}

export interface SolarCycleStatus {
  dayOfYear: number;
  totalDays: number;
  daysRemaining: number;
  progressPct: number;
  currentQuarter: 1 | 2 | 3 | 4;
  cycleStartYear: number;
  nextBirthdayYear: number;
  activeConsultation: SolarConsultationSummary | null;
  activeHouseId: number | null;
  activeCity: string | null;
  isConfirmedPassport: boolean;
}

export interface SolarIdentityState {
  /** 0 = visitante frio; 1 = sintonizou Foco ou Dia/Mês; 2 = perfil natal completo ou consultas salvas */
  level: 0 | 1 | 2;
  loadingIdentity: boolean;
  preferredFocus: SolarFocusId | null;
  recommendedHouseId: number;
  birthdayMonthDay: BirthdayMonthDay | null;
  daysUntilBirthday: number | null;
  nextBirthdayYear: number | null;
  natal: NatalSummary;
  consultations: SolarConsultationSummary[];
  officialPassportYears: Record<string, PassportYearEntry>;
  unlockedHousesMap: Record<number, UnlockedHouseEntry>;
  unlockedHouseIds: number[];
  cycleStatus: SolarCycleStatus | null;
  setQuickTune: (opts: { focus?: SolarFocusId | null; month?: number | null; day?: number | null }) => Promise<void>;
  setPreferredFocus: (focus: SolarFocusId) => Promise<void>;
  savePassportYear: (entry: PassportYearEntry) => Promise<void>;
  removePassportYear: (year: number) => Promise<void>;
  refreshIdentity: () => Promise<void>;
}

const LS_FOCUS_KEY = "ps_preferred_focus";
const LS_HOUSE_KEY = "ps_preferred_house";
const LS_BDAY_MD_KEY = "ps_birthday_md";
const LS_PASSPORT_KEY = "ps_official_passport_years";

function readLocalPassportYears(): Record<string, PassportYearEntry> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_PASSPORT_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") return parsed as Record<string, PassportYearEntry>;
  } catch {
    /* ignore */
  }
  return {};
}

function isValidFocus(val: unknown): val is SolarFocusId {
  return typeof val === "string" && FOCUS_ORDER.includes(val as SolarFocusId);
}

function parseMonthDayFromIso(iso: string | null | undefined): BirthdayMonthDay | null {
  if (!iso || typeof iso !== "string") return null;
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return { month, day };
  return null;
}

function parseMonthDayFromStorage(): BirthdayMonthDay | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LS_BDAY_MD_KEY);
    if (raw) {
      const [mm, dd] = raw.split("-").map(Number);
      if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) return { month: mm, day: dd };
    }
    const sessDate = sessionStorage.getItem("ps_natal_date");
    const parsedSess = parseMonthDayFromIso(sessDate);
    if (parsedSess) return parsedSess;
    const draftRaw = localStorage.getItem("ps_free_audit_draft");
    if (draftRaw) {
      const parsed = JSON.parse(draftRaw);
      const fromDraft = parseMonthDayFromIso(parsed?.birthDate || parsed?.birthdate);
      if (fromDraft) return fromDraft;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function readLocalFocus(): SolarFocusId | null {
  if (typeof window === "undefined") return null;
  try {
    const fromLs = localStorage.getItem(LS_FOCUS_KEY);
    if (isValidFocus(fromLs)) return fromLs;
  } catch {
    /* ignore */
  }
  return null;
}

function computeBirthdayCycleMath(md: BirthdayMonthDay | null): {
  daysUntilBirthday: number | null;
  nextBirthdayYear: number | null;
  dayOfYear: number;
  totalDays: number;
  progressPct: number;
  currentQuarter: 1 | 2 | 3 | 4;
  cycleStartYear: number;
} | null {
  if (!md) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const thisYearBday = new Date(now.getFullYear(), md.month - 1, md.day);

  let lastBday: Date;
  let nextBday: Date;
  if (today >= thisYearBday) {
    lastBday = thisYearBday;
    nextBday = new Date(now.getFullYear() + 1, md.month - 1, md.day);
  } else {
    lastBday = new Date(now.getFullYear() - 1, md.month - 1, md.day);
    nextBday = thisYearBday;
  }

  const msPerDay = 86_400_000;
  const totalDays = Math.max(365, Math.round((nextBday.getTime() - lastBday.getTime()) / msPerDay));
  const elapsed = Math.max(0, Math.round((today.getTime() - lastBday.getTime()) / msPerDay));
  const daysUntilBirthday = Math.max(0, Math.round((nextBday.getTime() - today.getTime()) / msPerDay));
  const dayOfYear = Math.min(totalDays, Math.max(1, elapsed + 1));
  const progressPct = Math.min(100, Math.max(1, Math.round((dayOfYear / totalDays) * 100)));
  const currentQuarter = (Math.min(4, Math.floor((dayOfYear - 1) / (totalDays / 4)) + 1)) as 1 | 2 | 3 | 4;

  return {
    daysUntilBirthday,
    nextBirthdayYear: nextBday.getFullYear(),
    dayOfYear,
    totalDays,
    progressPct,
    currentQuarter,
    cycleStartYear: lastBday.getFullYear(),
  };
}

function extractCityFromRow(row: SolarConsultationSummary): string | null {
  const res = row.result;
  if (typeof res?.city === "string" && res.city.trim()) return res.city.trim();
  if (typeof res?.selected_city === "string" && res.selected_city.trim()) return res.selected_city.trim();
  if (typeof res?.destination?.city === "string" && res.destination.city.trim()) return res.destination.city.trim();
  if (Array.isArray(res?.cities) && res.cities[0]?.name) return String(res.cities[0].name);
  if (Array.isArray(res?.recommendations) && res.recommendations[0]?.city) return String(res.recommendations[0].city);
  if (typeof row.origin === "string" && row.origin.trim()) return row.origin.trim();
  return null;
}

function extractHousesFromRow(row: SolarConsultationSummary): number[] {
  const found = new Set<number>();
  const add = (n: unknown) => {
    const num = Number(n);
    if (Number.isInteger(num) && num >= 1 && num <= 12) found.add(num);
  };
  add(row.goal);
  add(row.result?.house?.id);
  add(row.result?.house_number);
  add(row.result?.house);
  if (Array.isArray(row.unlocked_houses)) row.unlocked_houses.forEach(add);
  if (Array.isArray(row.result?.unlocked_houses_list)) row.result.unlocked_houses_list.forEach(add);
  if (row.result?.full_map_unlocked || (row.houses_unlocked && row.houses_unlocked >= 12)) {
    for (let i = 1; i <= 12; i++) found.add(i);
  }
  return Array.from(found);
}

function readLocalAuditFallback(): SolarConsultationSummary | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      localStorage.getItem("ps_free_audit_last_result") ||
      sessionStorage.getItem("ps_free_audit_last_result");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const houseId = Number(parsed?.house?.id || parsed?.house_number || parsed?.goal);
    if (!houseId || houseId < 1 || houseId > 12) return null;
    return {
      id: "local-free-audit",
      name: String(parsed?.userName || parsed?.name || ""),
      year: String(parsed?.year || new Date().getFullYear() - 1),
      mode: "past_audit",
      goal: houseId,
      origin: parsed?.city || parsed?.birthCity || null,
      houses_unlocked: 1,
      unlocked_houses: [houseId],
      result: parsed,
      created_at: parsed?.created_at || new Date().toISOString(),
      isLocalAudit: true,
    };
  } catch {
    return null;
  }
}

const SolarIdentityContext = createContext<SolarIdentityState | null>(null);

export const SolarIdentityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const [loadingIdentity, setLoadingIdentity] = useState(false);
  const [preferredFocus, setPreferredFocusState] = useState<SolarFocusId | null>(() => readLocalFocus());
  const [birthdayMonthDay, setBirthdayMonthDay] = useState<BirthdayMonthDay | null>(() => parseMonthDayFromStorage());
  const [natal, setNatal] = useState<NatalSummary>({
    fullName: "",
    birthDate: "",
    birthTime: "",
    birthCity: "",
    birthLat: null,
    birthLon: null,
    isComplete: false,
  });
  const [consultations, setConsultations] = useState<SolarConsultationSummary[]>([]);
  const [officialPassportYears, setOfficialPassportYears] = useState<Record<string, PassportYearEntry>>(() =>
    readLocalPassportYears()
  );

  // Sync user_metadata.preferred_focus & solar_passport_years when auth loads
  useEffect(() => {
    const metaFocus = user?.user_metadata?.preferred_focus;
    if (isValidFocus(metaFocus)) {
      setPreferredFocusState(metaFocus);
      try {
        localStorage.setItem(LS_FOCUS_KEY, metaFocus);
        localStorage.setItem(LS_HOUSE_KEY, String(FOCUS_TO_CONSULT[metaFocus].house));
      } catch {
        /* ignore */
      }
    }
    const metaPassport = user?.user_metadata?.solar_passport_years;
    if (metaPassport && typeof metaPassport === "object") {
      setOfficialPassportYears((prev) => {
        const merged = { ...prev, ...(metaPassport as Record<string, PassportYearEntry>) };
        try {
          localStorage.setItem(LS_PASSPORT_KEY, JSON.stringify(merged));
        } catch {
          /* ignore */
        }
        return merged;
      });
    }
  }, [user?.user_metadata?.preferred_focus, user?.user_metadata?.solar_passport_years]);

  const loadIdentity = useCallback(async () => {
    const localAudit = readLocalAuditFallback();

    if (!user) {
      setNatal({
        fullName: "",
        birthDate: "",
        birthTime: "",
        birthCity: "",
        birthLat: null,
        birthLon: null,
        isComplete: false,
      });
      setConsultations(localAudit ? [localAudit] : []);
      return;
    }

    setLoadingIdentity(true);
    try {
      const [{ data: prof }, { data: rows }] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name, birth_date, birth_time, birth_city, birth_lat, birth_lon")
          .eq("user_id", user.id)
          .maybeSingle(),
        supabase
          .from("consultations")
          .select("id, name, year, mode, goal, origin, houses_unlocked, unlocked_houses, result, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(30),
      ]);

      const nextNatal: NatalSummary = {
        fullName: prof?.full_name || profile?.display_name || "",
        birthDate: prof?.birth_date || "",
        birthTime: prof?.birth_time ? String(prof.birth_time).slice(0, 5) : "",
        birthCity: prof?.birth_city || "",
        birthLat: prof?.birth_lat != null ? Number(prof.birth_lat) : null,
        birthLon: prof?.birth_lon != null ? Number(prof.birth_lon) : null,
        isComplete: isNatalProfileComplete(prof),
      };
      setNatal(nextNatal);

      const parsedBday = parseMonthDayFromIso(nextNatal.birthDate);
      if (parsedBday) {
        setBirthdayMonthDay(parsedBday);
        try {
          const pad = (n: number) => String(n).padStart(2, "0");
          localStorage.setItem(LS_BDAY_MD_KEY, `${pad(parsedBday.month)}-${pad(parsedBday.day)}`);
        } catch {
          /* ignore */
        }
      }

      const dbRows = (rows || []) as SolarConsultationSummary[];
      if (dbRows.length > 0) {
        setConsultations(dbRows);
      } else if (localAudit) {
        setConsultations([localAudit]);
      } else {
        setConsultations([]);
      }
    } catch {
      if (localAudit) setConsultations([localAudit]);
    } finally {
      setLoadingIdentity(false);
    }
  }, [user, profile?.display_name]);

  useEffect(() => {
    void loadIdentity();
  }, [loadIdentity]);

  // Listen for cross-tab or same-tab identity updates (e.g. AccountV2 saving focus/birth data)
  useEffect(() => {
    const onCustomRefresh = () => {
      const lsFocus = readLocalFocus();
      if (lsFocus) setPreferredFocusState(lsFocus);
      const lsMd = parseMonthDayFromStorage();
      if (lsMd) setBirthdayMonthDay(lsMd);
      void loadIdentity();
    };
    window.addEventListener("ps:identity-updated", onCustomRefresh);
    return () => window.removeEventListener("ps:identity-updated", onCustomRefresh);
  }, [loadIdentity]);

  const setQuickTune = useCallback(
    async (opts: { focus?: SolarFocusId | null; month?: number | null; day?: number | null }) => {
      if (opts.focus && isValidFocus(opts.focus)) {
        setPreferredFocusState(opts.focus);
        try {
          localStorage.setItem(LS_FOCUS_KEY, opts.focus);
          localStorage.setItem(LS_HOUSE_KEY, String(FOCUS_TO_CONSULT[opts.focus].house));
        } catch {
          /* ignore */
        }
        if (user) {
          try {
            await supabase.auth.updateUser({ data: { preferred_focus: opts.focus } });
          } catch {
            /* ignore */
          }
        }
      }
      if (opts.month && opts.day && opts.month >= 1 && opts.month <= 12 && opts.day >= 1 && opts.day <= 31) {
        const nextMd = { month: opts.month, day: opts.day };
        setBirthdayMonthDay(nextMd);
        try {
          const pad = (n: number) => String(n).padStart(2, "0");
          localStorage.setItem(LS_BDAY_MD_KEY, `${pad(nextMd.month)}-${pad(nextMd.day)}`);
        } catch {
          /* ignore */
        }
      }
    },
    [user]
  );

  const setPreferredFocus = useCallback(
    async (focus: SolarFocusId) => {
      await setQuickTune({ focus });
    },
    [setQuickTune]
  );

  const savePassportYear = useCallback(
    async (entry: PassportYearEntry) => {
      const key = String(entry.year);
      let nextMap: Record<string, PassportYearEntry> = {};
      setOfficialPassportYears((prev) => {
        nextMap = { ...prev, [key]: entry };
        try {
          localStorage.setItem(LS_PASSPORT_KEY, JSON.stringify(nextMap));
        } catch {
          /* ignore */
        }
        return nextMap;
      });
      if (user) {
        try {
          const existingMeta =
            (user.user_metadata?.solar_passport_years as Record<string, PassportYearEntry> | undefined) || {};
          await supabase.auth.updateUser({
            data: { solar_passport_years: { ...existingMeta, [key]: entry } },
          });
        } catch {
          /* localStorage fallback already persisted */
        }
      }
    },
    [user]
  );

  const removePassportYear = useCallback(
    async (year: number) => {
      const key = String(year);
      setOfficialPassportYears((prev) => {
        const copy = { ...prev };
        delete copy[key];
        try {
          localStorage.setItem(LS_PASSPORT_KEY, JSON.stringify(copy));
        } catch {
          /* ignore */
        }
        return copy;
      });
      if (user) {
        try {
          const existingMeta = {
            ...((user.user_metadata?.solar_passport_years as Record<string, PassportYearEntry> | undefined) || {}),
          };
          delete existingMeta[key];
          await supabase.auth.updateUser({ data: { solar_passport_years: existingMeta } });
        } catch {
          /* ignore */
        }
      }
    },
    [user]
  );

  const value = useMemo<SolarIdentityState>(() => {
    const recommendedHouseId = preferredFocus ? FOCUS_TO_CONSULT[preferredFocus].house : 1;

    // Build unlockedHousesMap across all saved consultations (newest wins per house)
    const unlockedHousesMap: Record<number, UnlockedHouseEntry> = {};
    const nowYear = new Date().getFullYear();

    for (const row of consultations) {
      const houses = extractHousesFromRow(row);
      const city = extractCityFromRow(row);
      const yearNum = Number(row.year);
      const isPast = row.mode === "past_audit" || (Number.isFinite(yearNum) && yearNum < nowYear);

      for (const hId of houses) {
        if (!unlockedHousesMap[hId]) {
          unlockedHousesMap[hId] = {
            houseId: hId,
            consultationId: row.id,
            year: String(row.year || nowYear),
            city,
            isPast,
            mode: row.mode || "house",
            isLocalAudit: row.isLocalAudit,
          };
        }
      }
    }

    // Also include houses registered in officialPassportYears
    for (const entry of Object.values(officialPassportYears)) {
      if (entry && entry.houseId >= 1 && entry.houseId <= 12 && !unlockedHousesMap[entry.houseId]) {
        unlockedHousesMap[entry.houseId] = {
          houseId: entry.houseId,
          consultationId: entry.consultationId || `passport-${entry.year}`,
          year: String(entry.year),
          city: entry.city,
          isPast: entry.year < nowYear,
          mode: entry.source,
          isLocalAudit: !entry.consultationId,
        };
      }
    }

    const unlockedHouseIds = Object.keys(unlockedHousesMap)
      .map(Number)
      .sort((a, b) => a - b);

    const bdayMath = computeBirthdayCycleMath(birthdayMonthDay);

    // Prioritize explicitly confirmed passport entry for current cycleStartYear
    const targetCycleYear = bdayMath ? String(bdayMath.cycleStartYear) : String(nowYear);
    const officialCurrent = officialPassportYears[targetCycleYear] || null;

    let activeConsultation: SolarConsultationSummary | null = null;
    if (consultations.length > 0) {
      if (officialCurrent?.consultationId) {
        activeConsultation = consultations.find((c) => c.id === officialCurrent.consultationId) || null;
      }
      if (!activeConsultation) {
        activeConsultation =
          consultations.find((c) => String(c.year) === targetCycleYear) || null;
      }
    }

    const activeHouseId = officialCurrent
      ? officialCurrent.houseId
      : activeConsultation
        ? extractHousesFromRow(activeConsultation)[0] ?? null
        : null;
    const activeCity = officialCurrent
      ? officialCurrent.city
      : activeConsultation
        ? extractCityFromRow(activeConsultation)
        : null;

    const cycleStatus: SolarCycleStatus | null = bdayMath
      ? {
          dayOfYear: bdayMath.dayOfYear,
          totalDays: bdayMath.totalDays,
          daysRemaining: bdayMath.daysUntilBirthday ?? 0,
          progressPct: bdayMath.progressPct,
          currentQuarter: bdayMath.currentQuarter,
          cycleStartYear: bdayMath.cycleStartYear,
          nextBirthdayYear: bdayMath.nextBirthdayYear ?? nowYear + 1,
          activeConsultation,
          activeHouseId,
          activeCity,
          isConfirmedPassport: Boolean(officialCurrent),
        }
      : null;

    const level: 0 | 1 | 2 =
      natal.isComplete || consultations.length > 0 || Object.keys(officialPassportYears).length > 0
        ? 2
        : preferredFocus || birthdayMonthDay
          ? 1
          : 0;

    return {
      level,
      loadingIdentity,
      preferredFocus,
      recommendedHouseId,
      birthdayMonthDay,
      daysUntilBirthday: bdayMath?.daysUntilBirthday ?? null,
      nextBirthdayYear: bdayMath?.nextBirthdayYear ?? null,
      natal,
      consultations,
      officialPassportYears,
      unlockedHousesMap,
      unlockedHouseIds,
      cycleStatus,
      setQuickTune,
      setPreferredFocus,
      savePassportYear,
      removePassportYear,
      refreshIdentity: loadIdentity,
    };
  }, [
    preferredFocus,
    birthdayMonthDay,
    natal,
    consultations,
    officialPassportYears,
    loadingIdentity,
    setQuickTune,
    setPreferredFocus,
    savePassportYear,
    removePassportYear,
    loadIdentity,
  ]);

  return <SolarIdentityContext.Provider value={value}>{children}</SolarIdentityContext.Provider>;
};

export function useSolarIdentity(): SolarIdentityState {
  const ctx = useContext(SolarIdentityContext);
  if (!ctx) {
    return {
      level: 0,
      loadingIdentity: false,
      preferredFocus: null,
      recommendedHouseId: 1,
      birthdayMonthDay: null,
      daysUntilBirthday: null,
      nextBirthdayYear: null,
      natal: {
        fullName: "",
        birthDate: "",
        birthTime: "",
        birthCity: "",
        birthLat: null,
        birthLon: null,
        isComplete: false,
      },
      consultations: [],
      officialPassportYears: {},
      unlockedHousesMap: {},
      unlockedHouseIds: [],
      cycleStatus: null,
      setQuickTune: async () => {},
      setPreferredFocus: async () => {},
      savePassportYear: async () => {},
      removePassportYear: async () => {},
      refreshIdentity: async () => {},
    };
  }
  return ctx;
}
