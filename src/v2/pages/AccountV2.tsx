import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import GooeyNav from "../components/reactbits/GooeyNav";
import CityAutocomplete from "@/components/CityAutocomplete";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useIsAffiliate } from "@/hooks/useIsAffiliate";
import { supabase } from "@/integrations/supabase/client";
import { normalizeBirthTime } from "@/lib/astro";
import { getUnlockedHousesList } from "@/lib/consultationUnlocks";
import { getDateLocaleTag, translatePlaceDisplay, translateSolarDate } from "@/lib/astroI18n";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import type { SupportedLocale } from "@/lib/i18n";
import type { V2UiMessages } from "../i18n/v2UiPt";
import type { HouseV2 } from "../data/housesV2";
import { SolarIdentityPhotoCard } from "../components/SolarIdentityPhotoCard";
import { SOLAR_CARD_THEMES } from "../components/SolarCard";
import { SolarCoin, formatCredits } from "../components/SolarCoin";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { SolarCockpit365Card } from "../components/SolarCockpit365Card";
import { SolarYearsPassport } from "../components/SolarYearsPassport";
import "../v2.css";

export type SolarFocusId =
  | "dinheiro"
  | "trabalho"
  | "identidade"
  | "amor"
  | "saude"
  | "networking"
  | "rotina"
  | "espiritual";

const FOCUS_ORDER: SolarFocusId[] = [
  "identidade",
  "dinheiro",
  "trabalho",
  "amor",
  "saude",
  "networking",
  "rotina",
  "espiritual"
];

const FOCUS_SYMBOL_URLS: Record<SolarFocusId, string> = {
  dinheiro: "/v2-assets/focus-symbols/dinheiro.png",
  trabalho: "/v2-assets/focus-symbols/trabalho.png",
  identidade: "/v2-assets/focus-symbols/identidade.png",
  amor: "/v2-assets/focus-symbols/amor.png",
  saude: "/v2-assets/focus-symbols/saude.png",
  networking: "/v2-assets/focus-symbols/networking.png",
  rotina: "/v2-assets/focus-symbols/rotina.png",
  espiritual: "/v2-assets/focus-symbols/espiritual.png"
};

const FOCUS_DOT_COLORS: Record<SolarFocusId, string> = {
  dinheiro: "#8C6429",
  trabalho: "#294A80",
  identidade: "#C9A227",
  amor: "#9E1953",
  saude: "#11753F",
  networking: "#5A288E",
  rotina: "#0D6B73",
  espiritual: "#343496"
};

const FOCUS_TO_CONSULT: Record<SolarFocusId, { house: number; intent: string }> = {
  dinheiro: { house: 2, intent: "dinheiro" },
  trabalho: { house: 10, intent: "carreira" },
  identidade: { house: 1, intent: "protagonismo" },
  amor: { house: 7, intent: "amor" },
  saude: { house: 6, intent: "saude" },
  networking: { house: 11, intent: "conexoes" },
  rotina: { house: 6, intent: "saude" },
  espiritual: { house: 12, intent: "paz" }
};

const FOCUS_PREF_COPY: Record<
  SupportedLocale,
  {
    header: string;
    helper: string;
    savedToast: string;
  }
> = {
  pt: {
    header: "✦ SEU FOCO DO ANO",
    helper: "Escolha o foco principal do seu ano — ele tinge seu cartão de perfil e já fica pré-selecionado nas consultas.",
    savedToast: "Foco do perfil salvo: {name}"
  },
  es: {
    header: "✦ TU FOCO DEL AÑO",
    helper: "Elige el foco principal que deseas vivir — personaliza tu tarjeta y queda preseleccionado en tus consultas.",
    savedToast: "Foco guardado: {name}"
  },
  en: {
    header: "✦ YOUR FOCUS FOR THE YEAR",
    helper: "Pick the main focus you want next — it styles your portrait card and pre-selects your consultations.",
    savedToast: "Profile focus saved: {name}"
  },
  fr: {
    header: "✦ VOTRE FOCUS DE L'ANNÉE",
    helper: "Choisissez le focus principal de votre année — il habille votre carte et pré-sélectionne vos consultations.",
    savedToast: "Focus enregistré : {name}"
  },
  it: {
    header: "✦ IL TUO FOCUS DELL'ANNO",
    helper: "Scegli il focus principale del tuo anno — personalizza la tua card e pre-imposta le tue consulenze.",
    savedToast: "Focus salvato: {name}"
  }
};

function readInitialPreferredFocus(userMetaFocus: unknown): SolarFocusId {
  if (typeof userMetaFocus === "string" && FOCUS_ORDER.includes(userMetaFocus as SolarFocusId)) {
    return userMetaFocus as SolarFocusId;
  }
  try {
    const fromLs = localStorage.getItem("ps_preferred_focus");
    if (fromLs && FOCUS_ORDER.includes(fromLs as SolarFocusId)) return fromLs as SolarFocusId;
  } catch { /* ignore */ }
  return "dinheiro";
}

interface ConsultRow {
  id: string;
  name: string;
  year: string;
  mode: string;
  goal: number | null;
  origin: string | null;
  houses_unlocked?: number | null;
  unlocked_houses?: number[] | null;
  result?: any;
  created_at: string;
}

function asCleanCityText(val: unknown): string {
  if (!val) return "";
  if (typeof val === "string") return val.trim();
  if (typeof val === "object") {
    const o = val as Record<string, unknown>;
    const c = typeof o.city === "string" ? o.city.trim() : "";
    const country = typeof o.country === "string" ? o.country.trim() : "";
    if (c && country && !c.toLowerCase().includes(country.toLowerCase())) return `${c}, ${country}`;
    if (c) return c;
    if (typeof o.display_name === "string") return o.display_name.trim();
    if (typeof o.name === "string") return o.name.trim();
  }
  return "";
}

function normalizeCityLabel(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  const parts = clean.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 3) {
    return `${parts[0]}, ${parts[parts.length - 1]}`;
  }
  return parts.join(", ");
}

function parseResultJson(raw: unknown): Record<string, any> | null {
  if (!raw) return null;
  if (typeof raw === "string") {
    try {
      const p = JSON.parse(raw);
      return p && typeof p === "object" ? p : null;
    } catch {
      return null;
    }
  }
  return typeof raw === "object" ? (raw as Record<string, any>) : null;
}

function getConsultCardMeta(row: ConsultRow, getHouseV2: (id: number) => HouseV2, ui: V2UiMessages, locale: SupportedLocale) {
  const fmt = formatUiTemplate;
  const targetHouse = Math.min(12, Math.max(1, Number(row.goal) || 1));
  const house = getHouseV2(targetHouse);
  const resObj = parseResultJson(row.result);
  const bucket = resObj?.results?.[String(targetHouse)] || resObj?.results?.[targetHouse];

  const revealedCityRaw = normalizeCityLabel(
    asCleanCityText(resObj?.chosen_city) ||
      asCleanCityText(bucket?.city) ||
      asCleanCityText(bucket?.options?.highticket) ||
      asCleanCityText(bucket?.options?.acessivel) ||
      asCleanCityText(bucket?.options?.nacional)
  );
  const originCityRaw = normalizeCityLabel(asCleanCityText(row.origin));
  const revealedCity = revealedCityRaw ? translatePlaceDisplay(revealedCityRaw, locale) : "";
  const originCity = originCityRaw ? translatePlaceDisplay(originCityRaw, locale) : "";
  const cityTitle = revealedCity || originCity || fmt(ui.account.routeOfHouse, { code: house.code });
  const distinctOrigin = originCity && originCity !== cityTitle ? originCity : "";

  const unlockedList = getUnlockedHousesList({
    goal: row.goal,
    houses_unlocked: row.houses_unlocked,
    unlocked_houses: row.unlocked_houses,
    result: resObj
  });
  const unlockedCount = Math.max(1, unlockedList.length || Number(row.houses_unlocked) || 1);
  const isFreePastAudit = row.mode === "passado" || Boolean(resObj?.free_past_audit);
  const comboLabel =
    ui.account.cardSingleSub.includes("Reading")
      ? `${unlockedCount}-House Pack`
      : ui.account.cardSingleSub.includes("Maison")
        ? `Pack ${unlockedCount} Maisons`
        : ui.account.cardSingleSub.includes("Consulenza")
          ? `Pacchetto ${unlockedCount} Case`
          : ui.account.cardFullSub.includes("Paquete")
            ? `Paquete ${unlockedCount} Casas`
            : `Pacote ${unlockedCount} Casas`;
  const scopeLabel = isFreePastAudit
    ? ui.account.cardFreeSub
    : unlockedCount >= 12
      ? ui.account.cardFullSub
      : unlockedCount > 1
        ? comboLabel
        : ui.account.cardSingleSub;
  const rawReturnDate = typeof resObj?.return_date === "string" ? resObj.return_date.trim() : "";
  const returnDate = rawReturnDate ? translateSolarDate(rawReturnDate, locale) : "";

  return { targetHouse, house, cityTitle, distinctOrigin, scopeLabel, unlockedCount, returnDate, isFreePastAudit };
}

export default function AccountV2() {
  const { user, profile, loading, refreshProfile, signOut } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { isAffiliate } = useIsAffiliate();
  const { locale, ui, getHouseV2 } = useLocalizedData();
  const ac = ui.account;
  const focusCopy = FOCUS_PREF_COPY[locale] || FOCUS_PREF_COPY.pt;
  const focusMetas = ui.dossierCards.focusArc.metas as Record<SolarFocusId, { tag: string; name: string; subtitle: string }>;
  const fmt = formatUiTemplate;
  const navigate = useNavigate();

  const [fullName, setFullName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCoords, setBirthCoords] = useState<{ lat: number; lon: number } | undefined>();
  const [preferredFocus, setPreferredFocus] = useState<SolarFocusId>(() =>
    readInitialPreferredFocus(user?.user_metadata?.preferred_focus)
  );
  const [saving, setSaving] = useState(false);
  const [savingFocus, setSavingFocus] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [consultations, setConsultations] = useState<ConsultRow[]>([]);
  const [yearFilter, setYearFilter] = useState<string>("all");
  const [editingBirth, setEditingBirth] = useState(false);
  const [editingFocus, setEditingFocus] = useState(false);
  const [mobileTab, setMobileTab] = useState<"consults" | "natal" | "energy">("consults");
  const mobilePhotoInputRef = useRef<HTMLInputElement>(null);
  const [isMob, setIsMob] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  useEffect(() => {
    document.title = ac.pageTitle;
    const onResize = () => setIsMob(window.innerWidth < 820);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [ac.pageTitle]);

  useEffect(() => {
    if (!loading && !user) navigate("/entrar?returnTo=/perfil", { replace: true });
  }, [loading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      const { data: prof } = await supabase
        .from("profiles")
        .select("full_name, birth_date, birth_time, birth_city, birth_lat, birth_lon")
        .eq("user_id", user.id)
        .maybeSingle();

      if (alive && prof) {
        setFullName(prof.full_name || profile?.display_name || sessionStorage.getItem("ps_natal_name") || "");
        setBirthDate(prof.birth_date || sessionStorage.getItem("ps_natal_date") || "");
        setBirthTime(prof.birth_time ? String(prof.birth_time).slice(0, 5) : sessionStorage.getItem("ps_natal_time") || "");
        setBirthCity(prof.birth_city || sessionStorage.getItem("ps_natal_place") || "");
        if (prof.birth_lat && prof.birth_lon) {
          setBirthCoords({ lat: Number(prof.birth_lat), lon: Number(prof.birth_lon) });
        }
      }

      const { data: rows } = await supabase
        .from("consultations")
        .select("id, name, year, mode, goal, origin, houses_unlocked, unlocked_houses, result, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(20);
      if (alive && rows) setConsultations(rows as ConsultRow[]);
    })();
    return () => { alive = false; };
  }, [user, profile?.display_name]);

  useEffect(() => {
    const metaFocus = user?.user_metadata?.preferred_focus;
    if (typeof metaFocus === "string" && FOCUS_ORDER.includes(metaFocus as SolarFocusId)) {
      setPreferredFocus(metaFocus as SolarFocusId);
      try { localStorage.setItem("ps_preferred_focus", metaFocus); } catch { /* ignore */ }
    }
  }, [user?.user_metadata?.preferred_focus]);

  const activeFocusMeta = focusMetas[preferredFocus] || focusMetas.dinheiro;
  const activeFocusConsult = FOCUS_TO_CONSULT[preferredFocus] || FOCUS_TO_CONSULT.dinheiro;

  const handleSelectPreferredFocus = async (focusId: SolarFocusId) => {
    setPreferredFocus(focusId);
    setEditingFocus(false);
    const mapped = FOCUS_TO_CONSULT[focusId] || FOCUS_TO_CONSULT.dinheiro;
    try {
      localStorage.setItem("ps_preferred_focus", focusId);
      localStorage.setItem("ps_preferred_house", String(mapped.house));
    } catch { /* ignore */ }
    const chosenName = focusMetas[focusId]?.name || focusId;
    setSavingFocus(true);
    try {
      await supabase.auth.updateUser({ data: { preferred_focus: focusId, preferred_house: mapped.house } });
    } catch { /* fallback localStorage já salvo */ } finally {
      setSavingFocus(false);
      window.dispatchEvent(new Event("ps:identity-updated"));
      toast.success(fmt(focusCopy.savedToast, { name: chosenName }));
    }
  };

  const handleUploadPhoto = async (dataUrl: string) => {
    if (!user) return;
    setPhotoPreview(dataUrl);
    setUploadingPhoto(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ avatar_url: dataUrl })
        .eq("user_id", user.id);
      if (error) throw error;
      await refreshProfile();
      toast.success(ac.toastPhotoSaved);
    } catch (err: any) {
      toast.error(err?.message || ac.toastPhotoErr);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const safeTime = normalizeBirthTime(birthTime || "12:00") || "12:00";
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          birth_date: birthDate || null,
          birth_time: safeTime,
          birth_city: birthCity.trim() || null,
          birth_lat: birthCoords?.lat ?? null,
          birth_lon: birthCoords?.lon ?? null
        })
        .eq("user_id", user.id);

      if (error) throw error;
      sessionStorage.setItem("ps_natal_name", fullName.trim());
      if (birthDate) sessionStorage.setItem("ps_natal_date", birthDate);
      sessionStorage.setItem("ps_natal_time", safeTime);
      if (birthCity) sessionStorage.setItem("ps_natal_place", birthCity.trim());
      await refreshProfile();
      window.dispatchEvent(new Event("ps:identity-updated"));
      toast.success(ac.toastProfileSaved);
      setEditingBirth(false);
    } catch (err: any) {
      toast.error(err?.message || ac.toastProfileErr);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return null;

  const creditsCount = profile?.credits ?? 0;
  const displayTitleName = fullName || profile?.display_name || user.email?.split("@")[0] || ui.envelope.travelerTitle;
  const hasSavedNatal = Boolean(birthDate || birthCity.trim());
  const avatarSrc = photoPreview || profile?.avatar_url || null;
  const initials = displayTitleName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase() || "PS";
  const mobileTabLabels = {
    pt: { consults: "Consultas", natal: "Dados", energy: "Foco", open: "Abrir", buyShort: "+ Créditos", consultShort: "Nova consulta" },
    es: { consults: "Consultas", natal: "Datos", energy: "Foco", open: "Abrir", buyShort: "+ Créditos", consultShort: "Nueva consulta" },
    en: { consults: "Readings", natal: "Birth Data", energy: "Focus", open: "Open", buyShort: "+ Credits", consultShort: "New reading" },
    fr: { consults: "Lectures", natal: "Naissance", energy: "Focus", open: "Ouvrir", buyShort: "+ Crédits", consultShort: "Nouvelle lecture" },
    it: { consults: "Letture", natal: "Dati", energy: "Focus", open: "Apri", buyShort: "+ Crediti", consultShort: "Nuova lettura" }
  }[locale];

  // ── MOBILE NATIVE APP ARCHITECTURE (< 820px: Instagram / Apple Wallet density) ──
  if (isMob) {
    const years = Array.from(new Set(consultations.map((c) => String(c.year || "")).filter(Boolean))).sort((a, b) =>
      b.localeCompare(a)
    );
    const filteredConsults = consultations.filter(
      (row) => yearFilter === "all" || String(row.year) === yearFilter
    );

    return (
      <div className="v2-root">
        <V2TopNav activeTab="account" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

        <main
          style={{
            minHeight: "100dvh",
            background: "linear-gradient(165deg, #F6EEE4 0%, #EDE1D2 100%)",
            padding: "66px 14px calc(86px + env(safe-area-inset-bottom, 0px))"
          }}
        >
          <div style={{ maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10 }}>
            {/* 1. COMPACT NATIVE PROFILE HEADER (Instagram / Apple Account style) */}
            <section
              style={{
                background: "#FFFDF9",
                borderRadius: 20,
                border: "1px solid rgba(16,22,34,0.08)",
                padding: "13px 14px",
                boxShadow: "0 10px 26px -18px rgba(16,22,34,0.2)",
                display: "flex",
                flexDirection: "column",
                gap: 11
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {/* Compact 58px circular avatar with 1-tap photo upload */}
                <button
                  type="button"
                  onClick={() => mobilePhotoInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  aria-label="Alterar foto de perfil"
                  style={{
                    position: "relative",
                    width: 58,
                    height: 58,
                    borderRadius: 999,
                    padding: 2,
                    border: "none",
                    background: SOLAR_CARD_THEMES[preferredFocus]?.bg || "linear-gradient(135deg, #C9A227, #8B5E12)",
                    cursor: "pointer",
                    flexShrink: 0
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 999,
                      overflow: "hidden",
                      background: "#101622",
                      color: "#FFF8E6",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 18,
                      fontWeight: 800,
                      border: "2px solid #FFFDF9"
                    }}
                  >
                    {avatarSrc ? (
                      <img src={avatarSrc} alt={displayTitleName} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <span>{initials}</span>
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    style={{
                      position: "absolute",
                      right: -2,
                      bottom: -2,
                      width: 20,
                      height: 20,
                      borderRadius: 999,
                      background: "#101622",
                      color: "#F5D993",
                      border: "1.5px solid #FFFDF9",
                      display: "grid",
                      placeItems: "center",
                      fontSize: 10
                    }}
                  >
                    +
                  </span>
                </button>
                <input
                  ref={mobilePhotoInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") {
                          void handleUploadPhoto(reader.result);
                        }
                      };
                      reader.readAsDataURL(f);
                    }
                    e.currentTarget.value = "";
                  }}
                />

                {/* Name + Email + Compact Focus Pill */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <h1
                      className="v2-serif"
                      style={{
                        fontSize: 22,
                        lineHeight: 1.12,
                        color: "#101622",
                        margin: 0,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {displayTitleName}
                    </h1>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                      {isAffiliate && (
                        <Link
                          to="/afiliado"
                          style={{
                            height: 26,
                            padding: "0 9px",
                            borderRadius: 999,
                            background: "#F5EFE6",
                            border: "1px solid rgba(16,22,34,0.1)",
                            color: "#101622",
                            fontSize: 10.5,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            textDecoration: "none"
                          }}
                        >
                          {ac.partnerBtn}
                        </Link>
                      )}
                      {isAdmin && (
                        <Link
                          to="/admin"
                          style={{
                            height: 26,
                            padding: "0 9px",
                            borderRadius: 999,
                            background: "#F5EFE6",
                            border: "1px solid rgba(16,22,34,0.1)",
                            color: "#101622",
                            fontSize: 10.5,
                            fontWeight: 700,
                            display: "inline-flex",
                            alignItems: "center",
                            textDecoration: "none"
                          }}
                        >
                          {ac.adminBtn}
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          await signOut();
                          navigate("/");
                        }}
                        style={{
                          height: 26,
                          padding: "0 9px",
                          borderRadius: 999,
                          background: "transparent",
                          border: "1px solid rgba(16,22,34,0.14)",
                          color: "#54637F",
                          fontSize: 10.5,
                          fontWeight: 700,
                          cursor: "pointer"
                        }}
                      >
                        {ac.signOutBtn}
                      </button>
                    </div>
                  </div>
                  {user.email && (
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "#54637F",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        marginTop: 2
                      }}
                    >
                      {user.email}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setMobileTab("energy")}
                    style={{
                      marginTop: 5,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "3px 8px",
                      borderRadius: 999,
                      background: "#FAF5EB",
                      border: "1px solid rgba(184,138,30,0.28)",
                      fontSize: 10.5,
                      fontWeight: 700,
                      color: "#8B5E12",
                      cursor: "pointer"
                    }}
                  >
                    <img
                      src={FOCUS_SYMBOL_URLS[preferredFocus]}
                      alt=""
                      aria-hidden="true"
                      style={{ width: 13, height: 13, objectFit: "contain" }}
                    />
                    <span>{activeFocusMeta.name}</span>
                  </button>
                </div>
              </div>

              {/* 2. NATIVE MOBILE WALLET CARD (Apple Wallet / Nubank — 2 clean rows, ZERO text overlap) */}
              <div
                style={{
                  borderRadius: 16,
                  padding: "12px 13px",
                  background: "linear-gradient(135deg, #0B101B 0%, #162238 100%)",
                  color: "#FFF8E6",
                  display: "flex",
                  flexDirection: "column",
                  gap: 10
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 11,
                        background: "rgba(245,217,147,0.12)",
                        border: "1px solid rgba(245,217,147,0.3)",
                        display: "grid",
                        placeItems: "center",
                        flexShrink: 0
                      }}
                    >
                      <SolarCoin size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5D993" }}>
                        {locale === "en" ? "SOLAR BALANCE" : locale === "fr" ? "SOLDE SOLAIRE" : "SALDO SOLAR"}
                      </div>
                      <div className="v2-serif" style={{ fontSize: 19, lineHeight: 1.12, color: "#FFFFFF", fontVariantNumeric: "tabular-nums" }}>
                        {formatCredits(creditsCount, locale)}
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: creditsCount > 0 || isAdmin ? "1fr 1fr" : "1fr",
                    gap: 8
                  }}
                >
                  {(creditsCount > 0 || isAdmin) && (
                    <Link
                      to={`/consultar?mode=house&house=${activeFocusConsult.house}`}
                      style={{
                        height: 40,
                        padding: "0 12px",
                        borderRadius: 999,
                        background: "linear-gradient(135deg, #F5D993 0%, #D99B26 100%)",
                        color: "#101622",
                        fontSize: 12.5,
                        fontWeight: 800,
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        textDecoration: "none",
                        whiteSpace: "nowrap"
                      }}
                    >
                      {mobileTabLabels.consultShort}
                    </Link>
                  )}
                  <Link
                    to="/creditos"
                    style={{
                      height: 40,
                      padding: "0 12px",
                      borderRadius: 999,
                      background: creditsCount > 0 || isAdmin ? "rgba(255,255,255,0.12)" : "linear-gradient(135deg, #F5D993 0%, #D99B26 100%)",
                      color: creditsCount > 0 || isAdmin ? "#FFFDF9" : "#101622",
                      border: creditsCount > 0 || isAdmin ? "1px solid rgba(255,255,255,0.22)" : "none",
                      fontSize: 12.5,
                      fontWeight: 800,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      textDecoration: "none",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {mobileTabLabels.buyShort}
                  </Link>
                </div>
              </div>
            </section>

            {/* 2.5 COCKPIT 365 DIAS (Ciclo Hoje + Trimestre Ativo + Contagem Regressiva) */}
            <SolarCockpit365Card isMob onRequestEditBirth={() => setMobileTab("natal")} />

            {/* 3. SIGNATURE SOLAR ENERGY TAB SWITCHER (Mesmo GooeyNav WebGL2 de "Na Vida Real") */}
            <div style={{ display: "flex", justifyContent: "center", padding: "2px 0" }}>
              <GooeyNav
                items={[
                  { label: `${mobileTabLabels.consults} (${consultations.length})` },
                  { label: mobileTabLabels.natal },
                  { label: mobileTabLabels.energy }
                ]}
                activeIndex={mobileTab === "consults" ? 0 : mobileTab === "natal" ? 1 : 2}
                onChange={(idx) =>
                  setMobileTab(idx === 0 ? "consults" : idx === 1 ? "natal" : "energy")
                }
                theme="light"
                color="#101622"
                activeTextColor="#FFFDF9"
                colors={["#101622", "#E6A94C", "#9A7214"]}
                size="sm"
                frame
                particleCount={14}
                spread={44}
                animationTime={550}
                timeVariance={240}
                gooeyness={0.55}
                wobble={0.5}
              />
            </div>

            {/* 4. CONTEÚDO DA ABA COM TRANSIÇÃO DE ENERGIA (blur-dissolve igual "Na Vida Real") */}
            <AnimatePresence mode="wait">
              <motion.div
                key={mobileTab}
                initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
            {/* 4A. TAB: CONSULTAS (Compact native feed — immediately above the fold!) */}
            {mobileTab === "consults" && (
              <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <SolarYearsPassport consultations={consultations} isMob onRequestEditBirth={() => setMobileTab("natal")} />
                {years.length > 1 && (
                  <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
                    {["all", ...years].map((yr) => {
                      const active = yearFilter === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setYearFilter(yr)}
                          style={{
                            height: 28,
                            padding: "0 11px",
                            borderRadius: 999,
                            border: active ? "1px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                            background: active ? "#101622" : "#FFFDF9",
                            color: active ? "#FFFDF9" : "#384357",
                            fontSize: 11,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                            cursor: "pointer"
                          }}
                        >
                          {yr === "all" ? ac.filterAllCycles : yr}
                        </button>
                      );
                    })}
                  </div>
                )}

                {filteredConsults.length === 0 ? (
                  <div
                    style={{
                      padding: "20px 16px",
                      borderRadius: 18,
                      background: "#FFFDF9",
                      border: "1px solid rgba(16,22,34,0.08)",
                      textAlign: "center"
                    }}
                  >
                    <p style={{ fontSize: 13.5, color: "#384357", margin: "0 0 12px" }}>
                      {ac.emptyHistoryTitle}
                    </p>
                    <Link
                      to="/consultar"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        height: 38,
                        padding: "0 16px",
                        borderRadius: 999,
                        background: "#101622",
                        color: "#FFFDF9",
                        fontSize: 12.5,
                        fontWeight: 800,
                        textDecoration: "none"
                      }}
                    >
                      {ac.doPaidConsultBtn}
                    </Link>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {filteredConsults.map((row) => {
                      const meta = getConsultCardMeta(row, getHouseV2, ui, locale);
                      const travelerFirst = (row.name || fullName || ui.envelope.travelerTitle).trim().split(" ")[0];
                      return (
                        <Link
                          key={row.id}
                          to={
                            meta.isFreePastAudit
                              ? `/consulta-gratis?consultationId=${row.id}`
                              : `/resultado/${meta.targetHouse}?consultationId=${row.id}`
                          }
                          style={{
                            position: "relative",
                            overflow: "hidden",
                            display: "grid",
                            gridTemplateColumns: "38px 1fr auto",
                            gap: 10,
                            alignItems: "center",
                            padding: "10px 11px 10px 14px",
                            borderRadius: 16,
                            background: "#FFFDF9",
                            border: "1px solid rgba(16,22,34,0.08)",
                            boxShadow: "0 6px 18px -14px rgba(16,22,34,0.24)",
                            textDecoration: "none",
                            color: "#101622"
                          }}
                        >
                          <span
                            aria-hidden="true"
                            style={{
                              position: "absolute",
                              left: 0,
                              top: 0,
                              bottom: 0,
                              width: 4,
                              background: meta.house.env
                            }}
                          />
                          <img
                            src={getEnvelopeDataUrl(meta.house, locale)}
                            alt={`${ui.common.houseWord} ${meta.house.code}`}
                            style={{ width: 38, height: "auto", display: "block" }}
                          />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap", marginBottom: 2 }}>
                              <span style={{ fontSize: 11, fontWeight: 800, color: meta.house.env }}>
                                {row.year} · {ui.common.houseWord} {meta.house.code}
                              </span>
                              <span
                                style={{
                                  padding: "1.5px 6px",
                                  borderRadius: 999,
                                  fontSize: 8.5,
                                  fontWeight: 800,
                                  textTransform: "uppercase",
                                  letterSpacing: "0.04em",
                                  background: `${meta.house.env}16`,
                                  color: meta.house.envDark || meta.house.env
                                }}
                              >
                                {meta.scopeLabel}
                              </span>
                            </div>
                            <div
                              className="v2-serif"
                              style={{
                                fontSize: 15.5,
                                lineHeight: 1.15,
                                color: "#101622",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {meta.cityTitle}
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                color: "#54637F",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                marginTop: 1
                              }}
                            >
                              {travelerFirst} · {meta.house.cover}
                            </div>
                          </div>
                          <span
                            style={{
                              height: 28,
                              padding: "0 10px",
                              borderRadius: 999,
                              background: meta.house.env,
                              color: "#FFFDF9",
                              fontSize: 11,
                              fontWeight: 800,
                              display: "inline-flex",
                              alignItems: "center",
                              whiteSpace: "nowrap"
                            }}
                          >
                            {mobileTabLabels.open} ›
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* 4B. TAB: DADOS NATAIS (Compact iOS Settings Card) */}
            {mobileTab === "natal" && (
              <section
                style={{
                  background: "#FFFDF9",
                  borderRadius: 18,
                  border: "1px solid rgba(16,22,34,0.08)",
                  padding: "14px"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
                  <div>
                    <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A6E14" }}>
                      {ui.freeAudit.savedDataHeader}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#101622", marginTop: 2 }}>
                      {hasSavedNatal
                        ? [
                            birthDate ? new Date(`${birthDate}T12:00:00`).toLocaleDateString(getDateLocaleTag(locale)) : null,
                            birthTime || null,
                            birthCity ? translatePlaceDisplay(birthCity, locale) : null
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : ac.updateBirthHeader}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingBirth((v) => !v)}
                    style={{
                      height: 30,
                      padding: "0 11px",
                      borderRadius: 999,
                      border: "1px solid rgba(16,22,34,0.14)",
                      background: "#FAF6F0",
                      color: "#101622",
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      flexShrink: 0
                    }}
                  >
                    {editingBirth ? ui.common.close : ui.freeAudit.changeBtn}
                  </button>
                </div>

                {(editingBirth || !hasSavedNatal) && (
                  <form
                    onSubmit={handleSaveProfile}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                      paddingTop: 10,
                      borderTop: "1px solid rgba(16,22,34,0.08)"
                    }}
                  >
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#54637F" }}>
                        {ac.labelFullName}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        style={{ height: 46, padding: "0 12px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16 }}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#54637F" }}>
                        {ac.labelBirthDate}
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        style={{ height: 46, padding: "0 10px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16 }}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#54637F" }}>
                        {ac.labelBirthTime}
                      </label>
                      <input
                        type="time"
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        style={{ height: 46, padding: "0 10px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 16 }}
                      />
                    </div>
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: "#54637F" }}>
                        {ac.labelBirthCity}
                      </label>
                      <CityAutocomplete
                        value={birthCity}
                        onChange={(val, _valid, coords) => {
                          setBirthCity(val);
                          setBirthCoords(coords ?? null);
                        }}
                        placeholder={ac.placeholderBirthCity}
                        variant="light"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="v2-specular-btn"
                      style={{
                        gridColumn: "1 / -1",
                        width: "100%",
                        height: 48,
                        fontSize: 14
                      }}
                    >
                      {saving ? ui.common.saving : ac.saveBirthBtn}
                    </button>
                  </form>
                )}
              </section>
            )}

            {/* 4C. TAB: ENERGIA DO ANO (Compact 2-col picker + mini card) */}
            {mobileTab === "energy" && (
              <section
                style={{
                  background: "#FFFDF9",
                  borderRadius: 18,
                  border: "1px solid rgba(16,22,34,0.08)",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  gap: 12
                }}
              >
                <div>
                  <div style={{ fontSize: 9.5, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 3 }}>
                    {focusCopy.header}
                  </div>
                  <div style={{ fontSize: 12, color: "#54637F" }}>{focusCopy.helper}</div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 7 }}>
                  {FOCUS_ORDER.map((id) => {
                    const meta = focusMetas[id];
                    const active = id === preferredFocus;
                    const themeBg = SOLAR_CARD_THEMES[id]?.bg;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={savingFocus}
                        onClick={() => void handleSelectPreferredFocus(id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 7,
                          padding: "8px 10px",
                          borderRadius: 12,
                          border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.1)",
                          background: active ? (id === "identidade" ? "#101622" : themeBg) : "#FAF6F0",
                          color: active ? "#FFFDF9" : "#101622",
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: "pointer",
                          textAlign: "left"
                        }}
                      >
                        <img
                          src={FOCUS_SYMBOL_URLS[id]}
                          alt=""
                          aria-hidden="true"
                          style={{ width: 18, height: 18, objectFit: "contain", flexShrink: 0 }}
                        />
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {meta.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div style={{ maxWidth: 210, margin: "4px auto 0", width: "100%" }}>
                  <SolarIdentityPhotoCard
                    photoUrl={avatarSrc}
                    name={displayTitleName}
                    headline={activeFocusMeta.name}
                    subtitle={activeFocusMeta.subtitle}
                    topBadge={activeFocusMeta.tag}
                    focusId={preferredFocus}
                    symbolUrl={FOCUS_SYMBOL_URLS[preferredFocus] || FOCUS_SYMBOL_URLS.dinheiro}
                    onUploadPhoto={handleUploadPhoto}
                    uploading={uploadingPhoto}
                    hideExternalControls
                  />
                </div>
              </section>
            )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        <V2IosTabBar activeTab="account" />
      </div>
    );
  }

  return (
    <div className="v2-root">
      <V2TopNav activeTab="account" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main
        style={{
          minHeight: "100svh",
          background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)",
          padding: isMob ? "78px 18px 96px" : "96px min(4vw, 56px) 84px"
        }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 30 }}>
          {/* TOPO INTEGRADO: CARTÃO SOLAR + PAINEL DA CONTA EM UM ÚNICO SHELL EDITORIAL */}
          <div
            style={{
              background: "#FFFDF9",
              borderRadius: 32,
              border: "1px solid rgba(16,22,34,0.08)",
              padding: isMob ? "18px 16px 22px" : "26px 32px 26px 26px",
              boxShadow: "0 28px 68px -28px rgba(16,22,34,0.2)",
              display: "grid",
              gridTemplateColumns: isMob ? "1fr" : "318px 1fr",
              gap: isMob ? 22 : 34,
              alignItems: "center"
            }}
          >
            <SolarIdentityPhotoCard
              photoUrl={photoPreview || profile?.avatar_url}
              name={displayTitleName}
              headline={activeFocusMeta.name}
              subtitle={activeFocusMeta.subtitle}
              topBadge={activeFocusMeta.tag}
              focusId={preferredFocus}
              symbolUrl={FOCUS_SYMBOL_URLS[preferredFocus] || FOCUS_SYMBOL_URLS.dinheiro}
              onUploadPhoto={handleUploadPhoto}
              uploading={uploadingPhoto}
              hideExternalControls
            />

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 18,
                minWidth: 0
              }}
            >
              {/* Cabeçalho + Identificação */}
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                <div>
                  <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 6 }}>
                    {ac.eyebrow}
                  </div>
                  <h1 className="v2-serif" style={{ fontSize: "clamp(28px, 3.4vw, 40px)", lineHeight: 1.04, color: "#101622", margin: 0 }}>
                    {displayTitleName}
                  </h1>
                  {user.email && (
                    <div style={{ fontSize: 13, color: "#54637F", marginTop: 4 }}>
                      {user.email}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {isAffiliate && (
                    <Link to="/afiliado" className="v2-pill-btn" style={{ height: 36, padding: "0 14px", fontSize: 12 }}>
                      {ac.partnerBtn}
                    </Link>
                  )}
                  {isAdmin && (
                    <Link to="/admin" className="v2-pill-btn" style={{ height: 36, padding: "0 14px", fontSize: 12 }}>
                      {ac.adminBtn}
                    </Link>
                  )}
                  <button
                    type="button"
                    className="v2-pill-btn"
                    style={{ height: 36, padding: "0 14px", fontSize: 12 }}
                    onClick={async () => {
                      await signOut();
                      navigate("/");
                    }}
                  >
                    {ac.signOutBtn}
                  </button>
                </div>
              </div>

              {/* Cartão Obsidian de Saldo & Ação Imediata */}
              <div
                style={{
                  borderRadius: 22,
                  padding: isMob ? "18px 16px" : "20px 24px",
                  background: "linear-gradient(135deg, #0B101B 0%, #162238 100%)",
                  color: "#FFF8E6",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 14,
                  boxShadow: "0 18px 40px -18px rgba(11,16,27,0.55)"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: "rgba(245,217,147,0.12)",
                      border: "1px solid rgba(245,217,147,0.34)",
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0
                    }}
                  >
                    <SolarCoin size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                      {ui.common.brand}
                    </div>
                    <div className="v2-serif" style={{ fontSize: isMob ? 22 : 26, lineHeight: 1.1, color: "#FFFFFF" }}>
                      {formatCredits(creditsCount, locale)}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {(creditsCount > 0 || isAdmin) && (
                    <Link
                      to={`/consultar?mode=intent&intent=${activeFocusConsult.intent}&house=${activeFocusConsult.house}`}
                      className="v2-specular-btn v2-specular-gold"
                      style={{ height: 42, padding: "0 18px", fontSize: 13 }}
                    >
                      {ac.newConsultBtn}
                    </Link>
                  )}
                  <Link
                    to="/creditos"
                    className={creditsCount > 0 || isAdmin ? "v2-pill-btn" : "v2-specular-btn v2-specular-gold"}
                    style={{
                      height: 42,
                      padding: "0 18px",
                      fontSize: 13,
                      ...(creditsCount > 0 || isAdmin
                        ? { background: "rgba(255,255,255,0.12)", color: "#FFFDF9", border: "1px solid rgba(255,255,255,0.22)" }
                        : {})
                    }}
                  >
                    {ac.buyCreditsBtn}
                  </Link>
                </div>
              </div>

              {/* Faixa compacta de Dados Natais — recolhida por padrão (abre ao clicar) */}
              <div
                style={{
                  borderRadius: 18,
                  background: "#FAF6F0",
                  border: "1px solid rgba(16,22,34,0.08)",
                  padding: "14px 16px"
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 3 }}>
                      {ui.freeAudit.savedDataHeader}
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "#101622", lineHeight: 1.4 }}>
                      {hasSavedNatal
                        ? [
                            birthDate ? new Date(`${birthDate}T12:00:00`).toLocaleDateString(getDateLocaleTag(locale)) : null,
                            birthTime || null,
                            birthCity ? translatePlaceDisplay(birthCity, locale) : null
                          ]
                            .filter(Boolean)
                            .join(" · ")
                        : ac.updateBirthHeader}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingBirth((v) => !v)}
                    className="v2-pill-btn"
                    style={{ height: 34, padding: "0 14px", fontSize: 12, background: "#FFFFFF" }}
                  >
                    {editingBirth ? ui.common.close : ui.freeAudit.changeBtn}
                  </button>
                </div>

                {editingBirth && (
                  <form
                    onSubmit={handleSaveProfile}
                    style={{
                      display: "grid",
                      gridTemplateColumns: isMob ? "1fr" : "1fr 1fr",
                      gap: 12,
                      marginTop: 14,
                      paddingTop: 14,
                      borderTop: "1px dashed rgba(16,22,34,0.12)"
                    }}
                  >
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                        {ac.labelFullName}
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        style={{ height: 46, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                        {ac.labelBirthDate}
                      </label>
                      <input
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        style={{ height: 46, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                        {ac.labelBirthTime}
                      </label>
                      <input
                        type="time"
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        style={{ height: 46, padding: "0 14px", borderRadius: 12, border: "1.5px solid rgba(16,22,34,0.14)", fontSize: 15 }}
                      />
                    </div>
                    <div style={{ gridColumn: "1 / -1", display: "flex", flexDirection: "column", gap: 5 }}>
                      <label style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(16,22,34,0.6)" }}>
                        {ac.labelBirthCity}
                      </label>
                      <CityAutocomplete
                        value={birthCity}
                        onChange={(val, _valid, coords) => {
                          setBirthCity(val);
                          setBirthCoords(coords ?? null);
                        }}
                        placeholder={ac.placeholderBirthCity}
                        variant="light"
                      />
                    </div>
                    <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                      <button type="submit" disabled={saving} className="v2-specular-btn" style={{ height: 44, padding: "0 22px", fontSize: 13.5 }}>
                        {saving ? ui.common.saving : ac.saveBirthBtn}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Faixa compacta da Energia / Foco do Ano (pré-cadastrada igual aos dados natais) */}
              <div
                style={{
                  borderRadius: 18,
                  background: "#FAF6F0",
                  border: "1px solid rgba(16,22,34,0.08)",
                  padding: "14px 16px"
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A6E14", marginBottom: 3 }}>
                      {focusCopy.header}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 600, color: "#101622", lineHeight: 1.4 }}>
                      <img
                        src={FOCUS_SYMBOL_URLS[preferredFocus]}
                        alt=""
                        aria-hidden="true"
                        style={{ width: 20, height: 20, objectFit: "contain", flexShrink: 0 }}
                      />
                      <span>
                        {activeFocusMeta.name} · {activeFocusMeta.tag}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={savingFocus}
                    onClick={() => setEditingFocus((v) => !v)}
                    className="v2-pill-btn"
                    style={{ height: 34, padding: "0 14px", fontSize: 12, background: "#FFFFFF" }}
                  >
                    {editingFocus ? ui.common.close : ui.freeAudit.changeBtn}
                  </button>
                </div>

                {editingFocus && (
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 14,
                      borderTop: "1px dashed rgba(16,22,34,0.12)"
                    }}
                  >
                    <div style={{ fontSize: 12, color: "#54637F", marginBottom: 10 }}>
                      {focusCopy.helper}
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: isMob ? "repeat(2, minmax(0, 1fr))" : "repeat(4, minmax(0, 1fr))",
                        gap: 8
                      }}
                    >
                      {FOCUS_ORDER.map((id) => {
                        const meta = focusMetas[id];
                        const active = id === preferredFocus;
                        const themeBg = SOLAR_CARD_THEMES[id]?.bg;
                        const dotColor = FOCUS_DOT_COLORS[id];
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => void handleSelectPreferredFocus(id)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              padding: "8px 10px",
                              borderRadius: 12,
                              border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                              background: active ? (id === "identidade" ? "#101622" : themeBg) : "#FFFFFF",
                              color: active ? "#FFFDF9" : "#101622",
                              fontSize: 12,
                              fontWeight: 700,
                              cursor: "pointer",
                              textAlign: "left",
                              transition: "all 150ms ease"
                            }}
                          >
                            <img
                              src={FOCUS_SYMBOL_URLS[id]}
                              alt=""
                              aria-hidden="true"
                              style={{
                                width: 22,
                                height: 22,
                                objectFit: "contain",
                                flexShrink: 0,
                                filter: active ? "drop-shadow(0 2px 6px rgba(0,0,0,0.4))" : undefined
                              }}
                            />
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                                color: active ? "#FFFDF9" : dotColor === "#C9A227" ? "#101622" : "#101622"
                              }}
                            >
                              {meta.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* COCKPIT 365 DIAS (Desktop) */}
          <div style={{ marginBottom: 24 }}>
            <SolarCockpit365Card isMob={false} onRequestEditBirth={() => setEditingBirth(true)} />
          </div>

          {/* HISTÓRICO DE CONSULTAS — PADRÃO BOARDING PASS COM ENVELOPE LATERAL */}
          <section
            style={{
              background: "rgba(255,253,249,0.72)",
              borderRadius: 30,
              border: "1px solid rgba(16,22,34,0.06)",
              padding: isMob ? "22px 16px" : "30px 30px",
              boxShadow: "0 20px 54px -26px rgba(16,22,34,0.14)"
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14, marginBottom: 18 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
                  {ac.historyEyebrow}
                </div>
                <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 30px)", color: "#101622", marginBottom: 4 }}>
                  {fmt(ac.historyTitle, { count: consultations.length })}
                </h2>
                <p style={{ fontSize: 13.5, color: "#384357", maxWidth: "56ch", lineHeight: 1.45 }}>
                  {ac.historySub}
                </p>
              </div>

              {consultations.length > 0 && (() => {
                const years = Array.from(new Set(consultations.map((c) => String(c.year || "")).filter(Boolean))).sort((a, b) => b.localeCompare(a));
                if (years.length <= 1) return null;
                return (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {["all", ...years].map((yr) => {
                      const active = yearFilter === yr;
                      return (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setYearFilter(yr)}
                          style={{
                            height: 34,
                            padding: "0 13px",
                            borderRadius: 999,
                            border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.14)",
                            background: active ? "#101622" : "#FAF6F0",
                            color: active ? "#FFF8E6" : "#101622",
                            fontSize: 12,
                            fontWeight: 800,
                            cursor: "pointer"
                          }}
                        >
                          {yr === "all" ? ac.filterAllCycles : fmt(ac.filterCycleYear, { year: yr })}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <SolarYearsPassport consultations={consultations} isMob={false} onRequestEditBirth={() => setEditingBirth(true)} />

            {consultations.length === 0 ? (
              <div style={{ padding: 24, borderRadius: 20, background: "#FAF6F0", textAlign: "center" }}>
                <p style={{ fontSize: 15, color: "#384357", marginBottom: 14 }}>
                  {ac.emptyHistoryTitle}
                </p>
                <Link to="/consultar" className="v2-specular-btn">
                  {ac.doPaidConsultBtn}
                </Link>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: isMob ? "1fr" : "repeat(2, minmax(0, 1fr))", gap: 16 }}>
                {consultations
                  .filter((row) => yearFilter === "all" || String(row.year) === yearFilter)
                  .map((row) => {
                    const meta = getConsultCardMeta(row, getHouseV2, ui, locale);
                    const travelerFirst = (row.name || fullName || ui.envelope.travelerTitle).trim().split(" ")[0];
                    return (
                      <Link
                        key={row.id}
                        to={
                          meta.isFreePastAudit
                            ? `/consulta-gratis?consultationId=${row.id}`
                            : `/resultado/${meta.targetHouse}?consultationId=${row.id}`
                        }
                        style={{
                          position: "relative",
                          overflow: "hidden",
                          display: "grid",
                          gridTemplateColumns: isMob ? "64px 1fr" : "92px 1fr",
                          gap: isMob ? 12 : 18,
                          alignItems: "center",
                          padding: isMob ? "14px 14px 14px 18px" : "18px 22px 18px 24px",
                          borderRadius: 24,
                          background: `linear-gradient(115deg, ${meta.house.bg1}26 0%, #FFFDF9 36%)`,
                          border: "1px solid rgba(16,22,34,0.1)",
                          boxShadow: "0 16px 36px -24px rgba(16,22,34,0.22)",
                          textDecoration: "none",
                          color: "#101622",
                          transition: "transform 180ms ease, box-shadow 180ms ease"
                        }}
                      >
                        {/* Barra lateral na cor da Casa acompanhando o raio do card */}
                        <span
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            bottom: 0,
                            width: 6,
                            background: meta.house.env
                          }}
                        />

                        {/* Envelope vertical à esquerda */}
                        <img
                          src={getEnvelopeDataUrl(meta.house, locale)}
                          alt={`${ui.common.houseWord} ${meta.house.code}`}
                          style={{
                            width: "100%",
                            height: "auto",
                            display: "block",
                            filter: "drop-shadow(0 10px 16px rgba(16,22,34,0.16))"
                          }}
                        />

                        {/* Coluna direita fiel ao card de referência: Ano + Pílula/Casa -> Cidade + Subtítulo -> Tracejado -> Nome + Abrir Consulta */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 10, minWidth: 0 }}>
                          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 6 }}>
                            <span
                              className="v2-serif"
                              style={{
                                fontSize: isMob ? 24 : 32,
                                lineHeight: 0.95,
                                color: meta.house.env,
                                letterSpacing: "-0.02em"
                              }}
                            >
                              {row.year}
                            </span>

                            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, maxWidth: "100%" }}>
                              <span
                                style={{
                                  padding: isMob ? "3px 8px" : "4px 10px",
                                  borderRadius: 999,
                                  fontSize: isMob ? 8.5 : 9.5,
                                  fontWeight: 800,
                                  letterSpacing: isMob ? "0.04em" : "0.08em",
                                  textTransform: "uppercase",
                                  background: meta.house.env,
                                  color: "#FFFDF9",
                                  whiteSpace: isMob ? "normal" : "nowrap",
                                  textAlign: "right",
                                  lineHeight: 1.25
                                }}
                              >
                                {meta.scopeLabel}
                              </span>
                              <span
                                className="v2-serif"
                                style={{
                                  fontSize: isMob ? 14 : 17,
                                  lineHeight: 1,
                                  color: meta.house.env
                                }}
                              >
                                {ui.common.houseWord} {meta.house.code}
                              </span>
                            </div>
                          </div>

                          <div style={{ minWidth: 0 }}>
                            <div
                              className="v2-serif"
                              style={{
                                fontSize: isMob ? 18 : 21,
                                lineHeight: 1.12,
                                color: "#101622",
                                marginBottom: 3,
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {meta.cityTitle}
                            </div>
                            <div
                              style={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: "#384357",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                              }}
                            >
                              {meta.house.title}
                            </div>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 10,
                              paddingTop: 10,
                              borderTop: "1px dashed rgba(16,22,34,0.16)"
                            }}
                          >
                            <span style={{ fontSize: 14.5, fontWeight: 800, color: "#101622", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {travelerFirst}
                            </span>
                            <span
                              style={{
                                padding: "7px 14px",
                                borderRadius: 999,
                                background: meta.house.env,
                                color: "#FFFDF9",
                                fontSize: 12,
                                fontWeight: 800,
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                                boxShadow: `0 10px 20px -12px ${meta.house.env}`
                              }}
                            >
                              {ac.openDossierBtn}
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            )}
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="account" />
    </div>
  );
}
