import { useState, useRef, useEffect, useCallback } from "react";
import { resolveSearchTerm } from "@/lib/cityAliases";
import { useV2Ui } from "@/v2/i18n/useV2Ui";

export interface CityCoords {
  lat: number;
  lon: number;
}

interface CityAutocompleteProps {
  value: string;
  onChange: (value: string, isValid: boolean, coords?: CityCoords) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  invalid?: boolean;
  variant?: "dark" | "light";
}

interface CityFeature {
  properties: { name?: string; state?: string; country?: string };
  geometry: { type: string; coordinates: [number, number] };
}

export interface CitySuggestionItem {
  display: string;
  coords: CityCoords;
}

const searchCache = new Map<string, CitySuggestionItem[]>();

function normalizeKey(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function cleanAdmin1(admin1?: string, cityName?: string): string | undefined {
  if (!admin1) return undefined;
  const cleaned = admin1
    .replace(/^Canton of\s+/i, "")
    .replace(/\s+(Region|Municipality|District|Prefecture|Governorate|Province|Department|Oblast)$/i, "")
    .trim();
  if (!cleaned) return undefined;
  if (cityName && normalizeKey(cleaned) === normalizeKey(cityName)) return undefined;
  return cleaned;
}

async function fetchOpenMeteo(
  searchTerm: string,
  signal?: AbortSignal
): Promise<CitySuggestionItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener("abort", onParentAbort, { once: true });

  try {
    // ALWAYS language=en (foundation rule: prevents PT exonyms from breaking Render API/Nominatim/Wikimedia,
    // while preserving native accented Brazilian city names like São Paulo, Florianópolis, Surubim, Brasília).
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      searchTerm
    )}&count=8&language=en&format=json`;
    const r = await fetch(url, { signal: controller.signal });
    if (!r.ok) return [];
    const d = await r.json();
    if (!Array.isArray(d?.results)) return [];

    const seen = new Set<string>();
    const items: CitySuggestionItem[] = [];
    for (const row of d.results) {
      if (!row?.name || row.latitude == null || row.longitude == null) continue;
      const admin = cleanAdmin1(row.admin1, row.name);
      const parts = [row.name, admin, row.country].filter(Boolean);
      const display = parts.join(", ");
      const key = normalizeKey(display);
      if (!display || seen.has(key)) continue;
      seen.add(key);
      items.push({
        display,
        coords: { lat: Number(row.latitude), lon: Number(row.longitude) },
      });
      if (items.length >= 6) break;
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

async function fetchPhotonFallback(
  searchTerm: string,
  signal?: AbortSignal
): Promise<CitySuggestionItem[]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2800);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener("abort", onParentAbort, { once: true });

  try {
    const r = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(searchTerm)}&limit=6&lang=en`,
      { signal: controller.signal }
    );
    if (!r.ok) return [];
    const d = await r.json();
    if (!Array.isArray(d?.features)) return [];

    const seen = new Set<string>();
    const items: CitySuggestionItem[] = [];
    for (const f of d.features as CityFeature[]) {
      const p = f.properties;
      const parts = [p.name, p.state, p.country].filter(Boolean);
      const display = parts.join(", ");
      const key = normalizeKey(display);
      if (!display || seen.has(key)) continue;
      seen.add(key);
      items.push({
        display,
        coords: {
          lon: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
        },
      });
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onParentAbort);
  }
}

/**
 * Resolve uma única cidade (display + coords) via Open-Meteo (language=en) + fallback Photon (lang=en).
 * Fonte única usada por ConsultV2, FreeAuditV2, pastAuditClient e SolarPassportCityModal.
 */
export async function resolveCitySingle(rawQuery: string): Promise<CitySuggestionItem | null> {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2) return null;
  const searchTerm = resolveSearchTerm(trimmed);
  const cacheKey = normalizeKey(searchTerm);
  const cached = searchCache.get(cacheKey);
  if (cached && cached.length > 0) return cached[0];

  let items = await fetchOpenMeteo(searchTerm);
  if (items.length === 0 && trimmed.includes(",")) {
    const cityOnly = resolveSearchTerm(trimmed.split(",")[0].trim());
    if (cityOnly.length >= 2) {
      items = await fetchOpenMeteo(cityOnly);
    }
  }
  if (items.length === 0) {
    items = await fetchPhotonFallback(searchTerm);
  }
  if (items.length > 0) {
    searchCache.set(cacheKey, items);
    return items[0];
  }
  return null;
}

const CityAutocomplete = ({
  value,
  onChange,
  placeholder,
  required,
  className,
  invalid,
  variant = "dark",
}: CityAutocompleteProps) => {
  const { locale, ui } = useV2Ui();
  const searchingLabel = {
    pt: "Buscando cidades...",
    es: "Buscando ciudades...",
    en: "Searching cities...",
    fr: "Recherche de villes...",
    it: "Ricerca città...",
  }[locale] || "Searching cities...";
  const [suggestions, setSuggestions] = useState<CitySuggestionItem[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searching, setSearching] = useState(false);
  const [isValid, setIsValid] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();
  const abortRef = useRef<AbortController | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchCities = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    const searchTerm = resolveSearchTerm(trimmed);
    const cacheKey = normalizeKey(searchTerm);
    const cached = searchCache.get(cacheKey);
    if (cached) {
      setSuggestions(cached);
      setShowSuggestions(cached.length > 0);
      setSearching(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setSearching(true);

    try {
      // Primary: Open-Meteo Geocoding API (language=en + PT-BR alias translation via cityAliases.ts)
      let items = await fetchOpenMeteo(searchTerm, controller.signal);
      // If user typed "Cidade, Estado" (comma), retry Open-Meteo with resolved city part only
      if (items.length === 0 && trimmed.includes(",")) {
        const cityOnly = resolveSearchTerm(trimmed.split(",")[0].trim());
        if (cityOnly.length >= 2) {
          items = await fetchOpenMeteo(cityOnly, controller.signal);
        }
      }
      // Secondary fallback: Photon (with 2.8s hard timeout)
      if (items.length === 0 && !controller.signal.aborted) {
        items = await fetchPhotonFallback(searchTerm, controller.signal);
      }
      if (controller.signal.aborted) return;

      if (items.length > 0) {
        searchCache.set(cacheKey, items);
      }
      setSuggestions(items);
      setShowSuggestions(items.length > 0);
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  }, []);

  const handleInput = (val: string) => {
    onChange(val, false);
    setIsValid(false);
    clearTimeout(timerRef.current);
    if (val.trim().length < 2) {
      abortRef.current?.abort();
      setSuggestions([]);
      setShowSuggestions(false);
      setSearching(false);
      return;
    }
    setSearching(true);
    timerRef.current = setTimeout(() => {
      void fetchCities(val);
    }, 220);
  };

  const selectCity = (item: CitySuggestionItem) => {
    clearTimeout(timerRef.current);
    abortRef.current?.abort();
    onChange(item.display, true, item.coords);
    setIsValid(true);
    setSearching(false);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const isUnstyled = Boolean(className?.includes("bg-transparent"));
  const isLight = variant === "light";

  return (
    <div ref={containerRef} className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => handleInput(e.target.value)}
        onFocus={() => {
          if (suggestions.length > 0) {
            setShowSuggestions(true);
          } else if (!isValid && value.trim().length >= 2) {
            void fetchCities(value);
          }
        }}
        placeholder={placeholder}
        required={required}
        className={
          isUnstyled
            ? `w-full h-full ${isLight ? "text-[#111520]" : "text-white"} focus:outline-none transition-all duration-300 ${className || ""}`
            : isLight
            ? `w-full min-h-[46px] sm:min-h-[50px] h-[46px] sm:h-[50px] bg-white border-[1.5px] rounded-[14px] px-3.5 py-2 text-[#111520] placeholder:text-[#111520]/40 text-base font-semibold focus:outline-none focus:ring-2 focus:ring-[#D99B26]/35 transition-all duration-200 ${invalid && !isValid ? "border-red-500/60" : "border-[#101622]/15 focus:border-[#101622]/45"} ${className || ""}`
            : `w-full h-full bg-white/5 border rounded-xl px-4 text-white placeholder:text-white/30 text-base sm:text-sm focus:outline-none focus:bg-white/[0.08] transition-all duration-300 ${invalid && !isValid ? "border-red-500/50" : "border-white/10 focus:border-[#C9A227]/50"} ${className || ""}`
        }
        autoComplete="off"
      />
      {(showSuggestions && suggestions.length > 0) || searching ? (
        <div
          className={
            isLight
              ? "absolute top-full left-0 right-0 mt-1.5 bg-[#FFFDF9] border border-[#111520]/16 rounded-xl overflow-hidden z-[120] shadow-[0_20px_50px_rgba(17,21,32,0.22)] max-h-[260px] overflow-y-auto"
              : "absolute top-full left-0 right-0 mt-1.5 bg-[#0A0C10]/98 backdrop-blur-xl border border-white/15 rounded-xl overflow-hidden z-[120] shadow-2xl max-h-[260px] overflow-y-auto"
          }
        >
          {searching && suggestions.length === 0 ? (
            <div
              className={
                isLight
                  ? "px-4 py-3 text-xs font-semibold text-[#54637F]"
                  : "px-4 py-3 text-xs font-semibold text-white/60"
              }
            >
              {searchingLabel}
            </div>
          ) : (
            suggestions.map((item, i) => (
              <div
                key={`${item.display}-${i}`}
                role="option"
                className={
                  isLight
                    ? "px-4 py-3 cursor-pointer hover:bg-[#F4EFE6] flex items-center gap-3 text-[#111520] text-sm font-medium transition-colors border-b border-[#111520]/8 last:border-0"
                    : "px-4 py-3 cursor-pointer hover:bg-white/10 flex items-center gap-3 text-white/85 text-sm transition-colors border-b border-white/5 last:border-0"
                }
                onMouseDown={(e) => {
                  e.preventDefault();
                  selectCity(item);
                }}
                onClick={() => selectCity(item)}
              >
                <svg
                  className="w-4 h-4 text-[#C9A227] shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{item.display}</span>
              </div>
            ))
          )}
        </div>
      ) : null}
      {invalid && !isValid && (
        <p className="text-destructive text-[11px] font-semibold mt-1">
          {ui.cityAutocomplete.selectOptionError}
        </p>
      )}
    </div>
  );
};

export default CityAutocomplete;
