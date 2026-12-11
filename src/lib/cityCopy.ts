import type { SupportedLocale } from "./i18n";
import { translateCity } from "./astroI18n";

/**
 * Utilitário para personalizar textos do dossiê com o nome real da cidade calculada,
 * respeitando as preposições naturais de cada idioma suportado (PT, ES, EN, FR, IT).
 */

const MASCULINE_CITIES = new Set([
  "rio de janeiro",
  "porto",
  "cairo",
  "recife",
  "funchal",
  "panama",
  "panamá",
  "porto alegre",
  "porto seguro",
  "porto velho",
  "guaruja",
  "guarujá",
  "rio branco",
]);

const FEMININE_CITIES = new Set([
  "cidade do mexico",
  "cidade do méxico",
  "cidade do cabo",
  "cidade do panama",
  "cidade do panamá",
  "bahia",
  "patagonia",
  "patagônia",
  "provence",
  "madeira",
  "sicilia",
  "sicília",
  "toscana",
]);

const PLURAL_FEMININE_CITIES = new Set([
  "maldivas",
  "ilhas maldivas",
  "bahamas",
  "seychelles",
  "canarias",
  "canárias",
]);

function normalizeKey(str: string): string {
  return str
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function extractShortCityName(fullCity?: string | null): string {
  if (!fullCity) return "";
  const first = fullCity.split(",")[0].trim();
  return first.replace(/\s*\([^)]*\)\s*/g, "").trim() || first;
}

export function formatEmCidade(
  fullCity?: string | null,
  locale: SupportedLocale = "pt"
): string {
  const rawCity = extractShortCityName(fullCity);
  const city = rawCity ? translateCity(rawCity, locale) : "";
  if (!city) {
    if (locale === "es") return "en esa ciudad";
    if (locale === "en") return "in that city";
    if (locale === "fr") return "dans cette ville";
    if (locale === "it") return "in quella città";
    return "nessa cidade";
  }

  if (locale === "es") return `en ${city}`;
  if (locale === "en") return `in ${city}`;
  if (locale === "fr") {
    const key = normalizeKey(city);
    if (PLURAL_FEMININE_CITIES.has(key) || key.startsWith("illes") || key.startsWith("iles")) {
      return `aux ${city}`;
    }
    if (key === "cairo" || key === "caire" || key === "le caire") {
      return "au Caire";
    }
    if (key === "le cap") {
      return "au Cap";
    }
    return `à ${city}`;
  }
  if (locale === "it") {
    const key = normalizeKey(city);
    if (PLURAL_FEMININE_CITIES.has(key)) return `alle ${city}`;
    if (key === "cairo" || key === "il cairo") return "al Cairo";
    if (key === "l'avana") return "all'Avana";
    return `a ${city}`;
  }

  const key = normalizeKey(city);
  if (PLURAL_FEMININE_CITIES.has(key) || key.startsWith("ilhas ")) {
    return `nas ${city}`;
  }
  if (FEMININE_CITIES.has(key) || key.startsWith("cidade d")) {
    return `na ${city}`;
  }
  if (MASCULINE_CITIES.has(key)) {
    return `no ${city}`;
  }
  return `em ${city}`;
}

const DEFAULT_SOLAR_CITY_BY_LOCALE: Record<SupportedLocale, string> = {
  pt: "sua cidade solar",
  es: "tu ciudad solar",
  en: "your solar city",
  fr: "votre ville solaire",
  it: "la tua città solare",
};

export function interpolateCityCopy(
  text: string | undefined | null,
  fullCity?: string | null,
  locale: SupportedLocale = "pt"
): string {
  if (!text) return "";
  const shortRaw = extractShortCityName(fullCity);
  const city = (shortRaw ? translateCity(shortRaw, locale) : "") || DEFAULT_SOLAR_CITY_BY_LOCALE[locale] || "sua cidade solar";
  const emCidade = formatEmCidade(fullCity, locale);
  const emCidadeCap = emCidade.charAt(0).toUpperCase() + emCidade.slice(1);
  return text
    .replace(/\bEm \{cidade\}/g, emCidadeCap)
    .replace(/\bem \{cidade\}/g, emCidade)
    .replace(/\{em_cidade\}/g, emCidade)
    .replace(/\{cidade\}/g, city);
}
