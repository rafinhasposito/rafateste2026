---
name: solar-mobile-storytelling
description: Direção de Storytelling Mobile-First, Personalização 6D (zero texto genérico) e Orquestração de Animações para o dossiê do Protocolo Solar. Use antes de criar ou revisar qualquer cena do resultado, sempre testando ponto a ponto em página de laboratório antes de aplicar na prévia oficial.
---

# Solar Mobile-First Storytelling & Personalização 6D

## 1. Fluxo Obrigatório (Ponto a Ponto no Laboratório)
- **NUNCA** empilhar várias ideias de uma vez diretamente em `/previa-resultado/:houseId`.
- Toda cena ou animação nova deve ser prototipada isoladamente na página de teste (`/lab-dossie`), com 1 a 2 propostas visuais claras para Rafael avaliar no iPhone (`390×740`).
- Somente após aprovação explícita do bloco no `/lab-dossie`, promover o bloco aprovado para `/previa-resultado/:houseId`.

## 2. Motor de Personalização 6D (Zero Genérico)
Todo texto entregue no dossiê deve cruzar automaticamente os dados reais já coletados do viajante — nunca exibir matrizes brutas para o cliente filtrar manualmente:

| Dimensão | Origem Real | Regra de Ouro |
| :--- | :--- | :--- |
| **1. Nome & Destino** | `name` + `activeCity` + `house` | Falar diretamente com o primeiro nome e a cidade escolhida (`{cidade}`, `{em_cidade}`). |
| **2. Idade & Fase Real** | `dob` → idade no próximo aniversário | `< 28` Jovem · `28–39` Expansão · `40+` Maturidade (`modifiers.ts`). Nunca deixar "Maturidade" fixo. |
| **3. Sol & Ascendente** | API Swiss Ephemeris (`sun_sign`, `ascendant`) | Derivar automaticamente o **Elemento** (`Fogo · Terra · Ar · Água`) e cruzar com `prefixosSol` / `prefixosAscendente`. Nunca pedir para o usuário clicar no próprio elemento. |
| **4. Perfil / Gênero** | Campo opcional de 1 toque no perfil/consulta (`Feminino · Masculino · LGBTQIA+ · Neutro`) | Exibir **SOMENTE** a leitura de Trabalho, Amor e Alerta do perfil da pessoa + concordância gramatical. Nunca exibir abas de outros gêneros abertas no dossiê (deixar apenas um micro-ajuste discreto se quiser trocar). |
| **5. Foco Escolhido** | Prisma 3D (`selectedAreaId`) | Recalibrar instantaneamente narrativa, método, alerta e exemplos para a área escolhida. |
| **6. Calendário Real** | `returnDate` (ex.: `09 ago 2027`) | Transformar "Mês 01..12" nos meses reais do ciclo da pessoa (`Ago/27 → Jul/28`). |

## 3. Ritmo de Storytelling Mobile-First (Anti-Caixinha & Anti-Repetição)
- **1 Cena = 1 Virada Emocional:** Cada dobra do celular (`100svh`, `390×740`) precisa avançar a história, nunca repetir o mesmo conceito em outra embalagem (proibido empilhar "3 Pilares" + "3 linhas de Assinatura Astral" falando de Essência/Método duas vezes).
- **Alternância de Ritmo (Respiro vs. Interação):**
  1. **Ato 1 — Convite (Hero):** Card editorial `#FFFDF9` + vídeo real da cidade + Crachá 3D VIP.
  2. **Ato 2 — Clima (Borderless):** Vídeo 4:5 da energia da Casa expandindo no scroll + número vazado atrás.
  3. **Ato 3 — Calibração (Física 3D):** Prisma 3D Ouro 24K para escolher o foco.
  4. **Ato 4 — A Fusão Pessoal (Texto Borderless / Editorial Vivo):** Fundir Essência (Sol) + Método (Ascendente) + Ponto Cego (Alerta) em UMA única jornada conectada ao nome, idade e cidade — sem virar parede de caixas brancas.
  5. **Ato 5 — Na Sua Vida Real (100% Filtrado):** Apenas o perfil da pessoa (Trabalho · Dinheiro · Amor) + Foto da cidade.
  6. **Ato 6 — Linha do Tempo Real (`Ago/27 → Jul/28`):** 3 Fases com os meses reais do aniversário da pessoa + Ritual de 24h em `{cidade}` + Mantra.
  7. **Ato 7 — Passaporte & Rotas:** Passaporte Solar oficial + Outras cidades + Mapa 12 Casas.

## 4. Orçamento de Animação (`apple-design` + `emil-design-eng` + `choreograph`)
- **Assinatura Física:** Máximo 1 peça 3D/tátil por ato; gestos 1:1 interruptíveis, nunca travar scroll vertical (`touch-action: pan-y`).
- **Micro-interações de UI:** `< 240ms`, curva `cubic-bezier(0.23, 1, 0.32, 1)`, feedback tátil `active:scale-[0.98]`, `prefers-reduced-motion` respeitado.
- **Zero Efeito Sem Função:** Cada animação precisa revelar significado (ex.: selo, troca de cena, progresso de fase) — nunca competir com a leitura.
- **Regras Mobile-First Técnicas:** `0px` overflow horizontal (`320–430px`), inputs `>= 16px`, touch targets `>= 44px`, safe-area inferior respeitada.
