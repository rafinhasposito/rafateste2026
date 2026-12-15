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
    route: "/resgatar",
    title: "Resgatar Vale-Presente ou Cupom — Protocolo Solar",
    desc: "Digite seu código de convite ou voucher do Protocolo Solar para liberar seus créditos gratuitamente, sem cartão.",
    type: "WebPage",
  },
  {
    route: "/entrar",
    title: "Entrar na Sua Conta — Protocolo Solar",
    desc: "Acesse seu Passaporte Solar, histórico de mapas, PDFs A4 e créditos sem prazo de validade.",
    type: "WebPage",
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
  // Rotas localizadas para Tráfego Pago, SEO & Previews WhatsApp/Social (HTTP 200)
  {
    route: "/pt",
    lang: "pt-BR",
    ogLocale: "pt_BR",
    title: "Protocolo Solar | Onde passar seu próximo aniversário",
    desc: "Descubra como a cidade do seu aniversário ativa 1 das 12 Casas Solares do seu ano. Teste grátis seu último ciclo com cálculo astronômico.",
    type: "WebApplication",
  },
  {
    route: "/en",
    lang: "en",
    ogLocale: "en_US",
    title: "Protocolo Solar | Your Birthday City Shifts the Focus of Your Year",
    desc: "Discover how your birthday coordinates activate 1 of the 12 Solar Houses for the next 365 days via Swiss Ephemeris. Test your last birthday free.",
    type: "WebApplication",
  },
  {
    route: "/eng",
    lang: "en",
    ogLocale: "en_US",
    canonicalRoute: "/en",
    title: "Protocolo Solar | Your Birthday City Shifts the Focus of Your Year",
    desc: "Discover how your birthday coordinates activate 1 of the 12 Solar Houses for the next 365 days via Swiss Ephemeris. Test your last birthday free.",
    type: "WebApplication",
  },
  {
    route: "/en/consulta-gratis",
    lang: "en",
    ogLocale: "en_US",
    title: "Free Past Birthday Test — Verify Your Solar Return | Protocolo Solar",
    desc: "Enter where you celebrated your last birthday and check for free — no signup required — whether the active House matches what you actually lived.",
    type: "WebApplication",
  },
  {
    route: "/en/consultar",
    lang: "en",
    ogLocale: "en_US",
    title: "Calculate Your Next Birthday Cities — By House, City, or Intention | Protocolo Solar",
    desc: "Pick the Solar House you want to activate or test any city you can travel to on your next birthday. Real Swiss Ephemeris astronomical calculation.",
    type: "WebApplication",
  },
  {
    route: "/en/como-funciona",
    lang: "en",
    ogLocale: "en_US",
    title: "How Protocolo Solar Works — Relocated Solar Return & Swiss Ephemeris",
    desc: "See how your coordinates at the exact minute of your Solar Return shift the active House of your next 365 days — even without exact birth time.",
    type: "Article",
  },
  {
    route: "/en/creditos",
    lang: "en",
    ogLocale: "en_US",
    title: "Plans & Credits — Instant Solar Map Access | Protocolo Solar",
    desc: "One-time purchase with zero subscription. Unlock 1 House, Compare 3 Cities, or Full 12-House Map with all 8 life areas.",
    type: "WebApplication",
  },
  {
    route: "/es",
    lang: "es",
    ogLocale: "es_ES",
    title: "Protocolo Solar | La ciudad de tu cumpleaños cambia el enfoque de tu año",
    desc: "Descubre cómo el lugar de tu cumpleaños activa 1 de las 12 Casas Solares durante los próximos 365 días con Efemérides Suizas. Prueba gratis tu último ciclo.",
    type: "WebApplication",
  },
  {
    route: "/es/consulta-gratis",
    lang: "es",
    ogLocale: "es_ES",
    title: "Prueba Gratis Tu Último Cumpleaños — Revolución Solar | Protocolo Solar",
    desc: "Ingresa dónde celebraste tu último cumpleaños y comprueba gratis si la Casa Solar coincide con lo que viviste.",
    type: "WebApplication",
  },
  {
    route: "/es/consultar",
    lang: "es",
    ogLocale: "es_ES",
    title: "Calcular Ciudades para Tu Próximo Cumpleaños | Protocolo Solar",
    desc: "Elige la Casa Solar que quieres activar o prueba cualquier ciudad del mundo para tu próximo cumpleaños con Efemérides Suizas.",
    type: "WebApplication",
  },
  {
    route: "/fr",
    lang: "fr",
    ogLocale: "fr_FR",
    title: "Protocolo Solar | La ville de votre anniversaire transforme votre année",
    desc: "Découvrez comment le lieu de votre anniversaire active 1 des 12 Maisons Solaires pour les 365 prochains jours via Éphémérides Suisses.",
    type: "WebApplication",
  },
  {
    route: "/it",
    lang: "it",
    ogLocale: "it_IT",
    title: "Protocolo Solar | La città del tuo compleanno cambia il focus del tuo anno",
    desc: "Scopri come il luogo del tuo compleanno attiva 1 delle 12 Case Solari per i prossimi 365 giorni con Effemeridi Svizzere.",
    type: "WebApplication",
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

function injectMeta(html, { route, canonicalRoute, lang, ogLocale, title, desc, type, image }) {
  const canonical = `${BASE_URL}${canonicalRoute || route}`;
  const htmlLang = lang || "pt-BR";
  const resolvedOgLocale = ogLocale || "pt_BR";
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(desc);

  let out = html
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${escapeHtml(htmlLang)}"`)
    .replace(/<meta\s+property="og:locale"\s+content="[^"]*"\s*\/?>/i, `<meta property="og:locale" content="${escapeHtml(resolvedOgLocale)}" />`)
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

  const hreflangs = [
    `<link rel="alternate" hreflang="pt-BR" href="${BASE_URL}/pt" />`,
    `<link rel="alternate" hreflang="en" href="${BASE_URL}/en" />`,
    `<link rel="alternate" hreflang="es" href="${BASE_URL}/es" />`,
    `<link rel="alternate" hreflang="fr" href="${BASE_URL}/fr" />`,
    `<link rel="alternate" hreflang="it" href="${BASE_URL}/it" />`,
    `<link rel="alternate" hreflang="x-default" href="${BASE_URL}/" />`,
  ].join("\n  ");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": type,
    name: title,
    description: desc,
    url: canonical,
    inLanguage: htmlLang,
    publisher: {
      "@type": "Organization",
      name: "Protocolo Solar",
      url: BASE_URL,
    },
  };

  const ldScript = `  ${hreflangs}\n  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>\n`;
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
