import { DEFINITIVE_GUIDES, type DefinitiveHouseGuide } from "./definitiveGuides";
import { FOCUS_MATRIX } from "./focusMatrix";
import { HOUSE_MONTHS_PLAN } from "./houseMonths";
import { REAL_HOUSES_DATA } from "./houses_content";

interface HouseBlueprint {
  latinTitle: string;
  vedicTitle: string;
  intro: string;
  codeSummary: string[];
  archetypes: Array<{ name: string; subtitle: string; description: string }>;
  activationSigns: Array<{ title: string; text: string }>;
  blindSpots: Array<{ title: string; text: string }>;
  shieldProtocol: Array<{ title: string; text: string }>;
}

const HOUSE_BLUEPRINTS: Record<number, HouseBlueprint> = {
  1: {
    latinTitle: "Horoscopus · Casa da Vida & Presença",
    vedicTitle: "Tanu Bhava · Casa do Corpo & Direção",
    intro:
      "Quando a Revolução Solar ativa a Primeira Casa, você entra em um ciclo de reinvenção direta: identidade, coragem de decidir sozinho, vitalidade física e abertura de um capítulo totalmente autoral.",
    codeSummary: [
      "A tradição clássica chamou a Casa 1 de Horoscopus (o Leme da Vida): é a casa que redefine postura, aparência, autonomia e a maneira como o mundo passa a te enxergar.",
      "Na astrologia védica, é Tanu Bhava (Casa do Corpo e da Força Vital): energia física, iniciativa própria e o poder de encerrar ciclos que drenam sua presença.",
      "Na prática do ano: projetos que carregam seu nome e decisões assumidas sem esperar permissão tendem a avançar muito mais rápido."
    ],
    archetypes: [
      {
        name: "O Pioneiro",
        subtitle: "Abertura de Caminho Solo",
        description: "Inicia o novo ciclo sem esperar validação externa, assumindo a autoria das próprias decisões."
      },
      {
        name: "O Comandante",
        subtitle: "Presença & Limite Claro",
        description: "Define prioridades inegociáveis e corta ruídos, agendas e vínculos que consomem energia sem retorno."
      },
      {
        name: "A Fênix",
        subtitle: "Renovação de Imagem & Corpo",
        description: "Atualiza estilo, vitalidade e posicionamento público para refletir a fase que está nascendo agora."
      },
      {
        name: "O Farol",
        subtitle: "Liderança pelo Exemplo",
        description: "Atrai respeito e oportunidades pela firmeza serena de quem sabe exatamente para onde está indo."
      }
    ],
    activationSigns: [
      {
        title: "Decisões Sem Hesitação",
        text: "Escolhas que você adiava há meses passam a ser tomadas com clareza e senso de urgência saudável."
      },
      {
        title: "Mudança Visível de Presença",
        text: "Pessoas próximas comentam que sua postura, imagem ou energia física mudaram perceptivelmente."
      },
      {
        title: "Autonomia nos Projetos",
        text: "Convites e iniciativas colocam você na linha de frente, assinando entregas com a própria voz."
      },
      {
        title: "Limites Respeitados",
        text: "Dizer não fica mais leve e reduz rapidamente a sensação de carregar pesos que não são seus."
      }
    ],
    blindSpots: [
      {
        title: "Impulsividade Sem Plano",
        text: "Queimar pontes ou cortar acordos no calor do momento antes de estruturar a transição."
      },
      {
        title: "Individualismo Rígido",
        text: "Confundir autonomia com isolamento e afastar aliados que poderiam acelerar sua nova fase."
      },
      {
        title: "Excesso de Velocidade",
        text: "Cobrar do entorno o mesmo ritmo acelerado e gerar atritos desnecessários na rotina."
      },
      {
        title: "Sobrecarga Física",
        text: "Gastar o pico de vitalidade em muitas frentes simultâneas e esquecer descanso e recuperação."
      }
    ],
    shieldProtocol: [
      {
        title: "Regra das 48 Horas",
        text: "Antes de qualquer ruptura definitiva, escreva os custos práticos e espere 48h para confirmar com cabeça fria."
      },
      {
        title: "Autonomia com Alianças",
        text: "Mantenha a decisão final em suas mãos, mas ouça dois conselheiros de confiança antes de grandes viradas."
      },
      {
        title: "Ritmo Sustentável",
        text: "Escolha no máximo duas grandes metas autorais por trimestre para converter energia em resultado concreto."
      },
      {
        title: "Âncora Corporal",
        text: "Proteja sono e treino como compromissos de diretoria — seu corpo é o motor da Casa 1."
      }
    ]
  },
  2: {
    latinTitle: "Porta Inferna · Casa dos Recursos & Valor",
    vedicTitle: "Dhana Bhava · Casa da Riqueza & Sustentação",
    intro:
      "Quando a Revolução Solar destaca a Segunda Casa, o foco do ciclo vai direto para caixa, precificação, patrimônio líquido e a construção de segurança material consistente.",
    codeSummary: [
      "Na tradição clássica, a Casa 2 governa recursos móveis, liquidez, ativos e a habilidade concreta de transformar talento em renda recorrente.",
      "Na astrologia védica, é Dhana Bhava (Casa da Riqueza e do Valor Pessoal): quanto melhor você reconhece e defende seu preço, maior o retorno acumulado.",
      "Na prática do ano: renegociar contratos, cortar vazamentos invisíveis e criar margem de caixa geram liberdade real."
    ],
    archetypes: [
      {
        name: "O Tesoureiro",
        subtitle: "Domínio de Caixa & Margem",
        description: "Transforma faturamento solto em reserva sólida, eliminando vazamentos silenciosos do orçamento."
      },
      {
        name: "O Construtor",
        subtitle: "Ativos de Longo Prazo",
        description: "Direciona ganhos para patrimônio, investimentos e fontes de receita que seguem rendendo."
      },
      {
        name: "O Negociador",
        subtitle: "Precificação & Valor Real",
        description: "Reajusta honorários, contratos e entregas à altura do impacto concreto que produz."
      },
      {
        name: "O Artesão de Luxo",
        subtitle: "Qualidade Que Cobra Caro",
        description: "Troca volume exaustivo por entregas mais raras, bem-acabadas e de maior margem."
      }
    ],
    activationSigns: [
      {
        title: "Margem Sobra no Fim do Mês",
        text: "O fluxo financeiro deixa de apenas girar e passa a acumular reserva visível mês após mês."
      },
      {
        title: "Reajustes Aceitos Sem Fricção",
        text: "Clientes ou liderança reconhecem seu valor e aprovam propostas mais altas com naturalidade."
      },
      {
        title: "Novas Fontes de Receita",
        text: "Surgem demandas extras, produtos paralelos ou contratos mais estáveis ampliando sua base."
      },
      {
        title: "Paz com os Números",
        text: "Olhar extrato, impostos e investimentos deixa de gerar tensão e passa a trazer clareza."
      }
    ],
    blindSpots: [
      {
        title: "Escassez Defensiva",
        text: "Segurar dinheiro por medo e deixar de investir em ferramentas que multiplicariam seu ganho."
      },
      {
        title: "Inflação de Estilo",
        text: "Elevar gastos fixos na mesma velocidade da receita nova e terminar o ciclo sem patrimônio."
      },
      {
        title: "Subprecificação Crônica",
        text: "Aceitar descontos por insegurança justamente no ano mais forte para atualizar sua tabela."
      },
      {
        title: "Apego ao Conhecido",
        text: "Manter clientes ou estruturas de baixa margem apenas por hábito, travando espaço para melhores."
      }
    ],
    shieldProtocol: [
      {
        title: "Regra do Aporte Automático",
        text: "Transfira uma fração fixa de toda entrada para reserva ou investimento no mesmo dia em que cair na conta."
      },
      {
        title: "Teto de Custo Fixo",
        text: "Congele novos compromissos mensais recorrentes até consolidar 6 meses de margem crescente."
      },
      {
        title: "Revisão Trimestral de Preço",
        text: "Revise contratos antigos a cada 90 dias e ajuste entregas que ficaram defasadas."
      },
      {
        title: "Filtro de Retorno",
        text: "Antes de dizer sim a um novo projeto, compare horas investidas versus retorno financeiro líquido."
      }
    ]
  },
  3: {
    latinTitle: "Dea · Casa da Palavra & Movimento",
    vedicTitle: "Sahaja Bhava · Casa da Coragem & Comunicação",
    intro:
      "Quando a Revolução Solar acende a Terceira Casa, sua voz, sua escrita, suas negociações comerciais e sua capacidade de aprender rápido tornam-se o principal motor de oportunidades do ano.",
    codeSummary: [
      "A tradição clássica liga a Casa 3 ao intercâmbio ágil: comércio, acordos, deslocamentos frequentes, escrita, mídia e circulação de ideias.",
      "Na astrologia védica, é Sahaja Bhava (Casa da Iniciativa e das Habilidades): recompensa quem comunica com clareza, testa rápido e mantém conversas vivas.",
      "Na prática do ano: vender, publicar, ensinar, negociar e fazer viagens curtas destravam portas imediatas."
    ],
    archetypes: [
      {
        name: "O Mensageiro",
        subtitle: "Clareza Que Convence",
        description: "Traduz ideias complexas em mensagens simples que geram resposta, confiança e fechamento."
      },
      {
        name: "O Estrategista Comercial",
        subtitle: "Vendas & Conversas de Alto Valor",
        description: "Transforma reuniões, mensagens e apresentações em contratos concretos com leveza."
      },
      {
        name: "O Polímata",
        subtitle: "Aprendizado Rápido & Ferramentas",
        description: "Absorve novas habilidades práticas em semanas e aplica imediatamente no mercado."
      },
      {
        name: "O Conector Local",
        subtitle: "Movimento & Circulação",
        description: "Mantém agenda viva de encontros rápidos, visitas e trocas que geram indicações constantes."
      }
    ],
    activationSigns: [
      {
        title: "Respostas Mais Rápidas",
        text: "Suas mensagens, propostas e conteúdos passam a gerar engajamento e retorno acima da média."
      },
      {
        title: "Agenda em Movimento",
        text: "Aumentam reuniões comerciais, viagens curtas, convites para falar ou entrevistas estratégicas."
      },
      {
        title: "Vendas por Conversa Direta",
        text: "Negociações fluem melhor quando você apresenta a solução com a própria voz."
      },
      {
        title: "Salto de Repertório",
        text: "Um curso prático, livro ou idioma estudado este ano vira diferencial imediato no trabalho."
      }
    ],
    blindSpots: [
      {
        title: "Dispersão Mental",
        text: "Abrir dezenas de cursos, ideias e conversas paralelas sem levar nenhuma até o fechamento."
      },
      {
        title: "Falar Antes de Ouvir",
        text: "Entrar no modo pressa durante negociações e perder sinais importantes do outro lado."
      },
      {
        title: "Excesso de Ruído Digital",
        text: "Confundir tempo em mensagens e redes sociais com comunicação estratégica real."
      },
      {
        title: "Promessas Informais",
        text: "Fechar combinados apenas de boca no entusiasmo da conversa e gerar ruído depois."
      }
    ],
    shieldProtocol: [
      {
        title: "Regra dos 3 Canais",
        text: "Concentre sua produção e prospecção em no máximo dois canais ativos por semana com meta clara."
      },
      {
        title: "Escuta 60/40",
        text: "Em reuniões decisivas, faça perguntas abertas primeiro e só apresente proposta depois de mapear a dor real."
      },
      {
        title: "Blocos Sem Notificação",
        text: "Reserve 90 minutos diários desconectados para escrever, planejar e estudar com profundidade."
      },
      {
        title: "Resumo por Escrito",
        text: "Após toda conversa comercial importante, envie um resumo de 4 linhas confirmando prazo, escopo e valor."
      }
    ]
  },
  4: {
    latinTitle: "Imum Coeli · Casa das Raízes & Santuário",
    vedicTitle: "Sukha Bhava · Casa do Lar & Paz Interior",
    intro:
      "Quando a Revolução Solar ilumina a Quarta Casa, o eixo do ano volta-se para suas fundações: lar, patrimônio imobiliário, família, privacidade e a paz emocional que sustenta todo o seu crescimento futuro.",
    codeSummary: [
      "Na tradição clássica, o Imum Coeli (Fundo do Céu) é a raiz invisível da árvore: quanto mais firme e protegida sua base íntima, mais alto você cresce nos ciclos seguintes.",
      "Na astrologia védica, é Sukha Bhava (Casa da Felicidade Interior, do Imóvel e da Estabilidade): reformas, mudanças, compra de casa e harmonia doméstica ganham força.",
      "Na prática do ano: organizar território, curar laços familiares e proteger sua privacidade recarregam sua potência."
    ],
    archetypes: [
      {
        name: "O Guardião do Lar",
        subtitle: "Território & Proteção",
        description: "Transforma a casa em refúgio de calma, beleza funcional e recarga emocional diária."
      },
      {
        name: "O Arquiteto de Bases",
        subtitle: "Patrimônio & Estrutura",
        description: "Conduz mudanças, reformas, compras de imóvel ou organização de trabalho remoto com solidez."
      },
      {
        name: "O Curador Ancestral",
        subtitle: "Paz com a História Familiar",
        description: "Resolve pendências antigas de família com maturidade, mantendo afeto sem carregar culpas alheias."
      },
      {
        name: "O Estrategista Silencioso",
        subtitle: "Força na Privacidade",
        description: "Constrói planos grandes nos bastidores com calma, longe da exposição prematura."
      }
    ],
    activationSigns: [
      {
        title: "Vontade Real de Cuidar da Casa",
        text: "Reforma, mudança de endereço, decoração ou organização profunda do ambiente ganham prioridade."
      },
      {
        title: "Silêncio Que Recarrega",
        text: "Passar tempo no seu espaço deixa de parecer isolamento e passa a trazer alívio e clareza."
      },
      {
        title: "Conversas Curativas em Família",
        text: "Assuntos antigos encontram fechamento maduro ou novos limites saudáveis com parentes."
      },
      {
        title: "Decisões Patrimoniais Claras",
        text: "Oportunidades envolvendo imóveis, aluguel melhor ou estrutura de home office se destravam."
      }
    ],
    blindSpots: [
      {
        title: "Carregar Dores Familiares",
        text: "Assumir problemas emocionais ou financeiros de parentes achando que sofrer junto é prova de amor."
      },
      {
        title: "Nostalgia Paralisante",
        text: "Olhar demais para o passado ou para antigas perdas e adiar movimentos práticos do presente."
      },
      {
        title: "Fechamento Excessivo",
        text: "Usar a busca por paz como desculpa para evitar conversas importantes do trabalho e da vida social."
      },
      {
        title: "Gastos Impulsivos no Lar",
        text: "Iniciar obras ou compras de imóvel sem orçamento fechado e margem de segurança."
      }
    ],
    shieldProtocol: [
      {
        title: "Amor Com Fronteira",
        text: "Apoie sua família com presença e orientação prática, sem absorver angústias nem dívidas que não são suas."
      },
      {
        title: "Faxina Emocional & Física",
        text: "A cada trimestre, descarte objetos parados e pendências domésticas que drenam sua energia visual."
      },
      {
        title: "Agenda de Bastidores",
        text: "Proteja noites e fins de semana no lar, mas mantenha compromissos externos essenciais ativos."
      },
      {
        title: "Orçamento de Obra Fechado",
        text: "Em qualquer movimento imobiliário, defina teto financeiro e reserva de 20% antes de assinar."
      }
    ]
  },
  5: {
    latinTitle: "Bona Fortuna · Casa da Alegria & Criação",
    vedicTitle: "Putra Bhava · Casa do Talento & Carisma",
    intro:
      "Quando a Revolução Solar destaca a Quinta Casa, o ano reacende magnetismo pessoal, prazer de viver, projetos autorais, romance e a coragem criativa de colocar sua assinatura no mundo.",
    codeSummary: [
      "Os antigos chamaram a Casa 5 de Bona Fortuna (Boa Sorte Criativa): é o espaço do jogo, do romance, dos filhos, da arte e da expressão autêntica.",
      "Na astrologia védica, é Putra Bhava (Casa da Criação e do Mérito): obras autorais, carisma em palco e escolhas feitas com entusiasmo multiplicam resultados.",
      "Na prática do ano: criar algo com sua cara, viver afetos leves e resgatar lazer de qualidade devolvem brilho."
    ],
    archetypes: [
      {
        name: "O Criador",
        subtitle: "Obra Autoral & Originalidade",
        description: "Tira projetos criativos da gaveta e imprime identidade única em tudo que entrega."
      },
      {
        name: "O Magnético",
        subtitle: "Carisma & Presença Solar",
        description: "Atrai atenção, romance e oportunidades simplesmente por estar vivo, leve e autêntico."
      },
      {
        name: "O Jogador Lúcido",
        subtitle: "Ousadia Calculada",
        description: "Assume riscos criativos inteligentes onde outros ficam travados pelo perfeccionismo."
      },
      {
        name: "O Celebrante",
        subtitle: "Prazer & Vitalidade Afetiva",
        description: "Reintroduz arte, esporte, viagem e romance como combustível real de alta performance."
      }
    ],
    activationSigns: [
      {
        title: "Retorno do Entusiasmo",
        text: "Ideias criativas e vontade de se arrumar, sair e celebrar voltam com força perceptível."
      },
      {
        title: "Vida Afetiva Aquecida",
        text: "Encontros mais leves, reconexão romântica ou momentos marcantes com filhos e pessoas queridas."
      },
      {
        title: "Reconhecimento pela Originalidade",
        text: "O mercado elogia justamente aquilo que tem sua marca pessoal e não parece cópia."
      },
      {
        title: "Hobbies Virando Combustível",
        text: "Esportes, música, gastronomia ou arte melhoram diretamente seu humor e sua produtividade."
      }
    ],
    blindSpots: [
      {
        title: "Apostas Sem Fundo",
        text: "Confiar demais na sorte em investimentos especulativos ou gastos excessivos com prazer imediato."
      },
      {
        title: "Busca por Aplauso",
        text: "Medir seu valor apenas pela reação da plateia e oscilar o humor quando falta validação."
      },
      {
        title: "Drama Afetivo",
        text: "Transformar paixão em jogo de ego, ciúme ou testes emocionais desnecessários."
      },
      {
        title: "Começar Sem Acabar",
        text: "Se apaixonar pela fase criativa inicial e abandonar projetos quando chega a rotina de entrega."
      }
    ],
    shieldProtocol: [
      {
        title: "Verba de Prazer Definida",
        text: "Reserve um valor fixo mensal para lazer, viagens e experiências — aproveite 100% sem tocar nas reservas."
      },
      {
        title: "Publicar Antes da Perfeição",
        text: "Defina data de entrega para sua obra autoral e celebre a conclusão, não apenas a inspiração."
      },
      {
        title: "Afeto Sem Jogo",
        text: "Comunique desejos com leveza e franqueza; paixão madura não precisa de testes de poder."
      },
      {
        title: "Parceiro de Execução",
        text: "Combine sua energia criativa com checklists simples para garantir acabamento impecável."
      }
    ]
  },
  6: {
    latinTitle: "Mala Fortuna · Casa do Ofício & Saúde",
    vedicTitle: "Ripu Bhava · Casa da Disciplina & Vitória Diária",
    intro:
      "Quando a Revolução Solar ativa a Sexta Casa, sua maior alavanca está nos sistemas diários: saúde física, organização de processos, domínio técnico do ofício e eliminação de gargalos operacionais.",
    codeSummary: [
      "A Casa 6 é o laboratório da maestria prática: transforma boa intenção em rotina sustentável, agenda limpa, saúde forte e entregas impecáveis.",
      "Na astrologia védica, é um Upachaya (casa de crescimento contínuo): quem ajusta hábitos, alimentação, equipe e método vence obstáculos com folga.",
      "Na prática do ano: melhorar 1% por semana em saúde e processos gera um salto absurdo em 12 meses."
    ],
    archetypes: [
      {
        name: "O Mestre do Ofício",
        subtitle: "Excelência Técnica & Método",
        description: "Refina processos, ferramentas e qualidade de entrega até se tornar referência incontestável."
      },
      {
        name: "O Atleta da Rotina",
        subtitle: "Corpo Forte & Energia Constante",
        description: "Trata sono, treino, exames e alimentação como a base concreta de toda conquista."
      },
      {
        name: "O Organizador",
        subtitle: "Sistemas Que Libertam",
        description: "Elimina retrabalho, delega com clareza e troca correria caótica por fluxo previsível."
      },
      {
        name: "O Solucionador",
        subtitle: "Resolução Cirúrgica de Problemas",
        description: "Encara pendências práticas de frente e limpa travas que se arrastavam há anos."
      }
    ],
    activationSigns: [
      {
        title: "Corpo Respondendo Melhor",
        text: "Exames em dia, sono regulado e disposição constante ao longo da semana de trabalho."
      },
      {
        title: "Agenda Sob Controle",
        text: "Menos incêndios de última hora e mais entregas concluídas no prazo sem exaustão."
      },
      {
        title: "Reconhecimento pela Consistência",
        text: "Clientes e pares confiam tarefas estratégicas a você pela confiabilidade técnica."
      },
      {
        title: "Limpeza Operacional",
        text: "Ferramentas, equipe ou fluxos ineficientes são substituídos por sistemas muito mais leves."
      }
    ],
    blindSpots: [
      {
        title: "Perfeccionismo Ansioso",
        text: "Gastar horas em detalhes mínimos enquanto decisões estratégicas maiores ficam paradas."
      },
      {
        title: "Excesso de Trabalho",
        text: "Virar refém de listas infinitas e ignorar sinais físicos de fadiga ou tensão muscular."
      },
      {
        title: "Hipercrítica",
        text: "Exigir padrão impossível de colegas, equipe ou parceiro afetivo e desgastar relações."
      },
      {
        title: "Servir Demais",
        text: "Absorver tarefas operacionais de todo mundo e ficar sem tempo para os próprios planos."
      }
    ],
    shieldProtocol: [
      {
        title: "Regra do 80/20 Diário",
        text: "Conclua a tarefa de maior impacto antes do meio-dia; o resto da lista só entra se houver energia."
      },
      {
        title: "Check-up Preventivo",
        text: "Agende exames de rotina e pausas semanais obrigatórias — na Casa 6, prevenção vale ouro."
      },
      {
        title: "Delegação Com Critério",
        text: "Documente tarefas repetitivas em 3 passos simples e passe adiante tudo que não exige sua assinatura."
      },
      {
        title: "Gentileza na Cobrança",
        text: "Corrija processos com rigor, mas trate pessoas com calma e reconhecimento explícito."
      }
    ]
  },
  7: {
    latinTitle: "Occasus · Casa das Alianças & Espelhos",
    vedicTitle: "Kalatra Bhava · Casa das Parcerias & Contratos",
    intro:
      "Quando a Revolução Solar destaca a Sétima Casa, o ano gira em torno de parcerias decisivas: amor com compromisso, sociedades empresariais, clientes estratégicos e acordos de ganha-ganha.",
    codeSummary: [
      "Na tradição clássica, a Casa 7 é o eixo do Outro: casamento, namoro sério, contratos assinados, clientes de alto valor e negociações face a face.",
      "Na astrologia védica, é Kalatra Bhava (Casa da União e dos Acordos Públicos): você cresce muito mais acompanhado das pessoas certas do que tentando tudo sozinho.",
      "Na prática do ano: escolher bem quem caminha ao seu lado multiplica resultados afetivos e comerciais."
    ],
    archetypes: [
      {
        name: "O Diplomata",
        subtitle: "Acordos Ganha-Ganha",
        description: "Cria pontes elegantes entre interesses diferentes e fecha contratos duradouros."
      },
      {
        name: "O Parceiro Inteiro",
        subtitle: "Amor Maduro & Compromisso",
        description: "Constrói vínculo afetivo de parceria real, admiração mútua e projetos compartilhados."
      },
      {
        name: "O Sócio Estratégico",
        subtitle: "Complementaridade de Forças",
        description: "Une seu talento a alguém que domina exatamente o que faltava para escalar."
      },
      {
        name: "O Mediador",
        subtitle: "Justiça & Clareza Contratual",
        description: "Estabelece combinados transparentes que protegem relações pessoais e profissionais."
      }
    ],
    activationSigns: [
      {
        title: "Pessoas-Chave Chegando",
        text: "Aparece um par afetivo marcante, um sócio complementar ou um cliente âncora de longo prazo."
      },
      {
        title: "Contratos Formalizados",
        text: "Acordos que eram informais ganham papel assinado, clareza de divisão e compromisso real."
      },
      {
        title: "Relação Subindo de Nível",
        text: "Para quem já tem par, o ano favorece planos em conjunto, viagens marcantes ou oficialização."
      },
      {
        title: "Espelhos Sinceros",
        text: "Conversas francas com parceiros revelam pontos cegos e aceleram sua maturidade."
      }
    ],
    blindSpots: [
      {
        title: "Ceder Para Agradar",
        text: "Aceitar termos desequilibrados no amor ou em sociedades apenas para evitar desconforto."
      },
      {
        title: "Projeção no Outro",
        text: "Esperar que o parceiro ou sócio resolva sozinho o que depende da sua própria postura."
      },
      {
        title: "Acordo Sem Contrato",
        text: "Entrar em sociedade com amigos ou paixões sem definir papéis, metas e cláusula de saída."
      },
      {
        title: "Indecisão Crônica",
        text: "Tentar equilibrar todas as opiniões e adiar posicionamentos claros quando é preciso escolher."
      }
    ],
    shieldProtocol: [
      {
        title: "Contrato Claro Desde o Dia 1",
        text: "Todo acordo societário ou comercial relevante precisa ter escopo, divisão e regra de saída escritos."
      },
      {
        title: "Teste de Alinhamento",
        text: "Antes de selar parceria longa, faça um projeto piloto de 30 a 60 dias para observar valores na prática."
      },
      {
        title: "Reciprocidade Real",
        text: "Observe o equilíbrio entre o que você entrega e o que recebe; ajuste combinados cedo."
      },
      {
        title: "Conversa Mensal de Rumo",
        text: "No amor e nos negócios, reserve uma conversa calma por mês para alinhar expectativas sem mágoa acumulada."
      }
    ]
  },
  8: {
    latinTitle: "Epicataphora · Casa da Virada & Capital Compartilhado",
    vedicTitle: "Randhra Bhava · Casa da Transformação & Poder Profundo",
    intro:
      "Quando a Revolução Solar acende a Oitava Casa, você ingressa em um ciclo de metamorfose profunda: encerramento de estruturas vencidas, reestruturação financeira, aportes, investimentos e renascimento pessoal.",
    codeSummary: [
      "A Casa 8 governa recursos compartilhados, capital de terceiros, créditos, heranças, comissões, impostos e viradas psicológicas irreversíveis.",
      "Na astrologia védica, é Randhra Bhava (Casa da Profundidade e do Oculto): descasca ilusões e entrega poder real para quem não foge da verdade.",
      "Na prática do ano: encerrar o que já morreu libera espaço para uma fase muito mais próspera e autêntica."
    ],
    archetypes: [
      {
        name: "O Alquimista",
        subtitle: "Crise Virando Ouro",
        description: "Transforma encerramentos, desafios e reestruturações em degrau de poder e lucidez."
      },
      {
        name: "O Investidor",
        subtitle: "Capital & Alavancagem Inteligente",
        description: "Opera recursos compartilhados, sociedades, créditos e ativos com visão fria de risco."
      },
      {
        name: "O Estrategista de Bastidores",
        subtitle: "Leitura Profunda do Cenário",
        description: "Enxerga intenções ocultas, cláusulas finas e movimentos antes da maioria perceber."
      },
      {
        name: "O Renascido",
        subtitle: "Desapego Radical do Velho",
        description: "Larga peles antigas com coragem e emerge muito mais inteiro, livre e magnético."
      }
    ],
    activationSigns: [
      {
        title: "Viradas Financeiras Estruturais",
        text: "Quitação de dívidas antigas, renegociações grandes, aportes, seguros ou novos modelos de lucro."
      },
      {
        title: "Fim de Padrões Repetitivos",
        text: "Você enxerga com nitidez o que te travava e encerra um ciclo emocional ou profissional antigo."
      },
      {
        title: "Intimidade Mais Verdadeira",
        text: "Relações superficiais perdem graça; vínculos profundos e leais se fortalecem."
      },
      {
        title: "Intuição Cirúrgica",
        text: "Sua percepção sobre pessoas, negócios e riscos fica excepcionalmente afiada."
      }
    ],
    blindSpots: [
      {
        title: "Resistir ao Encerramento",
        text: "Insistir em manter vivo um modelo, contrato ou vínculo que já cumpriu seu tempo."
      },
      {
        title: "Controle Excessivo",
        text: "Tentar controlar tudo por desconfiança e gerar tensão desnecessária em parcerias."
      },
      {
        title: "Risco Sem Lastro",
        text: "Assumir alavancagem financeira ou promessas de ganho rápido sem auditoria rigorosa."
      },
      {
        title: "Guardar Ressentimentos",
        text: "Alimentar silêncio defensivo em vez de tratar questões delicadas com firmeza e clareza."
      }
    ],
    shieldProtocol: [
      {
        title: "Auditoria Fria de Riscos",
        text: "Revise contratos, impostos, cláusulas e reservas com apoio técnico antes de grandes movimentos."
      },
      {
        title: "Desapego Programado",
        text: "Liste o que já venceu no seu trabalho ou rotina e defina data clara de encerramento elegante."
      },
      {
        title: "Transparência Com Quem Confia",
        text: "Não carregue grandes transições no isolamento; apoie-se em mentor, terapeuta ou aliado leal."
      },
      {
        title: "Margem de Liquidez",
        text: "Mantenha reserva protegida para atravessar qualquer virada com poder de escolha total."
      }
    ]
  },
  9: {
    latinTitle: "Deus · Casa dos Horizontes & Sabedoria",
    vedicTitle: "Dharma Bhava · Casa do Propósito & Expansão",
    intro:
      "Quando a Revolução Solar ilumina a Nona Casa, o ano abre fronteiras: viagens internacionais, estudos elevados, publicações, mercados externos e um salto real de visão de mundo e propósito.",
    codeSummary: [
      "Os antigos chamaram a Casa 9 de Deus (Casa da Visão Superior): rege grandes viagens, conexões estrangeiras, ensino superior, livros, leis e filosofia prática.",
      "Na astrologia védica, é Dharma Bhava (Casa da Fortuna e do Caminho Certo): sorte alinhada quando você amplia horizontes e segue sua verdade.",
      "Na prática do ano: sair da bolha geográfica ou mental traz clientes, mentores e ideias de outro patamar."
    ],
    archetypes: [
      {
        name: "O Explorador Global",
        subtitle: "Fronteiras Abertas",
        description: "Expande negócios, contatos e repertório para além da cidade ou país de origem."
      },
      {
        name: "O Mentor",
        subtitle: "Ensino & Autoridade Intelectual",
        description: "Organiza sua experiência em método, aulas, palestras ou publicações que guiam outros."
      },
      {
        name: "O Visionário",
        subtitle: "Mapa de Longo Prazo",
        description: "Enxerga o jogo em horizonte de 5 anos e posiciona suas escolhas à frente da curva."
      },
      {
        name: "O Peregrino Lúcido",
        subtitle: "Propósito & Ética Viva",
        description: "Alinha carreira e decisões diárias a valores profundos que dão sentido real ao sucesso."
      }
    ],
    activationSigns: [
      {
        title: "Viagens e Convites de Fora",
        text: "Surgem deslocamentos marcantes, intercâmbios, eventos fora do eixo habitual ou clientes remotos."
      },
      {
        title: "Expansão de Repertório",
        text: "Pós-graduação, mentorias de alto nível, idiomas ou livros transformam sua forma de decidir."
      },
      {
        title: "Voz Publicada",
        text: "Aumenta o espaço para ensinar, dar palestras, lançar infoprodutos ou publicar sua visão."
      },
      {
        title: "Otimismo Lúcido",
        text: "Problemas pequenos perdem peso diante de um propósito maior que volta a guiar seu rumo."
      }
    ],
    blindSpots: [
      {
        title: "Teoria Sem Execução",
        text: "Passar o ano estudando, viajando e filosofando sem transformar a visão em entrega concreta."
      },
      {
        title: "Dogmatismo",
        text: "Achar que encontrou a única verdade absoluta e perder escuta para contextos diferentes."
      },
      {
        title: "Fuga Geográfica",
        text: "Usar viagens para escapar de pendências práticas que continuam esperando na volta."
      },
      {
        title: "Promessas Grandes Demais",
        text: "Anunciar projetos ambiciosos antes de validar o primeiro passo operacional."
      }
    ],
    shieldProtocol: [
      {
        title: "Uma Visão, Um Entregável",
        text: "Conecte cada viagem ou formação do ano a um projeto prático com data de lançamento."
      },
      {
        title: "Escuta Intercultural",
        text: "Use cada novo ambiente para fazer perguntas curiosas antes de concluir como as coisas funcionam."
      },
      {
        title: "Base em Ordem Antes de Embarcar",
        text: "Feche pendências financeiras e operacionais antes de viagens longas para expandir com leveza."
      },
      {
        title: "Mentores Acima da Média",
        text: "Escolha referências que já vivem na prática o nível de resultado que você busca."
      }
    ]
  },
  10: {
    latinTitle: "Medium Coeli · Casa do Topo & Autoridade",
    vedicTitle: "Karma Bhava · Casa da Carreira & Legado Público",
    intro:
      "Quando a Revolução Solar coroa a Décima Casa, você entra no ano mais forte para visibilidade profissional, promoções, liderança, reputação de mercado e consolidação do seu nome no topo.",
    codeSummary: [
      "O Medium Coeli (Meio do Céu) é o ponto mais alto da carta: representa status, cargo, marca pessoal, prêmios, autoridade e impacto público.",
      "Na astrologia védica, é Karma Bhava (Casa da Grande Obra): recompensa postura executiva, responsabilidade visível e entregas que deixam legado.",
      "Na prática do ano: assumir o protagonismo da carreira e aparecer nos espaços certos aceleram anos em meses."
    ],
    archetypes: [
      {
        name: "O Soberano",
        subtitle: "Liderança & Autoridade Real",
        description: "Assume o assento principal com serenidade, definindo padrão e direção no seu setor."
      },
      {
        name: "O Construtor de Legado",
        subtitle: "Obra Que Permanece",
        description: "Troca ganhos passageiros por projetos de grande porte que elevam seu nome no mercado."
      },
      {
        name: "O Estrategista Público",
        subtitle: "Visibilidade & Reputação",
        description: "Cuida da marca pessoal, posicionamento e entregas públicas com precisão cirúrgica."
      },
      {
        name: "O Executivo de Resultados",
        subtitle: "Meta Batida & Promoção",
        description: "Transforma ambição em indicadores concretos que tornam sua ascensão inevitável."
      }
    ],
    activationSigns: [
      {
        title: "Convites de Maior Porte",
        text: "Chegam propostas de liderança, cargos maiores, contratos enterprise ou convites de palco."
      },
      {
        title: "Seu Nome Circulando",
        text: "Pessoas fora do seu círculo imediato passam a citar seu trabalho como referência."
      },
      {
        title: "Clareza de Posicionamento",
        text: "Fica evidente pelo que você quer ser reconhecido e quais projetos menores precisam sair."
      },
      {
        title: "Salto de Responsabilidade",
        text: "Decisões sob sua assinatura passam a impactar mais pessoas, receita e prestígio."
      }
    ],
    blindSpots: [
      {
        title: "Viver Só Pelo Cargo",
        text: "Deixar saúde, descanso e vida afetiva em último plano na corrida por metas e status."
      },
      {
        title: "Medo de Aparecer",
        text: "Fazer trabalho excelente nos bastidores e deixar outros levarem o crédito pela sua entrega."
      },
      {
        title: "Rigidez Autoritária",
        text: "Confundir firmeza de liderança com dureza excessiva e perder engajamento da equipe."
      },
      {
        title: "Atalhos de Imagem",
        text: "Priorizar aparência de sucesso em vez da solidez real que sustenta reputação de longo prazo."
      }
    ],
    shieldProtocol: [
      {
        title: "Visibilidade Sem Vaidade",
        text: "Documente e publique seus resultados concretos mensalmente com foco em valor gerado."
      },
      {
        title: "Agenda de Diretoria e Vida",
        text: "Bloqueie descanso e tempo afetivo no calendário com a mesma rigidez de reuniões decisivas."
      },
      {
        title: "Liderança Que Eleva",
        text: "Compartilhe mérito com sua equipe e tome decisões difíceis com transparência e respeito."
      },
      {
        title: "Reputação Acima do Curto Prazo",
        text: "Recuse qualquer acordo que pague bem hoje mas arranhe a credibilidade do seu nome amanhã."
      }
    ]
  },
  12: {
    latinTitle: "Malus Daemon · Casa do Retiro & Maestria Invisível",
    vedicTitle: "Vyaya Bhava · Casa da Liberação & Cura Profunda",
    intro:
      "Quando a Revolução Solar ativa a Décima Segunda Casa, você entra em um ano sagrado de fechamento de ciclo, cura emocional, criação nos bastidores, trabalho internacional/remoto e preparação para um grande renascimento.",
    codeSummary: [
      "A Casa 12 é o encerramento dos 12 passos antes de um novo início na Casa 1: limpa excessos, dissolve cansaços antigos e fortalece sua intuição.",
      "Na astrologia védica, é Vyaya Bhava (Casa da Liberação e Terras Distantes): favorece projetos em bastidores, saúde mental, espiritualidade viva e renda além-fronteiras.",
      "Na prática do ano: desacelerar o ruído externo permite enxergar e preparar o salto mais inteligente da sua vida."
    ],
    archetypes: [
      {
        name: "O Sábio dos Bastidores",
        subtitle: "Estratégia Silenciosa",
        description: "Prepara o próximo grande movimento fora dos holofotes, com foco profundo e zero distração."
      },
      {
        name: "O Curador",
        subtitle: "Saúde Mental & Restauração",
        description: "Encerra desgastes antigos, cuida do sono e da mente e recupera paz interior genuína."
      },
      {
        name: "O Nômade Sutil",
        subtitle: "Terras Distantes & Retiro",
        description: "Encontra clareza em viagens de pausa, natureza, exterior ou trabalho remoto de alta autonomia."
      },
      {
        name: "O Visionário Intuitivo",
        subtitle: "Escuta & Inspiração Pura",
        description: "Recebe ideias originais e soluções elegantes quando silencia a pressa do cotidiano."
      }
    ],
    activationSigns: [
      {
        title: "Alívio ao Soltar Pesos",
        text: "Encerrar compromissos, projetos ou vínculos desgastados traz leveza imediata em vez de culpa."
      },
      {
        title: "Sonhos e Insights Fortes",
        text: "Respostas importantes surgem em momentos de pausa, caminhada, escrita ou meditação."
      },
      {
        title: "Força nos Bastidores",
        text: "Projetos desenvolvidos em silêncio — ou conectados ao exterior — amadurecem com qualidade rara."
      },
      {
        title: "Sono e Mente Restaurados",
        text: "A redução de ruído e excesso de estímulos devolve lucidez emocional e criatividade."
      }
    ],
    blindSpots: [
      {
        title: "Fuga e Procrastinação",
        text: "Confundir necessidade legítima de pausa com evitar decisões práticas e contas do dia a dia."
      },
      {
        title: "Autossabotagem Silenciosa",
        text: "Duvidar do próprio valor nos bastidores ou adiar cobranças justas por culpa inconsciente."
      },
      {
        title: "Excesso de Doação",
        text: "Salvar todo mundo ao redor e esgotar sua própria energia emocional sem perceber."
      },
      {
        title: "Isolamento Prolongado",
        text: "Sumir completamente do radar profissional e esquecer de manter vivas suas pontes-chave."
      }
    ],
    shieldProtocol: [
      {
        title: "Retiro Com Propósito",
        text: "Separe pausas conscientes e terapia/mentoria, mantendo finanças e entregas básicas rigorosamente em dia."
      },
      {
        title: "Diário de Encerramento",
        text: "Escreva o que fica neste ciclo e o que você está construindo em silêncio para lançar no próximo ano."
      },
      {
        title: "Limites Energéticos Claros",
        text: "Diga não a dramas alheios e proteja suas noites de sono contra telas e excesso de estímulo."
      },
      {
        title: "Círculo Pequeno e Fiel",
        text: "Mantenha contato constante com 3 a 5 pessoas de confiança absoluta enquanto prepara sua virada."
      }
    ]
  }
};

function buildHouseGuide(houseId: number): DefinitiveHouseGuide {
  const num = Math.min(12, Math.max(1, Math.round(houseId || 1)));
  const existing = DEFINITIVE_GUIDES[num];
  if (existing) return existing;

  const bp = HOUSE_BLUEPRINTS[num] || HOUSE_BLUEPRINTS[1];
  const raw = REAL_HOUSES_DATA.find((h) => h.num === num) || REAL_HOUSES_DATA[0];
  const focus = FOCUS_MATRIX[num] || {};
  const monthsPlan = HOUSE_MONTHS_PLAN[num] || HOUSE_MONTHS_PLAN[1] || [];

  const cleanText = (v?: string, fallback?: string) => (v && v.trim() ? v.trim() : fallback || raw.tema);

  const trabalho = cleanText(
    focus.trabalho?.theme || focus.trabalho?.headline,
    raw.tema
  );
  const dinheiro = cleanText(
    focus.dinheiro?.theme || focus.dinheiro?.headline,
    raw.tema
  );
  const amor = cleanText(
    focus.amor?.theme || focus.amor?.headline,
    raw.tema
  );

  return {
    houseId: num,
    latinTitle: bp.latinTitle,
    vedicTitle: bp.vedicTitle,
    intro: bp.intro,
    codeSummary: bp.codeSummary,
    structuralMatrix: [
      { dimension: "Trabalho & Carreira", manifestation: trabalho, impact: "Direção prática do ciclo" },
      { dimension: "Dinheiro & Recursos", manifestation: dinheiro, impact: "Fluxo financeiro e margem" },
      { dimension: "Amor & Vínculos", manifestation: amor, impact: "Dinâmica relacional do ano" }
    ],
    dailyLife: {
      trabalho,
      dinheiro,
      amor
    },
    phasesMeta: [
      { phase: 1, title: "Abertura & Calibragem", range: "Meses 1 a 4", summary: raw.fase1 },
      { phase: 2, title: "Ação & Expansão", range: "Meses 5 a 8", summary: raw.fase2 },
      { phase: 3, title: "Colheita & Consolidação", range: "Meses 9 a 12", summary: raw.fase3 }
    ],
    months: monthsPlan.map((m) => ({
      month: m.month,
      title: m.title,
      phase: (m.month <= 4 ? 1 : m.month <= 8 ? 2 : 3) as 1 | 2 | 3,
      action: m.action,
      attention: m.attention
    })),
    genderProfiles: [
      {
        id: "neutro",
        label: "Leitura Direta",
        love: amor,
        work: trabalho,
        alert: bp.blindSpots[0]?.text || ""
      },
      {
        id: "mulher",
        label: "Feminino",
        love: amor,
        work: trabalho,
        alert: bp.blindSpots[0]?.text || ""
      },
      {
        id: "homem",
        label: "Masculino",
        love: amor,
        work: trabalho,
        alert: bp.blindSpots[0]?.text || ""
      },
      {
        id: "lgbtqia",
        label: "LGBTQIA+",
        love: amor,
        work: trabalho,
        alert: bp.blindSpots[0]?.text || ""
      }
    ],
    archetypes: bp.archetypes,
    elementsCompass: [
      { element: "Fogo", signs: "Áries, Leão, Sagitário", style: "Iniciativa direta e presença", opportunity: trabalho },
      { element: "Terra", signs: "Touro, Virgem, Capricórnio", style: "Método, constância e resultado", opportunity: dinheiro },
      { element: "Ar", signs: "Gêmeos, Libra, Aquário", style: "Visão estratégica e conexões", opportunity: bp.intro },
      { element: "Água", signs: "Câncer, Escorpião, Peixes", style: "Intuição e profundidade emocional", opportunity: amor }
    ],
    superpositions: [],
    activationSigns: bp.activationSigns,
    ritual24hSteps: [
      { step: "01", title: "Virada Solar", text: raw.ritual },
      { step: "02", title: "Primeira Ação", text: monthsPlan[0]?.action || raw.fase1 },
      { step: "03", title: "Compromisso do Ciclo", text: `Mantra de ancoragem: ${raw.mantra}` }
    ],
    mantra: raw.mantra,
    blindSpots: bp.blindSpots,
    shieldProtocol: bp.shieldProtocol,
    readings: []
  };
}

const GUIDE_CACHE: Record<number, DefinitiveHouseGuide> = {};

export function getDefinitiveGuide(houseId: number): DefinitiveHouseGuide {
  const num = Math.min(12, Math.max(1, Math.round(houseId || 1)));
  if (!GUIDE_CACHE[num]) {
    GUIDE_CACHE[num] = buildHouseGuide(num);
  }
  return GUIDE_CACHE[num];
}
