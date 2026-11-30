import { DEFINITIVE_GUIDES } from "./definitiveGuides";

export interface HouseMonthPlanItem {
  month: number;
  title: string;
  action: string;
  attention: string;
}

const HOUSE_11_MONTHS: HouseMonthPlanItem[] =
  DEFINITIVE_GUIDES[11]?.months.map((m) => ({
    month: m.month,
    title: m.title,
    action: m.action,
    attention: m.attention
  })) || [];

export const HOUSE_MONTHS_PLAN: Record<number, HouseMonthPlanItem[]> = {
  1: [
    {
      month: 1,
      title: "Corte da Versão Antiga",
      action: "Listar 3 papéis ou compromissos que você só cumpre por obrigação externa e iniciar sua saída gradual ainda neste mês.",
      attention: "Não esperar permissão ou aprovação de terceiros para assumir o comando das suas escolhas."
    },
    {
      month: 2,
      title: "Renovação de Imagem e Presença",
      action: "Atualizar guarda-roupa, postura visual e presença física com escolhas que comuniquem exatamente quem você está se tornando.",
      attention: "Evitar mudanças apenas estéticas sem sustentar novos limites no dia a dia."
    },
    {
      month: 3,
      title: "Vitalidade e Rotina Física",
      action: "Estruturar rotina inegociável de treino, sono e energia física — a Casa 1 cobra presença corporal forte.",
      attention: "Cuidado com picos de ansiedade tentando resolver tudo na força bruta nos primeiros 90 dias."
    },
    {
      month: 4,
      title: "Lançamento da Iniciativa Solo",
      action: "Tirar do papel o projeto autoral ou decisão profissional que vinha sendo adiada por depender de outros.",
      attention: "Não atropelar aliados próximos por impaciência com o ritmo diferente do seu."
    },
    {
      month: 5,
      title: "Posicionamento Direto no Mercado",
      action: "Ocupar espaços de decisão, falar com mais clareza em reuniões e assumir autoria integral pelas suas ideias.",
      attention: "Vigiar o excesso de autoritarismo ao defender seu ponto de vista."
    },
    {
      month: 6,
      title: "Aceleração de Tração Pessoal",
      action: "Medir quais iniciativas solo geraram maior resposta em reconhecimento e faturamento e dobrar a aposta nelas.",
      attention: "Cortar distrações que sugam tempo sem aumentar sua autonomia."
    },
    {
      month: 7,
      title: "Pico de Magnetismo Pessoal",
      action: "Aproveitar a máxima visibilidade natural para negociar condições melhores, liderar frentes ou se apresentar a novos públicos.",
      attention: "Não confundir visibilidade imediata com vaidade vazia — ancore cada convite em resultado real."
    },
    {
      month: 8,
      title: "Lucro pela Assinatura Própria",
      action: "Transformar a atenção atraída pelo seu posicionamento em propostas comerciais claras e contratos assinados.",
      attention: "Evitar abraçar frentes demais só porque os convites começaram a multiplicar."
    },
    {
      month: 9,
      title: "Blindagem de Energia e Foco",
      action: "Revisar agenda e dizer não com firmeza a demandas que tentam puxar você de volta ao papel antigo.",
      attention: "Conflitos de ego com figuras controladoras podem surgir; responda com postura, não com explosão."
    },
    {
      month: 10,
      title: "Consolidação da Nova Versão",
      action: "Documentar seu novo padrão de atuação, preços, limites e hábitos para que não dependam de motivação.",
      attention: "Não relaxar os cuidados físicos construídos no primeiro semestre."
    },
    {
      month: 11,
      title: "Soberania sobre o Próprio Tempo",
      action: "Organizar o próximo semestre já desenhado ao redor das suas prioridades individuais e projetos principais.",
      attention: "Cuidado para não se isolar afetivamente ao priorizar tanto a independência."
    },
    {
      month: 12,
      title: "Balanço e Preparação de Valor",
      action: "Revisar quanto sua coragem individual rendeu no ano e preparar a base material para escalar ganhos no próximo ciclo.",
      attention: "Fechar pendências pessoais agora para não arrastar peso antigo para o ano seguinte."
    }
  ],
  2: [
    {
      month: 1,
      title: "Auditoria de Caixa e Ralos",
      action: "Mapear todas as entradas, custos fixos, assinaturas esquecidas e dívidas; cortar imediatamente vazamentos invisíveis de dinheiro.",
      attention: "Não ignorar pequenos gastos recorrentes pensando que o volume maior resolve tudo."
    },
    {
      month: 2,
      title: "Reajuste de Preço e Valor",
      action: "Revisar tabela de serviços, propostas comerciais ou remuneração para refletir o real peso da sua entrega atual.",
      attention: "Evitar justificar preço justo por medo de perder clientes que pagam mal."
    },
    {
      month: 3,
      title: "Crenças e Estrutura Bancária",
      action: "Separar contas pessoais e profissionais, definir meta mensal líquida e criar reserva automática intocável.",
      attention: "Não gastar por impulso emocional para compensar cansaço de trabalho."
    },
    {
      month: 4,
      title: "Abertura de Novas Fontes",
      action: "Estruturar pelo menos uma segunda frente de receita (produto, consultoria fechada, comissão ou contrato recorrente).",
      attention: "Manter foco no que traz retorno rápido de caixa antes de inventar projetos complexos."
    },
    {
      month: 5,
      title: "Prospecção de Clientes Maiores",
      action: "Apresentar ofertas mais robustas para clientes com real capacidade de pagamento, focando em margem líquida.",
      attention: "Não baixar seu padrão no primeiro não — refine o argumento de valor."
    },
    {
      month: 6,
      title: "Eficiência de Tempo × Ganho",
      action: "Trocar horas baratas por entregas empacotadas de maior valor unitário e margem.",
      attention: "Vigiar o apego excessivo à segurança que impede trocar clientes ruins por melhores."
    },
    {
      month: 7,
      title: "O Grande Salto Financeiro",
      action: "Fechar os contratos mais lucrativos do ano e negociar prazos e condições com postura tranquila e firme.",
      attention: "Não prometer entregas impossíveis só para assinar um valor maior."
    },
    {
      month: 8,
      title: "Capitalização e Reserva",
      action: "Direcionar o pico de entrada deste trimestre diretamente para ativos e reserva antes de aumentar padrão de custo fixo.",
      attention: "Cuidado com inflação de estilo de vida imediata no primeiro mês de faturamento recorde."
    },
    {
      month: 9,
      title: "Segurança Contratual e Fiscal",
      action: "Organizar documentos, impostos e garantias dos novos contratos para proteger todo ganho construído.",
      attention: "Evitar confiar em acordos informais quando o volume financeiro cresce."
    },
    {
      month: 10,
      title: "Conversão em Patrimônio",
      action: "Consolidar parte dos lucros em investimentos sólidos, bens duráveis ou estrutura própria que valorize no tempo.",
      attention: "Fugir de apostas especulativas sem critério só pela empolgação de caixa positivo."
    },
    {
      month: 11,
      title: "Previsibilidade do Próximo Ano",
      action: "Garantir contratos renovados e recorrência mínima já travada antes mesmo do próximo aniversário chegar.",
      attention: "Não medir seu valor pessoal apenas pelo extrato de um mês isolado."
    },
    {
      month: 12,
      title: "Fechamento Patrimonial do Ciclo",
      action: "Comparar seu patrimônio líquido com o dia do aniversário anterior e definir o novo piso financeiro.",
      attention: "Manter simplicidade operacional e liquidez pronta para o próximo salto."
    }
  ],
  3: [
    {
      month: 1,
      title: "Organização das Ideias em Pauta",
      action: "Escolher os 2 temas principais que vão conduzir sua voz, escrita, ofertas comerciais e conteúdo pelos próximos meses.",
      attention: "Evitar abrir dez projetos intelectuais ao mesmo tempo e não concluir nenhum."
    },
    {
      month: 2,
      title: "Afiação da Mensagem e Pitch",
      action: "Reescrever sua apresentação comercial, bio e propostas para explicar em 30 segundos por que seu trabalho resolve problemas reais.",
      attention: "Não esconder ideias boas esperando o momento perfeito para publicar ou falar."
    },
    {
      month: 3,
      title: "Reativação de Contatos-Chave",
      action: "Entrar em contato direto com pessoas estratégicas, antigos clientes e parceiros com convites objetivos de conversa.",
      attention: "Cuidado com dispersão em conversas longas que não levam a próximo passo prático."
    },
    {
      month: 4,
      title: "Agenda de Reuniões e Viagens Curtas",
      action: "Aumentar circulação física e reuniões presenciais ou rápidas em cidades vizinhas para destravar vendas paradas.",
      attention: "Evitar prometer prazos apertados apenas pelo entusiasmo das reuniões."
    },
    {
      month: 5,
      title: "Acordos Verbais e Testes de Oferta",
      action: "Apresentar propostas diretas em conversas aquecidas e validar argumentos que convertem na hora.",
      attention: "Registrar por escrito todos os combinados verbais antes de iniciar execução."
    },
    {
      month: 6,
      title: "Atualização Técnica Rápida",
      action: "Concluir curso curto ou habilidade prática (negociação, copy, idioma ou ferramenta) aplicada já na semana seguinte.",
      attention: "Não usar estudo infinito como desculpa para adiar prospecção e vendas."
    },
    {
      month: 7,
      title: "Assinatura de Contratos",
      action: "Converter as negociações dos últimos 90 dias em contratos assinados, lançamentos ou entregas formais.",
      attention: "Ler cláusulas e prazos com calma; o ritmo acelerado pode deixar pontas soltas."
    },
    {
      month: 8,
      title: "Amplificação da Sua Mensagem",
      action: "Usar canais digitais, palestras, entrevistas ou textos para alcançar dezenas de vezes mais gente com a mesma clareza.",
      attention: "Não copiar linguagem alheia; seu diferencial está na clareza própria."
    },
    {
      month: 9,
      title: "Filtro de Ruído Mental",
      action: "Reduzir excesso de telas, grupos inúteis e informações soltas para preservar velocidade de execução.",
      attention: "Cuidado com ansiedade e sobrecarga nervosa por tentar responder todo mundo na hora."
    },
    {
      month: 10,
      title: "Colheita via Rede de Indicações",
      action: "Ativar clientes satisfeitos para gerar indicações diretas e transformar bons diálogos em negócios recorrentes.",
      attention: "Agradecer e manter viva a relação com quem abriu portas."
    },
    {
      month: 11,
      title: "Sistematização do Conhecimento",
      action: "Transformar o que você mais explicou no ano em material próprio (guia, método, portfólio ou curso).",
      attention: "Não deixar rascunhos valiosos engavetados na reta final."
    },
    {
      month: 12,
      title: "Balanço de Relações e Próxima Base",
      action: "Avaliar quais conexões e canais geraram resultado real e enxugar tudo o que virou apenas barulho.",
      attention: "Descansar a mente antes de começar o ciclo seguinte."
    }
  ],
  4: [
    {
      month: 1,
      title: "Limpeza Física e Emocional",
      action: "Desapegar de objetos parados, organizar sua casa e encerrar ruídos domésticos que drenavam sua energia silenciosamente.",
      attention: "Não evitar conversas necessárias dentro de casa em nome de paz aparente."
    },
    {
      month: 2,
      title: "Diagnóstico de Moradia e Conforto",
      action: "Melhorar imediatamente sono, ergonomia de trabalho em casa e qualidade do espaço onde você descansa todo dia.",
      attention: "Evitar confundir proteção emocional com isolamento completo do mundo."
    },
    {
      month: 3,
      title: "Limites Saudáveis com Família",
      action: "Definir fronteiras claras sobre responsabilidades que são suas versus expectativas antigas dos outros.",
      attention: "Não reviver mágoas antigas só para provar ponto em discussões familiares."
    },
    {
      month: 4,
      title: "Mapeamento Imobiliário e Patrimonial",
      action: "Pesquisar imóveis, reformas, contratos de aluguel ou estruturas patrimoniais que tragam mais solidez.",
      attention: "Evitar decisões apressadas sem conferir documentação e custos ocultos."
    },
    {
      month: 5,
      title: "Construção do Porto Seguro",
      action: "Investir tempo e recurso na harmonia do lar e em rituais semanais de descanso real longe do celular.",
      attention: "Cuidado com nostalgia paralisante que faz idealizar o passado em vez de construir o presente."
    },
    {
      month: 6,
      title: "Decisão de Ancoragem ou Mudança",
      action: "Avançar com assinatura, reforma ou reorganização estratégica do seu território de vida e trabalho.",
      attention: "Não ceder ao conforto excessivo a ponto de perder ambição profissional."
    },
    {
      month: 7,
      title: "Estabilidade no Centro da Casa",
      action: "Colher maior paz interior e estabilidade emocional para tomar decisões maiores sem desespero.",
      attention: "Proteger privacidade contra palpites de fora nas decisões íntimas."
    },
    {
      month: 8,
      title: "Organização de Legado e Base",
      action: "Regularizar papéis importantes, seguros, reservas de família e tudo que dá tranquilidade duradoura.",
      attention: "Não assumir problemas financeiros de parentes que não mudam de postura."
    },
    {
      month: 9,
      title: "Trabalho Sustentado pela Calma",
      action: "Usar sua nova estabilidade emocional para negociar melhor no trabalho sem aceitar qualquer proposta por medo.",
      attention: "Evitar se esconder em casa quando o mercado chamar você para aparecer."
    },
    {
      month: 10,
      title: "Preparação da Estrutura de Expansão",
      action: "Desenhar os planos de crescimento do próximo ano apoiado numa base doméstica finalmente resolvida.",
      attention: "Manter equilíbrio entre vida privada protegida e presença no mundo."
    },
    {
      month: 11,
      title: "Celebração das Raízes",
      action: "Fortalecer laços com quem realmente apoia você e desfrutar do espaço que construiu com presença.",
      attention: "Não reabrir dramas superados nesta reta final."
    },
    {
      month: 12,
      title: "Base Pronta para o Novo Salto",
      action: "Validar sua segurança emocional e física conquistada e preparar o terreno criativo ou executivo do próximo retorno.",
      attention: "Sair da zona de conforto logo que sentir a base firme."
    }
  ],
  5: [
    {
      month: 1,
      title: "Resgate do Prazer e Autoria",
      action: "Retomar um projeto criativo ou hobby que dá alegria genuína — não só utilidade financeira fria.",
      attention: "Não censurar ideias ousadas cedo demais com perfeccionismo."
    },
    {
      month: 2,
      title: "Assinatura Estética no Trabalho",
      action: "Colocar mais personalidade, estilo e marca autoral no que você produz e apresenta ao público.",
      attention: "Evitar buscar aplauso fácil em tendências que não têm nada a ver com você."
    },
    {
      month: 3,
      title: "Abertura Social e Romance",
      action: "Sair mais, frequentar espaços de cultura, arte e lazer onde pessoas interessantes realmente circulam.",
      attention: "Cuidado com flertes ou promessas dramáticas que consomem foco sem profundidade."
    },
    {
      month: 4,
      title: "Lançamento de Obra ou Projeto",
      action: "Colocar no palco o projeto criativo, produto autoral ou campanha onde sua cara e talento aparecem na frente.",
      attention: "Não recuar na véspera por medo de exposição ou crítica."
    },
    {
      month: 5,
      title: "Tração por Carisma Natural",
      action: "Aproveitar encontros, palcos e apresentações onde sua presença genuína atrai clientes e admiradores.",
      attention: "Vigiar vaidade e necessidade de validação a qualquer custo."
    },
    {
      month: 6,
      title: "Monetização da Criatividade",
      action: "Empacotar sua inspiração em oferta clara ou produto rentável sem perder a alma criativa.",
      attention: "Evitar apostas financeiras arriscadas baseadas apenas em sorte momentânea."
    },
    {
      month: 7,
      title: "Pico de Brilho e Visibilidade",
      action: "Momento máximo para prêmios, reconhecimentos públicos, romances marcantes e exposição de alto impacto.",
      attention: "Não deixar o ego inflar e quebrar parcerias importantes."
    },
    {
      month: 8,
      title: "Consistência na Entrega Autoral",
      action: "Sustentar qualidade após o primeiro aplauso, entregando profundidade além do brilho inicial.",
      attention: "Cuidado com excesso de festas ou dispersão que atrasam entregas sérias."
    },
    {
      month: 9,
      title: "Filtro de Relações e Projetos",
      action: "Separar o que é entusiasmo passageiro do que merece virar relacionamento ou obra duradoura.",
      attention: "Sair de jogos emocionais onde há muito drama e pouca presença real."
    },
    {
      month: 10,
      title: "Construção de Portfólio Sólido",
      action: "Reunir resultados, cases e obras criadas no ano em uma vitrine permanente que vende por você.",
      attention: "Não deixar boas criações dispersas sem registro."
    },
    {
      month: 11,
      title: "Maturidade do Prazer",
      action: "Transformar o ritmo mais leve deste ano em rotina sustentável sem voltar ao peso antigo.",
      attention: "Evitar prometer além da sua capacidade na empolgação criativa."
    },
    {
      month: 12,
      title: "Balanço da Obra Viva",
      action: "Celebrar o que ganhou forma no ano e preparar a disciplina necessária para escalar os frutos.",
      attention: "Organizar método para não perder ritmo na transição de ciclo."
    }
  ],
  6: [
    {
      month: 1,
      title: "Faxina Radical de Hábitos",
      action: "Cortar vícios de agenda, reuniões inúteis e hábitos que sabotam sono, digestão e foco nas primeiras horas do dia.",
      attention: "Não tentar mudar 15 hábitos ao mesmo tempo e desistir na semana 3."
    },
    {
      month: 2,
      title: "Check-up e Base Física",
      action: "Fazer exames, ajustar alimentação e montar treino compatível com a rotina real — corpo primeiro, agenda depois.",
      attention: "Evitar ignorar sinais pequenos de cansaço físico acumulando trabalho."
    },
    {
      month: 3,
      title: "Processos e Ferramenta de Trabalho",
      action: "Padronizar fluxos diários, delegar micro-tarefas repetitivas e limpar a caixa de entrada de pendências.",
      attention: "Cuidado com perfeccionismo excessivo travando entregas que já estão boas."
    },
    {
      month: 4,
      title: "Engrenagem da Rotina de Elite",
      action: "Consolidar blocos de foco profundo diário sem interrupções de mensagens ou urgências fabricadas.",
      attention: "Não criticar com rigidez exagerada quem trabalha com você."
    },
    {
      month: 5,
      title: "Qualidade Visível na Entrega",
      action: "Aplicar precisão técnica impecável nos detalhes do serviço, gerando confiança imediata em clientes e chefes.",
      attention: "Vigiar tendência a assumir trabalho alheio achando que ninguém faz direito."
    },
    {
      month: 6,
      title: "Ajuste de Carga e Equipe",
      action: "Treinar alguém ou criar sistemas claros para que sua produtividade cresça sem esgotar suas horas.",
      attention: "Sinal vermelho para burnout se não houver folga programada na semana."
    },
    {
      month: 7,
      title: "Reconhecimento pela Excelência",
      action: "Colher promoções, renovações ou aumentos gerados diretamente pela consistência e eficiência do seu trabalho.",
      attention: "Não aceitar mais volume sem compensação financeira ou suporte proporcional."
    },
    {
      month: 8,
      title: "Pico de Energia Vital",
      action: "Aproveitar a vitalidade física em alta para concluir projetos técnicos exigentes em metade do tempo habitual.",
      attention: "Evitar autossabotagem abandonando a rotina saudável assim que o aperto passar."
    },
    {
      month: 9,
      title: "Refino de Processos Lucrativos",
      action: "Eliminar os 20% de clientes ou tarefas operacionais que geram 80% do retrabalho na semana.",
      attention: "Não deixar microgerenciamento roubar tempo estratégico."
    },
    {
      month: 10,
      title: "Estilo de Vida Permanente",
      action: "Tornar automático o que antes exigia força de vontade: horário, saúde, entregas e método limpo.",
      attention: "Lembrar que disciplina serve à liberdade, não a transformar você em robô frio."
    },
    {
      month: 11,
      title: "Proteção de Saúde e Fronteiras",
      action: "Blindar descansos, férias curtas e pausas para chegar inteiro no fechamento de ciclo.",
      attention: "Não compensar estresse emocional trabalhando até tarde."
    },
    {
      month: 12,
      title: "Sistema Pronto para Alianças",
      action: "Avaliar quanto seu método multiplicou resultados e preparar estrutura limpa para parcerias maiores.",
      attention: "Evitar voltar ao improviso caótico na virada do ano."
    }
  ],
  7: [
    {
      month: 1,
      title: "Auditoria de Alianças Atuais",
      action: "Revisar sociedades, contratos e relações próximas com honestidade sobre quem soma de verdade e quem só pesa.",
      attention: "Não evitar conversas difíceis por medo de conflito ou rejeição."
    },
    {
      month: 2,
      title: "Padrão Inegociável de Parceria",
      action: "Definir no papel o que busca em sócio, cliente ideal ou relacionamento — competência, valores e limites claros.",
      attention: "Evitar ceder demais nos primeiros acordos só para agradar o outro lado."
    },
    {
      month: 3,
      title: "Abertura para o Outro Lado",
      action: "Circular em ambientes onde seus pares reais estão: mesas qualificadas, jantares, eventos e negociações frente a frente.",
      attention: "Sair da postura solitária de querer resolver tudo sozinho."
    },
    {
      month: 4,
      title: "Encontros e Propostas-Chave",
      action: "Aproximar pessoas complementares cujas habilidades multiplicam as suas e abrir negociações de parceria.",
      attention: "Observar coerência entre discurso bonito e cumprimento de prazos pequenos."
    },
    {
      month: 5,
      title: "Teste Prático em Conjunto",
      action: "Rodar um primeiro projeto piloto, evento ou contrato menor a dois antes de casar patrimônio ou marca.",
      attention: "Não misturar empolgação afetiva com falta de clareza financeira."
    },
    {
      month: 6,
      title: "Alinhamento de Expectativas",
      action: "Acertar papéis, remuneração, autonomia e metas comuns em termos adultos e transparentes.",
      attention: "Evitar engolir incômodos pequenos que viram ressentimento gigante depois."
    },
    {
      month: 7,
      title: "Assinatura e Oficialização",
      action: "Formalizar o grande contrato, sociedade, união estável ou aliança comercial com tudo documentado.",
      attention: "Ler termos jurídicos e comerciais com precisão; zero informalidade neste mês."
    },
    {
      month: 8,
      title: "Força Conjugada no Mercado",
      action: "Apresentar a parceria oficialmente ao mercado ou círculo social e captar oportunidades que antes eram fechadas.",
      attention: "Manter sua identidade individual forte mesmo jogando em dupla."
    },
    {
      month: 9,
      title: "Resolução de Acordos e Disputas",
      action: "Excelente janela para fechar acordos jurídicos, renegociar termos e equilibrar balanços de longo prazo.",
      attention: "Evitar disputas de ego sobre quem merece mais crédito."
    },
    {
      month: 10,
      title: "Lucros e Estabilidade a Dois",
      action: "Consolidar os ganhos vindos das alianças e clientes de alto valor fechados em parceria.",
      attention: "Não negligenciar comunicação frequente após tudo assinado."
    },
    {
      month: 11,
      title: "Planos de Longo Prazo",
      action: "Desenhar metas conjuntas para os próximos 2 a 3 anos em negócios ou vida afetiva com pé no chão.",
      attention: "Cuidado com dependência emocional ou operacional em cima de uma única pessoa."
    },
    {
      month: 12,
      title: "Celebração das Alianças Certas",
      action: "Fortalecer a confiança mútua com quem caminhou junto e encerrar com elegância qualquer vínculo desgastado.",
      attention: "Proteger limites para entrar no próximo ciclo com autonomia limpa."
    }
  ],
  8: [
    {
      month: 1,
      title: "Encarar Pendências Ocultas",
      action: "Levantar sem filtro dívidas, partilhas, impostos, contratos travados ou medos financeiros que você evitava olhar.",
      attention: "Não fugir da realidade nem empurrar decisões delicadas para depois."
    },
    {
      month: 2,
      title: "Cortes Simbólicos e Práticos",
      action: "Encerrar vínculos tóxicos, drenos de dinheiro compartilhado e padrões emocionais que te deixavam vulnerável.",
      attention: "Evitar guerras silenciosas de controle ou vingança; corte limpo e definitivo."
    },
    {
      month: 3,
      title: "Revisão de Patrimônio e Investimentos",
      action: "Reorganizar reservas, aplicações, proteções jurídicas e avaliar acesso a capital de terceiros com critério.",
      attention: "Nunca misturar recursos próprios com quem não tem transparência total."
    },
    {
      month: 4,
      title: "Negociações de Alto Impacto",
      action: "Apresentar projetos a investidores, negociar grandes comissões, partilhas ou reestruturações comerciais.",
      attention: "Cuidado com promessas sedutoras sem lastro documental."
    },
    {
      month: 5,
      title: "Leitura Fria e Estratégia",
      action: "Usar sua intuição cirúrgica nos bastidores para identificar quem tem poder real na mesa de negociação.",
      attention: "Não revelar suas cartas estratégicas antes da hora certa."
    },
    {
      month: 6,
      title: "Cura Profunda e Desapego",
      action: "Trabalhar traumas ou bloqueios internos ligados a confiança, intimidade e poder material.",
      attention: "Vigiar ciúmes, paranoia ou necessidade obsessiva de controlar tudo."
    },
    {
      month: 7,
      title: "O Grande Renascimento",
      action: "Destravar entrada de capital externo, fechamento de partilha favorável ou salto psicológico definitivo.",
      attention: "Gerir grandes quantias ou vitórias emocionais com discrição absoluta."
    },
    {
      month: 8,
      title: "Alavancagem Inteligente",
      action: "Multiplicar estrutura usando recursos, parcerias financeiras ou ativos estratégicos bem protegidos.",
      attention: "Não assumir risco desmedido achando que agora é invencível."
    },
    {
      month: 9,
      title: "Profundidade nas Relações",
      action: "Exigir verdade, lealdade e entrega real nas conexões íntimas e empresariais — zero superficialidade.",
      attention: "Soltar jogos emocionais de poder dentro das relações próximas."
    },
    {
      month: 10,
      title: "Blindagem Silenciosa do Poder",
      action: "Consolidar patrimônio novo, estrutura fiscal e reservas sem necessidade de exibir conquistas.",
      attention: "Não voltar a depender emocionalmente de aprovações alheias."
    },
    {
      month: 11,
      title: "Transmutação Completa",
      action: "Olhar para a crise ou medo do começo do ano e ver exatamente como ele virou força e ativo real.",
      attention: "Manter serenidade e transparência com aliados legítimos."
    },
    {
      month: 12,
      title: "Saída das Profundezas para o Horizonte",
      action: "Preparar visão expandida e leveza para o próximo ciclo depois de um ano de profunda regeneração.",
      attention: "Não carregar desconfiança antiga para novos projetos futuros."
    }
  ],
  9: [
    {
      month: 1,
      title: "Quebra da Bolha Local",
      action: "Diagnosticar onde seu mercado, círculo ou rotina ficou pequeno demais para sua visão atual e traçar plano de expansão.",
      attention: "Não confundir insatisfação legítima com fuga desorganizada sem plano."
    },
    {
      month: 2,
      title: "Idioma, Estudos e Fronteiras",
      action: "Iniciar formação superior, especialização estratégica ou destravamento ativo de segundo idioma aplicado aos negócios.",
      attention: "Evitar virar eterno estudante sem aplicar conhecimento no mundo real."
    },
    {
      month: 3,
      title: "Planejamento de Viagens e Vistos",
      action: "Organizar passagens, documentação, agendas internacionais ou contatos fora do seu estado e país.",
      attention: "Cuidado com otimismo ingênuo negligenciando burocracias e prazos reais."
    },
    {
      month: 4,
      title: "Conexões além das Fronteiras",
      action: "Apresentar sua marca, pesquisa ou trabalho para mercados externos, eventos internacionais ou publicações.",
      attention: "Vigiar arrogância intelectual achando que já sabe tudo."
    },
    {
      month: 5,
      title: "Publicação e Ensino",
      action: "Estruturar seu método para ensinar, palestrar, escrever ou compartilhar visão com alcance muito maior.",
      attention: "Garantir profundidade real no que ensina — não apenas teoria vazia."
    },
    {
      month: 6,
      title: "Movimento Jurídico ou Acadêmico",
      action: "Avançar processos de visto, cidadania, certificações, teses ou questões legais com postura favorável.",
      attention: "Conferir detalhes técnicos com especialistas sem confiar só na sorte."
    },
    {
      month: 7,
      title: "O Clímax de Expansão",
      action: "Viver a viagem transformadora, fechar negócio fora do país ou conquistar aprovação grande esperada.",
      attention: "Não dispersar dinheiro e energia em dez direções diferentes ao mesmo tempo."
    },
    {
      month: 8,
      title: "Autoridade como Referência",
      action: "Assumir o papel de mentor, autor ou voz estratégica respeitada acima da média local.",
      attention: "Permanecer aberto a aprender com culturas e mentes diferentes da sua."
    },
    {
      month: 9,
      title: "Importação de Melhores Práticas",
      action: "Trazer modelos avançados que você viu fora para diferenciar completamente seu negócio local.",
      attention: "Adaptar ideias globais à realidade prática em vez de copiar sem filtro."
    },
    {
      month: 10,
      title: "Consolidação da Nova Visão",
      action: "Estabilizar receitas ligadas ao exterior, ensino, consultoria ou clientes além da sua região original.",
      attention: "Manter compromissos práticos em dia mesmo com a mente mirando alto."
    },
    {
      month: 11,
      title: "Soberania Geográfica",
      action: "Revisar onde quer passar mais tempo no próximo ano com liberdade real de escolha e movimento.",
      attention: "Não prometer presença que não pretende sustentar depois."
    },
    {
      month: 12,
      title: "Preparação para o Topo Público",
      action: "Organizar toda a visão adquirida para convertê-la em cargo, marca e autoridade visível no ciclo seguinte.",
      attention: "Aterrar os grandes planos em metas mensais concretas."
    }
  ],
  10: [
    {
      month: 1,
      title: "Faxina Executiva de Posicionamento",
      action: "Atualizar bio, LinkedIn, portfólio e propostas comerciais para refletir seu nível real — demitindo qualquer sinal de amadorismo.",
      attention: "Não esperar estar 100% pronto com mais um curso; o mercado avalia posicionamento hoje."
    },
    {
      month: 2,
      title: "Corte de Contratos Pequenos",
      action: "Listar projetos e clientes que drenam horas pagando abaixo da sua régua e definir plano de encerramento ou reajuste.",
      attention: "Não manter clientes ruins por medo curto de caixa; eles ocupam a cadeira dos contratos grandes."
    },
    {
      month: 3,
      title: "Estrutura Formal de Autoridade",
      action: "Formalizar empresa, marca, tabela premium e processo comercial à altura de cargos e contratos executivos.",
      attention: "Cuidado com frieza excessiva atropelando parceiros e pessoas próximas nesta subida de exigência."
    },
    {
      month: 4,
      title: "Ataque à Liderança do Nicho",
      action: "Assumir espaço visível: palestras, reuniões de diretoria, entrevistas ou propostas estratégicas para decisores.",
      attention: "Não se esconder novamente nos bastidores deixando outros apresentarem o que você construiu."
    },
    {
      month: 5,
      title: "Propostas Ambiciosas na Mesa",
      action: "Apresentar projetos e escopos maiores para empresas ou clientes de primeira linha sem pedir desculpa pelo preço.",
      attention: "Vigiar perfeccionismo travando entregas decisivas de alta visibilidade."
    },
    {
      month: 6,
      title: "Gestão com Mão Firme e Ética",
      action: "Liderar equipes ou parceiros com clareza de metas e responsabilidade absoluta — seu nome começa a virar selo de garantia.",
      attention: "Qualquer deslize ético ou promessa exagerada cobra preço público pesado neste ciclo."
    },
    {
      month: 7,
      title: "O Salto de Status e Prêmio",
      action: "Colher promoções, convites institucionais, prêmios ou contratos de topo onde decisores vêm até você.",
      attention: "Não baixar a guarda operacional no auge da visibilidade."
    },
    {
      month: 8,
      title: "Consolidação da Nova Faixa de Preço",
      action: "Estabelecer o novo patamar financeiro como padrão permanente de negociação e recusar retrocessos.",
      attention: "Não sacrificar completamente saúde e família pela agenda executiva."
    },
    {
      month: 9,
      title: "Blindagem da Reputação Pública",
      action: "Auditar tudo o que leva sua assinatura pública e garantir excelência consistente em cada entrega.",
      attention: "Evitar disputas públicas desnecessárias com concorrentes menores."
    },
    {
      month: 10,
      title: "Efeito Legado no Setor",
      action: "Documentar seu método e resultados acumulados para que sua marca atraia grandes contas por reputação natural.",
      attention: "Não se isolar numa torre de marfim longe do contato real com clientes-chave."
    },
    {
      month: 11,
      title: "Governança e Delegação Sênior",
      action: "Estruturar time e processos para sustentar o novo porte sem voltar ao trabalho braçal de bastidores.",
      attention: "Abrir espaço para alianças estratégicas no mesmo nível que o seu."
    },
    {
      month: 12,
      title: "Cadeira de Ouro & Próximo Horizonte",
      action: "Consolidar balanço anual do patrimônio e prestígio conquistados e preparar expansão via rede no ciclo seguinte.",
      attention: "Celebrar de fato suas conquistas em vez de só pular para a próxima meta."
    }
  ],
  11: HOUSE_11_MONTHS,
  12: [
    {
      month: 1,
      title: "Desligamento do Ruído Externo",
      action: "Reduzir redes sociais, reuniões desnecessárias e compromissos sociais vazios para ouvir novamente sua intuição.",
      attention: "Não confundir necessidade legítima de silêncio com fuga melancólica das responsabilidades."
    },
    {
      month: 2,
      title: "Encerramento de Ciclos Antigos",
      action: "Dar fechamento definitivo a projetos arrastados, relações desgastadas e culpas do passado antes de plantar algo novo.",
      attention: "Evitar remoer mágoas silenciosas; feche a porta com maturidade e siga."
    },
    {
      month: 3,
      title: "Cuidado com Saúde Mental e Sono",
      action: "Priorizar terapia, descanso profundo, exames preventivos e ambientes silenciosos que zeram o estresse acumulado.",
      attention: "Não ignorar esgotamento físico tentando manter ritmo artificial dos anos anteriores."
    },
    {
      month: 4,
      title: "Incubação Secreta de Projetos",
      action: "Começar a desenhar nos bastidores (sem postar nem anunciar para ninguém) o seu grande projeto do próximo ciclo.",
      attention: "Não revelar planos imaturos para pessoas invejosas ou descrentes."
    },
    {
      month: 5,
      title: "Deep Work sem Plateia",
      action: "Dedicar blocos diários de trabalho solitário e profundo para estudar, escrever ou estruturar sistemas complexos.",
      attention: "Cuidado com autossabotagem escondida em distrações noturnas ou procrastinação."
    },
    {
      month: 6,
      title: "Limpeza de Bastidores",
      action: "Observar quem realmente torce por você longe dos holofotes e afastar influências ocultas que drenam sua energia.",
      attention: "Evitar paranoia sem provas; use discrição elegante e fatos objetivos."
    },
    {
      month: 7,
      title: "Pico de Intuição Estratégica",
      action: "Registrar ideias, insights de madrugada e soluções criativas que surgem espontaneamente no silêncio — há ouro ali.",
      attention: "Testar na prática a viabilidade das intuições antes de apostar tudo de olhos fechados."
    },
    {
      month: 8,
      title: "Perdão Prático e Leveza",
      action: "Soltar ressentimentos antigos e resolver pendências silenciosas que prendiam sua energia no retrovisor.",
      attention: "Não se tornar passivo diante de abusos; silêncio é força, não omissão."
    },
    {
      month: 9,
      title: "Gestação Final da Obra",
      action: "Lapidar seu projeto secreto até estar pronto para ver a luz do dia sem pressa precipitada.",
      attention: "Manter o ritmo calmo mesmo vendo outras pessoas correndo lá fora."
    },
    {
      month: 10,
      title: "Recarga Plena da Bateria",
      action: "Fazer retiro curto, imersão na natureza ou pausa estratégica para consolidar clareza mental de 100%.",
      attention: "Não se isolar a ponto de cortar vínculos afetivos saudáveis."
    },
    {
      month: 11,
      title: "Rascunho do Renascimento (Casa 1)",
      action: "Transformar tudo o que amadureceu no silêncio deste ano num plano objetivo de lançamento para o próximo aniversário.",
      attention: "Não desperdiçar a paz conquistada voltando aos velhos excessos antes da hora."
    },
    {
      month: 12,
      title: "Fechamento Sagrado do Ciclo",
      action: "Agradecer pelo que se fechou em paz e preparar postura firme para entrar em cena com força total no ano novo.",
      attention: "Dormir bem e chegar descansado no dia da virada solar."
    }
  ]
};
