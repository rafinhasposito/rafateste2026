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
        title: "Defina com quem você quer caminhar",
        action: "Escolha 2 ou 3 grandes objetivos para este ano e aproxime-se de pessoas que já vivem no nível onde você quer chegar.",
        attention: "Não tente fazer tudo sozinho e em segredo — neste ciclo, dividir sua visão com as pessoas certas acelera o caminho."
      },
      {
        month: 2,
        phase: 1,
        title: "Limpe o que drena sua atenção",
        action: "Revise grupos, conversas e ambientes que não fazem mais sentido para quem você é hoje e abra espaço para trocas mais leves e verdadeiras.",
        attention: "Não precisa brigar nem dar satisfação a quem se afastou — basta redirecionar seu tempo com elegância."
      },
      {
        month: 3,
        phase: 1,
        title: "Teste suas ideias em círculo próximo",
        action: "Antes de anunciar algo grande para todo mundo, mostre para 3 ou 4 pessoas de confiança e ouça com calma o que elas enxergam.",
        attention: "Não desanime se o retorno ainda parecer discreto — os primeiros meses servem para plantar boas relações."
      },
      {
        month: 4,
        phase: 2,
        title: "Saia da bolha e circule mais",
        action: "Diga sim a encontros, eventos, cafés e conversas fora da sua rotina habitual; retome contato com gente boa que ficou pelo caminho.",
        attention: "Ficar só atrás da tela reduz a força deste ano — boas oportunidades costumam nascer em encontros cara a cara."
      },
      {
        month: 5,
        phase: 2,
        title: "Tire as ideias da conversa e coloque no papel",
        action: "As trocas dos últimos meses já estão maduras para virar algo concreto: convide quem você admira para construir junto e dê um próximo passo claro.",
        attention: "Combinado bom é combinado claro — não deixe tudo só no entusiasmo da amizade sem alinhar o que cada lado espera."
      },
      {
        month: 6,
        phase: 2,
        title: "Fale para mais gente",
        action: "Leve sua voz para grupos maiores — seja numa conversa em comunidade, num evento, num projeto coletivo ou compartilhando melhor o que você faz na internet.",
        attention: "Não tente agradar todo mundo; fale direto com quem realmente se identifica com o seu jeito de pensar."
      },
      {
        month: 7,
        phase: 2,
        title: "Coloque suas propostas na mesa",
        action: "As relações que você cultivou nos últimos meses já criaram confiança — agora é a hora natural de propor projetos, convites e negócios sem rodeios.",
        attention: "Não perca tempo com quem promete demais na conversa mas trava na hora de agir."
      },
      {
        month: 8,
        phase: 2,
        title: "Peça ajuda a quem já está lá na frente",
        action: "Busque indicações, conselhos ou apresentações de pessoas experientes que respeitam seu trabalho — um bom empurrão agora encurta anos.",
        attention: "Converse de igual para igual; gente experiente valoriza clareza e segurança, nunca bajulação."
      },
      {
        month: 9,
        phase: 3,
        title: "Colha o que a rede trouxe",
        action: "É o momento em que indicações, projetos em conjunto e novas conexões começam a se transformar em resultado real.",
        attention: "Lembre-se de retribuir, reconhecer e agradecer quem abriu portas para você neste ano."
      },
      {
        month: 10,
        phase: 3,
        title: "Pare de carregar tudo nas costas",
        action: "Com o movimento crescendo, traga pessoas de confiança ou ferramentas simples para dividir o peso da rotina.",
        attention: "Tentar controlar cada detalhe trava seu avanço — sua força agora está em articular, não em fazer tudo sozinho."
      },
      {
        month: 11,
        phase: 3,
        title: "Fortaleça os laços que valem a pena",
        action: "Reúna amigos, clientes e parceiros importantes sem pedir nada em troca — celebrar junto consolida relações para os próximos anos.",
        attention: "Não suma de quem esteve ao seu lado agora que as coisas engrenaram."
      },
      {
        month: 12,
        phase: 3,
        title: "Feche o ciclo e escolha seu próximo foco",
        action: "Olhe com calma quais relações, projetos e ambientes realmente somaram — e decida qual energia quer ativar no seu próximo aniversário.",
        attention: "Aceite com leveza quando um grupo ou fase cumpre o papel dele; abrir espaço faz parte da virada."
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
