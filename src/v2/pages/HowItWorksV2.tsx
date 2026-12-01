import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Compass, Globe2, MapPin, Sparkles } from "lucide-react";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import { useSolarScrollReveal } from "../components/SolarMotion";
import { getHouseV2 } from "../data/housesV2";
import { getEnvelopeDataUrl } from "../components/envelopeCanvas";
import "../v2.css";

interface SimScenario {
  id: string;
  city: string;
  badge: string;
  houseId: number;
  coords: string;
  angleDeg: number;
  highlight: string;
}

const SCENARIOS: SimScenario[] = [
  {
    id: "sp",
    city: "São Paulo",
    badge: "Mesma cidade",
    houseId: 4,
    coords: "23.55°S · 46.63°W",
    angleDeg: 112,
    highlight: "O Sol cai na Casa 04: ano voltado para casa, família, base emocional e patrimônio residencial."
  },
  {
    id: "bue",
    city: "Buenos Aires",
    badge: "Até 3.000 km",
    houseId: 2,
    coords: "34.60°S · 58.38°W",
    angleDeg: 198,
    highlight: "Deslocar para oeste move a cúspide para a Casa 02: foco direto em receita, precificação e reserva."
  },
  {
    id: "lis",
    city: "Lisboa",
    badge: "Global",
    houseId: 10,
    coords: "38.72°N · 9.13°W",
    angleDeg: 296,
    highlight: "Em outro meridiano, o Sol sobe para a Casa 10: visibilidade pública, liderança e topo profissional."
  }
];

const DISTANCE_RINGS = [
  {
    ring: "ATÉ 1.000 KM",
    tag: "Fins de semana de carro ou voo curto",
    example: "Mudanças sutis de latitude e longitude já alteram a Casa dominante."
  },
  {
    ring: "ATÉ 3.000 KM",
    tag: "Viagens regionais no Brasil e América do Sul",
    example: "Amplia o leque de Casas para áreas como Trabalho, Dinheiro ou Amor."
  },
  {
    ring: "GLOBAL",
    tag: "Destinos internacionais",
    example: "Abre opções fora do continente quando você busca um giro completo de eixo."
  }
];

const FAQS = [
  {
    q: "Por que o lugar onde passo meu aniversário muda o foco do meu ano?",
    a: "Na Revolução Solar, o instante exato em que o Sol volta ao grau do seu nascimento desenha um novo mapa para os próximos 12 meses. Alterar a latitude e longitude onde você está nesse momento muda qual das 12 Casas ganha protagonismo."
  },
  {
    q: "Preciso viajar para fora do Brasil para ativar a Casa que desejo?",
    a: "Não. Em muitos casos, uma viagem de carro ou fim de semana dentro do próprio Brasil já muda a Casa ativada no seu mapa. Nossa consulta mostra opções perto de casa, no Brasil e no exterior."
  },
  {
    q: "Quanto tempo preciso permanecer na cidade escolhida?",
    a: "O ideal é chegar antes do minuto exato do seu Retorno Solar e permanecer pelo menos 24 horas em solo firme na cidade escolhida."
  },
  {
    q: "Como posso testar na prática antes de pagar?",
    a: "Use nossa Consulta Grátis informando onde você passou seu último aniversário. Você vê imediatamente qual Casa esteve ativa no seu ciclo atual e compara com o que realmente viveu."
  }
];

export default function HowItWorksV2() {
  const [scenarioIdx, setScenarioIdx] = useState(1);
  const [openIdx, setOpenIdx] = useState<number>(0);
  const rootRef = useRef<HTMLDivElement>(null);
  useSolarScrollReveal(rootRef);

  useEffect(() => {
    document.title = "Como Funciona a Revolução Solar — Protocolo Solar";
  }, []);

  const active = SCENARIOS[scenarioIdx] || SCENARIOS[0];
  const house = getHouseV2(active.houseId);
  const envUrl = useMemo(() => getEnvelopeDataUrl(house), [house]);

  return (
    <div className="v2-root" ref={rootRef}>
      <V2TopNav activeTab="guide" backTo={{ label: "← Home", to: "/" }} />

      <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "94px min(4vw, 56px) 92px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 36 }}>
          {/* HERO */}
          <header className="solar-hero-in" style={{ textAlign: "center", maxWidth: 740, margin: "0 auto" }}>
            <span
              style={{
                display: "inline-flex",
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.88)",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#101622",
                marginBottom: 14
              }}
            >
              ✦ Revolução Solar · Na Prática
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(32px, 5vw, 54px)", lineHeight: 1.03, color: "#101622", marginBottom: 14 }}>
              Mesma Pessoa. Outra Coordenada. Outro Ano.
            </h1>
            <p style={{ fontSize: 16.5, lineHeight: 1.54, color: "#384357" }}>
              Toque nas cidades abaixo e veja como a mudança de latitude e longitude no minuto exato do aniversário reposiciona o Sol para outra das 12 Casas.
            </p>
          </header>

          {/* SIMULADOR INTERATIVO AO VIVO */}
          <section
            style={{
              borderRadius: 30,
              background: "#0B101B",
              color: "#FFF8E6",
              padding: "clamp(20px, 4vw, 38px)",
              boxShadow: "0 32px 72px -24px rgba(11,16,27,0.45)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
              gap: 28,
              alignItems: "center"
            }}
          >
            {/* ESQUERDA: SELETOR DE COORDENADAS */}
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993", marginBottom: 8 }}>
                EXEMPLO REAL · NASCIMENTO 14/05 ÀS 10H30
              </div>
              <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 34px)", lineHeight: 1.08, marginBottom: 16 }}>
                Onde você escolhe passar o aniversário?
              </h2>

              <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
                {SCENARIOS.map((sc, i) => {
                  const scHouse = getHouseV2(sc.houseId);
                  const selected = i === scenarioIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioIdx(i)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 12,
                        padding: "14px 16px",
                        borderRadius: 18,
                        border: `1.5px solid ${selected ? "#F5D993" : "rgba(255,255,255,0.12)"}`,
                        background: selected ? "rgba(245,217,147,0.12)" : "rgba(255,255,255,0.03)",
                        color: "#FFF8E6",
                        cursor: "pointer",
                        textAlign: "left",
                        transition: "all 220ms cubic-bezier(0.22, 1, 0.36, 1)"
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                          <MapPin size={14} color="#F5D993" />
                          <strong style={{ fontSize: 15, fontWeight: 800 }}>{sc.city}</strong>
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              padding: "2px 8px",
                              borderRadius: 999,
                              background: "rgba(255,255,255,0.1)",
                              color: "rgba(255,248,230,0.78)"
                            }}
                          >
                            {sc.badge}
                          </span>
                        </div>
                        <span style={{ fontSize: 12, color: "rgba(255,248,230,0.62)", fontVariantNumeric: "tabular-nums" }}>
                          {sc.coords}
                        </span>
                      </div>
                      <span
                        style={{
                          padding: "6px 12px",
                          borderRadius: 999,
                          background: scHouse.env,
                          color: "#FFF8E6",
                          fontSize: 11,
                          fontWeight: 800,
                          letterSpacing: "0.1em",
                          flexShrink: 0
                        }}
                      >
                        CASA {scHouse.code}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p style={{ fontSize: 14.5, lineHeight: 1.55, color: "rgba(255,248,230,0.82)" }}>
                {active.highlight}
              </p>
            </div>

            {/* DIREITA: ORBITAL DIAL + ENVELOPE DINÂMICO */}
            <div
              style={{
                borderRadius: 24,
                padding: "26px 20px",
                background: `radial-gradient(circle at 50% 35%, ${house.env}55 0%, rgba(255,255,255,0.03) 72%)`,
                border: "1px solid rgba(255,255,255,0.1)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                position: "relative"
              }}
            >
              <div style={{ position: "relative", width: 220, height: 220, display: "grid", placeItems: "center", marginBottom: 16 }}>
                <svg
                  viewBox="0 0 220 220"
                  aria-hidden="true"
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
                >
                  <circle cx="110" cy="110" r="98" fill="none" stroke="rgba(245,217,147,0.22)" strokeWidth="1.2" strokeDasharray="4 6" />
                  <circle cx="110" cy="110" r="76" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
                  <g
                    style={{
                      transformOrigin: "110px 110px",
                      transform: `rotate(${active.angleDeg}deg)`,
                      transition: "transform 620ms cubic-bezier(0.22, 1, 0.36, 1)"
                    }}
                  >
                    <line x1="110" y1="110" x2="110" y2="12" stroke="rgba(245,217,147,0.5)" strokeWidth="1.5" />
                    <circle cx="110" cy="12" r="7" fill="#F5D993" />
                    <circle cx="110" cy="12" r="14" fill="rgba(245,217,147,0.2)" />
                  </g>
                </svg>
                <img
                  src={envUrl}
                  alt={`Casa ${house.code} — ${house.cover}`}
                  style={{
                    height: 124,
                    width: "auto",
                    position: "relative",
                    zIndex: 2,
                    filter: "drop-shadow(0 18px 32px rgba(0,0,0,0.45))",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)"
                  }}
                />
              </div>

              <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993", marginBottom: 4 }}>
                CASA {house.code} · {house.cover}
              </span>
              <div className="v2-serif" style={{ fontSize: 24, color: "#FFFFFF", marginBottom: 6 }}>
                {house.title}
              </div>
              <div style={{ fontSize: 13, color: "rgba(255,248,230,0.72)" }}>
                Motor Swiss Ephemeris · Cálculo 100% individual por horário natal
              </div>
            </div>
          </section>

          {/* RADAR DE DISTÂNCIAS (VISUAL RING MATRIX SEM PARÁGRAFOS LONGOS) */}
          <section
            className="solar-reveal"
            style={{
              borderRadius: 28,
              background: "rgba(255,255,255,0.94)",
              padding: "clamp(22px, 3vw, 32px)",
              border: "1px solid rgba(16,22,34,0.08)",
              boxShadow: "0 20px 50px -24px rgba(16,22,34,0.12)"
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 14, marginBottom: 20 }}>
              <div>
                <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 4 }}>
                  ✦ NÃO PRECISA DE PASSAPORTE
                </div>
                <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3.2vw, 34px)", color: "#101622" }}>
                  Sugestões em 3 Raios de Distância
                </h2>
              </div>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, fontWeight: 700, color: "#384357" }}>
                <Compass size={15} color="#C9A227" />
                Nenhuma cidade pertence a uma Casa fixa
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {DISTANCE_RINGS.map((item, idx) => (
                <div
                  key={item.ring}
                  style={{
                    borderRadius: 20,
                    padding: "18px 20px",
                    background: "#FAF6F0",
                    border: "1px solid rgba(16,22,34,0.07)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 8
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", color: "#8D6914" }}>
                      {item.ring}
                    </span>
                    {idx === 2 ? <Globe2 size={16} color="#8D6914" /> : <Sparkles size={15} color="#8D6914" />}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "#101622", lineHeight: 1.25 }}>{item.tag}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.48, color: "#384357", margin: 0 }}>{item.example}</p>
                </div>
              ))}
            </div>
          </section>

          {/* FAQ ACORDEÃO COMPACTO */}
          <section style={{ background: "rgba(255,255,255,0.94)", borderRadius: 28, padding: "26px clamp(18px, 3vw, 34px)" }}>
            <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
              ✦ Dúvidas Essenciais
            </div>
            <h2 className="v2-serif" style={{ fontSize: 28, color: "#101622", marginBottom: 16 }}>
              Perguntas Rápidas
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {FAQS.map((item, idx) => {
                const open = openIdx === idx;
                return (
                  <div
                    key={idx}
                    style={{
                      borderRadius: 16,
                      border: "1px solid rgba(16,22,34,0.08)",
                      background: open ? "#FAF6F0" : "#FFFFFF",
                      overflow: "hidden"
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIdx(open ? -1 : idx)}
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        border: 0,
                        background: "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        textAlign: "left",
                        fontSize: 14.5,
                        fontWeight: 800,
                        color: "#101622",
                        cursor: "pointer"
                      }}
                    >
                      <span>{item.q}</span>
                      <span style={{ fontSize: 18, color: "#8D6914" }}>{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <div style={{ padding: "0 16px 14px", fontSize: 14, lineHeight: 1.54, color: "#384357" }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* CTA FINAL */}
          <section
            style={{
              borderRadius: 28,
              padding: "34px 24px",
              background: "radial-gradient(circle at 80% 20%, rgba(245,217,147,0.16) 0%, #0B101B 62%)",
              color: "#FFF8E6",
              textAlign: "center"
            }}
          >
            <h2 className="v2-serif" style={{ fontSize: "clamp(26px, 3.6vw, 38px)", marginBottom: 10 }}>
              Quer Provar na Prática Agora?
            </h2>
            <p style={{ fontSize: 15, color: "rgba(255,248,230,0.78)", maxWidth: "48ch", margin: "0 auto 22px" }}>
              Teste grátis com o seu último aniversário e confira se a Casa ativada bate com o ciclo que você viveu.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
              <Link to="/consulta-gratis" className="v2-specular-btn v2-specular-gold">
                Fazer Consulta Grátis →
              </Link>
              <Link to="/consultar" className="v2-pill-btn" style={{ height: 54, padding: "0 22px" }}>
                Planejar próximo aniversário
              </Link>
            </div>
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
