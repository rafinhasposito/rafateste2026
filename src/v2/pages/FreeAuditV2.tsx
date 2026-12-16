import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, DollarSign, Heart, RotateCcw, ShieldAlert, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import CityAutocomplete, { resolveCitySingle, type CityCoords } from "@/components/CityAutocomplete";
import { supabase } from "@/integrations/supabase/client";
import { API_URL, getCurrentSolarYear, getNextBirthdayYear, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { prewarmSolarApi } from "@/lib/pastAuditClient";
import { trackLead } from "@/lib/tracking";
import { saveConsultation } from "@/lib/consultations";
import { FOCUS_AREA_METADATA, buildHouseAllFocuses } from "@/lib/consultationUnlocks";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import { getDateLocaleTag, translateCity, translatePlaceDisplay, translateSign } from "@/lib/astroI18n";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { AFFINITY_MATRIX_V2, getHouseV2 as getHouseV2Default, type HouseV2 } from "../data/housesV2";
import { PAST_AUDIT_UI, getPastHouseDiagnostic } from "../data/pastAuditCopy";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarLoadingOrb } from "../components/SolarMotion";
import Pipeline from "../components/reactbits/Pipeline";
import "../v2.css";

const FREE_AUDIT_STORAGE_KEY = "ps_v2_free_audit_result_v1";
const PENDING_FREE_AUDIT_KEY = "ps_v2_pending_free_audit_v1";

interface FreeAuditStored {
  houseId: number;
  pastYear: string;
  nextYear: string;
  cityDisplay: string;
  cityShort: string;
  sign: string;
  userName: string;
  birthDate: string;
  birthTime: string;
  birthCity: string;
  usedApproximateTime: boolean;
  pastLat?: number | null;
  pastLon?: number | null;
  returnDate?: string | null;
  returnTimeUtc?: string | null;
  ascendant?: string | null;
  savedId?: string;
}

interface PendingFreeAuditDraft {
  name: string;
  birthDate: string;
  birthTime: string;
  noTime: boolean;
  birthCity: string;
  birthCoords?: CityCoords;
  pastCity: string;
  pastCoords?: CityCoords;
  sameCity: boolean;
}

const SIGNS: [string, number, number][] = [
  ["Capricórnio", 1, 19], ["Aquário", 2, 18], ["Peixes", 3, 20], ["Áries", 4, 19],
  ["Touro", 5, 20], ["Gêmeos", 6, 20], ["Câncer", 7, 22], ["Leão", 8, 22],
  ["Virgem", 9, 22], ["Libra", 10, 22], ["Escorpião", 11, 21], ["Sagitário", 12, 21], ["Capricórnio", 12, 31]
];

function getSolarSign(isoDate: string): string {
  if (!isoDate || !isoDate.includes("-")) return "";
  const [, mm, dd] = isoDate.split("-").map(Number);
  for (const [name, m, d] of SIGNS) {
    if (mm < m || (mm === m && dd <= d)) return name;
  }
  return "Capricórnio";
}

function formatLocalizedDate(iso: string, localeTag: string) {
  if (!iso || !iso.includes("-")) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString(localeTag);
}

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789°·";

function ScrambleValue({ text, delayMs = 0 }: { text: string; delayMs?: number }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!text) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setShown(text);
      return;
    }
    let frameId = 0;
    let timerId = 0;
    const totalMs = 780;
    timerId = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / totalMs);
        const lockedCount = Math.floor(progress * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (i < lockedCount || ch === " " || ch === "," || ch === ":" || ch === "(" || ch === ")" || ch === "·") {
            out += ch;
          } else {
            out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
          }
        }
        setShown(out);
        if (progress < 1) {
          frameId = window.requestAnimationFrame(tick);
        } else {
          setShown(text);
        }
      };
      frameId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timerId);
      window.cancelAnimationFrame(frameId);
    };
  }, [text, delayMs]);

  return <span>{shown}</span>;
}

export default function FreeAuditV2({ guestMode = true }: { guestMode?: boolean }) {
  const { user, profile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { locale, ui, focusMatrix, getHouseV2 } = useLocalizedData();
  const fa = ui.freeAudit;
  const dateTag = getDateLocaleTag(locale);
  const availableCredits = profile?.credits ?? 0;
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const autorunTriggeredRef = useRef(false);

  const [name, setName] = useState(
    () => profile?.full_name || profile?.display_name || (!user ? sessionStorage.getItem("ps_natal_name") || "" : "")
  );
  const [birthDate, setBirthDate] = useState(
    () => profile?.birth_date || (!user ? sessionStorage.getItem("ps_natal_date") || "" : "")
  );
  const [birthTime, setBirthTime] = useState(() => {
    const t = (profile?.birth_time ? String(profile.birth_time).slice(0, 5) : "") || (!user ? sessionStorage.getItem("ps_natal_time") || "" : "");
    return t && t !== "12:00" ? t : "";
  });
  const [noTime, setNoTime] = useState(() => !profile?.birth_time && sessionStorage.getItem("ps_natal_unknown_time") === "1");
  const [birthCity, setBirthCity] = useState(
    () => profile?.birth_city || (!user ? sessionStorage.getItem("ps_natal_place") || "" : "")
  );
  const [birthCoords, setBirthCoords] = useState<CityCoords | undefined>(() => {
    if (profile?.birth_lat && profile?.birth_lon) {
      return { lat: Number(profile.birth_lat), lon: Number(profile.birth_lon) };
    }
    try {
      const raw = sessionStorage.getItem("ps_free_audit_draft_birth_coords");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.lat === "number" && typeof parsed?.lon === "number") return parsed;
      }
    } catch { /* ignore */ }
    return undefined;
  });
  const [editingNatal, setEditingNatal] = useState(() => {
    try {
      if (sessionStorage.getItem("ps_free_audit_draft_editing_natal") === "1") return true;
    } catch { /* ignore */ }
    const hasDate = Boolean(profile?.birth_date || (!user && sessionStorage.getItem("ps_natal_date")));
    const hasCity = Boolean(profile?.birth_city || (!user && sessionStorage.getItem("ps_natal_place")));
    return !(hasDate && hasCity);
  });
  const profileHydratedSigRef = useRef<string | null>(null);
  const auditVideoRef = useRef<HTMLVideoElement | null>(null);
  const [auditVideoStarted, setAuditVideoStarted] = useState(false);

  const startAuditFilm = () => {
    const vid = auditVideoRef.current;
    if (!vid) return;
    vid.muted = false;
    vid.currentTime = 0;
    setAuditVideoStarted(true);
    vid.play().catch(() => {
      vid.muted = true;
      vid.play().catch(() => {});
    });
  };
  const [pastCity, setPastCity] = useState(() => {
    try { return sessionStorage.getItem("ps_free_audit_draft_past_city") || ""; } catch { return ""; }
  });
  const [pastCoords, setPastCoords] = useState<CityCoords | undefined>(() => {
    try {
      const raw = sessionStorage.getItem("ps_free_audit_draft_past_coords");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.lat === "number" && typeof parsed?.lon === "number") return parsed;
      }
    } catch { /* ignore */ }
    return undefined;
  });
  const [sameCity, setSameCity] = useState(() => {
    try { return sessionStorage.getItem("ps_free_audit_draft_same_city") === "1"; } catch { return false; }
  });

  // Preserva campos preenchidos ao alternar idioma (/consulta-gratis <-> /en/consulta-gratis)
  useEffect(() => {
    try {
      if (!user) {
        if (name) sessionStorage.setItem("ps_natal_name", name);
        else sessionStorage.removeItem("ps_natal_name");
        if (birthDate) sessionStorage.setItem("ps_natal_date", birthDate);
        else sessionStorage.removeItem("ps_natal_date");
        if (birthTime) sessionStorage.setItem("ps_natal_time", birthTime);
        else sessionStorage.removeItem("ps_natal_time");
        sessionStorage.setItem("ps_natal_unknown_time", noTime ? "1" : "0");
        if (birthCity) sessionStorage.setItem("ps_natal_place", birthCity);
        else sessionStorage.removeItem("ps_natal_place");
      }
      if (birthCoords) sessionStorage.setItem("ps_free_audit_draft_birth_coords", JSON.stringify(birthCoords));
      else sessionStorage.removeItem("ps_free_audit_draft_birth_coords");
      if (pastCity) sessionStorage.setItem("ps_free_audit_draft_past_city", pastCity);
      else sessionStorage.removeItem("ps_free_audit_draft_past_city");
      if (pastCoords) sessionStorage.setItem("ps_free_audit_draft_past_coords", JSON.stringify(pastCoords));
      else sessionStorage.removeItem("ps_free_audit_draft_past_coords");
      sessionStorage.setItem("ps_free_audit_draft_same_city", sameCity ? "1" : "0");
      sessionStorage.setItem("ps_free_audit_draft_editing_natal", editingNatal ? "1" : "0");
    } catch { /* ignore */ }
  }, [user, name, birthDate, birthTime, noTime, birthCity, birthCoords, pastCity, pastCoords, sameCity, editingNatal]);

  const [loading, setLoading] = useState(false);
  const [checkingAccountLock, setCheckingAccountLock] = useState(false);
  const [lockedByAccount, setLockedByAccount] = useState(false);
  const [savingFree, setSavingFree] = useState(false);
  const [cipherText, setCipherText] = useState("CALCULANDO");
  const [error, setError] = useState("");
  const [proofAnswers, setProofAnswers] = useState<Record<number, "yes" | "no">>({});
  const [proofStep, setProofStep] = useState<number>(0);
  const [result, setResult] = useState<{
    house: HouseV2;
    pastYear: string;
    nextYear: string;
    cityDisplay: string;
    cityShort: string;
    sign: string;
    userName: string;
    birthDate: string;
    birthTime: string;
    birthCity: string;
    usedApproximateTime: boolean;
    pastLat?: number | null;
    pastLon?: number | null;
    returnDate?: string | null;
    returnTimeUtc?: string | null;
    ascendant?: string | null;
    savedId?: string;
  } | null>(() => {
    try {
      const raw = sessionStorage.getItem(FREE_AUDIT_STORAGE_KEY);
      if (!raw) return null;
      const p = JSON.parse(raw) as FreeAuditStored;
      if (!p?.houseId || !p?.cityDisplay) return null;
      return { ...p, house: getHouseV2Default(p.houseId) };
    } catch {
      return null;
    }
  });

  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useEffect(() => {
    if (!profile) return;
    const profName = profile.full_name?.trim() || profile.display_name?.trim() || "";
    const profDate = profile.birth_date || "";
    const profTime = profile.birth_time ? String(profile.birth_time).slice(0, 5) : "";
    const profCity = profile.birth_city?.trim() || "";
    const sig = `${user?.id || ""}|${profName}|${profDate}|${profTime}|${profCity}`;
    if (profileHydratedSigRef.current === sig) return;
    profileHydratedSigRef.current = sig;

    if (profName) setName(profName);
    if (profDate) setBirthDate(profDate);
    if (profTime && profTime !== "12:00") {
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
  }, [profile, user?.id]);

  useEffect(() => {
    prewarmSolarApi();
  }, []);

  useEffect(() => {
    document.title = fa.pageTitle;
  }, [fa.pageTitle]);

  useEffect(() => {
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const persistResultToSession = (item: NonNullable<typeof result>) => {
    try {
      sessionStorage.setItem(
        FREE_AUDIT_STORAGE_KEY,
        JSON.stringify({
          houseId: item.house.id,
          pastYear: item.pastYear,
          nextYear: item.nextYear,
          cityDisplay: item.cityDisplay,
          cityShort: item.cityShort,
          sign: item.sign,
          userName: item.userName,
          birthDate: item.birthDate,
          birthTime: item.birthTime,
          birthCity: item.birthCity,
          usedApproximateTime: item.usedApproximateTime,
          pastLat: item.pastLat ?? null,
          pastLon: item.pastLon ?? null,
          returnDate: item.returnDate ?? null,
          returnTimeUtc: item.returnTimeUtc ?? null,
          ascendant: item.ascendant ?? null,
          savedId: item.savedId
        } satisfies FreeAuditStored)
      );
    } catch { /* ignore */ }
  };

  const persistFreeAuditToSupabase = useCallback(async (
    targetUserId: string,
    item: NonNullable<typeof result>,
    silent = false
  ): Promise<string | null> => {
    setSavingFree(true);
    try {
      const freePayload = {
        house: item.house.id,
        chosen_city: item.cityDisplay,
        sun_sign: item.sign,
        past_lat: item.pastLat ?? null,
        past_lon: item.pastLon ?? null,
        return_date: item.returnDate ?? null,
        return_time_utc: item.returnTimeUtc ?? null,
        ascendant: item.ascendant ?? null,
        free_past_audit: true,
        all_focuses_unlocked: true,
        unlocked_houses_list: [item.house.id],
        unlocked_focuses: buildHouseAllFocuses(undefined, item.house.id)
      };
      const savedId = await saveConsultation({
        id: crypto.randomUUID(),
        userId: targetUserId,
        name: item.userName,
        birthdate: item.birthDate,
        birthtime: item.birthTime,
        birth_place: item.birthCity,
        year: item.pastYear,
        mode: "passado",
        goal: item.house.id,
        origin: item.cityDisplay,
        result: freePayload,
        houses_unlocked: 1,
        unlocked_houses: [item.house.id]
      });
      if (savedId) {
        const updated = { ...item, savedId };
        setResult(updated);
        persistResultToSession(updated);
        if (!silent) toast.success(fa.toastSaved);
      }
      return savedId;
    } finally {
      setSavingFree(false);
    }
  }, [fa.toastSaved]);

  const handleSaveFreeResult = async () => {
    if (!result) return;
    if (!user) {
      navigate(`/entrar?returnTo=${encodeURIComponent("/consulta-gratis?autosave=1")}`);
      return;
    }
    if (result.savedId) return;
    await persistFreeAuditToSupabase(user.id, result, false);
  };

  useEffect(() => {
    if (user && result && !result.savedId && searchParams.get("autosave") === "1") {
      searchParams.delete("autosave");
      setSearchParams(searchParams, { replace: true });
      void handleSaveFreeResult();
    }
  }, [user, result, searchParams]);

  useEffect(() => {
    if (!loading) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const words = ["SWISS EPHEMERIS", "SOLAR RETURN", "ORBITA 365D"];
    let step = 0;
    const id = window.setInterval(() => {
      const w = words[Math.floor(step / 12) % words.length];
      setCipherText(w.split("").map((c) => (c === " " ? " " : chars[Math.floor(Math.random() * chars.length)])).join(""));
      step++;
    }, 65);
    return () => window.clearInterval(id);
  }, [loading]);

  const sign = getSolarSign(birthDate);

  async function resolveFallback(raw: string): Promise<{ display: string; coords: CityCoords } | null> {
    return resolveCitySingle(raw);
  }

  const executeFreeAudit = useCallback(async (draft: PendingFreeAuditDraft) => {
    setError("");
    setLoading(true);
    try {
      let resolvedBirthCoords = draft.birthCoords;
      if (!resolvedBirthCoords && draft.birthCity.trim()) {
        const bfb = await resolveFallback(draft.birthCity.trim());
        if (bfb) resolvedBirthCoords = bfb.coords;
      }

      const targetCityRaw = draft.sameCity ? draft.birthCity : draft.pastCity;
      let resolvedPastCoords = draft.sameCity ? resolvedBirthCoords : draft.pastCoords;
      let resolvedPastDisplay = targetCityRaw.trim();

      if (!resolvedPastCoords) {
        const fb = await resolveFallback(resolvedPastDisplay);
        if (fb) {
          resolvedPastCoords = fb.coords;
          resolvedPastDisplay = fb.display;
        }
      }
      if (!resolvedPastCoords) {
        throw new Error(fa.errSelectPastCity);
      }

      const cleanName = draft.name.trim() || fa.travelerDefault;
      const safeTime = normalizeBirthTime(draft.noTime ? "12:00" : draft.birthTime || "12:00") || "12:00";
      const [yyyy, mm, dd] = draft.birthDate.split("-");
      const dob = `${dd}/${mm}/${yyyy}`;
      const pastYear = getCurrentSolarYear(draft.birthDate);
      const nextYear = getNextBirthdayYear(draft.birthDate);

      // Só grava ps_natal_* no sessionStorage para visitantes ou contas sem perfil salvo (nunca sobrescreve o perfil oficial com um teste de outra pessoa)
      const hasOfficialProfile = Boolean(user && (profile?.full_name || profile?.birth_date || profile?.birth_city));
      if (!hasOfficialProfile) {
        try {
          sessionStorage.setItem("ps_natal_name", cleanName);
          sessionStorage.setItem("ps_natal_date", draft.birthDate);
          sessionStorage.setItem("ps_natal_time", safeTime);
          sessionStorage.setItem("ps_natal_place", draft.birthCity.trim());
          sessionStorage.setItem("ps_natal_unknown_time", draft.noTime ? "1" : "0");
        } catch { /* ignore */ }
      }

      // APENAS pastYear (ZERO spoiler do próximo aniversário!)
      const res = await fetch(`${API_URL}/audit_past`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          place_of_birth: draft.birthCity.trim(),
          ...(resolvedBirthCoords ? { natal_lat: resolvedBirthCoords.lat, natal_lon: resolvedBirthCoords.lon } : {}),
          dob,
          time: safeTime,
          past_city: resolvedPastDisplay,
          past_lat: resolvedPastCoords.lat,
          past_lon: resolvedPastCoords.lon,
          target_year: Number(pastYear)
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || fa.errCalcFailed);

      const rawHouseNum = Number(data?.house || data?.sun_house);
      if (!Number.isFinite(rawHouseNum) || rawHouseNum < 1 || rawHouseNum > 12) {
        throw new Error(fa.errIncomplete);
      }

      const houseId = Math.trunc(rawHouseNum);
      const house = getHouseV2(houseId);
      const cityShort = resolvedPastDisplay.split(",")[0].trim() || resolvedPastDisplay;
      const usedApproximateTime = Boolean(draft.noTime || !draft.birthTime.trim());
      setCipherText(`${ui.common.houseUpper} ${house.code} · ${house.cover}`);
      await new Promise((r) => setTimeout(r, 320));

      const nextResult: NonNullable<typeof result> = {
        house,
        pastYear,
        nextYear,
        cityDisplay: resolvedPastDisplay,
        cityShort,
        sign: data?.sun_sign || getSolarSign(draft.birthDate),
        userName: cleanName,
        birthDate: draft.birthDate,
        birthTime: safeTime,
        birthCity: draft.birthCity.trim(),
        usedApproximateTime,
        pastLat: resolvedPastCoords.lat,
        pastLon: resolvedPastCoords.lon,
        returnDate: data?.return_date || null,
        returnTimeUtc: data?.return_time_utc || null,
        ascendant: data?.ascendant || data?.sr_ascendant || null
      };

      setProofAnswers({});
      setProofStep(0);
      persistResultToSession(nextResult);
      try {
        localStorage.setItem(
          "ps_free_audit_last_result",
          JSON.stringify({
            house: { id: nextResult.house.id },
            year: nextResult.pastYear,
            city: nextResult.cityDisplay,
            userName: nextResult.userName,
            created_at: new Date().toISOString(),
          })
        );
        if (nextResult.birthDate && /^\d{4}-\d{2}-\d{2}/.test(nextResult.birthDate)) {
          localStorage.setItem("ps_birthday_md", nextResult.birthDate.slice(5, 10));
        }
        window.dispatchEvent(new Event("ps:identity-updated"));
      } catch { /* ignore */ }
      trackLead({ houseId: nextResult.house.id, city: nextResult.cityShort, source: "free_past_audit" });
      setResult(nextResult);
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Opção A: auto-salva imediatamente na conta autenticada e aplica trava de 1 consulta grátis
      if (user) {
        if (!isAdmin) setLockedByAccount(true);
        void persistFreeAuditToSupabase(user.id, nextResult, true);
      }
    } catch (err: any) {
      setError(err?.message || fa.errConnect);
    } finally {
      setLoading(false);
    }
  }, [fa.errCalcFailed, fa.errConnect, fa.errIncomplete, fa.errSelectPastCity, fa.travelerDefault, getHouseV2, isAdmin, persistFreeAuditToSupabase, ui.common.houseUpper, user]);

  // Opção A: ao carregar com conta autenticada, checa se já usou a 1 consulta grátis em Supabase
  useEffect(() => {
    if (!user) {
      setLockedByAccount(false);
      return;
    }
    let cancelled = false;
    const syncAccountFreeAudit = async () => {
      setCheckingAccountLock(true);
      try {
        const requestedId = searchParams.get("consultationId");
        let query = supabase
          .from("consultations")
          .select("id, name, birthdate, birthtime, birth_place, year, goal, origin, result")
          .eq("user_id", user.id);

        if (requestedId) {
          query = query.eq("id", requestedId).limit(1);
        } else {
          query = query.eq("mode", "passado").order("created_at", { ascending: false }).limit(1);
        }

        const { data: rows } = await query;

        if (cancelled) return;
        const existing = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;

        if (existing && (Boolean(requestedId) || !isAdmin)) {
          const resObj = (existing.result && typeof existing.result === "object" ? existing.result : {}) as Record<string, any>;
          const houseId = Math.min(12, Math.max(1, Math.trunc(Number(existing.goal || resObj.house || 1))));
          const cityDisplay = String(existing.origin || resObj.chosen_city || existing.birth_place || "");
          const cityShort = cityDisplay.split(",")[0].trim() || cityDisplay;
          const bDate = String(existing.birthdate || profile?.birth_date || "");
          const pastYear = String(existing.year || (bDate ? getCurrentSolarYear(bDate) : new Date().getFullYear()));
          const nextYear = bDate ? getNextBirthdayYear(bDate) : String(Number(pastYear) + 1);
          const hydrated: NonNullable<typeof result> = {
            house: getHouseV2(houseId),
            pastYear,
            nextYear,
            cityDisplay,
            cityShort,
            sign: String(resObj.sun_sign || getSolarSign(bDate)),
            userName: String(existing.name || profile?.full_name || fa.travelerDefault),
            birthDate: bDate,
            birthTime: String(existing.birthtime || "12:00"),
            birthCity: String(existing.birth_place || ""),
            usedApproximateTime: String(existing.birthtime || "") === "12:00",
            pastLat: typeof resObj.past_lat === "number" ? resObj.past_lat : null,
            pastLon: typeof resObj.past_lon === "number" ? resObj.past_lon : null,
            returnDate: resObj.return_date || null,
            returnTimeUtc: resObj.return_time_utc || null,
            ascendant: resObj.ascendant || null,
            savedId: existing.id
          };
          setLockedByAccount(!isAdmin);
          setResult(hydrated);
          persistResultToSession(hydrated);
          try { sessionStorage.removeItem(PENDING_FREE_AUDIT_KEY); } catch { /* ignore */ }
          if (searchParams.get("autorun") === "1") {
            searchParams.delete("autorun");
            setSearchParams(searchParams, { replace: true });
          }
          return;
        }

        // Conta livre (ou admin): se retornou de /entrar com ?autorun=1, executa o rascunho pendente
        if (searchParams.get("autorun") === "1" && !autorunTriggeredRef.current) {
          autorunTriggeredRef.current = true;
          searchParams.delete("autorun");
          setSearchParams(searchParams, { replace: true });
          const rawDraft = sessionStorage.getItem(PENDING_FREE_AUDIT_KEY);
          if (rawDraft) {
            try { sessionStorage.removeItem(PENDING_FREE_AUDIT_KEY); } catch { /* ignore */ }
            const parsed = JSON.parse(rawDraft) as PendingFreeAuditDraft;
            if (parsed?.birthDate && parsed?.birthCity) {
              setName(parsed.name || "");
              setBirthDate(parsed.birthDate);
              setBirthTime(parsed.birthTime || "");
              setNoTime(Boolean(parsed.noTime));
              setBirthCity(parsed.birthCity);
              setBirthCoords(parsed.birthCoords);
              setPastCity(parsed.pastCity || "");
              setPastCoords(parsed.pastCoords);
              setSameCity(Boolean(parsed.sameCity));
              void executeFreeAudit(parsed);
            }
          }
        }
      } finally {
        if (!cancelled) setCheckingAccountLock(false);
      }
    };
    void syncAccountFreeAudit();
    return () => { cancelled = true; };
  }, [user?.id, isAdmin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (lockedByAccount && !isAdmin) return;
    if (!birthDate) { setError(fa.errBirthDate); return; }
    const targetCityRaw = sameCity ? birthCity : pastCity;
    if (!birthCity.trim() || !targetCityRaw.trim()) {
      setError(fa.errCitiesRequired);
      return;
    }

    const draft: PendingFreeAuditDraft = {
      name: name.trim() || fa.travelerDefault,
      birthDate,
      birthTime,
      noTime,
      birthCity: birthCity.trim(),
      birthCoords,
      pastCity: targetCityRaw.trim(),
      pastCoords: sameCity ? birthCoords : pastCoords,
      sameCity
    };

    // Opção A: na página padrão (/consulta-gratis), visitante faz login grátis; na LP de anúncios (/teste-gratis, guestMode=true), revela o resultado real ANTES de pedir cadastro
    if (!user && !guestMode) {
      try {
        sessionStorage.setItem(PENDING_FREE_AUDIT_KEY, JSON.stringify(draft));
        sessionStorage.setItem("ps_natal_name", draft.name);
        sessionStorage.setItem("ps_natal_date", draft.birthDate);
        sessionStorage.setItem("ps_natal_time", normalizeBirthTime(draft.noTime ? "12:00" : draft.birthTime || "12:00") || "12:00");
        sessionStorage.setItem("ps_natal_place", draft.birthCity);
        sessionStorage.setItem("ps_natal_unknown_time", draft.noTime ? "1" : "0");
      } catch { /* ignore */ }
      navigate(`/entrar?returnTo=${encodeURIComponent("/consulta-gratis?autorun=1")}`);
      return;
    }

    await executeFreeAudit(draft);
  };

  const activeHouse = result ? getHouseV2(result.house.id) : null;
  const pastUi = PAST_AUDIT_UI[locale] || PAST_AUDIT_UI.pt;
  const pastDiag = activeHouse ? getPastHouseDiagnostic(activeHouse.id, locale) : null;
  const firstTravelerName = (result?.userName || name || fa.travelerDefault).trim().split(" ")[0];

  const bg1 = activeHouse ? activeHouse.bg1 : "#F4EAE0";
  const bg2 = activeHouse ? activeHouse.bg2 : "#EADAC8";
  const deep = activeHouse ? activeHouse.envDark : "#101622";

  return (
    <div className="v2-root">
      <V2TopNav activeTab="free" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          padding: isMob ? "66px 16px calc(94px + env(safe-area-inset-bottom, 0px))" : "96px min(4vw, 56px) 84px",
          background: activeHouse
            ? `linear-gradient(155deg, ${bg1} 0%, ${bg2} 100%)`
            : "radial-gradient(ellipse at 20% 10%, rgba(232,165,40,0.16) 0%, transparent 52%), radial-gradient(ellipse at 85% 90%, rgba(158,194,235,0.22) 0%, transparent 50%), linear-gradient(180deg, #F8F3EC 0%, #F4EAE0 100%)",
          transition: "background 520ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        <div style={{ maxWidth: 1180, margin: "0 auto" }}>
          {(loading || checkingAccountLock || result) && (
            <div style={{ textAlign: "center", maxWidth: 680, margin: isMob ? "0 auto 14px" : "0 auto 26px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#9A6E14", marginBottom: isMob ? 4 : 8 }}>
                {fa.heroEyebrow}
              </div>
              <h1 className="v2-serif" style={{ fontSize: isMob ? "clamp(24px, 6.4vw, 30px)" : "clamp(32px, 4.8vw, 54px)", lineHeight: 1.06, letterSpacing: "-0.02em", color: deep, marginBottom: isMob ? 4 : 10 }}>
                {fa.heroTitle}
              </h1>
              <p style={{ fontSize: isMob ? 13.5 : "clamp(14.5px, 1.4vw, 16.5px)", lineHeight: 1.46, color: "rgba(16,22,34,0.74)", margin: 0 }}>
                {fa.heroSub}
              </p>
            </div>
          )}

          {!loading && !checkingAccountLock && !result && (() => {
            const dotIdx = fa.heroTitle.indexOf(". ");
            const titleLead = dotIdx > 0 ? fa.heroTitle.slice(0, dotIdx + 1) : fa.heroTitle;
            const titleAccent = dotIdx > 0 ? fa.heroTitle.slice(dotIdx + 2) : "";
            return (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: isMob ? "1fr" : "1.06fr 0.94fr",
                gap: isMob ? 20 : 40,
                alignItems: "center"
              }}
            >
              {/* COLUNA EDITORIAL + VÍDEO DO THEO (Direção A · Mesma família da Home) */}
              <div style={{ display: "flex", flexDirection: "column", alignItems: isMob ? "center" : "flex-start", textAlign: isMob ? "center" : "left" }}>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 13px",
                    borderRadius: 999,
                    background: "rgba(255,255,255,0.76)",
                    backdropFilter: "blur(12px)",
                    border: "1px solid rgba(201,162,39,0.34)",
                    color: "#8A5D0A",
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    boxShadow: "0 4px 14px rgba(16,22,34,0.05)"
                  }}
                >
                  {fa.heroEyebrow}
                </span>

                <h1
                  className="v2-serif"
                  style={{
                    fontSize: isMob ? "clamp(28px, 7.6vw, 34px)" : "clamp(34px, 3.6vw, 48px)",
                    lineHeight: 1.05,
                    letterSpacing: "-0.025em",
                    color: "#101622",
                    margin: isMob ? "12px 0 8px" : "14px 0 10px"
                  }}
                >
                  {titleLead}{titleAccent ? <> <span style={{ color: "#9E6B0C" }}>{titleAccent}</span></> : null}
                </h1>

                <p
                  style={{
                    fontSize: isMob ? 14 : 15.5,
                    lineHeight: 1.54,
                    color: "rgba(16,22,34,0.74)",
                    margin: isMob ? "0 0 16px" : "0 0 22px",
                    maxWidth: "48ch"
                  }}
                >
                  {fa.heroSub}
                </p>

                {/* Moldura de vidro branco fosco idêntica à Dobra 1 da Home */}
                <div
                  style={{
                    width: "100%",
                    padding: isMob ? 6 : 8,
                    borderRadius: isMob ? 22 : 28,
                    background: "rgba(255,255,255,0.82)",
                    backdropFilter: "blur(22px)",
                    WebkitBackdropFilter: "blur(22px)",
                    border: "1.5px solid rgba(255,255,255,0.96)",
                    boxShadow: "0 30px 68px -26px rgba(16,22,34,0.24)"
                  }}
                >
                  <div
                    style={{
                      position: "relative",
                      width: "100%",
                      aspectRatio: "16 / 9",
                      borderRadius: isMob ? 16 : 20,
                      overflow: "hidden",
                      background: "#060A14"
                    }}
                  >
                    <video
                      ref={auditVideoRef}
                      src="/videos/v3/consulta-gratis-theo.mp4"
                      poster="/videos/v3/consulta-gratis-theo-poster.jpg"
                      controls={auditVideoStarted}
                      playsInline
                      preload="metadata"
                      onPlay={() => setAuditVideoStarted(true)}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block"
                      }}
                    />
                    {!auditVideoStarted && (
                      <button
                        type="button"
                        onClick={startAuditFilm}
                        aria-label={fa.studioImgAlt}
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          border: 0,
                          padding: isMob ? 10 : 14,
                          background: "linear-gradient(180deg, rgba(6,10,20,0.22) 0%, rgba(6,10,20,0.06) 52%, rgba(6,10,20,0.34) 100%)",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          alignItems: "stretch",
                          cursor: "pointer"
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                          <span
                            style={{
                              padding: isMob ? "4px 9px" : "5px 12px",
                              borderRadius: 999,
                              background: "rgba(6,13,26,0.74)",
                              backdropFilter: "blur(10px)",
                              border: "1px solid rgba(245,217,147,0.38)",
                              color: "#F5D993",
                              fontSize: isMob ? 9 : 10,
                              fontWeight: 800,
                              letterSpacing: "0.13em",
                              textTransform: "uppercase",
                              whiteSpace: "nowrap"
                            }}
                          >
                            ▶ {locale === "en" ? "24s with Theo" : locale === "es" ? "24s con Theo" : locale === "fr" ? "24s avec Theo" : locale === "it" ? "24s con Theo" : "24s com o Theo"}
                          </span>
                          <span
                            style={{
                              padding: isMob ? "4px 9px" : "5px 12px",
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.16)",
                              backdropFilter: "blur(10px)",
                              border: "1px solid rgba(255,255,255,0.26)",
                              color: "#FFFFFF",
                              fontSize: isMob ? 9 : 10,
                              fontWeight: 800,
                              letterSpacing: "0.12em",
                              textTransform: "uppercase",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {locale === "en" ? "With audio" : locale === "es" ? "Con audio" : locale === "fr" ? "Avec audio" : locale === "it" ? "Con audio" : "Com áudio"}
                          </span>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span
                            aria-hidden="true"
                            style={{
                              width: isMob ? 54 : 66,
                              height: isMob ? 54 : 66,
                              borderRadius: 999,
                              background: "linear-gradient(135deg, #F8DDA0 0%, #E7A93B 100%)",
                              color: "#0B1526",
                              display: "grid",
                              placeItems: "center",
                              fontSize: isMob ? 19 : 22,
                              paddingLeft: 3,
                              boxShadow: "0 16px 38px rgba(232,165,40,0.55), 0 0 0 8px rgba(245,217,147,0.22)"
                            }}
                          >
                            ▶
                          </span>
                        </div>
                        <div aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Selos de confiança em dourado alinhados com a Home */}
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: isMob ? "center" : "flex-start",
                    gap: isMob ? "6px 14px" : "8px 18px",
                    marginTop: isMob ? 12 : 16,
                    fontSize: isMob ? 11.5 : 12,
                    fontWeight: 600,
                    color: "rgba(16,22,34,0.72)"
                  }}
                >
                  <span><strong style={{ color: "#9E6B0C" }}>✦</strong> {locale === "en" ? "100% free" : locale === "es" ? "100% gratis" : locale === "fr" ? "100% gratuit" : locale === "it" ? "100% gratis" : "100% gratuito"}</span>
                  <span><strong style={{ color: "#9E6B0C" }}>✦</strong> {locale === "en" ? "Works without exact birth time" : locale === "es" ? "Funciona sin hora exacta" : locale === "fr" ? "Fonctionne sans heure exacte" : locale === "it" ? "Funziona senza ora esatta" : "Funciona sem hora exata"}</span>
                  <span><strong style={{ color: "#9E6B0C" }}>✦</strong> Swiss Ephemeris</span>
                </div>
              </div>

              {/* COLUNA DIREITA · CARD TRANSLÚCIDO FLUTUANTE DO FORMULÁRIO */}
              <form
                onSubmit={handleSubmit}
                style={{
                  width: "100%",
                  background: "rgba(255,255,255,0.88)",
                  backdropFilter: "blur(22px)",
                  WebkitBackdropFilter: "blur(22px)",
                  border: "1.5px solid rgba(255,255,255,0.98)",
                  borderRadius: isMob ? 24 : 30,
                  padding: isMob ? "20px 16px" : "28px 30px",
                  boxShadow: "0 32px 72px -26px rgba(16,22,34,0.18)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center"
                }}
              >
              <div style={{ marginBottom: isMob ? 12 : 16 }}>
                <h2 className="v2-serif" style={{ fontSize: isMob ? 20 : 22, lineHeight: 1.15, color: "#101622", margin: "0 0 4px" }}>
                  {fa.studioTitle}
                </h2>
                <p style={{ fontSize: 12.5, lineHeight: 1.45, color: "rgba(16,22,34,0.62)", margin: 0 }}>
                  {fa.studioSub}
                </p>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: isMob ? 10 : 16 }}>
                <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: deep, opacity: 0.7 }}>
                  {birthDate && birthCity.trim() && !editingNatal ? fa.savedDataHeader : ui.chrome.navMyData}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                  {sign && (
                    <span style={{ padding: "5px 11px", borderRadius: 999, background: deep, color: "#F5D993", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                      {formatUiTemplate(ui.storyShare.sunIn, { sun: translateSign(sign, locale) })}
                    </span>
                  )}
                  {birthDate && birthCity.trim() && !editingNatal && (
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
                      {fa.changeBtn}
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "1fr 1fr", gap: isMob ? 10 : 14 }}>
                {birthDate && birthCity.trim() && !editingNatal ? (
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      padding: "14px 16px",
                      borderRadius: 16,
                      background: "#FAF6F0",
                      border: "1px solid rgba(16,22,34,0.08)"
                    }}
                  >
                    <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", marginBottom: 2 }}>
                      {name || fa.travelerDefault}
                    </div>
                    <div style={{ fontSize: 13.5, color: "rgba(16,22,34,0.74)", lineHeight: 1.45 }}>
                      <strong>{formatLocalizedDate(birthDate, dateTag)}</strong> · {fa.bornAtSuffix}{" "}
                      <strong>{noTime ? "12:00 (~)" : birthTime || "12:00"}</strong> ·{" "}
                      <strong>{translatePlaceDisplay(birthCity, locale)}</strong>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Name" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelYourName}
                      </label>
                      <input
                        id="v2Name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={fa.placeholderName}
                        required
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#FFFFFF" }}
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Date" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthDate}
                      </label>
                      <input
                        id="v2Date"
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        required
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#FFFFFF" }}
                      />
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <label htmlFor="v2Time" style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthTime}
                      </label>
                      <input
                        id="v2Time"
                        type="time"
                        disabled={noTime}
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: noTime ? "#F1F5F9" : "#FFFFFF" }}
                      />
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "rgba(16,22,34,0.72)", cursor: "pointer" }}>
                        <input type="checkbox" checked={noTime} onChange={(e) => { setNoTime(e.target.checked); if (e.target.checked) setBirthTime(""); }} />
                        {fa.noTimeLabel}
                      </label>
                    </div>

                    {/* REUTILIZANDO 100% O CityAutocomplete.tsx REAL DA V1 (COM cityAliases.ts!) */}
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                        {fa.labelBirthCity}
                      </label>
                      <CityAutocomplete
                        variant="light"
                        value={birthCity}
                        onChange={(val, _valid, coords) => {
                          setBirthCity(val);
                          setBirthCoords(coords);
                          if (sameCity) {
                            setPastCity(val);
                            setPastCoords(coords);
                          }
                        }}
                        placeholder={fa.placeholderBirthCity}
                        required
                        className="!h-[50px] !rounded-[14px] !text-[16px] !font-semibold"
                      />
                    </div>
                  </>
                )}

                <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.62)" }}>
                    {fa.labelPastCity}
                  </label>
                  {sameCity ? (
                    <input
                      type="text"
                      disabled
                      value={birthCity}
                      style={{ height: 50, padding: "0 15px", borderRadius: 14, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16, fontWeight: 600, background: "#F1F5F9" }}
                    />
                  ) : (
                    <CityAutocomplete
                      variant="light"
                      value={pastCity}
                      onChange={(val, _valid, coords) => {
                        setPastCity(val);
                        setPastCoords(coords);
                      }}
                      placeholder={fa.placeholderPastCity}
                      required
                      className="!h-[50px] !rounded-[14px] !text-[16px] !font-semibold"
                    />
                  )}
                  <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "rgba(16,22,34,0.72)", cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      checked={sameCity}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSameCity(checked);
                        if (checked) {
                          setPastCity(birthCity);
                          setPastCoords(birthCoords);
                        }
                      }}
                    />
                    {fa.sameCityLabel}
                  </label>
                </div>
              </div>

              {error && (
                <div style={{ marginTop: 14, padding: "12px 14px", borderRadius: 12, background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13.5, fontWeight: 600 }}>
                  {error}
                </div>
              )}

              <button className="v2-specular-btn v2-specular-gold" style={{ width: "100%", marginTop: 18, height: 52 }} type="submit">
                {user || guestMode ? fa.submitBtn : pastUi.submitGuestBtn}
              </button>
              <p style={{ marginTop: 12, textAlign: "center", fontSize: 11.5, color: "rgba(16,22,34,0.58)", marginBottom: 0 }}>
                {user || guestMode ? fa.complianceLine : pastUi.freeGateNote}
              </p>
            </form>
            </div>
            );
          })()}

          {checkingAccountLock && !loading && !result && (
            <div style={{ maxWidth: 740, margin: "0 auto", background: "#0B101B", color: "#FFF8E6", borderRadius: 28, padding: "48px 28px", textAlign: "center", boxShadow: "0 32px 72px -20px rgba(11,16,27,0.45)" }}>
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 14, color: "#F5D993", fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase" }}>
                <SolarLoadingOrb label={fa.loadingLabel} />
              </div>
              <p style={{ fontSize: 14, color: "rgba(255,248,230,0.68)" }}>
                {fa.loadingSub}
              </p>
            </div>
          )}

          {/* OVERLAY FULLSCREEN DE DECODIFICAÇÃO SOLAR (LOADING CINEMATOGRÁFICO) */}
          {typeof document !== "undefined" &&
            createPortal(
              <AnimatePresence>
                {loading && (
                  <motion.div
                    key="solar-fullscreen-decoder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28 }}
                    role="status"
                    aria-live="polite"
                    style={{
                      position: "fixed",
                      inset: 0,
                      zIndex: 9999,
                      backgroundColor: "#0B101B",
                      color: "#FFF8E6",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "28px 24px",
                      textAlign: "center",
                      overflow: "hidden"
                    }}
                  >
                    {/* Anéis orbitais animados */}
                    <div style={{ position: "relative", width: 124, height: 124, marginBottom: 28, display: "grid", placeItems: "center" }}>
                      <motion.svg
                        width="124"
                        height="124"
                        viewBox="0 0 124 124"
                        animate={{ rotate: 360 }}
                        transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
                        style={{ position: "absolute", inset: 0 }}
                        aria-hidden="true"
                      >
                        <circle cx="62" cy="62" r="54" fill="none" stroke="rgba(245,217,147,0.22)" strokeWidth="1.5" strokeDasharray="6 8" />
                        <circle cx="62" cy="8" r="4" fill="#F5B041" />
                      </motion.svg>
                      <motion.svg
                        width="86"
                        height="86"
                        viewBox="0 0 86 86"
                        animate={{ rotate: -360 }}
                        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
                        style={{ position: "absolute" }}
                        aria-hidden="true"
                      >
                        <circle cx="43" cy="43" r="36" fill="none" stroke="rgba(245,176,65,0.45)" strokeWidth="1.5" strokeDasharray="24 18" />
                      </motion.svg>
                      <motion.div
                        animate={{ scale: [0.92, 1.08, 0.92], opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                        style={{
                          width: 34,
                          height: 34,
                          borderRadius: "50%",
                          background: "radial-gradient(circle, #FFF3D1 0%, #F5B041 58%, #B87414 100%)",
                          boxShadow: "0 0 36px rgba(245,176,65,0.75)"
                        }}
                      />
                    </div>

                    <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.24em", textTransform: "uppercase", color: "#F5D993", marginBottom: 14 }}>
                      ✦ SWISS EPHEMERIS · {fa.loadingLabel}
                    </div>

                    <motion.div
                      key={cipherText}
                      initial={{ opacity: 0.72, y: 2 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.1 }}
                      style={{
                        fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                        fontSize: "clamp(24px, 5.8vw, 48px)",
                        fontWeight: 900,
                        letterSpacing: "0.14em",
                        lineHeight: 1.15,
                        maxWidth: "92vw",
                        background: "linear-gradient(180deg, #FFFFFF 0%, #F5D993 100%)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        marginBottom: 18
                      }}
                    >
                      {cipherText}
                    </motion.div>

                    <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,248,230,0.72)", maxWidth: 420, margin: "0 0 26px" }}>
                      {fa.loadingSub}
                    </p>

                    <div style={{ width: "min(280px, 76vw)", height: 4, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
                      <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: "100%" }}
                        transition={{ duration: 1.35, repeat: Infinity, ease: "easeInOut" }}
                        style={{
                          width: "55%",
                          height: "100%",
                          borderRadius: 999,
                          background: "linear-gradient(90deg, transparent 0%, #F5B041 50%, #FFF3D1 100%)"
                        }}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>,
              document.body
            )}

          {result && activeHouse && pastDiag && (() => {
            const proofRounds = (pastDiag.proofQuestions || [
              { pillar: "money" as const, tag: pastDiag.signals[0].tag, question: pastDiag.signals[0].line },
              { pillar: "love" as const, tag: pastDiag.signals[1].tag, question: pastDiag.signals[1].line },
              { pillar: "energy" as const, tag: pastDiag.signals[2].tag, question: pastDiag.signals[2].line },
              { pillar: "trap" as const, tag: (pastDiag.trap || pastDiag.signals[2]).tag, question: (pastDiag.trap || pastDiag.signals[2]).line }
            ]).map((q) => ({
              ...q,
              isTrap: q.pillar === "trap",
              pillarLabel:
                q.pillar === "money"
                  ? pastUi.pillarMoney
                  : q.pillar === "love"
                    ? pastUi.pillarLove
                    : q.pillar === "energy"
                      ? pastUi.pillarEnergy
                      : formatUiTemplate(pastUi.pillarTrap, { code: activeHouse.code }),
              shortPillar:
                q.pillar === "money"
                  ? pastUi.pillarMoney.split("&")[0].trim()
                  : q.pillar === "love"
                    ? pastUi.pillarLove.split("&")[0].trim()
                    : q.pillar === "energy"
                      ? pastUi.pillarEnergy.split("&")[0].trim()
                      : formatUiTemplate(pastUi.pillarTrap, { code: activeHouse.code }).split("·")[0].trim()
            }));
            const totalRounds = proofRounds.length;
            const answeredCount = Object.keys(proofAnswers).length;
            const yesCount = Object.values(proofAnswers).filter((v) => v === "yes").length;
            const precisionPct = answeredCount === 0 ? 0 : Math.round((yesCount / totalRounds) * 100);
            const showVerdict = answeredCount >= totalRounds || proofStep >= totalRounds;
            const verdictText =
              yesCount >= 3
                ? formatUiTemplate(pastUi.verdictHigh, { pct: precisionPct, code: activeHouse.code, nextYear: result.nextYear })
                : yesCount >= 1
                  ? formatUiTemplate(pastUi.verdictMid, { pct: precisionPct })
                  : formatUiTemplate(pastUi.verdictLow, { nextYear: result.nextYear });
            const isAccountLocked = Boolean(lockedByAccount && !isAdmin);
            const safeStep = Math.min(Math.max(0, proofStep), totalRounds);
            const activeRound = safeStep < totalRounds ? proofRounds[safeStep] : null;

            const handleAnswerStep = (idx: number, val: "yes" | "no") => {
              const nextAnswers = { ...proofAnswers, [idx]: val };
              setProofAnswers(nextAnswers);
              const nextUnanswered = proofRounds.findIndex((_, i) => i > idx && !nextAnswers[i]);
              if (nextUnanswered !== -1) {
                setProofStep(nextUnanswered);
              } else if (Object.keys(nextAnswers).length >= totalRounds) {
                setProofStep(totalRounds);
              } else {
                setProofStep(Math.min(totalRounds, idx + 1));
              }
            };

            return (
              <div
                style={{
                  maxWidth: 860,
                  margin: "0 auto",
                  display: "flex",
                  flexDirection: "column",
                  gap: isMob ? 16 : 22
                }}
              >
                {/* AVISO DE TRAVA 1 CONSULTA GRÁTIS POR CONTA (OPÇÃO A) */}
                {isAccountLocked && (
                  <div
                    style={{
                      padding: "11px 16px",
                      borderRadius: 16,
                      background: "rgba(11,16,27,0.88)",
                      color: "#FDE68A",
                      border: "1px solid rgba(245,217,147,0.28)",
                      fontSize: 12.5,
                      fontWeight: 700,
                      lineHeight: 1.45,
                      textAlign: "center"
                    }}
                  >
                    {formatUiTemplate(pastUi.alreadyUsedBanner, { year: result.pastYear, city: translateCity(result.cityShort, locale) })}
                  </div>
                )}

                {/* BLOCO 1 — PROTAGONISTA ACIMA DA DOBRA: DIAGNÓSTICO + VÍDEO DA CASA + PROVA ASTRONÔMICA */}
                <div
                  style={{
                    background: "rgba(255,255,255,0.96)",
                    border: "1.5px solid rgba(255,255,255,0.98)",
                    borderRadius: isMob ? 24 : 30,
                    padding: isMob ? "20px 18px" : "30px 32px",
                    boxShadow: "0 30px 68px -22px rgba(16,22,34,0.2)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 18
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "5px 12px",
                        borderRadius: 999,
                        background: `${activeHouse.env}14`,
                        border: `1px solid ${activeHouse.env}33`,
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: activeHouse.env,
                        marginBottom: 10
                      }}
                    >
                      {formatUiTemplate(fa.diagBadge, { year: result.pastYear, city: translateCity(result.cityShort, locale).toUpperCase(), code: activeHouse.code })}
                    </div>
                    <h2 className="v2-serif" style={{ fontSize: "clamp(28px, 3.8vw, 44px)", lineHeight: 1.05, color: activeHouse.envDark, marginBottom: 10 }}>
                      {activeHouse.title}
                    </h2>
                    <p style={{ fontSize: 15.5, lineHeight: 1.58, color: "#1E293B", margin: 0 }}>
                      {formatUiTemplate(pastUi.diagSummaryTemplate, {
                        year: result.pastYear,
                        city: translateCity(result.cityShort, locale),
                        code: activeHouse.code,
                        cover: activeHouse.cover,
                        summary: pastDiag.summary
                      })}
                    </p>
                    {result.usedApproximateTime && (
                      <div style={{ marginTop: 10, padding: "8px 12px", borderRadius: 12, background: "rgba(217, 119, 6, 0.1)", border: "1px solid rgba(217, 119, 6, 0.25)", fontSize: 12.5, color: "#92400E", fontWeight: 600 }}>
                        {fa.approxTimeNote}
                      </div>
                    )}
                  </div>

                  {/* VÍDEO 16:9 DA CASA — PROTAGONISTA */}
                  <div style={{ width: "100%", aspectRatio: "16 / 9", borderRadius: 20, overflow: "hidden", background: activeHouse.envDark, boxShadow: "0 18px 40px -18px rgba(16,22,34,0.38)" }}>
                    <video
                      src={activeHouse.video}
                      poster={activeHouse.poster}
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  </div>

                  {/* PROVA ASTRONÔMICA REAL (SWISS EPHEMERIS) */}
                  <div
                    style={{
                      borderRadius: 16,
                      padding: isMob ? "12px 14px" : "14px 18px",
                      background: "#0B101B",
                      color: "#FFFDF9",
                      display: "flex",
                      flexDirection: "column",
                      gap: 10
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                      {pastUi.astroProofEyebrow}
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(auto-fit, minmax(150px, 1fr))",
                        gap: 10
                      }}
                    >
                      <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)" }}>
                        <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,253,249,0.56)", fontWeight: 700 }}>
                          {({ pt: "Sol", es: "Sol", en: "Sun", fr: "Soleil", it: "Sole" } as Record<string, string>)[locale] || "Sol"}
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 800, color: "#FFFDF9", marginTop: 2 }}>
                          <ScrambleValue text={translateSign(result.sign || "Leão", locale)} delayMs={40} />
                        </div>
                      </div>

                      {typeof result.pastLat === "number" && typeof result.pastLon === "number" && (
                        <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)" }}>
                          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,253,249,0.56)", fontWeight: 700 }}>
                            {pastUi.astroCoordLabel}
                          </div>
                          <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: 12.5, fontWeight: 700, color: "#F5D993", marginTop: 2 }}>
                            <ScrambleValue text={`${result.pastLat.toFixed(2)}°, ${result.pastLon.toFixed(2)}°`} delayMs={150} />
                          </div>
                        </div>
                      )}

                      {result.returnDate && (
                        <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)" }}>
                          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,253,249,0.56)", fontWeight: 700 }}>
                            {pastUi.astroReturnLabel}
                          </div>
                          <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: 12.5, fontWeight: 700, color: "#FFFDF9", marginTop: 2 }}>
                            <ScrambleValue text={`${result.returnDate}${result.returnTimeUtc ? ` · ${result.returnTimeUtc}` : ""}`} delayMs={260} />
                          </div>
                        </div>
                      )}

                      {result.ascendant && (
                        <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(255,255,255,0.06)" }}>
                          <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.1em", color: "rgba(255,253,249,0.56)", fontWeight: 700 }}>
                            {pastUi.astroAscLabel}
                          </div>
                          <div style={{ fontSize: 13.5, fontWeight: 800, color: "#FFFDF9", marginTop: 2 }}>
                            <ScrambleValue text={translateSign(result.ascendant, locale)} delayMs={370} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* BLOCO 2 — DETECTOR DE PROVA REAL (ESTÉTICA EDITORIAL DOSSIER · ZERO EMOJIS · PIPELINE CLICÁVEL) */}
                <div
                  style={{
                    background: "rgba(255,255,255,0.96)",
                    border: "1px solid rgba(11,26,51,0.08)",
                    borderRadius: isMob ? 26 : 32,
                    padding: isMob ? "22px 18px" : "30px 34px",
                    boxShadow: "0 28px 64px -24px rgba(11,26,51,0.14)",
                    display: "flex",
                    flexDirection: "column",
                    gap: isMob ? 16 : 20
                  }}
                >
                  {/* Cabeçalho editorial minimalista alinhado ao SolarDossierIos */}
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: activeHouse.envDark }}>
                        {formatUiTemplate(pastUi.checkEyebrow, { code: activeHouse.code })}
                      </div>
                      <div style={{ fontSize: 14, color: "#475569", marginTop: 4, lineHeight: 1.45 }}>
                        {pastUi.checkPrompt}
                      </div>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", alignItems: isMob ? "flex-start" : "flex-end", gap: 5, minWidth: isMob ? "100%" : 156 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, width: "100%", justifyContent: isMob ? "space-between" : "flex-end" }}>
                        <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.14em", textTransform: "uppercase", color: "#64748B" }}>
                          {pastUi.precisionLabel}
                        </span>
                        <span style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: 16, fontWeight: 800, color: precisionPct >= 75 ? activeHouse.env : "#0B1A33" }}>
                          {precisionPct}%
                        </span>
                      </div>
                      <div style={{ width: "100%", height: 3, borderRadius: 999, background: "rgba(11,26,51,0.08)", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${precisionPct}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: precisionPct >= 75 ? activeHouse.env : "#0B1A33",
                            transition: "width 340ms cubic-bezier(0.16, 1, 0.3, 1)"
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* PIPELINE ÚNICO E CLICÁVEL (MEDALHÕES CIRCULARES + ÍCONES LUCIDE) */}
                  <Pipeline
                    isMob={isMob}
                    accentColor={activeHouse.env}
                    accentDark={activeHouse.envDark}
                    activeIndex={safeStep}
                    onStepClick={(idx) => setProofStep(idx)}
                    verdictPct={precisionPct}
                    verdictReady={showVerdict}
                    verdictLabel={
                      locale === "en"
                        ? "Verdict"
                        : locale === "es"
                          ? "Veredicto"
                          : locale === "fr"
                            ? "Verdict"
                            : locale === "it"
                              ? "Verdetto"
                              : "Veredito"
                    }
                    steps={proofRounds.map((item, idx) => ({
                      id: `pipe-${idx}`,
                      label: item.shortPillar,
                      status: proofAnswers[idx] === "yes" ? "yes" : proofAnswers[idx] === "no" ? "no" : "idle",
                      isTrap: item.isTrap,
                      pillar: item.pillar,
                    }))}
                  />

                  {/* ETAPA ATIVA (PALCO LIMPO SEM CAIXA-DENTRO-DE-CAIXA) OU VEREDITO OBSIDIAN */}
                  <AnimatePresence mode="wait">
                    {activeRound ? (
                      <motion.div
                        key={`proof-step-${safeStep}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          padding: activeRound.isTrap ? (isMob ? "20px 18px" : "26px 28px") : (isMob ? "4px 2px 2px" : "6px 4px 2px"),
                          borderRadius: activeRound.isTrap ? 22 : 0,
                          background: activeRound.isTrap
                            ? "radial-gradient(circle at 88% 18%, rgba(245,217,147,0.16) 0%, rgba(11,18,32,0) 58%), linear-gradient(145deg, #0B1220 0%, #141F35 100%)"
                            : "transparent",
                          border: activeRound.isTrap ? "1px solid rgba(245, 217, 147, 0.28)" : "none",
                          color: activeRound.isTrap ? "#FFFDF9" : "#0B1A33",
                          display: "flex",
                          flexDirection: "column",
                          gap: 16
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                            <span
                              aria-hidden="true"
                              style={{
                                width: 34,
                                height: 34,
                                borderRadius: 999,
                                display: "grid",
                                placeItems: "center",
                                background: activeRound.isTrap ? "rgba(245,217,147,0.12)" : `${activeHouse.env}12`,
                                border: activeRound.isTrap ? "1px solid rgba(245,217,147,0.34)" : `1px solid ${activeHouse.env}2E`,
                                color: activeRound.isTrap ? "#F5D993" : activeHouse.envDark,
                                flexShrink: 0
                              }}
                            >
                              {activeRound.pillar === "money" && <DollarSign className="w-4 h-4" strokeWidth={1.9} />}
                              {activeRound.pillar === "love" && <Heart className="w-4 h-4" strokeWidth={1.9} />}
                              {activeRound.pillar === "energy" && <Sparkles className="w-4 h-4" strokeWidth={1.9} />}
                              {activeRound.pillar === "trap" && <ShieldAlert className="w-4 h-4" strokeWidth={1.9} />}
                            </span>
                            <div>
                              <div
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 800,
                                  letterSpacing: "0.16em",
                                  textTransform: "uppercase",
                                  color: activeRound.isTrap ? "#F5D993" : activeHouse.envDark
                                }}
                              >
                                {`0${safeStep + 1} · ${activeRound.pillarLabel}`}
                              </div>
                            </div>
                          </div>

                          <span
                            style={{
                              fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
                              fontSize: 11,
                              fontWeight: 700,
                              letterSpacing: "0.08em",
                              color: activeRound.isTrap ? "rgba(255,248,230,0.58)" : "#64748B"
                            }}
                          >
                            {`0${safeStep + 1} / 0${totalRounds}`}
                          </span>
                        </div>

                        <div>
                          <h3
                            className="v2-serif"
                            style={{
                              fontSize: isMob ? 23 : 28,
                              lineHeight: 1.14,
                              letterSpacing: "-0.015em",
                              color: activeRound.isTrap ? "#FFFDF9" : "#0B1A33",
                              margin: "0 0 8px"
                            }}
                          >
                            {activeRound.tag}
                          </h3>
                          <p
                            style={{
                              fontSize: isMob ? 14.5 : 15.5,
                              lineHeight: 1.56,
                              color: activeRound.isTrap ? "rgba(255,248,230,0.84)" : "#334155",
                              maxWidth: "58ch",
                              margin: 0
                            }}
                          >
                            {activeRound.question}
                          </p>
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 2 }}>
                          <button
                            type="button"
                            onClick={() => handleAnswerStep(safeStep, "yes")}
                            style={{
                              minHeight: 50,
                              padding: "0 18px",
                              borderRadius: 999,
                              border: "none",
                              background: activeRound.isTrap
                                ? "linear-gradient(135deg, #FCE3A1 0%, #E7B33D 100%)"
                                : `linear-gradient(135deg, ${activeHouse.env} 0%, ${activeHouse.envDark} 100%)`,
                              color: activeRound.isTrap ? "#0B1220" : "#FFFDF9",
                              fontSize: 13.5,
                              fontWeight: 800,
                              letterSpacing: "0.01em",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 7,
                              boxShadow: activeRound.isTrap
                                ? "0 14px 28px -12px rgba(231,179,61,0.52)"
                                : "0 14px 28px -14px rgba(11,26,51,0.42)",
                              transition: "transform 150ms ease, filter 150ms ease"
                            }}
                          >
                            <Check className="w-4 h-4" strokeWidth={2.4} />
                            <span>{pastUi.yesBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAnswerStep(safeStep, "no")}
                            style={{
                              minHeight: 50,
                              padding: "0 18px",
                              borderRadius: 999,
                              border: activeRound.isTrap
                                ? "1px solid rgba(255,255,255,0.2)"
                                : "1px solid rgba(11,26,51,0.14)",
                              background: activeRound.isTrap ? "rgba(255,255,255,0.06)" : "#FFFFFF",
                              color: activeRound.isTrap ? "rgba(255,248,230,0.88)" : "#334155",
                              fontSize: 13.5,
                              fontWeight: 700,
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: 7,
                              transition: "transform 150ms ease, background 150ms ease"
                            }}
                          >
                            <X className="w-4 h-4" strokeWidth={2.1} />
                            <span>{pastUi.noBtn}</span>
                          </button>
                        </div>

                        {safeStep > 0 && (
                          <div style={{ display: "flex", justifyContent: "flex-start" }}>
                            <button
                              type="button"
                              onClick={() => setProofStep((s) => Math.max(0, s - 1))}
                              style={{
                                background: "none",
                                border: 0,
                                padding: "2px 0",
                                fontSize: 12,
                                fontWeight: 700,
                                color: activeRound.isTrap ? "rgba(255,248,230,0.62)" : "#64748B",
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 5
                              }}
                            >
                              <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                              <span>{pastUi.backStepBtn.replace(/^←\s*/, "")}</span>
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ) : (
                      <motion.div
                        key="proof-verdict"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -12 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          padding: isMob ? "20px 18px" : "26px 28px",
                          borderRadius: 22,
                          background: "radial-gradient(circle at 88% 18%, rgba(245,217,147,0.16) 0%, rgba(11,18,32,0) 58%), linear-gradient(145deg, #0B1220 0%, #141F35 100%)",
                          border: "1px solid rgba(245,217,147,0.28)",
                          color: "#FFF8E6",
                          display: "flex",
                          flexDirection: "column",
                          gap: 14
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                            {formatUiTemplate(pastUi.verdictTitle, { code: activeHouse.code })}
                          </div>
                          <div style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: 24, fontWeight: 800, color: "#F5D993" }}>
                            {precisionPct}%
                          </div>
                        </div>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                          {proofRounds.map((item, idx) => {
                            const ok = proofAnswers[idx] === "yes";
                            return (
                              <span
                                key={`res-${item.pillar}`}
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 5,
                                  padding: "5px 11px",
                                  borderRadius: 999,
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  background: ok ? "rgba(245,217,147,0.16)" : "rgba(255,255,255,0.06)",
                                  color: ok ? "#FFF8E6" : "rgba(255,248,230,0.52)",
                                  border: ok ? "1px solid rgba(245,217,147,0.42)" : "1px solid rgba(255,255,255,0.12)"
                                }}
                              >
                                {ok ? <Check className="w-3 h-3" strokeWidth={2.5} /> : <X className="w-3 h-3" strokeWidth={2.2} />}
                                <span>{item.shortPillar}</span>
                              </span>
                            );
                          })}
                        </div>

                        <div style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.56, color: "rgba(255,248,230,0.9)" }}>
                          {verdictText}
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setProofAnswers({});
                              setProofStep(0);
                            }}
                            style={{
                              background: "none",
                              border: 0,
                              padding: "4px 2px",
                              fontSize: 12,
                              fontWeight: 700,
                              color: "#F5D993",
                              cursor: "pointer",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5
                            }}
                          >
                            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2} />
                            <span>{pastUi.redoProofBtn}</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* BLOCO 3 — PROVA GEOGRÁFICA RETROSPECTIVA (ZERO SPOILER DO PRÓXIMO ANO) + 8 ÁREAS */}
                <div
                  style={{
                    background: "rgba(255,255,255,0.96)",
                    border: "1.5px solid rgba(255,255,255,0.98)",
                    borderRadius: isMob ? 24 : 28,
                    padding: isMob ? "20px 18px" : "26px 28px",
                    boxShadow: "0 24px 56px -22px rgba(16,22,34,0.14)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 18
                  }}
                >
                  <div
                    style={{
                      borderRadius: 18,
                      padding: isMob ? "16px 16px" : "18px 20px",
                      background: `linear-gradient(135deg, ${activeHouse.env}12 0%, rgba(250,246,240,0.95) 100%)`,
                      border: `1px solid ${activeHouse.env}28`
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouse.env, marginBottom: 4 }}>
                      {pastUi.contrastEyebrow}
                    </div>
                    <div className="v2-serif" style={{ fontSize: "clamp(19px, 2.2vw, 24px)", color: activeHouse.envDark, marginBottom: 6 }}>
                      {pastUi.contrastTitle}
                    </div>
                    <p style={{ fontSize: 13.5, lineHeight: 1.55, color: "#334155", margin: 0 }}>
                      {formatUiTemplate(pastUi.contrastBody, { year: result.pastYear })}
                    </p>
                  </div>

                  {/* TERMÔMETRO DAS 8 ÁREAS NO ÚLTIMO CICLO */}
                  {(() => {
                    const matrixHouse = (focusMatrix as Record<string, any>)[String(activeHouse.id)] || {};
                    const aff = AFFINITY_MATRIX_V2[activeHouse.id] || AFFINITY_MATRIX_V2[1];
                    return (
                      <div>
                        <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: activeHouse.envDark, marginBottom: 10 }}>
                          {fa.areasEyebrow}
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr 1fr" : "repeat(4, 1fr)", gap: 10 }}>
                          {FOCUS_AREA_METADATA.map((area, areaIdx) => {
                            const sc = matrixHouse[area.id]?.match ?? aff[area.id] ?? 80;
                            const isTop = sc >= 88;
                            const localizedAreaLabel = ui.common.areaLabels[area.id as keyof typeof ui.common.areaLabels] || area.label;
                            return (
                              <motion.div
                                key={area.id}
                                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.42, delay: areaIdx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                                style={{
                                  padding: "12px 13px",
                                  borderRadius: 14,
                                  background: isTop ? `linear-gradient(155deg, ${activeHouse.bg1} 0%, #FFFDF9 100%)` : "#FAF6F0",
                                  border: isTop ? `1.5px solid ${activeHouse.env}` : "1px solid rgba(16,22,34,0.08)",
                                  boxShadow: isTop ? `0 10px 24px -16px ${activeHouse.env}` : "none"
                                }}
                              >
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6, marginBottom: 6 }}>
                                  <span style={{ fontSize: 11.5, fontWeight: 700, color: "#384357" }}>
                                    {localizedAreaLabel.split(" ")[0]}
                                  </span>
                                  {isTop && (
                                    <span style={{ fontSize: 9, fontWeight: 900, color: activeHouse.env, letterSpacing: "0.08em" }}>
                                      ★
                                    </span>
                                  )}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                                  <span style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: 15.5, fontWeight: 900, color: isTop ? activeHouse.env : "#101622" }}>
                                    {sc}%
                                  </span>
                                  <div style={{ flex: 1, height: 6, borderRadius: 999, background: "rgba(16,22,34,0.09)", overflow: "hidden" }}>
                                    <motion.div
                                      initial={{ width: "0%" }}
                                      whileInView={{ width: `${sc}%` }}
                                      viewport={{ once: true, amount: 0.2 }}
                                      transition={{ duration: 0.8, delay: 0.1 + areaIdx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                                      style={{
                                        height: "100%",
                                        borderRadius: 999,
                                        background: isTop
                                          ? `linear-gradient(90deg, ${activeHouse.env} 0%, #D99B26 100%)`
                                          : "rgba(16,22,34,0.36)"
                                      }}
                                    />
                                  </div>
                                </div>
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* PONTE OBSIDIAN PARA O PRÓXIMO ANIVERSÁRIO + CTA */}
                  <motion.div
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                    style={{ borderRadius: 20, padding: isMob ? "18px 16px" : "22px 24px", background: "#0B101B", color: "#FFF8E6" }}
                  >
                    <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5D993", marginBottom: 6 }}>
                      {formatUiTemplate(pastUi.bridgeTitle, { year: result.nextYear })}
                    </div>
                    <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,248,230,0.9)", margin: "0 0 16px" }}>
                      {formatUiTemplate(pastUi.bridgeBody, {
                        code: activeHouse.code,
                        city: translateCity(result.cityShort, locale),
                        year: result.nextYear
                      })}
                    </p>
                    <button
                      type="button"
                      className="v2-specular-btn v2-specular-gold"
                      style={{ width: "100%", height: 54 }}
                      onClick={() => navigate("/consultar")}
                    >
                      {user && availableCredits > 0
                        ? formatUiTemplate(fa.ctaWithCredits, { year: result.nextYear })
                        : formatUiTemplate(fa.ctaPickHouse, { year: result.nextYear })}
                    </button>
                  </motion.div>

                  {/* AÇÕES SECUNDÁRIAS (TRAVA OPÇÃO A VS ADMIN) */}
                  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                    {isAccountLocked ? (
                      <Link
                        to="/consultar?mode=city"
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: activeHouse.envDark,
                          textDecoration: "none",
                          padding: "6px 2px"
                        }}
                      >
                        {pastUi.testOtherPaidCta}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          try { sessionStorage.removeItem(FREE_AUDIT_STORAGE_KEY); } catch { /* ignore */ }
                          setProofAnswers({});
                          setProofStep(0);
                          setResult(null);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          padding: "6px 4px",
                          fontSize: 13,
                          fontWeight: 700,
                          color: "rgba(16,22,34,0.68)",
                          cursor: "pointer"
                        }}
                      >
                        {fa.tryOtherCity}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={savingFree || Boolean(result.savedId)}
                      onClick={handleSaveFreeResult}
                      style={{
                        background: "none",
                        border: "none",
                        padding: "6px 4px",
                        fontSize: 13,
                        fontWeight: 700,
                        color: result.savedId ? "#0A4B37" : activeHouse.env,
                        cursor: result.savedId ? "default" : "pointer"
                      }}
                    >
                      {result.savedId ? fa.savedInHistory : savingFree ? ui.common.saving : fa.saveInHistory}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="free" />
    </div>
  );
}
