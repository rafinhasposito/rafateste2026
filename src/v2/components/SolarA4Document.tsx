import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, FileText, Printer, Sparkles, X } from "lucide-react";
import { ATLAS_DO_DESTINO } from "@/data/atlas";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { FOCUS_MATRIX } from "@/data/focusMatrix";
import { HOUSE_MONTHS_PLAN } from "@/data/houseMonths";
import { HOUSE_RESULTS } from "@/data/houseResults";
import { cityDatabase } from "@/data/houses";
import { REAL_HOUSES_DATA } from "@/data/houses_content";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { FOCUS_AREA_METADATA } from "@/lib/consultationUnlocks";
import { AFFINITY_MATRIX_V2, type HouseV2 } from "../data/housesV2";
import {
  buildNarrative,
  computeAgeAtYear,
  elementOf,
  parseReturnDatePt,
  realCycleMonths,
  type GenderId,
  type MomentId
} from "../lib/personalize";
import { getEnvelopeDataUrl } from "./envelopeCanvas";
import type { DossierCityOption, DossierPillar } from "./SolarDossierIos";
import "./SolarA4Document.css";

export type A4PaperMode = "editorial" | "economico";

export interface A4RankedAreaItem {
  id: string;
  label: string;
  score: number;
}

export interface SolarA4DocumentProps {
  paperMode?: A4PaperMode;
  house: HouseV2;
  allHouses: HouseV2[];
  numericHouse: number;
  targetYear: string;
  userName: string;
  birthPlace: string;
  birthDate?: string;
  birthTime?: string;
  usedApproximateTime?: boolean;
  returnDate: string;
  returnTimeUtc: string;
  solarHash: string;
  sunSign: string;
  ascendant: string;
  genderId?: GenderId;
  momentId?: MomentId;
  selectedAreaId: string;
  selectedAreaLabel: string;
  selectedScore: number;
  rankedFocusAreas: A4RankedAreaItem[];
  activeCity: DossierCityOption;
  cityOptions: DossierCityOption[];
  heroPhotoUrl: string;
  pillars: DossierPillar[];
  dynamicHeadline: string;
  dynamicTheme: string;
  dynamicSecret: string;
  dynamicMantra: string;
  dynamicBlindSpot?: string;
  dynamicDefense?: string;
  dynamicRitualSteps: string[];
  checkedRituals: number[];
  checkedSignals?: boolean[];
  definitiveGuide: DefinitiveHouseGuide | null;
  isHouseLocked: (houseId: number) => boolean;
  houseCities?: Record<number, { city: string; country?: string; photoUrl?: string }>;
}

const MOMENT_LABELS: Record<MomentId, string> = {
  livre: "Livre para conexões novas",
  casal: "Com alguém ao lado",
  carreira: "Foco no negócio",
  virada: "Virada de vida"
};

export function formatBirthDatePt(raw?: string): string {
  if (!raw) return "Não informada";
  const clean = raw.trim();
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return clean;
}

export function formatBirthTimePt(raw?: string, approx?: boolean): string {
  if (approx) return "12:00 (horário aproximado)";
  if (!raw || !raw.trim()) return "Não informado";
  return raw.trim().slice(0, 5);
}

function formatTodayPt(): string {
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString("pt-BR");
  }
}

export function triggerSolarA4Print(pdfFileTitle: string) {
  if (typeof window === "undefined") return;
  const prevTitle = document.title;
  const safeTitle = pdfFileTitle
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  if (safeTitle) document.title = safeTitle;

  const restore = () => {
    document.title = prevTitle;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);

  window.setTimeout(() => {
    window.print();
    window.setTimeout(restore, 1500);
  }, 60);
}

/**
 * Monta o portal exclusivo de impressão diretamente no <body>,
 * garantindo que Cmd+P ou o botão Imprimir/PDF renderize apenas as folhas A4 puras.
 */
export const SolarA4PrintPortal: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [host, setHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    if (typeof document === "undefined") return;
    let el = document.getElementById("solar-a4-print-root");
    let created = false;
    if (!el) {
      el = document.createElement("div");
      el.id = "solar-a4-print-root";
      el.setAttribute("aria-hidden", "true");
      document.body.appendChild(el);
      created = true;
    }
    document.body.classList.add("ps-has-a4-print");
    setHost(el);

    return () => {
      document.body.classList.remove("ps-has-a4-print");
      if (created && el && el.parentNode) {
        el.parentNode.removeChild(el);
      }
    };
  }, []);

  if (!host) return null;
  return createPortal(children, host);
};

const SolarMarkSvg: React.FC<{ color: string; size?: number }> = ({ color, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4.2" fill={color} />
    <circle cx="12" cy="12" r="8.2" stroke={color} strokeWidth="1.2" strokeOpacity="0.45" />
    <path
      d="M12 1.5V4.2M12 19.8V22.5M1.5 12H4.2M19.8 12H22.5M4.6 4.6L6.5 6.5M17.5 17.5L19.4 19.4M19.4 4.6L17.5 6.5M6.5 17.5L4.6 19.4"
      stroke={color}
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

const RunningHeader: React.FC<{
  section: string;
  houseCode: string;
  city: string;
  targetYear: string;
  userName: string;
  accent: string;
}> = ({ section, houseCode, city, targetYear, userName, accent }) => (
  <header className="ps-a4-running-head">
    <div style={{ display: "flex", alignItems: "center", gap: "2mm" }}>
      <SolarMarkSvg color={accent} size={13} />
      <span>Protocolo Solar · {section}</span>
    </div>
    <span style={{ whiteSpace: "nowrap" }}>
      {userName} · Casa {houseCode} ({city}) · {targetYear}
    </span>
  </header>
);

const RunningFooter: React.FC<{
  page: number;
  total: number;
  solarHash: string;
  userName: string;
}> = ({ page, total, solarHash, userName }) => (
  <footer className="ps-a4-running-foot">
    <span>
      Dossiê Pessoal · {userName} · <strong className="ps-a4-mono">{solarHash}</strong>
    </span>
    <span className="ps-a4-mono">
      Página {String(page).padStart(2, "0")} / {String(total).padStart(2, "0")} · protocolosolar.com.br
    </span>
  </footer>
);

export const SolarA4Document: React.FC<SolarA4DocumentProps> = ({
  paperMode = "editorial",
  house,
  allHouses,
  numericHouse,
  targetYear,
  userName,
  birthPlace,
  birthDate,
  birthTime,
  usedApproximateTime,
  returnDate,
  returnTimeUtc,
  solarHash,
  sunSign,
  ascendant,
  genderId = "neutro",
  momentId = "carreira",
  selectedAreaId,
  selectedAreaLabel,
  selectedScore,
  rankedFocusAreas,
  activeCity,
  cityOptions,
  heroPhotoUrl,
  pillars,
  dynamicHeadline,
  dynamicTheme,
  dynamicSecret,
  dynamicMantra,
  dynamicBlindSpot,
  dynamicDefense,
  dynamicRitualSteps,
  checkedRituals,
  checkedSignals = [true, false, false],
  definitiveGuide,
  isHouseLocked,
  houseCities
}) => {
  const firstName = userName.split(" ")[0] || "Viajante";
  const realAge = useMemo(() => computeAgeAtYear(birthDate, targetYear), [birthDate, targetYear]);
  const cycleMonths = useMemo(() => realCycleMonths(parseReturnDatePt(returnDate, targetYear)), [returnDate, targetYear]);
  const sunElement = elementOf(sunSign);
  const ascElement = elementOf(ascendant);
  const emittedAt = useMemo(() => formatTodayPt(), []);
  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house), [house]);

  const atlas = ATLAS_DO_DESTINO[numericHouse] || ATLAS_DO_DESTINO[1];
  const cityDbRich = cityDatabase[numericHouse] || cityDatabase[1];
  const houseResultRich = (HOUSE_RESULTS as Record<string, any>)[String(numericHouse)] || (HOUSE_RESULTS as Record<string, any>)["1"];
  const realHouseContent = REAL_HOUSES_DATA.find((r) => r.num === numericHouse) || REAL_HOUSES_DATA[0];
  const focusByHouse = FOCUS_MATRIX[numericHouse] || FOCUS_MATRIX[1] || {};

  const interp = (txt?: string) => interpolateCityCopy(txt || "", activeCity.city);

  const narrative = useMemo(
    () =>
      buildNarrative(
        {
          name: firstName,
          age: realAge,
          sun: sunSign,
          asc: ascendant,
          gender: genderId,
          moment: momentId,
          wish: ""
        },
        numericHouse,
        selectedAreaId,
        activeCity.city
      ),
    [firstName, realAge, sunSign, ascendant, genderId, momentId, numericHouse, selectedAreaId, activeCity.city]
  );

  const activeGender =
    definitiveGuide?.genderProfiles.find((g) => g.id === genderId) ||
    definitiveGuide?.genderProfiles[0] ||
    null;

  const dailyTrabalho =
    definitiveGuide?.dailyLife?.trabalho ||
    cityDbRich?.trabalho ||
    realHouseContent?.trabalho ||
    "";
  const dailyDinheiro =
    definitiveGuide?.dailyLife?.dinheiro ||
    cityDbRich?.dinheiro ||
    realHouseContent?.dinheiro ||
    "";
  const dailyAmor =
    definitiveGuide?.dailyLife?.amor ||
    cityDbRich?.amor ||
    realHouseContent?.amor ||
    "";

  const alertBody = dynamicBlindSpot || activeGender?.alert || pillars[2]?.body || atlas?.sombra || cityDbRich?.cuidadoCom || "";
  const defenseBody =
    dynamicDefense ||
    definitiveGuide?.shieldProtocol?.[0]?.text ||
    cityDbRich?.comoAproveitar ||
    atlas?.protocolo ||
    "";

  // Os 12 meses completos do ciclo (para todas as 12 Casas)
  const twelveMonths = useMemo(() => {
    const source =
      definitiveGuide?.months && definitiveGuide.months.length >= 12
        ? definitiveGuide.months
        : HOUSE_MONTHS_PLAN[numericHouse] || HOUSE_MONTHS_PLAN[10] || [];
    return source.slice(0, 12).map((m) => ({
      month: m.month,
      label: cycleMonths[m.month - 1]?.label || `Mês ${m.month}`,
      title: m.title,
      action: m.action,
      attention: m.attention
    }));
  }, [definitiveGuide, numericHouse, cycleMonths]);

  // Os 4 Marcos Trimestrais (Q1–Q4) — idênticos ao SolarProjectRoadmap
  const quarters = useMemo(() => {
    const focusEntry = focusByHouse[selectedAreaId] || Object.values(focusByHouse)[0] || null;
    const focusPhases = Array.isArray(focusEntry?.phases) ? focusEntry.phases : [];
    const focusPillars = Array.isArray(focusEntry?.pillars) ? focusEntry.pillars : [];
    const fases = Array.isArray(houseResultRich?.fases) ? houseResultRich.fases : [];
    const range = (s: number, e: number) => `${cycleMonths[s]?.label || `M${s + 1}`} → ${cycleMonths[e]?.label || `M${e + 1}`}`;

    return [
      {
        code: "Q1 · Meses 01–03",
        range: range(0, 2),
        check: cycleMonths[2]?.label || "Mês 3",
        title: focusPhases[0]?.title || fases[0]?.phase || "Marco 1 · Fundação & Corte",
        objective: interp(focusPhases[0]?.description) || atlas?.timeline?.m1_3 || fases[0]?.text || ""
      },
      {
        code: "Q2 · Meses 04–06",
        range: range(3, 5),
        check: cycleMonths[5]?.label || "Mês 6",
        title: focusPillars[1]?.title || "Marco 2 · Tração & Execução",
        objective: interp(focusPillars[1]?.description) || atlas?.timeline?.m4_6 || fases[1]?.text || ""
      },
      {
        code: "Q3 · Meses 07–09",
        range: range(6, 8),
        check: cycleMonths[8]?.label || "Mês 9",
        title: focusPhases[1]?.title || focusPillars[2]?.title || "Marco 3 · Pico & Alavanca",
        objective: interp(focusPillars[2]?.description) || atlas?.timeline?.m7_9 || atlas?.bussola?.[sunElement] || ""
      },
      {
        code: "Q4 · Meses 10–12",
        range: range(9, 11),
        check: cycleMonths[11]?.label || "Mês 12",
        title: focusPhases[2]?.title || fases[2]?.phase || "Marco 4 · Consolidação & Colheita",
        objective: interp(focusPhases[2]?.description) || atlas?.timeline?.m10_12 || fases[2]?.text || ""
      }
    ];
  }, [focusByHouse, selectedAreaId, houseResultRich, cycleMonths, atlas, sunElement, activeCity.city]);

  const totalPages = 6;
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  const cleanSunTitle = !sunSign || sunSign.toLowerCase() === "solar" ? "Essência Solar" : `Sol em ${sunSign}`;
  const cleanAscTitle = !ascendant || ascendant.toLowerCase().includes("mapa") ? "Estilo de Ação" : `Ascendente em ${ascendant}`;

  return (
    <article
      className={`ps-a4-doc ${paperMode === "economico" ? "ps-a4-economico" : "ps-a4-editorial"}`}
      data-a4-doc="true"
    >
      {/* =====================================================================
          PÁGINA 1 · CAPA OFICIAL, DADOS PESSOAIS / NATAIS & VIRADA DE EIXO
          ===================================================================== */}
      <section className="ps-a4-page">
        <div className="ps-a4-page-body" style={{ gap: "4.8mm" }}>
          {/* Cabeçalho Institucional da Capa */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: "3mm",
              borderBottom: `0.5mm solid ${house.env}`
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "2.4mm" }}>
              <SolarMarkSvg color={house.envDark} size={18} />
              <div>
                <div style={{ fontSize: "8.2pt", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: house.envDark }}>
                  Protocolo Solar
                </div>
                <div style={{ fontSize: "7.2pt", letterSpacing: "0.08em", color: "#5B708E" }}>
                  Dossiê Oficial de Revolução Solar · Cálculo Astronômico Swiss Ephemeris
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="ps-a4-mono" style={{ fontSize: "8.5pt", fontWeight: 700, color: house.envDark }}>
                {solarHash}
              </div>
              <div style={{ fontSize: "7.2pt", color: "#5B708E" }}>Emitido em {emittedAt}</div>
            </div>
          </div>

          {/* Bloco Hero da Capa — Casa + Cidade + Envelope */}
          <div
            className="ps-a4-hero-dark ps-a4-avoid"
            style={{
              borderRadius: "4mm",
              background: `linear-gradient(140deg, ${house.envDark} 0%, ${house.env} 58%, #071226 100%)`,
              color: "#FFFDF9",
              padding: "5.5mm",
              display: "grid",
              gridTemplateColumns: "1.28fr 0.72fr",
              gap: "5mm",
              alignItems: "center"
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "2.6mm" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "2mm", flexWrap: "wrap" }}>
                <span
                  className="ps-a4-mono"
                  style={{
                    fontSize: "7.5pt",
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase",
                    padding: "1mm 2.6mm",
                    borderRadius: "999px",
                    background: "rgba(245, 217, 147, 0.2)",
                    color: "#F5D993",
                    border: "0.3mm solid rgba(245, 217, 147, 0.45)"
                  }}
                >
                  Casa {house.code} · Elemento {house.element}
                </span>
                <span
                  className="ps-a4-mono"
                  style={{
                    fontSize: "7.5pt",
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    color: "rgba(255,253,249,0.82)"
                  }}
                >
                  Ciclo Solar {targetYear}
                </span>
              </div>

              <h1 className="ps-a4-serif" style={{ fontSize: "24pt", lineHeight: 1.06, margin: 0, color: "#FFFFFF" }}>
                {activeCity.city}
                {activeCity.country ? (
                  <span style={{ fontSize: "13pt", opacity: 0.78, fontWeight: 400 }}> · {activeCity.country}</span>
                ) : null}
              </h1>

              <div style={{ fontSize: "11pt", fontWeight: 600, color: "#F5D993", lineHeight: 1.3 }}>
                {house.title} — {house.cover}
              </div>

              <p style={{ fontSize: "8.8pt", lineHeight: 1.48, margin: 0, color: "rgba(255, 253, 249, 0.88)" }}>
                {dynamicHeadline}
              </p>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4mm",
                  marginTop: "1mm",
                  paddingTop: "2.5mm",
                  borderTop: "0.25mm solid rgba(255,255,255,0.2)",
                  fontSize: "7.8pt"
                }}
              >
                <div>
                  <div style={{ fontSize: "6.5pt", textTransform: "uppercase", letterSpacing: "0.12em", opacity: 0.72 }}>
                    Foco Ativado
                  </div>
                  <div style={{ fontWeight: 700, color: "#FFFFFF" }}>{selectedAreaLabel}</div>
                </div>
                <div>
                  <div style={{ fontSize: "6.5pt", textTransform: "uppercase", letterSpacing: "0.12em", opacity: 0.72 }}>
                    Sintonia
                  </div>
                  <div className="ps-a4-mono" style={{ fontWeight: 800, color: "#F5D993" }}>
                    {selectedScore}%
                  </div>
                </div>
                {activeCity.coords && (
                  <div>
                    <div style={{ fontSize: "6.5pt", textTransform: "uppercase", letterSpacing: "0.12em", opacity: 0.72 }}>
                      Coordenadas
                    </div>
                    <div className="ps-a4-mono" style={{ fontWeight: 600, color: "#FFFFFF" }}>
                      {activeCity.coords}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Direita: Foto da Cidade + Envelope da Casa */}
            <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "2mm" }}>
              <div
                style={{
                  width: "100%",
                  height: "42mm",
                  borderRadius: "3mm",
                  overflow: "hidden",
                  border: "0.4mm solid rgba(255,255,255,0.28)",
                  background: "#0B1A33",
                  position: "relative"
                }}
              >
                <img
                  src={heroPhotoUrl}
                  alt={activeCity.city}
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).style.display = "none";
                  }}
                />
                <img
                  src={houseEnvelopeUrl}
                  alt={`Carta Casa ${house.code}`}
                  style={{
                    position: "absolute",
                    right: "2.2mm",
                    bottom: "2.2mm",
                    height: "19mm",
                    width: "auto",
                    filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.45))"
                  }}
                />
              </div>
              <div className="ps-a4-mono" style={{ fontSize: "7pt", opacity: 0.82 }}>
                Rota {activeCity.tier} · Retorno {returnDate}
              </div>
            </div>
          </div>

          {/* FICHA COMPLETA DE DADOS PESSOAIS & NATAIS */}
          <div className="ps-a4-card ps-a4-avoid" style={{ padding: "4.5mm 5mm" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "3.2mm",
                paddingBottom: "2mm",
                borderBottom: "0.3mm solid rgba(11,26,51,0.1)"
              }}
            >
              <span style={{ fontSize: "7.8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark }}>
                Ficha Pessoal & Dados Natais da Consulta
              </span>
              <span className="ps-a4-mono" style={{ fontSize: "7.2pt", color: "#5B708E" }}>
                Identidade Individual · Uso Pessoal
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: "3.2mm 4.5mm"
              }}
            >
              {[
                { label: "Nome do Titular", value: userName, emphasis: true },
                {
                  label: "Data de Nascimento",
                  value: `${formatBirthDatePt(birthDate)}${birthDate ? ` (${realAge} anos em ${targetYear})` : ""}`
                },
                { label: "Hora de Nascimento", value: formatBirthTimePt(birthTime, usedApproximateTime) },
                { label: "Cidade de Nascimento", value: birthPlace || "Não informada" },
                { label: "Signo Solar Natal", value: `${cleanSunTitle} · Elemento ${sunElement}` },
                { label: "Ascendente Natal", value: `${cleanAscTitle} · Elemento ${ascElement}` },
                { label: "Ano da Revolução Solar", value: `Ciclo ${targetYear} → ${Number(targetYear) + 1}` },
                { label: "Momento do Retorno Solar", value: `${returnDate} · ${returnTimeUtc}` },
                {
                  label: "Momento & Destino Ativado",
                  value: `${activeCity.city} · ${MOMENT_LABELS[momentId]}`
                }
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    padding: "2mm 2.4mm",
                    borderRadius: "2mm",
                    background: item.emphasis ? "rgba(201, 140, 26, 0.08)" : "rgba(11, 26, 51, 0.025)",
                    border: item.emphasis
                      ? "0.3mm solid rgba(201, 140, 26, 0.32)"
                      : "0.25mm solid rgba(11, 26, 51, 0.08)"
                  }}
                >
                  <div style={{ fontSize: "6.6pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#5B708E" }}>
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontSize: item.emphasis ? "9.6pt" : "8.6pt",
                      fontWeight: item.emphasis ? 800 : 700,
                      color: "#0B1A33",
                      marginTop: "0.6mm",
                      lineHeight: 1.28
                    }}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CONTRASTE DA ESCOLHA (VIRADA DE EIXO) */}
          <div className="ps-a4-avoid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3.8mm" }}>
            <div className="ps-a4-card-soft" style={{ borderStyle: "dashed" }}>
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#5B708E", marginBottom: "1.4mm" }}>
                Se você escolher não viajar · Mesmo Eixo
              </div>
              <p style={{ fontSize: "8.6pt", lineHeight: 1.5, margin: 0, color: "#334766" }}>
                Permanece no mesmo eixo geográfico da sua rotina atual — sem virada de mapa, tendendo a repetir os mesmos papéis e padrões no piloto automático durante o ciclo {targetYear}.
              </p>
            </div>

            <div
              className="ps-a4-contrast-dark"
              style={{
                borderRadius: "3mm",
                padding: "3.8mm 4.2mm",
                background: `linear-gradient(145deg, ${house.envDark} 0%, #071226 100%)`,
                color: "#FFFFFF",
                border: `0.35mm solid ${house.ticket}`
              }}
            >
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5D993", marginBottom: "1.4mm" }}>
                Ao celebrar em {activeCity.city} · Casa {house.code} Ativa
              </div>
              <p style={{ fontSize: "8.6pt", lineHeight: 1.5, margin: 0, color: "rgba(255,255,255,0.92)" }}>
                Passar o aniversário em <strong>{activeCity.city}</strong> desloca o ângulo astronômico do seu Retorno Solar para ativar a <strong>Casa {house.code}</strong> — colocando {house.cover.toLowerCase()} no centro do seu ano.
              </p>
            </div>
          </div>

          {/* O MANTRA DE ATIVAÇÃO NA CAPA */}
          <div
            className="ps-a4-mantra-dark ps-a4-avoid"
            style={{
              borderRadius: "3.5mm",
              padding: "4.6mm 6mm",
              textAlign: "center",
              background: "linear-gradient(160deg, #0D1B33 0%, #060D17 100%)",
              color: "#FFFFFF",
              border: "0.35mm solid rgba(245, 217, 147, 0.35)"
            }}
          >
            <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.22em", textTransform: "uppercase", color: "#F5D993", marginBottom: "1.8mm" }}>
              ✦ O Mantra de Ativação · Casa {house.code}
            </div>
            <blockquote className="ps-a4-serif" style={{ fontSize: "13.5pt", lineHeight: 1.32, margin: 0, color: "#FFFFFF" }}>
              “{dynamicMantra}”
            </blockquote>
          </div>
        </div>

        <RunningFooter page={1} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>

      {/* =====================================================================
          PÁGINA 2 · 8 ÁREAS DA VIDA, TEMA, SEGREDO, VIDA REAL & 3 PILARES
          ===================================================================== */}
      <section className="ps-a4-page">
        <RunningHeader
          section="Diagnóstico & Áreas da Vida"
          houseCode={house.code}
          city={activeCity.city}
          targetYear={targetYear}
          userName={userName}
          accent={house.envDark}
        />

        <div className="ps-a4-page-body" style={{ gap: "2.8mm" }}>
          {/* Tema & Segredo */}
          <div className="ps-a4-avoid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
            <div className="ps-a4-card" style={{ padding: "2.8mm 3.4mm", borderLeft: `1.2mm solid ${house.env}` }}>
              <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                O Tema do Seu Ano
              </div>
              <p style={{ fontSize: "8.1pt", lineHeight: 1.42, margin: "1.2mm 0 0", color: "#0B1A33", fontWeight: 500 }}>
                {dynamicTheme}
              </p>
            </div>
            <div className="ps-a4-card-warm" style={{ padding: "2.8mm 3.4mm" }}>
              <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#7A5207" }}>
                O Segredo Deste Ciclo
              </div>
              <p style={{ fontSize: "8.1pt", lineHeight: 1.42, margin: "1.2mm 0 0", color: "#0B1A33" }}>
                {dynamicSecret}
              </p>
            </div>
          </div>

          {/* Panorama Completo das 8 Áreas da Vida */}
          <div className="ps-a4-card ps-a4-avoid" style={{ padding: "3mm 3.6mm" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2mm" }}>
              <div>
                <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                  Radar de Sintonia · Todas as 8 Áreas da Vida em {activeCity.city}
                </div>
                <div className="ps-a4-serif" style={{ fontSize: "11.8pt", color: "#0B1A33", marginTop: "0.3mm" }}>
                  Como a Casa {house.code} Impacta Cada Área do Seu Ano
                </div>
              </div>
              <span className="ps-a4-mono" style={{ fontSize: "7pt", color: "#5B708E" }}>
                Foco principal: {selectedAreaLabel}
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.7mm 3mm" }}>
              {rankedFocusAreas.map((area) => {
                const entry = focusByHouse[area.id];
                const isSelected = area.id === selectedAreaId;
                const summary = interp(entry?.headline || entry?.theme || "");
                return (
                  <div
                    key={area.id}
                    style={{
                      padding: "1.8mm 2.4mm",
                      borderRadius: "2mm",
                      background: isSelected ? "rgba(201, 140, 26, 0.09)" : "#FAF8F5",
                      border: isSelected ? `0.4mm solid ${house.env}` : "0.25mm solid rgba(11,26,51,0.08)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "2mm" }}>
                      <strong style={{ fontSize: "7.8pt", color: "#0B1A33" }}>
                        {isSelected ? "✦ " : ""}
                        {area.label}
                      </strong>
                      <span className="ps-a4-mono" style={{ fontSize: "7.6pt", fontWeight: 800, color: isSelected ? "#9A6708" : house.envDark }}>
                        {area.score}%
                      </span>
                    </div>
                    <div style={{ height: "1.2mm", borderRadius: "999px", background: "rgba(11,26,51,0.1)", overflow: "hidden", margin: "1mm 0" }}>
                      <div
                        style={{
                          width: `${Math.min(100, Math.max(10, area.score))}%`,
                          height: "100%",
                          background: isSelected ? "#C98C1A" : house.env
                        }}
                      />
                    </div>
                    {summary && (
                      <p style={{ fontSize: "6.95pt", lineHeight: 1.32, margin: 0, color: "#334766" }}>
                        {summary}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Na Vida Real — Todos os 3 Pilares Cotidianos Abertos */}
          <div className="ps-a4-avoid">
            <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "1.5mm" }}>
              Na Vida Real · Trabalho, Dinheiro & Amor (Leitura Completa)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "2.6mm" }}>
              {[
                { label: "Trabalho & Carreira", body: dailyTrabalho, color: house.envDark },
                { label: "Dinheiro & Finanças", body: dailyDinheiro, color: "#7A5207" },
                { label: "Amor & Relações", body: dailyAmor, color: "#9F1239" }
              ].map((block) => (
                <div key={block.label} className="ps-a4-card" style={{ padding: "2.6mm 3mm" }}>
                  <div style={{ fontSize: "6.9pt", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: block.color, marginBottom: "1mm" }}>
                    {block.label}
                  </div>
                  <p style={{ fontSize: "7.35pt", lineHeight: 1.38, margin: 0, color: "#243A59" }}>
                    {block.body || "Ativação direta conforme o foco escolhido neste ciclo solar."}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Os 3 Pilares da Ativação */}
          <div className="ps-a4-avoid">
            <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "1.5mm" }}>
              Os 3 Pilares da Ativação · Foco em {selectedAreaLabel}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "2.6mm" }}>
              {pillars.map((p) => (
                <div key={p.id} className="ps-a4-card-soft" style={{ padding: "2.6mm 3mm" }}>
                  <div className="ps-a4-mono" style={{ fontSize: "6.8pt", fontWeight: 800, color: p.tone === "alert" ? "#BE123C" : house.envDark }}>
                    {p.num} · {p.tag.toUpperCase()}
                  </div>
                  <div style={{ fontSize: "8pt", fontWeight: 700, color: "#0B1A33", margin: "0.8mm 0" }}>
                    {p.title}
                  </div>
                  <p style={{ fontSize: "7.3pt", lineHeight: 1.38, margin: 0, color: "#243A59" }}>
                    {p.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <RunningFooter page={2} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>

      {/* =====================================================================
          PÁGINA 3 · ASSINATURA SOLAR 3D (DNA), SINAIS, PONTO CEGO & RITUAL 24H
          ===================================================================== */}
      <section className="ps-a4-page">
        <RunningHeader
          section="DNA Solar, Proteção & Ritual 24h"
          houseCode={house.code}
          city={activeCity.city}
          targetYear={targetYear}
          userName={userName}
          accent={house.envDark}
        />

        <div className="ps-a4-page-body" style={{ gap: "4.2mm" }}>
          {/* Assinatura Solar 3D — O DNA do Novo Ciclo */}
          <div className="ps-a4-avoid">
            <div style={{ marginBottom: "2.4mm" }}>
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark }}>
                ✦ Assinatura Solar · Leitura 3D Individual
              </div>
              <h2 className="ps-a4-serif" style={{ fontSize: "15.5pt", margin: "0.6mm 0 0", color: "#0B1A33" }}>
                O DNA do Seu Novo Ciclo em {activeCity.city}
              </h2>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "3.2mm" }}>
              {[
                { num: "01", eyebrow: "Sua Essência", title: cleanSunTitle, foot: selectedAreaLabel, body: cap(narrative.essencia.body), accent: house.env },
                { num: "02", eyebrow: "Seu Método", title: cleanAscTitle, foot: `Elemento ${narrative.ascElement}`, body: cap(narrative.metodo.body), accent: house.envDark },
                { num: "03", eyebrow: "Fase Atual", title: narrative.phase, foot: `${realAge} Anos`, body: cap(narrative.fase.body), accent: "#C98C1A" }
              ].map((dnaCard) => (
                <div
                  key={dnaCard.num}
                  className="ps-a4-card"
                  style={{ borderTop: `1.1mm solid ${dnaCard.accent}`, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "2mm" }}
                >
                  <div>
                    <div className="ps-a4-mono" style={{ fontSize: "7pt", fontWeight: 800, color: dnaCard.accent, textTransform: "uppercase" }}>
                      {dnaCard.num} · {dnaCard.eyebrow}
                    </div>
                    <div className="ps-a4-serif" style={{ fontSize: "11.5pt", color: "#0B1A33", margin: "1mm 0 1.4mm" }}>
                      {dnaCard.title}
                    </div>
                    <p style={{ fontSize: "8.1pt", lineHeight: 1.5, margin: 0, color: "#243A59" }}>
                      {dnaCard.body}
                    </p>
                  </div>
                  <div
                    className="ps-a4-mono"
                    style={{
                      fontSize: "6.8pt",
                      color: "#5B708E",
                      paddingTop: "1.6mm",
                      borderTop: "0.25mm solid rgba(11,26,51,0.08)",
                      display: "flex",
                      justifyContent: "space-between"
                    }}
                  >
                    <span>{dnaCard.foot}</span>
                    <span>Casa {house.code}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bússola do Elemento Solar */}
          {atlas?.bussola?.[sunElement] && (
            <div className="ps-a4-card-warm ps-a4-avoid">
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#7A5207" }}>
                Bússola do Seu Elemento Solar · {cleanSunTitle} ({sunElement})
              </div>
              <p style={{ fontSize: "8.6pt", lineHeight: 1.5, margin: "1.4mm 0 0", color: "#0B1A33" }}>
                {atlas.bussola[sunElement]}
              </p>
            </div>
          )}

          {/* Sinais da Casa (Checklist Imprimível) */}
          <div className="ps-a4-card ps-a4-avoid">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2.4mm" }}>
              <div>
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                  Sinais da Casa {house.code} · Autoavaliação
                </div>
                <div className="ps-a4-serif" style={{ fontSize: "12pt", color: "#0B1A33" }}>
                  Você Sente Isso no Seu Momento Atual?
                </div>
              </div>
              <span className="ps-a4-mono" style={{ fontSize: "7pt", color: "#5B708E" }}>
                Marque os sinais que ressoam com você
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2mm" }}>
              {house.signals.map((sig, idx) => {
                const isChecked = Boolean(checkedSignals[idx]);
                return (
                  <div
                    key={sig.tag}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "2.6mm",
                      padding: "2.2mm 2.8mm",
                      borderRadius: "2mm",
                      background: isChecked ? "rgba(11, 26, 51, 0.04)" : "#FFFFFF",
                      border: "0.28mm solid rgba(11, 26, 51, 0.12)"
                    }}
                  >
                    <span
                      style={{
                        width: "4.2mm",
                        height: "4.2mm",
                        borderRadius: "1mm",
                        border: `0.4mm solid ${isChecked ? house.envDark : "#94A3B8"}`,
                        background: isChecked ? house.envDark : "#FFFFFF",
                        color: "#FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "7.5pt",
                        fontWeight: 900,
                        flexShrink: 0,
                        marginTop: "0.4mm"
                      }}
                    >
                      {isChecked ? "✓" : ""}
                    </span>
                    <div style={{ fontSize: "8.2pt", lineHeight: 1.44, color: "#0B1A33" }}>
                      <strong style={{ textTransform: "uppercase", fontSize: "7.4pt", letterSpacing: "0.06em", color: house.envDark }}>
                        0{idx + 1} · {sig.tag}:{" "}
                      </strong>
                      {sig.line}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* O Ponto Cego & Protocolo de Defesa */}
          <div className="ps-a4-avoid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3.4mm" }}>
            <div className="ps-a4-card" style={{ borderLeft: "1.1mm solid #BE123C" }}>
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#BE123C" }}>
                Risco de Autossabotagem · O Ponto Cego
              </div>
              <p style={{ fontSize: "8.3pt", lineHeight: 1.5, margin: "1.5mm 0 0", color: "#243A59" }}>
                {alertBody}
              </p>
            </div>
            <div
              className="ps-a4-shield-dark"
              style={{
                borderRadius: "3mm",
                padding: "3.8mm 4.2mm",
                background: `linear-gradient(155deg, ${house.envDark} 0%, #071226 100%)`,
                color: "#FFFFFF"
              }}
            >
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                Protocolo de Defesa Ativa
              </div>
              <p style={{ fontSize: "8.3pt", lineHeight: 1.5, margin: "1.5mm 0 0", color: "rgba(255,255,255,0.92)" }}>
                “{defenseBody}”
              </p>
            </div>
          </div>

          {/* 1º Passo · Ritual 24h na Cidade */}
          <div className="ps-a4-card ps-a4-avoid" style={{ borderTop: `1mm solid ${house.env}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2.2mm" }}>
              <div>
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                  1º Passo · Primeiras 24 Horas do Aniversário
                </div>
                <div className="ps-a4-serif" style={{ fontSize: "12.5pt", color: "#0B1A33" }}>
                  Ritual 24h em {activeCity.city}
                </div>
              </div>
              <span className="ps-a4-mono" style={{ fontSize: "7pt", color: "#5B708E" }}>
                Checklist de Viagem · {returnDate}
              </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2mm" }}>
              {dynamicRitualSteps.map((step, idx) => {
                const done = checkedRituals.includes(idx);
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "2.6mm",
                      padding: "2.2mm 2.8mm",
                      borderRadius: "2mm",
                      background: done ? "rgba(201, 140, 26, 0.1)" : "#FAF8F5",
                      border: "0.28mm solid rgba(11, 26, 51, 0.12)"
                    }}
                  >
                    <span
                      style={{
                        width: "4.2mm",
                        height: "4.2mm",
                        borderRadius: "999px",
                        border: `0.4mm solid ${done ? "#15803D" : "#64748B"}`,
                        background: done ? "#15803D" : "#FFFFFF",
                        color: "#FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "7.2pt",
                        fontWeight: 900,
                        flexShrink: 0,
                        marginTop: "0.4mm"
                      }}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <div style={{ fontSize: "8.2pt", lineHeight: 1.46, color: "#0B1A33" }}>
                      {step}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <RunningFooter page={3} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>

      {/* =====================================================================
          PÁGINA 4 · PLANO TRIMESTRAL (Q1–Q4) & MESES 01 A 06
          ===================================================================== */}
      <section className="ps-a4-page">
        <RunningHeader
          section="Roteiro · Q1–Q4 & Meses 01–06"
          houseCode={house.code}
          city={activeCity.city}
          targetYear={targetYear}
          userName={userName}
          accent={house.envDark}
        />

        <div className="ps-a4-page-body" style={{ gap: "4mm" }}>
          <div className="ps-a4-avoid">
            <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark }}>
              2º Passo · Projeto de Execução em 4 Marcos Trimestrais
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "15.5pt", margin: "0.6mm 0 2.6mm", color: "#0B1A33" }}>
              Arquitetura do Seu Ano · {cycleMonths[0]?.label} a {cycleMonths[11]?.label}
            </h2>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
              {quarters.map((q) => (
                <div key={q.code} className="ps-a4-card" style={{ borderLeft: `1mm solid ${house.env}` }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "2mm" }}>
                    <span className="ps-a4-mono" style={{ fontSize: "7.2pt", fontWeight: 800, color: house.envDark }}>
                      {q.code}
                    </span>
                    <span className="ps-a4-mono" style={{ fontSize: "7pt", color: "#5B708E" }}>
                      {q.range}
                    </span>
                  </div>
                  <div style={{ fontSize: "9pt", fontWeight: 700, color: "#0B1A33", margin: "1.2mm 0" }}>
                    {q.title}
                  </div>
                  <p style={{ fontSize: "7.9pt", lineHeight: 1.46, margin: 0, color: "#243A59" }}>
                    {q.objective}
                  </p>
                  <div className="ps-a4-mono" style={{ fontSize: "6.8pt", color: "#7A5207", marginTop: "1.6mm" }}>
                    Revisão sugerida: {q.check}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Meses 01 a 06 */}
          <div className="ps-a4-avoid">
            <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.2mm" }}>
              Roteiro Mês a Mês · 1º Semestre do Ciclo (Meses 01 a 06)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.8mm" }}>
              {twelveMonths.slice(0, 6).map((m) => (
                <div key={m.month} className="ps-a4-card-soft" style={{ padding: "3mm 3.4mm" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1mm" }}>
                    <span className="ps-a4-mono" style={{ fontSize: "7.2pt", fontWeight: 800, color: house.envDark }}>
                      MÊS {String(m.month).padStart(2, "0")} · {m.label.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: "8.6pt", fontWeight: 700, color: "#0B1A33", marginBottom: "1mm" }}>
                    {m.title}
                  </div>
                  <p style={{ fontSize: "7.7pt", lineHeight: 1.44, margin: "0 0 1.2mm", color: "#243A59" }}>
                    <strong style={{ color: "#0B1A33" }}>Ação:</strong> {m.action}
                  </p>
                  <p style={{ fontSize: "7.4pt", lineHeight: 1.4, margin: 0, color: "#7A5207" }}>
                    <strong>Atenção:</strong> {m.attention}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <RunningFooter page={4} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>

      {/* =====================================================================
          PÁGINA 5 · MESES 07 A 12, ROTAS ALTERNATIVAS & MAPA DAS 12 CASAS
          ===================================================================== */}
      <section className="ps-a4-page">
        <RunningHeader
          section="Roteiro · Meses 07–12 & Rotas"
          houseCode={house.code}
          city={activeCity.city}
          targetYear={targetYear}
          userName={userName}
          accent={house.envDark}
        />

        <div className="ps-a4-page-body" style={{ gap: "4mm" }}>
          {/* Meses 07 a 12 */}
          <div className="ps-a4-avoid">
            <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.2mm" }}>
              Roteiro Mês a Mês · 2º Semestre do Ciclo (Meses 07 a 12)
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.8mm" }}>
              {twelveMonths.slice(6, 12).map((m) => (
                <div key={m.month} className="ps-a4-card-soft" style={{ padding: "3mm 3.4mm" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1mm" }}>
                    <span className="ps-a4-mono" style={{ fontSize: "7.2pt", fontWeight: 800, color: house.envDark }}>
                      MÊS {String(m.month).padStart(2, "0")} · {m.label.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ fontSize: "8.6pt", fontWeight: 700, color: "#0B1A33", marginBottom: "1mm" }}>
                    {m.title}
                  </div>
                  <p style={{ fontSize: "7.7pt", lineHeight: 1.44, margin: "0 0 1.2mm", color: "#243A59" }}>
                    <strong style={{ color: "#0B1A33" }}>Ação:</strong> {m.action}
                  </p>
                  <p style={{ fontSize: "7.4pt", lineHeight: 1.4, margin: 0, color: "#7A5207" }}>
                    <strong>Atenção:</strong> {m.attention}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Outras Rotas Calculadas para a Mesma Casa */}
          {cityOptions.length > 0 && (
            <div className="ps-a4-card ps-a4-avoid">
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.2mm" }}>
                Rotas Calculadas para a Casa {house.code} no Seu Mapa ({targetYear})
              </div>
              <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, cityOptions.length)}, minmax(0, 1fr))`, gap: "2.8mm" }}>
                {cityOptions.map((opt) => {
                  const isCurrent = opt.city === activeCity.city && opt.tier === activeCity.tier;
                  return (
                    <div
                      key={`${opt.tier}-${opt.city}`}
                      style={{
                        padding: "2.6mm 3mm",
                        borderRadius: "2.2mm",
                        background: isCurrent ? "rgba(201, 140, 26, 0.1)" : "#FAF8F5",
                        border: isCurrent ? `0.45mm solid ${house.env}` : "0.25mm solid rgba(11,26,51,0.1)"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="ps-a4-mono" style={{ fontSize: "6.8pt", fontWeight: 800, textTransform: "uppercase", color: house.envDark }}>
                          {opt.tier}
                        </span>
                        <span className="ps-a4-mono" style={{ fontSize: "7.4pt", fontWeight: 800, color: "#7A5207" }}>
                          {opt.score}%
                        </span>
                      </div>
                      <div style={{ fontSize: "9.4pt", fontWeight: 800, color: "#0B1A33", marginTop: "0.8mm" }}>
                        {opt.city}
                        {isCurrent ? " ★" : ""}
                      </div>
                      <div style={{ fontSize: "7.4pt", color: "#5B708E" }}>
                        {opt.country || opt.desc}
                        {opt.coords ? ` · ${opt.coords}` : ""}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Panorama das 12 Casas no Ano */}
          <div className="ps-a4-card ps-a4-avoid">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "2.2mm" }}>
              <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                Panorama das 12 Casas Solares · Ciclo {targetYear}
              </div>
              <span className="ps-a4-mono" style={{ fontSize: "6.8pt", color: "#5B708E" }}>
                Casas liberadas exibem sua cidade calculada
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "2mm" }}>
              {allHouses.map((h) => {
                const locked = isHouseLocked(h.id);
                const isActive = h.id === numericHouse;
                const cityInfo = houseCities?.[h.id];
                return (
                  <div
                    key={h.id}
                    style={{
                      padding: "2mm 2.4mm",
                      borderRadius: "2mm",
                      background: isActive ? "rgba(201, 140, 26, 0.12)" : locked ? "#F8F7F5" : "#FFFFFF",
                      border: isActive ? `0.45mm solid ${house.env}` : "0.25mm solid rgba(11,26,51,0.1)"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span className="ps-a4-mono" style={{ fontSize: "6.8pt", fontWeight: 800, color: isActive ? house.envDark : "#5B708E" }}>
                        CASA {h.code}
                      </span>
                      <span style={{ fontSize: "6.4pt", fontWeight: 700, color: locked ? "#94A3B8" : "#15803D" }}>
                        {isActive ? "ATIVA" : locked ? "BLOQUEADA" : "LIBERADA"}
                      </span>
                    </div>
                    <div style={{ fontSize: "7.6pt", fontWeight: 700, color: "#0B1A33", marginTop: "0.6mm", lineHeight: 1.25 }}>
                      {h.cover}
                    </div>
                    <div style={{ fontSize: "7.2pt", color: locked ? "#94A3B8" : house.envDark, marginTop: "0.5mm", fontWeight: locked ? 400 : 700 }}>
                      {locked ? "Liberar no site" : cityInfo?.city || "Consulte no mapa"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <RunningFooter page={5} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>

      {/* =====================================================================
          PÁGINA 6 · ARQUIVO PROFUNDO, ARQUÉTIPOS, BLINDAGEM & ANOTAÇÕES
          ===================================================================== */}
      <section className="ps-a4-page">
        <RunningHeader
          section="Arquivo Profundo & Blindagem"
          houseCode={house.code}
          city={activeCity.city}
          targetYear={targetYear}
          userName={userName}
          accent={house.envDark}
        />

        <div className="ps-a4-page-body" style={{ gap: "2.5mm" }}>
          {definitiveGuide ? (
            <>
              {/* Tradição + Código */}
              <div className="ps-a4-card ps-a4-avoid" style={{ padding: "2.6mm 3.2mm" }}>
                <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                  Arquivo Profundo · {definitiveGuide.latinTitle} · {definitiveGuide.vedicTitle}
                </div>
                <p style={{ fontSize: "7.4pt", lineHeight: 1.38, margin: "1.1mm 0 1.4mm", color: "#243A59" }}>
                  {definitiveGuide.intro}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.2mm 3.4mm" }}>
                  {definitiveGuide.codeSummary.map((line, i) => (
                    <div key={i} style={{ fontSize: "7.1pt", lineHeight: 1.34, color: "#0B1A33" }}>
                      <strong style={{ color: house.env }}>• </strong>
                      {line}
                    </div>
                  ))}
                </div>
              </div>

              {/* Os 4 Arquétipos */}
              <div className="ps-a4-avoid">
                <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "1.2mm" }}>
                  Forças Vivas · Os 4 Arquétipos da Casa {house.code}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.8mm" }}>
                  {definitiveGuide.archetypes.map((ar, idx) => (
                    <div key={ar.name} className="ps-a4-card-soft" style={{ padding: "2.1mm 2.6mm" }}>
                      <div style={{ fontSize: "7.8pt", fontWeight: 800, color: "#0B1A33" }}>
                        <span className="ps-a4-mono" style={{ color: house.env, marginRight: "1.2mm" }}>0{idx + 1}</span>
                        {ar.name}
                      </div>
                      <div style={{ fontSize: "6.6pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#7A5207", margin: "0.4mm 0" }}>
                        {ar.subtitle}
                      </div>
                      <p style={{ fontSize: "7pt", lineHeight: 1.34, margin: 0, color: "#243A59" }}>
                        {ar.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* 4 Sinais de Confirmação */}
              <div className="ps-a4-avoid">
                <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "1.2mm" }}>
                  Sinais de Confirmação · Como Saber Que Está Dando Certo
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.8mm" }}>
                  {definitiveGuide.activationSigns.map((sig, idx) => (
                    <div key={sig.title} className="ps-a4-card" style={{ padding: "2mm 2.6mm" }}>
                      <div style={{ fontSize: "7.5pt", fontWeight: 700, color: "#0B1A33" }}>
                        <span className="ps-a4-mono" style={{ color: house.env, marginRight: "1mm" }}>0{idx + 1}</span>
                        {sig.title}
                      </div>
                      <p style={{ fontSize: "6.9pt", lineHeight: 1.32, margin: "0.5mm 0 0", color: "#334766" }}>
                        {sig.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Blindagem Ativa — 4 Armadilhas & 4 Escudos */}
              <div className="ps-a4-avoid">
                <div style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#BE123C", marginBottom: "1.2mm" }}>
                  Blindagem Ativa · Armadilhas & Escudos do Ciclo
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.8mm" }}>
                  {definitiveGuide.blindSpots.map((spot, idx) => {
                    const shield = definitiveGuide.shieldProtocol[idx % definitiveGuide.shieldProtocol.length];
                    return (
                      <div key={spot.title} className="ps-a4-card" style={{ padding: "2mm 2.6mm" }}>
                        <div style={{ fontSize: "7.2pt", fontWeight: 800, color: "#BE123C" }}>
                          Armadilha: {spot.title}
                        </div>
                        <p style={{ fontSize: "6.85pt", lineHeight: 1.32, margin: "0.4mm 0 1mm", color: "#334766" }}>
                          {spot.text}
                        </p>
                        {shield && (
                          <div style={{ paddingTop: "1mm", borderTop: "0.25mm solid rgba(11,26,51,0.1)", fontSize: "6.85pt", lineHeight: 1.32, color: "#0B1A33" }}>
                            <strong style={{ color: house.envDark }}>Escudo ({shield.title}): </strong>
                            {shield.text}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Leitura Profunda Completa para Casas 1–10 e 12 */}
              <div className="ps-a4-card ps-a4-avoid">
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark }}>
                  Arquivo Profundo · {atlas.title}
                </div>
                <p style={{ fontSize: "8.4pt", lineHeight: 1.52, margin: "1.8mm 0 2mm", color: "#0B1A33" }}>
                  {cityDbRich.deepDive || cityDbRich.realLife}
                </p>
                {cityDbRich.astrologyDefinition && (
                  <p style={{ fontSize: "7.9pt", lineHeight: 1.48, margin: 0, color: "#435978" }}>
                    <strong>Base Astrológica:</strong> {cityDbRich.astrologyDefinition}
                  </p>
                )}
              </div>

              {/* O Tesouro, O Que Você Pode Ganhar & Protocolo Prático */}
              <div className="ps-a4-avoid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3mm" }}>
                <div className="ps-a4-card-warm">
                  <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#7A5207" }}>
                    O Tesouro da Casa {house.code}
                  </div>
                  <p style={{ fontSize: "8.1pt", lineHeight: 1.48, margin: "1.4mm 0 2mm", color: "#0B1A33" }}>
                    {atlas.tesouro}
                  </p>
                  {cityDbRich.oQueVocePodeGanhar && (
                    <p style={{ fontSize: "7.8pt", lineHeight: 1.46, margin: 0, color: "#243A59" }}>
                      <strong>Potencial do Ano:</strong> {cityDbRich.oQueVocePodeGanhar}
                    </p>
                  )}
                </div>

                <div className="ps-a4-card">
                  <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: house.envDark }}>
                    Protocolo Prático de Ativação
                  </div>
                  <p style={{ fontSize: "8.1pt", lineHeight: 1.48, margin: "1.4mm 0 2mm", color: "#0B1A33" }}>
                    {atlas.protocolo}
                  </p>
                  {cityDbRich.comoAproveitar && (
                    <p style={{ fontSize: "7.8pt", lineHeight: 1.46, margin: 0, color: "#243A59" }}>
                      <strong>Como Aproveitar:</strong> {cityDbRich.comoAproveitar}
                    </p>
                  )}
                </div>
              </div>

              {/* O Que Favorece & Exemplos Práticos */}
              <div className="ps-a4-card-soft ps-a4-avoid">
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2mm" }}>
                  Intenções & Áreas Favorecidas na Casa {house.code}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.8mm 4mm" }}>
                  {(cityDbRich.podeFavorecer || atlas.exemplos || []).map((item, idx) => (
                    <div key={idx} style={{ fontSize: "8pt", lineHeight: 1.44, color: "#0B1A33" }}>
                      <strong style={{ color: house.env }}>✦ </strong>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Bússola dos 4 Elementos (destacando o elemento da pessoa) */}
              <div className="ps-a4-avoid">
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2mm" }}>
                  Bússola dos 4 Elementos na Casa {house.code} · Seu Elemento: {sunElement}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.4mm" }}>
                  {(["Fogo", "Terra", "Ar", "Água"] as const).map((el) => {
                    const isMine = el === sunElement;
                    return (
                      <div
                        key={el}
                        className="ps-a4-card"
                        style={{
                          padding: "2.8mm 3.2mm",
                          border: isMine ? `0.5mm solid ${house.env}` : "0.28mm solid rgba(11,26,51,0.12)",
                          background: isMine ? "rgba(201, 140, 26, 0.08)" : "#FFFFFF"
                        }}
                      >
                        <div style={{ fontSize: "7.4pt", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: isMine ? "#7A5207" : house.envDark }}>
                          {isMine ? "★ " : ""}Elemento {el} {isMine ? "· SEU SIGNO" : ""}
                        </div>
                        <p style={{ fontSize: "7.8pt", lineHeight: 1.44, margin: "1mm 0 0", color: "#243A59" }}>
                          {atlas.bussola[el]}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {/* Espaço de Anotações Pessoais da Viagem (perfeito para papel impresso!) */}
          <div className="ps-a4-card-soft ps-a4-avoid" style={{ marginTop: "auto", padding: "2.4mm 3.2mm" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.4mm" }}>
              <span style={{ fontSize: "7pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: house.envDark }}>
                Anotações & Compromissos para o Ciclo {targetYear} em {activeCity.city}
              </span>
              <span className="ps-a4-mono" style={{ fontSize: "6.6pt", color: "#5B708E" }}>
                {userName} · {returnDate}
              </span>
            </div>
            {[0, 1, 2].map((lineIdx) => (
              <div
                key={lineIdx}
                style={{
                  height: "4.6mm",
                  borderBottom: "0.28mm dashed rgba(11, 26, 51, 0.26)"
                }}
              />
            ))}
          </div>
        </div>

        <RunningFooter page={6} total={totalPages} solarHash={solarHash} userName={userName} />
      </section>
    </article>
  );
};

/* ============================================================================
   MODAL STUDIO "MODO PAPEL A4" — VISUALIZAR, ALTERNAR MODO E IMPRIMIR / PDF
   ============================================================================ */
interface SolarA4PreviewModalProps extends SolarA4DocumentProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SolarA4PreviewModal: React.FC<SolarA4PreviewModalProps> = ({
  isOpen,
  onClose,
  ...docProps
}) => {
  const [mode, setMode] = useState<A4PaperMode>("editorial");
  const deskRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

  // ESC para fechar + bloqueio suave de scroll do fundo
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  // Escala automática da folha A4 (794px) em telas menores (mobile/tablet)
  useEffect(() => {
    if (!isOpen) return;
    const updateScale = () => {
      const availW = Math.min(window.innerWidth - 20, 860);
      const a4Px = 794; // 210mm em 96dpi
      const nextScale = availW < a4Px ? Math.max(0.38, availW / a4Px) : 1;
      setScale(nextScale);
      window.requestAnimationFrame(() => {
        if (innerRef.current) {
          setScaledHeight(nextScale < 1 ? innerRef.current.scrollHeight * nextScale : undefined);
        }
      });
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    const t = window.setTimeout(updateScale, 180);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", updateScale);
    };
  }, [isOpen, mode]);

  const handlePrint = () => {
    const fileTitle = `Protocolo-Solar-${docProps.targetYear}-${docProps.userName}-Casa-${docProps.house.code}-${docProps.activeCity.city}`;
    triggerSolarA4Print(fileTitle);
  };

  return (
    <>
      {/* Portal oculto na tela que alimenta tanto Cmd+P quanto o botão Imprimir / Salvar PDF */}
      <SolarA4PrintPortal>
        <SolarA4Document {...docProps} paperMode={mode} />
      </SolarA4PrintPortal>

      {isOpen && (
        <div
          className="no-print fixed inset-0 z-[140] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Visualização do Dossiê em Modo Papel A4"
          style={{
            backgroundColor: "rgba(9, 15, 28, 0.92)",
            backdropFilter: "blur(14px)",
            WebkitBackdropFilter: "blur(14px)"
          }}
        >
          {/* Barra Superior do Studio A4 */}
          <div
            className="shrink-0 px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5"
            style={{
              backgroundColor: "#0B1324",
              borderBottom: "1px solid rgba(255,255,255,0.12)"
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: "rgba(245, 217, 147, 0.14)", color: "#F5D993" }}
              >
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-white truncate">
                  Dossiê Oficial A4 · Casa {docProps.house.code} ({docProps.activeCity.city})
                </div>
                <div className="text-[11px] text-white/65 truncate">
                  {docProps.userName} · 6 páginas A4 · Escolha sua impressora ou “Salvar como PDF”
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Seletor Editorial vs. Papel Econômico */}
              <div
                className="inline-flex rounded-full p-0.5"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
              >
                <button
                  type="button"
                  onClick={() => setMode("editorial")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: mode === "editorial" ? "#FFFDF9" : "transparent",
                    color: mode === "editorial" ? "#0B1A33" : "rgba(255,255,255,0.75)"
                  }}
                >
                  <Sparkles className="w-3 h-3 inline mr-1 -mt-0.5" />
                  Editorial (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("economico")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: mode === "economico" ? "#FFFDF9" : "transparent",
                    color: mode === "economico" ? "#0B1A33" : "rgba(255,255,255,0.75)"
                  }}
                >
                  <Check className="w-3 h-3 inline mr-1 -mt-0.5" />
                  Econômico (Papel)
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="h-10 px-4 sm:px-5 rounded-full font-extrabold text-[12.5px] flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
                style={{
                  background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                  color: "#0B1A33",
                  boxShadow: "0 10px 24px -10px rgba(245, 217, 147, 0.55)"
                }}
              >
                <Printer className="w-4 h-4" />
                Imprimir / Salvar PDF
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar prévia A4"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mesa de Papel A4 Rolável */}
          <div ref={deskRef} className="ps-a4-desk flex-1 overflow-y-auto py-6 px-3 sm:px-6">
            <div className="ps-a4-scale-frame" style={{ height: scaledHeight ? `${scaledHeight + 24}px` : undefined }}>
              <div
                ref={innerRef}
                className="ps-a4-scale-inner"
                style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
              >
                <SolarA4Document {...docProps} paperMode={mode} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* ============================================================================
   VERSÃO COMPACTA A4 (2 PÁGINAS) PARA A CONSULTA GRÁTIS DO PASSADO (FreeAuditV2)
   ============================================================================ */
export interface FreeAuditA4Props {
  isOpen: boolean;
  onClose: () => void;
  house: HouseV2;
  userName: string;
  birthDate: string;
  birthTime: string;
  birthCity: string;
  usedApproximateTime: boolean;
  pastYear: string;
  nextYear: string;
  cityDisplay: string;
  cityShort: string;
  sign: string;
}

export const SolarFreeAuditA4Modal: React.FC<FreeAuditA4Props> = ({
  isOpen,
  onClose,
  house,
  userName,
  birthDate,
  birthTime,
  birthCity,
  usedApproximateTime,
  pastYear,
  nextYear,
  cityDisplay,
  cityShort,
  sign
}) => {
  const [mode, setMode] = useState<A4PaperMode>("editorial");
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

  const matrixHouse = (FOCUS_MATRIX as Record<string, any>)[String(house.id)] || {};
  const aff = AFFINITY_MATRIX_V2[house.id] || AFFINITY_MATRIX_V2[1];
  const solarHash = `#AUDITORIA-${pastYear}-C${house.code}`;
  const emittedAt = useMemo(() => formatTodayPt(), []);
  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house), [house]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const updateScale = () => {
      const availW = Math.min(window.innerWidth - 20, 860);
      const a4Px = 794;
      const nextScale = availW < a4Px ? Math.max(0.38, availW / a4Px) : 1;
      setScale(nextScale);
      window.requestAnimationFrame(() => {
        if (innerRef.current) {
          setScaledHeight(nextScale < 1 ? innerRef.current.scrollHeight * nextScale : undefined);
        }
      });
    };
    updateScale();
    window.addEventListener("resize", updateScale);
    const t = window.setTimeout(updateScale, 180);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", updateScale);
    };
  }, [isOpen, mode]);

  const docNode = (
    <article className={`ps-a4-doc ${mode === "economico" ? "ps-a4-economico" : "ps-a4-editorial"}`} data-a4-doc="true">
      <section className="ps-a4-page">
        <div className="ps-a4-page-body" style={{ gap: "4.4mm" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingBottom: "2.8mm", borderBottom: `0.5mm solid ${house.env}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: "2.4mm" }}>
              <SolarMarkSvg color={house.envDark} size={18} />
              <div>
                <div style={{ fontSize: "8.2pt", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: house.envDark }}>
                  Protocolo Solar · Auditoria Gratuita do Ciclo
                </div>
                <div style={{ fontSize: "7.2pt", color: "#5B708E" }}>
                  Relatório Impresso de Revolução Solar · Swiss Ephemeris
                </div>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="ps-a4-mono" style={{ fontSize: "8.4pt", fontWeight: 700, color: house.envDark }}>{solarHash}</div>
              <div style={{ fontSize: "7.2pt", color: "#5B708E" }}>Emitido em {emittedAt}</div>
            </div>
          </div>

          <div
            className="ps-a4-hero-dark ps-a4-avoid"
            style={{
              borderRadius: "4mm",
              background: `linear-gradient(140deg, ${house.envDark} 0%, ${house.env} 60%, #071226 100%)`,
              color: "#FFFFFF",
              padding: "5mm",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "5mm"
            }}
          >
            <div style={{ flex: 1 }}>
              <div className="ps-a4-mono" style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#F5D993" }}>
                Aniversário {pastYear} · Casa {house.code} · {house.cover}
              </div>
              <h1 className="ps-a4-serif" style={{ fontSize: "22pt", margin: "1.6mm 0 1mm", color: "#FFFFFF" }}>
                {house.title}
              </h1>
              <p style={{ fontSize: "8.8pt", lineHeight: 1.5, margin: 0, color: "rgba(255,255,255,0.9)" }}>
                No seu aniversário de <strong>{pastYear}</strong> em <strong>{cityShort}</strong>, sua leitura astronômica ativou a <strong>Casa {house.code}</strong>. {house.copy}
              </p>
            </div>
            <img src={houseEnvelopeUrl} alt={`Carta Casa ${house.code}`} style={{ height: "28mm", width: "auto", flexShrink: 0 }} />
          </div>

          {/* Ficha Pessoal Completa */}
          <div className="ps-a4-card ps-a4-avoid">
            <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.4mm" }}>
              Dados Pessoais & Natais da Consulta
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "2.6mm 4mm" }}>
              {[
                { label: "Titular", value: userName },
                { label: "Data de Nascimento", value: formatBirthDatePt(birthDate) },
                { label: "Hora de Nascimento", value: formatBirthTimePt(birthTime, usedApproximateTime) },
                { label: "Cidade Natal", value: birthCity || "Não informada" },
                { label: "Signo Solar", value: sign ? `Sol em ${sign}` : "Solar" },
                { label: `Cidade do Aniversário ${pastYear}`, value: cityDisplay || cityShort }
              ].map((it) => (
                <div key={it.label} style={{ padding: "2mm 2.4mm", borderRadius: "2mm", background: "#FAF8F5", border: "0.25mm solid rgba(11,26,51,0.08)" }}>
                  <div style={{ fontSize: "6.5pt", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", color: "#5B708E" }}>{it.label}</div>
                  <div style={{ fontSize: "8.5pt", fontWeight: 700, color: "#0B1A33", marginTop: "0.5mm" }}>{it.value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Todas as 8 Áreas da Vida */}
          <div className="ps-a4-card ps-a4-avoid">
            <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.4mm" }}>
              Como a Casa {house.code} Apareceu nas 8 Áreas da Sua Vida em {cityShort}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.2mm 3.4mm" }}>
              {FOCUS_AREA_METADATA.map((area) => {
                const entry = matrixHouse[area.id];
                const sc = entry?.match ?? aff[area.id] ?? 80;
                return (
                  <div key={area.id} style={{ padding: "2.2mm 2.6mm", borderRadius: "2mm", background: "#FAF8F5", border: "0.25mm solid rgba(11,26,51,0.08)" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <strong style={{ fontSize: "8pt", color: "#0B1A33" }}>{area.label}</strong>
                      <span className="ps-a4-mono" style={{ fontSize: "7.8pt", fontWeight: 800, color: house.envDark }}>{sc}%</span>
                    </div>
                    <p style={{ fontSize: "7.4pt", lineHeight: 1.4, margin: "1mm 0 0", color: "#334766" }}>
                      {interpolateCityCopy(entry?.headline || "", cityShort)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Próximo Ciclo */}
          <div className="ps-a4-card-warm ps-a4-avoid">
            <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#7A5207" }}>
              Próximo Aniversário ({nextYear}) · Planejamento Intencional
            </div>
            <p style={{ fontSize: "8.4pt", lineHeight: 1.5, margin: "1.2mm 0 0", color: "#0B1A33" }}>
              Se essa leitura da Casa {house.code} confirma o que você viveu a partir de {cityShort}, acesse <strong>protocolosolar.com.br</strong> para escolher intencionalmente qual das 12 Casas deseja ativar no seu aniversário de {nextYear}.
            </p>
          </div>
        </div>

        <RunningFooter page={1} total={1} solarHash={solarHash} userName={userName} />
      </section>
    </article>
  );

  return (
    <>
      <SolarA4PrintPortal>{docNode}</SolarA4PrintPortal>

      {isOpen && (
        <div
          className="no-print fixed inset-0 z-[140] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label="Relatório A4 da Auditoria Gratuita"
          style={{ backgroundColor: "rgba(9, 15, 28, 0.92)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
        >
          <div className="shrink-0 px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5" style={{ backgroundColor: "#0B1324", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(245, 217, 147, 0.14)", color: "#F5D993" }}>
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-white truncate">
                  Relatório A4 · Aniversário {pastYear} · Casa {house.code}
                </div>
                <div className="text-[11px] text-white/65 truncate">
                  {userName} · Imprima ou escolha “Salvar como PDF”
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex rounded-full p-0.5" style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                <button
                  type="button"
                  onClick={() => setMode("editorial")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer"
                  style={{ backgroundColor: mode === "editorial" ? "#FFFDF9" : "transparent", color: mode === "editorial" ? "#0B1A33" : "rgba(255,255,255,0.75)" }}
                >
                  Editorial (PDF)
                </button>
                <button
                  type="button"
                  onClick={() => setMode("economico")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer"
                  style={{ backgroundColor: mode === "economico" ? "#FFFDF9" : "transparent", color: mode === "economico" ? "#0B1A33" : "rgba(255,255,255,0.75)" }}
                >
                  Econômico (Papel)
                </button>
              </div>

              <button
                type="button"
                onClick={() => triggerSolarA4Print(`Protocolo-Solar-Auditoria-${pastYear}-${userName}-Casa-${house.code}`)}
                className="h-10 px-4 sm:px-5 rounded-full font-extrabold text-[12.5px] flex items-center gap-2 cursor-pointer"
                style={{ background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)", color: "#0B1A33" }}
              >
                <Printer className="w-4 h-4" />
                Imprimir / Salvar PDF
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar prévia A4"
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/85 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="ps-a4-desk flex-1 overflow-y-auto py-6 px-3 sm:px-6">
            <div className="ps-a4-scale-frame" style={{ height: scaledHeight ? `${scaledHeight + 24}px` : undefined }}>
              <div ref={innerRef} className="ps-a4-scale-inner" style={scale < 1 ? { transform: `scale(${scale})` } : undefined}>
                {docNode}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
