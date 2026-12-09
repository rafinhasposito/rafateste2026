/**
 * Mapa de aliases PT-BR → nome internacional para busca.
 * Quando o usuário digita em português, traduzimos para a busca na API.
 */
export const ptBrCityAliases: Record<string, string> = {
  // EUA
  "nova york": "New York",
  "nova iorque": "New York",
  "sao francisco": "San Francisco",
  "são francisco": "San Francisco",
  "nova orleans": "New Orleans",
  "nova orleanss": "New Orleans",
  "filadelfia": "Philadelphia",
  "filadélfia": "Philadelphia",
  "los angeles": "Los Angeles",
  "las vegas": "Las Vegas",
  "washington": "Washington",
  "houston": "Houston",
  "chicago": "Chicago",
  "miami": "Miami",
  "boston": "Boston",
  "seattle": "Seattle",
  "denver": "Denver",
  "orlando": "Orlando",
  "atlanta": "Atlanta",
  "dallas": "Dallas",
  "portland": "Portland",
  "detroit": "Detroit",
  "honolulu": "Honolulu",

  // Europa
  "londres": "London",
  "edimburgo": "Edinburgh",
  "manchester": "Manchester",
  "paris": "Paris",
  "marselha": "Marseille",
  "bordeus": "Bordeaux",
  "estrasburgo": "Strasbourg",
  "munique": "Munich",
  "berlim": "Berlin",
  "hamburgo": "Hamburg",
  "colonia": "Cologne",
  "colónia": "Cologne",
  "frankfurt": "Frankfurt",
  "dusseldorf": "Düsseldorf",
  "viena": "Vienna",
  "salzburgo": "Salzburg",
  "innsbruck": "Innsbruck",
  "roma": "Rome",
  "veneza": "Venice",
  "florença": "Florence",
  "milao": "Milan",
  "milão": "Milan",
  "napoles": "Naples",
  "nápoles": "Naples",
  "turim": "Turin",
  "bolonha": "Bologna",
  "genebra": "Geneva",
  "zurique": "Zurich",
  "berna": "Bern",
  "lausanne": "Lausanne",
  "amesterdam": "Amsterdam",
  "amesterdão": "Amsterdam",
  "amsterda": "Amsterdam",
  "amsterdã": "Amsterdam",
  "roterdam": "Rotterdam",
  "roterdão": "Rotterdam",
  "haia": "The Hague",
  "bruxelas": "Brussels",
  "bruges": "Bruges",
  "antuerpia": "Antwerp",
  "antuérpia": "Antwerp",
  "copenhaga": "Copenhagen",
  "copenhague": "Copenhagen",
  "estocolmo": "Stockholm",
  "gotemburgo": "Gothenburg",
  "oslo": "Oslo",
  "bergen": "Bergen",
  "helsinquia": "Helsinki",
  "helsínquia": "Helsinki",
  "varsovia": "Warsaw",
  "varsóvia": "Warsaw",
  "cracovia": "Krakow",
  "cracóvia": "Krakow",
  "praga": "Prague",
  "budapeste": "Budapest",
  "bratislava": "Bratislava",
  "liubliana": "Ljubljana",
  "dubrovnik": "Dubrovnik",
  "zagreb": "Zagreb",
  "atenas": "Athens",
  "santorini": "Santorini",
  "miconos": "Mykonos",
  "míconos": "Mykonos",
  "creta": "Crete",
  "istambul": "Istanbul",
  "antalia": "Antalya",
  "antália": "Antalya",
  "sofia": "Sofia",
  "bucareste": "Bucharest",
  "belgrado": "Belgrade",
  "luxemburgo": "Luxembourg",
  "moscovo": "Moscow",
  "moscou": "Moscow",
  "sao petersburgo": "Saint Petersburg",
  "são petersburgo": "Saint Petersburg",
  "dublin": "Dublin",
  "cork": "Cork",
  "reykjavik": "Reykjavik",
  "lisboa": "Lisbon",
  "porto": "Porto",
  "faro": "Faro",
  "coimbra": "Coimbra",
  "braga": "Braga",
  "ponta delgada": "Ponta Delgada",
  "funchal": "Funchal",
  "madrid": "Madrid",
  "barcelona": "Barcelona",
  "ibiza": "Ibiza",
  "sevilha": "Seville",
  "valencia": "Valencia",
  "valência": "Valencia",
  "malaga": "Malaga",
  "málaga": "Malaga",
  "granada": "Granada",
  "monte carlo": "Monte Carlo",

  // Médio Oriente
  "dubai": "Dubai",
  "abu dhabi": "Abu Dhabi",
  "doha": "Doha",
  "riade": "Riyadh",
  "tel aviv": "Tel Aviv",
  "jerusalem": "Jerusalem",
  "jerusalém": "Jerusalem",
  "petra": "Petra",
  "ama": "Amman",
  "amã": "Amman",
  "mascate": "Muscat",
  "manama": "Manama",

  // Ásia
  "toquio": "Tokyo",
  "tóquio": "Tokyo",
  "quioto": "Kyoto",
  "osaka": "Osaka",
  "seul": "Seoul",
  "busan": "Busan",
  "pequim": "Beijing",
  "xangai": "Shanghai",
  "hong kong": "Hong Kong",
  "macau": "Macau",
  "taipe": "Taipei",
  "taipé": "Taipei",
  "banguecoque": "Bangkok",
  "bangkok": "Bangkok",
  "phuket": "Phuket",
  "chiang mai": "Chiang Mai",
  "hanoi": "Hanoi",
  "hanói": "Hanoi",
  "ho chi minh": "Ho Chi Minh City",
  "kuala lumpur": "Kuala Lumpur",
  "singapura": "Singapore",
  "bali": "Bali",
  "jacarta": "Jakarta",
  "manila": "Manila",
  "cebu": "Cebu",
  "mumbai": "Mumbai",
  "nova deli": "New Delhi",
  "nova delhi": "New Delhi",
  "goa": "Goa",
  "jaipur": "Jaipur",
  "agra": "Agra",

  // África
  "marraquexe": "Marrakech",
  "casablanca": "Casablanca",
  "fez": "Fez",
  "tanger": "Tangier",
  "tânger": "Tangier",
  "cairo": "Cairo",
  "luxor": "Luxor",
  "alexandria": "Alexandria",
  "cidade do cabo": "Cape Town",
  "joanesburgo": "Johannesburg",
  "durban": "Durban",
  "nairobi": "Nairobi",
  "zanzibar": "Zanzibar",
  "dacar": "Dakar",
  "acra": "Accra",
  "tunes": "Tunis",

  // Oceania
  "sydney": "Sydney",
  "melbourne": "Melbourne",
  "brisbane": "Brisbane",
  "perth": "Perth",
  "auckland": "Auckland",
  "queenstown": "Queenstown",
  "wellington": "Wellington",
  "bora bora": "Bora Bora",
  "taiti": "Tahiti",

  // América do Sul
  "buenos aires": "Buenos Aires",
  "mendoza": "Mendoza",
  "bariloche": "Bariloche",
  "santiago": "Santiago",
  "montevideu": "Montevideo",
  "montevidéu": "Montevideo",
  "bogota": "Bogota",
  "bogotá": "Bogota",
  "medellin": "Medellin",
  "medellín": "Medellin",
  "cartagena": "Cartagena",
  "lima": "Lima",
  "cusco": "Cusco",
  "quito": "Quito",
  "la paz": "La Paz",
  "assuncao": "Asuncion",
  "assunção": "Asuncion",
  "caracas": "Caracas",

  // América Central / Caribe
  "cidade do panama": "Panama City",
  "cidade do panamá": "Panama City",
  "havana": "Havana",
  "san juan": "San Juan",
  "nassau": "Nassau",
  "punta cana": "Punta Cana",
  "santo domingo": "Santo Domingo",
  "cancun": "Cancun",
  "cancún": "Cancun",
  "tulum": "Tulum",
  "cidade do mexico": "Mexico City",
  "cidade do méxico": "Mexico City",
  "guadalajara": "Guadalajara",
  "monterrey": "Monterrey",

  // Canadá
  "toronto": "Toronto",
  "vancouver": "Vancouver",
  "montreal": "Montreal",
  "calgary": "Calgary",
  "ottawa": "Ottawa",
  "quebec": "Quebec",
  "québec": "Quebec",
};

const normalizedAliasIndex: Record<string, string> = Object.fromEntries(
  Object.entries(ptBrCityAliases).map(([k, v]) => [
    k
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim(),
    v,
  ])
);

const normalizedAliasEntries = Object.entries(normalizedAliasIndex);

/**
 * Tenta resolver um nome digitado em PT-BR para o nome internacional (inglês).
 * Retorna o termo traduzido ou o original se não houver alias.
 */
export function resolveSearchTerm(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return input;

  // Se o usuário digitou "Cidade, Estado/País", tenta traduzir a parte da cidade
  const cityPart = trimmed.includes(",") ? trimmed.split(",")[0].trim() : trimmed;
  const normalized = cityPart
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  // 1. Exact match (accent-insensitive)
  if (normalizedAliasIndex[normalized]) return normalizedAliasIndex[normalized];

  // 2. Exact match with accents preserved
  const withAccents = cityPart.toLowerCase();
  if (ptBrCityAliases[withAccents]) return ptBrCityAliases[withAccents];

  // 3. Prefix match for >= 4 chars when user is mid-typing a PT-BR exonym
  //    (e.g. "nova yo" -> "New York", "londr" -> "London", "toqui" -> "Tokyo", "muniq" -> "Munich")
  if (normalized.length >= 4 && !trimmed.includes(",")) {
    const prefixHit = normalizedAliasEntries.find(
      ([aliasKey, target]) =>
        aliasKey.startsWith(normalized) &&
        target.toLowerCase() !== aliasKey
    );
    if (prefixHit) return prefixHit[1];
  }

  return trimmed;
}
