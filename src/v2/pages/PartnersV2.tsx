import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Link2, ShieldCheck, Wallet } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useIsAffiliate } from "@/hooks/useIsAffiliate";
import { V2TopNav, V2IosTabBar, V2Footer } from "../components/V2Chrome";
import "../v2.css";

const COMMISSION_PACKAGES = [
  { id: "single", label: "1 Crédito", price: 19.9 },
  { id: "combo3", label: "3 Créditos", price: 49.9 },
  { id: "full12", label: "Mapa 12 Casas", price: 99.9 }
];

const PARTNER_FAQS = [
  {
    q: "Quem pode ser Parceiro do Protocolo Solar?",
    a: "Astrólogos, terapeutas, consultores de viagem, criadores de conteúdo e leitores que já experimentaram a ferramenta e desejam indicar com transparência."
  },
  {
    q: "O preço muda para quem compra pelo meu link?",
    a: "Não. O público encontra exatamente os mesmos preços oficiais (R$ 19,90, R$ 49,90 e R$ 99,90), sem nenhum acréscimo."
  },
  {
    q: "Como funciona a comissão?",
    a: "20% via Pix sobre cada pacote confirmado através do seu link pessoal, com acompanhamento transparente dentro do painel autenticado."
  }
];

export default function PartnersV2() {
  const { user } = useAuth();
  const { isAffiliate } = useIsAffiliate();
  const navigate = useNavigate();

  const [selectedPkg, setSelectedPkg] = useState(1);
  const [referralsCount, setReferralsCount] = useState(20);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title = "Programa Oficial de Parceiros — Protocolo Solar";
  }, []);

  const handleOpenPanel = () => {
    if (user) navigate("/afiliado");
    else navigate("/entrar?returnTo=/afiliado");
  };

  const pkg = COMMISSION_PACKAGES[selectedPkg] || COMMISSION_PACKAGES[1];
  const monthlyCommission = pkg.price * 0.2 * referralsCount;

  return (
    <div className="v2-root">
      <V2TopNav activeTab="home" backTo={{ label: "← Home", to: "/" }} />

      <main style={{ background: "linear-gradient(155deg, #F4EAE0 0%, #EADAC8 100%)", padding: "94px min(4vw, 56px) 92px" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", display: "flex", flexDirection: "column", gap: 32 }}>
          <header
            style={{
              borderRadius: 30,
              padding: "clamp(28px, 4vw, 48px) clamp(20px, 4vw, 48px)",
              background: "radial-gradient(circle at 80% 15%, rgba(245,217,147,0.16) 0%, #0B101B 64%)",
              color: "#FFF8E6",
              textAlign: "center"
            }}
          >
            <span
              style={{
                display: "inline-flex",
                padding: "6px 14px",
                borderRadius: 999,
                background: "rgba(11,16,27,0.75)",
                border: "1px solid rgba(245,217,147,0.35)",
                color: "#F5D993",
                fontSize: 10.5,
                fontWeight: 800,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                marginBottom: 14
              }}
            >
              ✦ Programa Oficial de Parceiros
            </span>
            <h1 className="v2-serif" style={{ fontSize: "clamp(30px, 4.6vw, 52px)", lineHeight: 1.04, marginBottom: 14 }}>
              Indique o Protocolo Solar com Transparência e Receba 20% via Pix
            </h1>
            <p style={{ fontSize: 16, lineHeight: 1.54, color: "rgba(255,248,230,0.78)", maxWidth: "56ch", margin: "0 auto 24px" }}>
              Painel dedicado, link curto rastreado automaticamente, materiais prontos e mesmos preços oficiais para sua audiência.
            </p>
            <button type="button" className="v2-specular-btn v2-specular-gold" onClick={handleOpenPanel}>
              {isAffiliate ? "Acessar Meu Painel de Parceiro →" : user ? "Ativar Cadastro de Parceiro →" : "Entrar e Ativar Painel →"}
            </button>
          </header>

          {/* SIMULADOR INTERATIVO DE COMISSÃO 20% VIA PIX */}
          <section
            style={{
              borderRadius: 28,
              background: "rgba(255,255,255,0.95)",
              padding: "clamp(22px, 3.5vw, 34px)",
              boxShadow: "0 24px 60px -24px rgba(16,22,34,0.14)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 28,
              alignItems: "center"
            }}
          >
            <div>
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#C9A227", marginBottom: 6 }}>
                ✦ Simulador Transparente · 20% por venda
              </div>
              <h2 className="v2-serif" style={{ fontSize: "clamp(24px, 3vw, 32px)", color: "#101622", marginBottom: 14 }}>
                Quanto entra no seu Pix
              </h2>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 18 }}>
                {COMMISSION_PACKAGES.map((item, idx) => {
                  const active = idx === selectedPkg;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPkg(idx)}
                      style={{
                        padding: "9px 14px",
                        borderRadius: 999,
                        border: `1.5px solid ${active ? "#101622" : "rgba(16,22,34,0.12)"}`,
                        background: active ? "#101622" : "#FAF6F0",
                        color: active ? "#FFF8E6" : "#101622",
                        fontSize: 13,
                        fontWeight: 800,
                        cursor: "pointer"
                      }}
                    >
                      {item.label} · R$ {item.price.toFixed(2).replace(".", ",")}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13, fontWeight: 800, color: "#384357", marginBottom: 8 }}>
                <span>Indicações confirmadas no mês</span>
                <span style={{ color: "#101622", fontVariantNumeric: "tabular-nums" }}>{referralsCount} vendas</span>
              </div>
              <input
                type="range"
                min={5}
                max={100}
                step={5}
                value={referralsCount}
                onChange={(e) => setReferralsCount(Number(e.target.value))}
                style={{ width: "100%", accentColor: "#101622", cursor: "pointer" }}
              />
            </div>

            <div
              style={{
                borderRadius: 24,
                padding: "26px 24px",
                background: "linear-gradient(155deg, #101622 0%, #1C2942 100%)",
                color: "#FFF8E6",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: 14
              }}
            >
              <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                REPASSE ESTIMADO (20%)
              </div>
              <div className="v2-serif" style={{ fontSize: "clamp(38px, 5vw, 52px)", lineHeight: 1, color: "#FFF8E6", fontVariantNumeric: "tabular-nums" }}>
                R$ {monthlyCommission.toFixed(2).replace(".", ",")}
              </div>
              <div style={{ fontSize: 13.5, color: "rgba(255,248,230,0.74)", lineHeight: 1.45 }}>
                Baseado em {referralsCount} pacotes de {pkg.label} (R$ {(pkg.price * 0.2).toFixed(2).replace(".", ",")} por indicação). Valores reais registrados no seu painel.
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 12, borderTop: "1px solid rgba(255,255,255,0.12)", fontSize: 12, color: "rgba(255,248,230,0.8)" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Link2 size={13} color="#F5D993" /> Link /i/SEUCODIGO</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><Wallet size={13} color="#F5D993" /> Saldo via Pix</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}><ShieldCheck size={13} color="#F5D993" /> 18+ informativo</span>
              </div>
            </div>
          </section>

          {/* 3 PASSOS HORIZONTAIS COMPACTOS */}
          <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            {[
              { step: "01", title: "Teste seu próprio mapa", text: "Valide na prática o último aniversário antes de indicar." },
              { step: "02", title: "Compartilhe seu link", text: "Qualquer acesso por /i/SEUCODIGO fica vinculado até a compra." },
              { step: "03", title: "Acompanhe no painel", text: "Cliques, pacotes confirmados e 20% via Pix sem letras miúdas." }
            ].map((item) => (
              <div
                key={item.step}
                style={{
                  background: "rgba(255,255,255,0.92)",
                  borderRadius: 20,
                  padding: "18px 20px",
                  display: "flex",
                  gap: 14,
                  alignItems: "flex-start"
                }}
              >
                <span style={{ fontSize: 12, fontWeight: 900, color: "#C9A227", letterSpacing: "0.08em", paddingTop: 2 }}>{item.step}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 800, color: "#101622", marginBottom: 4 }}>{item.title}</div>
                  <p style={{ fontSize: 13.5, lineHeight: 1.48, color: "#384357", margin: 0 }}>{item.text}</p>
                </div>
              </div>
            ))}
          </section>

          {/* FAQ ACORDEÃO COMPACTO */}
          <section style={{ background: "rgba(255,255,255,0.94)", borderRadius: 24, padding: 24 }}>
            <h2 className="v2-serif" style={{ fontSize: 24, color: "#101622", marginBottom: 14 }}>Perguntas Frequentes</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {PARTNER_FAQS.map((f, i) => {
                const open = openFaq === i;
                return (
                  <div key={i} style={{ borderRadius: 14, border: "1px solid rgba(16,22,34,0.08)", background: open ? "#FAF6F0" : "#FFFFFF" }}>
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? -1 : i)}
                      style={{
                        width: "100%",
                        padding: "14px 16px",
                        border: 0,
                        background: "transparent",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 10,
                        textAlign: "left",
                        fontSize: 14.5,
                        fontWeight: 800,
                        color: "#101622",
                        cursor: "pointer"
                      }}
                    >
                      <span>{f.q}</span>
                      <span style={{ color: "#8D6914", fontSize: 18 }}>{open ? "−" : "+"}</span>
                    </button>
                    {open && (
                      <div style={{ padding: "0 16px 14px", fontSize: 13.5, lineHeight: 1.52, color: "#384357" }}>
                        {f.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
              <button type="button" onClick={handleOpenPanel} className="v2-pill-btn">
                Ir para o Painel de Parceiro <ArrowRight size={14} />
              </button>
            </div>
          </section>
        </div>
      </main>

      <V2Footer />
      <V2IosTabBar activeTab="home" />
    </div>
  );
}
