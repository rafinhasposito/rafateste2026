import fs from "node:fs";
import path from "node:path";

const DIST_DIR = path.resolve(process.cwd(), "dist");
const BASE_URL = "https://protocolosolar.com.br";
const INDEX_HTML_PATH = path.join(DIST_DIR, "index.html");

if (!fs.existsSync(INDEX_HTML_PATH)) {
  console.error("[prerender-seo] dist/index.html not found. Run vite build first.");
  process.exit(1);
}

const baseHtml = fs.readFileSync(INDEX_HTML_PATH, "utf8");

const HOUSE_SEO = [
  { id: 1, title: "Casa 01 na Revolução Solar — Autonomia, Protagonismo & Novo Começo", desc: "Entenda o que significa passar o aniversário na Casa 01 da Revolução Solar: liderança pessoal, projetos solo, presença e recomeço de ciclo." },
  { id: 2, title: "Casa 02 na Revolução Solar — Dinheiro, Prosperidade & Caixa Forte", desc: "Descubra como a Casa 02 na Revolução Solar ativa valorização financeira, receita, preço justo e estabilidade material no seu novo ano." },
  { id: 3, title: "Casa 03 na Revolução Solar — Comunicação, Vendas & Movimento", desc: "Veja como ativar a Casa 03 no seu aniversário: fala destravada, vendas, reuniões, marketing pessoal e circulação estratégica." },
  { id: 4, title: "Casa 04 na Revolução Solar — Lar, Imóveis, Raízes & Paz Emocional", desc: "Saiba o que esperar de um ano na Casa 04 da Revolução Solar: comprar ou reformar casa, família, base emocional e segurança." },
  { id: 5, title: "Casa 05 na Revolução Solar — Romance, Palco, Prazer & Criatividade", desc: "Explore a energia da Casa 05 na Revolução Solar: magnetismo pessoal, romance, projetos autorais, filhos e prazer de viver." },
  { id: 6, title: "Casa 06 na Revolução Solar — Saúde, Rotina, Disciplina & Produtividade", desc: "Entenda como a Casa 06 da Revolução Solar organiza hábitos, treino, corpo, trabalho diário e constância sem burnout." },
  { id: 7, title: "Casa 07 na Revolução Solar — Amor, Casamento & Sociedades de Ouro", desc: "Descubra como a Casa 07 na Revolução Solar favorece relacionamentos sérios, parcerias maduras, alianças e contratos." },
  { id: 8, title: "Casa 08 na Revolução Solar — Virada de Chave, Renascimento & Recursos", desc: "Veja como navegar a Casa 08 da Revolução Solar: encerrar ciclos, renegociar finanças, investimentos e transformação profunda." },
  { id: 9, title: "Casa 09 na Revolução Solar — Viagens, Exterior, Estudos & Expansão", desc: "Saiba como ativar a Casa 09 no seu aniversário: viagens internacionais, morar fora, estudos, liberdade e novos horizontes." },
  { id: 10, title: "Casa 10 na Revolução Solar — Carreira, Topo, Fama & Reconhecimento", desc: "Descubra a força da Casa 10 na Revolução Solar: liderança, visibilidade profissional, promoções, grandes marcas e autoridade." },
  { id: 11, title: "Casa 11 na Revolução Solar — Conexões, Audiência, Internet & Futuro", desc: "Entenda como a Casa 11 na Revolução Solar impulsiona networking influente, comunidades, indicações de valor e projetos digitais." },
  { id: 12, title: "Casa 12 na Revolução Solar — Cura, Intuição, Blindagem & Recarga", desc: "Explore o ciclo da Casa 12 na Revolução Solar: descanso profundo, clareza espiritual, proteção emocional e preparação de novo ciclo." },
];

const ROUTES = [
  {
    route: "/teste-gratis",
    title: "Teste Grátis Sem Cadastro — Descubra a Casa do Seu Último Aniversário | Protocolo Solar",
    desc: "Coloque a cidade onde você passou seu último aniversário e confira gratuitamente, sem precisar criar conta, se a Casa da sua Revolução Solar bate com o que você viveu.",
    type: "WebApplication",
  },
  {
    route: "/consulta-gratis",
    title: "Consulta Grátis do Ano Passado — Valide Sua Revolução Solar | Protocolo Solar",
    desc: "Auditoria gratuita do seu último aniversário com cálculo astronômico Swiss Ephemeris. Descubra qual das 12 Casas Solares regeu o seu ano.",
    type: "WebApplication",
  },
  {
    route: "/consultar",
    title: "Calcular Onde Passar o Aniversário — Por Casa, Por Cidade ou Por Intenção | Protocolo Solar",
    desc: "Escolha a Casa Solar que deseja ativar ou teste a cidade que você pode viajar no seu próximo aniversário. Cálculo individual via Swiss Ephemeris.",
    type: "WebApplication",
  },
  {
    route: "/consultar/cidade",
    title: "Testar uma Cidade para o Seu Aniversário — Revolução Solar | Protocolo Solar",
    desc: "Já tem uma cidade em mente para o seu próximo aniversário? Descubra em segundos qual das 12 Casas Solares ela ativa no seu ano.",
    type: "WebApplication",
  },
  {
    route: "/consultar/casa",
    title: "Escolher a Casa Solar do Seu Ano (Casas 01 a 12) | Protocolo Solar",
    desc: "Escolha qual área da vida deseja ativar no seu próximo aniversário — Dinheiro, Amor, Carreira, Saúde e mais — e veja suas cidades exatas.",
    type: "WebApplication",
  },
  {
    route: "/consultar/intencao",
    title: "Descubra Qual Casa Solar Combina Com o Seu Momento | Protocolo Solar",
    desc: "Responda ao diagnóstico rápido pela sua intenção atual e descubra qual Casa Solar e quais cidades mais potencializam seu próximo ciclo.",
    type: "WebApplication",
  },
  {
    route: "/como-funciona",
    title: "Como Funciona o Protocolo Solar — Revolução Solar & Swiss Ephemeris",
    desc: "Entenda como a coordenada geográfica no instante exato do seu aniversário altera a Casa Solar do seu ano, mesmo sem saber a hora exata de nascimento.",
    type: "Article",
  },
  {
    route: "/creditos",
    title: "Planos e Créditos — 1 Casa (R$ 19,90), 3 Casas (R$ 49,90) ou Mapa 12 Casas (R$ 99,90) | Protocolo Solar",
    desc: "Pagamento único via Pix ou Cartão, sem assinatura. Acesso digital imediato com todas as 8 áreas da vida abertas em cada Casa desbloqueada.",
    type: "WebApplication",
  },
  {
    route: "/parceiros",
    title: "Programa de Parceiros e Afiliados — 20% por Venda no Pix | Protocolo Solar",
    desc: "Indique o Protocolo Solar com seu link curto exclusivo e ganhe 20% de comissão em cada consulta ou Mapa Completo vendido.",
    type: "WebPage",
  },
  {
    route: "/termos",
    title: "Termos de Uso — Protocolo Solar",
    desc: "Termos de uso do Protocolo Solar: ferramenta cultural e informativa (18+) para planejamento de aniversário baseada em cálculo astronômico.",
    type: "WebPage",
  },
  {
    route: "/privacidade",
    title: "Política de Privacidade (LGPD) — Protocolo Solar",
    desc: "Saiba como protegemos seus dados natais e informações de conta no Protocolo Solar em conformidade com a LGPD.",
    type: "WebPage",
  },
  ...HOUSE_SEO.flatMap((h) => {
    const code = String(h.id).padStart(2, "0");
    const image = `${BASE_URL}/v2-assets/casa-${code}.jpg`;
    return [
      { route: `/casa/${h.id}`, title: `${h.title} | Protocolo Solar`, desc: h.desc, type: "Article", image },
      { route: `/casas/${h.id}`, title: `${h.title} | Protocolo Solar`, desc: h.desc, type: "Article", image },
    ];
  }),
];

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function injectMeta(html, { route, title, desc, type, image }) {
  const canonical = `${BASE_URL}${route}`;
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(desc);

  let out = html
    .replace(/<title>[^<]*<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i, `<meta name="description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(/<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${safeDesc}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${safeDesc}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonical}" />`);

  if (image) {
    const safeImg = escapeHtml(image);
    out = out
      .replace(/<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${safeImg}" />`)
      .replace(/<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:image:secure_url" content="${safeImg}" />`)
      .replace(/<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${safeImg}" />`);
  }

  if (!/<link\s+rel="canonical"/i.test(out)) {
    out = out.replace("</head>", `  <link rel="canonical" href="${canonical}" />\n</head>`);
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": type,
    name: title,
    description: desc,
    url: canonical,
    inLanguage: "pt-BR",
    publisher: {
      "@type": "Organization",
      name: "Protocolo Solar",
      url: BASE_URL,
    },
  };

  const ldScript = `  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n`;
  out = out.replace("</head>", `${ldScript}</head>`);
  return out;
}

let generated = 0;
for (const entry of ROUTES) {
  const cleanRel = entry.route.replace(/^\/+/, "");
  const targetDir = path.join(DIST_DIR, cleanRel);
  fs.mkdirSync(targetDir, { recursive: true });
  const html = injectMeta(baseHtml, entry);
  fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf8");
  generated++;
}

console.log(`[prerender-seo] Generated ${generated} static HTTP-200 SEO route HTML files in dist/.`);
