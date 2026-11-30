import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { getHouseV2 } from "../data/housesV2";
import {
  GENDERS,
  MOMENTS,
  PERSONA_PRESETS,
  buildNarrative,
  realCycleMonths,
  type Persona
} from "../lib/personalize";
import "../v2.css";

const EASE: [number, number, number, number] = [0.23, 1, 0.32, 1];
const HOUSE_ID = 11;
const CITY = "Londres";
const FOCUS = "networking";

function Chip({ on, onClick, children, color }: { on: boolean; onClick: () => void; children: React.ReactNode; color: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-10 px-3.5 rounded-full text-[12.5px] font-bold active:scale-[0.97] transition-colors duration-150 cursor-pointer"
      style={{
        backgroundColor: on ? color : "rgba(11,26,51,0.07)",
        color: on ? "#FFFDF9" : "#243A59",
        border: "1px solid rgba(255,255,255,0.6)"
      }}
    >
      {children}
    </button>
  );
}

/** Revela uma vez ao entrar na tela — 1 só efeito, sem blur/scrub. */
function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? "none" : "translateY(14px)",
        transition: `opacity 360ms cubic-bezier(0.23,1,0.32,1) ${delay}ms, transform 360ms cubic-bezier(0.23,1,0.32,1) ${delay}ms`
      }}
    >
      {children}
    </div>
  );
}

export default function LabDossieV2() {
  const house = getHouseV2(HOUSE_ID);
  const [presetId, setPresetId] = useState("ana");
  const [persona, setPersona] = useState<Persona>(PERSONA_PRESETS[0].persona);
  const [proposal, setProposal] = useState<"A" | "B">("A");

  const nar = useMemo(() => buildNarrative(persona, HOUSE_ID, FOCUS, CITY), [persona]);
  const months = useMemo(() => realCycleMonths(new Date(2027, 7, 9)), []);
  const set = (patch: Partial<Persona>) => setPersona((p) => ({ ...p, ...patch }));

  const beats = [nar.essencia, nar.metodo, nar.fase];

  // Proposta B — stories com progresso
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (proposal !== "B") return;
    const t = setTimeout(() => setStep((s) => (s + 1) % 3), 6000);
    return () => clearTimeout(t);
  }, [proposal, step, persona]);

  return (
    <div
      className="min-h-screen overflow-x-hidden"
      style={{ background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg2} 100%)`, color: "#0B1A33" }}
    >
      <div className="max-w-[430px] mx-auto px-5 pt-6 pb-24">
        <div className="text-[10px] font-extrabold uppercase tracking-[0.2em]" style={{ color: house.env }}>
          Laboratório · Ponto 1 · Casa {house.code} · {CITY}
        </div>
        <h1 className="v2-serif text-[28px] leading-[1.1] mt-1 mb-5" style={{ fontFamily: "'Marcellus', Georgia, serif" }}>
          Fusão pessoal, sem caixinhas.
        </h1>

        {/* Simulador de persona */}
        <div className="text-[11px] font-bold uppercase tracking-[0.14em] mb-2" style={{ color: house.envDark }}>
          Simular pessoa
        </div>
        <div className="flex gap-2 flex-wrap mb-6">
          {PERSONA_PRESETS.map((p) => (
            <Chip
              key={p.id}
              color={house.env}
              on={presetId === p.id}
              onClick={() => {
                setPresetId(p.id);
                setPersona(p.persona);
                setStep(0);
              }}
            >
              {p.label}
            </Chip>
          ))}
        </div>

        {/* Calibração em 3 toques */}
        <div className="rounded-[24px] p-4 mb-8" style={{ backgroundColor: "#FFFDF9", boxShadow: `0 16px 36px -26px ${house.envDark}55` }}>
          <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-3" style={{ color: house.env }}>
            Calibração · 3 toques
          </div>
          <div className="text-[12px] font-semibold mb-1.5 text-[#475E7E]">1 · Como devo falar com você?</div>
          <div className="flex gap-2 flex-wrap mb-3.5">
            {GENDERS.map((g) => (
              <Chip key={g.id} color={house.env} on={persona.gender === g.id} onClick={() => set({ gender: g.id })}>
                {g.label}
              </Chip>
            ))}
          </div>
          <div className="text-[12px] font-semibold mb-1.5 text-[#475E7E]">2 · Seu momento agora</div>
          <div className="flex gap-2 flex-wrap mb-3.5">
            {MOMENTS.map((m) => (
              <Chip key={m.id} color={house.env} on={persona.moment === m.id} onClick={() => set({ moment: m.id })}>
                {m.label}
              </Chip>
            ))}
          </div>
          <div className="text-[12px] font-semibold mb-1.5 text-[#475E7E]">3 · O que quer destravar em 2027? (opcional)</div>
          <input
            value={persona.wish}
            maxLength={120}
            onChange={(e) => set({ wish: e.target.value })}
            placeholder="Escreva em uma frase…"
            className="w-full h-12 rounded-2xl px-4 text-[16px] outline-none"
            style={{ backgroundColor: "rgba(11,26,51,0.05)", color: "#0B1A33" }}
          />
          <div className="text-[11px] mt-2 text-[#5B708E]">
            Já sabemos sem perguntar: {persona.age} anos ({nar.phase}) · {nar.element} (Sol) · {nar.ascElement} (Asc.)
          </div>
        </div>

        {/* Seletor de proposta */}
        <div className="grid grid-cols-2 p-1 rounded-full mb-6" style={{ backgroundColor: "rgba(255,253,249,0.78)" }}>
          {(["A", "B"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setProposal(k)}
              className="h-10 rounded-full text-[12.5px] font-bold cursor-pointer transition-colors duration-150"
              style={{ backgroundColor: proposal === k ? house.env : "transparent", color: proposal === k ? "#FFFDF9" : "#243A59" }}
            >
              {k === "A" ? "A · Editorial borderless" : "B · Stories tátil"}
            </button>
          ))}
        </div>

        {/* Oráculo */}
        {nar.oracle && (
          <Reveal>
            <div className="mb-8 pl-4" style={{ borderLeft: `3px solid #D69B2B` }}>
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1" style={{ color: "#9E6E14" }}>
                ✦ Carta do Oráculo · simulação (IA real só após a compra)
              </div>
              <p className="v2-serif text-[19px] leading-[1.32]" style={{ fontFamily: "'Marcellus', Georgia, serif" }}>
                {nar.oracle}
              </p>
            </div>
          </Reveal>
        )}

        {proposal === "A" ? (
          /* PROPOSTA A — um capítulo contínuo: fio de luz liga Sol → Ascendente → Fase */
          <div className="relative pl-7">
            <div
              aria-hidden="true"
              className="absolute left-[7px] top-2 bottom-2 w-px"
              style={{ background: `linear-gradient(180deg, ${house.env}, #D69B2B)` }}
            />
            {beats.map((b, i) => (
              <Reveal key={`${presetId}-${i}`} delay={i * 60}>
                <div className="relative mb-9">
                  <span
                    className="absolute -left-[27px] top-1.5 w-[15px] h-[15px] rounded-full"
                    style={{ backgroundColor: i === 2 ? "#D69B2B" : house.env, boxShadow: "0 0 0 4px rgba(255,253,249,0.8)" }}
                  />
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1" style={{ color: house.env }}>
                    {b.eyebrow}
                  </div>
                  <h2 className="v2-serif text-[26px] leading-[1.1] mb-2" style={{ fontFamily: "'Marcellus', Georgia, serif" }}>
                    {b.title}
                  </h2>
                  <p className="text-[15px] leading-[1.62]" style={{ color: "#243A59" }}>
                    {b.body}
                  </p>
                </div>
              </Reveal>
            ))}
            <Reveal>
              <div className="mb-3">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1" style={{ color: house.env }}>
                  No seu momento
                </div>
                <p className="text-[15px] leading-[1.62]" style={{ color: "#243A59" }}>
                  {nar.momentLine}
                </p>
              </div>
              <div className="rounded-2xl p-3.5 mt-4 text-[13.5px] leading-[1.55]" style={{ backgroundColor: "rgba(190,18,60,0.07)", color: "#5C1327" }}>
                <b className="text-[10px] uppercase tracking-[0.14em] block mb-0.5 text-[#BE123C]">Atenção para você</b>
                {nar.alert}
              </div>
            </Reveal>
          </div>
        ) : (
          /* PROPOSTA B — uma carta só, estilo stories com barras de progresso */
          <div className="rounded-[28px] p-5 relative overflow-hidden" style={{ backgroundColor: "#FFFDF9", boxShadow: `0 20px 44px -26px ${house.envDark}66` }}>
            <div className="flex gap-1.5 mb-4">
              {[0, 1, 2].map((i) => (
                <button key={i} type="button" aria-label={`Parte ${i + 1}`} onClick={() => setStep(i)} className="flex-1 h-5 cursor-pointer flex items-center">
                  <span className="block w-full h-[3px] rounded-full overflow-hidden" style={{ backgroundColor: "rgba(11,26,51,0.1)" }}>
                    <span
                      key={`${step}-${i}-${persona.name}`}
                      className="block h-full rounded-full"
                      style={{
                        backgroundColor: house.env,
                        width: i < step ? "100%" : i === step ? "100%" : "0%",
                        transformOrigin: "left",
                        animation: i === step ? "ps-fill 6s linear" : undefined
                      }}
                    />
                  </span>
                </button>
              ))}
            </div>
            <style>{`@keyframes ps-fill{from{transform:scaleX(0)}to{transform:scaleX(1)}}@media (prefers-reduced-motion:reduce){[style*="ps-fill"]{animation:none!important}}`}</style>
            <div onClick={() => setStep((s) => (s + 1) % 3)} className="min-h-[300px] cursor-pointer">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${presetId}-${step}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                >
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] mb-1.5" style={{ color: house.env }}>
                    {beats[step].eyebrow}
                  </div>
                  <h2 className="v2-serif text-[30px] leading-[1.08] mb-3" style={{ fontFamily: "'Marcellus', Georgia, serif" }}>
                    {beats[step].title}
                  </h2>
                  <p className="text-[15.5px] leading-[1.64]" style={{ color: "#243A59" }}>
                    {beats[step].body}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-4 pt-4 text-[13.5px] leading-[1.55]" style={{ borderTop: "1px solid rgba(11,26,51,0.08)", color: "#243A59" }}>
              <b className="text-[10px] uppercase tracking-[0.14em] block mb-0.5" style={{ color: house.env }}>No seu momento</b>
              {nar.momentLine}
            </div>
          </div>
        )}

        {/* Calendário real */}
        <div className="mt-10">
          <div className="text-[11px] font-bold uppercase tracking-[0.14em] mb-2" style={{ color: house.envDark }}>
            Seu ciclo real · aniversário 09 ago 2027
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-2 -mx-5 px-5" style={{ scrollSnapType: "x mandatory" }}>
            {months.map((m) => (
              <div
                key={m.n}
                className="shrink-0 rounded-2xl px-3 py-2 text-center"
                style={{
                  scrollSnapAlign: "start",
                  backgroundColor: m.phase === 1 ? "#FFFDF9" : m.phase === 2 ? `${house.env}22` : "#FAF5E8",
                  border: "1px solid rgba(255,255,255,0.9)"
                }}
              >
                <div className="text-[10px] font-bold text-[#5B708E]">F{m.phase}</div>
                <div className="text-[13px] font-extrabold">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
