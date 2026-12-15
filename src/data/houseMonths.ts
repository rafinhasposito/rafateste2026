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
      title: "Solte o papel que já não serve",
      action: "Observe o que você ainda faz só para agradar os outros e comece a se retirar com calma daquilo que não combina mais com quem você é.",
      attention: "Não espere aprovação de ninguém para tomar as rédeas da sua própria rotina."
    },
    {
      month: 2,
      title: "Atualize a forma como você aparece",
      action: "Renove o visual, a postura e o cuidado com você mesmo para que o lado de fora acompanhe a mudança que já começou por dentro.",
      attention: "Mudar por fora ajuda muito, mas só sustenta quando vem junto com novas atitudes no dia a dia."
    },
    {
      month: 3,
      title: "Coloque o corpo em movimento",
      action: "Cuide do sono, da disposição e do ritmo físico — um ano de recomeço pede energia real no corpo, não só boas intenções na cabeça.",
      attention: "Cuidado com a pressa de querer resolver em um mês o que precisa de ritmo constante."
    },
    {
      month: 4,
      title: "Dê o primeiro passo sem pedir licença",
      action: "Tire da gaveta aquela decisão ou ideia pessoal que você vinha adiando por depender do tempo ou da opinião de outra pessoa.",
      attention: "Firmeza não precisa virar grosseria — avance sem atropelar quem caminha com você."
    },
    {
      month: 5,
      title: "Assuma o seu espaço nas conversas",
      action: "Fale com mais clareza sobre o que pensa, defenda suas ideias sem se desculpar e ocupe o lugar que você já conquistou.",
      attention: "Não confunda coragem com teimosia; ouvir bem continua sendo sinal de força."
    },
    {
      month: 6,
      title: "Olhe o que funcionou e dobre a aposta",
      action: "Veja quais iniciativas deste primeiro semestre deram resposta real e concentre seu tempo nelas em vez de abrir frentes novas.",
      attention: "Diga não para distrações que ocupam a agenda mas não levam você a lugar nenhum."
    },
    {
      month: 7,
      title: "Aproveite a fase de maior presença",
      action: "Sua confiança fica visível para quem está por perto — excelente momento para negociar, liderar ou se apresentar a pessoas novas.",
      attention: "Escolha os convites pelo que eles constroem, não só pelo brilho momentâneo."
    },
    {
      month: 8,
      title: "Transforme iniciativa em resultado concreto",
      action: "Coloque na mesa propostas claras ligadas ao seu nome e à sua forma própria de fazer as coisas.",
      attention: "Não abra mão da sua qualidade só porque os pedidos começaram a aumentar."
    },
    {
      month: 9,
      title: "Proteja os limites que você criou",
      action: "Revise sua agenda e sustente com tranquilidade os nãos necessários para não voltar aos velhos hábitos.",
      attention: "Se alguém tentar puxar você de volta para o papel antigo, responda com calma e postura."
    },
    {
      month: 10,
      title: "Fortaleça quem você se tornou",
      action: "Olhe para trás e reconheça o quanto você amadureceu desde o início do ano — consolidar essa segurança muda o jeito como você decide.",
      attention: "Não diminua suas conquistas por hábito ou excesso de autocrítica."
    },
    {
      month: 11,
      title: "Prepare a estrutura para sustentar o ritmo",
      action: "Organize as rotinas, contas e acordos em volta da sua nova fase para que ela continue de pé com leveza.",
      attention: "Evite carregar sozinho tarefas que já podem ser divididas com outras pessoas."
    },
    {
      month: 12,
      title: "Feche o ano inteiro no comando",
      action: "Faça um balanço sincero do que mudou na sua vida e escolha qual área merece ganhar força no próximo aniversário.",
      attention: "Não termine o ciclo correndo no limite — chegue inteiro e descansado para a próxima virada."
    }
  ],
  2: [
    {
      month: 1,
      title: "Olhe os números sem medo",
      action: "Coloque tudo o que entra e tudo o que sai num lugar simples — clareza financeira começa quando você para de adivinhar.",
      attention: "Evite adiar essa conversa com o próprio bolso achando que depois você vê."
    },
    {
      month: 2,
      title: "Feche os pequenos vazamentos",
      action: "Corte assinaturas esquecidas, gastos por impulso e custos que não trazem retorno nem bem-estar real para sua rotina.",
      attention: "A ideia não é viver na escassez, e sim parar de perder dinheiro com o que nem faz diferença."
    },
    {
      month: 3,
      title: "Revise o valor do seu tempo",
      action: "Compare o que você entrega com o quanto recebe hoje — na Casa 2, cobrar justo pelo que você faz é metade do caminho.",
      attention: "Não dê desconto automático por insegurança antes mesmo de a outra pessoa perguntar."
    },
    {
      month: 4,
      title: "Crie uma nova entrada de dinheiro",
      action: "Pense em um talento, serviço ou recurso que você já tem e que pode gerar renda extra sem virar sua vida de ponta-cabeça.",
      attention: "Fuja de atalhos e promessas fáceis; dinheiro bom cresce com constância."
    },
    {
      month: 5,
      title: "Negocie melhor o que já está na mesa",
      action: "Converse com clareza sobre reajustes, prazos, condições de pagamento ou novos formatos de entrega que aumentem sua margem.",
      attention: "Falar de dinheiro com calma e transparência gera respeito — não deixe o constrangimento decidir por você."
    },
    {
      month: 6,
      title: "Reforce sua reserva de tranquilidade",
      action: "Separe uma parte fixa do que entrar este mês antes de gastar — ter fôlego financeiro muda a qualidade de todas as suas decisões.",
      attention: "Não suba o seu padrão de gastos na mesma velocidade que a renda aumenta."
    },
    {
      month: 7,
      title: "Invista no que multiplica seu trabalho",
      action: "Direcione recursos para ferramentas, aprendizado ou melhorias que economizem seu tempo e aumentem a qualidade do que você entrega.",
      attention: "Diferencie o que é investimento real do que é apenas compra para aliviar cansaço."
    },
    {
      month: 8,
      title: "Aprofunde o que traz mais retorno",
      action: "Olhe com frieza quais frentes ou clientes realmente pagam bem e dê prioridade a eles na sua agenda.",
      attention: "Não prenda suas melhores horas em tarefas que cansam muito e deixam pouco."
    },
    {
      month: 9,
      title: "Colha com pé no chão",
      action: "Aproveite a fase mais fértil do ano para quitar pendências, organizar investimentos e consolidar patrimônio.",
      attention: "Comemore suas vitórias sem perder o controle das contas nos dias de empolgação."
    },
    {
      month: 10,
      title: "Simplifique sua vida material",
      action: "Desapegue de coisas paradas, organize documentos e deixe sua estrutura financeira fácil de acompanhar em cinco minutos.",
      attention: "Evite misturar contas pessoais e profissionais ou misturar dinheiro com favor."
    },
    {
      month: 11,
      title: "Desfrute com consciência",
      action: "Permita-se viver algo que você realmente valoriza — um bom jantar, uma viagem bem planejada ou conforto para o seu dia a dia.",
      attention: "Prosperidade de verdade combina prazer presente com paz no mês seguinte."
    },
    {
      month: 12,
      title: "Balanço do ano e próximo passo",
      action: "Compare sua situação de hoje com a do último aniversário, celebre o avanço e escolha qual energia quer ativar no próximo ciclo.",
      attention: "Não meça seu ano apenas pelo saldo final — note o quanto sua segurança pessoal cresceu."
    }
  ],
  3: [
    {
      month: 1,
      title: "Coloque suas ideias para circular",
      action: "Comece a falar mais claramente sobre o que você faz, pensa e busca — este ano recompensa quem se comunica sem se esconder.",
      attention: "Não espere o texto perfeito nem o cenário ideal para começar a conversar."
    },
    {
      month: 2,
      title: "Aprenda algo prático e imediato",
      action: "Escolha uma habilidade útil que você possa aplicar ainda este mês — um curso curto, um livro direto ou aprender com alguém experiente.",
      attention: "Cuidado com excesso de informação sem colocar nada em prática."
    },
    {
      month: 3,
      title: "Retome boas conversas",
      action: "Mande mensagem para pessoas interessantes que você não vê faz tempo, marque cafés curtos e reaqueça contatos leves.",
      attention: "Ouça com curiosidade genuína em vez de falar só de si mesmo."
    },
    {
      month: 4,
      title: "Mostre seu trabalho com simplicidade",
      action: "Explique o que você oferece em frases curtas e fáceis de entender — quando a pessoa entende rápido, a confiança vem junto.",
      attention: "Evite complicar a fala com termos difíceis quando o simples convence muito mais."
    },
    {
      month: 5,
      title: "Acelere trocas e vendas",
      action: "Momento excelente para apresentar propostas, responder rápido, marcar reuniões objetivas e fazer sua mensagem chegar mais longe.",
      attention: "Não prometa prazos que você não consegue cumprir só no calor da conversa."
    },
    {
      month: 6,
      title: "Mude de ares por alguns dias",
      action: "Uma viagem curta, um passeio diferente ou trabalhar de outro ambiente renova sua criatividade e destrava ideias paradas.",
      attention: "Cuidado com a agenda lotada de compromissos pequenos que picam o seu dia inteiro."
    },
    {
      month: 7,
      title: "Escreva, grave ou ensine o que sabe",
      action: "Transforme o que você domina em conversas úteis, textos, vídeos ou apresentações — sua clareza chama atenção natural nesta fase.",
      attention: "Não trave pensando no julgamento de quem nem faz parte do seu caminho."
    },
    {
      month: 8,
      title: "Feche os acordos que ficaram abertos",
      action: "Revise conversas que esfriaram nos últimos meses e retome com objetividade: sim, não ou próximo passo definido.",
      attention: "Evite deixar mal-entendidos no ar; uma ligação de cinco minutos resolve mais do que dez mensagens."
    },
    {
      month: 9,
      title: "Escolha onde focar sua voz",
      action: "Dos assuntos e canais que você testou este ano, fique com os que trouxeram trocas verdadeiras e deixe o resto de lado.",
      attention: "Dispersão é o único risco real deste ciclo — menos abas abertas, mais profundidade."
    },
    {
      month: 10,
      title: "Cuide da qualidade do que você consome",
      action: "Filtre notícias, redes sociais e conversas vazias para preservar a mente leve e criativa.",
      attention: "Não responda no impulso quando estiver cansado ou irritado."
    },
    {
      month: 11,
      title: "Conecte pessoas e ideias",
      action: "Apresente gente boa entre si, compartilhe aprendizados do ano e fortaleça os laços criados pelas conversas dos últimos meses.",
      attention: "Fale menos por obrigação e mais pelo que realmente importa."
    },
    {
      month: 12,
      title: "Organize as anotações e mire o novo ano",
      action: "Reúna as melhores ideias que surgiram neste ciclo movimentado e decida qual será o foco da sua próxima virada.",
      attention: "Dê um tempo de silêncio para a mente descansar antes do novo aniversário."
    }
  ],
  4: [
    {
      month: 1,
      title: "Olhe com carinho para a sua casa",
      action: "Arrume, limpe e melhore o lugar onde você mora — neste ano, a qualidade do seu espaço influencia diretamente sua paz e sua clareza.",
      attention: "Não trate sua casa apenas como um dormitório entre compromissos."
    },
    {
      month: 2,
      title: "Desacelere o ritmo desnecessário",
      action: "Reduza compromissos sociais feitos por obrigação e reserve noites tranquilas para recarregar de verdade.",
      attention: "Não se sinta culpado por preferir sossego quando todo mundo parece estar correndo."
    },
    {
      month: 3,
      title: "Fortaleça as conversas em família",
      action: "Dê atenção a quem faz parte da sua história — um almoço sem pressa ou uma conversa honesta resolve mais do que parece.",
      attention: "Cuide para não absorver problemas antigos da família como se fossem todos sua responsabilidade."
    },
    {
      month: 4,
      title: "Construa chão firme antes de crescer",
      action: "Organize documentos, reservas, casa ou bases de trabalho; tudo o que você estruturar agora sustenta os próximos anos.",
      attention: "Não queira pular etapas em busca de aplauso rápido — este ciclo valoriza o que dura."
    },
    {
      month: 5,
      title: "Crie um canto seu de foco e descanso",
      action: "Invista em pequenos detalhes que deixam seu dia mais confortável: boa luz, uma cadeira melhor, uma mesa organizada, menos bagunça.",
      attention: "Evite reformas ou compras por impulso sem planejamento claro."
    },
    {
      month: 6,
      title: "Acolha o que precisa de cura íntima",
      action: "Preste atenção nos sentimentos que aparecem quando a rotina silencia — resolver o que incomoda por dentro devolve leveza.",
      attention: "Não se feche completamente; compartilhe o que sente com quem você realmente confia."
    },
    {
      month: 7,
      title: "Receba quem faz bem no seu espaço",
      action: "Abra sua casa para poucas e boas companhias — encontros íntimos e verdadeiros têm mais valor agora do que grandes festas.",
      attention: "Proteja sua privacidade de pessoas que trazem peso ou fofoca."
    },
    {
      month: 8,
      title: "Decisões sólidas sobre moradia ou patrimônio",
      action: "Bom momento para avaliar mudanças de casa, contratos de longo prazo ou melhorias que tragam mais estabilidade.",
      attention: "Decida com calma e pé no chão, sem pressão externa."
    },
    {
      month: 9,
      title: "Colha a paz da rotina bem cuidada",
      action: "Note como sua cabeça funciona melhor quando sua base está em ordem — use essa serenidade para escolhas importantes.",
      attention: "Cuidado para o conforto não virar acomodação na hora de dar o próximo passo."
    },
    {
      month: 10,
      title: "Honre suas raízes sem ficar preso ao passado",
      action: "Guarde o que sua história tem de mais bonito e deixe para trás padrões antigos que já não combinam com sua vida atual.",
      attention: "Saudade é boa quando aquece, não quando impede você de avançar."
    },
    {
      month: 11,
      title: "Prepare a casa para o novo ciclo",
      action: "Doe o que não usa mais, renove pequenos ambientes e deixe espaço físico livre para o ano que vem chegando.",
      attention: "Não acumule coisas nem pendências domésticas para a última semana."
    },
    {
      month: 12,
      title: "Sinta a força da base que você construiu",
      action: "Reconheça o quanto você está mais seguro e inteiro agora, e escolha com clareza onde quer levar essa força no próximo aniversário.",
      attention: "Celebre a virada perto de quem realmente importa para você."
    }
  ],
  5: [
    {
      month: 1,
      title: "Devolva leveza à sua semana",
      action: "Coloque na agenda pelo menos uma atividade feita só pelo prazer de viver — sem meta, sem cobrança e sem precisar render nada.",
      attention: "Não deixe a rotina séria demais apagar o entusiasmo logo no começo do ano."
    },
    {
      month: 2,
      title: "Resgate um desejo criativo antigo",
      action: "Volte a criar algo com a sua cara — um projeto autoral, música, escrita, arte, esporte ou uma ideia que sempre fez seu olho brilhar.",
      attention: "Não mate a criatividade exigindo perfeição já na primeira tentativa."
    },
    {
      month: 3,
      title: "Abra espaço para o romance e o encanto",
      action: "Invista em encontros de qualidade, surpresas simples e presença real — seja para viver uma nova paixão ou reacender a relação atual.",
      attention: "Não fique esperando a pessoa perfeita cair do céu sem se colocar em movimento."
    },
    {
      month: 4,
      title: "Apareça sem pedir desculpa pelo seu brilho",
      action: "Mostre com naturalidade aquilo que você faz bem e deixe sua personalidade aparecer mais no trabalho e na vida social.",
      attention: "Confiança genuína atrai; querer provar valor o tempo todo cansa."
    },
    {
      month: 5,
      title: "Transforme prazer em projeto vivo",
      action: "Veja como um talento natural seu pode ganhar espaço de verdade na sua rotina ou até virar uma nova frente de trabalho.",
      attention: "Não transforme tudo em obrigação pesada — mantenha a graça do processo."
    },
    {
      month: 6,
      title: "Diga sim para boas experiências",
      action: "Aceite convites culturais, viagens leves, jantares e encontros que renovem sua energia e tragam boas histórias.",
      attention: "Divirta-se sem perder a noção dos limites do corpo e do bolso."
    },
    {
      month: 7,
      title: "Pico de magnetismo e expressão",
      action: "Sua energia está naturalmente mais aberta e cativante — ótimo mês para lançar algo autoral, paquerar ou celebrar conquistas.",
      attention: "Evite se envolver em jogos de ego ou ciúme desnecessário."
    },
    {
      month: 8,
      title: "Dê continuidade ao que acendeu em você",
      action: "Escolha o projeto criativo ou vínculo que mais trouxe alegria até aqui e dedique tempo constante para ele amadurecer.",
      attention: "Paixão acende o fogo, mas constância é o que mantém aceso."
    },
    {
      month: 9,
      title: "Celebre quem você é sem comparações",
      action: "Pare de medir seu ritmo pela régua alheia e curta as conquistas únicas que você construiu neste ciclo.",
      attention: "Cuidado com excessos ou decisões impulsivas só para fugir do tédio."
    },
    {
      month: 10,
      title: "Compartilhe sua alegria com quem importa",
      action: "Crie momentos memoráveis com amigos, família, filhos ou parceiro — a presença inteira vale mais que qualquer presente caro.",
      attention: "Não deixe o celular roubar a atenção dos melhores momentos."
    },
    {
      month: 11,
      title: "Colha os frutos da sua autenticidade",
      action: "Observe o quanto ser mais fiel ao seu jeito atraiu pessoas e oportunidades mais alinhadas com você.",
      attention: "Evite voltar ao modo automático só porque o ano está chegando ao fim."
    },
    {
      month: 12,
      title: "Feche o ano com gratidão e leveza",
      action: "Guarde o que trouxe vida nova para sua rotina e escolha com carinho o próximo foco do seu aniversário.",
      attention: "Planeje uma comemoração que realmente tenha a sua cara."
    }
  ],
  6: [
    {
      month: 1,
      title: "Arrume o básico da sua rotina",
      action: "Comece pequeno e realista: horário de dormir, água, alimentação simples e movimento diário — o corpo responde rápido quando você cuida dele.",
      attention: "Não tente mudar dez hábitos numa segunda-feira só para desistir na sexta."
    },
    {
      month: 2,
      title: "Faça um check-up sem enrolar",
      action: "Resolva exames, consultas pendentes e cuidados com saúde que você vem empurrando há meses — prevenção é a melhor escolha deste ano.",
      attention: "Não ignore sinais pequenos de cansaço, dor ou insônia."
    },
    {
      month: 3,
      title: "Limpe o excesso da sua agenda",
      action: "Olhe a sua semana e corte tarefas repetitivas ou compromissos mal combinados que drenam seu tempo sem trazer resultado.",
      attention: "Estar ocupado o dia inteiro não significa avançar."
    },
    {
      month: 4,
      title: "Crie um método que trabalhe por você",
      action: "Organize pastas, listas, ferramentas e horários fixos para o que é importante — menos improviso significa mais paz na cabeça.",
      attention: "Cuidado com perfeccionismo: sistema simples que você usa vence planilha linda que fica parada."
    },
    {
      month: 5,
      title: "Eleve o padrão da sua entrega",
      action: "Capriche nos detalhes do seu trabalho diário; este ciclo recompensa quem entrega bem feito e cumpre o que promete.",
      attention: "Não assuma o trabalho mal feito dos outros só para evitar conversas francas."
    },
    {
      month: 6,
      title: "Ajuste o ritmo para sustentar o fôlego",
      action: "Avalie o que realmente funcionou na sua saúde e na sua rotina até aqui e ajuste o que ficou pesado demais.",
      attention: "Descanso faz parte da produtividade — trabalhar exausto só gera retrabalho."
    },
    {
      month: 7,
      title: "Colha a disposição de um corpo em ordem",
      action: "Use o ganho de clareza mental e energia física para destravar tarefas que antes pareciam difíceis demais.",
      attention: "Não relaxe nos hábitos básicos justamente quando eles começarem a dar resultado."
    },
    {
      month: 8,
      title: "Melhore o ambiente onde você trabalha",
      action: "Organize seu espaço, negocie melhores condições ou divida demandas de forma mais justa com a equipe.",
      attention: "Evite reclamar em silêncio — proponha ajustes objetivos."
    },
    {
      month: 9,
      title: "Simplifique para ganhar qualidade",
      action: "Concentre sua energia nas poucas entregas que realmente fazem diferença e elimine o ruído ao redor.",
      attention: "Cuidado com a mania de criticar cada detalhe em você e nos outros."
    },
    {
      month: 10,
      title: "Proteja seu sono e sua calma",
      action: "Desligue telas mais cedo, crie pequenos rituais de pausa e mantenha a mente limpa na reta final do ano.",
      attention: "Ansiedade cresce quando você tenta controlar tudo ao mesmo tempo."
    },
    {
      month: 11,
      title: "Consolide os hábitos que ficam para a vida",
      action: "Escolha os 2 ou 3 cuidados que transformaram seu bem-estar este ano e transforme-os em padrão permanente.",
      attention: "Não se cobre rigidez militar; constância leve dura muito mais."
    },
    {
      month: 12,
      title: "Chegue leve e inteiro à próxima virada",
      action: "Feche pendências práticas, agradeça ao seu corpo pelo ano que sustentou e escolha a próxima Casa com calma.",
      attention: "Evite deixar tudo para a última semana do ciclo."
    }
  ],
  7: [
    {
      month: 1,
      title: "Saia do modo solitário",
      action: "Observe onde você insiste em carregar tudo sozinho e abra espaço genuíno para construir a dois — no amor ou no trabalho.",
      attention: "Autonomia é ótima, mas fechar o coração por defesa afasta boas parcerias."
    },
    {
      month: 2,
      title: "Deixe claro o que você busca numa relação",
      action: "Pense com honestidade sobre que tipo de parceria faz bem para você hoje e pare de aceitar menos só por hábito.",
      attention: "Não projete num novo encontro frustrações de histórias antigas."
    },
    {
      month: 3,
      title: "Invista em escuta verdadeira",
      action: "Converse sem pressa com quem divide a vida ou projetos com você; ouvir o outro lado com calma destrava nós antigos.",
      attention: "Querer ter razão na discussão quase sempre custa a harmonia da relação."
    },
    {
      month: 4,
      title: "Dê atenção aos encontros que chegam",
      action: "Este é um ano fértil para conhecer alguém especial ou encontrar um parceiro de negócios complementar — esteja disponível.",
      attention: "Observe atitudes concretas, não apenas afinidade inicial na conversa."
    },
    {
      month: 5,
      title: "Alinhe acordos de forma justa",
      action: "Coloque na mesa o que cada um espera, combina e entrega — relações fortes nascem de clareza mútua.",
      attention: "Não engula incômodos pequenos para parecer fácil de lidar; eles crescem no silêncio."
    },
    {
      month: 6,
      title: "Fortaleça o nós sem apagar o eu",
      action: "Crie planos conjuntos, viagens a dois ou metas compartilhadas mantendo o respeito à individualidade de cada lado.",
      attention: "Equilíbrio é a chave: nem distância fria, nem dependência emocional."
    },
    {
      month: 7,
      title: "Momento de decisões afetivas e parcerias",
      action: "Conversas importantes tendem a amadurecer agora — ótimo período para oficializar compromissos, contratos ou novos passos a dois.",
      attention: "Decida por convicção e paz, nunca por medo de ficar só."
    },
    {
      month: 8,
      title: "Cuide da qualidade da convivência",
      action: "Pequenos gestos diários, elogios sinceros e tempo sem distrações renovam qualquer relação duradoura.",
      attention: "Não dê quem está ao seu lado como garantido."
    },
    {
      month: 9,
      title: "Colha a força de caminhar acompanhado",
      action: "Perceba o quanto boas alianças multiplicam resultados e tornam os desafios mais leves.",
      attention: "Agradeça e reconheça o papel de quem somou com você."
    },
    {
      month: 10,
      title: "Resolva pendências com diplomacia",
      action: "Se existir algum assunto mal resolvido com alguém importante, procure uma conversa madura e direta para limpar o clima.",
      attention: "Evite indiretas ou esperar que o outro adivinhe o que você pensa."
    },
    {
      month: 11,
      title: "Avalie quais parcerias seguem com você",
      action: "Valorize as relações recíprocas que cresceram este ano e encerre com respeito o que ficou unilateral.",
      attention: "Reciprocidade se vê na prática, não na promessa."
    },
    {
      month: 12,
      title: "Celebre os laços e mire o novo ciclo",
      action: "Reconheça o quanto você amadureceu na forma de se relacionar e escolha o foco do seu próximo aniversário.",
      attention: "Entre no novo ciclo com o coração leve e sem contas emocionais abertas."
    }
  ],
  8: [
    {
      month: 1,
      title: "Encare o que já terminou",
      action: "Olhe com coragem para hábitos, projetos ou situações que já perderam a vida e pare de gastar energia tentando remendar o que acabou.",
      attention: "Adiar um corte necessário só prolonga o cansaço."
    },
    {
      month: 2,
      title: "Faça uma limpeza profunda",
      action: "Organize dívidas, pendências antigas, papéis engavetados e assuntos que você vinha evitando enfrentar.",
      attention: "Encarar a realidade de frente traz alívio muito mais rápido do que parece."
    },
    {
      month: 3,
      title: "Converse sobre o que realmente importa",
      action: "Menos conversa superficial e mais verdade — na Casa 8, vínculos rasos perdem espaço para relações sinceras e profundas.",
      attention: "Evite jogos de controle ou testar a lealdade das pessoas sem motivo."
    },
    {
      month: 4,
      title: "Organize dinheiro compartilhado e acordos",
      action: "Bom momento para revisar impostos, sociedades, investimentos, empréstimos ou finanças divididas com outras pessoas.",
      attention: "Leia cada linha com calma antes de assinar ou assumir compromissos longos."
    },
    {
      month: 5,
      title: "Atravessar a mudança sem voltar atrás",
      action: "Quando a versão antiga começa a sair de cena, o meio do caminho parece estranho — confie no processo e siga firme.",
      attention: "Não volte para situações desgastadas só porque elas eram familiares."
    },
    {
      month: 6,
      title: "Recupere sua força emocional",
      action: "Cuide da mente, faça terapia, converse com quem tem profundidade ou dê espaço para elaborar o que mudou dentro de você.",
      attention: "Ser forte não significa esconder o que sente o tempo todo."
    },
    {
      month: 7,
      title: "O ponto de virada silencioso",
      action: "Você começa a perceber que sobreviveu ao que parecia difícil e saiu muito mais lúcido e menos vulnerável a pressões externas.",
      attention: "Use essa lucidez para construir, nunca para guardar rancor."
    },
    {
      month: 8,
      title: "Renegocie em outro patamar",
      action: "Com menos apegos e mais clareza do seu valor, ótimo momento para fechar acordos mais maduros ou reestruturar recursos.",
      attention: "Não aja por vingança nem por pressa; decida com cabeça fria."
    },
    {
      month: 9,
      title: "Sinta a leveza depois do desapego",
      action: "Observe quanto espaço novo se abriu na sua agenda e na sua mente depois de soltar o que pesava.",
      attention: "Não preencha esse espaço imediatamente com problemas parecidos."
    },
    {
      month: 10,
      title: "Fortaleça a intimidade verdadeira",
      action: "Valorize as pessoas que ficaram ao seu lado na transformação — confiança provada na prática vale ouro.",
      attention: "Mantenha discrição sobre seus planos enquanto eles ainda estão ganhando forma."
    },
    {
      month: 11,
      title: "Desenhe a nova fase com pés firmes",
      action: "Use tudo o que aprendeu sobre seus limites e desejos reais para escolher um caminho muito mais autêntico.",
      attention: "Não carregue culpas antigas para o próximo capítulo."
    },
    {
      month: 12,
      title: "Renascer pronto para um novo tempo",
      action: "Feche a porta do ciclo que transformou você por dentro e prepare-se para uma virada muito mais livre.",
      attention: "Honre a coragem que você teve este ano — você não é mais a mesma pessoa."
    }
  ],
  9: [
    {
      month: 1,
      title: "Levante o olhar além da rotina",
      action: "Dê um passo atrás para enxergar sua vida de cima: para onde você quer ir nos próximos anos, não só nesta semana?",
      attention: "Não deixe urgências pequenas roubarem o espaço dos seus sonhos maiores."
    },
    {
      month: 2,
      title: "Planeje uma experiência fora do habitual",
      action: "Comece a desenhar uma viagem marcante, um intercâmbio, um retiro ou contato com uma cultura diferente da sua.",
      attention: "Não adie só porque ainda não tem cada detalhe resolvido — coloque a data no radar."
    },
    {
      month: 3,
      title: "Aprofunde o que expande sua mente",
      action: "Escolha um estudo, idioma, livro ou mentoria que mude de verdade a forma como você enxerga o mundo e o seu trabalho.",
      attention: "Estude o que faz sentido para sua vida real, não só o que está na moda."
    },
    {
      month: 4,
      title: "Conecte-se com gente de fora da sua bolha",
      action: "Converse com pessoas de outras cidades, países ou áreas diferentes — visões novas trazem respostas que você não achava no mesmo lugar.",
      attention: "Chegue com curiosidade aberta, sem achar que já sabe tudo."
    },
    {
      month: 5,
      title: "Coloque o pé na estrada",
      action: "Excelente período para viajar, conhecer novos lugares ou levar seu trabalho para além das fronteiras de sempre.",
      attention: "Cuide da documentação e da logística básica para aproveitar sem estresse."
    },
    {
      month: 6,
      title: "Compartilhe sua visão de mundo",
      action: "Escreva, ensine, dê uma palestra ou organize o que você aprendeu — sua experiência agora inspira quem está chegando.",
      attention: "Compartilhe com humildade; inspirar é muito diferente de dar sermão."
    },
    {
      month: 7,
      title: "Aposte mais alto com confiança",
      action: "Otimismo e visão ampla estão no auge — ótimo mês para candidaturas ambiciosas, projetos internacionais ou grandes mudanças de direção.",
      attention: "Combine entusiasmo com planejamento prático para a ideia parar de pé."
    },
    {
      month: 8,
      title: "Transforme aprendizado em escolha real",
      action: "Pegue as descobertas das viagens e estudos deste ano e aplique diretamente no jeito como você vive e trabalha.",
      attention: "Evite viver só no plano das ideias sem mudar nada na segunda-feira."
    },
    {
      month: 9,
      title: "Busque sentido, não só movimento",
      action: "Pergunte-se o que realmente dá propósito aos seus dias e alinhe suas escolhas com o que você acredita de verdade.",
      attention: "Não fuja de decisões práticas se escondendo em filosofias."
    },
    {
      month: 10,
      title: "Resolva papéis e horizontes de longo prazo",
      action: "Bom momento para organizar vistos, certificações, diplomas, contratos maiores ou planos para o ano seguinte.",
      attention: "Revise detalhes chatos com atenção para não tropeçar no básico."
    },
    {
      month: 11,
      title: "Junte as histórias que mudaram seu olhar",
      action: "Olhe o quanto sua cabeça ficou maior desde o último aniversário e valorize a liberdade que ganhou.",
      attention: "Não volte a pensar pequeno por medo da opinião de quem nunca saiu do lugar."
    },
    {
      month: 12,
      title: "Escolha o próximo destino do seu ciclo",
      action: "Com a visão renovada, decida qual energia quer ancorar na sua próxima virada solar.",
      attention: "Mantenha a curiosidade viva — ela é o melhor motor que você conquistou este ano."
    }
  ],
  10: [
    {
      month: 1,
      title: "Defina o grande objetivo profissional do ano",
      action: "Escolha uma conquista clara de carreira ou negócio que você quer olhar em dezembro e saber que tirou do papel.",
      attention: "Tentar abraçar cinco metas gigantes ao mesmo tempo tira força de todas elas."
    },
    {
      month: 2,
      title: "Organize sua reputação e sua vitrine",
      action: "Atualize a forma como o mercado vê você — portfólio, perfil, apresentação, postura — deixando claro o nível que você entrega hoje.",
      attention: "Não deixe uma imagem antiga contar uma história menor do que a sua capacidade atual."
    },
    {
      month: 3,
      title: "Mostre consistência onde importa",
      action: "Assuma entregas visíveis, cumpra prazos com folga e torne-se a pessoa em quem todos confiam quando o assunto é sério.",
      attention: "Evite prometer mais do que consegue entregar só para impressionar."
    },
    {
      month: 4,
      title: "Sente à mesa das decisões",
      action: "Participe mais das conversas estratégicas, leve soluções prontas em vez de problemas e posicione-se como liderança natural.",
      attention: "Autoridade verdadeira vem de preparo e calma, não de falar mais alto."
    },
    {
      month: 5,
      title: "Dê um passo maior na carreira",
      action: "Bom momento para pedir uma promoção, lançar um produto principal, apresentar um grande projeto ou fechar um cliente de peso.",
      attention: "Não diminua o próprio pedido por medo de parecer ambicioso demais."
    },
    {
      month: 6,
      title: "Ajuste a rota com olho no resultado",
      action: "Olhe com franqueza o que está trazendo reconhecimento real e corte tarefas secundárias que só consomem prestígio e tempo.",
      attention: "Não deixe a vida pessoal e o descanso zerarem no meio da escalada."
    },
    {
      month: 7,
      title: "Pico de visibilidade e reconhecimento",
      action: "Seu nome circula mais agora — aproveite convites, entrevistas, projetos de destaque e conversas com tomadores de decisão.",
      attention: "Mantenha os pés no chão e o mesmo cuidado com os detalhes que trouxeram você até aqui."
    },
    {
      month: 8,
      title: "Consolide sua autoridade no tema",
      action: "Mostre resultados concretos do seu trabalho e fortaleça alianças com pessoas que decidem e respeitam a sua entrega.",
      attention: "Não entre em disputas pequenas de vaidade no ambiente de trabalho."
    },
    {
      month: 9,
      title: "Colha o respeito construído",
      action: "Momento de firmar contratos mais sólidos, melhorar condições e assumir responsabilidades compatíveis com sua maturidade.",
      attention: "Lembre-se de reconhecer quem ajudou a construir seus resultados."
    },
    {
      month: 10,
      title: "Equilibre ambição com vida fora do trabalho",
      action: "Com a carreira em alta, proteja momentos inegociáveis com família, saúde e descanso para sustentar o sucesso sem esgotamento.",
      attention: "Ganhar lá fora e perder a paz dentro de casa nunca é bom negócio."
    },
    {
      month: 11,
      title: "Estruture o legado deste ano",
      action: "Documente conquistas, organize processos e prepare o terreno para que esse novo patamar se mantenha no próximo ciclo.",
      attention: "Não acomode nem baixe a guarda antes de fechar as entregas do ano."
    },
    {
      month: 12,
      title: "Celebre o marco e escolha o próximo ciclo",
      action: "Reconheça o degrau que você subiu este ano e escolha com sabedoria qual área da vida merece atenção no próximo aniversário.",
      attention: "Depois de um ano intenso de realizações, respeite seu corpo e comemore de verdade."
    }
  ],
  11: HOUSE_11_MONTHS,
  12: [
    {
      month: 1,
      title: "Baixe o volume do mundo",
      action: "Crie pausas reais de silêncio na sua semana — neste ano, as melhores respostas não aparecem na correria, e sim quando você desacelera.",
      attention: "Não confunda desacelerar com preguiça; você está economizando energia para o que realmente importa."
    },
    {
      month: 2,
      title: "Feche ciclos sem drama",
      action: "Observe o que já cumpriu sua missão na sua vida — projetos, hábitos ou desgastes antigos — e comece a encerrar com paz.",
      attention: "Não force a barra tentando empurrar portas que claramente não querem abrir agora."
    },
    {
      month: 3,
      title: "Cuide da mente e do sono",
      action: "Priorize dormir bem, reduzir excesso de telas e dar atenção real à sua saúde emocional e espiritual.",
      attention: "Ignorar o cansaço acumulado cobra caro mais adiante."
    },
    {
      month: 4,
      title: "Trabalhe nos bastidores com calma",
      action: "Excelente período para estudar, escrever, planejar e construir algo importante longe dos holofotes e da pressão externa.",
      attention: "Não conte seus planos antes da hora para quem ainda não consegue entendê-los."
    },
    {
      month: 5,
      title: "Escute a sua intuição",
      action: "Preste atenção nos sinais sutis, nos sonhos e naquela sensação silenciosa de sim ou não diante de pessoas e escolhas.",
      attention: "Use a intuição como bússola, mas confira os fatos práticos antes de decisões grandes."
    },
    {
      month: 6,
      title: "Afaste-se do que drena sua paz",
      action: "Diminua contato com ambientes barulhentos, fofocas e relações que deixam você esgotado depois de cada encontro.",
      attention: "Proteger sua energia não exige conflito — basta escolher melhor onde estar."
    },
    {
      month: 7,
      title: "Clareza que surge no silêncio",
      action: "Anote ideias e soluções que aparecerem em caminhadas, banhos ou momentos tranquilos — há muita lucidez nesta fase.",
      attention: "Não se cobre resultados imediatos em um ciclo feito para maturação profunda."
    },
    {
      month: 8,
      title: "Perdoe e solte o peso antigo",
      action: "Deixe ir mágoas velhas e pendências silenciosas que prendiam sua cabeça no retrovisor — perdoar liberta principalmente você.",
      attention: "Perdoar não significa aceitar desrespeito de novo; paz também tem limites."
    },
    {
      month: 9,
      title: "Lapide o que está nascendo em silêncio",
      action: "Continue cuidando com carinho daquele projeto ou mudança interna até sentir que ele está realmente pronto.",
      attention: "Não se compare com quem está vivendo um ano de exposição lá fora — cada ciclo tem seu papel."
    },
    {
      month: 10,
      title: "Recarregue a bateria por completo",
      action: "Se puder, faça uma pausa perto da natureza, do mar ou num lugar tranquilo para limpar completamente a mente.",
      attention: "Cuide para o recolhimento saudável não virar isolamento das pessoas que amam você."
    },
    {
      month: 11,
      title: "Desenhe o grande recomeço",
      action: "Transforme tudo o que ficou claro no silêncio deste ano em um plano simples e firme para colocar no mundo após o próximo aniversário.",
      attention: "Não queime a paz conquistada voltando aos excessos antigos antes da hora."
    },
    {
      month: 12,
      title: "Encerre leve e pronto para aparecer",
      action: "Agradeça pelo descanso, pela cura e pela lucidez deste ciclo — você está pronto para entrar em cena renovado.",
      attention: "Chegue descansado e sereno no dia da sua virada solar."
    }
  ]
};
