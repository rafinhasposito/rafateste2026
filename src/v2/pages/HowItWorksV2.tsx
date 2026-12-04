import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import GooeyNav from "../components/reactbits/GooeyNav";
import {
  ArrowRight,
  Check,
  Clock,
  Compass,
  Globe2,
  Home,
  MapPin,
  Plane,
  Play,
  RotateCw,
  ShieldCheck,
  Sparkles
} from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useSolarScrollReveal } from "../components/SolarMotion";
import { useDesktopSolarChoreography } from "../components/useDesktopSolarChoreography";
import { useLocalizedData } from "@/i18n/dataLoader";
import { getCityMysteryEnvelopeDataUrl, getEnvelopeDataUrl } from "../components/envelopeCanvas";
import DepthCard from "../components/reactbits/DepthCard";
import PixelCard from "../components/reactbits/PixelCard";
import BorderGlow from "../components/reactbits/BorderGlow";
import CardSwap, { SwapCard, type CardSwapHandle } from "../components/CardSwap";
import "../v2.css";
import "./HowItWorksV2.css";

interface CityDemoScenario {
  id: string;
  city: string;
  country: string;
  badge: string;
  coords: string;
  houseId: number;
  angleDeg: number;
  video: string;
  poster: string;
  headline: string;
  summary: string;
  realLife: string;
  chips: string[];
}

// 100% cidades com vídeos REAIS do Theo já existentes em public/videos/v3/
const CITY_SCENARIOS: CityDemoScenario[] = [
  {
    id: "zurique",
    city: "Zurique",
    country: "Suíça",
    badge: "Eixo financeiro",
    coords: "47.37°N · 8.54°E",
    houseId: 2,
    angleDeg: 148,
    video: "/videos/v3/theo-zurique-v3.mp4",
    poster: "/videos/v3/theo-zurique-v3-poster.jpg",
    headline: "Sinal cheio para caixa, valorização e prosperidade.",
    summary:
      "Para este mapa natal de exemplo, passar a virada solar em Zurique posiciona o Sol na Casa 02: foco direto em finanças, precificação, reserva e autonomia material.",
    realLife: "Clareza para cobrar melhor, estruturar novas fontes de renda e tomar decisões financeiras mais firmes.",
    chips: ["Caixa & Reserva", "Autovalor", "Novos Contratos"]
  },
  {
    id: "paris",
    city: "Paris",
    country: "França",
    badge: "Horizonte aberto",
    coords: "48.86°N · 2.35°E",
    houseId: 9,
    angleDeg: 212,
    video: "/videos/v3/theo-paris-v3.mp4",
    poster: "/videos/v3/theo-paris-v3-poster.jpg",
    headline: "Sinal cheio para expansão, visão ampla e liberdade.",
    summary:
      "Na coordenada de Paris, a rotação do horizonte coloca o Sol na Casa 09: um ano de abertura mental, estudos, viagens, repertório cultural e projetos além da bolha atual.",
    realLife: "Sair da rotina repetitiva, expandir fronteiras profissionais e ganhar perspectiva sobre o futuro.",
    chips: ["Expansão", "Novos Horizontes", "Liberdade"]
  },
  {
    id: "roma",
    city: "Roma",
    country: "Itália",
    badge: "Eixo de relações",
    coords: "41.90°N · 12.49°E",
    houseId: 7,
    angleDeg: 268,
    video: "/videos/v3/theo-roma-v3.mp4",
    poster: "/videos/v3/theo-roma-v3-poster.jpg",
    headline: "Sinal cheio para encontros, amor e alianças.",
    summary:
      "Em Roma, o mesmo mapa natal gira o Sol para a Casa 07: o ano deixa de ser solo e abre campo favorável para relacionamentos sólidos, vida a dois e sociedades estratégicas.",
    realLife: "Conexões mais maduras, acordos claros e decisões importantes construídas em parceria.",
    chips: ["Vida a Dois", "Parcerias", "Acordos de Valor"]
  },
  {
    id: "ny",
    city: "Nova York",
    country: "EUA",
    badge: "Topo do mapa",
    coords: "40.71°N · 74.00°W",
    houseId: 10,
    angleDeg: 324,
    video: "/videos/v3/theo-ny-v3.mp4",
    poster: "/videos/v3/theo-ny-v3-poster.jpg",
    headline: "Sinal cheio para visibilidade, carreira e liderança.",
    summary:
      "Em Nova York, o Sol sobe ao ponto mais alto do mapa (Casa 10 · Meio do Céu): tendência forte de exposição pública, reputação profissional e protagonismo no seu mercado.",
    realLife: "Sair dos bastidores, assumir comando de projetos e colher reconhecimento concreto.",
    chips: ["Autoridade", "Carreira no Topo", "Visibilidade"]
  }
];

const TWO_PATHS = [
  {
    id: "stay",
    kicker: "SEM PRECISAR VIAJAR",
    badge: "Buscar por CIDADE",
    title: "Fique na sua cidade (ou teste uma viagem já marcada)",
    desc: "Qualquer lugar do mundo ativa 1 das 12 Casas no seu aniversário — inclusive a cidade onde você mora hoje. Digite a cidade onde vai estar, descubra qual Casa cai lá e acolha essa energia com total consciência.",
    bullets: [
      "Descubra qual Casa será ativada na sua cidade atual sem gastar com viagem",
      "Saiba exatamente o tema central do seu próximo ciclo e onde focar",
      "Ideal também para conferir uma viagem que você já tem marcada"
    ],
    ctaLabel: "Descobrir a Casa da minha cidade",
    ctaTo: "/consultar?mode=city",
    icon: "home" as const
  },
  {
    id: "travel",
    kicker: "SE QUISER ESCOLHER A CASA",
    badge: "Buscar por CASA",
    title: "Viaje para ativar a área da vida que você quer viver",
    desc: "Quer direcionar os próximos 12 meses para Prosperidade, Amor, Carreira ou Saúde? Você escolhe a Casa desejada e o motor calcula cidades reais — perto de casa ou fora do país — que ativam exatamente essa energia.",
    bullets: [
      "Escolha 1 das 12 Casas conforme o foco que deseja para o próximo ano",
      "Sugestões personalizadas em 3 raios (a partir de até 1.000 km de você)",
      "Horário exato da virada solar já convertido para o fuso do destino"
    ],
    ctaLabel: "Escolher a Casa do meu ano",
    ctaTo: "/consultar?mode=house",
    icon: "plane" as const
  }
];

const THREE_STEPS = [
  {
    num: "01",
    pillLabel: "01 · Dados Natais",
    tag: "30 SEGUNDOS",
    tone: "light" as const,
    photo: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=900&q=80",
    title: "Informe seus dados natais",
    body: "Data, cidade e horário de nascimento. Não sabe o minuto exato? Você pode usar horário aproximado e testar grátis no seu último aniversário."
  },
  {
    num: "02",
    pillLabel: "02 · Cidade ou Casa",
    tag: "SUA ESCOLHA",
    tone: "warm" as const,
    photo: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80",
    title: "Busque por Cidade ou por Casa",
    body: "Digite a sua cidade atual para ver qual Casa cai sem viajar — ou selecione a Casa desejada para descobrir destinos em 3 raios."
  },
  {
    num: "03",
    pillLabel: "03 · Mapa Prático",
    tag: "SWISS EPHEMERIS",
    tone: "deep" as const,
    photo: "https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=900&q=80",
    title: "Receba o mapa prático do ano",
    body: "Com cálculo astronômico real, entregamos a Casa dominante, o horário exato da virada solar e o dossiê prático das 8 áreas da vida."
  }
];

const THREE_PILLARS = [
  {
    code: "01",
    title: "Sua Essência",
    desc: "Seu Mapa Natal é fixo: carrega quem você é e não muda nunca."
  },
  {
    code: "02",
    title: "Seu Método",
    desc: "A coordenada do aniversário gira o Ascendente anual e define qual Casa ganha destaque."
  },
  {
    code: "03",
    title: "Fase Atual",
    desc: "A leitura considera o momento da sua idade e as 8 áreas práticas da sua vida."
  }
];

const DISTANCE_RINGS = [
  {
    id: "ring-1",
    shortLabel: "Até 1.000 km",
    ring: "ATÉ 1.000 KM",
    tag: "Perto de casa, sem passaporte",
    exampleCity: "Florianópolis",
    exampleRegion: "Rota regional · fim de semana",
    photo: "https://images.unsplash.com/photo-1565574337618-b08146e94992?auto=format&fit=crop&w=900&q=80",
    desc: "Muitas vezes um fim de semana de carro ou voo curto dentro do próprio país já reposiciona a Casa dominante.",
    icon: "pin" as const
  },
  {
    id: "ring-2",
    shortLabel: "Até 3.000 km",
    ring: "ATÉ 3.000 KM",
    tag: "Capitais no Brasil e América do Sul",
    exampleCity: "Rio de Janeiro",
    exampleRegion: "Brasil & América do Sul",
    photo: "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=80",
    desc: "Amplia o leque de combinações para destravar eixos como Prosperidade (Casa 02), Rotina (Casa 06) ou Amor (Casa 07).",
    icon: "sparkles" as const
  },
  {
    id: "ring-3",
    shortLabel: "+3.000 km",
    ring: "ACIMA DE 3.000 KM",
    tag: "Destinos internacionais estratégicos",
    exampleCity: "Roma",
    exampleRegion: "Giro completo de meridiano",
    photo: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=900&q=80",
    desc: "Permite um giro completo de meridiano quando você busca um salto de eixo ou já planeja uma viagem marcante.",
    icon: "globe" as const
  }
];

const DELIVERABLES = [
  "Funciona ficando na sua cidade (Busca por Cidade) ou viajando (Busca por Casa em 3 raios)",
  "Horário exato da sua virada solar no fuso local e protocolo simples de permanência de 24h",
  "Dossiê prático das 8 áreas da vida (Dinheiro, Carreira, Amor, Saúde, Rotina e mais)",
  "Passaporte Solar e Carta da Casa salvos no perfil · Pagamento único a partir de R$ 19,90"
];

const FAQS = [
  {
    q: "Preciso viajar para usar o Protocolo Solar? Posso passar na minha cidade?",
    a: "Você não precisa viajar. Qualquer lugar do mundo — inclusive a sua cidade atual — ativa 1 das 12 Casas no seu aniversário. Usando o modo 'Buscar por Cidade', você descobre qual Casa cai onde você já está, entende essa energia e aproveita o ano com clareza. Viajar é opcional, apenas se você quiser escolher outra Casa."
  },
  {
    q: "Por que a coordenada do aniversário muda a Casa dominante do ano?",
    a: "Na Revolução Solar, o instante astronômico em que o Sol volta ao grau exato do seu nascimento desenha um novo mapa para os próximos 12 meses. A latitude e a longitude de onde você está nesse instante determinam o horizonte (Ascendente) e definem qual das 12 Casas ganha sinal cheio."
  },
  {
    q: "E se eu não souber o horário exato do meu nascimento?",
    a: "Você pode começar mesmo sem o minuto exato. No fluxo de consulta existe a opção de horário aproximado — e você pode testar grátis no seu último aniversário para conferir se a Casa calculada bate com o que você realmente viveu."
  },
  {
    q: "A cidade faz milagre sozinha ou depende das minhas escolhas?",
    a: "Nenhuma cidade faz mágica passiva nem substitui suas decisões. A energia da Casa ativada funciona como vento a favor — abre possibilidades e clareza naquela área da vida, mas o leme e a ação prática continuam 100% com você."
  },
  {
    q: "Se eu decidir viajar, quanto tempo preciso ficar na cidade escolhida?",
    a: "O ideal é chegar antes do minuto exato do seu Retorno Solar (mostrado no relatório já no fuso do destino) e permanecer pelo menos 24 horas em solo firme na cidade escolhida."
  },
  {
    q: "Como posso tirar a prova antes de pagar qualquer valor?",
    a: "Use nossa Consulta Grátis informando onde você passou o seu último aniversário. Em menos de 1 minuto você vê qual Casa esteve ativa no seu ciclo recente e compara com a sua vida real.",
    ctaTo: "/consulta-gratis",
    ctaLabel: "Testar meu último aniversário grátis →"
  }
];

export default function HowItWorksV2() {
  const [filmStarted, setFilmStarted] = useState(false);
  const [isMobileVp, setIsMobileVp] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth <= 820 : false
  );
  const [scenarioIdx, setScenarioIdx] = useState(0); // Zurique (Theo) default
  const [mobilePathIdx, setMobilePathIdx] = useState(0); // 0 = Na sua cidade | 1 = Viajando
  const [stepFolderIdx, setStepFolderIdx] = useState(0); // 0 = Dados | 1 = Cidade | 2 = Mapa
  const [ringIdx, setRingIdx] = useState(0); // 0 = 1000km | 1 = 3000km | 2 = +3000km
  const [openFaq, setOpenFaq] = useState<number>(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const filmVideoRef = useRef<HTMLVideoElement>(null);
  const stepDeckRef = useRef<CardSwapHandle>(null);
  const ringDeckRef = useRef<CardSwapHandle>(null);
  const { locale, ui, getHouseV2, housesV2 } = useLocalizedData();

  useSolarScrollReveal(rootRef);
  useDesktopSolarChoreography(rootRef, `how-it-works-${scenarioIdx}`);

  useEffect(() => {
    document.title =
      ui.howItWorks?.pageTitle ||
      "Como Funciona o Protocolo Solar — Revolução Solar & Swiss Ephemeris";
    const mq = window.matchMedia("(max-width: 820px)");
    const onChange = () => setIsMobileVp(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [ui.howItWorks?.pageTitle]);

  const activeScenario = CITY_SCENARIOS[scenarioIdx] || CITY_SCENARIOS[0];
  const activeHouse = getHouseV2(activeScenario.houseId);
  const activeEnvUrl = useMemo(
    () => getEnvelopeDataUrl(activeHouse, locale),
    [activeHouse, locale]
  );

  // Vídeo único completo: 16:9 no desktop, 9:16 nativo no mobile
  const filmSrc = isMobileVp
    ? "/videos/v3/filme-protocolo-9x16.mp4"
    : "/videos/v3/filme-protocolo-16x9.mp4";
  const filmPoster = isMobileVp
    ? "/videos/v3/filme-protocolo-9x16-v3-poster.jpg"
    : "/videos/v3/filme-protocolo-16x9-v3-poster.jpg";

  const startFullFilm = () => {
    setFilmStarted(true);
    requestAnimationFrame(() => {
      const v = filmVideoRef.current;
      if (!v) return;
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    });
  };

  const all12Houses = useMemo(() => {
    return Array.isArray(housesV2) && housesV2.length === 12
      ? housesV2
      : Array.from({ length: 12 }, (_, i) => getHouseV2(i + 1));
  }, [housesV2, getHouseV2]);

  const all12EnvUrls = useMemo(
    () => all12Houses.map((h) => getEnvelopeDataUrl(h, locale)),
    [all12Houses, locale]
  );

  const cityMysteryUrl = useMemo(
    () => getCityMysteryEnvelopeDataUrl("Sua Cidade", locale),
    [locale]
  );

  return (
    <div className="v2-root hw-v2-root" ref={rootRef}>
      {/* Barra solar dourada vinculada 1:1 ao scroll — idêntica a /casas/:id e /resultado */}
      <div
        aria-hidden="true"
        data-desk-scroll-progress
        className="hidden lg:block fixed top-0 left-0 right-0 h-[3px] z-[70] origin-left pointer-events-none"
        style={{
          transform: "scaleX(0)",
          background: "linear-gradient(90deg, #C9A227 0%, #F5D993 55%, #101622 100%)"
        }}
      />
      <V2TopNav activeTab="guide" backTo={{ label: `← ${ui.chrome.navHome}`, to: "/" }} />

      <main className="hw-v2-main">
        {/* ==============================================================
            ATO 1 · FAIXA CREME V2 · BOARDING PASS + FILME COMPLETO GRANDE
            (Mesma assinatura visual limpa de HouseV2, com vídeo protagonista)
            ============================================================== */}
        <header className="hw-band hw-band-cream hw-hero-band">
          <div className="hw-rail">
            <div className="hw-bp-cinema solar-hero-in">
              {/* Cabeçalho limpo do Boarding Pass */}
              <div className="hw-bp-head">
                <div className="hw-bp-head-top">
                  <span className="hw-eyebrow-v2">
                    <span className="hw-eyebrow-dot" aria-hidden="true" />
                    COMO FUNCIONA · FILME COMPLETO (1m31)
                  </span>
                  <span className="hw-bp-code">PROTOCOLO SOLAR · 365D</span>
                </div>

                <div className="hw-bp-title-row">
                  <div>
                    <h1 className="v2-serif hw-hero-title">
                      Você confia no que não vê todo dia.{" "}
                      <span className="hw-amber-ink">Com o Sol no seu aniversário é igual.</span>
                    </h1>
                    <p className="hw-hero-sub">
                      Assista à explicação completa abaixo. <strong>Qualquer lugar do mundo ativa 1 das 12 Casas</strong> — você pode aceitar e aproveitar a energia da sua cidade atual ou escolher viajar para ativar a Casa que deseja viver.
                    </p>
                  </div>

                  <div className="hw-hero-actions">
                    <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold hw-cta-primary">
                      <span>Testar meu último aniversário grátis</span>
                      <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                    <Link to="/consultar?mode=city" className="hw-btn-outline-v2">
                      <span>Ver a Casa da minha cidade</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* PALCO GRANDE E LIMPO DO FILME COMPLETO (ZERO BADGE POLUINDO A TELA) */}
              <div className="hw-bp-stage">
                <div className={`hw-cinema-player${isMobileVp ? " is-mobile-9x16" : ""}`}>
                  <video
                    key={filmSrc}
                    ref={filmVideoRef}
                    src={filmSrc}
                    poster={filmPoster}
                    controls={filmStarted}
                    playsInline
                    preload="metadata"
                    className="hw-cinema-video"
                    onPlay={() => setFilmStarted(true)}
                  />

                  {!filmStarted && (
                    <button
                      type="button"
                      className="hw-cinema-play-overlay"
                      onClick={startFullFilm}
                      aria-label="Assistir ao filme completo explicando o Protocolo Solar com som"
                    >
                      <span className="hw-play-orb" aria-hidden="true">
                        <Play size={28} fill="currentColor" style={{ marginLeft: 3 }} />
                      </span>
                      <span className="hw-play-label">Assistir ao filme completo · 1m31</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* ==============================================================
            ATO 2 · FAIXA BRANCA FULL-BLEED (#FFFDF9) · FICAR OU VIAJAR + 3 PASSOS
            (Padrão editorial limpo da página de Casas HouseV2)
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label="Ficar na sua cidade ou escolher viajar">
          <div className="hw-rail hw-stack-lg">
            {/* Bloco 1: Os 2 Caminhos (Ficar sem viajar vs Viajar para escolher) */}
            <div>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">✦ VOCÊ DECIDE COMO USAR</span>
                  <h2 className="v2-serif hw-section-title">
                    Não quer viajar? Sem problema. Toda cidade ativa uma Casa.
                  </h2>
                </div>
                <p className="hw-head-note">
                  O Sol acende 1 das 12 Casas em qualquer ponto do planeta — inclusive na cidade onde você já está.
                </p>
              </div>

              {(() => {
                const StayVisual = (
                  <div className="hw-path-visual is-stay" aria-hidden="true">
                    <svg className="hw-path-orbit-svg" viewBox="0 0 320 92" fill="none">
                      <defs>
                        <linearGradient id="hwStayArc" x1="156" y1="62" x2="262" y2="42" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#C9A227" stopOpacity="0.25" />
                          <stop offset="50%" stopColor="#D69B2B" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#8D6914" stopOpacity="0.35" />
                        </linearGradient>
                      </defs>
                      <path d="M162 60 Q 206 16 252 46" stroke="url(#hwStayArc)" strokeWidth="1.6" strokeDasharray="4 4" />
                      <circle cx="206" cy="30" r="4.5" fill="#D69B2B" className="hw-orbit-sun-dot" />
                      <circle cx="206" cy="30" r="10" stroke="#D69B2B" strokeOpacity="0.28" strokeWidth="1.2" />
                    </svg>
                    <div className="hw-pv-pin">
                      <span className="hw-pv-pin-dot">
                        <MapPin size={14} />
                      </span>
                      <div>
                        <small>0 KM · ONDE VOCÊ ESTÁ</small>
                        <strong>Sua Cidade</strong>
                      </div>
                    </div>
                    <img src={cityMysteryUrl} alt="" className="hw-pv-mystery-env" />
                  </div>
                );

                const TravelVisual = (
                  <div className="hw-path-visual is-travel" aria-hidden="true">
                    <div className="hw-pv-fan">
                      <img src={all12EnvUrls[1]} alt="" className="hw-pv-fan-img is-left" />
                      <img src={all12EnvUrls[6]} alt="" className="hw-pv-fan-img is-center" />
                      <img src={all12EnvUrls[9]} alt="" className="hw-pv-fan-img is-right" />
                    </div>
                    <div className="hw-pv-radii">
                      <span>✦ 1.000 km</span>
                      <span>✦ 3.000 km</span>
                      <span>✦ Mundo</span>
                    </div>
                  </div>
                );

                const stayHighlights = [
                  { strong: "Zero gasto com viagem", rest: "— ativa onde você mora" },
                  { strong: "Tema exato do ano", rest: "— saiba onde focar sua energia" },
                  { strong: "Viagem já marcada?", rest: "— confira antes de embarcar" }
                ];

                const travelHighlights = [
                  { strong: "Escolha a área do ano", rest: "— Dinheiro, Amor ou Carreira" },
                  { strong: "Cidades em 3 raios", rest: "— perto de casa ou exterior" },
                  { strong: "Virada no fuso exato", rest: "— protocolo simples de 24h" }
                ];

                return isMobileVp ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
                    <GooeyNav
                      items={[
                        { label: "Na sua cidade" },
                        { label: "Viajando" }
                      ]}
                      activeIndex={mobilePathIdx}
                      onChange={(idx) => setMobilePathIdx(idx)}
                      theme="light"
                      color="#101622"
                      activeTextColor="#FFFDF9"
                      colors={["#101622", "#E6A94C", "#9A7214"]}
                      size="sm"
                      frame
                      particleCount={14}
                      spread={44}
                      animationTime={550}
                      timeVariance={240}
                      gooeyness={0.55}
                      wobble={0.5}
                    />
                  </div>

                  {/* CARTÃO FÍSICO 3D DUPLA-FACE ILUSTRADO (rotateY 180deg com mola iOS) */}
                  <div className="hw-flip-scene">
                    <motion.div
                      className="hw-flip-card"
                      animate={{ rotateY: mobilePathIdx === 1 ? 180 : 0 }}
                      transition={{ type: "spring", stiffness: 240, damping: 24 }}
                      style={{ transformStyle: "preserve-3d" }}
                    >
                      {/* FRENTE · NA SUA CIDADE */}
                      <div className="hw-flip-face hw-flip-front">
                        <div className="hw-path-top">
                          <span className="hw-path-kicker" style={{ margin: 0 }}>✦ SEM PRECISAR VIAJAR</span>
                          <button
                            type="button"
                            className="hw-flip-trigger"
                            onClick={() => setMobilePathIdx(1)}
                          >
                            <RotateCw size={12} aria-hidden="true" />
                            <span>Virar: Viajando</span>
                          </button>
                        </div>

                        {StayVisual}

                        <h3 className="v2-serif hw-path-title">
                          Fique na sua cidade{" "}
                          <span className="hw-amber-ink">e ative sua Casa.</span>
                        </h3>
                        <p className="hw-path-desc">
                          <strong>Qualquer lugar do mundo</strong> acende 1 das 12 Casas no seu aniversário — inclusive onde você já mora.
                        </p>

                        <ul className="hw-path-bullets hw-path-bullets-scannable">
                          {stayHighlights.map((item) => (
                            <li key={item.strong}>
                              <span className="hw-path-check" aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={TWO_PATHS[0].ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{TWO_PATHS[0].ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </div>

                      {/* VERSO · VIAJANDO (OBSIDIAN SOLAR + OURO) */}
                      <div className="hw-flip-face hw-flip-back">
                        <div className="hw-path-top">
                          <span className="hw-kicker-gold" style={{ margin: 0 }}>✦ ESCOLHA A ENERGIA</span>
                          <button
                            type="button"
                            className="hw-flip-trigger hw-flip-trigger-dark"
                            onClick={() => setMobilePathIdx(0)}
                          >
                            <RotateCw size={12} aria-hidden="true" />
                            <span>Virar: Na sua cidade</span>
                          </button>
                        </div>

                        {TravelVisual}

                        <h3 className="v2-serif hw-path-title" style={{ color: "#FFFFFF" }}>
                          Viaje para ativar{" "}
                          <span className="hw-gold-ink">a área que deseja.</span>
                        </h3>
                        <p className="hw-path-desc" style={{ color: "rgba(255,248,230,0.84)" }}>
                          Escolha <strong>Dinheiro, Amor, Carreira ou Saúde</strong> e veja as cidades reais que abrem esse ciclo.
                        </p>

                        <ul className="hw-path-bullets hw-path-bullets-dark hw-path-bullets-scannable">
                          {travelHighlights.map((item) => (
                            <li key={item.strong}>
                              <span className="hw-path-check hw-path-check-dark" aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong style={{ color: "#F5D993" }}>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={TWO_PATHS[1].ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{TWO_PATHS[1].ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  </div>
                </div>
              ) : (
                <div className="hw-paths-grid">
                  {TWO_PATHS.map((p, idx) => {
                    const isTravel = idx === 1;
                    const list = isTravel ? travelHighlights : stayHighlights;
                    return (
                      <DepthCard
                        key={p.id}
                        glareColor={isTravel ? "rgba(245, 217, 147, 0.14)" : "rgba(16, 22, 34, 0.05)"}
                        className={`hw-path-card${isTravel ? " is-travel is-travel-dark" : " is-stay"}`}
                      >
                        <div className="hw-path-top">
                          <span className={isTravel ? "hw-kicker-gold" : "hw-path-kicker"} style={{ margin: 0 }}>
                            ✦ {p.kicker}
                          </span>
                          <span className={isTravel ? "hw-path-badge hw-path-badge-dark" : "hw-path-badge"}>{p.badge}</span>
                        </div>

                        {isTravel ? TravelVisual : StayVisual}

                        <h3 className="v2-serif hw-path-title" style={isTravel ? { color: "#FFFFFF" } : undefined}>
                          {isTravel ? (
                            <>Viaje para ativar <span className="hw-gold-ink">a área que deseja.</span></>
                          ) : (
                            <>Fique na sua cidade <span className="hw-amber-ink">e ative sua Casa.</span></>
                          )}
                        </h3>
                        <p className="hw-path-desc" style={isTravel ? { color: "rgba(255,248,230,0.84)" } : undefined}>
                          {isTravel
                            ? "Escolha Dinheiro, Amor, Carreira ou Saúde e veja as cidades reais que abrem esse ciclo."
                            : "Qualquer lugar do mundo acende 1 das 12 Casas no seu aniversário — inclusive onde você já mora."}
                        </p>

                        <ul className={`hw-path-bullets hw-path-bullets-scannable${isTravel ? " hw-path-bullets-dark" : ""}`}>
                          {list.map((item) => (
                            <li key={item.strong}>
                              <span className={`hw-path-check${isTravel ? " hw-path-check-dark" : ""}`} aria-hidden="true">
                                <Check size={12} />
                              </span>
                              <span>
                                <strong style={isTravel ? { color: "#F5D993" } : undefined}>{item.strong}</strong> {item.rest}
                              </span>
                            </li>
                          ))}
                        </ul>

                        <Link to={p.ctaTo} className="v2-specular-btn v2-specular-gold hw-path-cta">
                          <span>{p.ctaLabel}</span>
                          <ArrowRight size={15} aria-hidden="true" />
                        </Link>
                      </DepthCard>
                    );
                  })}
                </div>
              );
              })()}
            </div>

            {/* Bloco 2: 3 Passos em Baralho 3D Empilhado (CardSwap + pílulas diretas igual "Outros Destinos" de /resultado) */}
            <div>
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">✦ SIMPLES, PRECISO E TRANSPARENTE</span>
                  <h2 className="v2-serif hw-section-title">
                    Como funciona na prática em 3 passos
                  </h2>
                </div>
                <Link to="/consultar" className="hw-inline-link">
                  <span>Ir direto para o cálculo</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>

              <div className="space-y-3">
                <div className="h-[264px] sm:h-[290px] w-full flex items-center justify-center overflow-visible">
                  <CardSwap
                    ref={stepDeckRef}
                    width={isMobileVp ? 304 : 380}
                    height={isMobileVp ? 204 : 230}
                    cardDistance={22}
                    verticalDistance={18}
                    depth={50}
                    skewAmount={3}
                    visibleCards={3}
                    autoplay
                    delay={4600}
                    pauseOnHover
                    theme="dark"
                    onChange={(idx) => setStepFolderIdx(idx)}
                    onCardClick={(idx) => setStepFolderIdx(idx)}
                  >
                    {THREE_STEPS.map((st, idx) => (
                      <SwapCard key={st.num}>
                        <div className="relative w-full h-full overflow-hidden">
                          <img
                            src={st.photo}
                            alt={st.title}
                            className="absolute inset-0 w-full h-full object-cover"
                            draggable={false}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0"
                            style={{
                              background: "linear-gradient(180deg, rgba(8,13,24,0.34) 0%, rgba(8,13,24,0.88) 64%, rgba(8,13,24,0.96) 100%)"
                            }}
                          />
                          <div className="relative z-10 h-full p-4 sm:p-5 flex flex-col justify-between text-left">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.13em]"
                                style={{
                                  backgroundColor: idx === stepFolderIdx ? "#F5D993" : "rgba(255,253,249,0.2)",
                                  color: idx === stepFolderIdx ? "#101622" : "#FFFDF9",
                                  backdropFilter: "blur(8px)"
                                }}
                              >
                                PASSO {st.num} · {st.tag}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-extrabold bg-black/50 text-[#F5D993]">
                                {st.num}/03
                              </span>
                            </div>

                            <div className="space-y-1.5">
                              <h3
                                className="v2-serif text-[21px] sm:text-[24px] leading-[1.12] text-white"
                                style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                              >
                                {st.title}
                              </h3>
                              <p className="text-[12.5px] sm:text-[13.5px] leading-[1.44] text-white/86 m-0">
                                {st.body}
                              </p>
                            </div>
                          </div>
                        </div>
                      </SwapCard>
                    ))}
                  </CardSwap>
                </div>

                {/* Pílulas diretas abaixo do baralho 3D (idêntico ao Print 3 de /resultado) */}
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {THREE_STEPS.map((st, idx) => {
                    const active = idx === stepFolderIdx;
                    return (
                      <button
                        key={st.num}
                        type="button"
                        onClick={() => {
                          if (idx !== stepFolderIdx) {
                            const steps = (idx - stepFolderIdx + THREE_STEPS.length) % THREE_STEPS.length;
                            for (let s = 0; s < steps; s++) stepDeckRef.current?.next();
                            setStepFolderIdx(idx);
                          }
                        }}
                        className="px-3.5 py-2 rounded-full text-[12px] font-extrabold cursor-pointer transition-all active:scale-95"
                        style={{
                          background: active ? "#101622" : "#FAF6F0",
                          color: active ? "#F5D993" : "#101622",
                          border: active ? "1.5px solid #101622" : "1px solid rgba(16,22,34,0.12)",
                          boxShadow: active ? "0 8px 18px -10px rgba(16,22,34,0.45)" : "none"
                        }}
                      >
                        {st.pillLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3 Pilares obrigatórios preservados */}
              <div className="hw-pillars-bar">
                <div className="hw-pillars-label">
                  <Sparkles size={14} color="#8D6914" aria-hidden="true" />
                  <span>O QUE CALIBRA A SUA LEITURA INDIVIDUAL</span>
                </div>
                <div className="hw-pillars-grid">
                  {THREE_PILLARS.map((p) => (
                    <div key={p.code} className="hw-pillar-item">
                      <span className="hw-pillar-code">{p.code}.</span>
                      <div>
                        <strong>{p.title}</strong>
                        <p>{p.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 3 · FAIXA CROMÁTICA VIVA DA CASA (EXATAMENTE IGUAL A /casas/:id E /resultado)
            Muda a cor de fundo inteira ao vivo conforme o destino escolhido:
            Zurique (Casa 02 Esmeralda) · Paris (Casa 07 Rosa/Vinho) · Roma (Casa 09 Índigo) · NY (Casa 10 Ouro)
            ============================================================== */}
        <section
          className="hw-band solar-reveal"
          aria-label="Simulador interativo de coordenadas com o Theo"
          style={{
            background: `linear-gradient(155deg, ${activeHouse.bg1} 0%, ${activeHouse.bg2} 100%)`,
            transition: "background 520ms cubic-bezier(0.22, 1, 0.36, 1)"
          }}
        >
          <div className="hw-rail">
            <div
              className="hw-sim-section"
              style={{
                background: "transparent",
                border: 0,
                boxShadow: "none",
                padding: 0,
                color: "#101622"
              }}
            >
              <div className="hw-sim-header">
                <div>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: 999,
                        background: activeHouse.env,
                        color: "#FFFDF9",
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: "0.13em",
                        textTransform: "uppercase"
                      }}
                    >
                      CASA {activeHouse.code} · {activeHouse.cover}
                    </span>
                    <span
                      style={{
                        fontSize: 10.5,
                        fontWeight: 800,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: activeHouse.envDark,
                        opacity: 0.78
                      }}
                    >
                      ✦ A REGRA DE OURO
                    </span>
                  </div>
                  <h2 className="v2-serif hw-sim-title" style={{ color: activeHouse.envDark }}>
                    Mesma pessoa. Outra coordenada. Outro ano.
                  </h2>
                </div>
                <p className="hw-sim-intro" style={{ color: "rgba(16, 22, 34, 0.78)" }}>
                  Toque nos 4 destinos abaixo e veja o Theo no mesmo mapa natal ativando outra Casa ao mudar de coordenada no aniversário.
                </p>
              </div>

              <div style={{ display: "flex", justifyContent: "center", marginBottom: 16 }}>
                <GooeyNav
                  items={CITY_SCENARIOS.map((sc) => ({ label: sc.city }))}
                  activeIndex={scenarioIdx}
                  onChange={(idx) => setScenarioIdx(idx)}
                  theme="light"
                  color={activeHouse.envDark}
                  activeTextColor="#FFFDF9"
                  colors={[activeHouse.env, "#E6A94C", activeHouse.envDark]}
                  size="sm"
                  frame
                  particleCount={14}
                  spread={44}
                  animationTime={550}
                  timeVariance={240}
                  gooeyness={0.55}
                  wobble={0.5}
                />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeScenario.id}
                  initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="hw-sim-stage"
                >
                {/* Vídeo LIMPO do Theo (mesma moldura luminosa de HouseV2) */}
                <div
                  className="hw-sim-media"
                  style={{
                    border: "1.5px solid rgba(255, 255, 255, 0.78)",
                    boxShadow: `0 22px 44px -18px ${activeHouse.envDark}66`
                  }}
                >
                  <video
                    key={activeScenario.video}
                    src={activeScenario.video}
                    poster={activeScenario.poster}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="hw-sim-video"
                  />
                  <div className="hw-sim-video-overlay" aria-hidden="true" />
                  <div className="hw-sim-media-footer">
                    <span className="hw-sim-coords-badge">
                      {activeScenario.city.toUpperCase()}, {activeScenario.country.toUpperCase()} · {activeScenario.coords}
                    </span>
                  </div>
                </div>

                <PixelCard
                  theme="dark"
                  colors={[activeHouse.env, "#F5D993", "#FFF3CC"]}
                  glowColor="#F5D993"
                  gap={7}
                  pixelSize={2.1}
                  speed={24}
                  opacity={0.34}
                  fade={0.74}
                  glow={0.48}
                  trigger="always"
                  radius={22}
                  clickPulse
                  style={{
                    background: `linear-gradient(150deg, ${activeHouse.envDark} 0%, color-mix(in srgb, ${activeHouse.envDark} 58%, #070B12) 100%)`,
                    boxShadow: `0 20px 42px -18px ${activeHouse.envDark}88`
                  }}
                >
                <div className="hw-sim-readout" style={{ background: "transparent", border: 0 }}>
                  <div className="hw-sim-orbital-row">
                    <div className="hw-orbital-dial" aria-hidden="true">
                      <svg viewBox="0 0 140 140">
                        <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(245,217,147,0.24)" strokeWidth="1.2" strokeDasharray="3 5" />
                        <circle cx="70" cy="70" r="46" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                        <g
                          style={{
                            transformOrigin: "70px 70px",
                            transform: `rotate(${activeScenario.angleDeg}deg)`,
                            transition: "transform 600ms cubic-bezier(0.22, 1, 0.36, 1)"
                          }}
                        >
                          <line x1="70" y1="70" x2="70" y2="8" stroke="rgba(245,217,147,0.6)" strokeWidth="1.4" />
                          <circle cx="70" cy="8" r="5" fill="#F5D993" />
                        </g>
                      </svg>
                      <img
                        src={activeEnvUrl}
                        alt={`Casa ${activeHouse.code} — ${activeHouse.cover}`}
                        className="hw-sim-envelope"
                      />
                    </div>

                    <div>
                      <span className="hw-kicker-gold">
                        CASA {activeHouse.code} · {activeHouse.cover}
                      </span>
                      <h3 className="v2-serif hw-sim-card-title">{activeScenario.headline}</h3>
                    </div>
                  </div>

                  <p className="hw-sim-desc">{activeScenario.summary}</p>

                  <div className="hw-sim-real-box">
                    <span>NA PRÁTICA:</span> {activeScenario.realLife}
                  </div>

                  <div className="hw-sim-chips">
                    {activeScenario.chips.map((c) => (
                      <span key={c} className="hw-sim-chip">
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="hw-sim-disclaimer">
                    <Compass size={15} color="#F5D993" aria-hidden="true" />
                    <span>
                      <strong>Não existe cidade mágica:</strong> para outra pessoa ou outro ano, {activeScenario.city} — assim como a sua própria cidade — ativa outra Casa. Você pode acolher a Casa da sua cidade ou viajar para escolher outra.
                    </span>
                  </div>
                </div>
                </PixelCard>
              </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 4 · FAIXA BRANCA FULL-BLEED (#FFFDF9) · 3 RAIOS + O QUE VOCÊ RECEBE
            ============================================================== */}
        <section className="hw-band hw-band-ivory solar-reveal" aria-label="Raios de distância e o que você recebe">
          <div className="hw-rail">
            <div className="hw-deliver-grid">
              {/* Esquerda: 3 Raios (Se escolher viajar) */}
              <div className="hw-rings-col">
                <div>
                  <span className="hw-kicker-amber">✦ SE VOCÊ DECIDIR VIAJAR</span>
                  <h2 className="v2-serif hw-section-title">
                    Sugestões em 3 raios de distância
                  </h2>
                  <p className="hw-rings-lead">
                    Não precisa de passaporte para girar o seu mapa — e, se preferir ficar onde está, basta usar a Busca por Cidade.
                  </p>
                </div>

                {/* Baralho 3D Fotográfico (CardSwap + GooeyNav igual "Outros Destinos" em /resultado) */}
                <div className="space-y-3">
                  <div className="h-[268px] w-full flex items-center justify-center overflow-visible">
                    <CardSwap
                      ref={ringDeckRef}
                      width={isMobileVp ? 274 : 310}
                      height={isMobileVp ? 190 : 210}
                      cardDistance={22}
                      verticalDistance={20}
                      depth={48}
                      skewAmount={3}
                      visibleCards={3}
                      autoplay
                      delay={4200}
                      pauseOnHover
                      theme="dark"
                      onChange={(idx) => setRingIdx(idx)}
                      onCardClick={(idx) => setRingIdx(idx)}
                    >
                      {DISTANCE_RINGS.map((r, idx) => (
                        <SwapCard key={r.id}>
                          <div className="relative w-full h-full overflow-hidden">
                            <img
                              src={r.photo}
                              alt={r.exampleCity}
                              className="absolute inset-0 w-full h-full object-cover"
                              draggable={false}
                            />
                            <div
                              aria-hidden="true"
                              className="absolute inset-0"
                              style={{
                                background: "linear-gradient(180deg, rgba(6,13,26,0.16) 0%, rgba(6,13,26,0.88) 100%)"
                              }}
                            />
                            <div className="relative z-10 h-full p-4 flex flex-col justify-between text-left">
                              <div className="flex items-center justify-between gap-2">
                                <span
                                  className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-[0.12em]"
                                  style={{
                                    backgroundColor: idx === ringIdx ? "#F5D993" : "rgba(255,253,249,0.22)",
                                    color: idx === ringIdx ? "#101622" : "#FFFDF9",
                                    backdropFilter: "blur(8px)"
                                  }}
                                >
                                  {r.ring}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/45 text-[#F5D993]">
                                  Raio 0{idx + 1}
                                </span>
                              </div>
                              <div>
                                <div
                                  className="v2-serif text-[23px] leading-tight text-white"
                                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                                >
                                  {r.exampleCity}
                                </div>
                                <div className="text-[11.5px] text-white/80">
                                  {r.exampleRegion}
                                </div>
                              </div>
                            </div>
                          </div>
                        </SwapCard>
                      ))}
                    </CardSwap>
                  </div>

                  <div className="flex justify-center">
                    <GooeyNav
                      items={DISTANCE_RINGS.map((r) => ({ label: r.shortLabel }))}
                      activeIndex={ringIdx}
                      onChange={(idx) => {
                        if (idx !== ringIdx) {
                          const steps = (idx - ringIdx + DISTANCE_RINGS.length) % DISTANCE_RINGS.length;
                          for (let s = 0; s < steps; s++) ringDeckRef.current?.next();
                          setRingIdx(idx);
                        }
                      }}
                      theme="light"
                      color="#101622"
                      activeTextColor="#FFFDF9"
                      colors={["#101622", "#E6A94C", "#8D6914"]}
                      size="sm"
                      frame
                      particleCount={14}
                      spread={44}
                      animationTime={550}
                      timeVariance={240}
                      gooeyness={0.55}
                      wobble={0.5}
                    />
                  </div>

                  <AnimatePresence mode="wait">
                    {(() => {
                      const activeRing = DISTANCE_RINGS[ringIdx] || DISTANCE_RINGS[0];
                      return (
                        <motion.div
                          key={activeRing.id}
                          initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                          className="hw-ring-row"
                        >
                          <div className="hw-ring-icon" aria-hidden="true">
                            {activeRing.icon === "globe" ? (
                              <Globe2 size={17} />
                            ) : activeRing.icon === "sparkles" ? (
                              <Sparkles size={17} />
                            ) : (
                              <MapPin size={17} />
                            )}
                          </div>
                          <div>
                            <span className="hw-ring-code">{activeRing.ring}</span>
                            <h3>{activeRing.tag}</h3>
                            <p>{activeRing.desc}</p>
                          </div>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>
              </div>

              {/* Direita: O que você recebe + Mini Passaporte Solar tátil (com BorderGlow igual /resultado) */}
              <BorderGlow
                backgroundColor="#FFFDF9"
                borderRadius={24}
                glowColor="40 80 65"
                glowRadius={26}
                glowIntensity={0.62}
                colors={["#D69B2B", "#F5D993", "#101622"]}
                fillOpacity={0.2}
                animated
              >
              <div className="hw-offer-panel" style={{ background: "transparent", border: 0, boxShadow: "none" }}>
                <span className="hw-kicker-amber">✦ O QUE VOCÊ RECEBE NA TELA</span>
                <h2 className="v2-serif hw-offer-title">
                  Um dossiê tático do seu ano — não um horóscopo genérico.
                </h2>

                <div className="hw-mini-passport" aria-label="Exemplo de Passaporte Solar">
                  <div className="hw-passport-head">
                    <span>✦ PASSAPORTE SOLAR · EXEMPLO</span>
                    <span className="hw-passport-pill">JANELA 24H</span>
                  </div>
                  <div className="hw-passport-grid">
                    <div>
                      <small>CIDADE ESCOLHIDA</small>
                      <strong>Sua cidade ou destino</strong>
                    </div>
                    <div>
                      <small>CASA ATIVADA</small>
                      <strong className="hw-gold-ink">Casa 02 · Prosperidade</strong>
                    </div>
                    <div>
                      <small>VIRADA EXATA (LOCAL)</small>
                      <strong>14 Mai · 16h42</strong>
                    </div>
                    <div>
                      <small>LEITURA COMPLETA</small>
                      <strong>8 áreas práticas + guia</strong>
                    </div>
                  </div>
                </div>

                <ul className="hw-deliver-list">
                  {DELIVERABLES.map((item) => (
                    <li key={item}>
                      <span className="hw-check-dot" aria-hidden="true">
                        <Check size={13} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="hw-offer-pricing-strip">
                  <div>
                    <span className="hw-price-label">TESTE DO ÚLTIMO ANIVERSÁRIO</span>
                    <strong className="hw-price-free">Grátis</strong>
                  </div>
                  <div className="hw-price-divider" aria-hidden="true" />
                  <div>
                    <span className="hw-price-label">CONSULTA COMPLETA (PAGAMENTO ÚNICO)</span>
                    <strong className="hw-price-paid">A partir de R$ 19,90</strong>
                  </div>
                </div>

                <div className="hw-offer-actions">
                  <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold hw-cta-full">
                    <span>Provar grátis no meu passado</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link to="/consultar?mode=city" className="hw-btn-outline-v2 hw-cta-full">
                    <span>Ver qual Casa cai na minha cidade</span>
                  </Link>
                </div>
              </div>
              </BorderGlow>
            </div>
          </div>
        </section>

        {/* ==============================================================
            ATO 5 · FAIXA CREME V2 · AS 12 CASAS + FAQ + CTA FINAL
            ============================================================== */}
        <section className="hw-band hw-band-cream hw-closing-band">
          <div className="hw-rail hw-stack-md">
            {/* Vitrine das 12 Casas */}
            <div className="hw-editorial-card solar-reveal" aria-label="As 12 Casas da Revolução Solar">
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">✦ O MAPA DAS 12 ENERGIAS</span>
                  <h2 className="v2-serif hw-section-title">
                    Explore as 12 Casas da Revolução Solar
                  </h2>
                </div>
                <p className="hw-houses-hint">Toque em qualquer Casa para abrir o guia completo</p>
              </div>

              <div className="hw-houses-strip">
                {all12Houses.map((h, idx) => (
                  <Link
                    key={h.id}
                    to={`/casas/${h.id}`}
                    className="hw-house-tile"
                    style={{
                      ["--tile-env" as string]: h.env,
                      ["--tile-bg" as string]: h.bg1,
                      ["--tile-dark" as string]: h.envDark
                    }}
                  >
                    <img
                      src={all12EnvUrls[idx]}
                      alt={`Casa ${h.code} — ${h.cover}`}
                      className="hw-house-env-img"
                      loading="lazy"
                    />
                    <span className="hw-house-code">
                      {h.code} · {h.cover.split(" & ")[0]}
                    </span>
                    <p className="hw-house-title">{h.title}</p>
                  </Link>
                ))}
              </div>
            </div>

            {/* FAQ */}
            <div className="hw-editorial-card solar-reveal" aria-label="Perguntas frequentes">
              <div className="hw-section-head">
                <div>
                  <span className="hw-kicker-amber">✦ DÚVIDAS ESSENCIAIS</span>
                  <h2 className="v2-serif hw-section-title">Perguntas Rápidas</h2>
                </div>
                <span className="hw-faq-trust">
                  <ShieldCheck size={15} color="#8D6914" aria-hidden="true" />
                  Ferramenta cultural e informativa (18+)
                </span>
              </div>

              <div className="hw-faq-list">
                {FAQS.map((item, idx) => {
                  const open = openFaq === idx;
                  return (
                    <div key={item.q} className={`hw-faq-item${open ? " open" : ""}`}>
                      <button
                        type="button"
                        className="hw-faq-btn"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <span className="hw-faq-plus" aria-hidden="true">
                          {open ? "−" : "+"}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {open && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                            animate={{ opacity: 1, height: "auto", filter: "blur(0px)" }}
                            exit={{ opacity: 0, height: 0, filter: "blur(3px)" }}
                            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                            style={{ overflow: "hidden" }}
                          >
                            <div className="hw-faq-body">
                              <p>{item.a}</p>
                              {item.ctaTo && (
                                <Link to={item.ctaTo} className="hw-inline-link" style={{ marginTop: 10 }}>
                                  <span>{item.ctaLabel}</span>
                                </Link>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CTA Final com PixelCard Solar Obsidian (mesmo Grand Finale de /resultado) */}
            <PixelCard
              theme="dark"
              colors={["#F5D993", "#D69B2B", "#FFF3CC"]}
              glowColor="#F5D993"
              gap={7}
              pixelSize={2.1}
              speed={22}
              opacity={0.34}
              fade={0.74}
              glow={0.5}
              trigger="always"
              radius={26}
              clickPulse
              className="solar-reveal"
              style={{
                background: "radial-gradient(circle at 50% 0%, #192848 0%, #090E1A 74%, #060912 100%)",
                boxShadow: "0 28px 64px -26px rgba(11, 16, 27, 0.56)"
              }}
            >
            <div className="hw-final-cta" style={{ background: "transparent", border: 0, boxShadow: "none" }} aria-label="Começar consulta">
              <span className="hw-eyebrow-pill hw-eyebrow-dark">
                <Clock size={13} aria-hidden="true" />
                RESULTADO NA TELA EM MENOS DE 1 MINUTO
              </span>
              <h2 className="v2-serif hw-final-title">
                Não acredite na teoria.{" "}
                <span className="hw-gold-ink">Tire a prova em um ano que você já viveu.</span>
              </h2>
              <p className="hw-final-sub">
                Informe onde passou o seu último aniversário na Consulta Grátis — seja na sua própria cidade ou em viagem — e compare se a Casa ativada bate com o ciclo que você realmente viveu.
              </p>
              <div className="hw-final-actions">
                <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold">
                  <span>Fazer Consulta Grátis →</span>
                </Link>
                <Link to="/consultar" className="hw-btn-ghost-dark">
                  <span>Consultar por Cidade ou Casa</span>
                </Link>
              </div>
            </div>
            </PixelCard>
          </div>
        </section>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="guide" />
    </div>
  );
}
