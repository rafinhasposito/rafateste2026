import type { SupportedLocale } from "./i18n";

const norm = (s: string) =>
  (s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

const SIGN_TRANSLATIONS: Record<string, Record<SupportedLocale, string>> = {
  aries: { pt: "Áries", es: "Aries", en: "Aries", fr: "Bélier", it: "Ariete" },
  touro: { pt: "Touro", es: "Tauro", en: "Taurus", fr: "Taureau", it: "Toro" },
  gemeos: { pt: "Gêmeos", es: "Géminis", en: "Gemini", fr: "Gémeaux", it: "Gemelli" },
  cancer: { pt: "Câncer", es: "Cáncer", en: "Cancer", fr: "Cancer", it: "Cancro" },
  leao: { pt: "Leão", es: "Leo", en: "Leo", fr: "Lion", it: "Leone" },
  virgem: { pt: "Virgem", es: "Virgo", en: "Virgo", fr: "Vierge", it: "Vergine" },
  libra: { pt: "Libra", es: "Libra", en: "Libra", fr: "Balance", it: "Bilancia" },
  escorpiao: { pt: "Escorpião", es: "Escorpio", en: "Scorpio", fr: "Scorpion", it: "Scorpione" },
  sagitario: { pt: "Sagitário", es: "Sagitario", en: "Sagittarius", fr: "Sagittaire", it: "Sagittario" },
  capricornio: { pt: "Capricórnio", es: "Capricornio", en: "Capricorn", fr: "Capricorne", it: "Capricorno" },
  aquario: { pt: "Aquário", es: "Acuario", en: "Aquarius", fr: "Verseau", it: "Acquario" },
  peixes: { pt: "Peixes", es: "Piscis", en: "Pisces", fr: "Poissons", it: "Pesci" },
};

const ELEMENT_TRANSLATIONS: Record<string, Record<SupportedLocale, string>> = {
  fogo: { pt: "Fogo", es: "Fuego", en: "Fire", fr: "Feu", it: "Fuoco" },
  terra: { pt: "Terra", es: "Tierra", en: "Earth", fr: "Terre", it: "Terra" },
  ar: { pt: "Ar", es: "Aire", en: "Air", fr: "Air", it: "Aria" },
  agua: { pt: "Água", es: "Agua", en: "Water", fr: "Eau", it: "Acqua" },
};

const CONTINENT_TRANSLATIONS: Record<string, Record<SupportedLocale, string>> = {
  americas: { pt: "Américas", es: "Américas", en: "Americas", fr: "Amériques", it: "Americhe" },
  europa: { pt: "Europa", es: "Europa", en: "Europe", fr: "Europe", it: "Europa" },
  asia: { pt: "Ásia", es: "Asia", en: "Asia", fr: "Asie", it: "Asia" },
  africa: { pt: "África", es: "África", en: "Africa", fr: "Afrique", it: "Africa" },
  oceania: { pt: "Oceania", es: "Oceanía", en: "Oceania", fr: "Océanie", it: "Oceania" },
  "oriente medio": { pt: "Oriente Médio", es: "Medio Oriente", en: "Middle East", fr: "Moyen-Orient", it: "Medio Oriente" },
};

const COUNTRY_TRANSLATIONS: Record<string, Record<SupportedLocale, string>> = {
  brasil: { pt: "Brasil", es: "Brasil", en: "Brazil", fr: "Brésil", it: "Brasile" },
  eua: { pt: "EUA", es: "EE. UU.", en: "USA", fr: "États-Unis", it: "USA" },
  "estados unidos": { pt: "Estados Unidos", es: "Estados Unidos", en: "United States", fr: "États-Unis", it: "Stati Uniti" },
  "reino unido": { pt: "Reino Unido", es: "Reino Unido", en: "United Kingdom", fr: "Royaume-Uni", it: "Regno Unito" },
  franca: { pt: "França", es: "Francia", en: "France", fr: "France", it: "Francia" },
  italia: { pt: "Itália", es: "Italia", en: "Italy", fr: "Italie", it: "Italia" },
  espanha: { pt: "Espanha", es: "España", en: "Spain", fr: "Espagne", it: "Spagna" },
  alemanha: { pt: "Alemanha", es: "Alemania", en: "Germany", fr: "Allemagne", it: "Germania" },
  holanda: { pt: "Holanda", es: "Países Bajos", en: "Netherlands", fr: "Pays-Bas", it: "Paesi Bassi" },
  suica: { pt: "Suíça", es: "Suiza", en: "Switzerland", fr: "Suisse", it: "Svizzera" },
  turquia: { pt: "Turquia", es: "Turquía", en: "Turkey", fr: "Turquie", it: "Turchia" },
  grecia: { pt: "Grécia", es: "Grecia", en: "Greece", fr: "Grèce", it: "Grecia" },
  japao: { pt: "Japão", es: "Japón", en: "Japan", fr: "Japon", it: "Giappone" },
  "africa do sul": { pt: "África do Sul", es: "Sudáfrica", en: "South Africa", fr: "Afrique du Sud", it: "Sudafrica" },
  egito: { pt: "Egito", es: "Egipto", en: "Egypt", fr: "Égypte", it: "Egitto" },
  marrocos: { pt: "Marrocos", es: "Marruecos", en: "Morocco", fr: "Maroc", it: "Marocco" },
  "nova zelandia": { pt: "Nova Zelândia", es: "Nueva Zelanda", en: "New Zealand", fr: "Nouvelle-Zélande", it: "Nuova Zelanda" },
  austria: { pt: "Áustria", es: "Austria", en: "Austria", fr: "Autriche", it: "Austria" },
  suecia: { pt: "Suécia", es: "Suecia", en: "Sweden", fr: "Suède", it: "Svezia" },
  noruega: { pt: "Noruega", es: "Noruega", en: "Norway", fr: "Norvège", it: "Norvegia" },
  dinamarca: { pt: "Dinamarca", es: "Dinamarca", en: "Denmark", fr: "Danemark", it: "Danimarca" },
  belgica: { pt: "Bélgica", es: "Bélgica", en: "Belgium", fr: "Belgique", it: "Belgio" },
  irlanda: { pt: "Irlanda", es: "Irlanda", en: "Ireland", fr: "Irlande", it: "Irlanda" },
  "republica checa": { pt: "República Checa", es: "República Checa", en: "Czech Republic", fr: "Tchéquie", it: "Repubblica Ceca" },
  hungria: { pt: "Hungria", es: "Hungría", en: "Hungary", fr: "Hongrie", it: "Ungheria" },
  croacia: { pt: "Croácia", es: "Croacia", en: "Croatia", fr: "Croatie", it: "Croazia" },
  canada: { pt: "Canadá", es: "Canadá", en: "Canada", fr: "Canada", it: "Canada" },
  mexico: { pt: "México", es: "México", en: "Mexico", fr: "Mexique", it: "Messico" },
  argentina: { pt: "Argentina", es: "Argentina", en: "Argentina", fr: "Argentine", it: "Argentina" },
  australia: { pt: "Austrália", es: "Australia", en: "Australia", fr: "Australie", it: "Australia" },
  "emirados arabes": { pt: "Emirados Árabes", es: "Emiratos Árabes", en: "UAE", fr: "Émirats Arabes Unis", it: "Emirati Arabi" },
  tailandia: { pt: "Tailândia", es: "Tailandia", en: "Thailand", fr: "Thaïlande", it: "Tailandia" },
  indonesia: { pt: "Indonésia", es: "Indonesia", en: "Indonesia", fr: "Indonésie", it: "Indonesia" },
  singapura: { pt: "Singapura", es: "Singapur", en: "Singapore", fr: "Singapour", it: "Singapore" },
  portugal: { pt: "Portugal", es: "Portugal", en: "Portugal", fr: "Portugal", it: "Portogallo" },
  islandia: { pt: "Islândia", es: "Islandia", en: "Iceland", fr: "Islande", it: "Islanda" },
  israel: { pt: "Israel", es: "Israel", en: "Israel", fr: "Israël", it: "Israele" },
  china: { pt: "China", es: "China", en: "China", fr: "Chine", it: "Cina" },
  "coreia do sul": { pt: "Coreia do Sul", es: "Corea del Sur", en: "South Korea", fr: "Corée du Sud", it: "Corea del Sud" },
  chile: { pt: "Chile", es: "Chile", en: "Chile", fr: "Chili", it: "Cile" },
  peru: { pt: "Peru", es: "Perú", en: "Peru", fr: "Pérou", it: "Perù" },
  colombia: { pt: "Colômbia", es: "Colombia", en: "Colombia", fr: "Colombie", it: "Colombia" },
  uruguai: { pt: "Uruguai", es: "Uruguay", en: "Uruguay", fr: "Uruguay", it: "Uruguay" },
};

export function translateSign(sign: string | null | undefined, locale: SupportedLocale): string {
  if (!sign) return "";
  if (locale === "pt") return sign;
  const entry = SIGN_TRANSLATIONS[norm(sign)];
  return entry ? entry[locale] : sign;
}

export function translateElement(element: string | null | undefined, locale: SupportedLocale): string {
  if (!element) return "";
  if (locale === "pt") return element;
  const entry = ELEMENT_TRANSLATIONS[norm(element)];
  return entry ? entry[locale] : element;
}

export function translateContinent(continent: string | null | undefined, locale: SupportedLocale): string {
  if (!continent) return "";
  if (locale === "pt") return continent;
  const entry = CONTINENT_TRANSLATIONS[norm(continent)];
  return entry ? entry[locale] : continent;
}

export function translateCountry(country: string | null | undefined, locale: SupportedLocale): string {
  if (!country) return "";
  if (locale === "pt") return country;
  const entry = COUNTRY_TRANSLATIONS[norm(country)];
  return entry ? entry[locale] : country;
}

export function getDateLocaleTag(locale: SupportedLocale): string {
  switch (locale) {
    case "es":
      return "es-ES";
    case "en":
      return "en-US";
    case "fr":
      return "fr-FR";
    case "it":
      return "it-IT";
    default:
      return "pt-BR";
  }
}
