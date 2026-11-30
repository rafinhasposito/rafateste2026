# Playbook Passo 1 — Público Perfeito Brasil, Redes Sociais, UTMs & Plano Mestre de SEO (Google)

> **Fase do Projeto:** Passo 1 (antes de codar Painel Admin, validar os 12 vídeos e montar as LPs/Home).  
> **Fontes integradas:** Estudo de Viabilidade Global 2026 · Simulação MiroFish · Regras aprovadas em `05-DOCUMENTOS-E-BANCOS/textos-e-roteiros/roteiros-ads-oficiais-5-dores.md` · Padrão analítico de `/Users/rafaelsposito/Desktop/automacao-meta-ads` · Auditoria real de `index.html`, `robots.txt` e `sitemap.xml`.

---

## 1. Diagnóstico Real de Partida (Sem Achismo)

Hoje ninguém encontra o `protocolosolar.com.br` por dois motivos claros:
1. **Zero tração paga/social estruturada** (redes do produto ainda serão criadas e não há tráfego segmentado com UTMs).
2. **SEO técnico subaproveitado no repositório atual:**
   - `public/sitemap.xml` lista apenas **4 URLs** (`/`, `/tecnologia`, `/termos`, `/privacidade`). As rotas `/casas`, `/casas/1` a `/casas/12` e `/meu-passado` ainda estão fora do sitemap.
   - Apenas `Technology.tsx` e `PartnersLanding.tsx` atualizam `document.title`; as demais páginas herdam o título único do `index.html`.
   - No GitHub Pages, URLs internas sem HTML próprio pré-gerado passam pelo fallback `404.html` — o que enfraquece indexação e rastreamento inicial no Google.

---

## 2. Os Públicos Perfeitos de Teste no Brasil (Meta Ads & TikTok/Reels)

De acordo com o Estudo Global, devemos **validar a conversão no Brasil primeiro (em Reais)** antes de pagar CPM em dólar/euro. O teste nasce dividido pelos perfis reais que compram e validam o produto — **nunca um público genérico único**:

### Público 1 — Céticos & Curiosos ("Prova no Ano Passado") → vai para LP 1 (`ceticos`)
* **Quem:** Homens e Mulheres, **24 a 50 anos**, **Brasil** (ou top 12 capitais/regiões metropolitanas na semana 1 para concentrar verba em polos com cultura de viagem).
* **Segmentação Meta:** **Aberto** (apenas idade, gênero e local — **sem** interesses de astrologia, para não encarecer o leilão e alcançar quem normalmente torce o nariz para horóscopo).
* **Promessa / Ângulo:** Validação reversa — *"Não precisa acreditar: coloque a cidade do seu último aniversário e veja grátis se a Casa ativada bate com o que você viveu."*
* **Métrica-chave:** Custo por Consulta Gratuita do Passado Concluída + taxa de avanço para `R$ 19,90` / `R$ 49,90`.

### Público 2 — Mulheres Millennials · Carreira, Dinheiro & Amor → vai para LP 2 (`ciclo`)
* **Quem:** **Mulheres, 28 a 44 anos** — apontadas no Estudo Global como o **núcleo comprador de maior poder aquisitivo e autonomia de viagem**.
* **Teste comparativo de segmentação (A vs B):**
  * *Conjunto B1 (Interesses):* Mulheres 28–44 com interesses ligados a viagens/turismo + desenvolvimento pessoal + astrologia/bem-estar.
  * *Conjunto B2 (Aberto):* Mulheres 28–44 sem interesse filtrado (para provar nos números qual entrega CPA menor).
* **Promessa / Ângulo (tom maduro aprovado em `roteiros-ads-oficiais-5-dores.md`):** *"Não faz milagre sem você agir — abre uma janela de possibilidades nas decisões do seu próximo ano"* (Casa 02 dinheiro/autovalor, Casa 10 carreira/visibilidade, Casa 05/07 relações).

### Público 3 — Mulheres Geração Z · Rotina Fit & Viagem Curta → vai para LP 3 (`rotina`)
* **Quem:** **Mulheres, 18 a 27 anos** (Instagram Reels, Stories e TikTok).
* **Por que importa:** Maior propensão de entrada rápida por impulso em **`R$ 19,90`** e compartilhamento visual (Cartão de Embarque vertical).
* **Promessa / Ângulo:** Rotina, treino/disciplina (Casa 06) ou renovação pessoal (Casa 01/05) usando o filtro **perto de casa (até 300–1.000 km — viagem de carro ou voo curto de fim de semana)**. Quebra a objeção *"não tenho dinheiro para ir para a Europa"*.

### Público 4 — Teste Paralelo Oceano Azul (Semana 2) · Mulheres 45 a 64 anos
* **Por que está no playbook:** O Estudo Global identificou Gen X / Boomers (`45–65+`) como o segmento de crescimento mais rápido depois dos Millennials, com dinheiro/flexibilidade para viajar e **menos concorrência nos leilões**.
* **Quando ligar:** Assim que os 3 conjuntos acima estiverem rodando com Pixel e UTMs conferidos (`20%` da verba em teste paralelo com linguagem sóbria de novos ciclos).

---

## 3. Compliance Obrigatório Meta Ads & TikTok Ads (2026)

1. **Idade mínima `18+`** em todos os conjuntos.
2. **Proibido usar Atributos Pessoais** (*"Você está quebrada?"*, *"Você nunca consegue manter dieta?"*). Sempre falar em **1ª pessoa** (*"Eu travava toda quarta na dieta até..."*) ou **cenário do ciclo** (*"Anos em que a rotina finalmente engrena..."*).
3. **Proibido citar celebridades** (zero menção a Anitta ou qualquer famosa).
4. **Zero promessa determinista de dinheiro, cura ou sorte garantida.** Regra absoluta: *tendência, clima favorável, janela de possibilidades*.
5. **Separação total de afiliados:** nenhum anúncio ou LP para cliente pode mostrar texto de comissão (`20% Pix`) ou instruções de parceiro.
6. **Transparência na página de destino:** pre-render estático visível ao robô de revisão com os 3 preços claros (`R$ 19,90`, `R$ 49,90`, `R$ 99,90`), sem assinatura oculta, aviso cultural `18+` e links de Termos e Privacidade.

---

## 4. Padrão de Nomenclatura, UTMs e Régua Analítica (Espelho do `automacao-meta-ads`)

Para o futuro Painel do Admin (Passo 2) cruzar **Anúncio × Público × Consulta Gratuita × Venda Real**, **todo link** em anúncios e redes nasce padronizado desde o dia 1:

### Padrão de UTM Obrigatório
`https://protocolosolar.com.br/?utm_source={{origem}}&utm_medium={{meio}}&utm_campaign={{campanha}}&utm_content={{criativo}}&lp={{landing}}`

| Campo | Valores Padronizados | Exemplo Real |
| :--- | :--- | :--- |
| `utm_source` | `meta`, `tiktok`, `instagram`, `youtube`, `google` | `meta` |
| `utm_medium` | `paid`, `organic`, `creator` | `paid` |
| `utm_campaign` | `br_p1_ceticos`, `br_p2_mulheres2844`, `br_p3_genz1827`, `br_p4_mulheres4564` | `br_p2_mulheres2844` |
| `utm_content` | `vid_casa01_espelho_v1`, `vid_passado_ugc_v1`, `vid_casa06_rotina_v1` | `vid_casa01_espelho_v1` |
| `lp` | `ceticos`, `ciclo`, `rotina`, `home` | `ciclo` |

### Régua de Decisão Limpa (herança da revisão de `24/11/2026` no `automacao-meta-ads`)
* **Classificar pelo objetivo configurado:** campanha de Alcance/Engajamento mede alcance deduplicado, CPM e ThruPlay — **nunca** julgar CPA de compra em campanha configurada para alcance.
* **Sem inventar atribuição:** vendas medidas exclusivamente por eventos reais gravados no Supabase + Pixel (com `utm_campaign` / `utm_content`), exibindo `—` quando não houver dado suficiente.
* **Amostra mínima antes de pausar no Stop-Loss:** não matar anúncio com apenas 10 cliques; definir regra operacional (ex.: pausar apenas após `X` cliques únicos no link ou `2x` CPA-alvo em gasto real sem evento de Consulta Gratuita/Checkout).

---

## 5. Estrutura de Divulgação Orgânica (Criação dos Perfis do Zero)

Para quem ainda vai criar as redes do Protocolo Solar, o objetivo dos perfis não é virar "página de horóscopo diário genérico" (conforme Estudo Global, é o modelo saturado). É ser um **canal de planejamento estratégico de aniversário**.

1. **Canais prioritários (todos com o mesmo `@`, link único com UTM orgânica e visual Obsidian + Ouro):**
   * **TikTok** (maior alcance orgânico frio — foco em curiosidade do passado e viagens curtas).
   * **Instagram Reels + Stories** (vitrine visual + prova de acertos do passado + repost de quem fez o cartão).
   * **YouTube Shorts** (alcance perpétuo conectado a buscas do Google).
2. **Os 3 Pilares de Conteúdo Semanal:**
   * **Pilar A — Energia das 12 Casas (seus novos vídeos cinematográficos):** vídeos curtos de 8–12s mostrando visualmente o sentimento da Casa (como o da Casa 01) + legenda direta com *"Quando escolher"* e chamada para testar no link (sem cidade fixa na descrição da Casa).
   * **Pilar B — Quebra de Ceticismo ("Teste o último aniversário"):** roteiros diretos de câmera / POV mostrando uma simulação real de alguém que achava bobagem e conferiu o ano passado gratuitamente.
   * **Pilar C — Quebra de Objeção Prática:** *"Não precisa ir pra Paris"* (exemplos a 200–800 km de carro/voo curto), *"Não sei minha hora exata de nascimento"* (explicando como o sistema trata `12:00` com margem) e *"Para quem trabalha por conta própria"*.
3. **Regra para Futuros Parceiros/Afiliados:** nunca divulgar convite de comissão no perfil principal voltado ao cliente; manter o canal orgânico 100% focado em valor para quem vai usar o site.

---

## 6. Plano Mestre de SEO para o Google (Estrutura + Palavras-Chave + O Que Implementar)

Quando o site for ajustado na etapa técnica (Passo 4), este é o plano exato para o `protocolosolar.com.br` ranquear no Google Brasil (e depois escalar em ES/EN):

### A. Mapa de Palavras-Chave por Intenção Real
1. **Intenção Transacional / Descoberta (Home + `/meu-passado`):**
   * *onde passar o aniversário astrologia*, *onde passar meu aniversário revolução solar*, *calcular revolução solar por cidade*, *relocação revolução solar online*, *como mudar a revolução solar viajando*
2. **Intenção por Área da Vida / Dor (As 12 páginas de Trailer `/casas/1` a `/casas/12` — mina de ouro de SEO orgânico!):**
   * *casa 2 revolução solar dinheiro*, *casa 6 revolução solar saúde e trabalho*, *casa 10 revolução solar carreira sucesso*, *casa 5 revolução solar amor*, *casa 7 revolução solar relacionamento*, *casa 11 revolução solar networking*...
   * Cada Casa terá URL própria (`/casas/1` .. `/casas/12`) com conteúdo humano completo estilo trailer, virando porta de entrada orgânica direta para quem pesquisa aquele tema no Google!
3. **Intenção de Dúvida / Objeção (`/tecnologia` e FAQ na Home):**
   * *não sei meu horário de nascimento revolução solar*, *diferença entre mapa astral e revolução solar*, *preciso viajar longe no aniversário*, *como funciona swiss ephemeris revolução solar*.

### B. Correções Técnicas de SEO a Executar no Repositório (quando autorizadas no Passo 4)
1. **Pré-renderização estática para GitHub Pages no `npm run build`:**
   * Gerar `dist/<rota>/index.html` real para `/`, `/casas`, `/casas/1`..`/casas/12`, `/meu-passado`, `/tecnologia`, `/consultar`, `/parceiros`, `/termos`, `/privacidade`.
   * Benefício duplo: o Googlebot recebe **HTTP 200** com HTML semântico único em cada URL (fim da dependência de JS/404.html) e os robôs de revisão do Meta/TikTok Ads aprovam na hora.
2. **Meta Tags e Dados Estruturados (`Schema.org`) Dinâmicos por Rota:**
   * `<title>` e `<meta name="description">` únicos e sem jargão morto em cada página.
   * `<link rel="canonical">` correto por página + `hreflang` quando ativarmos `/es`, `/en`, `/fr`, `/it`.
   * JSON-LD específico: `WebApplication` + `FAQPage` na Home; `Article` / `BreadcrumbList` em `/casas/:id` e `/tecnologia`.
3. **Expandir `public/sitemap.xml` e revisar `public/robots.txt`:**
   * Incluir todas as rotas públicas indexáveis (especialmente `/casas` e `/casas/1`..`/casas/12`, `/meu-passado` e `/tecnologia`), mantendo `/admin`, `/credits`, `/dashboard`, `/perfil`, `/app/trailer` bloqueados no `robots.txt`.
4. **Checklist Externo (no lançamento):**
   * Verificar propriedade no **Google Search Console** + submeter o novo `sitemap.xml`.
   * Ativar **GA4 + Meta Pixel + TikTok Pixel** vinculados aos mesmos eventos reais do funil.

---

## Próxima Etapa (Passo 2)
Com o Passo 1 fechado aqui, o **Passo 2** é criar o **Documento Técnico de Especificação do Painel de Análise no `/admin`** (modelado em cima de `/Users/rafaelsposito/Desktop/automacao-meta-ads`, cruzando gasto/anúncio/público da Meta com eventos reais de Consulta Gratuita + Pagamentos no Supabase).
