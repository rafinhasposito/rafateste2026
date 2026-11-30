/**
 * /lab-v2 — Laboratório de propostas visuais para o dossiê pós-Prisma
 * Proposta A: Card Story fullscreen (swipe/snap)
 * Proposta B: Reveal por capítulo (Apple-style scroll, 1 ideia por tela)
 * Proposta C: Dashboard de Energia (gauges visuais + text mínimo)
 *
 * NÃO altera /previa-resultado/11 — somente lab.
 */

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { buildNarrative, PERSONA_PRESETS, elementOf } from "@/v2/lib/personalize";
import { DEFINITIVE_GUIDES } from "@/data/definitiveGuides";

// ─── Dados fixos casa 11 / Londres ───────────────────────────────────────────
const HOUSE = 11;
const CITY = "Londres";
const FOCUS = "networking";

const ELEMENT_COLOR: Record<string, string> = {
  Fogo:  "#F5B041",
  Terra: "#8BC34A",
  Ar:    "#64B5F6",
  Água:  "#7986CB",
};
const ELEMENT_GLYPH: Record<string, string> = {
  Fogo: "🔥", Terra: "🌿", Ar: "💨", Água: "💧",
};
const PHASE_COLOR: Record<string, string> = {
  Jovem: "#64B5F6", Adulto: "#F5B041", Maturidade: "#CE93D8",
};

// ─── Selector de persona ─────────────────────────────────────────────────────
function PersonaBar({
  personaIdx,
  setPersonaIdx,
}: {
  personaIdx: number;
  setPersonaIdx: (i: number) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 8,
        justifyContent: "center",
        padding: "12px 16px",
        background: "rgba(0,0,0,.85)",
        borderBottom: "1px solid rgba(255,255,255,.08)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {PERSONA_PRESETS.map((p, i) => (
        <button
          key={p.id}
          onClick={() => setPersonaIdx(i)}
          style={{
            padding: "6px 14px",
            borderRadius: 100,
            border: "none",
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            background: i === personaIdx ? "#F5B041" : "rgba(255,255,255,.1)",
            color: i === personaIdx ? "#000" : "#fff",
            transition: "all .2s",
          }}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

// ─── PROPOSTA A — Card Story fullscreen ──────────────────────────────────────
function PropostaA({ personaIdx }: { personaIdx: number }) {
  const p = PERSONA_PRESETS[personaIdx].persona;
  const narrative = buildNarrative(p, HOUSE, FOCUS, CITY);
  const guide = DEFINITIVE_GUIDES[HOUSE]!;
  const [card, setCard] = useState(0);

  const cards = [
    {
      eyebrow: narrative.essencia.eyebrow,
      title: narrative.essencia.title,
      body: narrative.essencia.body,
      color: ELEMENT_COLOR[narrative.element],
      glyph: ELEMENT_GLYPH[narrative.element],
      bg: "linear-gradient(160deg,#0f1a2e 0%,#1a0f2e 100%)",
    },
    {
      eyebrow: narrative.metodo.eyebrow,
      title: narrative.metodo.title,
      body: narrative.metodo.body,
      color: ELEMENT_COLOR[narrative.ascElement],
      glyph: ELEMENT_GLYPH[narrative.ascElement],
      bg: "linear-gradient(160deg,#0f2e1a 0%,#1a2e0f 100%)",
    },
    {
      eyebrow: narrative.fase.eyebrow,
      title: narrative.fase.title,
      body: narrative.fase.body,
      color: PHASE_COLOR[narrative.phase],
      glyph: "⏳",
      bg: "linear-gradient(160deg,#2e1a0f 0%,#0f2e2a 100%)",
    },
    {
      eyebrow: "Para o seu momento atual",
      title: "O que isto significa pra você",
      body: narrative.momentLine,
      color: "#F472B6",
      glyph: "✦",
      bg: "linear-gradient(160deg,#2e0f1a 0%,#1a0f2e 100%)",
    },
    {
      eyebrow: "⚠ Ponto de Atenção",
      title: "O que preservar",
      body: narrative.alert,
      color: "#FB923C",
      glyph: "🛡",
      bg: "linear-gradient(160deg,#2e1f0f 0%,#0f0f2e 100%)",
    },
    {
      eyebrow: "✦ Mantra do Ciclo",
      title: guide.mantra,
      body: guide.intro.slice(0, 160) + "…",
      color: "#A78BFA",
      glyph: "🌟",
      bg: "linear-gradient(160deg,#1a0f2e 0%,#0f1a2e 100%)",
    },
  ];

  useEffect(() => { setCard(0); }, [personaIdx]);

  return (
    <div style={{ position: "relative", height: "88vh", overflow: "hidden", background: "#050507" }}>
      {/* Progress bars */}
      <div style={{ display: "flex", gap: 3, padding: "10px 16px 0", position: "absolute", top: 0, left: 0, right: 0, zIndex: 10 }}>
        {cards.map((_, i) => (
          <div key={i} style={{ flex: 1, height: 2.5, borderRadius: 2, background: i < card ? "#F5B041" : i === card ? "rgba(245,176,65,.5)" : "rgba(255,255,255,.15)", transition: "background .3s" }} />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={card + "-" + personaIdx}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          style={{
            height: "100%",
            background: cards[card].bg,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: "24px 24px 32px",
          }}
        >
          {/* Big glyph */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ fontSize: 72, lineHeight: 1, marginBottom: 24, textAlign: "center" }}
          >
            {cards[card].glyph}
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: cards[card].color, marginBottom: 10 }}
          >
            {cards[card].eyebrow}
          </motion.p>

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            style={{ fontSize: 28, fontWeight: 700, color: "#FAFAFA", lineHeight: 1.2, marginBottom: 14, fontFamily: "Syne, sans-serif" }}
          >
            {cards[card].title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ fontSize: 15, color: "rgba(255,255,255,.75)", lineHeight: 1.6, marginBottom: 32 }}
          >
            {cards[card].body}
          </motion.p>

          {/* Nav buttons */}
          <div style={{ display: "flex", gap: 12 }}>
            {card > 0 && (
              <button
                onClick={() => setCard(c => c - 1)}
                style={{ flex: 1, padding: "14px 0", borderRadius: 14, background: "rgba(255,255,255,.08)", border: "1px solid rgba(255,255,255,.12)", color: "#fff", fontSize: 15, cursor: "pointer" }}
              >
                ← Anterior
              </button>
            )}
            {card < cards.length - 1 ? (
              <button
                onClick={() => setCard(c => c + 1)}
                style={{ flex: 2, padding: "14px 0", borderRadius: 14, background: cards[card].color, border: "none", color: "#000", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Próximo →
              </button>
            ) : (
              <button
                style={{ flex: 2, padding: "14px 0", borderRadius: 14, background: "#F5B041", border: "none", color: "#000", fontSize: 15, fontWeight: 700, cursor: "pointer" }}
              >
                Ver 12 Meses ✦
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Swipe hint */}
      {card === 0 && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{ position: "absolute", top: 20, right: 16, fontSize: 11, color: "rgba(255,255,255,.4)", letterSpacing: "0.1em" }}
        >
          {cards.length} INSIGHTS
        </motion.p>
      )}
    </div>
  );
}

// ─── PROPOSTA B — Reveal por capítulo (Apple scroll) ─────────────────────────
function PropostaB({ personaIdx }: { personaIdx: number }) {
  const p = PERSONA_PRESETS[personaIdx].persona;
  const narrative = buildNarrative(p, HOUSE, FOCUS, CITY);
  const guide = DEFINITIVE_GUIDES[HOUSE]!;

  type Section = {
    id: string;
    eyebrow: string;
    headline: string;
    body: string;
    accent: string;
    icon: string;
  };

  const sections: Section[] = [
    {
      id: "essencia",
      eyebrow: narrative.essencia.eyebrow,
      headline: narrative.essencia.title,
      body: narrative.essencia.body,
      accent: ELEMENT_COLOR[narrative.element],
      icon: ELEMENT_GLYPH[narrative.element],
    },
    {
      id: "metodo",
      eyebrow: narrative.metodo.eyebrow,
      headline: narrative.metodo.title,
      body: narrative.metodo.body,
      accent: ELEMENT_COLOR[narrative.ascElement],
      icon: ELEMENT_GLYPH[narrative.ascElement],
    },
    {
      id: "fase",
      eyebrow: narrative.fase.eyebrow,
      headline: narrative.fase.title,
      body: narrative.fase.body,
      accent: PHASE_COLOR[narrative.phase],
      icon: "⏳",
    },
    {
      id: "momento",
      eyebrow: "Para o seu momento atual",
      headline: "O que isto muda para você",
      body: narrative.momentLine,
      accent: "#F472B6",
      icon: "✦",
    },
    {
      id: "atencao",
      eyebrow: "Ponto de Atenção",
      headline: "O que não trocar",
      body: narrative.alert,
      accent: "#FB923C",
      icon: "🛡",
    },
    {
      id: "mantra",
      eyebrow: "Mantra do Ciclo",
      headline: guide.mantra,
      body: "",
      accent: "#A78BFA",
      icon: "🌟",
    },
  ];

  return (
    <div style={{ background: "#050507" }}>
      {sections.map((s, i) => (
        <RevealSection key={s.id + personaIdx} section={s} index={i} total={sections.length} />
      ))}
    </div>
  );
}

function RevealSection({
  section,
  index,
  total,
}: {
  section: { id: string; eyebrow: string; headline: string; body: string; accent: string; icon: string };
  index: number;
  total: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVis(true); },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const isLast = index === total - 1;

  return (
    <div
      ref={ref}
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px 28px 48px",
        borderBottom: isLast ? "none" : "1px solid rgba(255,255,255,.04)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background number */}
      <div
        style={{
          position: "absolute",
          right: -20,
          top: "50%",
          transform: "translateY(-50%)",
          fontSize: 180,
          fontWeight: 900,
          color: "rgba(255,255,255,.025)",
          fontFamily: "Syne, sans-serif",
          userSelect: "none",
          lineHeight: 1,
        }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>

      {/* Accent line */}
      <motion.div
        initial={{ scaleX: 0, originX: 0 }}
        animate={vis ? { scaleX: 1 } : { scaleX: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        style={{ width: 48, height: 2, background: section.accent, marginBottom: 24, borderRadius: 1 }}
      />

      {/* Icon */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={vis ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        style={{ fontSize: 44, marginBottom: 20, lineHeight: 1 }}
      >
        {section.icon}
      </motion.div>

      {/* Eyebrow */}
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={vis ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.5, delay: 0.15 }}
        style={{
          fontSize: 11,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: section.accent,
          marginBottom: 12,
          fontFamily: "JetBrains Mono, monospace",
        }}
      >
        {section.eyebrow}
      </motion.p>

      {/* Headline */}
      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={vis ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        style={{
          fontSize: 36,
          fontWeight: 700,
          color: "#FAFAFA",
          lineHeight: 1.15,
          marginBottom: 20,
          fontFamily: "Syne, sans-serif",
          letterSpacing: "-0.02em",
        }}
      >
        {section.headline}
      </motion.h2>

      {/* Body */}
      {section.body && (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={vis ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          style={{
            fontSize: 16,
            color: "rgba(255,255,255,.65)",
            lineHeight: 1.65,
            maxWidth: "58ch",
          }}
        >
          {section.body}
        </motion.p>
      )}

      {/* Scroll hint on first section */}
      {index === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={vis ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 1 }}
          style={{ marginTop: 48, display: "flex", alignItems: "center", gap: 8 }}
        >
          <div style={{ width: 1, height: 32, background: "rgba(255,255,255,.2)" }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.3)", letterSpacing: "0.1em" }}>
            ROLE PARA CONTINUAR
          </span>
        </motion.div>
      )}
    </div>
  );
}

// ─── PROPOSTA C — Dashboard de Energia ───────────────────────────────────────
function PropostaC({ personaIdx }: { personaIdx: number }) {
  const p = PERSONA_PRESETS[personaIdx].persona;
  const narrative = buildNarrative(p, HOUSE, FOCUS, CITY);
  const guide = DEFINITIVE_GUIDES[HOUSE]!;
  const [activeTab, setActiveTab] = useState<"trabalho" | "dinheiro" | "amor">("trabalho");

  const gauges = [
    {
      label: `Sol · ${p.sun}`,
      sublabel: narrative.element,
      value: 87,
      color: ELEMENT_COLOR[narrative.element],
      text: narrative.essencia.body,
      icon: ELEMENT_GLYPH[narrative.element],
    },
    {
      label: `Asc · ${p.asc}`,
      sublabel: narrative.ascElement,
      value: 73,
      color: ELEMENT_COLOR[narrative.ascElement],
      text: narrative.metodo.body,
      icon: ELEMENT_GLYPH[narrative.ascElement],
    },
    {
      label: narrative.phase,
      sublabel: `${p.age} anos`,
      value: 91,
      color: PHASE_COLOR[narrative.phase],
      text: narrative.fase.body,
      icon: "⏳",
    },
  ];

  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div style={{ background: "#050507", minHeight: "100vh", padding: "0 0 80px" }}>
      {/* Header */}
      <div style={{ padding: "32px 24px 20px" }}>
        <p style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5B041", marginBottom: 8, fontFamily: "JetBrains Mono, monospace" }}>
          Sua Assinatura Astral
        </p>
        <h2 style={{ fontSize: 28, fontWeight: 700, color: "#FAFAFA", lineHeight: 1.2, fontFamily: "Syne, sans-serif" }}>
          3 forças que definem<br />como você age em {CITY}
        </h2>
      </div>

      {/* Gauge cards */}
      <div style={{ padding: "0 16px", display: "flex", flexDirection: "column", gap: 12 }}>
        {gauges.map((g, i) => (
          <GaugeCard key={i + personaIdx} gauge={g} open={expanded === i} onToggle={() => setExpanded(expanded === i ? null : i)} />
        ))}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "rgba(255,255,255,.06)", margin: "32px 0" }} />

      {/* Daily Life tabs */}
      <div style={{ padding: "0 24px" }}>
        <p style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5B041", marginBottom: 16, fontFamily: "JetBrains Mono, monospace" }}>
          Na Vida Real
        </p>
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {(["trabalho", "dinheiro", "amor"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              style={{
                padding: "8px 16px",
                borderRadius: 100,
                border: `1px solid ${activeTab === t ? "#F5B041" : "rgba(255,255,255,.12)"}`,
                background: activeTab === t ? "rgba(245,176,65,.12)" : "transparent",
                color: activeTab === t ? "#F5B041" : "rgba(255,255,255,.5)",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                textTransform: "capitalize",
                transition: "all .2s",
              }}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={activeTab + personaIdx}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            style={{ fontSize: 15, color: "rgba(255,255,255,.7)", lineHeight: 1.65 }}
          >
            {guide.dailyLife[activeTab]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "rgba(255,255,255,.06)", margin: "32px 0" }} />

      {/* Alert + Mantra */}
      <div style={{ padding: "0 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ padding: "16px", borderRadius: 16, border: "1px solid rgba(251,146,60,.25)", background: "rgba(251,146,60,.05)" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "#FB923C", marginBottom: 8 }}>
            Ponto de Atenção
          </p>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,.75)", lineHeight: 1.6 }}>
            {narrative.alert}
          </p>
        </div>
        <div style={{ padding: "20px", borderRadius: 16, background: "linear-gradient(135deg,rgba(167,139,250,.1),rgba(245,176,65,.08))", border: "1px solid rgba(167,139,250,.2)", textAlign: "center" }}>
          <p style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", color: "#A78BFA", marginBottom: 10 }}>
            🌟 Mantra do Ciclo
          </p>
          <p style={{ fontSize: 17, color: "#FAFAFA", lineHeight: 1.5, fontStyle: "italic", fontFamily: "Syne, sans-serif" }}>
            "{guide.mantra}"
          </p>
        </div>
      </div>
    </div>
  );
}

function GaugeCard({
  gauge,
  open,
  onToggle,
}: {
  gauge: { label: string; sublabel: string; value: number; color: string; text: string; icon: string };
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      onClick={onToggle}
      style={{
        borderRadius: 20,
        border: `1px solid ${open ? gauge.color + "55" : "rgba(255,255,255,.08)"}`,
        background: open ? `${gauge.color}0d` : "rgba(255,255,255,.03)",
        padding: "18px 20px",
        cursor: "pointer",
        transition: "all .25s",
      }}
    >
      {/* Top row */}
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {/* Circle gauge */}
        <div style={{ position: "relative", width: 56, height: 56, flexShrink: 0 }}>
          <svg viewBox="0 0 56 56" style={{ width: 56, height: 56, transform: "rotate(-90deg)" }}>
            <circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="3" />
            <circle
              cx="28" cy="28" r="22"
              fill="none"
              stroke={gauge.color}
              strokeWidth="3"
              strokeDasharray={`${(2 * Math.PI * 22 * gauge.value) / 100} ${2 * Math.PI * 22}`}
              strokeLinecap="round"
            />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>
            {gauge.icon}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: "#FAFAFA", marginBottom: 2 }}>{gauge.label}</p>
          <p style={{ fontSize: 11, color: gauge.color, letterSpacing: "0.08em", textTransform: "uppercase" }}>{gauge.sublabel}</p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
          <span style={{ fontSize: 22, fontWeight: 800, color: gauge.color, fontFamily: "JetBrains Mono, monospace" }}>
            {gauge.value}%
          </span>
          <span style={{ fontSize: 11, color: "rgba(255,255,255,.3)" }}>sintonia</span>
        </div>
      </div>

      {/* Expanded text */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: "hidden" }}
          >
            <p style={{ fontSize: 14, color: "rgba(255,255,255,.65)", lineHeight: 1.6, marginTop: 16, paddingTop: 16, borderTop: "1px solid rgba(255,255,255,.06)" }}>
              {gauge.text}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Wrapper ──────────────────────────────────────────────────────────────────
const PROPOSALS = [
  { id: "A", label: "A — Card Story" },
  { id: "B", label: "B — Reveal Capítulo" },
  { id: "C", label: "C — Dashboard" },
] as const;

type ProposalId = typeof PROPOSALS[number]["id"];

export default function LabV2() {
  const [proposal, setProposal] = useState<ProposalId>("B");
  const [personaIdx, setPersonaIdx] = useState(0);

  return (
    <div style={{ fontFamily: "Inter, sans-serif", background: "#050507", minHeight: "100vh", color: "#fff" }}>
      {/* Top bar: proposal switcher */}
      <div
        style={{
          display: "flex",
          gap: 6,
          justifyContent: "center",
          alignItems: "center",
          padding: "10px 16px",
          background: "rgba(0,0,0,.9)",
          borderBottom: "1px solid rgba(255,255,255,.06)",
          position: "sticky",
          top: 0,
          zIndex: 200,
        }}
      >
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.3)", marginRight: 8, letterSpacing: "0.1em" }}>PROPOSTA</span>
        {PROPOSALS.map((pr) => (
          <button
            key={pr.id}
            onClick={() => setProposal(pr.id)}
            style={{
              padding: "5px 12px",
              borderRadius: 100,
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 700,
              background: pr.id === proposal ? "#F5B041" : "rgba(255,255,255,.08)",
              color: pr.id === proposal ? "#000" : "rgba(255,255,255,.5)",
              transition: "all .2s",
            }}
          >
            {pr.label}
          </button>
        ))}
      </div>

      {/* Persona bar */}
      <PersonaBar personaIdx={personaIdx} setPersonaIdx={setPersonaIdx} />

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={proposal + personaIdx}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {proposal === "A" && <PropostaA personaIdx={personaIdx} />}
          {proposal === "B" && <PropostaB personaIdx={personaIdx} />}
          {proposal === "C" && <PropostaC personaIdx={personaIdx} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
