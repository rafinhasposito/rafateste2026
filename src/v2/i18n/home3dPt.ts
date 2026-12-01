export interface Home3DHouseText {
  id: number;
  code: string;
  coverTheme: string;
  title: string;
  tagline: string;
  hook: string;
  forWho: string;
  practice: string;
  yearEnergy: string;
  element: string;
}

export interface Home3DStepText {
  head: string;
  label: string;
  text: string;
}

export interface Home3DPack {
  houses: Home3DHouseText[];
  steps: Record<string, Home3DStepText[]>;
}

export const HOME3D_PT: Home3DPack = {
  "houses": [
    {
      "id": 1,
      "code": "01",
      "coverTheme": "PROTAGONISMO",
      "title": "Protagonismo, Coragem & Recomeço",
      "tagline": "Protagonismo e coragem",
      "hook": "Para tomar decisões por conta própria e resgatar a coragem.",
      "forWho": "Pessoas que viveram muito em função dos outros, apagadas ou dizendo \"sim\" para tudo.",
      "practice": "É o ciclo do reinício e da postura firme. Favorece tomar decisões solo, renovar o visual/estilo, lançar projetos individuais e parar de pedir licença.",
      "yearEnergy": "A energia deste ano convida você a assumir o centro da própria história, resgatar sua coragem natural e dar o primeiro passo sem esperar aprovação.",
      "element": "Fogo"
    },
    {
      "id": 2,
      "code": "02",
      "coverTheme": "PROSPERIDADE",
      "title": "Dinheiro, Prosperidade & Abundância",
      "tagline": "Valor próprio e prosperidade",
      "hook": "Para precificar seu valor real, estancar gastos e fazer sobrar.",
      "forWho": "Quem trabalha o mês inteiro, mas o dinheiro evapora e sente dificuldade em cobrar o justo pelo próprio trabalho.",
      "practice": "Ajusta a régua de autovalor. Joga a favor de precificar sem culpa, fechar ralos financeiros, negociar ganhos e construir reserva com estabilidade.",
      "yearEnergy": "A energia deste ano convida você a consolidar suas bases materiais, valorizar seus talentos e construir uma relação mais segura e próspera com seus recursos.",
      "element": "Terra"
    },
    {
      "id": 3,
      "code": "03",
      "coverTheme": "COMUNICAÇÃO",
      "title": "Comunicação, Vendas & Movimento",
      "tagline": "Fala clara e movimento",
      "hook": "Para destravar a fala, negociar rápido e fazer seu nome circular.",
      "forWho": "Comerciantes, corretores, criadores e profissionais com ótimas ideias que travam na hora de vender, gravar ou negociar.",
      "practice": "Acelera a circulação de conversas, reuniões comerciais ágeis, conteúdo curto e contatos locais que viram oportunidades reais.",
      "yearEnergy": "A energia deste ano convida você a destravar sua voz, transformar conversas em oportunidades e fazer suas ideias circularem com leveza e agilidade.",
      "element": "Ar"
    },
    {
      "id": 4,
      "code": "04",
      "coverTheme": "LAR & RAÍZES",
      "title": "Lar, Raízes & Estabilidade",
      "tagline": "Porto seguro e raízes",
      "hook": "Para arrumar a casa, desacelerar e fortalecer o refúgio íntimo.",
      "forWho": "Quem sente a vida íntima sem chão, casa desorganizada ou precisa resolver pendências familiares e recuperar a paz.",
      "practice": "Favorece estruturar o alicerce emocional e físico: compra, aluguel ou reforma de imóvel, home office tranquilo e fortalecimento do lar.",
      "yearEnergy": "A energia deste ano convida você a cuidar do seu porto seguro, fortalecer suas raízes e construir um espaço de paz onde sua vida respira melhor.",
      "element": "Água"
    },
    {
      "id": 5,
      "code": "05",
      "coverTheme": "PRAZER & ROMANCE",
      "title": "Prazer, Romance & Criatividade",
      "tagline": "Prazer e brilho autoral",
      "hook": "Para resgatar o prazer de viver, atrair paixão e brilhar projetos autorais.",
      "forWho": "Quem caiu numa rotina cinza só de obrigações, bloqueio criativo ou meses no zero a zero na vida afetiva.",
      "practice": "Reacende entusiasmo, leveza e magnetismo pessoal. Favorece romances envolventes, projetos criativos autorais e alegria sem culpa.",
      "yearEnergy": "A energia deste ano convida você a reacender o brilho pessoal, viver o amor com entusiasmo e colocar sua assinatura criativa no mundo.",
      "element": "Fogo"
    },
    {
      "id": 6,
      "code": "06",
      "coverTheme": "SAÚDE & ROTINA",
      "title": "Saúde, Rotina & Produtividade",
      "tagline": "Disciplina de relógio suíço",
      "hook": "Para manter treinos e rotina no ritmo de um relógio suíço.",
      "forWho": "Quem fura a dieta toda quarta-feira, paga academia sem ir ou vive apagando incêndio no dia a dia de trabalho.",
      "practice": "Cria um ambiente favorável para constância em treinos, alimentação limpa, agenda organizada e trabalho recorrente sem caos.",
      "yearEnergy": "A energia deste ano convida você a transformar disciplina em leveza, cuidar do corpo com constância e fazer sua rotina trabalhar a seu favor.",
      "element": "Terra"
    },
    {
      "id": 7,
      "code": "07",
      "coverTheme": "AMOR & ALIANÇAS",
      "title": "Amor, Parcerias & Alianças",
      "tagline": "Compromissos de peso",
      "hook": "Para sair do caminho solitário e firmar alianças sérias de longo prazo.",
      "forWho": "Quem cansou de carregar tudo sozinho nos negócios ou de encontros rasos que não viram parceria de verdade.",
      "practice": "Favorece acordos maduros, namoros que evoluem para compromisso sólido e sociedades complementares onde dois somam mais.",
      "yearEnergy": "A energia deste ano convida você a sair da caminhada solo, cultivar trocas equilibradas e construir parcerias sólidas no amor e nos negócios.",
      "element": "Ar"
    },
    {
      "id": 8,
      "code": "08",
      "coverTheme": "RENASCIMENTO",
      "title": "Transformação, Poder & Renascimento",
      "tagline": "Faxina e renovação",
      "hook": "Para encerrar o que está desgastado e abrir espaço para grandes mudanças.",
      "forWho": "Quem está preso em ciclos vencidos, pendências burocráticas/financeiras travadas ou precisa virar a página de vez.",
      "practice": "Joga a favor de desapegar do que não rende, reorganizar finanças compartilhadas/investimentos e renascer com mais autonomia.",
      "yearEnergy": "A energia deste ano convida você a soltar o que já cumpriu seu papel, renovar sua força interior e abrir caminho para uma nova fase mais leve.",
      "element": "Água"
    },
    {
      "id": 9,
      "code": "09",
      "coverTheme": "VIAGENS & EXPANSÃO",
      "title": "Expansão, Viagens & Liberdade",
      "tagline": "Salto fora da bolha",
      "hook": "Para sair da bolha, estudar fora e ampliar sua visão de mundo.",
      "forWho": "Quem sente que a rotina atual, a cidade ou o círculo de sempre ficaram pequenos demais para o tamanho da própria ambição.",
      "practice": "Favorece viagens marcantes, estudos avançados, contato com outras culturas e expansão de projetos além das fronteiras habituais.",
      "yearEnergy": "A energia deste ano convida você a expandir seus horizontes, buscar novas paisagens e enxergar sua vida sob uma perspectiva muito maior.",
      "element": "Fogo"
    },
    {
      "id": 10,
      "code": "10",
      "coverTheme": "SUCESSO & TOPO",
      "title": "Sucesso, Reconhecimento & Topo",
      "tagline": "Holofotes e liderança",
      "hook": "Para sair dos bastidores, ganhar visibilidade e liderar seu nicho.",
      "forWho": "Criadores, artistas, profissionais e empreendedores que entregam um trabalho impecável nos bastidores, mas querem ser vistos no topo.",
      "practice": "Apoia posicionamento público, reputação de elite, ganho de visibilidade qualificada e fechamento de contratos maiores.",
      "yearEnergy": "A energia deste ano convida você a sair da sombra, ocupar o seu espaço de autoridade e ser reconhecido pelo valor real do que entrega.",
      "element": "Terra"
    },
    {
      "id": 11,
      "code": "11",
      "coverTheme": "CONEXÕES & REDE",
      "title": "Conexões, Amizades & Futuro",
      "tagline": "Força da coletividade",
      "hook": "Para crescer com apoio da rede, internet e indicações de valor.",
      "forWho": "Quem tenta remar sozinho sem aliados no mercado ou quer escalar projetos digitais, eventos e comunidades.",
      "practice": "Favorece conexões estratégicas, indicações espontâneas, grupos influentes e receitas que crescem através da sua rede.",
      "yearEnergy": "A energia deste ano convida você a multiplicar seus resultados em boa companhia, aproximando aliados certos e projetos de futuro.",
      "element": "Ar"
    },
    {
      "id": 12,
      "code": "12",
      "coverTheme": "CURA & INTUIÇÃO",
      "title": "Cura, Intuição & Silêncio",
      "tagline": "Incubação e recarga",
      "hook": "Para sair do radar, criar grandes projetos em segredo e recarregar a mente.",
      "forWho": "Quem está perto do esgotamento mental por excesso de ruído social ou precisa de silêncio para gestar um projeto importante.",
      "practice": "Cria um clima de privacidade, intuição afiada e descanso reparador para estruturar próximos passos longe do barulho externo.",
      "yearEnergy": "A energia deste ano convida você a desacelerar o ruído externo, ouvir sua intuição com clareza e preparar seu próximo grande salto em paz.",
      "element": "Água"
    }
  ],
  "steps": {
    "1": [
      {
        "head": "A energia do Protagonismo, da Coragem e do Recomeço",
        "label": "01 · Casa 01 · A Energia",
        "text": "A Casa 01 convida você a colocar o foco em si mesmo, assumir o leme da própria história e dar o primeiro passo sem esperar aprovação."
      },
      {
        "head": "Chega de se anular",
        "label": "02 · Casa 01 · A Virada",
        "text": "Esperar pelos outros ou viver dizendo sim para tudo ficou no passado; este ciclo corta a hesitação e devolve o comando para você."
      },
      {
        "head": "Passos firmados sem medo",
        "label": "03 · Casa 01 · Na Prática",
        "text": "Movimento e renovação real: mudar o visual, lançar projetos próprios e estabelecer limites claros com o mundo."
      },
      {
        "head": "Autoconfiança & Amor-Próprio",
        "label": "04 · Casa 01 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: autocuidado em destaque, presença magnética e a certeza silenciosa de caminhar nos seus próprios passos."
      }
    ],
    "2": [
      {
        "head": "A energia do Dinheiro, da Prosperidade e da Abundância",
        "label": "01 · Casa 02 · A Energia",
        "text": "A Casa 02 convida você a consolidar bases materiais, valorizar seus talentos e construir uma relação segura com seus recursos."
      },
      {
        "head": "Estanque os ralos",
        "label": "02 · Casa 02 · A Virada",
        "text": "Trabalhar o mês inteiro e ver o saldo evaporar perde força; o foco vira estancar vazamentos e acumular valor duradouro."
      },
      {
        "head": "Cobre o seu valor real",
        "label": "03 · Casa 02 · Na Prática",
        "text": "O momento certo para precificar sem culpa, negociar aumentos e transformar competência em receita concreta."
      },
      {
        "head": "Caixa Forte & Paz Financeira",
        "label": "04 · Casa 02 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: reserva sólida, conforto merecido e tranquilidade para escolher sem aperto."
      }
    ],
    "3": [
      {
        "head": "A energia da Comunicação, das Vendas e do Movimento",
        "label": "01 · Casa 03 · A Energia",
        "text": "A Casa 03 convida você a colocar suas ideias em circulação e fazer sua rotina girar com leveza e agilidade."
      },
      {
        "head": "Destrave sua fala",
        "label": "02 · Casa 03 · A Virada",
        "text": "Chega de guardar ótimas ideias na gaveta ou travar na hora de gravar, apresentar ou fechar negócios."
      },
      {
        "head": "Negociações que giram rápido",
        "label": "03 · Casa 03 · Na Prática",
        "text": "Reuniões comerciais ágeis, conteúdo que conecta, cursos práticos e contatos locais virando oportunidades reais."
      },
      {
        "head": "Sua Voz em Evidência",
        "label": "04 · Casa 03 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: nome circulando no mercado, clareza ao persuadir e portas se abrindo pela sua palavra."
      }
    ],
    "4": [
      {
        "head": "A energia do Lar, da Família e da Paz Interior",
        "label": "01 · Casa 04 · A Energia",
        "text": "A Casa 04 convida você a fortalecer suas raízes emocionais e construir um refúgio verdadeiro onde sua vida respira melhor."
      },
      {
        "head": "Construa seu porto seguro",
        "label": "02 · Casa 04 · A Virada",
        "text": "Viver sem chão no meio da correria externa desgasta; chega a hora de proteger sua privacidade e acalmar a casa."
      },
      {
        "head": "Imóvel, Reforma & Acolhimento",
        "label": "03 · Casa 04 · Na Prática",
        "text": "Ciclo propício para comprar, alugar ou renovar seu espaço, montar um home office sereno e resolver pendências familiares."
      },
      {
        "head": "Chão Firme pra Respirar",
        "label": "04 · Casa 04 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: estabilidade emocional real, laços íntimos curados e paz ao fechar a porta de casa."
      }
    ],
    "5": [
      {
        "head": "A energia do Romance, do Prazer e do Brilho Pessoal",
        "label": "01 · Casa 05 · A Energia",
        "text": "A Casa 05 convida você a reacender o entusiasmo de viver, criar com liberdade e colocar sua luz própria em evidência."
      },
      {
        "head": "Saia da rotina cinza",
        "label": "02 · Casa 05 · A Virada",
        "text": "Meses no piloto automático só cumprindo obrigações ficam para trás; o ciclo devolve leveza e alegria sem culpa."
      },
      {
        "head": "Projetos com Sua Assinatura",
        "label": "03 · Casa 05 · Na Prática",
        "text": "Bloqueios criativos destravam, romances envolventes florescem e suas criações autorais ganham palco e admiração."
      },
      {
        "head": "Magnetismo & Paixão Viva",
        "label": "04 · Casa 05 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: autoestima elevada, carisma natural e prazer genuíno de ocupar a própria vida."
      }
    ],
    "6": [
      {
        "head": "A energia da Saúde, da Vitalidade e da Organização",
        "label": "01 · Casa 06 · A Energia",
        "text": "A Casa 06 convida você a transformar disciplina em leveza e fazer sua rotina diária trabalhar finalmente a seu favor."
      },
      {
        "head": "Fim do efeito sanfona",
        "label": "02 · Casa 06 · A Virada",
        "text": "Chega de furar a dieta toda quarta-feira, pagar academia sem ir ou viver apagando incêndios na agenda."
      },
      {
        "head": "Treino & Agenda no Ritmo",
        "label": "03 · Casa 06 · Na Prática",
        "text": "Constância em treinos, alimentação limpa, processos organizados e trabalho recorrente rodando como relógio suíço."
      },
      {
        "head": "Corpo Forte & Mente Leve",
        "label": "04 · Casa 06 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: energia física sobrando, estética em dia e alta performance sem esgotamento."
      }
    ],
    "7": [
      {
        "head": "A energia do Casamento, do Compromisso e das Parcerias",
        "label": "01 · Casa 07 · A Energia",
        "text": "A Casa 07 convida você a sair da caminhada solitária e construir trocas equilibradas de longo prazo no amor e nos negócios."
      },
      {
        "head": "Chega de carregar tudo solo",
        "label": "02 · Casa 07 · A Virada",
        "text": "Encontros rasos e sociedades desequilibradas perdem espaço para relações onde dois somam de verdade."
      },
      {
        "head": "Acordos Maduros de Longo Prazo",
        "label": "03 · Casa 07 · Na Prática",
        "text": "Namoros que evoluem para compromisso firme, contratos sólidos e parcerias complementares com visão compartilhada."
      },
      {
        "head": "Aliança Real a Dois",
        "label": "04 · Casa 07 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: reciprocidade, segurança afetiva e apoio mútuo para crescer muito mais longe juntos."
      }
    ],
    "8": [
      {
        "head": "A energia da Transformação, do Poder e da Intimidade",
        "label": "01 · Casa 08 · A Energia",
        "text": "A Casa 08 convida você a desapegar do que já venceu e acessar sua força mais profunda de reinvenção."
      },
      {
        "head": "Vire a página de vez",
        "label": "02 · Casa 08 · A Virada",
        "text": "Ciclos desgastados, pendências financeiras travadas e amarras emocionais são limpos pela raiz."
      },
      {
        "head": "Capitais & Investimentos Maiores",
        "label": "03 · Casa 08 · Na Prática",
        "text": "Reorganização estratégica de patrimônio compartilhado, aportes de maior porte e decisões corajosas de virada."
      },
      {
        "head": "Renascimento com Poder Real",
        "label": "04 · Casa 08 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: presença magnética, autonomia emocional e uma versão muito mais forte de si mesmo."
      }
    ],
    "9": [
      {
        "head": "A energia das Viagens, da Liberdade e da Expansão",
        "label": "01 · Casa 09 · A Energia",
        "text": "A Casa 09 convida você a enxergar a vida sob uma perspectiva muito maior e abrir caminhos além das fronteiras habituais."
      },
      {
        "head": "Rompa a bolha atual",
        "label": "02 · Casa 09 · A Virada",
        "text": "Quando a cidade, o círculo ou a rotina de sempre ficam pequenos demais para sua ambição, este ciclo destrava o salto."
      },
      {
        "head": "Novos Países, Estudos & Rotas",
        "label": "03 · Casa 09 · Na Prática",
        "text": "Viagens marcantes, especializações, mentorias de alto nível e projetos que ganham alcance internacional."
      },
      {
        "head": "Horizonte Sem Fronteiras",
        "label": "04 · Casa 09 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: mente expandida, repertório de mundo e liberdade real para escolher seu próximo destino."
      }
    ],
    "10": [
      {
        "head": "A energia da Fama, do Sucesso e do Reconhecimento",
        "label": "01 · Casa 10 · A Energia",
        "text": "A Casa 10 convida você a ocupar o topo da sua jornada e ser reconhecido publicamente pelo valor real do que entrega."
      },
      {
        "head": "Saia dos bastidores",
        "label": "02 · Casa 10 · A Virada",
        "text": "Fazer um trabalho impecável na sombra enquanto outros levam o crédito acaba aqui; é o ano de assumir o holofote."
      },
      {
        "head": "Liderança & Contratos Maiores",
        "label": "03 · Casa 10 · Na Prática",
        "text": "Posicionamento público de elite, visibilidade qualificada, convites de destaque e fechamentos de alto valor."
      },
      {
        "head": "Autoridade no Topo do Nicho",
        "label": "04 · Casa 10 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: reputação consolidada, respeito do mercado e legado profissional admirado."
      }
    ],
    "11": [
      {
        "head": "A energia dos Amigos, das Conexões e do Futuro",
        "label": "01 · Casa 11 · A Energia",
        "text": "A Casa 11 convida você a sair do esforço solitário e multiplicar resultados através das pessoas e alianças certas."
      },
      {
        "head": "Pare de remar sozinho",
        "label": "02 · Casa 11 · A Virada",
        "text": "Carregar tudo nas costas tem teto; este ciclo dissolve o isolamento e aproxima quem realmente impulsiona seus passos."
      },
      {
        "head": "Indicações & Aliados de Peso",
        "label": "03 · Casa 11 · Na Prática",
        "text": "Convites estratégicos, coproduções, comunidades influentes e oportunidades que chegam pela chancela da sua rede."
      },
      {
        "head": "Crescimento em Ecossistema",
        "label": "04 · Casa 11 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: pertencimento verdadeiro, escala mais leve e projetos de futuro construídos em boa companhia."
      }
    ],
    "12": [
      {
        "head": "A energia da Paz, da Intuição e da Recarga Espiritual",
        "label": "01 · Casa 12 · A Energia",
        "text": "A Casa 12 convida você a desacelerar o barulho externo e preparar seu próximo grande salto com clareza nos bastidores."
      },
      {
        "head": "Desligue o ruído externo",
        "label": "02 · Casa 12 · A Virada",
        "text": "Excesso de exposição e cansaço mental saem de cena para proteger sua energia e devolver o descanso reparador."
      },
      {
        "head": "Geste Projetos em Segredo",
        "label": "03 · Casa 12 · Na Prática",
        "text": "Foco profundo longe de olhares curiosos, estruturação estratégica e decisões guiadas por percepção afiada."
      },
      {
        "head": "Clareza Silenciosa & Cura",
        "label": "04 · Casa 12 · O Grande Prêmio",
        "text": "O grande ganho deste ciclo: mente renovada, serenidade inabalável e terreno pronto para renascer no ciclo seguinte."
      }
    ]
  }
};
