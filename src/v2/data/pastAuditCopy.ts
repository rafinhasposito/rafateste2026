import type { SupportedLocale } from "@/lib/i18n";

export interface PastHouseSignal {
  tag: string;
  line: string;
}

export interface PastHouseDiagnostic {
  summary: string;
  signals: [PastHouseSignal, PastHouseSignal, PastHouseSignal];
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
}

export const PAST_AUDIT_UI: Record<SupportedLocale, PastAuditUiLocale> = {
  pt: {
    heroProofNote: "Prova reversa em 30 segundos · Use seus dados reais e veja se o cálculo bate com o que você viveu.",
    lanyardHint: "Arraste ou toque no crachá para girar ↔",
    checkEyebrow: "✦ ISSO BATEU COM O QUE VOCÊ VIVEU NA CASA {code}?",
    checkPrompt: "Toque nos sinais que realmente apareceram no seu último ano:",
    matchedCount: "{count} de 3 sinais confirmados neste ciclo",
    matchedAllNote: "✓ Prova confirmada na prática: a geografia do seu último aniversário explica exatamente o ritmo deste ano. Em {nextYear}, você pode escolher essa energia de propósito.",
    diagSummaryTemplate: "Ao passar seu aniversário de {year} em {city}, seu mapa ativou a Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ SEU PRÓXIMO ANIVERSÁRIO ({year}) · NÃO DEIXE NO PILOTO AUTOMÁTICO",
    bridgeBody: "Se a Casa {code} explica o que você viveu desde {city}, pense no impacto de escolher de propósito qual Casa abrir em {year}."
  },
  es: {
    heroProofNote: "Prueba real en 30 segundos · Usa tus datos reales y comprueba si coincide con lo que viviste.",
    lanyardHint: "Arrastra o toca la credencial para girar ↔",
    checkEyebrow: "✦ ¿ESTO COINCIDE CON LO QUE VIVISTE EN LA CASA {code}?",
    checkPrompt: "Toca las señales que realmente aparecieron en tu último año:",
    matchedCount: "{count} de 3 señales confirmadas en este ciclo",
    matchedAllNote: "✓ Prueba confirmada en la práctica: la geografía de tu último cumpleaños explica el ritmo de este año. En {nextYear}, elige tu energía a propósito.",
    diagSummaryTemplate: "Al pasar tu cumpleaños de {year} en {city}, tu mapa activó la Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ TU PRÓXIMO CUMPLEAÑOS ({year}) · ELECCIÓN CONSCIENTE",
    bridgeBody: "Si la Casa {code} explica lo que viviste desde {city}, imagina elegir a propósito qué Casa activar en {year}."
  },
  en: {
    heroProofNote: "30-second reverse proof · Enter your real data and check if this matches your actual year.",
    lanyardHint: "Drag or tap the pass to flip 360° ↔",
    checkEyebrow: "✦ DID THIS SHOW UP IN YOUR HOUSE {code} YEAR?",
    checkPrompt: "Tap the signals that actually happened over the past 12 months:",
    matchedCount: "{count} of 3 real-life signals confirmed",
    matchedAllNote: "✓ Real-world proof confirmed: your last birthday's coordinates explain this year's focus. For {nextYear}, pick the cycle you actually want.",
    diagSummaryTemplate: "Spending your {year} birthday in {city} activated House {code} ({cover}). {summary}",
    bridgeTitle: "✦ YOUR NEXT BIRTHDAY ({year}) · CHOOSE ON PURPOSE",
    bridgeBody: "If House {code} matches what you lived after {city}, don't leave {year} to chance — pick which House you want to open next."
  },
  fr: {
    heroProofNote: "Preuve réelle en 30 secondes · Vérifiez si le calcul correspond exactement à votre année vécue.",
    lanyardHint: "Glissez ou touchez le badge pour le retourner ↔",
    checkEyebrow: "✦ CELA CORRESPOND-IL À VOTRE ANNÉE EN MAISON {code} ?",
    checkPrompt: "Cochez les signes que vous avez réellement vécus depuis votre dernier anniversaire :",
    matchedCount: "{count} sur 3 signes confirmés dans ce cycle",
    matchedAllNote: "✓ Preuve confirmée : le lieu de votre dernier anniversaire explique le rythme de cette année. Pour {nextYear}, choisissez votre prochain chapitre.",
    diagSummaryTemplate: "En fêtant votre anniversaire {year} à {city}, vous avez activé la Maison {code} ({cover}). {summary}",
    bridgeTitle: "✦ VOTRE PROCHAIN ANNIVERSAIRE ({year}) · CHOIX CONSCIENT",
    bridgeBody: "Si la Maison {code} reflète ce que vous avez vécu depuis {city}, ne laissez pas {year} au hasard."
  },
  it: {
    heroProofNote: "Prova reale in 30 secondi · Verifica subito se il calcolo rispecchia ciò che hai vissuto.",
    lanyardHint: "Trascina o tocca il pass per girarlo ↔",
    checkEyebrow: "✦ QUESTO RISPECCHIA CIÒ CHE HAI VISSUTO IN CASA {code}?",
    checkPrompt: "Tocca i segnali che si sono davvero manifestati nel tuo ultimo anno:",
    matchedCount: "{count} su 3 segnali confermati in questo ciclo",
    matchedAllNote: "✓ Prova reale confermata: le coordinate del tuo ultimo compleanno spiegano il ritmo di quest'anno. Nel {nextYear} scegli tu il focus.",
    diagSummaryTemplate: "Trascorrendo il compleanno {year} a {city}, hai attivato la Casa {code} ({cover}). {summary}",
    bridgeTitle: "✦ IL TUO PROSSIMO COMPLEANNO ({year}) · SCELTA CONSAPEVOLE",
    bridgeBody: "Se la Casa {code} racconta davvero il tuo anno da {city}, non lasciare il {year} al caso."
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

export function getPastHouseDiagnostic(houseId: number, locale: SupportedLocale): PastHouseDiagnostic {
  const safeId = Math.min(12, Math.max(1, Math.trunc(houseId || 1)));
  if (locale === "pt") return PT_HOUSES[safeId];
  // English / Romance localized bridges reuse clear past diagnostic copy cleanly
  if (locale === "en") return EN_HOUSES[safeId];
  return locale === "es" || locale === "fr" || locale === "it" ? buildRomanceFallback(safeId, locale) : PT_HOUSES[safeId];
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
