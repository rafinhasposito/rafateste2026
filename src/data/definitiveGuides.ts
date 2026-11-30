export interface DefinitiveMonthItem {
  month: number;
  title: string;
  phase: 1 | 2 | 3;
  action: string;
  attention: string;
}

export interface DefinitiveGenderProfile {
  id: "mulher" | "homem" | "lgbtqia" | "neutro";
  label: string;
  love: string;
  work: string;
  alert: string;
}

export interface DefinitiveArchetype {
  name: string;
  subtitle: string;
  description: string;
}

export interface DefinitiveElementRow {
  element: "Fogo" | "Terra" | "Ar" | "Água";
  signs: string;
  style: string;
  opportunity: string;
}

export interface DefinitiveHouseGuide {
  houseId: number;
  latinTitle: string;
  vedicTitle: string;
  intro: string;
  codeSummary: string[];
  structuralMatrix: Array<{ dimension: string; manifestation: string; impact: string }>;
  dailyLife: {
    trabalho: string;
    dinheiro: string;
    amor: string;
  };
  phasesMeta: Array<{ phase: 1 | 2 | 3; title: string; range: string; summary: string }>;
  months: DefinitiveMonthItem[];
  genderProfiles: DefinitiveGenderProfile[];
  archetypes: DefinitiveArchetype[];
  elementsCompass: DefinitiveElementRow[];
  superpositions: Array<{ natalHouse: string; effect: string }>;
  activationSigns: Array<{ title: string; text: string }>;
  ritual24hSteps: Array<{ step: string; title: string; text: string }>;
  mantra: string;
  blindSpots: Array<{ title: string; text: string }>;
  shieldProtocol: Array<{ title: string; text: string }>;
  readings: Array<{ author: string; title: string; note: string }>;
}

export const DEFINITIVE_GUIDES: Partial<Record<number, DefinitiveHouseGuide>> = {
  11: {
    houseId: 11,
    latinTitle: "Bonus Daemon · Casa da Boa Fortuna",
    vedicTitle: "Labha Bhava · Casa dos Ganhos",
    intro:
      "Quando a Revolução Solar enfatiza a Décima Primeira Casa, você ingressa em um ciclo governado pela força das alianças, pela frutificação da carreira e por projetos de longo prazo que ganham escala através das conexões certas.",
    codeSummary: [
      "A tradição clássica chamou a Casa 11 de Bonus Daemon (Boa Fortuna): ela estabiliza e colhe os frutos do esforço da Casa 10 através de ajudas visíveis e invisíveis.",
      "Na astrologia védica, é Labha Bhava (Casa dos Ganhos — a 2ª casa a partir da 10ª): bônus, lucros, contratos por indicação, receitas recorrentes e aportes de parceiros.",
      "No eixo 5–11, a Casa 5 é o artista no palco; a Casa 11 é a comunidade e a egrégora que acolhem, escalam e sustentam a sua criação."
    ],
    structuralMatrix: [
      {
        dimension: "Círculo Social & Tribos",
        manifestation: "Participação em grupos, associações, federações e comunidades de interesse compartilhado.",
        impact: "Ampliação dos canais de circulação de projetos e dissolução do isolamento operacional."
      },
      {
        dimension: "Labha Bhava (Ganhos)",
        manifestation: "Monetização decorrente da reputação profissional e frutos indiretos da carreira.",
        impact: "Entradas financeiras facilitadas por indicações, contratos corporativos e parcerias."
      },
      {
        dimension: "Projetos de Futuro",
        manifestation: "Desenho de metas de médio e longo prazo que extrapolam o ciclo anual imediato.",
        impact: "Construção de alicerces para empreendimentos com desdobramentos plurianuais."
      },
      {
        dimension: "Patronagem & Protetores",
        manifestation: "Presença de mentores, patrocinadores, investidores-anjo e figuras influentes de suporte.",
        impact: "Acesso a portas fechadas no mercado através da chancela e do aval de aliados de peso."
      },
      {
        dimension: "Consciência Coletiva",
        manifestation: "Engajamento em causas sociais, redes digitais abertas e plataformas colaborativas.",
        impact: "Escalabilidade digital e ressonância com públicos que compartilham dos mesmos ideais."
      }
    ],
    dailyLife: {
      trabalho:
        "A progressão profissional deixa de depender só de horas na mesa e passa a vir do reconhecimento entre pares e circulação em ambientes estratégicos — painéis, comitês, comunidades, eventos e escala digital. O networking não substitui a competência técnica, mas faz a competência circular no mercado.",
      dinheiro:
        "As oportunidades chegam pela via relacional: indicações espontâneas, afiliados, coproduções, investidores privados e contratos com associações. Os projetos desenhados neste ano criam renda recorrente que ultrapassa os 12 meses. Seu patrimônio acompanha a qualidade da confiança cultivada na sua rede.",
      amor:
        "Tônica de companheirismo, liberdade e afinidade mental. Para solteiros, romances promissores nascem em círculos sociais preexistentes, cursos e eventos. Para casais, o ano pede projetos futuros em comum e espaço saudável para amizades e vida social independente."
    },
    phasesMeta: [
      {
        phase: 1,
        title: "Diagnóstico e Organização da Rede",
        range: "Meses 1 a 3",
        summary: "Alinhar expectativas, limpar interferências do passado e preparar os projetos que serão apresentados aos aliados."
      },
      {
        phase: 2,
        title: "Extroversão Máxima e Alianças",
        range: "Meses 4 a 8",
        summary: "Ápice de circulação externa, visibilidade em comunidades, parcerias formais e acesso a padrinhos."
      },
      {
        phase: 3,
        title: "Escala, Monetização e Transição",
        range: "Meses 9 a 12",
        summary: "Colheita dos ganhos de Labha Bhava, delegação operacional, celebração da rede e balanço crítico."
      }
    ],
    months: [
      {
        month: 1,
        phase: 1,
        title: "Marco Inicial e Alinhamento de Metas",
        action: "Redigir as 3 metas centrais dos próximos 12 meses e listar 3 pessoas, mentores ou organizações que já conquistaram cada objetivo.",
        attention: "Evitar executar o plano de forma isolada e secreta. A Casa 11 demanda socialização precoce das aspirações."
      },
      {
        month: 2,
        phase: 1,
        title: "Faxina Saudável e Filtro Social",
        action: "Revisar redes sociais, grupos e círculos de convivência para priorizar ambientes de troca construtiva e silenciar ruídos que consomem atenção.",
        attention: "Não confrontar agressivamente quem se afasta; o descarte é silencioso e elegante para abrir espaço à reciprocidade."
      },
      {
        month: 3,
        phase: 1,
        title: "Validação Experimental",
        action: "Apresentar rascunhos de novos projetos para um grupo restrito de aliados leais e incorporar feedbacks técnicos antes de lançar ao grande público.",
        attention: "Não desanimar se os resultados financeiros ainda forem discretos — o 1º trimestre é de enraizamento social."
      },
      {
        month: 4,
        phase: 2,
        title: "Quebra do Isolamento e Circulação",
        action: "Aceitar convites para eventos, fóruns, jantares profissionais e inaugurações; retomar conversas com antigos colegas influentes.",
        attention: "Equilibre o trabalho remoto com encontros presenciais periódicos — neste ciclo, boas parcerias nascem no olho no olho."
      },
      {
        month: 5,
        phase: 2,
        title: "Formalização de Parcerias",
        action: "Estruturar propostas formais de ganha-ganha: coproduções, comissões mútuas, lives colaborativas e pacotes conjuntos.",
        attention: "Registrar combinados por escrito — o entusiasmo com amizades não pode turvar detalhes contratuais."
      },
      {
        month: 6,
        phase: 2,
        title: "Escala em Comunidades",
        action: "Falar para grupos maiores: entrevistas, podcasts, artigos em portais de terceiros, encontros virtuais ou moderação ativa no seu nicho.",
        attention: "Não tentar agradar audiências genéricas; foque exclusivamente na sua tribo."
      },
      {
        month: 7,
        phase: 2,
        title: "Ponto de Virada Comercial",
        action: "Colocar as propostas comerciais estruturadas na mesa dos contatos aquecidos no 1º semestre — as conexões estão prontas para converter.",
        attention: "Descartar promessas vazias de quem fala muito mas hesita na hora de assinar ou pagar."
      },
      {
        month: 8,
        phase: 2,
        title: "Acesso aos Padrinhos",
        action: "Buscar chancela de autoridades seniores: cartas de recomendação, prefácios, depoimentos públicos ou introduções a clientes maiores.",
        attention: "Manter postura de igualdade profissional; figuras poderosas valorizam competência objetiva, não bajulação."
      },
      {
        month: 9,
        phase: 3,
        title: "A Colheita de Ganhos da Carreira",
        action: "Consolidar recebimentos de contratos em parceria e indicações da rede — pico de rentabilidade relacional do ano.",
        attention: "Praticar generosidade imediata: pagar comissões pontualmente e recompensar quem abriu portas."
      },
      {
        month: 10,
        phase: 3,
        title: "Delegação e Desafogamento",
        action: "Contratar assistentes, parceiros operacionais ou automações para absorver a rotina gerada pelo aumento de demanda.",
        attention: "Não reter tarefas mecânicas por perfeccionismo — seu papel é articular, conectar e pensar estrategicamente."
      },
      {
        month: 11,
        phase: 3,
        title: "Celebração e Reconhecimento",
        action: "Promover jantares de agradecimento e homenagear clientes leais e parceiros estratégicos, fortalecendo a memória afetiva da rede.",
        attention: "Manter a comunicação ativa para que os laços não se dissolvam no fim do ciclo."
      },
      {
        month: 12,
        phase: 3,
        title: "Balanço Crítico e Descompressão",
        action: "Avaliar com rigor quais projetos conjuntos deram fruto real e começar o planejamento geográfico da próxima Revolução Solar.",
        attention: "Aceitar com maturidade o encerramento natural de grupos que cumpriram seu papel neste ano."
      }
    ],
    genderProfiles: [
      {
        id: "mulher",
        label: "Mulher",
        love: "O afeto floresce em ambientes de causa compartilhada e redes profissionais com plena autonomia e respeito à sua trajetória intelectual.",
        work: "Alianças horizontais e redes de apoio com outras mulheres influentes — comunidades femininas de negócios, coletivos e mentoria.",
        alert: "Evitar virar cuidadora emocional ou organizadora não remunerada das demandas de grupos; proteja seu descanso."
      },
      {
        id: "homem",
        label: "Homem",
        love: "O relacionamento se fortalece com sonhos futuros compartilhados e participação conjunta em eventos culturais, trocando controle por companheirismo.",
        work: "A rede cresce quando atua como facilitador e conector generoso, apoiando o sucesso dos pares em vez de disputar liderança autocrática.",
        alert: "Evitar promessas públicas de apoio sem tempo real para cumprir — proteja sua credibilidade."
      },
      {
        id: "lgbtqia",
        label: "LGBTQIA+",
        love: "Oportunidades afetivas genuínas surgem em espaços de pertencimento seguro, onde sua identidade é acolhida com naturalidade e orgulho.",
        work: "Redes inclusivas e ecossistemas de diversidade geram lealdade duradoura, proteção mútua e acesso a novos mercados.",
        alert: "Filtrar quem oferece apoio prático real em crises versus quem mantém apenas afinidade performática."
      },
      {
        id: "neutro",
        label: "Neutro / Não-Binário",
        love: "Conexões baseadas em cumplicidade intelectual, liberdade de expressão da subjetividade e quebra de roteiros convencionais.",
        work: "Facilidade para atuar como ponte entre disciplinas em projetos colaborativos, tecnologia e movimentos disruptivos.",
        alert: "Não trocar amizades profundas e rede real de segurança emocional por volume superficial de contatos."
      }
    ],
    archetypes: [
      {
        name: "Prometeu",
        subtitle: "O Portador do Fogo & Visão de Futuro",
        description: "Desafia métodos ultrapassados para entregar inovação e autonomia à comunidade — pensar 10 anos à frente."
      },
      {
        name: "O Tecelão de Redes",
        subtitle: "O Superconector de Mundos",
        description: "Ponte invisível que une talentos complementares sem cobrar nada na hora, gerando prosperidade para todo o ecossistema."
      },
      {
        name: "O Mecenas",
        subtitle: "Protetor Institucional & Chancela",
        description: "Fornece ou atrai recursos, abrigo e legitimidade para projetos emergentes, consolidando autoridade no mercado."
      },
      {
        name: "Assembleia dos Iguais",
        subtitle: "O Espírito da Mesa Redonda",
        description: "Ninguém é maior que o grupo: decisões nascem do debate qualificado e de alianças onde todos vencem."
      }
    ],
    elementsCompass: [
      {
        element: "Fogo",
        signs: "Áries · Leão · Sagitário",
        style: "Dinâmico, inspirador e pioneiro",
        opportunity: "Mobilização rápida de comunidades, liderança magnética e aliados arrojados."
      },
      {
        element: "Terra",
        signs: "Touro · Virgem · Capricórnio",
        style: "Pragmático, metódico e seletivo",
        opportunity: "Consórcios, alianças comerciais estáveis e patrimônio compartilhado."
      },
      {
        element: "Ar",
        signs: "Gêmeos · Libra · Aquário",
        style: "Intelectual, inovador e escalável",
        opportunity: "Expansão digital massiva, viralização de ideias e trânsito fluido entre grupos."
      },
      {
        element: "Água",
        signs: "Câncer · Escorpião · Peixes",
        style: "Empático, protetor e intuitivo",
        opportunity: "Comunidades leais como família, causas humanitárias e suporte emocional recíproco."
      }
    ],
    superpositions: [
      { natalHouse: "Casa 11 RS sobre Casa 1 Natal", effect: "A vida social redefine sua autoimagem; você atrai pessoas com propósito idêntico e lidera por presença." },
      { natalHouse: "Casa 11 RS sobre Casa 2 Natal", effect: "Projetos ligados a recursos tangíveis; ganhos vêm de produção em comum e partilha de lucros." },
      { natalHouse: "Casa 11 RS sobre Casa 3 Natal", effect: "Multiplicação de reuniões, viagens curtas e trocas comerciais; informação vira moeda." },
      { natalHouse: "Casa 11 RS sobre Casa 4 Natal", effect: "Planos coletivos para imóveis de renda ou reformas patrimoniais familiares." },
      { natalHouse: "Casa 11 RS sobre Casa 7 Natal", effect: "Projetos em dupla; amizades e afinidades sociais evoluindo para sociedade ou casamento." },
      { natalHouse: "Casa 11 RS sobre Casa 10 Natal", effect: "Alianças com figuras em posições de comando que abrem portas institucionais." },
      { natalHouse: "Casa 11 RS sobre Casa 12 Natal", effect: "Projetos que pedem discrição; atenção para filtrar amigos cuja conduta mude nos bastidores." }
    ],
    activationSigns: [
      { title: "Convites Inesperados", text: "Antigos contatos influentes reaparecem com convites espontâneos para almoços, eventos restritos ou conselhos." },
      { title: "Chancela Espontânea", text: "Pessoas respeitadas citam, repostam ou elogiam sua entrega profissional sem pedido explícito." },
      { title: "Conversas que Viram Projetos", text: "Encontros informais evoluem naturalmente para minutas de parceria ou colaborações remuneradas." },
      { title: "Alívio do Esforço Solitário", text: "Sensação real de que o peso operacional foi distribuído entre aliados interessados no seu avanço." }
    ],
    ritual24hSteps: [
      {
        step: "01",
        title: "Presença Social Ativa",
        text: "Não passe o aniversário isolado. Almoce ou jante com amigos, familiares ou parceiros — ou, viajando só, frequente cafés movimentados, restaurantes ou coworkings interagindo com as pessoas."
      },
      {
        step: "02",
        title: "5 Mensagens de Reconhecimento",
        text: "Separe 30 minutos para enviar mensagens sinceras de gratidão a 5 pessoas decisivas da sua rede, fortalecendo pontes sem pedir nada em troca."
      },
      {
        step: "03",
        title: "O Pacto das 3 Aspirações",
        text: "Anote no papel suas 3 maiores metas do ciclo e responda ao lado: 'Quem são as 3 pessoas que podem me ensinar, apresentar alguém ou acelerar este objetivo?'."
      }
    ],
    mantra: "A minha visão inspira multidões. A minha generosidade atrai aliados poderosos e o meu ecossistema multiplica os meus resultados no mundo.",
    blindSpots: [
      { title: "Ilusão da Quantidade", text: "Colecionar conexões digitais sem cultivar confiança real — cercado de gente, mas sem apoio prático." },
      { title: "Falsas Promessas", text: "Iludir-se com patrocínios ou sociedades grandiosas que somem na hora da execução." },
      { title: "Dispersão em Grupos", text: "Participar de tantas comissões que o trabalho que paga os boletos fica sem foco." },
      { title: "Amizade sem Contrato", text: "Misturar afeto com negócios informais sem acordo escrito, gerando mágoas e prejuízo." }
    ],
    shieldProtocol: [
      { title: "Regra dos 90 Dias", text: "Não feche sociedades de longo prazo com recém-conhecidos antes de 90 dias de convívio consistente." },
      { title: "Contratos Transparentes", text: "Prazos, entregáveis, remuneração e saída sempre documentados por escrito." },
      { title: "Silêncio Estratégico", text: "Compartilhe planos definitivos apenas com aliados já testados sob pressão." }
    ],
    readings: [
      { author: "Alexandre Volguine", title: "A Técnica das Revoluções Solares", note: "Tratado clássico sobre sobreposições anuais e Casa 11." },
      { author: "Mary Shea", title: "Planets in Solar Return", note: "Leitura psicológica e prática dos planetas na Revolução Solar." },
      { author: "Isabel Hickey", title: "Astrology: A Cosmic Science", note: "Referência ética e arquetípica de trânsitos e responsabilidade." },
      { author: "N. Christakis & J. Fowler", title: "O Poder das Conexões (Connected)", note: "Evidência científica de como redes moldam finanças e escolhas." },
      { author: "Keith Ferrazzi", title: "Nunca Almoce Sozinho", note: "Manual de networking ético baseado em generosidade prévia." }
    ]
  }
};
