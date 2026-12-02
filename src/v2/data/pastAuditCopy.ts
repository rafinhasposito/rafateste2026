import type { SupportedLocale } from "@/lib/i18n";

export interface PastHouseSignal {
  tag: string;
  line: string;
}

export type PastProofPillar = "money" | "love" | "energy" | "trap";

export interface PastProofQuestion {
  pillar: PastProofPillar;
  tag: string;
  question: string;
}

export interface PastHouseDiagnostic {
  summary: string;
  signals: [PastHouseSignal, PastHouseSignal, PastHouseSignal];
  trap?: PastHouseSignal;
  proofQuestions?: [PastProofQuestion, PastProofQuestion, PastProofQuestion, PastProofQuestion];
}

export interface PastAuditUiLocale {
  heroProofNote: string;
  lanyardHint: string;
  checkEyebrow: string;
  checkPrompt: string;
  matchedCount: string;
  matchedAllNote: string;
  diagSummaryTemplate: string;
  bridgeTitle: string;
  bridgeBody: string;
  yesBtn: string;
  noBtn: string;
  signalBadge: string;
  trapBadge: string;
  precisionLabel: string;
  verdictHigh: string;
  verdictMid: string;
  verdictLow: string;
  astroProofEyebrow: string;
  astroCoordLabel: string;
  astroReturnLabel: string;
  astroAscLabel: string;
  contrastEyebrow: string;
  contrastTitle: string;
  contrastBody: string;
  alreadyUsedBanner: string;
  testOtherPaidCta: string;
  freeGateNote: string;
  submitGuestBtn: string;
  rewardEyebrow: string;
  rewardTitle: string;
  stepOf: string;
  pillarMoney: string;
  pillarLove: string;
  pillarEnergy: string;
  pillarTrap: string;
  redoProofBtn: string;
  backStepBtn: string;
  verdictTitle: string;
}

export const PAST_AUDIT_UI: Record<SupportedLocale, PastAuditUiLocale> = {
  pt: {
    heroProofNote: "Prova reversa em 30 segundos · Use seus dados reais e veja se o cálculo bate com o que você viveu.",
    lanyardHint: "Arraste ou toque no crachá para girar ↔",
    checkEyebrow: "✦ DETECTOR DE PROVA REAL · CASA {code}",
    checkPrompt: "Responda com sinceridade: cada sinal abaixo aconteceu no seu último ciclo?",
    matchedCount: "{count} de 3 confirmados",
    matchedAllNote: "✓ Prova confirmada na prática: a geografia do seu último aniversário explica o ritmo deste ano. Em {nextYear}, você pode escolher essa energia de propósito.",
    diagSummaryTemplate: "Ao passar seu aniversário de {year} em {city}, seu mapa ativou a Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ SEU PRÓXIMO ANIVERSÁRIO ({year}) · NÃO DEIXE NO PILOTO AUTOMÁTICO",
    bridgeBody: "Se a Casa {code} explica o que você viveu desde {city}, pense no impacto de escolher de propósito qual Casa abrir em {year}.",
    yesBtn: "Sim, aconteceu",
    noBtn: "Não rolou",
    signalBadge: "SINAL REAL",
    trapBadge: "PONTO CEGO DA CASA {code}",
    precisionLabel: "PRECISÃO NO SEU ANO",
    verdictHigh: "✓ Prova real confirmada ({pct}%): até o padrão mais específico da Casa {code} apareceu no seu ciclo. Em {nextYear}, escolha a Casa que você quer viver de propósito.",
    verdictMid: "Sinal parcial ({pct}%): se o seu horário de nascimento tiver 15–30 min de diferença, o Sol pode ter ficado na fronteira com a Casa vizinha — um horário exato afina o mapa ao minuto.",
    verdictLow: "Leitura sincera (0%): quando a hora de nascimento é aproximada, o Sol pode cair na Casa ao lado. Vale conferir sua certidão antes de planejar {nextYear}.",
    astroProofEyebrow: "✦ CÁLCULO ASTRONÔMICO REAL · SWISS EPHEMERIS",
    astroCoordLabel: "Coordenada exata",
    astroReturnLabel: "Retorno Solar",
    astroAscLabel: "Ascendente do ciclo",
    contrastEyebrow: "✦ PROVA GEOGRÁFICA · MESMA DATA, OUTRO MAPA",
    contrastTitle: "Se você tivesse comemorado em outro lugar...",
    contrastBody: "Na mesma data de {year}, bastava estar em outra longitude para o Sol cair em outra Casa — mudando o foco dominante dos seus últimos 12 meses. É isso que você controla no próximo aniversário.",
    alreadyUsedBanner: "✓ Você já utilizou sua 1 consulta grátis nesta conta. Seu diagnóstico de {year} em {city} permanece salvo aqui.",
    testOtherPaidCta: "Testar outra cidade (1 crédito) →",
    freeGateNote: "1 consulta grátis por conta · Login grátis com Google ou e-mail desbloqueia seu diagnóstico completo.",
    submitGuestBtn: "Entrar grátis e revelar meu ano →",
    rewardEyebrow: "✦ SEU CRACHÁ DO CICLO {year}",
    rewardTitle: "Sua credencial solar de {city}",
    stepOf: "Etapa {current} de 4",
    pillarMoney: "💰 Dinheiro & Carreira",
    pillarLove: "❤️ Amor & Relações",
    pillarEnergy: "⚡ Energia & Momento",
    pillarTrap: "🎯 Ponto Cego · Casa {code}",
    redoProofBtn: "↺ Refazer perguntas",
    backStepBtn: "← Anterior",
    verdictTitle: "Veredito da Prova Real · Casa {code}"
  },
  es: {
    heroProofNote: "Prueba real en 30 segundos · Usa tus datos reales y comprueba si coincide con lo que viviste.",
    lanyardHint: "Arrastra o toca la credencial para girar ↔",
    checkEyebrow: "✦ DETECTOR DE PRUEBA REAL · CASA {code}",
    checkPrompt: "Responde con sinceridad: ¿cada señal de abajo ocurrió en tu último ciclo?",
    matchedCount: "{count} de 3 confirmadas",
    matchedAllNote: "✓ Prueba confirmada en la práctica: la geografía de tu último cumpleaños explica el ritmo de este año. En {nextYear}, elige tu energía a propósito.",
    diagSummaryTemplate: "Al pasar tu cumpleaños de {year} en {city}, tu mapa activó la Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ TU PRÓXIMO CUMPLEAÑOS ({year}) · ELECCIÓN CONSCIENTE",
    bridgeBody: "Si la Casa {code} explica lo que viviste desde {city}, imagina elegir a propósito qué Casa activar en {year}.",
    yesBtn: "Sí, pasó",
    noBtn: "No pasó",
    signalBadge: "SEÑAL REAL",
    trapBadge: "PUNTO CIEGO · CASA {code}",
    precisionLabel: "PRECISIÓN EN TU AÑO",
    verdictHigh: "✓ Prueba real confirmada ({pct}%): incluso el punto ciego de la Casa {code} apareció en tu ciclo. En {nextYear}, elige qué Casa abrir a propósito.",
    verdictMid: "Coincidencia parcial ({pct}%): una diferencia de 15–30 min en tu hora de nacimiento puede mover el Sol a la Casa vecina.",
    verdictLow: "Respuesta honesta (0%): si tu hora de nacimiento es aproximada, el Sol puede caer en la Casa contigua. Revisa tu acta antes de planear {nextYear}.",
    astroProofEyebrow: "✦ CÁLCULO ASTRONÓMICO REAL · SWISS EPHEMERIS",
    astroCoordLabel: "Coordenada exacta",
    astroReturnLabel: "Retorno Solar",
    astroAscLabel: "Ascendente del ciclo",
    contrastEyebrow: "✦ PRUEBA GEOGRÁFICA · MISMA FECHA, OTRO MAPA",
    contrastTitle: "Si hubieras celebrado en otro lugar...",
    contrastBody: "En la misma fecha de {year}, bastaba cambiar de longitud para activar otra Casa y cambiar el eje de tus últimos 12 meses.",
    alreadyUsedBanner: "✓ Ya utilizaste tu 1 consulta gratis en esta cuenta. Tu diagnóstico de {year} en {city} queda guardado aquí.",
    testOtherPaidCta: "Probar otra ciudad (1 crédito) →",
    freeGateNote: "1 consulta gratis por cuenta · Entra gratis con Google o correo para desbloquear tu diagnóstico.",
    submitGuestBtn: "Entrar gratis y revelar mi año →",
    rewardEyebrow: "✦ TU CREDENCIAL DEL CICLO {year}",
    rewardTitle: "Tu pase solar de {city}",
    stepOf: "Paso {current} de 4",
    pillarMoney: "💰 Dinero & Carrera",
    pillarLove: "❤️ Amor & Vínculos",
    pillarEnergy: "⚡ Energía & Momento",
    pillarTrap: "🎯 Punto Ciego · Casa {code}",
    redoProofBtn: "↺ Repetir preguntas",
    backStepBtn: "← Anterior",
    verdictTitle: "Veredicto de Prueba Real · Casa {code}"
  },
  en: {
    heroProofNote: "30-second reverse proof · Enter your real data and check if this matches your actual year.",
    lanyardHint: "Drag or tap the pass to flip 360° ↔",
    checkEyebrow: "✦ REAL-LIFE PROOF DETECTOR · HOUSE {code}",
    checkPrompt: "Answer honestly: did each of these actually show up in your last cycle?",
    matchedCount: "{count} of 3 confirmed",
    matchedAllNote: "✓ Real-world proof confirmed: your last birthday's coordinates explain this year's focus. For {nextYear}, pick the cycle you actually want.",
    diagSummaryTemplate: "Spending your {year} birthday in {city} activated House {code} ({cover}). {summary}",
    bridgeTitle: "✦ YOUR NEXT BIRTHDAY ({year}) · CHOOSE ON PURPOSE",
    bridgeBody: "If House {code} matches what you lived after {city}, don't leave {year} to chance — pick which House you want to open next.",
    yesBtn: "Yes, happened",
    noBtn: "Didn't happen",
    signalBadge: "REAL SIGNAL",
    trapBadge: "BLIND SPOT · HOUSE {code}",
    precisionLabel: "MATCH ON YOUR YEAR",
    verdictHigh: "✓ Real-world proof confirmed ({pct}%): even House {code}'s exact pattern showed up in your year. For {nextYear}, pick your House on purpose.",
    verdictMid: "Partial match ({pct}%): if your birth time is off by 15–30 minutes, the Sun may sit on the cusp of the neighboring House.",
    verdictLow: "Fair enough (0%): an approximate birth time can shift the Sun into the adjacent House. Double-check your birth record before planning {nextYear}.",
    astroProofEyebrow: "✦ REAL ASTRONOMICAL PROOF · SWISS EPHEMERIS",
    astroCoordLabel: "Exact coordinates",
    astroReturnLabel: "Solar Return",
    astroAscLabel: "Cycle Ascendant",
    contrastEyebrow: "✦ GEOGRAPHIC PROOF · SAME DATE, DIFFERENT MAP",
    contrastTitle: "Had you celebrated somewhere else...",
    contrastBody: "On the exact same {year} date, a different longitude would have placed the Sun in another House — reshaping the main theme of your past 12 months.",
    alreadyUsedBanner: "✓ You already used your 1 free audit on this account. Your {year} diagnosis in {city} stays saved here.",
    testOtherPaidCta: "Test another city (1 credit) →",
    freeGateNote: "1 free audit per account · Free Google or email sign-in unlocks your full diagnosis.",
    submitGuestBtn: "Sign in free & reveal my year →",
    rewardEyebrow: "✦ YOUR {year} CYCLE PASS",
    rewardTitle: "Your solar badge from {city}",
    stepOf: "Step {current} of 4",
    pillarMoney: "💰 Money & Career",
    pillarLove: "❤️ Love & Relationships",
    pillarEnergy: "⚡ Energy & Momentum",
    pillarTrap: "🎯 Blind Spot · House {code}",
    redoProofBtn: "↺ Retake questions",
    backStepBtn: "← Back",
    verdictTitle: "Real-World Proof Verdict · House {code}"
  },
  fr: {
    heroProofNote: "Preuve réelle en 30 secondes · Vérifiez si le calcul correspond exactement à votre année vécue.",
    lanyardHint: "Glissez ou touchez le badge pour le retourner ↔",
    checkEyebrow: "✦ DÉTECTEUR DE PREUVE RÉELLE · MAISON {code}",
    checkPrompt: "Répondez franchement : chaque signe ci-dessous s'est-il produit cette année ?",
    matchedCount: "{count} sur 3 confirmés",
    matchedAllNote: "✓ Preuve confirmée : le lieu de votre dernier anniversaire explique le rythme de cette année. Pour {nextYear}, choisissez votre prochain chapitre.",
    diagSummaryTemplate: "En fêtant votre anniversaire {year} à {city}, vous avez activé la Maison {code} ({cover}). {summary}",
    bridgeTitle: "✦ VOTRE PROCHAIN ANNIVERSAIRE ({year}) · CHOIX CONSCIENT",
    bridgeBody: "Si la Maison {code} reflète ce que vous avez vécu depuis {city}, ne laissez pas {year} au hasard.",
    yesBtn: "Oui, vécu",
    noBtn: "Pas vraiment",
    signalBadge: "SIGNE RÉEL",
    trapBadge: "ANGLE MORT · MAISON {code}",
    precisionLabel: "PRÉCISION SUR VOTRE ANNÉE",
    verdictHigh: "✓ Preuve confirmée ({pct}%) : même le motif le plus précis de la Maison {code} s'est vérifié. Pour {nextYear}, choisissez votre Maison volontairement.",
    verdictMid: "Écho partiel ({pct}%) : un écart de 15 à 30 min sur l'heure de naissance peut décaler le Soleil vers la Maison voisine.",
    verdictLow: "Réponse honnête (0%) : une heure approximative peut placer le Soleil dans la Maison voisine. Vérifiez votre acte avant de planifier {nextYear}.",
    astroProofEyebrow: "✦ CALCUL ASTRONOMIQUE RÉEL · SWISS EPHEMERIS",
    astroCoordLabel: "Coordonnées exactes",
    astroReturnLabel: "Retour Solaire",
    astroAscLabel: "Ascendant du cycle",
    contrastEyebrow: "✦ PREUVE GÉOGRAPHIQUE · MÊME DATE, AUTRE CARTE",
    contrastTitle: "Si vous aviez fêté ailleurs...",
    contrastBody: "À la même date en {year}, une autre longitude aurait placé le Soleil dans une autre Maison, changeant l'axe majeur de vos 12 derniers mois.",
    alreadyUsedBanner: "✓ Vous avez déjà utilisé votre 1 analyse gratuite sur ce compte. Votre diagnostic {year} à {city} reste enregistré ici.",
    testOtherPaidCta: "Tester une autre ville (1 crédit) →",
    freeGateNote: "1 analyse gratuite par compte · Connexion gratuite Google ou e-mail pour débloquer le diagnostic.",
    submitGuestBtn: "Connexion gratuite & révéler mon année →",
    rewardEyebrow: "✦ VOTRE BADGE DU CYCLE {year}",
    rewardTitle: "Votre pass solaire de {city}",
    stepOf: "Étape {current} sur 4",
    pillarMoney: "💰 Argent & Carrière",
    pillarLove: "❤️ Amour & Relations",
    pillarEnergy: "⚡ Énergie & Rythme",
    pillarTrap: "🎯 Angle Mort · Maison {code}",
    redoProofBtn: "↺ Refaire le test",
    backStepBtn: "← Précédent",
    verdictTitle: "Verdict de Preuve Réelle · Maison {code}"
  },
  it: {
    heroProofNote: "Prova reale in 30 secondi · Verifica subito se il calcolo rispecchia ciò che hai vissuto.",
    lanyardHint: "Trascina o tocca il pass per girarlo ↔",
    checkEyebrow: "✦ RILEVATORE DI PROVA REALE · CASA {code}",
    checkPrompt: "Rispondi sinceramente: ciascuno di questi segnali è accaduto nel tuo ultimo ciclo?",
    matchedCount: "{count} su 3 confermati",
    matchedAllNote: "✓ Prova reale confermata: le coordinate del tuo ultimo compleanno spiegano il ritmo di quest'anno. Nel {nextYear} scegli tu il focus.",
    diagSummaryTemplate: "Trascorrendo il compleanno {year} a {city}, hai attivato la Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ IL TUO PROSSIMO COMPLEANNO ({year}) · SCELTA CONSAPEVOLE",
    bridgeBody: "Se la Casa {code} racconta davvero il tuo anno da {city}, non lasciare il {year} al caso.",
    yesBtn: "Sì, successo",
    noBtn: "Non è successo",
    signalBadge: "SEGNALE REALE",
    trapBadge: "PUNTO CIECO · CASA {code}",
    precisionLabel: "PRECISIONE SUL TUO ANNO",
    verdictHigh: "✓ Prova reale confermata ({pct}%): persino il punto cieco della Casa {code} è emerso nel tuo anno. Per il {nextYear}, scegli la tua Casa consapevolmente.",
    verdictMid: "Riscontro parziale ({pct}%): uno scarto di 15–30 min sull'ora di nascita può spostare il Sole nella Casa accanto.",
    verdictLow: "Risposta sincera (0%): con un'ora approssimativa il Sole può cadere nella Casa vicina. Controlla l'atto di nascita prima del {nextYear}.",
    astroProofEyebrow: "✦ CALCOLO ASTRONOMICO REALE · SWISS EPHEMERIS",
    astroCoordLabel: "Coordinate esatte",
    astroReturnLabel: "Ritorno Solare",
    astroAscLabel: "Ascendente del ciclo",
    contrastEyebrow: "✦ PROVA GEOGRAFICA · STESSA DATA, ALTRA MAPPA",
    contrastTitle: "Se avessi festeggiato altrove...",
    contrastBody: "Nella stessa data del {year}, un'altra longitudine avrebbe spostato il Sole in un'altra Casa, cambiando il tema dominante degli ultimi 12 mesi.",
    alreadyUsedBanner: "✓ Hai già usato la tua 1 analisi gratuita su questo account. La tua diagnosi {year} a {city} resta salvata qui.",
    testOtherPaidCta: "Testa un'altra città (1 credito) →",
    freeGateNote: "1 analisi gratuita per account · Accesso gratuito con Google o email per sbloccare la diagnosi.",
    submitGuestBtn: "Accedi gratis e rivela il mio anno →",
    rewardEyebrow: "✦ IL TUO PASS DEL CICLO {year}",
    rewardTitle: "Il tuo badge solare da {city}",
    stepOf: "Fase {current} di 4",
    pillarMoney: "💰 Denaro & Carriera",
    pillarLove: "❤️ Amore & Relazioni",
    pillarEnergy: "⚡ Energia & Momento",
    pillarTrap: "🎯 Punto Cieco · Casa {code}",
    redoProofBtn: "↺ Ripeti domande",
    backStepBtn: "← Indietro",
    verdictTitle: "Verdetto della Prova Reale · Casa {code}"
  }
};

const PT_HOUSES: Record<number, PastHouseDiagnostic> = {
  1: {
    summary: "Este ciclo colocou você no centro das próprias decisões — com menos espaço para agradar aos outros e mais impulso para assumir sua própria direção.",
    signals: [
      { tag: "Decisões no seu nome", line: "Você precisou se posicionar com mais firmeza e parar de adiar escolhas pessoais importantes." },
      { tag: "Presença e aparência", line: "Sua imagem, energia ou forma de se apresentar ao mundo passou por alguma mudança perceptível." },
      { tag: "Autonomia na marra", line: "O ano testou sua independência e empurrou você a assumir o leme sem depender de aprovação." }
    ]
  },
  2: {
    summary: "Desde essa virada, dinheiro, valor próprio e segurança material dominaram sua cabeça e suas decisões práticas do dia a dia.",
    signals: [
      { tag: "Olho no caixa", line: "Ganhos, contas, patrimônio ou a forma como você cobra pelo que entrega exigiram atenção direta." },
      { tag: "Ralos e ajustes", line: "Você sentiu claramente onde o dinheiro estava escapando ou onde precisava valorizar melhor sua hora." },
      { tag: "Construção prática", line: "O ritmo do ano cobrou resultados concretos no bolso, não apenas planos teóricos." }
    ]
  },
  3: {
    summary: "Seu último ciclo acelerou em volta de conversas, ideias, vendas, deslocamentos curtos e movimento constante na rotina.",
    signals: [
      { tag: "Fala, vendas e acordos", line: "Reuniões, propostas, comunicação ou negociações ocuparam grande parte da sua energia." },
      { tag: "Cabeça a mil", line: "Foi um ano de aprendizado rápido, muita troca de informação, cursos ou projetos novos em paralelo." },
      { tag: "Agenda em movimento", line: "Você rodou mais, resolveu pendências rápidas e percebeu quando a comunicação destravou — ou travou." }
    ]
  },
  4: {
    summary: "Este ano puxou sua atenção para dentro: moradia, família, raízes emocionais e a necessidade real de ter base segura.",
    signals: [
      { tag: "Casa e moradia em pauta", line: "Assuntos de mudança, imóvel, reforma ou conforto dentro do lar ganharam peso real." },
      { tag: "Família e raízes", line: "Relações familiares, histórias antigas ou decisões ligadas à sua base pediram cuidado e presença." },
      { tag: "Mais recolhimento", line: "Você sentiu menos vontade de ruído externo e mais necessidade de chão firme e paz no refúgio." }
    ]
  },
  5: {
    summary: "Seu ciclo abriu espaço para brilho pessoal, romance, lazer ou projetos autorais que levam diretamente a sua assinatura.",
    signals: [
      { tag: "Expressão autoral", line: "Você sentiu mais vontade de criar, se expressar ou dar vida a algo com a sua cara." },
      { tag: "Romance e leveza", line: "Paixão, flerte, filhos ou momentos de prazer pessoal ganharam destaque fora das obrigações." },
      { tag: "Magnetismo em alta", line: "Quando você colocou entusiasmo real em cena, o resultado fluiu muito mais do que na obrigação." }
    ]
  },
  6: {
    summary: "Este foi um ano bem concreto de rotina, saúde, trabalho diário e ajuste fino entre o que você aguenta fazer e como organiza o tempo.",
    signals: [
      { tag: "Corpo cobrou atenção", line: "Sono, treino, alimentação ou sinais físicos do corpo mostraram onde a rotina precisava de ajuste." },
      { tag: "Volume de trabalho", line: "O dia a dia ficou mais exigente em entregas, método, prazos e organização operacional." },
      { tag: "Hábitos no centro", line: "Pequenas mudanças de disciplina fizeram diferença imediata no seu humor e na sua produtividade." }
    ]
  },
  7: {
    summary: "Desde o seu último aniversário, decisões importantes passaram pelo outro — fosse no amor, em sociedades ou em acordos sérios.",
    signals: [
      { tag: "Espelho nas relações", line: "Relacionamentos amorosos ou parcerias mostraram exatamente o que estava equilibrado ou pedindo ajuste." },
      { tag: "Acordos e contratos", line: "Negociações a dois, sociedades ou colaborações estratégicas pesaram mais do que agir sozinho." },
      { tag: "Escolha de companhia", line: "Você enxergou com clareza quem realmente caminha ao seu lado e onde precisava somar forças." }
    ]
  },
  8: {
    summary: "Este ciclo trouxe profundidade e limpeza real: fases que já tinham cumprido o papel encerraram para abrir espaço para autonomia.",
    signals: [
      { tag: "Viradas e fechamentos", line: "Vínculos, hábitos ou cenários antigos chegaram ao limite e pediram um ponto final claro." },
      { tag: "Finanças compartilhadas", line: "Assuntos envolvendo recursos conjuntos, investimentos, dívidas ou negociações delicadas entraram na mesa." },
      { tag: "Renascimento interno", line: "Apesar de intenso, você saiu mais lúcido, firme e difícil de manipular do que entrou." }
    ]
  },
  9: {
    summary: "O último ciclo alargou seus horizontes — trazendo inquietação com rotinas pequenas e desejo real de ver mais mundo.",
    signals: [
      { tag: "Vontade de expandir", line: "O ambiente de sempre pareceu curto demais para os planos e ideias que você começou a amadurecer." },
      { tag: "Viagens, línguas ou estudos", line: "Viagens marcantes, planos internacionais, estudos avançados ou contatos de fora movimentaram o ano." },
      { tag: "Mudança de visão", line: "Suas crenças e planos de médio prazo ganharam escala maior e mais liberdade." }
    ]
  },
  10: {
    summary: "Este ciclo colocou reputação, carreira e responsabilidade profissional na linha de frente — com cobrança e chance real de reconhecimento.",
    signals: [
      { tag: "Mais visibilidade e peso", line: "Seu trabalho ou seu nome ficou mais exposto, trazendo cobrança maior de liderança e entrega." },
      { tag: "Salto ou definição profissional", line: "Decisões de cargo, marca pessoal, autoridade ou rumo de negócios marcaram os últimos meses." },
      { tag: "Olho no resultado público", line: "Você percebeu claramente o quanto postura e consistência impactaram o respeito que conquistou." }
    ]
  },
  11: {
    summary: "Desde seu último aniversário, o ritmo do ano veio pela força de grupo: indicações, contatos certos, amizades e projetos coletivos.",
    signals: [
      { tag: "Portas abertas por pessoas", line: "Oportunidades relevantes chegaram através de convites, amigos, redes ou indicações — não só esforço solo." },
      { tag: "Alcance e comunidade", line: "Suas ideias ou entregas circularam melhor quando conectadas a grupos, eventos ou ambiente digital." },
      { tag: "Filtro nas amizades", line: "Novas conexões estratégicas entraram no seu círculo enquanto relações sem alinhamento ficaram pelo caminho." }
    ]
  },
  12: {
    summary: "Este foi um ciclo de bastidores e limpeza silenciosa: menos exposição gratuita, mais proteção mental e preparação nos fundos.",
    signals: [
      { tag: "Cansaço de excesso de ruído", line: "Você sentiu necessidade real de desacelerar, se resguardar e escolher melhor onde gastar energia." },
      { tag: "Intuição muito nítida", line: "Sinais internos, sonhos ou percepções sutis acertaram antes mesmo dos fatos acontecerem." },
      { tag: "Gestação em segredo", line: "Planos importantes amadureceram em privacidade antes de ficarem prontos para ir ao mundo." }
    ]
  }
};

const EN_HOUSES: Record<number, PastHouseDiagnostic> = {
  1: {
    summary: "This cycle put you back at the center of your own choices — less room for pleasing everyone else, stronger push to take the lead.",
    signals: [
      { tag: "Stand-your-ground decisions", line: "You had to draw clearer personal boundaries and stop postponing moves that mattered to you." },
      { tag: "Visible personal shift", line: "Your presence, image, or the way you carry yourself went through a noticeable change." },
      { tag: "Self-reliance tested", line: "Circumstances pushed you to rely on your own nerve rather than waiting for permission." }
    ]
  },
  2: {
    summary: "Money, self-worth, and practical stability took center stage in your day-to-day focus after this birthday.",
    signals: [
      { tag: "Cashflow in focus", line: "Income, pricing, savings, or material security demanded direct, practical decisions." },
      { tag: "Spotting value leaks", line: "You saw clearly where time or money was leaking — and where you needed to charge what you're worth." },
      { tag: "Tangible building", line: "The year rewarded concrete financial moves over abstract plans." }
    ]
  },
  3: {
    summary: "Your year sped up around conversations, pitches, short trips, learning fast, and constant daily exchanges.",
    signals: [
      { tag: "Deals & conversations", line: "Meetings, negotiations, writing, or sales took up a major share of your energy." },
      { tag: "Fast mental pace", line: "You picked up new skills, handled multiple threads at once, or explored fresh ideas rapidly." },
      { tag: "Constant movement", line: "Short trips and busy daily logistics defined the tempo of your months." }
    ]
  },
  4: {
    summary: "Attention turned inward this cycle: home, family ties, emotional grounding, and building a real sanctuary.",
    signals: [
      { tag: "Home & property focus", line: "Moving, renovating, real estate, or upgrading your living space became a real priority." },
      { tag: "Family & roots", line: "Close family matters or deeper emotional roots called for your presence and care." },
      { tag: "Need for calm ground", line: "External noise felt draining while quiet, stable home life mattered more than ever." }
    ]
  },
  5: {
    summary: "This year invited personal expression, romance, enjoyment, and creative work carrying your unmistakable signature.",
    signals: [
      { tag: "Original creative spark", line: "You felt pulled to put your own voice, style, or creative work out into the open." },
      { tag: "Romance & joy", line: "Dating, passion, leisure, or moments with loved ones stood out beyond routine duties." },
      { tag: "Energy followed passion", line: "Whenever you genuinely cared about what you were doing, momentum flowed effortlessly." }
    ]
  },
  6: {
    summary: "A hands-on year centered on body, health, daily method, and tuning how you work without burning out.",
    signals: [
      { tag: "Body gave clear feedback", line: "Sleep, workouts, nutrition, or stress levels showed exactly what needed fixing." },
      { tag: "Operational workload", line: "Daily deliverables, systems, and schedule discipline made or broke your calm." },
      { tag: "Small habits, big gap", line: "Consistent routines quickly shifted both your energy and output." }
    ]
  },
  7: {
    summary: "Key turning points moved through one-on-one ties — romantic partners, business allies, or serious agreements.",
    signals: [
      { tag: "Relationships as a mirror", line: "Close partnerships clearly revealed what was mutual and what needed renegotiating." },
      { tag: "Joint decisions", line: "Major steps involved teaming up, contracts, or balancing two perspectives." },
      { tag: "Raising partnership standards", line: "You saw precisely who genuinely matches your pace — and who doesn't." }
    ]
  },
  8: {
    summary: "A deep clean cycle: outdated commitments closed so you could reclaim personal power and cleaner autonomy.",
    signals: [
      { tag: "Clear endings", line: "Patterns or commitments past their expiration date reached a point of no return." },
      { tag: "Shared resources on the table", line: "Joint finances, investments, taxes, or high-stakes negotiations required sharp focus." },
      { tag: "Stronger on the other side", line: "Though intense, this cycle left you noticeably clearer and harder to shake." }
    ]
  },
  9: {
    summary: "Your year stretched outward — making familiar routines feel too small and pulling you toward wider horizons.",
    signals: [
      { tag: "Outgrowing the bubble", line: "Your usual setting felt limiting compared to the bigger vision you started shaping." },
      { tag: "Travel, study, global ties", line: "Longer trips, international contacts, publishing, or deeper study marked the months." },
      { tag: "Bigger worldview", line: "Your medium-term plans expanded in scale, freedom, and perspective." }
    ]
  },
  10: {
    summary: "Career, reputation, and leadership moved front and center — bringing higher visibility and real stakes.",
    signals: [
      { tag: "Visibility & responsibility", line: "People watched your work closely, raising both expectations and leadership weight." },
      { tag: "Career milestone", line: "Title shifts, brand authority, major clients, or strategic career moves defined the year." },
      { tag: "Reputation paid off", line: "Consistency and posture directly shaped the respect and doors you earned." }
    ]
  },
  11: {
    summary: "Momentum came through people: introductions, groups, friends, audiences, and shared future projects.",
    signals: [
      { tag: "Doors opened via people", line: "Key breaks arrived through referrals, invitations, or your network rather than solo grind." },
      { tag: "Group & digital reach", line: "Ideas traveled faster whenever communities, events, or online reach were involved." },
      { tag: "Social circle reset", line: "New aligned allies stepped in while draining connections faded out." }
    ]
  },
  12: {
    summary: "A behind-the-scenes cycle of quiet recalibration: less loud exposure, sharper intuition, and private preparation.",
    signals: [
      { tag: "Low tolerance for noise", line: "You strongly needed downtime, privacy, and better protection over your mental energy." },
      { tag: "Sharp gut instinct", line: "Subtle hunches and quiet reflection consistently beat rushing ahead." },
      { tag: "Building in private", line: "Important next moves matured out of sight before they were ready to launch." }
    ]
  }
};

const HOUSE_TRAPS: Record<SupportedLocale, Record<number, PastHouseSignal>> = {
  pt: {
    1: { tag: "Impaciência para esperar os outros", line: "Em algum momento você acelerou sozinho e bateu de frente com quem não acompanhava seu ritmo." },
    2: { tag: "Tensão com dinheiro ou apego", line: "Você pode ter adiado uma decisão boa por medo de mexer no caixa — ou sentido peso extra com contas." },
    3: { tag: "Agenda fragmentada", line: "Muitas frentes, mensagens e ideias abertas ao mesmo tempo podem ter drenado seu foco do principal." },
    4: { tag: "Peso emocional do passado", line: "Assuntos domésticos ou de família podem ter puxado sua energia mais do que você gostaria." },
    5: { tag: "Risco ou exagero no impulso", line: "Quando algo não tinha brilho ou prazer, ficou bem mais difícil manter constância e disciplina." },
    6: { tag: "Sobrecarga operacional", line: "Você correu o risco de abraçar tarefas demais no detalhe e sentir o cansaço bater no corpo." },
    7: { tag: "Indecisão por depender do outro", line: "Esperar alinhamento de parceiro, sócio ou cliente pode ter atrasado passos que você já sabia dar." },
    8: { tag: "Desgaste emocional silencioso", line: "Segurar controle ou carregar pendências difíceis sozinho cobrou um preço alto na sua energia." },
    9: { tag: "Falta de paciência com a rotina", line: "Olhar longe demais pode ter deixado detalhes chatos do dia a dia acumulando sem resolver." },
    10: { tag: "Cobrança excessiva por performance", line: "O peso de entregar resultado visível pode ter deixado sua vida pessoal em segundo plano." },
    11: { tag: "Dispersão em grupos e projetos", line: "Muita gente, convites ou ideias coletivas podem ter tirado tempo do que realmente pagava a conta." },
    12: { tag: "Sensação de isolamento ou pausa forçada", line: "Planos que você queria acelerar travaram nos bastidores e pediram mais silêncio do que ação." }
  },
  en: {
    1: { tag: "Impatience with slower paces", line: "At some point you pushed ahead alone and clashed with people who couldn't match your speed." },
    2: { tag: "Financial tension or hesitation", line: "You may have delayed a smart move out of cashflow caution — or felt extra pressure around bills." },
    3: { tag: "Scattered attention", line: "Too many threads, messages, and parallel ideas risked pulling focus away from your main priority." },
    4: { tag: "Heavy private load", line: "Family dynamics or home matters likely drained more emotional bandwidth than expected." },
    5: { tag: "Hard to stick to boring tasks", line: "Whenever a project lacked spark or personal joy, staying disciplined felt twice as hard." },
    6: { tag: "Operational burnout risk", line: "Taking on too many micro-tasks risked letting fatigue show up directly in your body." },
    7: { tag: "Waiting on the other side", line: "Waiting for a partner, client, or ally to align may have slowed down moves you already saw." },
    8: { tag: "Silent emotional toll", line: "Holding control or carrying heavy unresolved tensions alone likely cost real energy." },
    9: { tag: "Impatience with routine details", line: "Looking far ahead may have left mundane daily loose ends piling up behind you." },
    10: { tag: "Heavy performance pressure", line: "The pressure to deliver visible results risked pushing personal rest to the back burner." },
    11: { tag: "Too many group distractions", line: "Social agendas, invites, or collective side-projects risked pulling focus from core income." },
    12: { tag: "Forced slowdown behind the scenes", line: "Plans you wanted to rush stalled quietly, forcing more reflection than visible action." }
  },
  es: {
    1: { tag: "Impaciencia con el ritmo ajeno", line: "En algún punto aceleraste solo y chocaste con quienes no seguían tu velocidad." },
    2: { tag: "Tensión con caja o apego", line: "Pudiste frenar una buena jugada por miedo a mover dinero o sentir peso extra en cuentas." },
    3: { tag: "Foco disperso", line: "Demasiados chats, frentes e ideas en paralelo pudieron restar fuerza a tu prioridad real." },
    4: { tag: "Carga emocional en casa", line: "Temas domésticos o familiares absorbieron más energía emocional de la que esperabas." },
    5: { tag: "Cuesta sostener lo aburrido", line: "Cuando algo perdió chispa o placer, mantener la rutina diaria se volvió mucho más difícil." },
    6: { tag: "Desgaste operativo", line: "Cargar demasiados detalles diarios puso a prueba tu descanso y tu energía física." },
    7: { tag: "Freno por esperar al otro", line: "Depender de la respuesta de pareja o socios pudo retrasar pasos que ya tenías claros." },
    8: { tag: "Desgaste silencioso", line: "Sostener control o asuntos delicados en silencio cobró un costo real en tu energía." },
    9: { tag: "Poca paciencia con lo cotidiano", line: "Mirar lejos pudo dejar pendientes prácticos del día a día acumulándose." },
    10: { tag: "Autoexigencia al límite", line: "La presión por mostrar resultados públicos dejó poco margen para descansar." },
    11: { tag: "Dispersión en red", line: "Demasiados grupos, eventos o planes colectivos pudieron distraerte de lo esencial." },
    12: { tag: "Pausa forzada en bastidores", line: "Proyectos que querías acelerar se frenaron y pidieron silencio antes de avanzar." }
  },
  fr: {
    1: { tag: "Impatience face aux autres", line: "Vous avez parfois avancé trop vite seul au risque de heurter des rythmes plus lents." },
    2: { tag: "Tension financière", line: "La prudence budgétaire a peut-être retardé un choix ou pesé sur votre tranquillité." },
    3: { tag: "Dispersion mentale", line: "Trop de pistes et d'échanges en parallèle ont risqué de diluer votre priorité." },
    4: { tag: "Charge émotionnelle privée", line: "Les enjeux familiaux ou domestiques ont pris plus de place que prévu." },
    5: { tag: "Lassitude face au banal", line: "Sans vrai plaisir, tenir la discipline sur les tâches répétitives est devenu pénible." },
    6: { tag: "Surcharge quotidienne", line: "Vouloir tout gérer dans le détail a fait sentir la fatigue sur votre corps." },
    7: { tag: "Attente de l'autre", line: "Attendre l'accord d'un partenaire ou allié a pu ralentir des décisions évidentes." },
    8: { tag: "Tension intérieure discrète", line: "Porter seul des dossiers sensibles ou des fins de cycle a coûté beaucoup d'énergie." },
    9: { tag: "Impatience envers la routine", line: "Regarder trop loin a pu laisser des détails pratiques s'accumuler." },
    10: { tag: "Pression de performance", line: "L'exigence de résultats visibles a risqué de reléguer votre vie privée au second plan." },
    11: { tag: "Dispersion collective", line: "Trop de sollicitations ou projets de groupe ont pu détourner votre focus." },
    12: { tag: "Ralentissement imposé", line: "Des projets que vous vouliez accélérer ont demandé du recul plutôt que de l'action." }
  },
  it: {
    1: { tag: "Impazienza verso gli altri", line: "In qualche momento hai accelerato da solo scontrandoti con chi andava più lento." },
    2: { tag: "Tensione economica", line: "La cautela sui conti può averti frenato in una scelta o creato peso extra." },
    3: { tag: "Attenzione frammentata", line: "Troppi fronti, messaggi e idee insieme hanno rischiato di togliere focus all'essenziale." },
    4: { tag: "Peso emotivo domestico", line: "Questioni di casa o famiglia hanno assorbito più energie emotive del previsto." },
    5: { tag: "Fatica nella routine noiosa", line: "Dove mancava entusiasmo vero, mantenere costanza è stato molto più faticoso." },
    6: { tag: "Sovraccarico operativo", line: "Gestire troppi dettagli quotidiani ha rischiato di farsi sentire sul fisico." },
    7: { tag: "Attesa dell'altra parte", line: "Aspettare il via libera di partner o soci può aver rallentato scelte già chiare." },
    8: { tag: "Usura silenziosa", line: "Reggere da solo tensioni o chiusure delicate ha chiesto un prezzo energetico reale." },
    9: { tag: "Insofferenza alla routine", line: "Guardare lontano può aver lasciato indietro piccoli dettagli pratici quotidiani." },
    10: { tag: "Pressione da risultato", line: "Il peso delle aspettative pubbliche ha rischiato di comprimere il tuo riposo." },
    11: { tag: "Dispersione sociale", line: "Troppi inviti, gruppi o progetti collettivi hanno rischiato di distrarti dal focus." },
    12: { tag: "Frenata dietro le quinte", line: "Piani che volevi spingere si sono fermati chiedendo silenzio più che azione." }
  }
};

const HOUSE_MONEY_LOVE: Record<SupportedLocale, Record<number, { money: PastHouseSignal; love: PastHouseSignal }>> = {
  pt: {
    1: {
      money: { tag: "Dinheiro pela sua iniciativa", line: "No trabalho e no bolso, você sentiu que só andava pra frente quando colocava a cara a tapa e puxava a frente sozinho?" },
      love: { tag: "Amor sem anular quem você é", line: "Nas relações, ficou impossível engolir sapo ou se moldar aos outros só para manter alguém por perto?" }
    },
    2: {
      money: { tag: "Caixa, preço e patrimônio no centro", line: "Dinheiro, contas, valor da sua hora ou organizar reservas dominaram suas decisões práticas deste último ano?" },
      love: { tag: "Amor prático e segurança", line: "No amor, você buscou estabilidade real e pé no chão — perdendo totalmente a paciência para promessas vazias?" }
    },
    3: {
      money: { tag: "Dinheiro via conversa, venda e ideias", line: "Propostas, reuniões, comunicação, vendas ou projetos novos em paralelo foram o que mais movimentou seu trabalho?" },
      love: { tag: "Conexão pela mente e diálogo", line: "No amor e nas amizades, a química passou direto pela conversa boa, troca inteligente e leveza no dia a dia?" }
    },
    4: {
      money: { tag: "Base, casa e patrimônio familiar", line: "Gastos ou decisões financeiras ligadas a moradia, imóvel, reforma ou família pesaram bastante nesse ciclo?" },
      love: { tag: "Aconchego e vida íntima", line: "No amor, você quis menos exposição e mais cumplicidade real, paz dentro de casa e gente de confiança?" }
    },
    5: {
      money: { tag: "Ganhar fazendo algo autoral", line: "Você sentiu vontade de monetizar um talento próprio, projeto autoral ou algo que levasse de verdade a sua assinatura?" },
      love: { tag: "Paixão, flerte e brilho no olho", line: "Romance, atração forte, encontros marcantes ou recuperar a chama e o prazer ganharam destaque nesse ano?" }
    },
    6: {
      money: { tag: "Resultado na disciplina diária", line: "No trabalho, o dinheiro veio menos de sorte e mais de método, volume de entrega, rotina ajustada e execução firme?" },
      love: { tag: "Amor provado no cotidiano", line: "Nas relações, o que contou de verdade foi quem somou na rotina prática — e não só discurso bonito?" }
    },
    7: {
      money: { tag: "Ganhos por parcerias e contratos", line: "Clientes-chave, sociedades, contratos ou acordos a dois tiveram peso decisivo nos seus resultados financeiros?" },
      love: { tag: "Relacionamento como tema central", line: "O amor virou o grande espelho do ano — seja aproximando alguém sério ou exigindo definir o rumo da relação?" }
    },
    8: {
      money: { tag: "Virada em dinheiro compartilhado", line: "Investimentos, dívidas, impostos, partilhas ou negociações financeiras intensas exigiram sangue-frio este ano?" },
      love: { tag: "Intensidade e zero meio-termo", line: "No amor, você viveu entregas profundas ou cortou de vez vínculos que já não tinham verdade nem troca real?" }
    },
    9: {
      money: { tag: "Ambição maior e fora da bolha", line: "Você sentiu que seu mercado ou rotina atual ficou pequeno e mirou projetos maiores, estudos ou clientes de fora?" },
      love: { tag: "Amor com horizonte e liberdade", line: "Nas relações, pessoas de outra cidade/cultura ou alguém que expande sua visão de mundo chamaram mais atenção?" }
    },
    10: {
      money: { tag: "Salto de carreira e autoridade", line: "Cargo, reputação profissional, liderança ou fechar negócios maiores estiveram no topo da sua mente neste ano?" },
      love: { tag: "Parceiro à altura da sua ambição", line: "No amor, a agenda puxada cobrou equilíbrio e você admirou muito mais quem respeita e acompanha seu crescimento?" }
    },
    11: {
      money: { tag: "Dinheiro e portas pela rede", line: "Boas oportunidades, clientes ou ganhos vieram mais por indicação, contatos certos e grupos do que remando sozinho?" },
      love: { tag: "Amor leve, livre e fora do padrão", line: "No amor e nas relações, você sentiu atração por gente fora do seu padrão de sempre — ou precisou de mais amizade e liberdade?" }
    },
    12: {
      money: { tag: "Planejamento nos bastidores", line: "No trabalho, alguns planos demoraram a aparecer fora, mas você amadureceu em silêncio sua próxima grande virada?" },
      love: { tag: "Cura emocional e privacidade", line: "No amor, você preferiu resguardar sua vida íntima e fechar ciclos antigos antes de abrir espaço para o novo?" }
    }
  },
  en: {
    1: {
      money: { tag: "Income driven by your initiative", line: "In work and money, did progress only happen when you stepped up and took the lead yourself?" },
      love: { tag: "Love without shrinking yourself", line: "In relationships, did it become impossible to people-please or bend who you are just to keep someone around?" }
    },
    2: {
      money: { tag: "Cashflow, pricing & security first", line: "Did income, pricing your worth, bills, or building financial reserves dominate your practical choices this year?" },
      love: { tag: "Grounded, reliable love", line: "In love, did you crave real stability and follow-through — losing patience for empty promises?" }
    },
    3: {
      money: { tag: "Deals through talks & pitches", line: "Did meetings, sales, communication, or juggling multiple fresh ideas drive most of your work momentum?" },
      love: { tag: "Mental spark & conversation", line: "In love and friendships, did chemistry come down to sharp banter, curiosity, and easy daily communication?" }
    },
    4: {
      money: { tag: "Home, property & family budget", line: "Did housing, real estate, renovations, or family financial commitments carry heavy weight this cycle?" },
      love: { tag: "Sanctuary & emotional trust", line: "In love, did you want less noise and more real home warmth, privacy, and emotional safety?" }
    },
    5: {
      money: { tag: "Monetizing your own signature", line: "Did you feel pulled to build or earn from a creative project carrying your unmistakable personal stamp?" },
      love: { tag: "Romance, spark & joy", line: "Did passion, dating, magnetic attraction, or bringing joy back into your love life stand out this year?" }
    },
    6: {
      money: { tag: "Results built on daily method", line: "Did career progress rely less on luck and more on tight systems, consistent output, and daily execution?" },
      love: { tag: "Love proven in daily life", line: "In relationships, did actions in everyday life matter far more than grand romantic words?" }
    },
    7: {
      money: { tag: "Growth via partners & contracts", line: "Did key clients, business partnerships, or one-on-one contracts play a decisive role in your income?" },
      love: { tag: "Relationships as the main mirror", line: "Did love take center stage — either deepening a serious bond or forcing clarity on who stays?" }
    },
    8: {
      money: { tag: "Shared money & high-stakes shifts", line: "Did investments, debts, taxes, or shared financial negotiations demand sharp nerve this year?" },
      love: { tag: "All-in depth, zero half-measures", line: "In love, did you experience intense depth or cleanly cut ties with dynamics that lost honesty?" }
    },
    9: {
      money: { tag: "Outgrowing your usual market", line: "Did your usual career lane feel too small, pushing you toward bigger markets, study, or global ties?" },
      love: { tag: "Love with freedom & horizon", line: "Did someone from another city/background — or someone who widens your worldview — pull your attention?" }
    },
    10: {
      money: { tag: "Career leap & public authority", line: "Were promotions, reputation, leadership, or landing bigger clients at the top of your focus this year?" },
      love: { tag: "A partner matching your ambition", line: "In love, did a demanding schedule make you value someone who genuinely respects your drive?" }
    },
    11: {
      money: { tag: "Opportunities through your network", line: "Did key breaks, clients, or income arrive more via referrals, groups, and allies than solo grind?" },
      love: { tag: "Lighter, unconventional love", line: "In love, were you drawn to someone outside your usual type — or needing more friendship and breathing room?" }
    },
    12: {
      money: { tag: "Quiet strategy behind the scenes", line: "In work, did big moves stall publicly while you quietly prepared your next chapter out of sight?" },
      love: { tag: "Emotional healing & privacy", line: "In love, did you protect your privacy and close old emotional chapters before opening up again?" }
    }
  },
  es: {
    1: {
      money: { tag: "Dinero por iniciativa propia", line: "En trabajo y finanzas, ¿las cosas solo avanzaron cuando tomaste el mando y diste la cara?" },
      love: { tag: "Amor sin dejar de ser tú", line: "En el amor, ¿se volvió imposible ceder de más o anularte solo para sostener un vínculo?" }
    },
    2: {
      money: { tag: "Caja, valor y estabilidad primero", line: "¿Ingresos, tarifas, cuentas o construir reserva económica dominaron tus decisiones prácticas este año?" },
      love: { tag: "Amor concreto y estable", line: "En el amor, ¿buscaste seguridad real y hechos concretos, perdiendo paciencia con promesas vacías?" }
    },
    3: {
      money: { tag: "Ingresos por voz, ventas e ideas", line: "¿Reuniones, ventas, comunicación o varios proyectos ágiles en paralelo movieron tu año laboral?" },
      love: { tag: "Química mental y diálogo", line: "En el amor, ¿la atracción pasó por una buena conversación, complicidad mental y ligereza?" }
    },
    4: {
      money: { tag: "Hogar, vivienda y base familiar", line: "¿Decisiones financieras ligadas a casa, inmueble, mudanza o familia pesaron fuerte en este ciclo?" },
      love: { tag: "Refugio y calma íntima", line: "En el amor, ¿preferiste menos ruido externo y más paz, confianza y calidez en casa?" }
    },
    5: {
      money: { tag: "Ganar con tu sello propio", line: "¿Sentiste impulso por monetizar un talento propio o lanzar un proyecto con tu firma personal?" },
      love: { tag: "Romance, chispa y disfrute", line: "¿La pasión, el coqueteo o recuperar la ilusión y el placer cobraron protagonismo este año?" }
    },
    6: {
      money: { tag: "Resultados por método diario", line: "¿Tus logros dependieron menos de la suerte y más de orden, constancia y disciplina operativa?" },
      love: { tag: "Amor demostrado en lo diario", line: "En pareja o vínculos, ¿pesó mucho más quién suma en la rutina real que las palabras bonitas?" }
    },
    7: {
      money: { tag: "Crecimiento vía socios y acuerdos", line: "¿Clientes clave, alianzas o contratos de a dos fueron decisivos para tus resultados económicos?" },
      love: { tag: "El amor como gran espejo", line: "¿Las relaciones estuvieron en primer plano, consolidando un vínculo o exigiendo definir rumbos?" }
    },
    8: {
      money: { tag: "Finanzas compartidas y cierres", line: "¿Inversiones, deudas, impuestos o acuerdos financieros intensos exigieron claridad y mano firme?" },
      love: { tag: "Profundidad sin medias tintas", line: "En el amor, ¿viviste entregas muy intensas o cerraste de raíz vínculos sin verdad?" }
    },
    9: {
      money: { tag: "Mirar más allá de tu mercado", line: "¿Tu entorno habitual quedó pequeño y apuntaste a estudios, viajes o proyectos de mayor escala?" },
      love: { tag: "Amor con horizonte y libertad", line: "¿Te atrajo alguien de otro lugar/cultura o con una visión de vida más libre y amplia?" }
    },
    10: {
      money: { tag: "Salto profesional y autoridad", line: "¿Cargos, reputación, liderazgo o negocios de mayor nivel lideraron tus metas este año?" },
      love: { tag: "Alguien a la altura de tu ritmo", line: "En el amor, ¿valoraste mucho más a quien respeta tu ambición y acompaña tu crecimiento?" }
    },
    11: {
      money: { tag: "Oportunidades gracias a tu red", line: "¿Las mejores puertas, clientes o ingresos llegaron por contactos, grupos e invitaciones más que solo?" },
      love: { tag: "Amor libre y fuera del molde", line: "En el amor, ¿te atrajo alguien fuera de tu patrón habitual o necesitaste más amistad y libertad?" }
    },
    12: {
      money: { tag: "Estrategia en silencio", line: "En el trabajo, ¿varios planes se frenaron afuera mientras madurabas en privado tu próximo giro?" },
      love: { tag: "Sanación y vida privada", line: "En el amor, ¿elegiste resguardar tu intimidad y cerrar ciclos pasados antes de abrirte de nuevo?" }
    }
  },
  fr: {
    1: {
      money: { tag: "Revenus par votre élan propre", line: "Au travail, les résultats n'ont-ils vraiment avancé que lorsque vous avez pris l'initiative seul ?" },
      love: { tag: "Aimer sans vous effacer", line: "En amour, est-il devenu impossible de vous oublier juste pour préserver une relation ?" }
    },
    2: {
      money: { tag: "Trésorerie et valeur au centre", line: "Revenus, tarifs, finances ou sécurité matérielle ont-ils dominé vos choix concrets cette année ?" },
      love: { tag: "Amour concret et fiable", line: "En amour, avez-vous cherché de vraies preuves de stabilité plutôt que de belles promesses ?" }
    },
    3: {
      money: { tag: "Opportunités par la parole", line: "Échanges, ventes, négociations ou plusieurs pistes en parallèle ont-ils dynamisé votre activité ?" },
      love: { tag: "Complicité intellectuelle", line: "Dans vos liens, l'alchimie passait-elle avant tout par le dialogue fluide et la légèreté ?" }
    },
    4: {
      money: { tag: "Logement et socle familial", line: "Des choix financiers liés au logement, à l'immobilier ou à la famille ont-ils pesé cette année ?" },
      love: { tag: "Refuge et confiance intime", line: "En amour, avez-vous privilégié la paix du foyer et la sincérité loin du bruit ?" }
    },
    5: {
      money: { tag: "Créer avec votre signature", line: "Avez-vous eu envie de valoriser un projet personnel ou un talent qui vous ressemble vraiment ?" },
      love: { tag: "Élan du cœur et passion", line: "Romance, séduction, plaisir ou envie de raviver la flamme ont-ils marqué ce cycle ?" }
    },
    6: {
      money: { tag: "Résultats par la méthode", line: "Vos avancées sont-elles venues d'une organisation rigoureuse plutôt que de simples coups de chance ?" },
      love: { tag: "Preuves au quotidien", line: "Dans vos relations, ce qui a compté n'était-il pas surtout le soutien concret de chaque jour ?" }
    },
    7: {
      money: { tag: "Contrats et alliances clés", line: "Clients majeurs, associés ou accords à deux ont-ils pesé lourd dans vos finances ?" },
      love: { tag: "Le couple au premier plan", line: "L'amour a-t-il agi comme un grand miroir, consolidant un lien ou imposant une mise au point ?" }
    },
    8: {
      money: { tag: "Finances partagées intenses", line: "Investissements, dettes ou dossiers financiers sensibles ont-ils exigé beaucoup de sang-froid ?" },
      love: { tag: "Intensité sans demi-mesure", line: "En amour, avez-vous vécu une forte profondeur ou clos net des liens devenus faux ?" }
    },
    9: {
      money: { tag: "Voir plus grand", line: "Votre cadre habituel a-t-il semblé trop étroit face à vos envies d'expansion ou d'international ?" },
      love: { tag: "Amour et liberté d'horizon", line: "Une personne venue d'ailleurs ou partageant un grand désir de liberté vous a-t-elle attiré ?" }
    },
    10: {
      money: { tag: "Cap de carrière et prestige", line: "Poste, autorité professionnelle ou gros contrats ont-ils été votre priorité majeure ?" },
      love: { tag: "Un lien à votre hauteur", line: "En amour, avez-vous davantage admiré quelqu'un qui respecte votre ambition et votre rythme ?" }
    },
    11: {
      money: { tag: "Portes ouvertes par le réseau", line: "Vos meilleures opportunités sont-elles venues de recommandations et contacts plutôt qu'en solo ?" },
      love: { tag: "Amour libre et atypique", line: "En amour, avez-vous été attiré hors de vos schémas habituels ou eu besoin de plus de liberté ?" }
    },
    12: {
      money: { tag: "Préparation en coulisses", line: "Certains projets ont-ils ralenti en apparence pendant que vous mûrissiez discrètement la suite ?" },
      love: { tag: "Apaisement et discrétion", line: "En amour, avez-vous protégé votre vie privée pour clore le passé avant un nouveau départ ?" }
    }
  },
  it: {
    1: {
      money: { tag: "Risultati dalla tua spinta", line: "Nel lavoro, le cose si sono mosse davvero solo quando hai preso tu l'iniziativa in prima persona?" },
      love: { tag: "Amore senza annullarti", line: "In amore è diventato impossibile accontentare gli altri rinunciando a chi sei?" }
    },
    2: {
      money: { tag: "Conti e valore al centro", line: "Entrate, tariffe, risparmi o sicurezza economica hanno guidato le tue scelte pratiche quest'anno?" },
      love: { tag: "Amore solido e concreto", line: "In amore hai cercato stabilità vera e fatti concreti, perdendo pazienza per le parole vuote?" }
    },
    3: {
      money: { tag: "Guadagni tra dialoghi e idee", line: "Incontri, vendite, comunicazione o più progetti in parallelo hanno mosso il tuo lavoro?" },
      love: { tag: "Intesa mentale e dialogo", line: "Nei legami la chimica è passata soprattutto da conversazioni brillanti e leggerezza?" }
    },
    4: {
      money: { tag: "Casa, immobile e famiglia", line: "Spese o scelte economiche legate a casa, traslochi o famiglia hanno pesato molto in questo ciclo?" },
      love: { tag: "Rifugio e pace intima", line: "In amore hai desiderato meno rumore esterno e più fiducia, calore e quiete domestica?" }
    },
    5: {
      money: { tag: "Guadagnare con la tua firma", line: "Hai sentito il desiderio di monetizzare un talento o un progetto creativo davvero tuo?" },
      love: { tag: "Passione, cuore e gioia", line: "Romanticismo, attrazione forte o la voglia di ritrovare entusiasmo hanno segnato quest'anno?" }
    },
    6: {
      money: { tag: "Risultati dal metodo quotidiano", line: "I tuoi traguardi sono dipesi più da ordine, costanza e metodo che dalla semplice fortuna?" },
      love: { tag: "Amore provato ogni giorno", line: "Nelle relazioni ha contato molto di più chi ti sostiene nella vita reale di tutti i giorni?" }
    },
    7: {
      money: { tag: "Crescita via soci e accordi", line: "Clienti chiave, collaborazioni o contratti a due hanno avuto un peso decisivo sulle entrate?" },
      love: { tag: "Relazioni al centro della scena", line: "L'amore è stato il grande specchio dell'anno, consolidando un legame o chiedendo chiarezza?" }
    },
    8: {
      money: { tag: "Risorse condivise e svolte", line: "Investimenti, debiti o trattative finanziarie delicate hanno richiesto lucidità e sangue freddo?" },
      love: { tag: "Profondità senza mezze misure", line: "In amore hai vissuto intensità forte o chiuso nettamente rapporti ormai senza verità?" }
    },
    9: {
      money: { tag: "Ambizione oltre i confini", line: "Il tuo ambiente solito è sembrato stretto spingendoti verso studi, viaggi o mercati più ampi?" },
      love: { tag: "Amore con respiro e libertà", line: "Ti ha attratto qualcuno di lontano o capace di allargare la tua visione della vita?" }
    },
    10: {
      money: { tag: "Salto di carriera e prestigio", line: "Ruolo, reputazione professionale o grandi obiettivi lavorativi sono stati in cima ai pensieri?" },
      love: { tag: "Chi rispetta la tua ambizione", line: "In amore hai apprezzato molto di più chi sostiene la tua crescita e i tuoi ritmi?" }
    },
    11: {
      money: { tag: "Porte aperte dalla rete", line: "Le migliori occasioni o entrate sono arrivate più da contatti, gruppi e inviti che da solo?" },
      love: { tag: "Amore libero e fuori dagli schemi", line: "In amore ti ha attratto qualcuno diverso dal tuo solito tipo o hai cercato più libertà?" }
    },
    12: {
      money: { tag: "Strategia dietro le quinte", line: "Nel lavoro alcuni piani hanno rallentato fuori mentre preparavi in silenzio la prossima svolta?" },
      love: { tag: "Cura emotiva e riservatezza", line: "In amore hai protetto la tua privacy per chiudere il passato prima di riaprirti al nuovo?" }
    }
  }
};

export function getPastHouseDiagnostic(houseId: number, locale: SupportedLocale): PastHouseDiagnostic {
  const safeId = Math.min(12, Math.max(1, Math.trunc(houseId || 1)));
  const trap = (HOUSE_TRAPS[locale] || HOUSE_TRAPS.pt)[safeId];
  const base =
    locale === "pt"
      ? PT_HOUSES[safeId]
      : locale === "en"
        ? EN_HOUSES[safeId]
        : locale === "es" || locale === "fr" || locale === "it"
          ? buildRomanceFallback(safeId, locale)
          : PT_HOUSES[safeId];
  const ml = (HOUSE_MONEY_LOVE[locale] || HOUSE_MONEY_LOVE.pt)[safeId];
  const energySig = base.signals[0];
  const trapQuestion = trap.line.endsWith("?") ? trap.line : `${trap.line.replace(/\.$/, "")}?`;
  const energyQuestion = energySig.line.endsWith("?") ? energySig.line : `${energySig.line.replace(/\.$/, "")}?`;
  const proofQuestions: [PastProofQuestion, PastProofQuestion, PastProofQuestion, PastProofQuestion] = [
    { pillar: "money", tag: ml.money.tag, question: ml.money.line },
    { pillar: "love", tag: ml.love.tag, question: ml.love.line },
    { pillar: "energy", tag: energySig.tag, question: energyQuestion },
    { pillar: "trap", tag: trap.tag, question: trapQuestion }
  ];
  return { ...base, trap, proofQuestions };
}

function buildRomanceFallback(houseId: number, locale: "es" | "fr" | "it"): PastHouseDiagnostic {
  const en = EN_HOUSES[houseId];
  const mapEs: Record<number, PastHouseDiagnostic> = {
    1: {
      summary: "Este ciclo te puso en el centro de tus propias decisiones — menos espacio para complacer y más impulso propio.",
      signals: [
        { tag: "Decisiones firmes", line: "Tuviste que marcar límites claros y dejar de postergar pasos personales clave." },
        { tag: "Cambio de presencia", line: "Tu imagen, energía o forma de presentarte mostró una evolución evidente." },
        { tag: "Autonomía a prueba", line: "El año te empujó a tomar el mando sin esperar aprobación externa." }
      ]
    },
    2: {
      summary: "Desde tu último cumpleaños, finanzas prácticas, valor propio y estabilidad material lideraron tus prioridades.",
      signals: [
        { tag: "Foco en resultados", line: "Ingresos, precios o reservas económicas exigieron decisiones concretas." },
        { tag: "Fugas detectadas", line: "Viste con claridad dónde se escapaba dinero o dónde faltaba cobrar tu valor real." },
        { tag: "Base material", line: "El ciclo premió acciones financieras sólidas por encima de promesas teóricas." }
      ]
    },
    3: {
      summary: "Tu año se aceleró alrededor de conversaciones, ventas, aprendizajes rápidos y movimiento constante.",
      signals: [
        { tag: "Acuerdos y voz", line: "Reuniones, propuestas y negociaciones ocuparon gran parte de tu agenda." },
        { tag: "Ritmo mental ágil", line: "Incorporaste ideas nuevas, cursos o proyectos ágiles en paralelo." },
        { tag: "Movimiento continuo", line: "Viajes cortos e intercambios rápidos marcaron el pulso de estos meses." }
      ]
    },
    4: {
      summary: "La energía se volvió hacia adentro: hogar, familia, raíces emocionales y necesidad de piso firme.",
      signals: [
        { tag: "Casa y vivienda", line: "Temas de mudanza, inmueble, reformas o bienestar doméstico cobraron peso real." },
        { tag: "Vínculos familiares", line: "La familia y tu base emocional pidieron mayor presencia y cuidado." },
        { tag: "Refugio y calma", line: "El ruido externo pesó más y valoraste proteger tu paz en casa." }
      ]
    },
    5: {
      summary: "Este año abrió espacio para el brillo personal, el romance, el disfrute y proyectos con tu sello propio.",
      signals: [
        { tag: "Creación auténtica", line: "Sentiste impulso real por expresarte y mostrar algo con tu firma personal." },
        { tag: "Romance y vitalidad", line: "La pasión, el ocio o los afectos cercanos destacaron fuera de la rutina." },
        { tag: "Entusiasmo motor", line: "Cuando pusiste ilusión genuina en algo, los resultados fluyeron mucho mejor." }
      ]
    },
    6: {
      summary: "Fue un ciclo práctico enfocado en salud, hábitos diarios, método de trabajo y orden real en la agenda.",
      signals: [
        { tag: "El cuerpo habló claro", line: "Descanso, entrenamiento o energía física mostraron exactamente qué ajustar." },
        { tag: "Carga operativa", line: "Tu rutina laboral exigió disciplina, método y mejor gestión de tiempos." },
        { tag: "Constancia clave", line: "Pequeños hábitos diarios cambiaron enseguida tu claridad y rendimiento." }
      ]
    },
    7: {
      summary: "Las decisiones clave pasaron por el otro — ya sea en pareja, sociedades comerciales o acuerdos serios.",
      signals: [
        { tag: "Espejo en vínculos", line: "Tus relaciones mostraron con nitidez dónde había equilibrio o desgaste." },
        { tag: "Alianzas y contratos", line: "Avanzar implicó negociar de a dos y sumar fuerzas estratégicas." },
        { tag: "Filtro relacional", line: "Viste claramente quién camina a tu ritmo y qué acuerdos merecen seguir." }
      ]
    },
    8: {
      summary: "Un ciclo intenso de cierre y limpieza: etapas vencidas terminaron para darte mayor lucidez y autonomía.",
      signals: [
        { tag: "Cierres necesarios", line: "Dinámicas o compromisos agotados llegaron a un punto final claro." },
        { tag: "Recursos compartidos", line: "Finanzas conjuntas, inversiones o deudas pidieron mano firme y claridad." },
        { tag: "Renovación real", line: "Saliste de situaciones exigentes con mucha más fuerza interior." }
      ]
    },
    9: {
      summary: "Tu horizonte se amplió: la rutina conocida quedó pequeña y creció el deseo de viajar, estudiar o expandir.",
      signals: [
        { tag: "Fuera de la burbuja", line: "Sentiste que tu entorno habitual ya no alcanzaba para tus nuevos planes." },
        { tag: "Viajes o estudios", line: "Viajes importantes, contactos internacionales o formación superior marcaron el año." },
        { tag: "Visión más amplia", line: "Tu perspectiva de futuro ganó escala, sentido y libertad." }
      ]
    },
    10: {
      summary: "Carrera, reputación y liderazgo estuvieron en primer plano, con mayor exposición y exigencia profesional.",
      signals: [
        { tag: "Más visibilidad", line: "Tu trabajo ganó foco público, elevando la responsabilidad y expectativas." },
        { tag: "Hito profesional", line: "Definiciones de cargo, marca personal o metas grandes marcaron estos meses." },
        { tag: "Autoridad ganada", line: "La constancia y postura impactaron directamente en el respeto recibido." }
      ]
    },
    11: {
      summary: "Desde tu último cumpleaños, el impulso llegó en red: contactos estratégicos, grupos, amigos e invitaciones.",
      signals: [
        { tag: "Puertas por contactos", line: "Oportunidades clave llegaron gracias a recomendaciones, invitaciones o alianzas." },
        { tag: "Fuerza colectiva", line: "Tus proyectos crecieron mucho más al integrarte en redes, eventos o comunidad." },
        { tag: "Círculo renovado", line: "Personas afines entraron en tu órbita mientras relaciones vacías quedaron atrás." }
      ]
    },
    12: {
      summary: "Ciclo de pausa estratégica y preparación silenciosa: menos exposición y mucha mayor escucha intuitiva.",
      signals: [
        { tag: "Detox de ruido", line: "Necesitaste bajar revoluciones, cuidarte y proteger tu energía mental." },
        { tag: "Intuición afinada", line: "Tu percepción sutil anticipó escenarios antes de que fueran evidentes." },
        { tag: "Gestación privada", line: "Ideas importantes maduraron en reserva antes de salir a la luz." }
      ]
    }
  };
  if (locale === "es") return mapEs[houseId];

  const mapFr: Record<number, PastHouseDiagnostic> = {
    1: {
      summary: "Ce cycle vous a replacé au centre de vos décisions, avec l'élan d'assumer votre propre direction.",
      signals: [
        { tag: "Décisions affirmées", line: "Vous avez dû poser des limites plus nettes et arrêter d'ajourner vos choix." },
        { tag: "Élan personnel", line: "Votre présence, votre image ou votre posture ont connu une évolution visible." },
        { tag: "Autonomie renforcée", line: "L'année vous a poussé à agir par vous-même sans attendre d'aval." }
      ]
    },
    2: {
      summary: "Les finances concrètes, la valeur personnelle et la sécurité matérielle ont guidé vos choix quotidiens.",
      signals: [
        { tag: "Cap sur les revenus", line: "Vos tarifs, revenus ou réserves ont demandé une attention directe et pragmatique." },
        { tag: "Fuites identifiées", line: "Vous avez vu clairement où votre argent ou votre temps se dispersaient." },
        { tag: "Construction solide", line: "Le cycle a récompensé les actions concrètes bien plus que la théorie." }
      ]
    },
    3: {
      summary: "Votre année s'est accélérée autour des échanges, ventes, apprentissages rapides et déplacements.",
      signals: [
        { tag: "Négociations actives", line: "Réunions, accords et communication ont occupé le cœur de votre rythme." },
        { tag: "Vivacité d'esprit", line: "Vous avez absorbé de nouvelles idées et géré plusieurs pistes en parallèle." },
        { tag: "Mouvement constant", line: "Courts trajets et échanges quotidiens ont rythmé ces douze mois." }
      ]
    },
    4: {
      summary: "L'attention s'est tournée vers l'intérieur : foyer, famille, racines et besoin d'un socle serein.",
      signals: [
        { tag: "Logement et foyer", line: "Déménagement, immobilier ou aménagement du chez-soi ont pris une place réelle." },
        { tag: "Liens familiaux", line: "Les affaires de famille et vos repères intimes ont demandé de la présence." },
        { tag: "Besoin de calme", line: "Vous avez privilégié votre tranquillité loin du bruit inutile." }
      ]
    },
    5: {
      summary: "Ce cycle a ouvert la voie à l'expression personnelle, au cœur, aux loisirs et aux créations libres.",
      signals: [
        { tag: "Élan créatif", line: "Vous avez ressenti le besoin de signer des projets qui vous ressemblent." },
        { tag: "Romance et légèreté", line: "Passions, rencontres ou plaisirs de vie ont pris davantage de place." },
        { tag: "Joie motrice", line: "Tout ce qui suscitait un vrai enthousiasme avançait deux fois plus vite." }
      ]
    },
    6: {
      summary: "Une année concrète axée sur la santé, la méthode quotidienne et l'organisation durable du travail.",
      signals: [
        { tag: "Signaux du corps", line: "Sommeil, forme physique ou stress ont dicté les ajustements prioritaires." },
        { tag: "Organisation précise", line: "La rigueur de votre agenda a fait toute la différence dans vos résultats." },
        { tag: "Habitudes durables", line: "De petits réglages quotidiens ont transformé votre niveau d'énergie." }
      ]
    },
    7: {
      summary: "Les tournants majeurs sont passés par le lien à l'autre : couple, associés ou accords sérieux.",
      signals: [
        { tag: "Effet miroir", line: "Vos relations clés ont révélé ce qui était équilibré ou à réajuster." },
        { tag: "Contrats et duo", line: "Avancer a demandé des engagements communs et des alliances complémentaires." },
        { tag: "Choix d'alliés", line: "Vous savez désormais exactement qui avance au même rythme que vous." }
      ]
    },
    8: {
      summary: "Un cycle de nettoyage profond : des chapitres usés se sont clos pour libérer votre autonomie.",
      signals: [
        { tag: "Fins de cycle claires", line: "Certaines habitudes ou engagements arrivés à terme ont pris fin." },
        { tag: "Ressources partagées", line: "Finances communes, investissements ou enjeux sensibles ont exigé du sang-froid." },
        { tag: "Force retrouvée", line: "Vous ressortez plus lucide et plus solide après ces passages intenses." }
      ]
    },
    9: {
      summary: "Votre année a élargi l'horizon : la routine habituelle semblait trop étroite face à vos ambitions.",
      signals: [
        { tag: "Envie d'ailleurs", line: "Le cadre familier paraissait trop petit pour vos nouvelles perspectives." },
        { tag: "Voyages ou études", line: "Déplacements marquants, horizons internationaux ou formations ont compté." },
        { tag: "Vision agrandie", line: "Vos projets à moyen terme ont gagné en ampleur et en liberté." }
      ]
    },
    10: {
      summary: "Carrière, réputation et responsabilités ont été sous les projecteurs, avec de vrais enjeux d'ascension.",
      signals: [
        { tag: "Visibilité accrue", line: "Votre travail a été observé de près, avec davantage de responsabilités." },
        { tag: "Cap professionnel", line: "Évolution de poste, autorité de marque ou tournant de carrière ont marqué l'année." },
        { tag: "Crédit mérité", line: "Votre constance a directement renforcé la reconnaissance obtenue." }
      ]
    },
    11: {
      summary: "Votre élan est passé par le collectif : recommandations, amis précieux, réseaux et projets partagés.",
      signals: [
        { tag: "Portes ouvertes par le réseau", line: "De vraies opportunités sont venues d'invitations ou de contacts, pas seulement en solo." },
        { tag: "Rayonnement en groupe", line: "Vos idées ont mieux circulé via communautés, événements ou sphère digitale." },
        { tag: "Tri dans l'entourage", line: "De nouveaux alliés se sont rapprochés tandis que des liens fades s'éloignaient." }
      ]
    },
    12: {
      summary: "Cycle de recul stratégique et de maturation calme : moins d'exposition, plus d'intuition juste.",
      signals: [
        { tag: "Besoin de retrait", line: "Vous avez ressenti le besoin de ralentir et de préserver votre espace mental." },
        { tag: "Intuition fine", line: "Vos pressentiments calmes ont souvent vu juste avant les preuves concrètes." },
        { tag: "Préparation discrète", line: "Vos prochains grands élans ont mûri à l'abri des regards." }
      ]
    }
  };
  if (locale === "fr") return mapFr[houseId];

  const mapIt: Record<number, PastHouseDiagnostic> = {
    1: {
      summary: "Questo ciclo ti ha rimesso al centro delle tue decisioni, spingendoti a scegliere in prima persona.",
      signals: [
        { tag: "Scelte ferme", line: "Hai dovuto mettere confini più chiari e smettere di rimandare passi personali." },
        { tag: "Cambio di presenza", line: "Immagine, energia o modo di esporti hanno mostrato un cambio evidente." },
        { tag: "Autonomia concreta", line: "L'anno ti ha chiesto di prendere il timone senza cercare conferme esterne." }
      ]
    },
    2: {
      summary: "Finanze pratiche, valore personale e sicurezza materiale hanno guidato i pensieri e le scelte quotidiane.",
      signals: [
        { tag: "Attenzione ai numeri", line: "Entrate, tariffe o risparmi hanno richiesto decisioni concrete e dirette." },
        { tag: "Stop alle dispersioni", line: "Hai visto chiaramente dove uscivano risorse o dove serviva più valore." },
        { tag: "Costruzione reale", line: "Il ciclo ha premiato azioni tangibili più di semplici intenzioni." }
      ]
    },
    3: {
      summary: "L'anno ha accelerato tra dialoghi, trattative, apprendimenti rapidi e spostamenti frequenti.",
      signals: [
        { tag: "Accordi e parola", line: "Incontri, proposte e comunicazioni hanno assorbito gran parte dell'energia." },
        { tag: "Mente veloce", line: "Hai imparato in fretta, gestito più fronti e sbloccato nuove idee." },
        { tag: "Ritmo dinamico", line: "Spostamenti brevi e contatti continui hanno dato il tempo ai mesi." }
      ]
    },
    4: {
      summary: "L'attenzione si è rivolta dentro: casa, famiglia, radici emotive e bisogno di terreno solido.",
      signals: [
        { tag: "Casa e spazi", line: "Traslochi, immobili o miglioramenti domestici hanno assunto peso reale." },
        { tag: "Legami familiari", line: "Famiglia e affetti intimi hanno richiesto presenza e ascolto autentico." },
        { tag: "Bisogno di quiete", line: "Hai preferito proteggere la pace domestica rispetto al rumore esterno." }
      ]
    },
    5: {
      summary: "Il ciclo ha aperto spazio a espressione personale, romanticismo, piacere e progetti con la tua firma.",
      signals: [
        { tag: "Voce creativa", line: "Hai sentito il desiderio di dare forma a qualcosa di autentico e tuo." },
        { tag: "Cuore e leggerezza", line: "Passioni, incontri o momenti di gioia hanno bilanciato i doveri." },
        { tag: "Slancio vitale", line: "Dove hai messo entusiasmo vero, i risultati sono arrivati molto prima." }
      ]
    },
    6: {
      summary: "Un anno concreto centrato su corpo, salute, routine quotidiana e metodo di lavoro sostenibile.",
      signals: [
        { tag: "Ascolto del corpo", line: "Sonno, forma fisica o stress hanno mostrato subito cosa riequilibrare." },
        { tag: "Ordine operativo", line: "Metodo, scadenze e organizzazione hanno fatto la differenza nel lavoro." },
        { tag: "Abitudini chiave", line: "Piccoli gesti costanti hanno trasformato energia e produttività." }
      ]
    },
    7: {
      summary: "Le scelte principali sono passate dall'altro: coppia, soci o alleanze strategiche di peso.",
      signals: [
        { tag: "Specchio nei legami", line: "Le relazioni hanno mostrato chiaramente dove c'era reciprocità o squilibrio." },
        { tag: "Accordi a due", line: "I passi più grandi hanno coinvolto collaborazioni, patti o vita di coppia." },
        { tag: "Scelta dei compagni", line: "Hai capito con lucidità chi cammina al tuo passo e chi no." }
      ]
    },
    8: {
      summary: "Un ciclo profondo di chiusura e rinascita: fasi concluse hanno lasciato spazio a nuova autonomia.",
      signals: [
        { tag: "Chiusure nette", line: "Situazioni o impegni ormai superati hanno chiesto un punto fermo." },
        { tag: "Risorse condivise", line: "Finanze in comune, investimenti o trattative delicate hanno chiesto lucidità." },
        { tag: "Nuova forza", line: "Ne sei uscito più solido, centrato e difficile da destabilizzare." }
      ]
    },
    9: {
      summary: "L'orizzonte si è allargato: la routine solita sembrava stretta rispetto al desiderio di mondo nuovo.",
      signals: [
        { tag: "Fuori dagli schemi", line: "L'ambiente abituale risultava stretto per le idee che stavi maturando." },
        { tag: "Viaggi e studio", line: "Viaggi significativi, contatti esteri o studi avanzati hanno segnato l'anno." },
        { tag: "Prospettiva ampia", line: "I tuoi piani a medio termine hanno guadagnato respiro e libertà." }
      ]
    },
    10: {
      summary: "Carriera, reputazione e responsabilità sono salite in primo piano con vera visibilità professionale.",
      signals: [
        { tag: "Più esposizione", line: "Il tuo nome e il tuo lavoro hanno attirato maggiore attenzione e aspettative." },
        { tag: "Svolta professionale", line: "Scelte di ruolo, autorevolezza o crescita del brand hanno segnato il ciclo." },
        { tag: "Risultati riconosciuti", line: "Costanza e postura hanno inciso direttamente sulla stima conquistata." }
      ]
    },
    11: {
      summary: "La spinta è arrivata attraverso la rete: contatti giusti, amicizie, inviti e progetti condivisi.",
      signals: [
        { tag: "Porte aperte dalle persone", line: "Occasioni decisive sono nate da passaparola, inviti o conoscenze strategiche." },
        { tag: "Forza del gruppo", line: "Idee e progetti sono circolati meglio dentro community, eventi o canali digitali." },
        { tag: "Selezione sociale", line: "Nuovi alleati affini sono entrati mentre legami sterili si sono allontanati." }
      ]
    },
    12: {
      summary: "Ciclo di pausa strategica e preparazione silenziosa: meno rumore esterno e intuito molto lucido.",
      signals: [
        { tag: "Bisogno di respiro", line: "Hai sentito la necessità concreta di rallentare e proteggere la mente." },
        { tag: "Intuizione precisa", line: "Segnali interiori e percezioni sottili hanno anticipato i fatti concreti." },
        { tag: "Progetti in riserbo", line: "Le tue prossime mosse importanti sono maturate lontano dai riflettori." }
      ]
    }
  };
  return locale === "it" ? mapIt[houseId] : en;
}
