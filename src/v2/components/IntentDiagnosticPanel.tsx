import { useEffect, useMemo, useState } from "react";
import { type HouseV2 } from "../data/housesV2";

type SupportedLocale = "pt" | "es" | "en" | "fr" | "it";

interface IntentDiagnosticPanelProps {
  locale: SupportedLocale;
  targetYear: string;
  isMob: boolean;
  housesV2: HouseV2[];
  envUrls: string[];
  selectedHouse: number;
  consultScope: "single" | "combo3" | "full_map";
  chosenThreeIds: number[];
  combo3PriceLabel: string;
  singlePriceLabel: string;
  onApplyRecommendation: (
    primaryHouseId: number,
    triadIds: number[],
    scope: "single" | "combo3"
  ) => void;
  onSelectPrimaryOnly: (primaryHouseId: number, triadIds: number[]) => void;
}

interface DiagnosticOption {
  id: string;
  label: string;
  primary: number;
  secondary: number;
  why: string;
}

const HOUSE_KEYWORDS: Record<number, string[]> = {
  1: ["recomec", "identidad", "protagonis", "autoestima", "coragem", "novo eu", "aparencia", "energia", "inici", "restart", "identity", "confidence", "fresh start"],
  2: ["dinheir", "divid", "financ", "renda", "salari", "lucr", "patrimon", "prosper", "fatur", "economi", "riquez", "money", "wealth", "debt", "income", "dinero", "argent", "soldi"],
  3: ["comunic", "escrev", "estud", "curso", "vend", "conteudo", "marketing", "idiom", "podcast", "livro", "comunicar", "study", "writing", "speaking"],
  4: ["casa", "lar", "famili", "imovel", "mudanc", "raiz", "mae", "pai", "morar", "apartament", "home", "family", "house", "hogar", "maison"],
  5: ["criativ", "prazer", "filh", "arte", "paix", "lazer", "alegri", "palco", "brilh", "romance", "creativ", "joy", "children", "fun", "passion"],
  6: ["saud", "rotin", "corp", "treino", "foco", "produtiv", "ansiedad", "organiz", "habito", "bem-estar", "health", "routine", "habit", "salud", "sante"],
  7: ["amor", "namor", "casament", "relacion", "parceir", "soci", "casal", "alma gemea", "paquera", "love", "marriage", "partner", "relationship", "amour", "amore"],
  8: ["transform", "invest", "heranc", "terapi", "profund", "crise", "renasc", "imposto", "sexo", "intimid", "transform", "invest", "rebirth"],
  9: ["viag", "exterior", "intercambi", "liberdad", "mund", "aventur", "pos-graduac", "mestrad", "filosof", "expans", "travel", "abroad", "freedom", "viaj", "voyag"],
  10: ["carreir", "promoc", "trabalh", "empres", "negoci", "sucess", "reconhec", "autoridad", "lider", "cargo", "chef", "career", "promotion", "business", "work", "trabajo", "carriere"],
  11: ["amig", "network", "client", "audienc", "comunidad", "grupo", "futur", "projet", "seguidor", "tribo", "friends", "network", "community", "amigos", "amis"],
  12: ["paz", "espiritual", "descans", "silenci", "encerr", "clarez", "intuic", "meditac", "alivio", "cura", "peace", "spiritual", "rest", "healing", "paix"],
};

const COMPLEMENT_MAP: Record<number, [number, number]> = {
  1: [10, 9],
  2: [10, 8],
  3: [11, 9],
  4: [2, 6],
  5: [7, 1],
  6: [10, 12],
  7: [5, 4],
  8: [2, 12],
  9: [1, 11],
  10: [2, 11],
  11: [10, 3],
  12: [6, 1],
};

function normalizeText(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function IntentDiagnosticPanel({
  locale,
  targetYear,
  isMob,
  housesV2,
  envUrls,
  selectedHouse,
  consultScope,
  chosenThreeIds,
  combo3PriceLabel,
  singlePriceLabel,
  onApplyRecommendation,
  onSelectPrimaryOnly,
}: IntentDiagnosticPanelProps) {
  const copy = useMemo(() => {
    const pt = {
      eyebrow: `✦ DIAGNÓSTICO SOLAR · ${targetYear}`,
      title: "Não sabe qual das 12 Casas escolher?",
      lead: "Conte em 1 frase o que você quer viver — ou marque 2 opções abaixo — e montamos sua combinação exata na hora.",
      inputLabel: "O que você mais quer destravar no seu próximo ano? (opcional)",
      inputPlaceholder: "Ex.: dinheiro, carreira, amor, viajar...",
      stepALabel: "1. O que mais travou seu último ciclo?",
      stepBLabel: "2. Qual virada você mais deseja agora?",
      recEyebrow: "RECOMENDAÇÃO PARA O SEU MOMENTO",
      primaryBadge: "Casa Principal",
      triadTitle: "Sua tríade ideal (3 Casas em sinergia)",
      roleLabels: ["#1 Principal", "#2 Aceleradora", "#3 Base"],
      applyComboBtn: `Ativar Tríade no Combo 3 (${combo3PriceLabel})`,
      appliedComboBtn: "✓ Tríade ativa no Combo 3 Casas",
      applySingleBtn: `Só a Casa {code} (${singlePriceLabel})`,
      appliedSingleBtn: "✓ Casa {code} selecionada",
      customMatchNote: "Combinação montada a partir do que você escreveu e marcou acima.",
      pains: [
        { id: "money", label: "Dinheiro no limite", primary: 2, secondary: 8, why: "destrava fluxo financeiro, valorização e sobra real no caixa." },
        { id: "career", label: "Carreira estagnada", primary: 10, secondary: 6, why: "abre visibilidade, autoridade e salto profissional." },
        { id: "love", label: "Amor parado", primary: 7, secondary: 5, why: "ativa encontros, vínculos sólidos e reciprocidade." },
        { id: "routine", label: "Cansaço e rotina pesada", primary: 6, secondary: 12, why: "reorganiza saúde, ritmo diário e energia vital." },
        { id: "direction", label: "Sem rumo / estagnação", primary: 1, secondary: 9, why: "devolve protagonismo, clareza e recomeço firme." },
        { id: "home", label: "Base / família instável", primary: 4, secondary: 2, why: "traz chão, proteção emocional e estrutura de lar." },
      ] as DiagnosticOption[],
      desires: [
        { id: "prosper", label: "Prosperar e construir patrimônio", primary: 2, secondary: 10, why: "foca em renda crescente, precificação justa e patrimônio." },
        { id: "rise", label: "Promoção / reconhecimento", primary: 10, secondary: 11, why: "coloca você no centro das decisões e oportunidades de topo." },
        { id: "romance", label: "Viver um grande amor", primary: 7, secondary: 5, why: "alinha o ano para conexões verdadeiras e parcerias duradouras." },
        { id: "expand", label: "Viajar e expandir horizontes", primary: 9, secondary: 1, why: "destrava viagens, liberdade geográfica e novas experiências." },
        { id: "network", label: "Atrair clientes e conexões", primary: 11, secondary: 3, why: "multiplica networking, audiência e projetos em escala." },
        { id: "reset", label: "Recomeçar com saúde e paz", primary: 1, secondary: 6, why: "marca uma virada pessoal limpa, leve e cheia de energia." },
      ] as DiagnosticOption[],
    };

    if (locale === "en") {
      return {
        ...pt,
        eyebrow: `✦ SOLAR DIAGNOSTIC · ${targetYear}`,
        title: "Not sure which of the 12 Houses to pick?",
        lead: "Write one sentence about what you want next year — or tap 2 choices below — and we'll match your exact Houses instantly.",
        inputLabel: "What do you most want to unlock next year? (optional)",
        inputPlaceholder: "E.g., grow my income, get promoted, find love, travel more...",
        stepALabel: "1. What held you back most last year?",
        stepBLabel: "2. What breakthrough do you want most now?",
        recEyebrow: "RECOMMENDED FOR YOUR MOMENT",
        primaryBadge: "Primary House",
        triadTitle: "Your ideal 3-House synergy",
        roleLabels: ["#1 Primary", "#2 Accelerator", "#3 Foundation"],
        applyComboBtn: `Activate 3-House Combo (${combo3PriceLabel})`,
        appliedComboBtn: "✓ 3-House Triad active below",
        applySingleBtn: `Only House {code} (${singlePriceLabel})`,
        appliedSingleBtn: "✓ House {code} selected",
        customMatchNote: "Tailored directly from your answers above.",
        pains: [
          { id: "money", label: "Tight finances", primary: 2, secondary: 8, why: "unlocks cash flow, pricing power, and lasting wealth." },
          { id: "career", label: "Stuck career", primary: 10, secondary: 6, why: "boosts visibility, authority, and career breakthroughs." },
          { id: "love", label: "Stalled love life", primary: 7, secondary: 5, why: "activates meaningful relationships and partnership." },
          { id: "routine", label: "Burnout / heavy routine", primary: 6, secondary: 12, why: "rebuilds health, rhythm, and daily vitality." },
          { id: "direction", label: "Feeling lost", primary: 1, secondary: 9, why: "restores leadership, clarity, and a bold fresh start." },
          { id: "home", label: "Unsettled home / roots", primary: 4, secondary: 2, why: "grounds your emotional base and home stability." },
        ] as DiagnosticOption[],
        desires: [
          { id: "prosper", label: "Build real wealth", primary: 2, secondary: 10, why: "centers your year on growing income and assets." },
          { id: "rise", label: "Career leap / status", primary: 10, secondary: 11, why: "positions you for promotion and recognition." },
          { id: "romance", label: "Deep love / partnership", primary: 7, secondary: 5, why: "aligns your year with genuine romantic connection." },
          { id: "expand", label: "Travel & freedom", primary: 9, secondary: 1, why: "opens doors to travel, expansion, and bold horizons." },
          { id: "network", label: "Clients & strong network", primary: 11, secondary: 3, why: "multiplies allies, reach, and high-value opportunities." },
          { id: "reset", label: "Fresh start with peace", primary: 1, secondary: 6, why: "kicks off a healthy, energetic new personal chapter." },
        ] as DiagnosticOption[],
      };
    }

    if (locale === "es") {
      return {
        ...pt,
        eyebrow: `✦ DIAGNÓSTICO SOLAR · ${targetYear}`,
        title: "¿No sabes cuál de las 12 Casas elegir?",
        lead: "Cuéntanos en una frase qué quieres vivir — o toca 2 opciones abajo — y armamos tu combinación exacta al instante.",
        inputLabel: "¿Qué quieres destrabar en tu próximo año? (opcional)",
        inputPlaceholder: "Ej.: mejorar mis finanzas, crecer en mi carrera, viajar...",
        stepALabel: "1. ¿Qué frenó más tu último ciclo?",
        stepBLabel: "2. ¿Qué cambio deseas más ahora?",
        recEyebrow: "RECOMENDACIÓN PARA TU MOMENTO",
        primaryBadge: "Casa Principal",
        triadTitle: "Tu tríada ideal (3 Casas en sinergia)",
        roleLabels: ["#1 Principal", "#2 Aceleradora", "#3 Base"],
        applyComboBtn: `Activar Tríada Combo 3 (${combo3PriceLabel})`,
        appliedComboBtn: "✓ Tríada activa en el Combo 3",
        applySingleBtn: `Solo Casa {code} (${singlePriceLabel})`,
        appliedSingleBtn: "✓ Casa {code} seleccionada",
        customMatchNote: "Combinación creada a partir de tus respuestas.",
      };
    }

    return pt;
  }, [locale, targetYear, combo3PriceLabel, singlePriceLabel]);

  const [freeText, setFreeText] = useState("");
  const [selectedPainId, setSelectedPainId] = useState<string>("money");
  const [selectedDesireId, setSelectedDesireId] = useState<string>("prosper");

  const recommendation = useMemo(() => {
    const scores = new Map<number, number>();
    const addScore = (h: number, pts: number) => {
      scores.set(h, (scores.get(h) || 0) + pts);
    };

    const pain = copy.pains.find((p) => p.id === selectedPainId);
    const desire = copy.desires.find((d) => d.id === selectedDesireId);

    if (desire) {
      addScore(desire.primary, 5);
      addScore(desire.secondary, 2.5);
    }
    if (pain) {
      addScore(pain.primary, 3.5);
      addScore(pain.secondary, 1.5);
    }

    const clean = normalizeText(freeText.trim());
    let matchedFromText = false;
    if (clean.length >= 3) {
      for (const [houseStr, keywords] of Object.entries(HOUSE_KEYWORDS)) {
        const hId = Number(houseStr);
        let hits = 0;
        for (const kw of keywords) {
          if (clean.includes(kw)) hits++;
        }
        if (hits > 0) {
          matchedFromText = true;
          addScore(hId, 6 + hits * 2);
        }
      }
    }

    const sorted = Array.from(scores.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([h]) => h);

    const primaryId = sorted[0] || 2;
    const triad: number[] = [primaryId];
    for (const candidate of [...sorted.slice(1), ...(COMPLEMENT_MAP[primaryId] || [10, 1])]) {
      if (!triad.includes(candidate) && triad.length < 3) {
        triad.push(candidate);
      }
    }

    const primaryHouse = housesV2.find((h) => h.id === primaryId) || housesV2[1];
    const triadHouses = triad
      .map((id) => housesV2.find((h) => h.id === id))
      .filter((h): h is HouseV2 => Boolean(h));

    const whyText = matchedFromText
      ? copy.customMatchNote
      : desire?.primary === primaryId
        ? `${primaryHouse.title}: ${desire.why}`
        : pain
          ? `${primaryHouse.title}: ${pain.why}`
          : primaryHouse.oneLiner;

    return { primaryId, triad, primaryHouse, triadHouses, whyText };
  }, [copy, freeText, selectedPainId, selectedDesireId, housesV2]);

  // Mantém a Casa principal sincronizada automaticamente conforme a pessoa interage no diagnóstico
  useEffect(() => {
    onSelectPrimaryOnly(recommendation.primaryId, recommendation.triad);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommendation.primaryId, recommendation.triad.join(",")]);

  const isTriadApplied =
    consultScope === "combo3" &&
    recommendation.triad.every((id) => chosenThreeIds.includes(id));
  const isSingleApplied =
    consultScope === "single" && selectedHouse === recommendation.primaryId;

  const primaryIdx = Math.max(0, recommendation.primaryHouse.id - 1);

  return (
    <div
      style={{
        marginBottom: 26,
        padding: isMob ? "18px 15px" : "24px 24px",
        borderRadius: 24,
        background: "linear-gradient(155deg, #FDF9F1 0%, #F7EFE2 100%)",
        border: "1.5px solid rgba(184, 138, 30, 0.3)",
        boxShadow: "0 18px 40px -26px rgba(16, 22, 34, 0.24)",
      }}
    >
      {/* Header do Diagnóstico */}
      <div style={{ marginBottom: 16 }}>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 10px",
            borderRadius: 999,
            background: "rgba(184, 138, 30, 0.14)",
            border: "1px solid rgba(184, 138, 30, 0.28)",
            fontSize: 10.5,
            fontWeight: 800,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#8B5E12",
            marginBottom: 8,
          }}
        >
          {copy.eyebrow}
        </span>
        <h2
          className="v2-serif"
          style={{
            margin: "0 0 4px",
            fontSize: isMob ? 20 : 24,
            lineHeight: 1.18,
            color: "#101622",
          }}
        >
          {copy.title}
        </h2>
        <p
          style={{
            margin: 0,
            fontSize: 13,
            lineHeight: 1.48,
            color: "rgba(16,22,34,0.72)",
          }}
        >
          {copy.lead}
        </p>
      </div>

      {/* Campo livre em linguagem humana */}
      <div style={{ marginBottom: 16 }}>
        <label
          style={{
            display: "block",
            fontSize: 11,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "#8B5E12",
            marginBottom: 6,
          }}
        >
          {copy.inputLabel}
        </label>
        <input
          type="text"
          value={freeText}
          onChange={(e) => setFreeText(e.target.value)}
          placeholder={copy.inputPlaceholder}
          style={{
            width: "100%",
            height: isMob ? 46 : 50,
            padding: "0 15px",
            borderRadius: 14,
            border: "1.6px solid rgba(184, 138, 30, 0.45)",
            background: "#FFFFFF",
            color: "#101622",
            fontSize: isMob ? 16 : 14.5,
            fontWeight: 600,
            outline: "none",
            boxShadow: "0 10px 24px -16px rgba(184,138,30,0.45)",
          }}
        />
      </div>

      {/* 2 Perguntas Rápidas (1 toque) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: isMob ? "1fr" : "1fr 1fr",
          gap: 14,
          marginBottom: 18,
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(16,22,34,0.62)",
              marginBottom: 8,
            }}
          >
            {copy.stepALabel}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {copy.pains.map((opt) => {
              const active = selectedPainId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedPainId(opt.id)}
                  style={{
                    padding: "7px 11px",
                    borderRadius: 12,
                    border: active
                      ? "1.5px solid #101622"
                      : "1px solid rgba(16,22,34,0.12)",
                    background: active ? "#101622" : "#FFFFFF",
                    color: active ? "#FFFDF9" : "#101622",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 160ms ease",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              color: "rgba(16,22,34,0.62)",
              marginBottom: 8,
            }}
          >
            {copy.stepBLabel}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {copy.desires.map((opt) => {
              const active = selectedDesireId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSelectedDesireId(opt.id)}
                  style={{
                    padding: "7px 11px",
                    borderRadius: 12,
                    border: active
                      ? "1.5px solid #9A7214"
                      : "1px solid rgba(16,22,34,0.12)",
                    background: active ? "#FEF6E7" : "#FFFFFF",
                    color: active ? "#7A4C05" : "#101622",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    transition: "all 160ms ease",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Card Resultado Vivo: Casa Principal + Tríade Recomendada */}
      <div
        style={{
          borderRadius: 20,
          padding: isMob ? "16px 14px" : "18px 20px",
          background: "#FFFFFF",
          border: `1.5px solid ${recommendation.primaryHouse.env}48`,
          boxShadow: "0 16px 34px -22px rgba(16, 22, 34, 0.25)",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: isMob ? "column" : "row",
            alignItems: isMob ? "flex-start" : "center",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <img
              src={envUrls[primaryIdx]}
              alt={`Casa ${recommendation.primaryHouse.code}`}
              style={{ height: 64, width: "auto", flexShrink: 0 }}
            />
            <div>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: recommendation.primaryHouse.envDark,
                  marginBottom: 3,
                }}
              >
                {copy.recEyebrow} · CASA {recommendation.primaryHouse.code}
              </div>
              <div
                className="v2-serif"
                style={{
                  fontSize: isMob ? 18 : 20,
                  fontWeight: 600,
                  color: "#101622",
                  lineHeight: 1.2,
                  marginBottom: 4,
                }}
              >
                {recommendation.primaryHouse.cover}
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  lineHeight: 1.42,
                  color: "rgba(16,22,34,0.72)",
                }}
              >
                {recommendation.whyText}
              </div>
            </div>
          </div>
        </div>

        {/* Tríade de 3 Casas em sinergia */}
        <div
          style={{
            paddingTop: 12,
            borderTop: "1px solid rgba(16,22,34,0.08)",
            marginBottom: 14,
          }}
        >
          <div
            style={{
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(16,22,34,0.58)",
              marginBottom: 8,
            }}
          >
            {copy.triadTitle}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
              gap: isMob ? 6 : 8,
              width: "100%",
              maxWidth: "100%"
            }}
          >
            {recommendation.triadHouses.map((h, idx) => (
              <div
                key={h.id}
                style={{
                  minWidth: 0,
                  width: "100%",
                  boxSizing: "border-box",
                  overflow: "hidden",
                  padding: isMob ? "8px 5px" : "10px 10px",
                  borderRadius: 14,
                  background: idx === 0 ? h.bg1 : "#FAF6F0",
                  border:
                    idx === 0
                      ? `1.5px solid ${h.env}`
                      : "1px solid rgba(16,22,34,0.08)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: idx === 0 ? h.envDark : "rgba(16,22,34,0.56)",
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {copy.roleLabels[idx]}
                </span>
                <img
                  src={envUrls[h.id - 1]}
                  alt={`Casa ${h.code}`}
                  style={{ height: isMob ? 38 : 42, width: "auto", maxWidth: "100%" }}
                />
                <span
                  style={{
                    fontSize: isMob ? 10.5 : 11,
                    fontWeight: 800,
                    color: "#101622",
                    lineHeight: 1.2,
                    width: "100%",
                    overflowWrap: "break-word",
                  }}
                >
                  Casa {h.code} · {h.cover.split(" & ")[0]}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Botões de aplicação direta */}
        <div
          style={{
            display: "flex",
            flexDirection: isMob ? "column" : "row",
            gap: 8,
          }}
        >
          <button
            type="button"
            onClick={() =>
              onApplyRecommendation(
                recommendation.primaryId,
                recommendation.triad,
                "combo3"
              )
            }
            style={{
              flex: 1,
              minHeight: 46,
              padding: "10px 14px",
              borderRadius: 14,
              border: "none",
              background: isTriadApplied
                ? "#047857"
                : "linear-gradient(135deg, #101622 0%, #1E293B 100%)",
              color: "#FFFDF9",
              fontSize: 12.5,
              fontWeight: 800,
              cursor: "pointer",
              transition: "transform 160ms ease, background 180ms ease",
            }}
          >
            {isTriadApplied ? copy.appliedComboBtn : `✦ ${copy.applyComboBtn}`}
          </button>

          <button
            type="button"
            onClick={() =>
              onApplyRecommendation(
                recommendation.primaryId,
                recommendation.triad,
                "single"
              )
            }
            style={{
              minHeight: 46,
              padding: "10px 14px",
              borderRadius: 14,
              border: isSingleApplied
                ? "1.5px solid #047857"
                : "1.5px solid rgba(16,22,34,0.16)",
              background: isSingleApplied ? "#ECFDF5" : "#FFFDF9",
              color: isSingleApplied ? "#065F46" : "#101622",
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {(isSingleApplied ? copy.appliedSingleBtn : copy.applySingleBtn).replace(
              "{code}",
              recommendation.primaryHouse.code
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
