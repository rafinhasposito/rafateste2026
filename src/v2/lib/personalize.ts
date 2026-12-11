import { DEFINITIVE_GUIDES, type DefinitiveGenderProfile } from "@/data/definitiveGuides";
import type { SupportedLocale } from "@/lib/i18n";
import { translateElement, translateSign } from "@/lib/astroI18n";
import { formatUiTemplate, getLocalizedBundleSync } from "@/i18n/dataLoader";

export type GenderId = DefinitiveGenderProfile["id"];
export type MomentId = "livre" | "casal" | "carreira" | "virada";
export type ElementId = "Fogo" | "Terra" | "Ar" | "Água";
export type AgeBandId = "inicio" | "escala" | "consolidacao" | "legado";

export interface Persona {
  name: string;
  age: number;
  sun: string;
  asc: string;
  gender: GenderId;
  moment: MomentId;
  wish: string;
}

export const PERSONA_PRESETS: Array<{ id: string; label: string; persona: Persona }> = [
  {
    id: "ana",
    label: "Ana · 26",
    persona: { name: "Ana", age: 26, sun: "Leão", asc: "Virgem", gender: "mulher", moment: "livre", wish: "Abrir meu estúdio de design em Londres" }
  },
  {
    id: "rafael",
    label: "Rafael · 38",
    persona: { name: "Rafael", age: 38, sun: "Escorpião", asc: "Capricórnio", gender: "homem", moment: "carreira", wish: "Escalar minha empresa para fora do Brasil" }
  },
  {
    id: "lu",
    label: "Lu · 45",
    persona: { name: "Lu", age: 45, sun: "Peixes", asc: "Câncer", gender: "lgbtqia", moment: "virada", wish: "Recomeçar com leveza e uma rede que me abrace" }
  }
];

export const getPersonaPresets = (
  locale: SupportedLocale = "pt"
): Array<{ id: string; label: string; persona: Persona }> => {
  const presetsUi = getLocalizedBundleSync(locale).ui.personalize.presets;
  return PERSONA_PRESETS.map((item, idx) => ({
    ...item,
    label: presetsUi[idx]?.label || item.label,
    persona: {
      ...item.persona,
      wish: presetsUi[idx]?.wish || item.persona.wish,
    },
  }));
};

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const ELEMENT_BY_SIGN: Record<string, ElementId> = {
  aries: "Fogo", belier: "Fogo", ariete: "Fogo",
  leao: "Fogo", leo: "Fogo", lion: "Fogo", leone: "Fogo",
  sagitario: "Fogo", sagittarius: "Fogo", sagittaire: "Fogo", sagittario: "Fogo",
  touro: "Terra", tauro: "Terra", taurus: "Terra", taureau: "Terra", toro: "Terra",
  virgem: "Terra", virgo: "Terra", vierge: "Terra", vergine: "Terra",
  capricornio: "Terra", capricorn: "Terra", capricorne: "Terra", capricorno: "Terra",
  gemeos: "Ar", geminis: "Ar", gemini: "Ar", gemeaux: "Ar", gemelli: "Ar",
  libra: "Ar", balance: "Ar", bilancia: "Ar",
  aquario: "Ar", acuario: "Ar", aquarius: "Ar", verseau: "Ar", acquario: "Ar",
  cancer: "Água", cancro: "Água",
  escorpiao: "Água", escorpio: "Água", scorpio: "Água", scorpion: "Água", scorpione: "Água",
  peixes: "Água", piscis: "Água", pisces: "Água", poissons: "Água", pesci: "Água",
};

export const elementOf = (sign: string): ElementId =>
  ELEMENT_BY_SIGN[norm(sign).trim().toLowerCase()] || "Ar";

export const phaseOfAge = (age: number, locale: SupportedLocale = "pt"): string => {
  const phases = getLocalizedBundleSync(locale).ui.personalize.phases;
  return age < 28 ? phases.inicio : age < 38 ? phases.escala : age < 50 ? phases.consolidacao : phases.legado;
};

const ageBandOf = (age: number): AgeBandId =>
  age < 28 ? "inicio" : age < 38 ? "escala" : age < 50 ? "consolidacao" : "legado";

const AGE_HOUSE_HOOKS: Record<number, Record<AgeBandId, string>> = {
  1: {
    inicio: "Você está na fase de cravar quem você é antes que escolham por você.",
    escala: "Na faixa dos 30, ninguém te leva a sério enquanto sua presença continuar discreta.",
    consolidacao: "Você não chegou aos {age} anos para pedir licença ou suavizar seu posicionamento.",
    legado: "Aos {age} anos, sua assinatura dispensa explicação: a presença comanda a sala antes da fala."
  },
  2: {
    inicio: "Construir base financeira cedo evita vender seu tempo barato por anos.",
    escala: "A fase de testar preço acabou: agora o trabalho precisa virar patrimônio real.",
    consolidacao: "Aos {age} anos, cobrar abaixo do que você entrega não é modéstia — é sabotagem.",
    legado: "Nesta etapa aos {age} anos, dinheiro deixa de ser correria e vira estrutura intocável."
  },
  3: {
    inicio: "Quem aprende a negociar e comunicar rápido nessa idade queima uma década.",
    escala: "Sua entrega já é boa; o gargalo está em tornar a mensagem afiada e vendável.",
    consolidacao: "Aos {age} anos, o mercado paga pela clareza com que você articula sua autoridade.",
    legado: "Aos {age} anos, sua palavra encurta negociações que levariam meses para iniciantes."
  },
  4: {
    inicio: "Antes de escalar alto, você precisa de uma base emocional e física que não rache.",
    escala: "Sem território firme e casa organizada, o crescimento vira exaustão constante.",
    consolidacao: "Aos {age} anos, sucesso fora de casa não compensa caos dentro da própria rotina.",
    legado: "Aos {age} anos, blindar família, patrimônio e raízes é o centro de qualquer vitória."
  },
  5: {
    inicio: "Ousadia autoral e visibilidade agora definem o tamanho do seu espaço lá na frente.",
    escala: "Copiar o mercado cansou: sua assinatura criativa é o que te separa da média.",
    consolidacao: "Você não chegou aos {age} anos para esconder o projeto autoral que só você sabe fazer.",
    legado: "Aos {age} anos, criar com prazer e marca própria vale mais do que qualquer aprovação externa."
  },
  6: {
    inicio: "Disciplina e método aos {age} anos colocam você anos à frente de quem depende de sorte.",
    escala: "O improviso parou de escalar; só sistema, saúde e agenda limpa sustentam o salto.",
    consolidacao: "Aos {age} anos, o corpo e o método cobram a conta de tudo o que ainda está bagunçado.",
    legado: "Aos {age} anos, rotina cirúrgica e energia vital protegida valem mais que agenda lotada."
  },
  7: {
    inicio: "As parcerias que você escolhe agora aceleram — ou travam — os próximos dez anos.",
    escala: "Sociedade ou relacionamento que exige que você se diminua já venceu o prazo.",
    consolidacao: "Aos {age} anos, contrato e aliança só ficam de pé quando há admiração e ganho mútuo.",
    legado: "Nesta fase aos {age} anos, alianças estratégicas multiplicam poder sem desgaste desnecessário."
  },
  8: {
    inicio: "Entender capital de terceiros, acordos grandes e poder muda sua régua cedo.",
    escala: "Crescer só com esforço braçal chegou ao teto; é hora de operar estrutura e capital.",
    consolidacao: "Aos {age} anos, o jogo não é sobre trabalhar mais horas — é sobre alavancar patrimônio.",
    legado: "Aos {age} anos, você tem estômago e leitura fria para gerir recursos grandes sem ansiedade."
  },
  9: {
    inicio: "Expandir visão, idioma e fronteira aos {age} anos tira você da bolha local para sempre.",
    escala: "Seu mercado pequeno já ficou estreito para o tamanho da ambição que você carrega.",
    consolidacao: "Aos {age} anos, conhecimento acumulado vira ensino, autoridade internacional e expansão.",
    legado: "Aos {age} anos, sua experiência cruza fronteiras e vira referência para quem vem depois."
  },
  10: {
    inicio: "Cansou de ser tratado como iniciante? Este ciclo força postura de gente grande.",
    escala: "A fase de testes acabou: é hora de ocupar cargo, marca e cobrança de topo.",
    consolidacao: "Você não chegou aos {age} anos para continuar entregando no escuro enquanto gente menos preparada brilha na vitrine.",
    legado: "Aos {age} anos, você não pede espaço nem explica currículo: você assume o topo e firma o legado."
  },
  11: {
    inicio: "Entrar cedo na mesa certa vale mais do que dez anos tentando sozinho.",
    escala: "Tocar tudo solo estagnou sua escala; o próximo salto vem de rede e distribuição.",
    consolidacao: "Aos {age} anos, continuar isolado no operacional desperdiça seu maior ativo: aliados no seu nível.",
    legado: "Aos {age} anos, você lidera ecossistemas inteiros onde visão e influência multiplicam resultados."
  },
  12: {
    inicio: "Desacelerar o ruído externo cedo clareia qual batalha realmente merece sua vida.",
    escala: "Apagar incêndio todo dia drenou seu foco; agora é cortar excesso e reorganizar nos bastidores.",
    consolidacao: "Aos {age} anos, o poder está no silêncio estratégico e em encerrar ciclos que só consomem energia.",
    legado: "Aos {age} anos, paz mental e trabalho profundo sem plateia trazem respostas que nenhum barulho dá."
  }
};

const lowerFirst = (t: string) => (t ? t.charAt(0).toLowerCase() + t.slice(1) : t);

const MOMENT_FRAME: Record<MomentId, { label: string; frame: string }> = {
  livre: { label: "Livre para conexões novas", frame: "Livre para novas conexões," },
  casal: { label: "Com alguém ao lado", frame: "Com alguém ao seu lado," },
  carreira: { label: "Foco no negócio", frame: "Com o foco total no seu negócio," },
  virada: { label: "Virada de vida", frame: "Em plena virada de vida," }
};
export const MOMENTS = (Object.keys(MOMENT_FRAME) as MomentId[]).map((id) => ({ id, label: MOMENT_FRAME[id].label }));

export const GENDERS: Array<{ id: GenderId; label: string }> = [
  { id: "mulher", label: "Ela" },
  { id: "homem", label: "Ele" },
  { id: "lgbtqia", label: "LGBTQIA+" },
  { id: "neutro", label: "Neutro" }
];

export const getMoments = (locale: SupportedLocale = "pt"): Array<{ id: MomentId; label: string }> => {
  const m = getLocalizedBundleSync(locale).ui.personalize.moments;
  return (Object.keys(MOMENT_FRAME) as MomentId[]).map((id) => ({ id, label: m[id]?.label || MOMENT_FRAME[id].label }));
};

export const getGenders = (locale: SupportedLocale = "pt"): Array<{ id: GenderId; label: string }> => {
  const g = getLocalizedBundleSync(locale).ui.personalize.genders;
  const neutralWord: Record<SupportedLocale, string> = {
    pt: "Neutro",
    es: "Neutro",
    en: "Neutral",
    fr: "Neutre",
    it: "Neutro",
  };
  return [
    { id: "mulher", label: g.mulher.label },
    { id: "homem", label: g.homem.label },
    { id: "lgbtqia", label: g.lgbtqia.label },
    { id: "neutro", label: neutralWord[locale] || "Neutro" },
  ];
};

export interface Narrative {
  element: ElementId;
  ascElement: ElementId;
  phase: string;
  essencia: { eyebrow: string; title: string; body: string };
  metodo: { eyebrow: string; title: string; body: string };
  fase: { eyebrow: string; title: string; body: string };
  momentLine: string;
  alert: string;
  oracle: string;
}

const ESSENCE_MOVE_CITY: Record<SupportedLocale, string> = {
  pt: "O que te move em {city}",
  es: "Lo que te mueve en {city}",
  en: "What moves you in {city}",
  fr: "Ce qui vous anime à {city}",
  it: "Cosa ti muove a {city}",
};

const RIGHT_MOMENT_TITLE: Record<SupportedLocale, string> = {
  pt: "O momento certo",
  es: "El momento justo",
  en: "The right timing",
  fr: "Le bon moment",
  it: "Il momento giusto",
};

const SUN_LABEL: Record<SupportedLocale, string> = {
  pt: "Sol",
  es: "Sol",
  en: "Sun",
  fr: "Soleil",
  it: "Sole",
};

const ASC_LABEL: Record<SupportedLocale, string> = {
  pt: "Ascendente",
  es: "Ascendente",
  en: "Ascendant",
  fr: "Ascendant",
  it: "Ascendente",
};

export function buildNarrative(
  p: Persona,
  houseId: number,
  focusId: string,
  city: string,
  locale: SupportedLocale = "pt"
): Narrative {
  const bundle = getLocalizedBundleSync(locale);
  const pUi = bundle.ui.personalize;
  const dnaHouse = bundle.dnaMatrix[String(houseId)] || bundle.dnaMatrix["1"];
  const dna = dnaHouse?.[focusId] || dnaHouse?.networking;
  const guide =
    bundle.definitiveGuidesAll[String(houseId)] ||
    bundle.definitiveGuides[String(houseId)] ||
    DEFINITIVE_GUIDES[houseId];
  const profile = guide?.genderProfiles?.find((g) => g.id === p.gender) || guide?.genderProfiles?.[0];
  const phase = phaseOfAge(p.age, locale);
  const ageBand = ageBandOf(p.age);
  const houseHooks = pUi.ageHooks[String(houseId)] || pUi.ageHooks["10"] || AGE_HOUSE_HOOKS[houseId] || AGE_HOUSE_HOOKS[10];
  const rawAgeHook = (houseHooks[ageBand] || "").replace(/\{age\}/g, String(p.age));
  const sunKey = norm(p.sun);
  const ascKey = norm(p.asc);
  const prefSol = bundle.modifiers.prefixosSol || {};
  const prefAsc = bundle.modifiers.prefixosAscendente || {};

  const sunDisplay = translateSign(p.sun, locale) || p.sun;
  const ascDisplay = translateSign(p.asc, locale) || p.asc;
  const el = elementOf(p.sun);
  const ascEl = elementOf(p.asc);
  const elDisplay = translateElement(el, locale);
  const ascElDisplay = translateElement(ascEl, locale);

  const momentText =
    p.moment === "livre" || p.moment === "casal"
      ? profile?.love
      : p.moment === "carreira"
        ? profile?.work
        : profile?.alert;

  const momentFrame = pUi.moments[p.moment]?.frame || MOMENT_FRAME[p.moment].frame;

  return {
    element: el,
    ascElement: ascEl,
    phase,
    essencia: {
      eyebrow: `${SUN_LABEL[locale]} · ${sunDisplay} · ${elDisplay}`,
      title: formatUiTemplate(ESSENCE_MOVE_CITY[locale], { city }),
      body: `${prefSol[sunKey] || ""} ${lowerFirst(dna?.essencia || "")}`.trim(),
    },
    metodo: {
      eyebrow: `${ASC_LABEL[locale]} · ${ascDisplay} · ${ascElDisplay}`,
      title: pUi.pillars.methodTitle,
      body: `${prefAsc[ascKey] || ""} ${lowerFirst(dna?.metodo || "")}`.trim(),
    },
    fase: {
      eyebrow: `${phase} · ${formatUiTemplate(bundle.ui.common.ageYears, { age: p.age })}`,
      title: RIGHT_MOMENT_TITLE[locale],
      body: `${rawAgeHook} ${dna?.fase || ""}`.trim(),
    },
    momentLine: `${momentFrame} ${lowerFirst(momentText || "")}`.trim(),
    alert: profile?.alert || "",
    oracle: p.wish
      ? formatUiTemplate(pUi.oracleWithWish, {
          name: p.name,
          wish: p.wish.trim(),
          sun: sunDisplay,
          city,
          houseId,
        })
      : "",
  };
}

const SHORT_MONTHS_BY_LOCALE: Record<SupportedLocale, string[]> = {
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
  es: ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  fr: ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sep", "Oct", "Nov", "Déc"],
  it: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
};

const MONTHS_MULTI: Record<string, number> = {
  // PT
  janeiro: 0, fevereiro: 1, marco: 2, abril: 3, maio: 4, junho: 5,
  julho: 6, agosto: 7, setembro: 8, outubro: 9, novembro: 10, dezembro: 11,
  // ES
  enero: 0, febrero: 1, marzo: 2, mayo: 4, junio: 5,
  julio: 6, septiembre: 8, octubre: 9, noviembre: 10, diciembre: 11,
  // EN
  january: 0, february: 1, march: 2, april: 3, may: 4, june: 5,
  july: 6, august: 7, september: 8, october: 9, november: 10, december: 11,
  // FR
  janvier: 0, fevrier: 1, mars: 2, avril: 3, mai: 4, juin: 5,
  juillet: 6, aout: 7, septembre: 8, octobre: 9, novembre: 10, decembre: 11,
  // IT
  gennaio: 0, febbraio: 1, aprile: 3, maggio: 4, giugno: 5,
  luglio: 6, settembre: 8, ottobre: 9, dicembre: 11,
};

export function parseReturnDatePt(returnDate: string, targetYear: string): Date {
  const clean = norm(returnDate).toLowerCase();
  const yMatch = clean.match(/\b(19|20)\d{2}\b/);
  const year = yMatch ? Number(yMatch[0]) : Number(targetYear) || new Date().getFullYear() + 1;
  for (const [name, idx] of Object.entries(MONTHS_MULTI)) {
    if (clean.includes(name)) return new Date(year, idx, 1);
  }
  // Fallback for ISO YYYY-MM-DD or DD/MM/YYYY
  const iso = clean.match(/\b(19|20)\d{2}-(\d{2})-\d{2}\b/);
  if (iso) return new Date(year, Math.max(0, Math.min(11, Number(iso[2]) - 1)), 1);
  const slash = clean.match(/\b\d{1,2}\/(\d{1,2})\/(19|20)\d{2}\b/);
  if (slash) return new Date(year, Math.max(0, Math.min(11, Number(slash[1]) - 1)), 1);
  return new Date(year, 0, 1);
}

export function computeAgeAtYear(birthDate: string | undefined, targetYear: string): number {
  if (birthDate && /^\d{4}/.test(birthDate)) {
    const birthYear = Number(birthDate.slice(0, 4));
    const tYear = Number(targetYear) || new Date().getFullYear() + 1;
    if (birthYear > 1900 && tYear >= birthYear) return tYear - birthYear;
  }
  return 34;
}

/** 12 meses reais do ciclo a partir do aniversário (Ago/27 → Jul/28). */
export function realCycleMonths(
  returnDate: Date,
  locale: SupportedLocale = "pt"
): Array<{ n: number; label: string; phase: 1 | 2 | 3 }> {
  const shortMonths = SHORT_MONTHS_BY_LOCALE[locale] || getLocalizedBundleSync(locale).ui.common.shortMonths || SHORT_MONTHS_BY_LOCALE.pt;
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(returnDate.getFullYear(), returnDate.getMonth() + i, 1);
    return {
      n: i + 1,
      label: `${shortMonths[d.getMonth()]}/${String(d.getFullYear()).slice(2)}`,
      phase: (i < 3 ? 1 : i < 8 ? 2 : 3) as 1 | 2 | 3
    };
  });
}
