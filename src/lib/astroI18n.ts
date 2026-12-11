import type { SupportedLocale } from "./i18n";

type LocaleMap = Record<SupportedLocale, string>;

interface GeoEntry {
  names: LocaleMap;
  aliases?: string[];
}

const norm = (s: string) =>
  (s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");

function buildIndex(entries: GeoEntry[]): Record<string, LocaleMap> {
  const index: Record<string, LocaleMap> = {};
  for (const entry of entries) {
    const keys = [
      entry.names.pt,
      entry.names.es,
      entry.names.en,
      entry.names.fr,
      entry.names.it,
      ...(entry.aliases || []),
    ];
    for (const rawKey of keys) {
      const k = norm(rawKey);
      if (k && !index[k]) {
        index[k] = entry.names;
      }
    }
  }
  return index;
}

const SIGN_ENTRIES: GeoEntry[] = [
  { names: { pt: "Áries", es: "Aries", en: "Aries", fr: "Bélier", it: "Ariete" } },
  { names: { pt: "Touro", es: "Tauro", en: "Taurus", fr: "Taureau", it: "Toro" } },
  { names: { pt: "Gêmeos", es: "Géminis", en: "Gemini", fr: "Gémeaux", it: "Gemelli" } },
  { names: { pt: "Câncer", es: "Cáncer", en: "Cancer", fr: "Cancer", it: "Cancro" } },
  { names: { pt: "Leão", es: "Leo", en: "Leo", fr: "Lion", it: "Leone" } },
  { names: { pt: "Virgem", es: "Virgo", en: "Virgo", fr: "Vierge", it: "Vergine" } },
  { names: { pt: "Libra", es: "Libra", en: "Libra", fr: "Balance", it: "Bilancia" } },
  { names: { pt: "Escorpião", es: "Escorpio", en: "Scorpio", fr: "Scorpion", it: "Scorpione" } },
  { names: { pt: "Sagitário", es: "Sagitario", en: "Sagittarius", fr: "Sagittaire", it: "Sagittario" } },
  { names: { pt: "Capricórnio", es: "Capricornio", en: "Capricorn", fr: "Capricorne", it: "Capricorno" } },
  { names: { pt: "Aquário", es: "Acuario", en: "Aquarius", fr: "Verseau", it: "Acquario" } },
  { names: { pt: "Peixes", es: "Piscis", en: "Pisces", fr: "Poissons", it: "Pesci" } },
];

const ELEMENT_ENTRIES: GeoEntry[] = [
  { names: { pt: "Fogo", es: "Fuego", en: "Fire", fr: "Feu", it: "Fuoco" } },
  { names: { pt: "Terra", es: "Tierra", en: "Earth", fr: "Terre", it: "Terra" } },
  { names: { pt: "Ar", es: "Aire", en: "Air", fr: "Air", it: "Aria" } },
  { names: { pt: "Água", es: "Agua", en: "Water", fr: "Eau", it: "Acqua" } },
];

const CONTINENT_ENTRIES: GeoEntry[] = [
  {
    names: { pt: "Américas", es: "Américas", en: "Americas", fr: "Amériques", it: "Americhe" },
    aliases: ["america", "north america", "south america", "america do sul", "america do norte"],
  },
  { names: { pt: "Europa", es: "Europa", en: "Europe", fr: "Europe", it: "Europa" } },
  { names: { pt: "Ásia", es: "Asia", en: "Asia", fr: "Asie", it: "Asia" } },
  { names: { pt: "África", es: "África", en: "Africa", fr: "Afrique", it: "Africa" } },
  { names: { pt: "Oceania", es: "Oceanía", en: "Oceania", fr: "Océanie", it: "Oceania" } },
  { names: { pt: "Oriente Médio", es: "Medio Oriente", en: "Middle East", fr: "Moyen-Orient", it: "Medio Oriente" } },
];

const COUNTRY_ENTRIES: GeoEntry[] = [
  { names: { pt: "Brasil", es: "Brasil", en: "Brazil", fr: "Brésil", it: "Brasile" }, aliases: ["bra", "br"] },
  {
    names: { pt: "Estados Unidos", es: "Estados Unidos", en: "United States", fr: "États-Unis", it: "Stati Uniti" },
    aliases: ["united states of america", "us", "u.s.", "u.s.a.", "ee. uu.", "ee.uu."],
  },
  {
    names: { pt: "EUA", es: "EE. UU.", en: "USA", fr: "États-Unis", it: "Stati Uniti" },
  },
  {
    names: { pt: "EUA (Alasca)", es: "EE. UU. (Alaska)", en: "USA (Alaska)", fr: "États-Unis (Alaska)", it: "Stati Uniti (Alaska)" },
  },
  {
    names: { pt: "Reino Unido", es: "Reino Unido", en: "United Kingdom", fr: "Royaume-Uni", it: "Regno Unito" },
    aliases: ["uk", "u.k.", "great britain", "gra-bretanha"],
  },
  { names: { pt: "França", es: "Francia", en: "France", fr: "France", it: "Francia" } },
  { names: { pt: "Itália", es: "Italia", en: "Italy", fr: "Italie", it: "Italia" } },
  { names: { pt: "Espanha", es: "España", en: "Spain", fr: "Espagne", it: "Spagna" } },
  { names: { pt: "Espanha (Canárias)", es: "España (Canarias)", en: "Spain (Canary Islands)", fr: "Espagne (Canaries)", it: "Spagna (Canarie)" } },
  { names: { pt: "Alemanha", es: "Alemania", en: "Germany", fr: "Allemagne", it: "Germania" }, aliases: ["deutschland"] },
  {
    names: { pt: "Holanda", es: "Países Bajos", en: "Netherlands", fr: "Pays-Bas", it: "Paesi Bassi" },
    aliases: ["the netherlands", "paises baixos", "holland", "olanda"],
  },
  { names: { pt: "Suíça", es: "Suiza", en: "Switzerland", fr: "Suisse", it: "Svizzera" } },
  { names: { pt: "Turquia", es: "Turquía", en: "Turkey", fr: "Turquie", it: "Turchia" }, aliases: ["turkiye"] },
  { names: { pt: "Grécia", es: "Grecia", en: "Greece", fr: "Grèce", it: "Grecia" } },
  { names: { pt: "Japão", es: "Japón", en: "Japan", fr: "Japon", it: "Giappone" } },
  { names: { pt: "África do Sul", es: "Sudáfrica", en: "South Africa", fr: "Afrique du Sud", it: "Sudafrica" } },
  { names: { pt: "Egito", es: "Egipto", en: "Egypt", fr: "Égypte", it: "Egitto" } },
  { names: { pt: "Marrocos", es: "Marruecos", en: "Morocco", fr: "Maroc", it: "Marocco" } },
  { names: { pt: "Nova Zelândia", es: "Nueva Zelanda", en: "New Zealand", fr: "Nouvelle-Zélande", it: "Nuova Zelanda" } },
  { names: { pt: "Áustria", es: "Austria", en: "Austria", fr: "Autriche", it: "Austria" } },
  { names: { pt: "Suécia", es: "Suecia", en: "Sweden", fr: "Suède", it: "Svezia" } },
  { names: { pt: "Noruega", es: "Noruega", en: "Norway", fr: "Norvège", it: "Norvegia" } },
  { names: { pt: "Dinamarca", es: "Dinamarca", en: "Denmark", fr: "Danemark", it: "Danimarca" } },
  { names: { pt: "Finlândia", es: "Finlandia", en: "Finland", fr: "Finlande", it: "Finlandia" } },
  { names: { pt: "Bélgica", es: "Bélgica", en: "Belgium", fr: "Belgique", it: "Belgio" } },
  { names: { pt: "Irlanda", es: "Irlanda", en: "Ireland", fr: "Irlande", it: "Irlanda" } },
  {
    names: { pt: "República Checa", es: "República Checa", en: "Czech Republic", fr: "Tchéquie", it: "Repubblica Ceca" },
    aliases: ["republica tcheca", "tchequia", "czechia"],
  },
  { names: { pt: "Hungria", es: "Hungría", en: "Hungary", fr: "Hongrie", it: "Ungheria" } },
  { names: { pt: "Croácia", es: "Croacia", en: "Croatia", fr: "Croatie", it: "Croazia" } },
  { names: { pt: "Polônia", es: "Polonia", en: "Poland", fr: "Pologne", it: "Polonia" } },
  { names: { pt: "Canadá", es: "Canadá", en: "Canada", fr: "Canada", it: "Canada" } },
  { names: { pt: "México", es: "México", en: "Mexico", fr: "Mexique", it: "Messico" } },
  { names: { pt: "Argentina", es: "Argentina", en: "Argentina", fr: "Argentine", it: "Argentina" }, aliases: ["arg"] },
  { names: { pt: "Austrália", es: "Australia", en: "Australia", fr: "Australie", it: "Australia" } },
  {
    names: { pt: "Emirados Árabes", es: "Emiratos Árabes", en: "United Arab Emirates", fr: "Émirats arabes unis", it: "Emirati Arabi Uniti" },
    aliases: ["emirados arabes unidos", "uae", "eau", "u.a.e."],
  },
  { names: { pt: "Tailândia", es: "Tailandia", en: "Thailand", fr: "Thaïlande", it: "Tailandia" } },
  { names: { pt: "Indonésia", es: "Indonesia", en: "Indonesia", fr: "Indonésie", it: "Indonesia" } },
  { names: { pt: "Singapura", es: "Singapur", en: "Singapore", fr: "Singapour", it: "Singapore" }, aliases: ["cingapura"] },
  { names: { pt: "Portugal", es: "Portugal", en: "Portugal", fr: "Portugal", it: "Portogallo" } },
  { names: { pt: "Portugal (Açores)", es: "Portugal (Azores)", en: "Portugal (Azores)", fr: "Portugal (Açores)", it: "Portogallo (Azzorre)" } },
  { names: { pt: "Portugal (Madeira)", es: "Portugal (Madeira)", en: "Portugal (Madeira)", fr: "Portugal (Madère)", it: "Portogallo (Madera)" } },
  { names: { pt: "Islândia", es: "Islandia", en: "Iceland", fr: "Islande", it: "Islanda" } },
  { names: { pt: "Israel", es: "Israel", en: "Israel", fr: "Israël", it: "Israele" } },
  { names: { pt: "China", es: "China", en: "China", fr: "Chine", it: "Cina" } },
  { names: { pt: "Coreia do Sul", es: "Corea del Sur", en: "South Korea", fr: "Corée du Sud", it: "Corea del Sud" }, aliases: ["korea, republic of"] },
  { names: { pt: "Chile", es: "Chile", en: "Chile", fr: "Chili", it: "Cile" } },
  { names: { pt: "Peru", es: "Perú", en: "Peru", fr: "Pérou", it: "Perù" } },
  { names: { pt: "Colômbia", es: "Colombia", en: "Colombia", fr: "Colombie", it: "Colombia" } },
  { names: { pt: "Uruguai", es: "Uruguay", en: "Uruguay", fr: "Uruguay", it: "Uruguay" } },
  { names: { pt: "Paraguai", es: "Paraguay", en: "Paraguay", fr: "Paraguay", it: "Paraguay" } },
  { names: { pt: "Bolívia", es: "Bolivia", en: "Bolivia", fr: "Bolivie", it: "Bolivia" } },
  { names: { pt: "Equador", es: "Ecuador", en: "Ecuador", fr: "Équateur", it: "Ecuador" } },
  { names: { pt: "Venezuela", es: "Venezuela", en: "Venezuela", fr: "Venezuela", it: "Venezuela" } },
  { names: { pt: "Panamá", es: "Panamá", en: "Panama", fr: "Panama", it: "Panama" } },
  { names: { pt: "Costa Rica", es: "Costa Rica", en: "Costa Rica", fr: "Costa Rica", it: "Costa Rica" } },
  { names: { pt: "Guatemala", es: "Guatemala", en: "Guatemala", fr: "Guatemala", it: "Guatemala" } },
  { names: { pt: "Cuba", es: "Cuba", en: "Cuba", fr: "Cuba", it: "Cuba" } },
  { names: { pt: "Bahamas", es: "Bahamas", en: "Bahamas", fr: "Bahamas", it: "Bahamas" } },
  { names: { pt: "República Dominicana", es: "República Dominicana", en: "Dominican Republic", fr: "République dominicaine", it: "Repubblica Dominicana" } },
  { names: { pt: "Porto Rico", es: "Puerto Rico", en: "Puerto Rico", fr: "Porto Rico", it: "Porto Rico" } },
  { names: { pt: "Cabo Verde", es: "Cabo Verde", en: "Cape Verde", fr: "Cap-Vert", it: "Capo Verde" }, aliases: ["cabo verde"] },
  { names: { pt: "Catar", es: "Catar", en: "Qatar", fr: "Qatar", it: "Qatar" } },
  { names: { pt: "Omã", es: "Omán", en: "Oman", fr: "Oman", it: "Oman" } },
  { names: { pt: "Malásia", es: "Malasia", en: "Malaysia", fr: "Malaisie", it: "Malesia" } },
  { names: { pt: "Filipinas", es: "Filipinas", en: "Philippines", fr: "Philippines", it: "Filippine" } },
  { names: { pt: "Vietnã", es: "Vietnam", en: "Vietnam", fr: "Viêt Nam", it: "Vietnam" }, aliases: ["viet nam"] },
  { names: { pt: "Taiwan", es: "Taiwán", en: "Taiwan", fr: "Taïwan", it: "Taiwan" } },
  { names: { pt: "Maldivas", es: "Maldivas", en: "Maldives", fr: "Maldives", it: "Maldive" }, aliases: ["ilhas maldivas"] },
  { names: { pt: "Sri Lanka", es: "Sri Lanka", en: "Sri Lanka", fr: "Sri Lanka", it: "Sri Lanka" } },
  { names: { pt: "Nepal", es: "Nepal", en: "Nepal", fr: "Népal", it: "Nepal" } },
  { names: { pt: "Índia", es: "India", en: "India", fr: "Inde", it: "India" } },
  { names: { pt: "Rússia", es: "Rusia", en: "Russia", fr: "Russie", it: "Russia" } },
  { names: { pt: "Ucrânia", es: "Ucrania", en: "Ukraine", fr: "Ukraine", it: "Ucraina" } },
  { names: { pt: "Romênia", es: "Rumanía", en: "Romania", fr: "Roumanie", it: "Romania" } },
  { names: { pt: "Azerbaijão", es: "Azerbaiyán", en: "Azerbaijan", fr: "Azerbaïdjan", it: "Azerbaigian" } },
  { names: { pt: "Cazaquistão", es: "Kazajistán", en: "Kazakhstan", fr: "Kazakhstan", it: "Kazakistan" } },
  { names: { pt: "Uzbequistão", es: "Uzbekistán", en: "Uzbekistan", fr: "Ouzbékistan", it: "Uzbekistan" } },
  { names: { pt: "Geórgia", es: "Georgia", en: "Georgia", fr: "Géorgie", it: "Georgia" } },
  { names: { pt: "Mônaco", es: "Mónaco", en: "Monaco", fr: "Monaco", it: "Monaco" } },
  { names: { pt: "Vaticano", es: "Vaticano", en: "Vatican City", fr: "Vatican", it: "Città del Vaticano" }, aliases: ["cidade do vaticano"] },
  { names: { pt: "Quênia", es: "Kenia", en: "Kenya", fr: "Kenya", it: "Kenya" } },
  { names: { pt: "Tanzânia", es: "Tanzania", en: "Tanzania", fr: "Tanzanie", it: "Tanzania" } },
  { names: { pt: "Tunísia", es: "Túnez", en: "Tunisia", fr: "Tunisie", it: "Tunisia" } },
  { names: { pt: "Nigéria", es: "Nigeria", en: "Nigeria", fr: "Nigeria", it: "Nigeria" } },
  { names: { pt: "Senegal", es: "Senegal", en: "Senegal", fr: "Sénégal", it: "Senegal" } },
  { names: { pt: "Ruanda", es: "Ruanda", en: "Rwanda", fr: "Rwanda", it: "Ruanda" } },
  { names: { pt: "Seychelles", es: "Seychelles", en: "Seychelles", fr: "Seychelles", it: "Seychelles" } },
  { names: { pt: "Ilhas Maurício", es: "Mauricio", en: "Mauritius", fr: "Maurice", it: "Mauritius" } },
  { names: { pt: "Ilhas Fiji", es: "Fiyi", en: "Fiji", fr: "Fidji", it: "Figi" }, aliases: ["fiji"] },
  { names: { pt: "Ilhas Cook", es: "Islas Cook", en: "Cook Islands", fr: "Îles Cook", it: "Isole Cook" } },
  { names: { pt: "Polinésia Francesa", es: "Polinesia Francesa", en: "French Polynesia", fr: "Polynésie française", it: "Polinesia Francese" } },
  { names: { pt: "Nova Caledônia", es: "Nueva Caledonia", en: "New Caledonia", fr: "Nouvelle-Calédonie", it: "Nuova Caledonia" } },
  { names: { pt: "Samoa", es: "Samoa", en: "Samoa", fr: "Samoa", it: "Samoa" } },
  { names: { pt: "Guam", es: "Guam", en: "Guam", fr: "Guam", it: "Guam" } },
  { names: { pt: "Havaí", es: "Hawái", en: "Hawaii", fr: "Hawaï", it: "Hawaii" } },
  { names: { pt: "Arábia Saudita", es: "Arabia Saudita", en: "Saudi Arabia", fr: "Arabie saoudite", it: "Arabia Saudita" } },
  { names: { pt: "Jordânia", es: "Jordania", en: "Jordan", fr: "Jordanie", it: "Giordania" } },
  { names: { pt: "Líbano", es: "Líbano", en: "Lebanon", fr: "Liban", it: "Libano" } },
  { names: { pt: "Luxemburgo", es: "Luxemburgo", en: "Luxembourg", fr: "Luxembourg", it: "Lussemburgo" } },
  { names: { pt: "Eslováquia", es: "Eslovaquia", en: "Slovakia", fr: "Slovaquie", it: "Slovacchia" } },
  { names: { pt: "Eslovênia", es: "Eslovenia", en: "Slovenia", fr: "Slovénie", it: "Slovenia" } },
  { names: { pt: "Bulgária", es: "Bulgaria", en: "Bulgaria", fr: "Bulgarie", it: "Bulgaria" } },
  { names: { pt: "Sérvia", es: "Serbia", en: "Serbia", fr: "Serbie", it: "Serbia" } },
  { names: { pt: "Chipre", es: "Chipre", en: "Cyprus", fr: "Chypre", it: "Cipro" } },
  { names: { pt: "Malta", es: "Malta", en: "Malta", fr: "Malta", it: "Malta" } },
];

const REGION_ENTRIES: GeoEntry[] = [
  { names: { pt: "Inglaterra", es: "Inglaterra", en: "England", fr: "Angleterre", it: "Inghilterra" } },
  { names: { pt: "Escócia", es: "Escocia", en: "Scotland", fr: "Écosse", it: "Scozia" } },
  { names: { pt: "País de Gales", es: "Gales", en: "Wales", fr: "Pays de Galles", it: "Galles" } },
  { names: { pt: "Irlanda do Norte", es: "Irlanda del Norte", en: "Northern Ireland", fr: "Irlande du Nord", it: "Irlanda del Nord" } },
  { names: { pt: "Califórnia", es: "California", en: "California", fr: "Californie", it: "California" } },
  { names: { pt: "Flórida", es: "Florida", en: "Florida", fr: "Floride", it: "Florida" } },
  { names: { pt: "Alasca", es: "Alaska", en: "Alaska", fr: "Alaska", it: "Alaska" } },
  { names: { pt: "Baviera", es: "Baviera", en: "Bavaria", fr: "Bavière", it: "Baviera" }, aliases: ["bayern"] },
  { names: { pt: "Catalunha", es: "Cataluña", en: "Catalonia", fr: "Catalogne", it: "Catalogna" } },
  { names: { pt: "Andaluzia", es: "Andalucía", en: "Andalusia", fr: "Andalousie", it: "Andalusia" } },
  { names: { pt: "Toscana", es: "Toscana", en: "Tuscany", fr: "Toscane", it: "Toscana" } },
  { names: { pt: "Sicília", es: "Sicilia", en: "Sicily", fr: "Sicile", it: "Sicilia" } },
  { names: { pt: "Lombardia", es: "Lombardía", en: "Lombardy", fr: "Lombardie", it: "Lombardia" } },
  { names: { pt: "Provença", es: "Provenza", en: "Provence", fr: "Provence", it: "Provenza" } },
  { names: { pt: "Normandia", es: "Normandía", en: "Normandy", fr: "Normandie", it: "Normandia" } },
  { names: { pt: "Bretanha", es: "Bretaña", en: "Brittany", fr: "Bretagne", it: "Bretagna" } },
  { names: { pt: "Açores", es: "Azores", en: "Azores", fr: "Açores", it: "Azzorre" } },
  { names: { pt: "Ilhas Canárias", es: "Islas Canarias", en: "Canary Islands", fr: "Îles Canaries", it: "Isole Canarie" } },
  { names: { pt: "Taiti", es: "Tahití", en: "Tahiti", fr: "Tahiti", it: "Tahiti" } },
];

const CITY_ENTRIES: GeoEntry[] = [
  // Américas
  {
    names: { pt: "Nova York", es: "Nueva York", en: "New York", fr: "New York", it: "New York" },
    aliases: ["nova iorque", "new york city", "nyc", "cidade de nova york", "cidade de nova iorque"],
  },
  {
    names: { pt: "Nova Orleans", es: "Nueva Orleans", en: "New Orleans", fr: "La Nouvelle-Orléans", it: "New Orleans" },
    aliases: ["nouvelle-orleans"],
  },
  {
    names: { pt: "Filadélfia", es: "Filadelfia", en: "Philadelphia", fr: "Philadelphie", it: "Filadelfia" },
  },
  {
    names: { pt: "São Francisco", es: "San Francisco", en: "San Francisco", fr: "San Francisco", it: "San Francisco" },
  },
  {
    names: { pt: "Cidade do México", es: "Ciudad de México", en: "Mexico City", fr: "Mexico", it: "Città del Messico" },
    aliases: ["cdmx"],
  },
  {
    names: { pt: "Cidade do Panamá", es: "Ciudad de Panamá", en: "Panama City", fr: "Panama", it: "Città di Panama" },
  },
  {
    names: { pt: "Cidade da Guatemala", es: "Ciudad de Guatemala", en: "Guatemala City", fr: "Guatemala", it: "Città del Guatemala" },
  },
  {
    names: { pt: "Havana", es: "La Habana", en: "Havana", fr: "La Havane", it: "L'Avana" },
    aliases: ["habana"],
  },
  {
    names: { pt: "Montevidéu", es: "Montevideo", en: "Montevideo", fr: "Montevideo", it: "Montevideo" },
  },
  {
    names: { pt: "Assunção", es: "Asunción", en: "Asunción", fr: "Asuncion", it: "Asunción" },
  },
  {
    names: { pt: "Rio de Janeiro", es: "Río de Janeiro", en: "Rio de Janeiro", fr: "Rio de Janeiro", it: "Rio de Janeiro" },
  },
  {
    names: { pt: "São Paulo", es: "São Paulo", en: "São Paulo", fr: "São Paulo", it: "San Paolo" },
    aliases: ["sao paulo"],
  },
  {
    names: { pt: "Brasília", es: "Brasilia", en: "Brasília", fr: "Brasilia", it: "Brasilia" },
  },
  {
    names: { pt: "Ilha de Páscoa", es: "Isla de Pascua", en: "Easter Island", fr: "Île de Pâques", it: "Isola di Pasqua" },
    aliases: ["rapa nui"],
  },
  {
    names: { pt: "Ilhas Galápagos", es: "Islas Galápagos", en: "Galápagos Islands", fr: "Îles Galápagos", it: "Isole Galápagos" },
    aliases: ["galapagos"],
  },
  {
    names: { pt: "Québec", es: "Quebec", en: "Quebec City", fr: "Québec", it: "Québec" },
  },

  // Europa
  {
    names: { pt: "Londres", es: "Londres", en: "London", fr: "Londres", it: "Londra" },
  },
  {
    names: { pt: "Edimburgo", es: "Edimburgo", en: "Edinburgh", fr: "Édimbourg", it: "Edimburgo" },
  },
  {
    names: { pt: "Paris", es: "París", en: "Paris", fr: "Paris", it: "Parigi" },
  },
  {
    names: { pt: "Marselha", es: "Marsella", en: "Marseille", fr: "Marseille", it: "Marsiglia" },
  },
  {
    names: { pt: "Nice", es: "Niza", en: "Nice", fr: "Nice", it: "Nizza" },
  },
  {
    names: { pt: "Lyon", es: "Lyon", en: "Lyon", fr: "Lyon", it: "Lione" },
  },
  {
    names: { pt: "Roma", es: "Roma", en: "Rome", fr: "Rome", it: "Roma" },
  },
  {
    names: { pt: "Milão", es: "Milán", en: "Milan", fr: "Milan", it: "Milano" },
  },
  {
    names: { pt: "Veneza", es: "Venecia", en: "Venice", fr: "Venise", it: "Venezia" },
  },
  {
    names: { pt: "Florença", es: "Florencia", en: "Florence", fr: "Florence", it: "Firenze" },
  },
  {
    names: { pt: "Nápoles", es: "Nápoles", en: "Naples", fr: "Naples", it: "Napoli" },
  },
  {
    names: { pt: "Turim", es: "Turín", en: "Turin", fr: "Turin", it: "Torino" },
  },
  {
    names: { pt: "Gênova", es: "Génova", en: "Genoa", fr: "Gênes", it: "Genova" },
  },
  {
    names: { pt: "Bolonha", es: "Bolonia", en: "Bologna", fr: "Bologne", it: "Bologna" },
  },
  {
    names: { pt: "Vaticano", es: "Vaticano", en: "Vatican City", fr: "Vatican", it: "Città del Vaticano" },
  },
  {
    names: { pt: "Lisboa", es: "Lisboa", en: "Lisbon", fr: "Lisbonne", it: "Lisbona" },
  },
  {
    names: { pt: "Madri", es: "Madrid", en: "Madrid", fr: "Madrid", it: "Madrid" },
  },
  {
    names: { pt: "Sevilha", es: "Sevilla", en: "Seville", fr: "Séville", it: "Siviglia" },
  },
  {
    names: { pt: "Barcelona", es: "Barcelona", en: "Barcelona", fr: "Barcelone", it: "Barcellona" },
  },
  {
    names: { pt: "Zurique", es: "Zúrich", en: "Zurich", fr: "Zurich", it: "Zurigo" },
    aliases: ["zuerich"],
  },
  {
    names: { pt: "Genebra", es: "Ginebra", en: "Geneva", fr: "Genève", it: "Ginevra" },
  },
  {
    names: { pt: "Basileia", es: "Basilea", en: "Basel", fr: "Bâle", it: "Basilea" },
  },
  {
    names: { pt: "Berna", es: "Berna", en: "Bern", fr: "Berne", it: "Berna" },
  },
  {
    names: { pt: "Bruxelas", es: "Bruselas", en: "Brussels", fr: "Bruxelles", it: "Bruxelles" },
  },
  {
    names: { pt: "Antuérpia", es: "Amberes", en: "Antwerp", fr: "Anvers", it: "Anversa" },
  },
  {
    names: { pt: "Amsterdã", es: "Ámsterdam", en: "Amsterdam", fr: "Amsterdam", it: "Amsterdam" },
  },
  {
    names: { pt: "Haia", es: "La Haya", en: "The Hague", fr: "La Haye", it: "L'Aia" },
  },
  {
    names: { pt: "Roterdã", es: "Róterdam", en: "Rotterdam", fr: "Rotterdam", it: "Rotterdam" },
  },
  {
    names: { pt: "Berlim", es: "Berlín", en: "Berlin", fr: "Berlin", it: "Berlino" },
  },
  {
    names: { pt: "Munique", es: "Múnich", en: "Munich", fr: "Munich", it: "Monaco di Baviera" },
    aliases: ["munchen", "muenchen"],
  },
  {
    names: { pt: "Hamburgo", es: "Hamburgo", en: "Hamburg", fr: "Hambourg", it: "Amburgo" },
  },
  {
    names: { pt: "Colônia", es: "Colonia", en: "Cologne", fr: "Cologne", it: "Colonia" },
    aliases: ["koln"],
  },
  {
    names: { pt: "Frankfurt", es: "Fráncfort", en: "Frankfurt", fr: "Francfort", it: "Francoforte" },
  },
  {
    names: { pt: "Viena", es: "Viena", en: "Vienna", fr: "Vienne", it: "Vienna" },
    aliases: ["wien"],
  },
  {
    names: { pt: "Praga", es: "Praga", en: "Prague", fr: "Prague", it: "Praga" },
    aliases: ["praha"],
  },
  {
    names: { pt: "Budapeste", es: "Budapest", en: "Budapest", fr: "Budapest", it: "Budapest" },
  },
  {
    names: { pt: "Varsóvia", es: "Varsovia", en: "Warsaw", fr: "Varsovie", it: "Varsavia" },
    aliases: ["warszawa"],
  },
  {
    names: { pt: "Cracóvia", es: "Cracovia", en: "Krakow", fr: "Cracovie", it: "Cracovia" },
    aliases: ["krakow", "cracow"],
  },
  {
    names: { pt: "Atenas", es: "Atenas", en: "Athens", fr: "Athènes", it: "Atene" },
  },
  {
    names: { pt: "Estocolmo", es: "Estocolmo", en: "Stockholm", fr: "Stockholm", it: "Stoccolma" },
  },
  {
    names: { pt: "Copenhague", es: "Copenhague", en: "Copenhagen", fr: "Copenhague", it: "Copenaghen" },
    aliases: ["kobenhavn"],
  },
  {
    names: { pt: "Helsinque", es: "Helsinki", en: "Helsinki", fr: "Helsinki", it: "Helsinki" },
  },
  {
    names: { pt: "Reiquiavique", es: "Reikiavik", en: "Reykjavik", fr: "Reykjavik", it: "Reykjavík" },
    aliases: ["reykjavik"],
  },
  {
    names: { pt: "Istambul", es: "Estambul", en: "Istanbul", fr: "Istanbul", it: "Istanbul" },
  },
  {
    names: { pt: "Mônaco", es: "Mónaco", en: "Monaco", fr: "Monaco", it: "Monaco" },
  },
  {
    names: { pt: "Moscou", es: "Moscú", en: "Moscow", fr: "Moscou", it: "Mosca" },
  },
  {
    names: { pt: "São Petersburgo", es: "San Petersburgo", en: "Saint Petersburg", fr: "Saint-Pétersbourg", it: "San Pietroburgo" },
    aliases: ["st. petersburg", "st petersburg"],
  },
  {
    names: { pt: "Dublin", es: "Dublín", en: "Dublin", fr: "Dublin", it: "Dublino" },
  },
  {
    names: { pt: "Mykonos", es: "Miconos", en: "Mykonos", fr: "Mykonos", it: "Mykonos" },
  },

  // Ásia, Oriente Médio, África & Oceania
  {
    names: { pt: "Tóquio", es: "Tokio", en: "Tokyo", fr: "Tokyo", it: "Tokyo" },
  },
  {
    names: { pt: "Quioto", es: "Kioto", en: "Kyoto", fr: "Kyoto", it: "Kyoto" },
  },
  {
    names: { pt: "Pequim", es: "Pekín", en: "Beijing", fr: "Pékin", it: "Pechino" },
    aliases: ["peking"],
  },
  {
    names: { pt: "Xangai", es: "Shanghái", en: "Shanghai", fr: "Shanghai", it: "Shanghai" },
  },
  {
    names: { pt: "Seul", es: "Seúl", en: "Seoul", fr: "Séoul", it: "Seul" },
  },
  {
    names: { pt: "Singapura", es: "Singapur", en: "Singapore", fr: "Singapour", it: "Singapore" },
    aliases: ["cingapura"],
  },
  {
    names: { pt: "Jacarta", es: "Yakarta", en: "Jakarta", fr: "Jakarta", it: "Giacarta" },
  },
  {
    names: { pt: "Hanói", es: "Hanói", en: "Hanoi", fr: "Hanoï", it: "Hanoi" },
  },
  {
    names: { pt: "Jerusalém", es: "Jerusalén", en: "Jerusalem", fr: "Jérusalem", it: "Gerusalemme" },
  },
  {
    names: { pt: "Dubai", es: "Dubái", en: "Dubai", fr: "Dubaï", it: "Dubai" },
  },
  {
    names: { pt: "Abu Dhabi", es: "Abu Dabi", en: "Abu Dhabi", fr: "Abou Dabi", it: "Abu Dhabi" },
  },
  {
    names: { pt: "Mascate", es: "Mascate", en: "Muscat", fr: "Mascate", it: "Mascate" },
  },
  {
    names: { pt: "Samarcanda", es: "Samarcanda", en: "Samarkand", fr: "Samarcande", it: "Samarcanda" },
  },
  {
    names: { pt: "Katmandu", es: "Katmandú", en: "Kathmandu", fr: "Katmandou", it: "Katmandu" },
  },
  {
    names: { pt: "Cidade do Cabo", es: "Ciudad del Cabo", en: "Cape Town", fr: "Le Cap", it: "Città del Capo" },
  },
  {
    names: { pt: "Cairo", es: "El Cairo", en: "Cairo", fr: "Le Caire", it: "Il Cairo" },
  },
  {
    names: { pt: "Marraquexe", es: "Marrakech", en: "Marrakech", fr: "Marrakech", it: "Marrakech" },
    aliases: ["marrakesh"],
  },
  {
    names: { pt: "Túnis", es: "Túnez", en: "Tunis", fr: "Tunis", it: "Tunisi" },
  },
  {
    names: { pt: "Ilha do Sal", es: "Isla de Sal", en: "Sal Island", fr: "Île de Sal", it: "Isola di Sal" },
  },
  {
    names: { pt: "Sydney", es: "Sídney", en: "Sydney", fr: "Sydney", it: "Sydney" },
  },
  {
    names: { pt: "Malé (Ilhas Maldivas)", es: "Malé (Maldivas)", en: "Malé (Maldives)", fr: "Malé (Maldives)", it: "Malé (Maldive)" },
  },
  {
    names: { pt: "Papeete (Taiti)", es: "Papeete (Tahití)", en: "Papeete (Tahiti)", fr: "Papeete (Tahiti)", it: "Papeete (Tahiti)" },
  },
  {
    names: { pt: "Hagåtña (Guam)", es: "Agaña (Guam)", en: "Hagåtña (Guam)", fr: "Hagåtña (Guam)", it: "Hagåtña (Guam)" },
  },
];

const SIGN_INDEX = buildIndex(SIGN_ENTRIES);
const ELEMENT_INDEX = buildIndex(ELEMENT_ENTRIES);
const CONTINENT_INDEX = buildIndex(CONTINENT_ENTRIES);
const COUNTRY_INDEX = buildIndex(COUNTRY_ENTRIES);
const REGION_INDEX = buildIndex(REGION_ENTRIES);
const CITY_INDEX = buildIndex(CITY_ENTRIES);

export function translateSign(sign: string | null | undefined, locale: SupportedLocale): string {
  if (!sign) return "";
  const entry = SIGN_INDEX[norm(sign)];
  return entry ? entry[locale] : sign;
}

export function translateElement(element: string | null | undefined, locale: SupportedLocale): string {
  if (!element) return "";
  const entry = ELEMENT_INDEX[norm(element)];
  return entry ? entry[locale] : element;
}

export function translateContinent(continent: string | null | undefined, locale: SupportedLocale): string {
  if (!continent) return "";
  const entry = CONTINENT_INDEX[norm(continent)];
  return entry ? entry[locale] : continent;
}

export function translateCountry(country: string | null | undefined, locale: SupportedLocale): string {
  if (!country) return "";
  const trimmed = country.trim();
  const direct = COUNTRY_INDEX[norm(trimmed)] || CONTINENT_INDEX[norm(trimmed)] || REGION_INDEX[norm(trimmed)];
  if (direct) return direct[locale];

  // If a comma-separated tail like "New York, United States" or "England, United Kingdom" was passed,
  // translate each segment and return the localized country/region without duplicate noise.
  if (trimmed.includes(",")) {
    const parts = trimmed
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (parts.length > 0) {
      const last = parts[parts.length - 1];
      const lastEntry = COUNTRY_INDEX[norm(last)] || CONTINENT_INDEX[norm(last)];
      if (lastEntry) return lastEntry[locale];
    }
  }
  return trimmed;
}

export function translateCity(city: string | null | undefined, locale: SupportedLocale): string {
  if (!city) return "";
  const trimmed = city.trim();
  if (!trimmed) return "";

  const direct = CITY_INDEX[norm(trimmed)];
  if (direct) return direct[locale];

  // Handle parenthetical qualifiers like "Malé (Ilhas Maldivas)" or "Papeete (Taiti)"
  const parenMatch = trimmed.match(/^(.+?)\s*\(([^)]+)\)$/);
  if (parenMatch) {
    const baseRaw = parenMatch[1].trim();
    const qualRaw = parenMatch[2].trim();
    const baseTr = CITY_INDEX[norm(baseRaw)]?.[locale] || baseRaw;
    const qualTr =
      COUNTRY_INDEX[norm(qualRaw)]?.[locale] ||
      REGION_INDEX[norm(qualRaw)]?.[locale] ||
      CITY_INDEX[norm(qualRaw)]?.[locale] ||
      qualRaw;
    return `${baseTr} (${qualTr})`;
  }

  // If a full comma-separated string was passed to translateCity, translate its city head cleanly
  if (trimmed.includes(",")) {
    const head = trimmed.split(",")[0].trim();
    const headEntry = CITY_INDEX[norm(head)];
    return headEntry ? headEntry[locale] : head;
  }

  return trimmed;
}

/**
 * Translates a full display place string (e.g. "New York, New York, United States",
 * "Surubim, Pernambuco, Brazil", "London, England, United Kingdom") into the active locale
 * while removing duplicate city==state segments ("New York, New York" -> "Nova York").
 * Display-layer only — never use for geocoding/API payloads.
 */
export function translatePlaceDisplay(place: string | null | undefined, locale: SupportedLocale): string {
  if (!place) return "";
  const trimmed = place.trim();
  if (!trimmed) return "";

  const parts = trimmed
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) return trimmed;
  if (parts.length === 1) {
    return (
      CITY_INDEX[norm(parts[0])]?.[locale] ||
      COUNTRY_INDEX[norm(parts[0])]?.[locale] ||
      REGION_INDEX[norm(parts[0])]?.[locale] ||
      parts[0]
    );
  }

  const rawHeadNorm = norm(parts[0]);
  const translatedHead = translateCity(parts[0], locale);
  const translatedHeadNorm = norm(translatedHead);

  const out: string[] = [translatedHead];
  const seen = new Set<string>([rawHeadNorm, translatedHeadNorm]);

  for (let i = 1; i < parts.length; i++) {
    const seg = parts[i];
    const segRawNorm = norm(seg);
    const isLast = i === parts.length - 1;

    const translatedSeg = isLast
      ? COUNTRY_INDEX[segRawNorm]?.[locale] ||
        REGION_INDEX[segRawNorm]?.[locale] ||
        CITY_INDEX[segRawNorm]?.[locale] ||
        seg
      : REGION_INDEX[segRawNorm]?.[locale] ||
        COUNTRY_INDEX[segRawNorm]?.[locale] ||
        CITY_INDEX[segRawNorm]?.[locale] ||
        seg;

    const segTrNorm = norm(translatedSeg);
    // Drop redundant state/region identical to the city (e.g. "New York, New York", "São Paulo, São Paulo")
    if (seen.has(segRawNorm) || seen.has(segTrNorm)) continue;
    seen.add(segRawNorm);
    seen.add(segTrNorm);
    out.push(translatedSeg);
  }

  return out.join(", ");
}

const MONTH_NAME_TO_INDEX: Record<string, number> = {
  janeiro: 0, jan: 0, enero: 0, ene: 0, january: 0, janvier: 0, gennaio: 0, gen: 0,
  fevereiro: 1, fev: 1, febrero: 1, feb: 1, february: 1, fevrier: 1, febbraio: 1,
  marco: 2, mar: 2, marzo: 2, march: 2, mars: 2,
  abril: 3, abr: 3, april: 3, apr: 3, avril: 3, avr: 3, aprile: 3,
  maio: 4, mai: 4, mayo: 4, may: 4, maggio: 4, mag: 4,
  junho: 5, jun: 5, junio: 5, june: 5, juin: 5, giugno: 5, giu: 5,
  julho: 6, jul: 6, julio: 6, july: 6, juillet: 6, luglio: 6, lug: 6,
  agosto: 7, ago: 7, august: 7, aug: 7, aout: 7,
  setembro: 8, set: 8, septiembre: 8, sep: 8, september: 8, septembre: 8, settembre: 8,
  outubro: 9, out: 9, octubre: 9, oct: 9, october: 9, octobre: 9, ottobre: 9, ott: 9,
  novembro: 10, nov: 10, noviembre: 10, november: 10, novembre: 10,
  dezembro: 11, dez: 11, diciembre: 11, dic: 11, december: 11, dec: 11, decembre: 11, dicembre: 11,
};

const FULL_MONTHS_BY_LOCALE: Record<SupportedLocale, string[]> = {
  pt: ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"],
  es: ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
  it: ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"],
};

/**
 * Localizes solar return dates stored by the backend in Portuguese (e.g. "16 de Outubro, 2026"
 * or "09 de agosto de 2027") or ISO ("2026-10-16") into the active locale.
 */
export function translateSolarDate(rawDate: string | null | undefined, locale: SupportedLocale): string {
  if (!rawDate) return "";
  const trimmed = rawDate.trim();
  if (!trimmed) return "";

  let day: number | null = null;
  let monthIdx: number | null = null;
  let year: number | null = null;

  // ISO: 2026-10-16
  const iso = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (iso) {
    year = Number(iso[1]);
    monthIdx = Number(iso[2]) - 1;
    day = Number(iso[3]);
  }

  // DD/MM/YYYY
  if (monthIdx === null) {
    const slash = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (slash) {
      day = Number(slash[1]);
      monthIdx = Number(slash[2]) - 1;
      year = Number(slash[3]);
    }
  }

  // "16 de Outubro, 2026" | "09 de agosto de 2027" | "16 octobre 2026" | "October 16, 2026"
  if (monthIdx === null) {
    const cleaned = norm(trimmed);
    const dmy = cleaned.match(/^(\d{1,2})\s+(?:de\s+)?([a-z]+),?\s+(?:de\s+)?(\d{4})$/);
    if (dmy && dmy[2] in MONTH_NAME_TO_INDEX) {
      day = Number(dmy[1]);
      monthIdx = MONTH_NAME_TO_INDEX[dmy[2]];
      year = Number(dmy[3]);
    } else {
      const mdy = cleaned.match(/^([a-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
      if (mdy && mdy[1] in MONTH_NAME_TO_INDEX) {
        monthIdx = MONTH_NAME_TO_INDEX[mdy[1]];
        day = Number(mdy[2]);
        year = Number(mdy[3]);
      }
    }
  }

  if (day === null || monthIdx === null || year === null || monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) {
    return trimmed;
  }

  const mName = FULL_MONTHS_BY_LOCALE[locale][monthIdx];
  const dd = String(day).padStart(2, "0");
  if (locale === "en") return `${mName} ${day}, ${year}`;
  if (locale === "fr" || locale === "it") return `${dd} ${mName} ${year}`;
  return `${dd} de ${mName} de ${year}`;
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
