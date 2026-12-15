import type { SupportedLocale } from "@/lib/i18n";

export interface HowItWorksScenarioCopy {
  id: string;
  city: string;
  country: string;
  badge: string;
  headline: string;
  summary: string;
  realLife: string;
  chips: string[];
}

export interface HowItWorksCopy {
  pageTitle: string;
  cityEnvelopePlaceholder: string;
  monthsFull: string[];
  turnLocalFormat: string; // "{day} {month} · local timezone"
  turnExampleDefault: string;
  heroEyebrow: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroSubLead: string;
  heroSubStrong: string;
  heroSubTail: string;
  heroCtaFree: string;
  heroCtaCity: string;
  playOverlayAria: string;
  playOverlayLabel: string;
  twoPathsSectionAria: string;
  twoPathsKicker: string;
  twoPathsTitle: string;
  twoPathsNote: string;
  stayZeroKm: string;
  stayYourCity: string;
  radiiChips: [string, string, string];
  tabStay: string;
  tabTravel: string;
  stayKicker: string;
  stayBadge: string;
  flipToTravel: string;
  stayTitleStart: string;
  stayTitleAccent: string;
  stayDescStrong: string;
  stayDescRest: string;
  stayDescPlain: string;
  stayHighlights: Array<{ strong: string; rest: string }>;
  stayCta: string;
  travelKicker: string;
  travelKickerCard: string;
  travelBadge: string;
  flipToStay: string;
  travelTitleStart: string;
  travelTitleAccent: string;
  travelDescPre: string;
  travelDescStrong: string;
  travelDescPost: string;
  travelDescPlain: string;
  travelHighlights: Array<{ strong: string; rest: string }>;
  travelCta: string;
  stepsKicker: string;
  stepsTitle: string;
  stepsDirectCta: string;
  steps: Array<{ num: string; pillLabel: string; tag: string; title: string; body: string }>;
  pillarsLabel: string;
  pillars: Array<{ code: string; title: string; desc: string }>;
  simSectionAria: string;
  simGoldenRule: string;
  simTitle: string;
  simIntro: string;
  simInPractice: string;
  simDisclaimerStrong: string;
  simDisclaimerRest: string; // uses {city}
  scenarios: HowItWorksScenarioCopy[];
  deliverSectionAria: string;
  ringsKicker: string;
  ringsTitle: string;
  ringsLead: string;
  rings: Array<{
    id: string;
    shortLabel: string;
    ring: string;
    tag: string;
    exampleCity: string;
    exampleRegion: string;
    desc: string;
    icon: "pin" | "sparkles" | "globe";
  }>;
  offerKicker: string;
  offerTitle: string;
  passportAria: string;
  passportPreviewHead: string;
  passportExampleHead: string;
  passportTurnToday: string;
  passportOneDayLeft: string;
  passportDaysLeft: string;
  passportWindow24h: string;
  passportCityLabel: string;
  passportCityWithBirth: string; // "{city} or destination"
  passportCityDefault: string;
  passportHouseLabel: string;
  passportHouseDefault: string;
  passportTurnLabel: string;
  passportReadingLabel: string;
  passportReadingValue: string;
  deliverables: string[];
  priceFreeLabel: string;
  priceFreeValue: string;
  pricePaidLabel: string;
  pricePaidValue: string;
  offerCtaFree: string;
  offerCtaCity: string;
  housesSectionAria: string;
  housesKicker: string;
  housesTitle: string;
  housesHint: string;
  faqSectionAria: string;
  faqKicker: string;
  faqTitle: string;
  faqTrust: string;
  faqs: Array<{ q: string; a: string; ctaTo?: string; ctaLabel?: string }>;
  finalAria: string;
  finalEyebrow: string;
  finalTitleStart: string;
  finalTitleAccent: string;
  finalSub: string;
  finalCtaFree: string;
  finalCtaConsult: string;
  heroSubShort: string;
  heroTrust: [string, string, string];
  simKicker: string;
  simHeading: string;
  simSub: string;
  applyKicker: string;
  applyTitle: string;
  applyTabs: [string, string, string];
  applyStayKicker: string;
  applyStayTitle: string;
  applyStayBody: string;
  applyTravelKicker: string;
  applyTravelTitle: string;
  applyTravelBody: string;
  applyReceiveKicker: string;
  applyReceiveTitle: string;
  applyInvestmentLabel: string;
  radiusWord: string;
  finalShortSub: string;
  swissNote: string;
}

export const HOW_IT_WORKS_COPY: Record<SupportedLocale, HowItWorksCopy> = {
  pt: {
    pageTitle: "Como Funciona o Protocolo Solar — Revolução Solar & Swiss Ephemeris",
    cityEnvelopePlaceholder: "Sua Cidade",
    monthsFull: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"],
    turnLocalFormat: "{day} de {month} · fuso local",
    turnExampleDefault: "14 de Maio · 16h42",
    heroEyebrow: "COMO FUNCIONA · FILME COMPLETO (1m31)",
    heroTitleStart: "Você confia no que não vê todo dia.",
    heroTitleAccent: "Com o Sol no seu aniversário é igual.",
    heroSubLead: "Assista à explicação completa abaixo.",
    heroSubStrong: "Qualquer lugar do mundo ativa 1 das 12 Casas",
    heroSubTail: "— você pode aceitar e aproveitar a energia da sua cidade atual ou escolher viajar para ativar a Casa que deseja viver.",
    heroCtaFree: "Testar meu último aniversário grátis",
    heroCtaCity: "Ver a Casa da minha cidade",
    playOverlayAria: "Assistir ao filme completo explicando o Protocolo Solar com som",
    playOverlayLabel: "Assistir ao filme completo · 1m31",
    twoPathsSectionAria: "Ficar na sua cidade ou escolher viajar",
    twoPathsKicker: "✦ VOCÊ DECIDE COMO USAR",
    twoPathsTitle: "Não quer viajar? Sem problema. Toda cidade ativa uma Casa.",
    twoPathsNote: "O Sol acende 1 das 12 Casas em qualquer ponto do planeta — inclusive na cidade onde você já está.",
    stayZeroKm: "0 KM · ONDE VOCÊ ESTÁ",
    stayYourCity: "Sua Cidade",
    radiiChips: ["✦ 1.000 km", "✦ 3.000 km", "✦ Mundo"],
    tabStay: "Na sua cidade",
    tabTravel: "Viajando",
    stayKicker: "SEM PRECISAR VIAJAR",
    stayBadge: "Buscar por CIDADE",
    flipToTravel: "Virar: Viajando",
    stayTitleStart: "Fique na sua cidade",
    stayTitleAccent: "e ative sua Casa.",
    stayDescStrong: "Qualquer lugar do mundo",
    stayDescRest: "acende 1 das 12 Casas no seu aniversário — inclusive onde você já mora.",
    stayDescPlain: "Qualquer lugar do mundo acende 1 das 12 Casas no seu aniversário — inclusive onde você já mora.",
    stayHighlights: [
      { strong: "Zero gasto com viagem", rest: "— ativa onde você mora" },
      { strong: "Tema exato do ano", rest: "— saiba onde focar sua energia" },
      { strong: "Viagem já marcada?", rest: "— confira antes de embarcar" }
    ],
    stayCta: "Descobrir a Casa da minha cidade",
    travelKicker: "SE QUISER ESCOLHER A CASA",
    travelKickerCard: "ESCOLHA A ENERGIA",
    travelBadge: "Buscar por CASA",
    flipToStay: "Virar: Na sua cidade",
    travelTitleStart: "Viaje para ativar",
    travelTitleAccent: "a área que deseja.",
    travelDescPre: "Escolha",
    travelDescStrong: "Dinheiro, Amor, Carreira ou Saúde",
    travelDescPost: "e veja as cidades reais que abrem esse ciclo.",
    travelDescPlain: "Escolha Dinheiro, Amor, Carreira ou Saúde e veja as cidades reais que abrem esse ciclo.",
    travelHighlights: [
      { strong: "Escolha a área do ano", rest: "— Dinheiro, Amor ou Carreira" },
      { strong: "Cidades em 3 raios", rest: "— perto de casa ou exterior" },
      { strong: "Virada no fuso exato", rest: "— protocolo simples de 24h" }
    ],
    travelCta: "Escolher a Casa do meu ano",
    stepsKicker: "✦ SIMPLES, PRECISO E TRANSPARENTE",
    stepsTitle: "Como funciona na prática em 3 passos",
    stepsDirectCta: "Ir direto para o cálculo",
    steps: [
      {
        num: "01",
        pillLabel: "01 · Dados Natais",
        tag: "30 SEGUNDOS",
        title: "Informe seus dados natais",
        body: "Data, cidade e horário de nascimento. Não sabe o minuto exato? Você pode usar horário aproximado e testar grátis no seu último aniversário."
      },
      {
        num: "02",
        pillLabel: "02 · Cidade ou Casa",
        tag: "SUA ESCOLHA",
        title: "Busque por Cidade ou por Casa",
        body: "Digite a sua cidade atual para ver qual Casa cai sem viajar — ou selecione a Casa desejada para descobrir destinos em 3 raios."
      },
      {
        num: "03",
        pillLabel: "03 · Mapa Prático",
        tag: "SWISS EPHEMERIS",
        title: "Receba o mapa prático do ano",
        body: "Com cálculo astronômico real, entregamos a Casa dominante, o horário exato da virada solar e o dossiê prático das 8 áreas da vida."
      }
    ],
    pillarsLabel: "O QUE CALIBRA A SUA LEITURA INDIVIDUAL",
    pillars: [
      { code: "01", title: "Sua Essência", desc: "Seu Mapa Natal é fixo: carrega quem você é e não muda nunca." },
      { code: "02", title: "Seu Método", desc: "A coordenada do aniversário gira o Ascendente anual e define qual Casa ganha destaque." },
      { code: "03", title: "Fase Atual", desc: "A leitura considera o momento da sua idade e as 8 áreas práticas da sua vida." }
    ],
    simSectionAria: "Simulador interativo de coordenadas com o Theo",
    simGoldenRule: "✦ A REGRA DE OURO",
    simTitle: "Mesma pessoa. Outra coordenada. Outro ano.",
    simIntro: "Toque nos 4 destinos abaixo e veja o Theo no mesmo mapa natal ativando outra Casa ao mudar de coordenada no aniversário.",
    simInPractice: "NA PRÁTICA:",
    simDisclaimerStrong: "Não existe cidade mágica:",
    simDisclaimerRest: "para outra pessoa ou outro ano, {city} — assim como a sua própria cidade — ativa outra Casa. Você pode acolher a Casa da sua cidade ou viajar para escolher outra.",
    scenarios: [
      {
        id: "zurique",
        city: "Zurique",
        country: "Suíça",
        badge: "Eixo financeiro",
        headline: "Sinal cheio para caixa, valorização e prosperidade.",
        summary: "Para este mapa natal de exemplo, passar a virada solar em Zurique posiciona o Sol na Casa 02: foco direto em finanças, precificação, reserva e autonomia material.",
        realLife: "Clareza para cobrar melhor, estruturar novas fontes de renda e tomar decisões financeiras mais firmes.",
        chips: ["Caixa & Reserva", "Autovalor", "Novos Contratos"]
      },
      {
        id: "paris",
        city: "Paris",
        country: "França",
        badge: "Horizonte aberto",
        headline: "Sinal cheio para expansão, visão ampla e liberdade.",
        summary: "Na coordenada de Paris, a rotação do horizonte coloca o Sol na Casa 09: um ano de abertura mental, estudos, viagens, repertório cultural e projetos além da bolha atual.",
        realLife: "Sair da rotina repetitiva, expandir fronteiras profissionais e ganhar perspectiva sobre o futuro.",
        chips: ["Expansão", "Novos Horizontes", "Liberdade"]
      },
      {
        id: "roma",
        city: "Roma",
        country: "Itália",
        badge: "Eixo de relações",
        headline: "Sinal cheio para encontros, amor e alianças.",
        summary: "Em Roma, o mesmo mapa natal gira o Sol para a Casa 07: o ano deixa de ser solo e abre campo favorável para relacionamentos sólidos, vida a dois e sociedades estratégicas.",
        realLife: "Conexões mais maduras, acordos claros e decisões importantes construídas em parceria.",
        chips: ["Vida a Dois", "Parcerias", "Acordos de Valor"]
      },
      {
        id: "ny",
        city: "Nova York",
        country: "EUA",
        badge: "Topo do mapa",
        headline: "Sinal cheio para visibilidade, carreira e liderança.",
        summary: "Em Nova York, o Sol sobe ao ponto mais alto do mapa (Casa 10 · Meio do Céu): tendência forte de exposição pública, reputação profissional e protagonismo no seu mercado.",
        realLife: "Sair dos bastidores, assumir comando de projetos e colher reconhecimento concreto.",
        chips: ["Autoridade", "Carreira no Topo", "Visibilidade"]
      }
    ],
    deliverSectionAria: "Raios de distância e o que você recebe",
    ringsKicker: "✦ SE VOCÊ DECIDIR VIAJAR",
    ringsTitle: "Sugestões em 3 raios de distância",
    ringsLead: "Não precisa de passaporte para girar o seu mapa — e, se preferir ficar onde está, basta usar a Busca por Cidade.",
    rings: [
      {
        id: "ring-1",
        shortLabel: "Até 1.000 km",
        ring: "ATÉ 1.000 KM",
        tag: "Perto de casa, sem passaporte",
        exampleCity: "Florianópolis",
        exampleRegion: "Rota regional · fim de semana",
        desc: "Muitas vezes um fim de semana de carro ou voo curto dentro do próprio país já reposiciona a Casa dominante.",
        icon: "pin"
      },
      {
        id: "ring-2",
        shortLabel: "Até 3.000 km",
        ring: "ATÉ 3.000 KM",
        tag: "Capitais no Brasil e América do Sul",
        exampleCity: "Rio de Janeiro",
        exampleRegion: "Brasil & América do Sul",
        desc: "Amplia o leque de combinações para destravar eixos como Prosperidade (Casa 02), Rotina (Casa 06) ou Amor (Casa 07).",
        icon: "sparkles"
      },
      {
        id: "ring-3",
        shortLabel: "+3.000 km",
        ring: "ACIMA DE 3.000 KM",
        tag: "Destinos internacionais estratégicos",
        exampleCity: "Roma",
        exampleRegion: "Giro completo de meridiano",
        desc: "Permite um giro completo de meridiano quando você busca um salto de eixo ou já planeja uma viagem marcante.",
        icon: "globe"
      }
    ],
    offerKicker: "✦ O QUE VOCÊ RECEBE NA TELA",
    offerTitle: "Um dossiê prático do seu ano — não um horóscopo genérico.",
    passportAria: "Exemplo de Passaporte Solar",
    passportPreviewHead: "✦ PRÉVIA DO SEU PASSAPORTE",
    passportExampleHead: "✦ PASSAPORTE SOLAR · EXEMPLO",
    passportTurnToday: "Virada hoje",
    passportOneDayLeft: "Falta 1 dia",
    passportDaysLeft: "Faltam {days} dias",
    passportWindow24h: "JANELA 24H",
    passportCityLabel: "CIDADE ESCOLHIDA",
    passportCityWithBirth: "{city} ou destino",
    passportCityDefault: "Sua cidade ou destino",
    passportHouseLabel: "CASA ATIVADA",
    passportHouseDefault: "Casa 02 · Prosperidade",
    passportTurnLabel: "VIRADA EXATA (LOCAL)",
    passportReadingLabel: "LEITURA COMPLETA",
    passportReadingValue: "8 áreas práticas + guia",
    deliverables: [
      "Horário exato da sua virada solar no fuso local e orientação simples para as 24h",
      "Leitura prática das 8 áreas da vida (Dinheiro, Carreira, Amor, Saúde, Rotina e mais) + roteiro dos 12 meses",
      "Passaporte Solar e Dossiê A4 salvos no seu perfil · Pagamento único a partir de R$ 19,90"
    ],
    priceFreeLabel: "TESTE DO ÚLTIMO ANIVERSÁRIO",
    priceFreeValue: "Grátis",
    pricePaidLabel: "CONSULTA COMPLETA (PAGAMENTO ÚNICO)",
    pricePaidValue: "A partir de R$ 19,90",
    offerCtaFree: "Provar grátis no meu passado",
    offerCtaCity: "Ver qual Casa cai na minha cidade",
    housesSectionAria: "As 12 Casas da Revolução Solar",
    housesKicker: "✦ O MAPA DAS 12 ENERGIAS",
    housesTitle: "Explore as 12 Casas da Revolução Solar",
    housesHint: "Toque em qualquer Casa para abrir o guia completo",
    faqSectionAria: "Perguntas frequentes",
    faqKicker: "✦ DÚVIDAS ESSENCIAIS",
    faqTitle: "Perguntas Rápidas",
    faqTrust: "Ferramenta cultural e informativa (18+)",
    faqs: [
      {
        q: "Preciso viajar para usar o Protocolo Solar? Posso passar na minha cidade?",
        a: "Você não precisa viajar. Qualquer lugar do mundo — inclusive a sua cidade atual — ativa 1 das 12 Casas no seu aniversário. Usando o modo 'Buscar por Cidade', você descobre qual Casa cai onde você já está, entende essa energia e aproveita o ano com clareza. Viajar é opcional, apenas se você quiser escolher outra Casa."
      },
      {
        q: "Por que a coordenada do aniversário muda a Casa dominante do ano?",
        a: "Na Revolução Solar, o instante astronômico em que o Sol volta ao grau exato do seu nascimento desenha um novo mapa para os próximos 12 meses. A latitude e a longitude de onde você está nesse instante determinam o horizonte (Ascendente) e definem qual das 12 Casas ganha sinal cheio."
      },
      {
        q: "E se eu não souber o horário exato do meu nascimento?",
        a: "Você pode começar mesmo sem o minuto exato. No fluxo de consulta existe a opção de horário aproximado — e você pode testar grátis no seu último aniversário para conferir se a Casa calculada bate com o que você realmente viveu."
      },
      {
        q: "A cidade faz milagre sozinha ou depende das minhas escolhas?",
        a: "Nenhuma cidade faz mágica passiva nem substitui suas decisões. A energia da Casa ativada funciona como vento a favor — abre possibilidades e clareza naquela área da vida, mas o leme e a ação prática continuam 100% com você."
      },
      {
        q: "Se eu decidir viajar, quanto tempo preciso ficar na cidade escolhida?",
        a: "O ideal é chegar antes do minuto exato do seu Retorno Solar (mostrado no relatório já no fuso do destino) e permanecer pelo menos 24 horas em solo firme na cidade escolhida."
      },
      {
        q: "Como posso tirar a prova antes de pagar qualquer valor?",
        a: "Use nossa Consulta Grátis informando onde você passou o seu último aniversário. Em menos de 1 minuto você vê qual Casa esteve ativa no seu ciclo recente e compara com a sua vida real.",
        ctaTo: "/consulta-gratis",
        ctaLabel: "Testar meu último aniversário grátis →"
      }
    ],
    finalAria: "Começar consulta",
    finalEyebrow: "RESULTADO EM MENOS DE 1 MIN",
    finalTitleStart: "Não acredite na teoria.",
    finalTitleAccent: "Tire a prova em um ano que você já viveu.",
    finalSub: "Informe onde passou o seu último aniversário na Consulta Grátis — seja na sua própria cidade ou em viagem — e compare se a Casa ativada bate com o ciclo que você realmente viveu.",
    finalCtaFree: "Fazer Consulta Grátis →",
    finalCtaConsult: "Consultar por Cidade ou Casa",
    heroSubShort: "Em 1 minuto e meio, entenda por que a cidade onde você está no dia do aniversário define qual área da vida ganha força pelos próximos 12 meses.",
    heroTrust: ["Sem cadastro antes", "Funciona sem viajar", "A partir de R$ 19,90 para o próximo ciclo"],
    simKicker: "✦ MESMO MAPA NATAL · 4 DESTINOS REAIS",
    simHeading: "Mude a coordenada. Mude o foco do ano.",
    simSub: "Toque em qualquer cidade abaixo para ver como o ano do Theo muda completamente de assunto:",
    applyKicker: "✦ TUDO EM UM SÓ LUGAR",
    applyTitle: "Como você aplica na sua vida",
    applyTabs: ["1. Sem viajar (0 km)", "2. Viajando (3 raios)", "3. O que você recebe"],
    applyStayKicker: "SEM PASSAGEM · ZERO CUSTO DE VIAGEM",
    applyStayTitle: "Descubra qual Casa já ativa onde você mora",
    applyStayBody: "Não quer ou não pode viajar? Perfeito. Sua própria cidade acende uma Casa exata no minuto da virada — e entender esse terreno antes do ano começar evita esforço no lugar errado.",
    applyTravelKicker: "ESCOLHA O FOCO DO ANO",
    applyTravelTitle: "Não precisa ir pra Europa para girar seu mapa",
    applyTravelBody: "Escolha Dinheiro, Amor, Carreira ou Conexões e veja cidades reais organizadas em 3 raios de distância — muitas a um fim de semana de carro.",
    applyReceiveKicker: "SEU DOSSIÊ COMPLETO",
    applyReceiveTitle: "Clareza prática para os 365 dias",
    applyInvestmentLabel: "✦ INVESTIMENTO TRANSPARENTE",
    radiusWord: "RAIO",
    finalShortSub: "Coloque onde passou seu último aniversário e confira agora — grátis e sem cadastro.",
    swissNote: "Cálculo astronômico real via Swiss Ephemeris — sem assinatura nem renovação automática."
  },

  es: {
    pageTitle: "Cómo Funciona el Protocolo Solar — Revolución Solar y Swiss Ephemeris",
    cityEnvelopePlaceholder: "Tu Ciudad",
    monthsFull: ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"],
    turnLocalFormat: "{day} de {month} · hora local",
    turnExampleDefault: "14 de Mayo · 16:42",
    heroEyebrow: "CÓMO FUNCIONA · PELÍCULA COMPLETA (1m31)",
    heroTitleStart: "Confías cada día en lo que no ves.",
    heroTitleAccent: "Con el Sol en tu cumpleaños ocurre lo mismo.",
    heroSubLead: "Mira la explicación completa abajo.",
    heroSubStrong: "Cualquier lugar del mundo activa 1 de las 12 Casas",
    heroSubTail: "— puedes aprovechar la energía de tu ciudad actual o elegir viajar para activar la Casa que deseas vivir.",
    heroCtaFree: "Probar mi último cumpleaños gratis",
    heroCtaCity: "Ver la Casa de mi ciudad",
    playOverlayAria: "Ver la película completa que explica el Protocolo Solar con audio",
    playOverlayLabel: "Ver película completa · 1m31",
    twoPathsSectionAria: "Quedarte en tu ciudad o elegir viajar",
    twoPathsKicker: "✦ TÚ DECIDES CÓMO USARLO",
    twoPathsTitle: "¿No quieres viajar? Sin problema. Cada ciudad activa una Casa.",
    twoPathsNote: "El Sol enciende 1 de las 12 Casas en cualquier punto del planeta — incluida la ciudad donde ya vives.",
    stayZeroKm: "0 KM · DONDE ESTÁS",
    stayYourCity: "Tu Ciudad",
    radiiChips: ["✦ 1.000 km", "✦ 3.000 km", "✦ Mundo"],
    tabStay: "En tu ciudad",
    tabTravel: "Viajando",
    stayKicker: "SIN NECESIDAD DE VIAJAR",
    stayBadge: "Buscar por CIUDAD",
    flipToTravel: "Girar: Viajando",
    stayTitleStart: "Quédate en tu ciudad",
    stayTitleAccent: "y activa tu Casa.",
    stayDescStrong: "Cualquier lugar del mundo",
    stayDescRest: "enciende 1 de las 12 Casas en tu cumpleaños — incluso donde ya vives.",
    stayDescPlain: "Cualquier lugar del mundo enciende 1 de las 12 Casas en tu cumpleaños — incluso donde ya vives.",
    stayHighlights: [
      { strong: "Cero gasto en viaje", rest: "— se activa donde vives" },
      { strong: "Tema exacto del año", rest: "— sabe dónde enfocar tu energía" },
      { strong: "¿Viaje ya reservado?", rest: "— compruébalo antes de embarcar" }
    ],
    stayCta: "Descubrir la Casa de mi ciudad",
    travelKicker: "SI QUIERES ELEGIR LA CASA",
    travelKickerCard: "ELIGE LA ENERGÍA",
    travelBadge: "Buscar por CASA",
    flipToStay: "Girar: En tu ciudad",
    travelTitleStart: "Viaja para activar",
    travelTitleAccent: "el área que deseas.",
    travelDescPre: "Elige",
    travelDescStrong: "Dinero, Amor, Carrera o Salud",
    travelDescPost: "y mira las ciudades reales que abren ese ciclo.",
    travelDescPlain: "Elige Dinero, Amor, Carrera o Salud y mira las ciudades reales que abren ese ciclo.",
    travelHighlights: [
      { strong: "Elige el área del año", rest: "— Dinero, Amor o Carrera" },
      { strong: "Ciudades en 3 radios", rest: "— cerca de casa o en el exterior" },
      { strong: "Vuelta en tu huso horario", rest: "— protocolo simple de 24h" }
    ],
    travelCta: "Elegir la Casa de mi año",
    stepsKicker: "✦ SIMPLE, PRECISO Y TRANSPARENTE",
    stepsTitle: "Cómo funciona en la práctica en 3 pasos",
    stepsDirectCta: "Ir directo al cálculo",
    steps: [
      {
        num: "01",
        pillLabel: "01 · Datos Natales",
        tag: "30 SEGUNDOS",
        title: "Ingresa tus datos natales",
        body: "Fecha, ciudad y hora de nacimiento. ¿No sabes el minuto exacto? Puedes usar hora aproximada y probar gratis tu último cumpleaños."
      },
      {
        num: "02",
        pillLabel: "02 · Ciudad o Casa",
        tag: "TU ELECCIÓN",
        title: "Busca por Ciudad o por Casa",
        body: "Escribe tu ciudad actual para ver qué Casa se activa sin viajar — o elige la Casa deseada para descubrir destinos en 3 radios."
      },
      {
        num: "03",
        pillLabel: "03 · Mapa Práctico",
        tag: "SWISS EPHEMERIS",
        title: "Recibe el mapa práctico del año",
        body: "Con cálculo astronómico real, entregamos la Casa dominante, la hora exacta de la vuelta solar y el dosier práctico de las 8 áreas."
      }
    ],
    pillarsLabel: "QUÉ CALIBRA TU LECTURA INDIVIDUAL",
    pillars: [
      { code: "01", title: "Tu Esencia", desc: "Tu Carta Natal es fija: guarda quién eres y nunca cambia." },
      { code: "02", title: "Tu Método", desc: "La coordenada del cumpleaños gira el Ascendente anual y define qué Casa toma protagonismo." },
      { code: "03", title: "Fase Actual", desc: "La lectura considera tu momento de edad y las 8 áreas prácticas de tu vida." }
    ],
    simSectionAria: "Simulador interactivo de coordenadas con Theo",
    simGoldenRule: "✦ LA REGLA DE ORO",
    simTitle: "Misma persona. Otra coordenada. Otro año.",
    simIntro: "Toca los 4 destinos abajo y mira a Theo con la misma carta natal activando otra Casa al cambiar de coordenada en su cumpleaños.",
    simInPractice: "EN LA PRÁCTICA:",
    simDisclaimerStrong: "No existe ciudad mágica:",
    simDisclaimerRest: "para otra persona u otro año, {city} — igual que tu propia ciudad — activa otra Casa. Puedes acoger la Casa de tu ciudad o viajar para elegir otra.",
    scenarios: [
      {
        id: "zurique",
        city: "Zúrich",
        country: "Suiza",
        badge: "Eje financiero",
        headline: "Señal plena para caja, valoración y prosperidad.",
        summary: "Para esta carta natal de ejemplo, pasar el retorno solar en Zúrich coloca el Sol en la Casa 02: enfoque directo en finanzas, precios, reservas y autonomía material.",
        realLife: "Claridad para cobrar mejor, crear nuevas fuentes de ingresos y tomar decisiones financieras más firmes.",
        chips: ["Caja y Reserva", "Autovalor", "Nuevos Contratos"]
      },
      {
        id: "paris",
        city: "París",
        country: "Francia",
        badge: "Horizonte abierto",
        headline: "Señal plena para expansión, visión amplia y libertad.",
        summary: "En la coordenada de París, el giro del horizonte sitúa el Sol en la Casa 09: un año de apertura mental, estudios, viajes y proyectos más allá de tu burbuja actual.",
        realLife: "Salir de la rutina repetitiva, expandir fronteras profesionales y ganar perspectiva sobre el futuro.",
        chips: ["Expansión", "Nuevos Horizontes", "Libertad"]
      },
      {
        id: "roma",
        city: "Roma",
        country: "Italia",
        badge: "Eje de relaciones",
        headline: "Señal plena para encuentros, amor y alianzas.",
        summary: "En Roma, la misma carta natal gira el Sol hacia la Casa 07: el año deja de ser en solitario y abre campo fértil para relaciones sólidas, pareja y sociedades estratégicas.",
        realLife: "Vínculos más maduros, acuerdos claros y decisiones importantes construidas en equipo.",
        chips: ["Vida en Pareja", "Alianzas", "Acuerdos de Valor"]
      },
      {
        id: "ny",
        city: "Nueva York",
        country: "EE. UU.",
        badge: "Cima del mapa",
        headline: "Señal plena para visibilidad, carrera y liderazgo.",
        summary: "En Nueva York, el Sol sube al punto más alto del mapa (Casa 10 · Medio Cielo): fuerte tendencia de exposición pública, reputación profesional y protagonismo.",
        realLife: "Salir de bastidores, liderar proyectos clave y cosechar reconocimiento concreto.",
        chips: ["Autoridad", "Carrera en la Cima", "Visibilidad"]
      }
    ],
    deliverSectionAria: "Radios de distancia y qué recibes",
    ringsKicker: "✦ SI DECIDES VIAJAR",
    ringsTitle: "Sugerencias en 3 radios de distancia",
    ringsLead: "No necesitas pasaporte para girar tu mapa — y si prefieres quedarte donde estás, usa la Búsqueda por Ciudad.",
    rings: [
      {
        id: "ring-1",
        shortLabel: "Hasta 1.000 km",
        ring: "HASTA 1.000 KM",
        tag: "Cerca de casa, sin pasaporte",
        exampleCity: "Florianópolis",
        exampleRegion: "Ruta regional · fin de semana",
        desc: "Muchas veces una escapada de fin de semana en auto o vuelo corto ya reposiciona la Casa dominante.",
        icon: "pin"
      },
      {
        id: "ring-2",
        shortLabel: "Hasta 3.000 km",
        ring: "HASTA 3.000 KM",
        tag: "Capitales regionales",
        exampleCity: "Río de Janeiro",
        exampleRegion: "Rutas continentales",
        desc: "Amplía las combinaciones para activar ejes como Prosperidad (Casa 02), Rutina (Casa 06) o Amor (Casa 07).",
        icon: "sparkles"
      },
      {
        id: "ring-3",
        shortLabel: "+3.000 km",
        ring: "MÁS DE 3.000 KM",
        tag: "Destinos internacionales estratégicos",
        exampleCity: "Roma",
        exampleRegion: "Giro completo de meridiano",
        desc: "Permite un giro completo de meridiano cuando buscas un salto de eje o ya planeas un gran viaje.",
        icon: "globe"
      }
    ],
    offerKicker: "✦ QUÉ RECIBES EN PANTALLA",
    offerTitle: "Un dosier práctico de tu año — no un horóscopo genérico.",
    passportAria: "Ejemplo de Pasaporte Solar",
    passportPreviewHead: "✦ VISTA PREVIA DE TU PASAPORTE",
    passportExampleHead: "✦ PASAPORTE SOLAR · EJEMPLO",
    passportTurnToday: "Vuelta hoy",
    passportOneDayLeft: "Falta 1 día",
    passportDaysLeft: "Faltan {days} días",
    passportWindow24h: "VENTANA 24H",
    passportCityLabel: "CIUDAD ELEGIDA",
    passportCityWithBirth: "{city} o destino",
    passportCityDefault: "Tu ciudad o destino",
    passportHouseLabel: "CASA ACTIVADA",
    passportHouseDefault: "Casa 02 · Prosperidad",
    passportTurnLabel: "VUELTA EXACTA (LOCAL)",
    passportReadingLabel: "LECTURA COMPLETA",
    passportReadingValue: "8 áreas prácticas + guía",
    deliverables: [
      "Hora exacta de tu vuelta solar en huso local y orientación simple para las 24h",
      "Lectura práctica de las 8 áreas de la vida (Dinero, Carrera, Amor, Salud, Rutina y más) + hoja de ruta de 12 meses",
      "Pasaporte Solar y Dosier A4 guardados en tu perfil · Pago único desde R$ 19,90"
    ],
    priceFreeLabel: "PRUEBA DEL ÚLTIMO CUMPLEAÑOS",
    priceFreeValue: "Gratis",
    pricePaidLabel: "CONSULTA COMPLETA (PAGO ÚNICO)",
    pricePaidValue: "Desde R$ 19,90",
    offerCtaFree: "Probar gratis en mi pasado",
    offerCtaCity: "Ver qué Casa cae en mi ciudad",
    housesSectionAria: "Las 12 Casas de la Revolución Solar",
    housesKicker: "✦ EL MAPA DE LAS 12 ENERGÍAS",
    housesTitle: "Explora las 12 Casas de la Revolución Solar",
    housesHint: "Toca cualquier Casa para abrir la guía completa",
    faqSectionAria: "Preguntas frecuentes",
    faqKicker: "✦ DUDAS ESENCIALES",
    faqTitle: "Preguntas Rápidas",
    faqTrust: "Herramienta cultural e informativa (18+)",
    faqs: [
      {
        q: "¿Necesito viajar para usar el Protocolo Solar? ¿Puedo quedarme en mi ciudad?",
        a: "No necesitas viajar. Cualquier lugar del mundo — incluida tu ciudad actual — activa 1 de las 12 Casas en tu cumpleaños. Con 'Buscar por Ciudad' descubres qué Casa rige donde ya estás. Viajar es opcional si deseas elegir otra Casa."
      },
      {
        q: "¿Por qué la coordenada del cumpleaños cambia la Casa dominante del año?",
        a: "En la Revolución Solar, el instante astronómico en que el Sol vuelve al grado exacto de tu nacimiento dibuja un nuevo mapa para los próximos 12 meses. Tu latitud y longitud en ese instante definen el Ascendente y qué Casa toma señal plena."
      },
      {
        q: "¿Y si no sé la hora exacta de mi nacimiento?",
        a: "Puedes empezar incluso sin el minuto exacto. El cálculo ofrece hora aproximada — y puedes probar gratis en tu último cumpleaños para comprobar si la Casa coincide con lo que viviste."
      },
      {
        q: "¿La ciudad hace milagros sola o depende de mis decisiones?",
        a: "Ninguna ciudad hace magia pasiva ni sustituye tus elecciones. La energía de la Casa actúa como viento a favor: abre claridad y posibilidades, pero el timón y la acción siguen siendo 100% tuyos."
      },
      {
        q: "Si decido viajar, ¿cuánto tiempo debo quedarme en la ciudad elegida?",
        a: "Lo ideal es llegar antes del minuto exacto de tu Retorno Solar (indicado ya en la hora local del destino) y permanecer al menos 24 horas en tierra firme."
      },
      {
        q: "¿Cómo puedo comprobarlo antes de pagar nada?",
        a: "Usa nuestra Consulta Gratis indicando dónde pasaste tu último cumpleaños. En menos de 1 minuto verás qué Casa estuvo activa y podrás compararla con tu año real.",
        ctaTo: "/consulta-gratis",
        ctaLabel: "Probar mi último cumpleaños gratis →"
      }
    ],
    finalAria: "Comenzar consulta",
    finalEyebrow: "RESULTADO EN MENOS DE 1 MIN",
    finalTitleStart: "No creas en la teoría.",
    finalTitleAccent: "Compruébalo en un año que ya viviste.",
    finalSub: "Indica dónde pasaste tu último cumpleaños en la Consulta Gratis — en tu ciudad o de viaje — y comprueba si la Casa activada encaja con tu ciclo real.",
    finalCtaFree: "Hacer Consulta Gratis →",
    finalCtaConsult: "Consultar por Ciudad o Casa",
    heroSubShort: "En minuto y medio entiende por qué la ciudad donde estás el día de tu cumpleaños define qué área de tu vida toma fuerza los próximos 12 meses.",
    heroTrust: ["Sin registro previo", "Funciona sin viajar", "Desde R$ 19,90 para el próximo ciclo"],
    simKicker: "✦ MISMA CARTA NATAL · 4 DESTINOS REALES",
    simHeading: "Cambia la coordenada. Cambia el foco del año.",
    simSub: "Toca cualquier ciudad abajo para ver cómo el año de Theo cambia por completo:",
    applyKicker: "✦ TODO EN UN SOLO LUGAR",
    applyTitle: "Cómo lo aplicas en tu vida",
    applyTabs: ["1. Sin viajar (0 km)", "2. Viajando (3 radios)", "3. Qué recibes"],
    applyStayKicker: "SIN PASAJE · CERO COSTO DE VIAJE",
    applyStayTitle: "Descubre qué Casa ya se activa donde vives",
    applyStayBody: "¿No quieres o no puedes viajar? Perfecto. Tu propia ciudad enciende una Casa exacta en el minuto de tu cumpleaños — conocer ese terreno evita desgaste innecesario.",
    applyTravelKicker: "ELIGE EL FOCO DEL AÑO",
    applyTravelTitle: "No necesitas ir a Europa para girar tu mapa",
    applyTravelBody: "Elige Dinero, Amor, Carrera o Conexiones y mira ciudades reales en 3 radios de distancia — muchas a un fin de semana en auto.",
    applyReceiveKicker: "TU DOSIER COMPLETO",
    applyReceiveTitle: "Claridad práctica para los 365 días",
    applyInvestmentLabel: "✦ INVERSIÓN TRANSPARENTE",
    radiusWord: "RADIO",
    finalShortSub: "Indica dónde pasaste tu último cumpleaños y compruébalo ahora — gratis y sin registro.",
    swissNote: "Cálculo astronómico real con Swiss Ephemeris — sin suscripción ni cobros automáticos."
  },

  en: {
    pageTitle: "How Protocolo Solar Works — Solar Return & Swiss Ephemeris",
    cityEnvelopePlaceholder: "Your City",
    monthsFull: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    turnLocalFormat: "{month} {day} · local timezone",
    turnExampleDefault: "May 14 · 4:42 PM",
    heroEyebrow: "HOW IT WORKS · FULL FILM (1m31)",
    heroTitleStart: "Every day you trust signals you cannot see.",
    heroTitleAccent: "Your birthday Sun works the same way.",
    heroSubLead: "Watch the full walkthrough below.",
    heroSubStrong: "Every place on Earth activates 1 of the 12 Houses",
    heroSubTail: "— embrace and leverage your current city's energy, or travel to activate the House you want to experience.",
    heroCtaFree: "Test my last birthday for free",
    heroCtaCity: "Check my city's House",
    playOverlayAria: "Watch the full film explaining Protocolo Solar with audio",
    playOverlayLabel: "Watch full film · 1m31",
    twoPathsSectionAria: "Stay in your city or choose to travel",
    twoPathsKicker: "✦ YOU CHOOSE HOW TO USE IT",
    twoPathsTitle: "Not traveling? No problem. Every city activates a House.",
    twoPathsNote: "The Sun highlights 1 of the 12 Houses at any point on the planet — including the city where you already live.",
    stayZeroKm: "0 KM · RIGHT WHERE YOU ARE",
    stayYourCity: "Your City",
    radiiChips: ["✦ 1,000 km", "✦ 3,000 km", "✦ Worldwide"],
    tabStay: "In your city",
    tabTravel: "Traveling",
    stayKicker: "NO TRAVEL REQUIRED",
    stayBadge: "Search by CITY",
    flipToTravel: "Flip: Traveling",
    stayTitleStart: "Stay in your city",
    stayTitleAccent: "and activate your House.",
    stayDescStrong: "Any place in the world",
    stayDescRest: "lights up 1 of the 12 Houses on your birthday — including your hometown.",
    stayDescPlain: "Any place in the world lights up 1 of the 12 Houses on your birthday — including your hometown.",
    stayHighlights: [
      { strong: "Zero travel cost", rest: "— activates right where you live" },
      { strong: "Your exact yearly theme", rest: "— know where to direct your focus" },
      { strong: "Trip already booked?", rest: "— check it before you board" }
    ],
    stayCta: "Discover my city's House",
    travelKicker: "IF YOU WANT TO PICK YOUR HOUSE",
    travelKickerCard: "CHOOSE THE ENERGY",
    travelBadge: "Search by HOUSE",
    flipToStay: "Flip: In your city",
    travelTitleStart: "Travel to activate",
    travelTitleAccent: "the life area you want.",
    travelDescPre: "Choose",
    travelDescStrong: "Money, Love, Career, or Health",
    travelDescPost: "and see real destinations that open that cycle.",
    travelDescPlain: "Choose Money, Love, Career, or Health and see real destinations that open that cycle.",
    travelHighlights: [
      { strong: "Pick your focus area", rest: "— Money, Love, or Career" },
      { strong: "Cities across 3 radii", rest: "— close to home or abroad" },
      { strong: "Exact local solar return", rest: "— simple 24h stay protocol" }
    ],
    travelCta: "Choose my House for the year",
    stepsKicker: "✦ SIMPLE, PRECISE & TRANSPARENT",
    stepsTitle: "How it works in 3 practical steps",
    stepsDirectCta: "Go straight to calculator",
    steps: [
      {
        num: "01",
        pillLabel: "01 · Birth Data",
        tag: "30 SECONDS",
        title: "Enter your natal data",
        body: "Birth date, city, and time. Unsure of the exact minute? Use an approximate time and verify it for free on your last birthday."
      },
      {
        num: "02",
        pillLabel: "02 · City or House",
        tag: "YOUR CHOICE",
        title: "Search by City or by House",
        body: "Enter your current city to see which House activates without traveling — or pick a House to discover destinations across 3 distance rings."
      },
      {
        num: "03",
        pillLabel: "03 · Actionable Map",
        tag: "SWISS EPHEMERIS",
        title: "Get your practical yearly map",
        body: "Powered by real astronomical calculations, you receive your dominant House, exact return time, and a tactical dossier across 8 life areas."
      }
    ],
    pillarsLabel: "WHAT CALIBRATES YOUR INDIVIDUAL READING",
    pillars: [
      { code: "01", title: "Your Essence", desc: "Your Natal Chart is fixed: it holds who you are and never changes." },
      { code: "02", title: "Your Method", desc: "Your birthday coordinates rotate the annual Ascendant and define which House takes center stage." },
      { code: "03", title: "Current Phase", desc: "The reading weighs your life stage alongside all 8 practical areas of your year." }
    ],
    simSectionAria: "Interactive coordinate simulator with Theo",
    simGoldenRule: "✦ THE GOLDEN RULE",
    simTitle: "Same person. Different coordinate. Different year.",
    simIntro: "Tap the 4 destinations below and watch Theo with the exact same birth chart activate a different House simply by shifting birthday coordinates.",
    simInPractice: "IN PRACTICE:",
    simDisclaimerStrong: "There is no magic city:",
    simDisclaimerRest: "for another person or another year, {city} — just like your own city — activates a different House. Embrace your city's House or travel to pick another.",
    scenarios: [
      {
        id: "zurique",
        city: "Zurich",
        country: "Switzerland",
        badge: "Financial axis",
        headline: "Full signal for cash flow, pricing power, and prosperity.",
        summary: "For this sample natal chart, spending the solar return in Zurich places the Sun in the 2nd House: direct focus on finances, pricing, reserves, and material independence.",
        realLife: "Clarity to charge fairly, build new revenue streams, and make sharper financial calls.",
        chips: ["Cash & Reserves", "Self-Worth", "New Contracts"]
      },
      {
        id: "paris",
        city: "Paris",
        country: "France",
        badge: "Open horizon",
        headline: "Full signal for expansion, broad vision, and freedom.",
        summary: "At Paris coordinates, the horizon shift moves the Sun into the 9th House: a year of study, travel, cultural perspective, and projects beyond your usual bubble.",
        realLife: "Break out of repetitive routines, expand professional borders, and gain fresh perspective.",
        chips: ["Expansion", "New Horizons", "Freedom"]
      },
      {
        id: "roma",
        city: "Rome",
        country: "Italy",
        badge: "Relationship axis",
        headline: "Full signal for love, encounters, and alliances.",
        summary: "In Rome, the exact same chart rotates the Sun into the 7th House: the year shifts from solo effort to meaningful partnerships, romance, and strategic alliances.",
        realLife: "More mature connections, clear agreements, and pivotal choices built together.",
        chips: ["Partnership", "Alliances", "High-Value Deals"]
      },
      {
        id: "ny",
        city: "New York",
        country: "USA",
        badge: "Top of the chart",
        headline: "Full signal for visibility, career, and leadership.",
        summary: "In New York, the Sun rises to the peak of the chart (10th House · Midheaven): strong momentum for public visibility, professional reputation, and leadership.",
        realLife: "Step out from behind the scenes, lead flagship initiatives, and earn tangible recognition.",
        chips: ["Authority", "Peak Career", "Visibility"]
      }
    ],
    deliverSectionAria: "Distance rings and what you receive",
    ringsKicker: "✦ IF YOU DECIDE TO TRAVEL",
    ringsTitle: "Suggestions across 3 distance rings",
    ringsLead: "You don't need a passport to rotate your chart — and if you prefer staying put, simply use Search by City.",
    rings: [
      {
        id: "ring-1",
        shortLabel: "Up to 1,000 km",
        ring: "UP TO 1,000 KM",
        tag: "Close to home, no passport needed",
        exampleCity: "Florianópolis",
        exampleRegion: "Regional route · weekend trip",
        desc: "Often a weekend road trip or short domestic flight is enough to shift your dominant House.",
        icon: "pin"
      },
      {
        id: "ring-2",
        shortLabel: "Up to 3,000 km",
        ring: "UP TO 3,000 KM",
        tag: "Regional capitals",
        exampleCity: "Rio de Janeiro",
        exampleRegion: "Continental routes",
        desc: "Broadens your combinations to unlock themes like Prosperity (House 02), Routine (House 06), or Love (House 07).",
        icon: "sparkles"
      },
      {
        id: "ring-3",
        shortLabel: "+3,000 km",
        ring: "OVER 3,000 KM",
        tag: "Strategic international destinations",
        exampleCity: "Rome",
        exampleRegion: "Full meridian shift",
        desc: "Unlocks a full meridian shift when you want a major axis change or are already planning a landmark trip.",
        icon: "globe"
      }
    ],
    offerKicker: "✦ WHAT YOU GET ON SCREEN",
    offerTitle: "A practical guide for your year — not a generic horoscope.",
    passportAria: "Solar Passport example",
    passportPreviewHead: "✦ YOUR PASSPORT PREVIEW",
    passportExampleHead: "✦ SOLAR PASSPORT · SAMPLE",
    passportTurnToday: "Return today",
    passportOneDayLeft: "1 day left",
    passportDaysLeft: "{days} days left",
    passportWindow24h: "24H WINDOW",
    passportCityLabel: "SELECTED CITY",
    passportCityWithBirth: "{city} or destination",
    passportCityDefault: "Your city or destination",
    passportHouseLabel: "ACTIVATED HOUSE",
    passportHouseDefault: "House 02 · Prosperity",
    passportTurnLabel: "EXACT RETURN (LOCAL)",
    passportReadingLabel: "FULL READING",
    passportReadingValue: "8 practical areas + guide",
    deliverables: [
      "Exact local Solar Return timestamp plus clear guidance for the 24-hour window",
      "Practical reading across 8 life areas (Money, Career, Love, Health, Routine & more) + 12-month roadmap",
      "Solar Passport and printable A4 Dossier saved to your profile · One-time payment"
    ],
    priceFreeLabel: "LAST BIRTHDAY PROOF TEST",
    priceFreeValue: "Free",
    pricePaidLabel: "FULL READING (ONE-TIME)",
    pricePaidValue: "Starting at R$ 19.90",
    offerCtaFree: "Verify my past year for free",
    offerCtaCity: "See which House falls in my city",
    housesSectionAria: "The 12 Houses of the Solar Return",
    housesKicker: "✦ THE MAP OF 12 ENERGIES",
    housesTitle: "Explore the 12 Solar Return Houses",
    housesHint: "Tap any House to open the complete guide",
    faqSectionAria: "Frequently asked questions",
    faqKicker: "✦ KEY QUESTIONS",
    faqTitle: "Quick Answers",
    faqTrust: "Cultural & informational tool (18+)",
    faqs: [
      {
        q: "Do I have to travel to use Protocolo Solar? Can I stay in my city?",
        a: "You never have to travel. Every point on Earth — including your hometown — activates 1 of the 12 Houses on your birthday. Use 'Search by City' to discover which House activates where you live. Traveling is optional if you want to select a different House."
      },
      {
        q: "Why do birthday coordinates change the dominant House of the year?",
        a: "In a Solar Return, the astronomical moment the Sun returns to its exact natal degree draws a fresh chart for the next 12 months. Your latitude and longitude at that instant set the Ascendant and determine which House receives full focus."
      },
      {
        q: "What if I don't know my exact birth time?",
        a: "You can still get started using the approximate time option — and test your last birthday for free to see if the calculated House matches what you actually lived."
      },
      {
        q: "Does a city work magic on its own or depend on my actions?",
        a: "No city replaces your choices. The activated House works like a tailwind — opening clarity and momentum in that area of life, while your decisions remain 100% in your hands."
      },
      {
        q: "If I decide to travel, how long should I stay in the chosen city?",
        a: "Arrive before the exact minute of your Solar Return (displayed in local destination time) and stay at least 24 hours on the ground."
      },
      {
        q: "How can I test it before paying anything?",
        a: "Use our Free Past Audit with where you spent your last birthday. In under a minute you'll see which House ruled your recent cycle and compare it with real life.",
        ctaTo: "/consulta-gratis",
        ctaLabel: "Test my last birthday for free →"
      }
    ],
    finalAria: "Start reading",
    finalEyebrow: "RESULT IN UNDER 1 MIN",
    finalTitleStart: "Don't take theory on faith.",
    finalTitleAccent: "Test it against a year you already lived.",
    finalSub: "Enter where you spent your last birthday in the Free Audit — at home or abroad — and check whether the activated House matches your real year.",
    finalCtaFree: "Start Free Audit →",
    finalCtaConsult: "Search by City or House",
    heroSubShort: "In 90 seconds, see why the city you are in on your birthday sets which area of life gains momentum for the next 12 months.",
    heroTrust: ["No sign-up first", "Works without traveling", "From R$ 19.90 for your next cycle"],
    simKicker: "✦ SAME NATAL CHART · 4 REAL DESTINATIONS",
    simHeading: "Change the coordinate. Change the year's focus.",
    simSub: "Tap any city below to see how Theo's year shifts completely:",
    applyKicker: "✦ ALL IN ONE PLACE",
    applyTitle: "How you apply it to your life",
    applyTabs: ["1. Stay home (0 km)", "2. Travel (3 rings)", "3. What you get"],
    applyStayKicker: "NO FLIGHT · ZERO TRAVEL COST",
    applyStayTitle: "See which House activates right where you live",
    applyStayBody: "Not planning to travel? Perfect. Your hometown activates one exact House at the minute of your Solar Return — knowing that terrain lets you work with it instead of against it.",
    applyTravelKicker: "PICK YOUR YEAR'S FOCUS",
    applyTravelTitle: "You don't need Europe to shift your chart",
    applyTravelBody: "Choose Money, Love, Career, or Connections and see real cities across 3 distance rings — many just a weekend drive away.",
    applyReceiveKicker: "YOUR COMPLETE DOSSIER",
    applyReceiveTitle: "Practical clarity for all 365 days",
    applyInvestmentLabel: "✦ TRANSPARENT PRICING",
    radiusWord: "RING",
    finalShortSub: "Enter where you spent your last birthday and see right away — free, no sign-up.",
    swissNote: "Real astronomical calculation via Swiss Ephemeris — one-time payment, no subscription."
  },

  fr: {
    pageTitle: "Comment Fonctionne Protocolo Solar — Révolution Solaire & Swiss Ephemeris",
    cityEnvelopePlaceholder: "Votre Ville",
    monthsFull: ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"],
    turnLocalFormat: "{day} {month} · heure locale",
    turnExampleDefault: "14 Mai · 16h42",
    heroEyebrow: "COMMENT ÇA MARCHE · FILM COMPLET (1m31)",
    heroTitleStart: "Vous faites confiance chaque jour à l'invisible.",
    heroTitleAccent: "Avec le Soleil de votre anniversaire, c'est pareil.",
    heroSubLead: "Regardez l'explication complète ci-dessous.",
    heroSubStrong: "Chaque lieu sur Terre active 1 des 12 Maisons",
    heroSubTail: "— accueillez l'énergie de votre ville actuelle ou choisissez de voyager pour activer la Maison que vous souhaitez vivre.",
    heroCtaFree: "Tester mon dernier anniversaire gratuitement",
    heroCtaCity: "Voir la Maison de ma ville",
    playOverlayAria: "Regarder le film complet expliquant Protocolo Solar avec le son",
    playOverlayLabel: "Regarder le film complet · 1m31",
    twoPathsSectionAria: "Rester dans votre ville ou choisir de voyager",
    twoPathsKicker: "✦ VOUS CHOISISSEZ VOTRE APPROCHE",
    twoPathsTitle: "Pas envie de voyager ? Aucun souci. Chaque ville active une Maison.",
    twoPathsNote: "Le Soleil illumine 1 des 12 Maisons partout sur la planète — y compris là où vous vivez déjà.",
    stayZeroKm: "0 KM · LÀ OÙ VOUS ÊTES",
    stayYourCity: "Votre Ville",
    radiiChips: ["✦ 1 000 km", "✦ 3 000 km", "✦ Monde"],
    tabStay: "Dans votre ville",
    tabTravel: "En voyageant",
    stayKicker: "SANS AVOIR À VOYAGER",
    stayBadge: "Recherche par VILLE",
    flipToTravel: "Retourner : Voyage",
    stayTitleStart: "Restez dans votre ville",
    stayTitleAccent: "et activez votre Maison.",
    stayDescStrong: "N'importe quel lieu du monde",
    stayDescRest: "active 1 des 12 Maisons à votre anniversaire — y compris chez vous.",
    stayDescPlain: "N'importe quel lieu du monde active 1 des 12 Maisons à votre anniversaire — y compris chez vous.",
    stayHighlights: [
      { strong: "Zéro frais de voyage", rest: "— s'active là où vous habitez" },
      { strong: "Thème exact de l'année", rest: "— sachez où concentrer vos efforts" },
      { strong: "Voyage déjà prévu ?", rest: "— vérifiez avant de partir" }
    ],
    stayCta: "Découvrir la Maison de ma ville",
    travelKicker: "SI VOUS VOULEZ CHOISIR LA MAISON",
    travelKickerCard: "CHOISISSEZ L'ÉNERGIE",
    travelBadge: "Recherche par MAISON",
    flipToStay: "Retourner : Ma ville",
    travelTitleStart: "Voyagez pour activer",
    travelTitleAccent: "le domaine que vous visez.",
    travelDescPre: "Choisissez",
    travelDescStrong: "Argent, Amour, Carrière ou Santé",
    travelDescPost: "et découvrez les vraies villes qui ouvrent ce cycle.",
    travelDescPlain: "Choisissez Argent, Amour, Carrière ou Santé et découvrez les vraies villes qui ouvrent ce cycle.",
    travelHighlights: [
      { strong: "Choisissez votre axe", rest: "— Argent, Amour ou Carrière" },
      { strong: "Villes en 3 rayons", rest: "— près de chez vous ou à l'étranger" },
      { strong: "Retour à l'heure locale", rest: "— protocole simple de 24h" }
    ],
    travelCta: "Choisir la Maison de mon année",
    stepsKicker: "✦ SIMPLE, PRÉCIS ET TRANSPARENT",
    stepsTitle: "Comment ça marche en 3 étapes concrètes",
    stepsDirectCta: "Aller directement au calcul",
    steps: [
      {
        num: "01",
        pillLabel: "01 · Données Natales",
        tag: "30 SECONDES",
        title: "Renseignez vos données natales",
        body: "Date, ville et heure de naissance. Heure exacte inconnue ? Utilisez l'heure approximative et testez gratuitement votre dernier anniversaire."
      },
      {
        num: "02",
        pillLabel: "02 · Ville ou Maison",
        tag: "VOTRE CHOIX",
        title: "Cherchez par Ville ou par Maison",
        body: "Saisissez votre ville actuelle pour voir quelle Maison s'active sans voyager — ou choisissez une Maison pour explorer 3 rayons de destinations."
      },
      {
        num: "03",
        pillLabel: "03 · Carte Pratique",
        tag: "SWISS EPHEMERIS",
        title: "Recevez votre feuille de route",
        body: "Grâce aux calculs astronomiques réels, obtenez la Maison dominante, l'heure exacte du retour solaire et le dossier pratique des 8 domaines."
      }
    ],
    pillarsLabel: "CE QUI CALIBRE VOTRE LECTURE INDIVIDUELLE",
    pillars: [
      { code: "01", title: "Votre Essence", desc: "Votre Thème Natal est fixe : il porte qui vous êtes et ne change jamais." },
      { code: "02", title: "Votre Méthode", desc: "Les coordonnées de votre anniversaire font tourner l'Ascendant annuel et définissent la Maison mise en lumière." },
      { code: "03", title: "Phase Actuelle", desc: "La lecture intègre votre étape de vie et les 8 domaines concrets de votre année." }
    ],
    simSectionAria: "Simulateur interactif de coordonnées avec Theo",
    simGoldenRule: "✦ LA RÈGLE D'OR",
    simTitle: "Même personne. Autre coordonnée. Autre année.",
    simIntro: "Touchez les 4 destinations ci-dessous et observez Theo, avec le même thème natal, activer une autre Maison en changeant de lieu à son anniversaire.",
    simInPractice: "EN PRATIQUE :",
    simDisclaimerStrong: "Il n'existe aucune ville magique :",
    simDisclaimerRest: "pour une autre personne ou une autre année, {city} — tout comme votre propre ville — active une autre Maison. Accueillez celle de votre ville ou voyagez pour en choisir une autre.",
    scenarios: [
      {
        id: "zurique",
        city: "Zurich",
        country: "Suisse",
        badge: "Axe financier",
        headline: "Signal plein pour trésorerie, valeur et prospérité.",
        summary: "Pour ce thème natal d'exemple, passer le retour solaire à Zurich place le Soleil en Maison 02 : cap direct sur les finances, les tarifs, l'épargne et l'autonomie matérielle.",
        realLife: "Clarté pour mieux facturer, structurer de nouveaux revenus et sécuriser vos choix financiers.",
        chips: ["Trésorerie", "Valeur Propre", "Nouveaux Contrats"]
      },
      {
        id: "paris",
        city: "Paris",
        country: "France",
        badge: "Horizon ouvert",
        headline: "Signal plein pour expansion, vision large et liberté.",
        summary: "Aux coordonnées de Paris, l'horizon place le Soleil en Maison 09 : une année d'ouverture d'esprit, d'études, de voyages et de projets hors de votre bulle habituelle.",
        realLife: "Sortir de la routine, élargir vos frontières professionnelles et prendre de la hauteur.",
        chips: ["Expansion", "Nouveaux Horizons", "Liberté"]
      },
      {
        id: "roma",
        city: "Rome",
        country: "Italie",
        badge: "Axe relationnel",
        headline: "Signal plein pour rencontres, amour et alliances.",
        summary: "À Rome, le même thème fait passer le Soleil en Maison 07 : l'année quitte le mode solo et ouvre un terrain fertile aux relations solides et partenariats stratégiques.",
        realLife: "Liens plus matures, accords limpides et décisions majeures bâties à deux.",
        chips: ["Vie à Deux", "Partenariats", "Accords de Valeur"]
      },
      {
        id: "ny",
        city: "New York",
        country: "États-Unis",
        badge: "Sommet du thème",
        headline: "Signal plein pour visibilité, carrière et leadership.",
        summary: "À New York, le Soleil monte au zénith du thème (Maison 10 · Milieu du Ciel) : forte dynamique de visibilité publique, réputation professionnelle et leadership.",
        realLife: "Sortir de l'ombre, diriger des projets clés et récolter une reconnaissance tangible.",
        chips: ["Autorité", "Carrière au Sommet", "Visibilité"]
      }
    ],
    deliverSectionAria: "Rayons de distance et ce que vous recevez",
    ringsKicker: "✦ SI VOUS DÉCIDEZ DE VOYAGER",
    ringsTitle: "Suggestions en 3 rayons de distance",
    ringsLead: "Pas besoin de passeport pour faire tourner votre carte — et si vous restez chez vous, utilisez la Recherche par Ville.",
    rings: [
      {
        id: "ring-1",
        shortLabel: "Jusqu'à 1 000 km",
        ring: "JUSQU'À 1 000 KM",
        tag: "Près de chez vous, sans passeport",
        exampleCity: "Florianópolis",
        exampleRegion: "Route régionale · week-end",
        desc: "Souvent un week-end en voiture ou un court vol intérieur suffit à déplacer la Maison dominante.",
        icon: "pin"
      },
      {
        id: "ring-2",
        shortLabel: "Jusqu'à 3 000 km",
        ring: "JUSQU'À 3 000 KM",
        tag: "Capitales régionales",
        exampleCity: "Rio de Janeiro",
        exampleRegion: "Routes continentales",
        desc: "Élargit les combinaisons pour activer Prospérité (Maison 02), Routine (Maison 06) ou Amour (Maison 07).",
        icon: "sparkles"
      },
      {
        id: "ring-3",
        shortLabel: "+3 000 km",
        ring: "PLUS DE 3 000 KM",
        tag: "Destinations internationales stratégiques",
        exampleCity: "Rome",
        exampleRegion: "Rotation complète du méridien",
        desc: "Permet une rotation complète du méridien lorsque vous visez un grand changement d'axe.",
        icon: "globe"
      }
    ],
    offerKicker: "✦ CE QUE VOUS RECEVEZ À L'ÉCRAN",
    offerTitle: "Un guide pratique pour votre année — pas un horoscope générique.",
    passportAria: "Exemple de Passeport Solaire",
    passportPreviewHead: "✦ APERÇU DE VOTRE PASSEPORT",
    passportExampleHead: "✦ PASSEPORT SOLAIRE · EXEMPLE",
    passportTurnToday: "Retour aujourd'hui",
    passportOneDayLeft: "Plus qu'1 jour",
    passportDaysLeft: "Dans {days} jours",
    passportWindow24h: "FENÊTRE 24H",
    passportCityLabel: "VILLE CHOISIE",
    passportCityWithBirth: "{city} ou destination",
    passportCityDefault: "Votre ville ou destination",
    passportHouseLabel: "MAISON ACTIVÉE",
    passportHouseDefault: "Maison 02 · Prospérité",
    passportTurnLabel: "RETOUR EXACT (LOCAL)",
    passportReadingLabel: "LECTURE COMPLÈTE",
    passportReadingValue: "8 domaines pratiques + guide",
    deliverables: [
      "Heure exacte du retour solaire en heure locale et repères simples pour les 24h",
      "Lecture pratique des 8 domaines de vie (Argent, Carrière, Amour, Santé, Routine…) + feuille de route 12 mois",
      "Passeport Solaire et Dossier A4 enregistrés dans votre profil · Paiement unique"
    ],
    priceFreeLabel: "TEST DU DERNIER ANNIVERSAIRE",
    priceFreeValue: "Gratuit",
    pricePaidLabel: "LECTURE COMPLÈTE (PAIEMENT UNIQUE)",
    pricePaidValue: "À partir de R$ 19,90",
    offerCtaFree: "Vérifier mon passé gratuitement",
    offerCtaCity: "Voir quelle Maison tombe dans ma ville",
    housesSectionAria: "Les 12 Maisons de la Révolution Solaire",
    housesKicker: "✦ LA CARTE DES 12 ÉNERGIES",
    housesTitle: "Explorez les 12 Maisons de la Révolution Solaire",
    housesHint: "Touchez une Maison pour ouvrir le guide complet",
    faqSectionAria: "Questions fréquentes",
    faqKicker: "✦ QUESTIONS ESSENTIELLES",
    faqTitle: "Réponses Rapides",
    faqTrust: "Outil culturel et informatif (18+)",
    faqs: [
      {
        q: "Dois-je voyager pour utiliser Protocolo Solar ? Puis-je rester dans ma ville ?",
        a: "Vous n'êtes jamais obligé de voyager. Chaque lieu du monde — y compris votre ville — active 1 des 12 Maisons à votre anniversaire. Utilisez 'Recherche par Ville' pour connaître la Maison chez vous."
      },
      {
        q: "Pourquoi le lieu de l'anniversaire change-t-il la Maison dominante ?",
        a: "Lors de la Révolution Solaire, l'instant exact où le Soleil revient à son degré natal trace une nouvelle carte pour 12 mois. Votre latitude et longitude à ce moment fixent l'Ascendant et la Maison clé."
      },
      {
        q: "Et si je ne connais pas mon heure exacte de naissance ?",
        a: "Vous pouvez utiliser l'option heure approximative et tester gratuitement votre dernier anniversaire pour vérifier la correspondance avec votre vécu."
      },
      {
        q: "La ville fait-elle des miracles seule ou tout dépend-il de mes choix ?",
        a: "Aucune ville ne remplace vos décisions. La Maison activée agit comme un vent favorable — elle apporte clarté et élan, mais le gouvernail reste 100 % entre vos mains."
      },
      {
        q: "Si je voyage, combien de temps dois-je rester sur place ?",
        a: "L'idéal est d'arriver avant la minute exacte de votre Retour Solaire (affichée en heure locale) et de rester au moins 24 heures sur place."
      },
      {
        q: "Comment vérifier avant de payer ?",
        a: "Testez notre Consultation Gratuite avec la ville de votre dernier anniversaire. En moins d'une minute, comparez la Maison calculée avec votre année réelle.",
        ctaTo: "/consulta-gratis",
        ctaLabel: "Tester mon dernier anniversaire gratuitement →"
      }
    ],
    finalAria: "Commencer la lecture",
    finalEyebrow: "RÉSULTAT EN MOINS D'1 MIN",
    finalTitleStart: "Ne croyez pas à la théorie.",
    finalTitleAccent: "Vérifiez-la sur une année déjà vécue.",
    finalSub: "Indiquez où vous avez passé votre dernier anniversaire dans la Consultation Gratuite — chez vous ou en voyage — et vérifiez si la Maison correspond à votre réalité.",
    finalCtaFree: "Faire l'Audit Gratuit →",
    finalCtaConsult: "Consulter par Ville ou Maison",
    heroSubShort: "En 1 minute 30, comprenez pourquoi la ville où vous passez votre anniversaire définit quel domaine de vie prend l'élan pour les 12 mois suivants.",
    heroTrust: ["Sans inscription avant", "Fonctionne sans voyager", "Dès R$ 19,90 pour le prochain cycle"],
    simKicker: "✦ MÊME THÈME NATAL · 4 DESTINATIONS RÉELLES",
    simHeading: "Changez de coordonnées. Changez le thème de l'année.",
    simSub: "Touchez n'importe quelle ville ci-dessous pour voir comment l'année de Théo change de sujet :",
    applyKicker: "✦ TOUT AU MÊME ENDROIT",
    applyTitle: "Comment l'appliquer dans votre vie",
    applyTabs: ["1. Sans voyager (0 km)", "2. En voyageant (3 rayons)", "3. Ce que vous recevez"],
    applyStayKicker: "SANS BILLET · ZÉRO FRAIS DE VOYAGE",
    applyStayTitle: "Découvrez quelle Maison s'active là où vous vivez",
    applyStayBody: "Pas envie ou pas possible de voyager ? Parfait. Votre ville active une Maison précise à la minute de votre retour solaire — connaître ce terrain clarifie toute votre année.",
    applyTravelKicker: "CHOISISSEZ LE THÈME DE L'ANNÉE",
    applyTravelTitle: "Pas besoin d'aller loin pour faire tourner votre carte",
    applyTravelBody: "Choisissez Argent, Amour, Carrière ou Connexions et explorez des villes réelles dans 3 rayons de distance — souvent à un week-end de route.",
    applyReceiveKicker: "VOTRE DOSSIER COMPLET",
    applyReceiveTitle: "Clarté pratique pour les 365 jours",
    applyInvestmentLabel: "✦ TARIF TRANSPARENT",
    radiusWord: "RAYON",
    finalShortSub: "Indiquez où vous avez passé votre dernier anniversaire et vérifiez tout de suite — gratuit et sans inscription.",
    swissNote: "Calcul astronomique réel Swiss Ephemeris — paiement unique, sans abonnement."
  },

  it: {
    pageTitle: "Come Funziona Protocolo Solar — Rivoluzione Solare e Swiss Ephemeris",
    cityEnvelopePlaceholder: "La Tua Città",
    monthsFull: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
    turnLocalFormat: "{day} {month} · fuso locale",
    turnExampleDefault: "14 Maggio · 16:42",
    heroEyebrow: "COME FUNZIONA · VIDEO COMPLETO (1m31)",
    heroTitleStart: "Ogni giorno ti fidi di ciò che non vedi.",
    heroTitleAccent: "Con il Sole del tuo compleanno è lo stesso.",
    heroSubLead: "Guarda la spiegazione completa qui sotto.",
    heroSubStrong: "Ogni luogo del mondo attiva 1 delle 12 Case",
    heroSubTail: "— puoi sfruttare l'energia della tua città attuale oppure viaggiare per attivare la Casa che desideri vivere.",
    heroCtaFree: "Testa gratis il mio ultimo compleanno",
    heroCtaCity: "Scopri la Casa della mia città",
    playOverlayAria: "Guarda il video completo che spiega Protocolo Solar con audio",
    playOverlayLabel: "Guarda il video completo · 1m31",
    twoPathsSectionAria: "Restare nella tua città o scegliere di viaggiare",
    twoPathsKicker: "✦ DECIDI TU COME USARLO",
    twoPathsTitle: "Non vuoi viaggiare? Nessun problema. Ogni città attiva una Casa.",
    twoPathsNote: "Il Sole accende 1 delle 12 Case in qualsiasi punto del pianeta — compresa la città in cui vivi già.",
    stayZeroKm: "0 KM · DOVE TI TROVI",
    stayYourCity: "La Tua Città",
    radiiChips: ["✦ 1.000 km", "✦ 3.000 km", "✦ Mondo"],
    tabStay: "Nella tua città",
    tabTravel: "Viaggiando",
    stayKicker: "SENZA DOVER VIAGGIARE",
    stayBadge: "Cerca per CITTÀ",
    flipToTravel: "Gira: Viaggiando",
    stayTitleStart: "Resta nella tua città",
    stayTitleAccent: "e attiva la tua Casa.",
    stayDescStrong: "Qualsiasi luogo del mondo",
    stayDescRest: "accende 1 delle 12 Case nel giorno del compleanno — anche dove vivi ora.",
    stayDescPlain: "Qualsiasi luogo del mondo accende 1 delle 12 Case nel giorno del compleanno — anche dove vivi ora.",
    stayHighlights: [
      { strong: "Zero spese di viaggio", rest: "— si attiva dove vivi" },
      { strong: "Tema esatto dell'anno", rest: "— sai dove dirigere la tua energia" },
      { strong: "Viaggio già prenotato?", rest: "— verifica prima di partire" }
    ],
    stayCta: "Scopri la Casa della mia città",
    travelKicker: "SE VUOI SCEGLIERE LA CASA",
    travelKickerCard: "SCEGLI L'ENERGIA",
    travelBadge: "Cerca per CASA",
    flipToStay: "Gira: Nella tua città",
    travelTitleStart: "Viaggia per attivare",
    travelTitleAccent: "l'area che desideri.",
    travelDescPre: "Scegli",
    travelDescStrong: "Denaro, Amore, Carriera o Salute",
    travelDescPost: "e scopri le città reali che aprono questo ciclo.",
    travelDescPlain: "Scegli Denaro, Amore, Carriera o Salute e scopri le città reali che aprono questo ciclo.",
    travelHighlights: [
      { strong: "Scegli l'area dell'anno", rest: "— Denaro, Amore o Carriera" },
      { strong: "Città in 3 raggi", rest: "— vicino casa o all'estero" },
      { strong: "Ritorno nel fuso esatto", rest: "— protocollo semplice di 24h" }
    ],
    travelCta: "Scegli la Casa del mio anno",
    stepsKicker: "✦ SEMPLICE, PRECISO E TRASPARENTE",
    stepsTitle: "Come funziona nella pratica in 3 passi",
    stepsDirectCta: "Vai subito al calcolo",
    steps: [
      {
        num: "01",
        pillLabel: "01 · Dati Natali",
        tag: "30 SECONDI",
        title: "Inserisci i tuoi dati natali",
        body: "Data, città e ora di nascita. Non conosci il minuto esatto? Puoi usare un'ora approssimativa e verificare gratis il tuo ultimo compleanno."
      },
      {
        num: "02",
        pillLabel: "02 · Città o Casa",
        tag: "TUA SCELTA",
        title: "Cerca per Città o per Casa",
        body: "Inserisci la tua città attuale per vedere quale Casa si attiva senza viaggiare — oppure scegli una Casa per scoprire mete in 3 raggi."
      },
      {
        num: "03",
        pillLabel: "03 · Mappa Pratica",
        tag: "SWISS EPHEMERIS",
        title: "Ricevi la mappa pratica dell'anno",
        body: "Con calcolo astronomico reale, ricevi la Casa dominante, l'orario esatto del ritorno solare e il dossier pratico delle 8 aree di vita."
      }
    ],
    pillarsLabel: "COSA CALIBRA LA TUA LETTURA INDIVIDUALE",
    pillars: [
      { code: "01", title: "La Tua Essenza", desc: "Il tuo Tema Natale è fisso: racchiude chi sei e non cambia mai." },
      { code: "02", title: "Il Tuo Metodo", desc: "Le coordinate del compleanno ruotano l'Ascendente annuale e definiscono la Casa protagonista." },
      { code: "03", title: "Fase Attuale", desc: "La lettura considera la tua fase di vita e le 8 aree pratiche dell'anno." }
    ],
    simSectionAria: "Simulatore interattivo di coordinate con Theo",
    simGoldenRule: "✦ LA REGOLA D'ORO",
    simTitle: "Stessa persona. Altra coordinata. Altro anno.",
    simIntro: "Tocca le 4 mete qui sotto e guarda Theo con lo stesso tema natale attivare una Casa diversa cambiando coordinate al compleanno.",
    simInPractice: "NELLA PRATICA:",
    simDisclaimerStrong: "Non esiste una città magica:",
    simDisclaimerRest: "per un'altra persona o un altro anno, {city} — proprio come la tua città — attiva un'altra Casa. Accogli quella della tua città o viaggia per sceglierne un'altra.",
    scenarios: [
      {
        id: "zurique",
        city: "Zurigo",
        country: "Svizzera",
        badge: "Asse finanziario",
        headline: "Segnale pieno per cassa, valore e prosperità.",
        summary: "Per questo tema natale di esempio, trascorrere il ritorno solare a Zurigo posiziona il Sole in Casa 02: focus diretto su finanze, tariffe, riserve e autonomia materiale.",
        realLife: "Chiarezza per valorizzare il tuo lavoro, creare nuove entrate e prendere decisioni finanziarie più solide.",
        chips: ["Cassa e Riserve", "Autovalore", "Nuovi Contratti"]
      },
      {
        id: "paris",
        city: "Parigi",
        country: "Francia",
        badge: "Orizzonte aperto",
        headline: "Segnale pieno per espansione, visione ampia e libertà.",
        summary: "Alle coordinate di Parigi, l'orizzonte porta il Sole in Casa 09: un anno di apertura mentale, studi, viaggi e progetti oltre la solita bolla.",
        realLife: "Uscire dalla routine ripetitiva, allargare i confini professionali e guardare più lontano.",
        chips: ["Espansione", "Nuovi Orizzonti", "Libertà"]
      },
      {
        id: "roma",
        city: "Roma",
        country: "Italia",
        badge: "Asse relazionale",
        headline: "Segnale pieno per incontri, amore e alleanze.",
        summary: "A Roma, lo stesso tema natale sposta il Sole in Casa 07: l'anno lascia il percorso solitario e apre spazio a relazioni solide, vita di coppia e partnership strategiche.",
        realLife: "Legami più maturi, accordi chiari e scelte importanti costruite insieme.",
        chips: ["Vita di Coppia", "Partnership", "Accordi di Valore"]
      },
      {
        id: "ny",
        city: "New York",
        country: "USA",
        badge: "Cima della carta",
        headline: "Segnale pieno per visibilità, carriera e leadership.",
        summary: "A New York, il Sole sale al culmine della carta (Casa 10 · Medio Cielo): forte slancio di visibilità pubblica, reputazione professionale e protagonismo.",
        realLife: "Uscire dalle quinte, guidare progetti chiave e raccogliere riconoscimenti concreti.",
        chips: ["Autorità", "Carriera al Top", "Visibilità"]
      }
    ],
    deliverSectionAria: "Raggi di distanza e cosa ricevi",
    ringsKicker: "✦ SE DECIDI DI VIAGGIARE",
    ringsTitle: "Suggerimenti in 3 raggi di distanza",
    ringsLead: "Non serve il passaporto per ruotare la tua carta — e se preferisci restare dove sei, usa la Ricerca per Città.",
    rings: [
      {
        id: "ring-1",
        shortLabel: "Fino a 1.000 km",
        ring: "FINO A 1.000 KM",
        tag: "Vicino casa, senza passaporto",
        exampleCity: "Florianópolis",
        exampleRegion: "Rotta regionale · weekend",
        desc: "Spesso un weekend in auto o un volo breve basta già a spostare la Casa dominante.",
        icon: "pin"
      },
      {
        id: "ring-2",
        shortLabel: "Fino a 3.000 km",
        ring: "FINO A 3.000 KM",
        tag: "Capitali regionali",
        exampleCity: "Rio de Janeiro",
        exampleRegion: "Rotte continentali",
        desc: "Amplia le combinazioni per attivare assi come Prosperità (Casa 02), Routine (Casa 06) o Amore (Casa 07).",
        icon: "sparkles"
      },
      {
        id: "ring-3",
        shortLabel: "+3.000 km",
        ring: "OLTRE 3.000 KM",
        tag: "Mete internazionali strategiche",
        exampleCity: "Roma",
        exampleRegion: "Rotazione completa del meridiano",
        desc: "Consente una rotazione completa del meridiano quando cerchi un grande cambio d'asse.",
        icon: "globe"
      }
    ],
    offerKicker: "✦ COSA RICEVI SULLO SCHERMO",
    offerTitle: "Una guida pratica per il tuo anno — non un oroscopo generico.",
    passportAria: "Esempio di Passaporto Solare",
    passportPreviewHead: "✦ ANTEPRIMA DEL TUO PASSAPORTO",
    passportExampleHead: "✦ PASSAPORTO SOLARE · ESEMPIO",
    passportTurnToday: "Ritorno oggi",
    passportOneDayLeft: "Manca 1 giorno",
    passportDaysLeft: "Mancano {days} giorni",
    passportWindow24h: "FINESTRA 24H",
    passportCityLabel: "CITTÀ SCELTA",
    passportCityWithBirth: "{city} o meta",
    passportCityDefault: "La tua città o meta",
    passportHouseLabel: "CASA ATTIVATA",
    passportHouseDefault: "Casa 02 · Prosperità",
    passportTurnLabel: "RITORNO ESATTO (LOCALE)",
    passportReadingLabel: "LETTURA COMPLETA",
    passportReadingValue: "8 aree pratiche + guida",
    deliverables: [
      "Orario esatto del ritorno solare nel fuso locale e indicazioni semplici per le 24 ore",
      "Lettura pratica delle 8 aree della vita (Denaro, Carriera, Amore, Salute, Routine e altro) + guida dei 12 mesi",
      "Passaporto Solare e Dossier A4 salvati nel profilo · Pagamento unico"
    ],
    priceFreeLabel: "TEST DELL'ULTIMO COMPLEANNO",
    priceFreeValue: "Gratis",
    pricePaidLabel: "LETTURA COMPLETA (PAGAMENTO UNICO)",
    pricePaidValue: "Da R$ 19,90",
    offerCtaFree: "Verifica gratis il mio passato",
    offerCtaCity: "Scopri quale Casa cade nella mia città",
    housesSectionAria: "Le 12 Case della Rivoluzione Solare",
    housesKicker: "✦ LA MAPPA DELLE 12 ENERGIE",
    housesTitle: "Esplora le 12 Case della Rivoluzione Solare",
    housesHint: "Tocca una Casa per aprire la guida completa",
    faqSectionAria: "Domande frequenti",
    faqKicker: "✦ DOMANDE ESSENZIALI",
    faqTitle: "Risposte Rapide",
    faqTrust: "Strumento culturale e informativo (18+)",
    faqs: [
      {
        q: "Devo viaggiare per usare Protocolo Solar? Posso restare nella mia città?",
        a: "Non devi viaggiare. Qualsiasi luogo del mondo — compresa la tua città — attiva 1 delle 12 Case al compleanno. Usa 'Cerca per Città' per vedere quale Casa si attiva dove vivi."
      },
      {
        q: "Perché le coordinate del compleanno cambiano la Casa dominante dell'anno?",
        a: "Nella Rivoluzione Solare, l'istante esatto in cui il Sole torna al grado natale disegna una nuova carta per 12 mesi. Latitudine e longitudine in quel momento fissano l'Ascendente e la Casa chiave."
      },
      {
        q: "E se non conosco l'ora esatta della mia nascita?",
        a: "Puoi iniziare con l'opzione di orario approssimativo e testare gratis il tuo ultimo compleanno per verificare se la Casa coincide con ciò che hai vissuto."
      },
      {
        q: "La città fa miracoli da sola o dipende dalle mie scelte?",
        a: "Nessuna città sostituisce le tue decisioni. La Casa attivata funziona come vento a favore: porta chiarezza e slancio, ma il timone resta al 100% nelle tue mani."
      },
      {
        q: "Se decido di viaggiare, quanto devo restare nella città scelta?",
        a: "L'ideale è arrivare prima del minuto esatto del Ritorno Solare (mostrato nel fuso locale) e restare almeno 24 ore sul posto."
      },
      {
        q: "Come posso provarlo prima di pagare?",
        a: "Usa la nostra Prova Gratuita indicando dove hai trascorso l'ultimo compleanno. In meno di 1 minuto confronti la Casa calcolata con il tuo anno reale.",
        ctaTo: "/consulta-gratis",
        ctaLabel: "Testa gratis il mio ultimo compleanno →"
      }
    ],
    finalAria: "Inizia lettura",
    finalEyebrow: "RISULTATO IN MENO DI 1 MIN",
    finalTitleStart: "Non credere alla teoria.",
    finalTitleAccent: "Mettila alla prova su un anno già vissuto.",
    finalSub: "Indica dove hai trascorso l'ultimo compleanno nella Prova Gratuita — a casa o in viaggio — e verifica se la Casa attivata corrisponde al tuo ciclo reale.",
    finalCtaFree: "Fai la Prova Gratuita →",
    finalCtaConsult: "Cerca per Città o Casa",
    heroSubShort: "In un minuto e mezzo scopri perché la città in cui ti trovi il giorno del compleanno definisce quale area della vita prende slancio nei 12 mesi successivi.",
    heroTrust: ["Senza registrazione prima", "Funziona senza viaggiare", "Da R$ 19,90 per il prossimo ciclo"],
    simKicker: "✦ STESSO TEMA NATALE · 4 METE REALI",
    simHeading: "Cambia le coordinate. Cambia il focus dell'anno.",
    simSub: "Tocca una città qui sotto per vedere come cambia l'anno di Theo:",
    applyKicker: "✦ TUTTO IN UN SOLO POSTO",
    applyTitle: "Come lo applichi nella tua vita",
    applyTabs: ["1. Senza viaggiare (0 km)", "2. Viaggiando (3 raggi)", "3. Cosa ricevi"],
    applyStayKicker: "SENZA BIGLIETTO · ZERO COSTI DI VIAGGIO",
    applyStayTitle: "Scopri quale Casa si attiva già dove vivi",
    applyStayBody: "Non vuoi o non puoi viaggiare? Perfetto. La tua città accende una Casa precisa al minuto del ritorno solare — conoscere quel terreno chiarisce tutto l'anno.",
    applyTravelKicker: "SCEGLI IL FOCUS DELL'ANNO",
    applyTravelTitle: "Non serve andare lontano per ruotare la tua carta",
    applyTravelBody: "Scegli Denaro, Amore, Carriera o Connessioni e scopri città reali in 3 raggi di distanza — molte a un fine settimana d'auto.",
    applyReceiveKicker: "IL TUO DOSSIER COMPLETO",
    applyReceiveTitle: "Chiarezza pratica per tutti i 365 giorni",
    applyInvestmentLabel: "✦ PREZZO TRASPARENTE",
    radiusWord: "RAGGIO",
    finalShortSub: "Inserisci dove hai trascorso l'ultimo compleanno e verifica subito — gratis e senza registrazione.",
    swissNote: "Calcolo astronomico reale Swiss Ephemeris — pagamento unico, senza abbonamento."
  }
};
