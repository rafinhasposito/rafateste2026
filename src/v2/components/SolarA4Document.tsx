import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, FileText, Printer, Sparkles, X } from "lucide-react";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import { interpolateCityCopy } from "@/lib/cityCopy";
import { FOCUS_AREA_METADATA } from "@/lib/consultationUnlocks";
import { useLocalizedData, formatUiTemplate } from "@/i18n/dataLoader";
import {
  getDateLocaleTag,
  translateCity,
  translateCountry,
  translateElement,
  translatePlaceDisplay,
  translateSign,
  translateSolarDate
} from "@/lib/astroI18n";
import type { SupportedLocale } from "@/lib/i18n";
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
  destinyLine?: string;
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

const A4_EXTRA: Record<
  SupportedLocale,
  {
    exactDestPrefix: string;
    issuedOn: string;
    destCoordsField: string;
    tuneSuffix: string;
    sameAxisTitle: string;
    whenCelebratingIn: string;
    sem1Range: string;
    goDeeperHeading: string;
    shieldWord: string;
    treasureWord: string;
    yourElementTag: string;
    otherPathsTitle: string;
    holderField: string;
    birthField: string;
    notInformedDate: string;
    notInformedTime: string;
    approxSuffix: string;
  }
> = {
  pt: {
    exactDestPrefix: "O destino exato para",
    issuedOn: "Emitido em",
    destCoordsField: "Destino & Coordenadas",
    tuneSuffix: "{score}% de sintonia",
    sameAxisTitle: "Mesmo eixo atual",
    whenCelebratingIn: "Ao celebrar em {city}",
    sem1Range: "1º Semestre (Meses 01 a 06)",
    goDeeperHeading: "Para ir ainda mais fundo.",
    shieldWord: "Escudo:",
    treasureWord: "O Tesouro:",
    yourElementTag: " (Seu Elemento)",
    otherPathsTitle: "Outros caminhos no seu mapa.",
    holderField: "Titular",
    birthField: "Nascimento",
    notInformedDate: "Não informada",
    notInformedTime: "Não informado",
    approxSuffix: "12:00 (aprox.)"
  },
  es: {
    exactDestPrefix: "El destino exacto para",
    issuedOn: "Emitido el",
    destCoordsField: "Destino y Coordenadas",
    tuneSuffix: "{score}% de sintonía",
    sameAxisTitle: "Mismo eje actual",
    whenCelebratingIn: "Al celebrar en {city}",
    sem1Range: "1er Semestre (Meses 01 a 06)",
    goDeeperHeading: "Para profundizar aún más.",
    shieldWord: "Escudo:",
    treasureWord: "El Tesoro:",
    yourElementTag: " (Tu Elemento)",
    otherPathsTitle: "Otros caminos en tu mapa.",
    holderField: "Titular",
    birthField: "Nacimiento",
    notInformedDate: "No informada",
    notInformedTime: "No informado",
    approxSuffix: "12:00 (aprox.)"
  },
  en: {
    exactDestPrefix: "The exact destination for",
    issuedOn: "Issued on",
    destCoordsField: "Destination & Coordinates",
    tuneSuffix: "{score}% resonance",
    sameAxisTitle: "Same current axis",
    whenCelebratingIn: "Celebrating in {city}",
    sem1Range: "1st Half (Months 01–06)",
    goDeeperHeading: "Going deeper.",
    shieldWord: "Shield:",
    treasureWord: "The Treasure:",
    yourElementTag: " (Your Element)",
    otherPathsTitle: "Other routes on your chart.",
    holderField: "Name",
    birthField: "Birth",
    notInformedDate: "Not provided",
    notInformedTime: "Not provided",
    approxSuffix: "12:00 (approx.)"
  },
  fr: {
    exactDestPrefix: "La destination exacte pour",
    issuedOn: "Émis le",
    destCoordsField: "Destination & Coordonnées",
    tuneSuffix: "{score}% de résonance",
    sameAxisTitle: "Même axe actuel",
    whenCelebratingIn: "En célébrant à {city}",
    sem1Range: "1er Semestre (Mois 01 à 06)",
    goDeeperHeading: "Pour aller plus loin.",
    shieldWord: "Bouclier :",
    treasureWord: "Le Trésor :",
    yourElementTag: " (Votre Élément)",
    otherPathsTitle: "Autres chemins sur votre carte.",
    holderField: "Titulaire",
    birthField: "Naissance",
    notInformedDate: "Non renseignée",
    notInformedTime: "Non renseigné",
    approxSuffix: "12:00 (env.)"
  },
  it: {
    exactDestPrefix: "La destinazione esatta per",
    issuedOn: "Emesso il",
    destCoordsField: "Destinazione & Coordinate",
    tuneSuffix: "{score}% di sintonia",
    sameAxisTitle: "Stesso asse attuale",
    whenCelebratingIn: "Festeggiando a {city}",
    sem1Range: "1º Semestre (Mesi 01–06)",
    goDeeperHeading: "Per andare ancora più a fondo.",
    shieldWord: "Scudo:",
    treasureWord: "Il Tesoro:",
    yourElementTag: " (Il Tuo Elemento)",
    otherPathsTitle: "Altri percorsi nella tua mappa.",
    holderField: "Titolare",
    birthField: "Nascita",
    notInformedDate: "Non indicata",
    notInformedTime: "Non indicato",
    approxSuffix: "12:00 (circa)"
  }
};

export function formatBirthDatePt(raw?: string, locale: SupportedLocale = "pt"): string {
  const ax = A4_EXTRA[locale] || A4_EXTRA.pt;
  if (!raw) return ax.notInformedDate;
  const clean = raw.trim();
  const iso = clean.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) {
    if (locale === "en") return `${iso[2]}/${iso[3]}/${iso[1]}`;
    return `${iso[3]}/${iso[2]}/${iso[1]}`;
  }
  return clean;
}

export function formatBirthTimePt(raw?: string, approx?: boolean, locale: SupportedLocale = "pt"): string {
  const ax = A4_EXTRA[locale] || A4_EXTRA.pt;
  if (approx) return ax.approxSuffix;
  if (!raw || !raw.trim()) return ax.notInformedTime;
  return raw.trim().slice(0, 5);
}

function formatTodayLocalized(locale: SupportedLocale): string {
  const tag = getDateLocaleTag(locale);
  try {
    return new Intl.DateTimeFormat(tag, {
      day: "2-digit",
      month: "long",
      year: "numeric"
    }).format(new Date());
  } catch {
    return new Date().toLocaleDateString(tag);
  }
}

export function triggerSolarA4Print(pdfFileTitle: string, locale?: SupportedLocale) {
  if (typeof window === "undefined") return;
  const prevTitle = document.title;
  const prevLang = document.documentElement.lang;
  const safeTitle = pdfFileTitle
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\s_-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  if (safeTitle) document.title = safeTitle;
  if (locale) {
    document.documentElement.lang = getDateLocaleTag(locale);
  }

  let restored = false;
  const restore = () => {
    if (restored) return;
    restored = true;
    document.title = prevTitle;
    if (locale && prevLang) document.documentElement.lang = prevLang;
    window.removeEventListener("afterprint", restore);
  };
  window.addEventListener("afterprint", restore);

  window.setTimeout(() => {
    window.print();
    window.setTimeout(restore, 15000);
  }, 60);
}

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

const SolarMarkSvg: React.FC<{ color: string; size?: number }> = ({ color, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="12" cy="12" r="4" fill={color} />
    <circle cx="12" cy="12" r="8.2" stroke={color} strokeWidth="1.2" strokeOpacity="0.45" />
    <path
      d="M12 1.2V4M12 20V22.8M1.2 12H4M20 12H22.8M4.4 4.4L6.3 6.3M17.7 17.7L19.6 19.6M19.6 4.4L17.7 6.3M6.3 17.7L4.4 19.6"
      stroke={color}
      strokeWidth="1.25"
      strokeLinecap="round"
    />
  </svg>
);

const OrbitWatermark: React.FC<{ color?: string; opacity?: number }> = ({ color = "#F5D993", opacity = 0.22 }) => (
  <svg
    viewBox="0 0 360 220"
    fill="none"
    aria-hidden="true"
    style={{ position: "absolute", right: "-22mm", top: "-12mm", width: "105mm", height: "auto", opacity, pointerEvents: "none" }}
  >
    <circle cx="240" cy="110" r="126" stroke={color} strokeWidth="0.7" strokeDasharray="3 4" />
    <circle cx="240" cy="110" r="88" stroke={color} strokeWidth="0.6" />
    <ellipse cx="240" cy="110" rx="152" ry="46" transform="rotate(-14 240 110)" stroke={color} strokeWidth="0.65" />
    <circle cx="152" cy="110" r="3" fill={color} />
    <circle cx="322" cy="70" r="2.2" fill={color} />
  </svg>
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
  destinyLine,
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
  const { locale, ui, atlas: atlasMap, cityDatabase, focusMatrix, houseMonths, houseResults, realHousesData } = useLocalizedData();
  const a4 = ui.a4;
  const ds = ui.dossier;
  const ax = A4_EXTRA[locale] || A4_EXTRA.pt;

  const displayActiveCity = translateCity(activeCity.city, locale) || activeCity.city;
  const displayActiveCountry = activeCity.country ? translateCountry(activeCity.country, locale) : "";
  const displayBirthPlace = birthPlace ? translatePlaceDisplay(birthPlace, locale) : ax.notInformedDate;
  const displayReturnDate = translateSolarDate(returnDate, locale) || returnDate;

  const firstName = userName.split(" ")[0] || ui.freeAudit.travelerDefault;
  const realAge = useMemo(() => computeAgeAtYear(birthDate, targetYear), [birthDate, targetYear]);
  const cycleMonths = useMemo(() => realCycleMonths(parseReturnDatePt(displayReturnDate, targetYear), locale), [displayReturnDate, targetYear, locale]);
  const sunElement = elementOf(sunSign);
  const ascElement = elementOf(ascendant);
  const sunSignDisplay = translateSign(sunSign, locale) || sunSign;
  const ascDisplay = translateSign(ascendant, locale) || ascendant;
  const sunElDisplay = translateElement(sunElement, locale) || sunElement;
  const ascElDisplay = translateElement(ascElement, locale) || ascElement;
  const emittedAt = useMemo(() => formatTodayLocalized(locale), [locale]);
  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);

  const atlas = atlasMap[String(numericHouse)] || atlasMap["1"];
  const cityDbRich = cityDatabase[String(numericHouse)] || cityDatabase["1"];
  const houseResultRich = (houseResults as Record<string, any>)[String(numericHouse)] || (houseResults as Record<string, any>)["1"];
  const realHouseContent = realHousesData.find((r) => r.num === numericHouse) || realHousesData[0];
  const focusByHouse = focusMatrix[String(numericHouse)] || focusMatrix["1"] || {};

  const interp = (txt?: string) => interpolateCityCopy(txt || "", displayActiveCity, locale);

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
        displayActiveCity,
        locale
      ),
    [firstName, realAge, sunSign, ascendant, genderId, momentId, numericHouse, selectedAreaId, displayActiveCity, locale, ui]
  );

  const activeGender =
    definitiveGuide?.genderProfiles.find((g) => g.id === genderId) ||
    definitiveGuide?.genderProfiles[0] ||
    null;

  const dailyTrabalho = definitiveGuide?.dailyLife?.trabalho || cityDbRich?.trabalho || realHouseContent?.trabalho || "";
  const dailyDinheiro = definitiveGuide?.dailyLife?.dinheiro || cityDbRich?.dinheiro || realHouseContent?.dinheiro || "";
  const dailyAmor = definitiveGuide?.dailyLife?.amor || cityDbRich?.amor || realHouseContent?.amor || "";

  const alertBody =
    activeGender?.alert ||
    dynamicBlindSpot ||
    pillars[2]?.body ||
    atlas?.sombra ||
    cityDbRich?.cuidadoCom ||
    "";
  const defenseBody =
    definitiveGuide?.shieldProtocol?.[0]?.text ||
    dynamicDefense ||
    cityDbRich?.comoAproveitar ||
    atlas?.protocolo ||
    "";

  const twelveMonths = useMemo(() => {
    const source =
      definitiveGuide?.months && definitiveGuide.months.length >= 12
        ? definitiveGuide.months
        : houseMonths[String(numericHouse)] || houseMonths["10"] || [];
    return source.slice(0, 12).map((m) => ({
      month: m.month,
      label: cycleMonths[m.month - 1]?.label || formatUiTemplate(ui.common.monthShort, { n: m.month }),
      title: m.title,
      action: m.action,
      attention: m.attention
    }));
  }, [definitiveGuide, houseMonths, numericHouse, cycleMonths, ui.common.monthShort]);

  const quarters = useMemo(() => {
    const focusEntry = focusByHouse[selectedAreaId] || Object.values(focusByHouse)[0] || null;
    const focusPhases = Array.isArray(focusEntry?.phases) ? focusEntry.phases : [];
    const focusPillars = Array.isArray(focusEntry?.pillars) ? focusEntry.pillars : [];
    const fases = Array.isArray(houseResultRich?.fases) ? houseResultRich.fases : [];
    const range = (s: number, e: number) => `${cycleMonths[s]?.label || `M${s + 1}`} → ${cycleMonths[e]?.label || `M${e + 1}`}`;

    return [
      {
        short: "Q1",
        range: range(0, 2),
        check: cycleMonths[2]?.label || formatUiTemplate(ui.common.monthShort, { n: 3 }),
        title: focusPhases[0]?.title || fases[0]?.phase || a4.milestone1Fallback,
        objective: interp(focusPhases[0]?.description) || atlas?.timeline?.m1_3 || fases[0]?.text || ""
      },
      {
        short: "Q2",
        range: range(3, 5),
        check: cycleMonths[5]?.label || formatUiTemplate(ui.common.monthShort, { n: 6 }),
        title: focusPillars[1]?.title || a4.milestone2Fallback,
        objective: interp(focusPillars[1]?.description) || atlas?.timeline?.m4_6 || fases[1]?.text || ""
      },
      {
        short: "Q3",
        range: range(6, 8),
        check: cycleMonths[8]?.label || formatUiTemplate(ui.common.monthShort, { n: 9 }),
        title: focusPhases[1]?.title || focusPillars[2]?.title || a4.milestone3Fallback,
        objective: interp(focusPillars[2]?.description) || atlas?.timeline?.m7_9 || atlas?.bussola?.[sunElement] || ""
      },
      {
        short: "Q4",
        range: range(9, 11),
        check: cycleMonths[11]?.label || formatUiTemplate(ui.common.monthShort, { n: 12 }),
        title: focusPhases[2]?.title || fases[2]?.phase || a4.milestone4Fallback,
        objective: interp(focusPillars[2]?.description ? focusPhases[2]?.description : focusPhases[2]?.description) || atlas?.timeline?.m10_12 || fases[2]?.text || ""
      }
    ];
  }, [focusByHouse, selectedAreaId, houseResultRich, cycleMonths, atlas, sunElement, activeCity.city, locale, a4, ui.common.monthShort]);

  const totalPages = 9;
  const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

  const cleanSunTitle = !sunSign || sunSign.toLowerCase() === "solar" ? a4.essenceDefaultTitle : formatUiTemplate(a4.sunTitle, { sign: sunSignDisplay });
  const cleanAscTitle = !ascendant || ascendant.toLowerCase().includes("mapa") ? a4.ascDefaultTitle : formatUiTemplate(a4.ascTitle, { asc: ascDisplay });
  const destiny = destinyLine || dynamicHeadline;

  /* Trimestre humano — fácil de ler, badge grande na cor da Casa e 3 meses em lista limpa */
  const QuarterSection: React.FC<{ idx: number }> = ({ idx }) => {
    const q = quarters[idx];
    const months = twelveMonths.slice(idx * 3, idx * 3 + 3);
    return (
      <div className="ps-a4-avoid" style={{ display: "flex", flexDirection: "column", gap: "3mm" }}>
        {/* Barra colorida do Trimestre */}
        <div
          className="ps-a4-dark-surface"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "4mm",
            padding: "3.4mm 4.6mm",
            borderRadius: "2.8mm",
            background: `linear-gradient(120deg, ${house.envDark} 0%, ${house.env} 100%)`,
            color: "#FFFFFF"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "3.2mm" }}>
            <span
              className="ps-a4-mono"
              style={{
                fontSize: "10pt",
                fontWeight: 800,
                padding: "1mm 2.4mm",
                borderRadius: "1.6mm",
                background: "#F5D993",
                color: "#0A1426"
              }}
            >
              {q.short}
            </span>
            <div>
              <div style={{ fontSize: "12pt", fontWeight: 800, lineHeight: 1.15, color: "#FFFFFF" }}>{q.title}</div>
              <div style={{ fontSize: "8.4pt", color: "rgba(255,255,255,0.86)", marginTop: "0.5mm" }}>{q.objective}</div>
            </div>
          </div>
          <span className="ps-a4-mono" style={{ fontSize: "7.8pt", fontWeight: 700, color: "#F5D993", whiteSpace: "nowrap" }}>
            {q.range}
          </span>
        </div>

        {/* 3 Meses em leitura humana horizontal (sem espremer em 3 colunas minúsculas!) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2.4mm", paddingLeft: "1mm" }}>
          {months.map((m) => (
            <div
              key={m.month}
              style={{
                display: "grid",
                gridTemplateColumns: "24mm 1fr",
                gap: "4mm",
                paddingBottom: "2.4mm",
                borderBottom: "0.28mm solid rgba(15, 27, 46, 0.1)"
              }}
            >
              <div>
                <div className="ps-a4-mono" style={{ fontSize: "7.4pt", fontWeight: 800, color: house.env }}>
                  {formatUiTemplate(a4.monthPill, { num: String(m.month).padStart(2, "0") })}
                </div>
                <div style={{ fontSize: "9.4pt", fontWeight: 800, color: "#0F1B2E", marginTop: "0.4mm" }}>
                  {m.label}
                </div>
              </div>
              <div>
                <div style={{ fontSize: "9.8pt", fontWeight: 800, color: "#0F1B2E", marginBottom: "0.7mm" }}>
                  {m.title}
                </div>
                <p style={{ fontSize: "8.7pt", lineHeight: 1.44, margin: "0 0 1mm", color: "#273752" }}>
                  {m.action}
                </p>
                <p style={{ fontSize: "8pt", lineHeight: 1.38, margin: 0, color: "#9A620A" }}>
                  <strong>{a4.attentionStrong}</strong> {m.attention}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <article
      className={`ps-a4-doc ${paperMode === "economico" ? "ps-a4-economico" : "ps-a4-editorial"}`}
      data-a4-doc="true"
      data-page-count={totalPages}
    >
      {/* =====================================================================
          PÁGINA 1 · A CAPA DO LIVRO (FULL-BLEED NA COR DA CASA + PASSAPORTE)
          ===================================================================== */}
      <section
        className="ps-a4-page ps-a4-page-bleed ps-a4-dark-surface"
        style={{
          background: `linear-gradient(160deg, ${house.envDark} 0%, ${house.env} 52%, #071021 100%)`,
          color: "#FFFFFF"
        }}
      >
        <OrbitWatermark color="#F5D993" opacity={0.22} />

        <div
          className="ps-a4-page-body"
          style={{
            position: "relative",
            zIndex: 2,
            padding: "14mm 15mm 14mm",
            justifyContent: "space-between",
            gap: "6mm"
          }}
        >
          {/* Topo limpo da capa */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "2.8mm" }}>
              <SolarMarkSvg color="#F5D993" size={20} />
              <span style={{ fontSize: "9pt", fontWeight: 800, letterSpacing: "0.26em", textTransform: "uppercase", color: "#F5D993" }}>
                Protocolo Solar
              </span>
            </div>
            <span className="ps-a4-mono" style={{ fontSize: "7.8pt", letterSpacing: "0.14em", color: "rgba(255,255,255,0.78)" }}>
              {formatUiTemplate(a4.coverEdition, { year: targetYear })}
            </span>
          </div>

          {/* Cartão-Foto Monumental da Cidade */}
          <div
            style={{
              position: "relative",
              height: "148mm",
              borderRadius: "5mm",
              overflow: "hidden",
              background: "#081224",
              boxShadow: "0 20px 50px rgba(0,0,0,0.38)"
            }}
          >
            <img
              className="ps-a4-cover-photo"
              src={heroPhotoUrl}
              alt={displayActiveCity}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).style.display = "none";
              }}
            />
            <div
              className="ps-a4-cover-scrim"
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(180deg, rgba(6,12,24,0.32) 0%, rgba(6,12,24,0.08) 38%, rgba(6,12,24,0.72) 70%, rgba(6,12,24,0.95) 100%)`
              }}
            />

            {/* Selo da Casa + Envelope flutuando no topo */}
            <div style={{ position: "relative", zIndex: 2, padding: "6.5mm 7.5mm 0", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "1.8mm 4mm",
                  borderRadius: "999px",
                  background: house.env,
                  color: "#FFFFFF",
                  fontSize: "7.6pt",
                  fontWeight: 800,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase"
                }}
              >
                {formatUiTemplate(a4.coverHousePill, { code: house.code, cover: house.cover })}
              </span>
              <img
                src={houseEnvelopeUrl}
                alt={formatUiTemplate(ui.dossierCards.signalsMeter.cardAlt, { code: house.code })}
                style={{ height: "28mm", width: "auto", filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.5))" }}
              />
            </div>

            {/* Cidade Gigante + Destino */}
            <div style={{ position: "absolute", left: "8mm", right: "8mm", bottom: "8mm", zIndex: 2 }}>
              <div style={{ fontSize: "11.5pt", fontWeight: 600, color: "#F5D993", marginBottom: "1.6mm" }}>
                {formatUiTemplate(a4.coverHeadline, { firstName })}
              </div>
              <h1
                className="ps-a4-serif"
                style={{ fontSize: "56pt", lineHeight: 0.94, letterSpacing: "-0.025em", margin: 0, color: "#FFFFFF" }}
              >
                {displayActiveCity}
              </h1>
              <p style={{ fontSize: "12pt", lineHeight: 1.48, margin: "3.5mm 0 0", color: "rgba(255,255,255,0.94)", maxWidth: "148mm" }}>
                {ax.exactDestPrefix} <strong style={{ color: "#FFFFFF" }}>{destiny}</strong>
              </p>
            </div>
          </div>

          {/* Cartão Branco Puro — Passaporte de Dados Pessoais da Consulta */}
          <div
            style={{
              background: "#FFFFFF",
              color: "#0F1B2E",
              borderRadius: "4.5mm",
              padding: "6mm 7mm",
              boxShadow: "0 16px 40px rgba(0,0,0,0.25)"
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "4mm", paddingBottom: "2.6mm", borderBottom: "0.35mm solid rgba(15,27,46,0.12)" }}>
              <div>
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
                  {a4.coverForTitle}
                </div>
                <div className="ps-a4-serif" style={{ fontSize: "21pt", lineHeight: 1.1, color: "#0F1B2E", marginTop: "0.6mm" }}>
                  {userName}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="ps-a4-mono" style={{ fontSize: "8.2pt", fontWeight: 800, color: house.envDark }}>{solarHash}</div>
                <div style={{ fontSize: "7.6pt", color: "#5B6A82", marginTop: "0.4mm" }}>{ax.issuedOn} {emittedAt}</div>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3.2mm 8mm" }}>
              {[
                { label: a4.fieldBirthDateTime, value: `${formatBirthDatePt(birthDate, locale)} ${a4.atConnector} ${formatBirthTimePt(birthTime, usedApproximateTime, locale)}${birthDate ? ` · ${formatUiTemplate(a4.p4SubLinePhase, { age: realAge, year: targetYear })}` : ""}` },
                { label: a4.fieldBirthCity, value: displayBirthPlace },
                { label: a4.fieldNatalMap, value: `${cleanSunTitle} (${sunElDisplay}) · ${cleanAscTitle} (${ascElDisplay})` },
                { label: a4.fieldReturnDate, value: `${displayReturnDate} · ${returnTimeUtc}` },
                { label: ax.destCoordsField, value: `${displayActiveCity}${displayActiveCountry ? `, ${displayActiveCountry}` : ""}${activeCity.coords ? ` (${activeCity.coords})` : ""}` },
                { label: a4.fieldFocusChosen, value: `${selectedAreaLabel} · ${formatUiTemplate(ax.tuneSuffix, { score: selectedScore })}` }
              ].map((item) => (
                <div key={item.label}>
                  <div style={{ fontSize: "6.8pt", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#64748B" }}>
                    {item.label}
                  </div>
                  <div style={{ fontSize: "9.2pt", fontWeight: 700, color: "#0F1B2E", marginTop: "0.5mm", lineHeight: 1.3 }}>
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          PÁGINA 2 · A VIRADA DE FREQUÊNCIA, CONTRASTE, TEMA, SEGREDO & 3 PILARES
          ===================================================================== */}
      <section className="ps-a4-page" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ gap: "6.5mm", justifyContent: "space-between" }}>
          {/* Grande Abertura Humana */}
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
              {formatUiTemplate(a4.p2Eyebrow, { code: house.code })}
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "34pt", lineHeight: 1.02, margin: "2.2mm 0 0", color: "#0F1B2E" }}>
              {a4.p2Title1}
            </h2>
            <h2 className="ps-a4-serif" style={{ fontSize: "34pt", lineHeight: 1.02, margin: "0 0 3.5mm", color: house.env }}>
              {a4.p2Title2}
            </h2>
            <p style={{ fontSize: "11pt", lineHeight: 1.56, margin: 0, color: "#435570", maxWidth: "160mm" }}>
              {a4.p2SubPrefix} <strong style={{ color: "#0F1B2E" }}>{displayActiveCity}</strong>{" "}
              {formatUiTemplate(a4.p2SubSuffix, { area: house.cover.toLowerCase() })}
            </p>
          </div>

          {/* Contraste Visual Forte (Sem Viajar vs Celebrando em Cidade) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5mm" }}>
            <div style={{ background: "#F3F5F8", borderRadius: "4mm", padding: "5.5mm 6mm" }}>
              <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#64748B" }}>
                {a4.p2NoTravelTitle}
              </div>
              <div style={{ fontSize: "13pt", fontWeight: 800, color: "#334155", margin: "1.4mm 0 2.2mm" }}>
                {ax.sameAxisTitle}
              </div>
              <p style={{ fontSize: "9.6pt", lineHeight: 1.56, margin: 0, color: "#475569" }}>
                {a4.p2NoTravelBody}
              </p>
            </div>

            <div
              className="ps-a4-dark-surface"
              style={{
                background: `linear-gradient(145deg, ${house.env} 0%, ${house.envDark} 100%)`,
                color: "#FFFFFF",
                borderRadius: "4mm",
                padding: "5.5mm 6mm"
              }}
            >
              <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#F5D993" }}>
                {formatUiTemplate(ax.whenCelebratingIn, { city: displayActiveCity })}
              </div>
              <div style={{ fontSize: "13pt", fontWeight: 800, color: "#FFFFFF", margin: "1.4mm 0 2.2mm" }}>
                {formatUiTemplate(a4.p2ActiveTitle, { code: house.code })}
              </div>
              <p style={{ fontSize: "9.6pt", lineHeight: 1.56, margin: 0, color: "rgba(255,255,255,0.93)" }}>
                {a4.p2ActiveBodyPrefix} <strong>{displayActiveCity}</strong> {a4.p2ActiveBodyMid} <strong>{ui.common.houseWord} {house.code}</strong> {a4.p2ActiveBodySuffix} {house.cover.toLowerCase()} {a4.p2ActiveBodyEnd}
              </p>
            </div>
          </div>

          {/* O Tema & O Segredo — Destaque Quente Dourado */}
          <div
            className="ps-a4-tinted-bg"
            style={{
              background: "#FDF8EE",
              borderRadius: "4mm",
              padding: "6mm 7mm",
              borderLeft: "1.4mm solid #C98C1A"
            }}
          >
            <div style={{ fontSize: "7.5pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#9A620A" }}>
              {a4.p2ThemeTitle}
            </div>
            <p className="ps-a4-serif" style={{ fontSize: "16pt", lineHeight: 1.35, margin: "2mm 0 4.5mm", color: "#0F1B2E" }}>
              {dynamicTheme}
            </p>

            <div style={{ paddingTop: "3.8mm", borderTop: "0.3mm solid rgba(201, 140, 26, 0.35)" }}>
              <div style={{ fontSize: "7.5pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#9A620A" }}>
                {a4.p2SecretTitle}
              </div>
              <p style={{ fontSize: "10pt", lineHeight: 1.58, margin: "1.6mm 0 0", color: "#273752" }}>
                {dynamicSecret}
              </p>
            </div>
          </div>

          {/* Os 3 Pilares com Cores Próprias */}
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: "#64748B", marginBottom: "3.2mm" }}>
              {formatUiTemplate(a4.p2PillarsTitle, { area: selectedAreaLabel })}
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "4.5mm" }}>
              {pillars.map((p) => {
                const badgeBg = p.tone === "gold" ? "#FEF3C7" : p.tone === "alert" ? "#FFE4E6" : "#E0F2FE";
                const badgeColor = p.tone === "gold" ? "#9A620A" : p.tone === "alert" ? "#BE123C" : house.envDark;
                return (
                  <div key={p.id}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "0.9mm 2.6mm",
                        borderRadius: "999px",
                        background: badgeBg,
                        color: badgeColor,
                        fontSize: "7pt",
                        fontWeight: 800,
                        letterSpacing: "0.12em",
                        textTransform: "uppercase"
                      }}
                    >
                      {p.num} · {p.tag}
                    </span>
                    <div style={{ fontSize: "11pt", fontWeight: 800, color: "#0F1B2E", margin: "2mm 0 1.2mm", lineHeight: 1.22 }}>
                      {p.title}
                    </div>
                    <p style={{ fontSize: "8.8pt", lineHeight: 1.48, margin: 0, color: "#435570" }}>
                      {p.body}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <span className="ps-a4-folio">02</span>
      </section>

      {/* =====================================================================
          PÁGINA 3 · NA SUA VIDA REAL (TRABALHO · DINHEIRO · AMOR) & 8 ÁREAS
          ===================================================================== */}
      <section className="ps-a4-page ps-a4-tinted-bg" style={{ background: "#FAF6EE" }}>
        <div className="ps-a4-page-body" style={{ gap: "6mm", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
              {a4.p3Eyebrow}
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "30pt", lineHeight: 1.05, margin: "1.6mm 0 2mm", color: "#0F1B2E" }}>
              {a4.p3Title}
            </h2>
            <p style={{ fontSize: "10.5pt", lineHeight: 1.5, margin: 0, color: "#475569" }}>
              {formatUiTemplate(a4.p3Sub, { code: house.code, city: displayActiveCity })}
            </p>
          </div>

          {/* Trabalho, Dinheiro e Amor — 1 coluna larga, leitura gostosa, cada um com sua cor! */}
          <div style={{ display: "flex", flexDirection: "column", gap: "3.4mm" }}>
            {[
              { label: a4.p3Cards.workLabel, tag: a4.p3Cards.workTag, body: dailyTrabalho, color: house.env, bg: "#FFFFFF" },
              { label: a4.p3Cards.moneyLabel, tag: a4.p3Cards.moneyTag, body: dailyDinheiro, color: "#B8862D", bg: "#FFFFFF" },
              { label: a4.p3Cards.loveLabel, tag: a4.p3Cards.loveTag, body: dailyAmor, color: "#BE123C", bg: "#FFFFFF" }
            ].map((b) => (
              <div
                key={b.label}
                style={{
                  background: b.bg,
                  borderRadius: "3.6mm",
                  padding: "4.2mm 5.5mm",
                  display: "grid",
                  gridTemplateColumns: "34mm 1fr",
                  gap: "5mm",
                  alignItems: "start",
                  borderLeft: `1.5mm solid ${b.color}`
                }}
              >
                <div>
                  <div style={{ fontSize: "13.5pt", fontWeight: 800, color: b.color, lineHeight: 1.1 }}>{b.label}</div>
                  <div style={{ fontSize: "7.2pt", fontWeight: 600, color: "#64748B", marginTop: "0.8mm" }}>{b.tag}</div>
                </div>
                <p style={{ fontSize: "9.5pt", lineHeight: 1.54, margin: 0, color: "#1E293B" }}>
                  {b.body || a4.p3BodyFallback}
                </p>
              </div>
            ))}
          </div>

          {/* Onde a Casa Brilha Mais Forte — 8 Áreas limpas e fáceis de escanear */}
          <div style={{ background: "#FFFFFF", borderRadius: "4.2mm", padding: "5.2mm 6mm" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "3.4mm" }}>
              <div>
                <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.env }}>
                  {formatUiTemplate(a4.p3AreasTitle, { code: house.code })}
                </div>
                <div style={{ fontSize: "13pt", fontWeight: 800, color: "#0F1B2E", marginTop: "0.6mm" }}>
                  {formatUiTemplate(a4.p3AreasSub, { city: displayActiveCity })}
                </div>
              </div>
              <span
                className="ps-a4-mono"
                style={{
                  fontSize: "8.2pt",
                  fontWeight: 800,
                  padding: "1mm 2.8mm",
                  borderRadius: "999px",
                  background: "#FEF3C7",
                  color: "#9A620A"
                }}
              >
                ✦ {selectedAreaLabel} · {selectedScore}%
              </span>
            </div>

            <p style={{ fontSize: "9.4pt", lineHeight: 1.5, margin: "0 0 4mm", color: "#334155", padding: "2.6mm 3.4mm", background: "#FDF8EE", borderRadius: "2.2mm" }}>
              {dynamicHeadline}
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.6mm 8mm" }}>
              {rankedFocusAreas.map((area) => {
                const sel = area.id === selectedAreaId;
                return (
                  <div key={area.id}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1mm" }}>
                      <span style={{ fontSize: "8.8pt", fontWeight: sel ? 800 : 600, color: sel ? "#9A620A" : "#0F1B2E" }}>
                        {sel ? "✦ " : ""}{area.label}
                      </span>
                      <span className="ps-a4-mono" style={{ fontSize: "8.6pt", fontWeight: 800, color: sel ? "#9A620A" : house.env }}>
                        {area.score}%
                      </span>
                    </div>
                    <div style={{ height: "1.8mm", borderRadius: "999px", background: "#EDF1F7", overflow: "hidden" }}>
                      <div style={{ width: `${Math.min(100, Math.max(12, area.score))}%`, height: "100%", borderRadius: "999px", background: sel ? "#D69B2B" : house.env }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <span className="ps-a4-folio">03</span>
      </section>

      {/* =====================================================================
          PÁGINA 4 · O DNA DO SEU NOVO CICLO + VOCÊ SENTE ISSO? (COR PASTEL DA CASA!)
          ===================================================================== */}
      <section className="ps-a4-page ps-a4-tinted-bg" style={{ background: `linear-gradient(180deg, ${house.bg1} 0%, ${house.bg2} 100%)` }}>
        <div className="ps-a4-page-body" style={{ gap: "6mm", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.envDark }}>
              {a4.p4Eyebrow}
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "32pt", lineHeight: 1.04, margin: "1.8mm 0 2mm", color: "#0F1B2E" }}>
              {a4.p4Title}
            </h2>
            <p style={{ fontSize: "10.6pt", lineHeight: 1.52, margin: 0, color: "#273752" }}>
              {a4.p4SubPrefix} <strong>{displayActiveCity}</strong>.
            </p>
          </div>

          {/* 3 Cartões Brancos Puros sobre a cor da Casa — alto contraste e leitura deliciosa */}
          <div style={{ display: "flex", flexDirection: "column", gap: "3.8mm" }}>
            {[
              { num: "01", tag: ds.dnaCardEssence, title: `${cleanSunTitle}.`, sub: formatUiTemplate(a4.p4SubLineEssence, { area: selectedAreaLabel, element: sunElDisplay }), body: cap(narrative.essencia.body), color: house.env },
              { num: "02", tag: ds.dnaCardMethod, title: `${cleanAscTitle}.`, sub: formatUiTemplate(a4.p4SubLineMethod, { element: ascElDisplay }), body: cap(narrative.metodo.body), color: house.envDark },
              { num: "03", tag: ds.dnaCardPhase, title: `${narrative.phase}.`, sub: formatUiTemplate(a4.p4SubLinePhase, { age: realAge, year: targetYear }), body: cap(narrative.fase.body), color: "#B8862D" }
            ].map((card) => (
              <div
                key={card.num}
                style={{
                  background: "#FFFFFF",
                  borderRadius: "4.2mm",
                  padding: "5mm 6mm",
                  display: "grid",
                  gridTemplateColumns: "48mm 1fr",
                  gap: "5mm",
                  alignItems: "center",
                  boxShadow: "0 10px 24px -18px rgba(15, 27, 46, 0.25)"
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: "2.2mm" }}>
                    <span className="ps-a4-serif" style={{ fontSize: "24pt", lineHeight: 0.9, color: card.color }}>{card.num}</span>
                    <span style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#64748B" }}>
                      {card.tag}
                    </span>
                  </div>
                  <div className="ps-a4-serif" style={{ fontSize: "15.5pt", lineHeight: 1.12, color: "#0F1B2E", marginTop: "1.8mm" }}>
                    {card.title}
                  </div>
                  <div style={{ fontSize: "7.6pt", fontWeight: 600, color: card.color, marginTop: "1mm" }}>
                    {card.sub}
                  </div>
                </div>
                <p style={{ fontSize: "9.8pt", lineHeight: 1.56, margin: 0, color: "#1E293B" }}>
                  {card.body}
                </p>
              </div>
            ))}
          </div>

          {/* Sinais da Casa — Checklist grande e humano */}
          <div style={{ background: "#FFFFFF", borderRadius: "4.2mm", padding: "5.2mm 6mm" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "3mm" }}>
              <div>
                <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.env }}>
                  {formatUiTemplate(ui.dossierCards.signalsMeter.eyebrow, { code: house.code })} · {house.cover}
                </div>
                <h3 className="ps-a4-serif" style={{ fontSize: "18pt", margin: "0.6mm 0 0", color: "#0F1B2E" }}>
                  {a4.p4SignalsSub}
                </h3>
              </div>
              <span style={{ fontSize: "8pt", color: "#64748B" }}>{a4.p4SignalsHint}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "2.4mm" }}>
              {house.signals.map((sig, idx) => {
                const on = Boolean(checkedSignals[idx]);
                return (
                  <div
                    key={sig.tag}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "3.2mm",
                      padding: "2.6mm 3.4mm",
                      borderRadius: "2.4mm",
                      background: on ? "#F5F8FC" : "#FAFAFB",
                      border: `0.3mm solid ${on ? house.env : "rgba(15,27,46,0.1)"}`
                    }}
                  >
                    <span
                      style={{
                        width: "5mm",
                        height: "5mm",
                        borderRadius: "1.4mm",
                        border: `0.45mm solid ${on ? house.env : "#94A3B8"}`,
                        background: on ? house.env : "#FFFFFF",
                        color: "#FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "8.5pt",
                        fontWeight: 900,
                        flexShrink: 0
                      }}
                    >
                      {on ? "✓" : ""}
                    </span>
                    <div style={{ fontSize: "9.5pt", lineHeight: 1.4, color: "#0F1B2E" }}>
                      <strong style={{ color: house.envDark }}>{sig.tag}: </strong>
                      {sig.line}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <span className="ps-a4-folio">04</span>
      </section>

      {/* =====================================================================
          PÁGINA 5 · CONTRASTE EMOCIONAL: PONTO CEGO & MANTRA (ESCURO) + RITUAL 24H (CLARO)
          ===================================================================== */}
      <section className="ps-a4-page ps-a4-page-bleed" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ justifyContent: "space-between" }}>
          {/* Metade Superior — Palco Noturno de Alerta & Mantra */}
          <div
            className="ps-a4-dark-surface"
            style={{
              position: "relative",
              overflow: "hidden",
              background: "linear-gradient(160deg, #0D1629 0%, #070D19 100%)",
              color: "#FFFFFF",
              padding: "14mm 16mm 12mm",
              display: "flex",
              flexDirection: "column",
              gap: "6.5mm"
            }}
          >
            <OrbitWatermark color="#F5D993" opacity={0.16} />

            {/* O Ponto Cego + Protocolo de Defesa */}
            <div style={{ position: "relative", zIndex: 2, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "7mm", alignItems: "stretch" }}>
              <div style={{ paddingRight: "5mm", borderRight: "0.3mm solid rgba(255,255,255,0.16)" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "1mm 3mm",
                    borderRadius: "999px",
                    background: "rgba(244, 63, 94, 0.18)",
                    color: "#FDA4AF",
                    fontSize: "7.2pt",
                    fontWeight: 800,
                    letterSpacing: "0.16em",
                    textTransform: "uppercase"
                  }}
                >
                  {ds.blindSpotLabel}
                </span>
                <h2 className="ps-a4-serif" style={{ fontSize: "26pt", lineHeight: 1.05, margin: "3mm 0 2.5mm", color: "#FFFFFF" }}>
                  {ds.blindSpotLabel}
                </h2>
                <p style={{ fontSize: "10pt", lineHeight: 1.58, margin: 0, color: "rgba(255,255,255,0.88)" }}>
                  {alertBody}
                </p>
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993", marginBottom: "2.4mm" }}>
                  ✦ {ds.defenseLabel}
                </div>
                <p className="ps-a4-serif" style={{ fontSize: "13.5pt", lineHeight: 1.48, margin: 0, color: "#FFFFFF" }}>
                  “{defenseBody}”
                </p>
              </div>
            </div>

            {/* O Mantra de Ativação — Destaque Monumental Dourado */}
            <div
              style={{
                position: "relative",
                zIndex: 2,
                paddingTop: "6.5mm",
                borderTop: "0.35mm solid rgba(245, 217, 147, 0.35)",
                textAlign: "center"
              }}
            >
              <div style={{ fontSize: "7.6pt", fontWeight: 800, letterSpacing: "0.24em", textTransform: "uppercase", color: "#F5D993", marginBottom: "3mm" }}>
                {formatUiTemplate(a4.p5MantraTitle, { code: house.code })}
              </div>
              <blockquote
                className="ps-a4-serif"
                style={{ fontSize: "22pt", lineHeight: 1.28, margin: "0 auto", maxWidth: "152mm", color: "#FFF8E6" }}
              >
                “{dynamicMantra}”
              </blockquote>
            </div>
          </div>

          {/* Metade Inferior — Branco Puro: 1º Passo · Ritual 24h na Cidade */}
          <div
            style={{
              flex: 1,
              padding: "13mm 16mm 14mm",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: "6.5mm"
            }}
          >
            <div>
              <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
                {formatUiTemplate(a4.p5RitualStep, { date: displayReturnDate })}
              </div>
              <h2 className="ps-a4-serif" style={{ fontSize: "28pt", lineHeight: 1.06, margin: "1.6mm 0 2mm", color: "#0F1B2E" }}>
                {formatUiTemplate(a4.p5RitualTitle, { city: displayActiveCity })}
              </h2>
              <p style={{ fontSize: "10.2pt", lineHeight: 1.54, margin: 0, color: "#475569" }}>
                {a4.p5RitualSub}
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "4mm" }}>
              {dynamicRitualSteps.map((step, idx) => {
                const done = checkedRituals.includes(idx);
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4.4mm",
                      padding: "4.6mm 5.5mm",
                      borderRadius: "3.6mm",
                      background: done ? "#FDF8EE" : "#F6F8FB",
                      border: `0.35mm solid ${done ? "#D69B2B" : "rgba(15,27,46,0.1)"}`
                    }}
                  >
                    <span
                      className="ps-a4-serif"
                      style={{
                        width: "9.5mm",
                        height: "9.5mm",
                        borderRadius: "999px",
                        background: done ? "#15803D" : house.env,
                        color: "#FFFFFF",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "12.5pt",
                        flexShrink: 0
                      }}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <p style={{ fontSize: "10.4pt", lineHeight: 1.5, margin: 0, color: "#0F1B2E", fontWeight: 500 }}>
                      {step}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <span className="ps-a4-folio">05</span>
      </section>

      {/* =====================================================================
          PÁGINA 6 · O ROTEIRO DO SEU ANO — 1º SEMESTRE (Q1 & Q2 · MESES 01 A 06)
          ===================================================================== */}
      <section className="ps-a4-page" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ gap: "5.5mm", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
              {formatUiTemplate(a4.p6Step, { start: cycleMonths[0]?.label, end: cycleMonths[11]?.label })}
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "30pt", lineHeight: 1.05, margin: "1.4mm 0 1.4mm", color: "#0F1B2E" }}>
              {a4.p6Title}
            </h2>
            <p style={{ fontSize: "10pt", margin: 0, color: "#475569" }}>
              {formatUiTemplate(a4.p6Sub, { area: selectedAreaLabel, city: displayActiveCity })} · {ax.sem1Range}.
            </p>
          </div>

          <QuarterSection idx={0} />
          <QuarterSection idx={1} />
        </div>
        <span className="ps-a4-folio">06</span>
      </section>

      {/* =====================================================================
          PÁGINA 7 · O ROTEIRO DO SEU ANO — 2º SEMESTRE (Q3 & Q4) + REVISÕES
          ===================================================================== */}
      <section className="ps-a4-page" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ gap: "5mm", justifyContent: "space-between" }}>
          <QuarterSection idx={2} />
          <QuarterSection idx={3} />

          {/* Bloco de Revisões Trimestrais + Bússola do Elemento */}
          <div style={{ display: "grid", gridTemplateColumns: "1.15fr 0.85fr", gap: "4.5mm", alignItems: "stretch" }}>
            <div className="ps-a4-tinted-bg" style={{ background: "#F5F7FA", borderRadius: "3.4mm", padding: "4mm 4.8mm" }}>
              <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: house.envDark, marginBottom: "2.2mm" }}>
                {a4.p7CheckpointsTitle}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2mm 4mm" }}>
                {quarters.map((q) => (
                  <div key={q.short} style={{ display: "flex", alignItems: "center", gap: "2mm" }}>
                    <span style={{ width: "3.8mm", height: "3.8mm", borderRadius: "1mm", border: `0.4mm solid ${house.env}`, background: "#FFFFFF", flexShrink: 0 }} />
                    <span style={{ fontSize: "8.4pt", color: "#0F1B2E" }}>
                      <strong className="ps-a4-mono" style={{ color: house.envDark }}>{q.short}</strong> · {q.check}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {atlas?.bussola?.[sunElement] && (
              <div className="ps-a4-tinted-bg" style={{ background: "#FDF8EE", borderRadius: "3.4mm", padding: "4mm 4.8mm", borderLeft: "1.2mm solid #C98C1A" }}>
                <div style={{ fontSize: "7.2pt", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: "#9A620A" }}>
                  {formatUiTemplate(a4.p7CompassTitle, { sign: sunSignDisplay, element: sunElDisplay })}
                </div>
                <p style={{ fontSize: "8.4pt", lineHeight: 1.44, margin: "1.4mm 0 0", color: "#0F1B2E" }}>
                  {atlas.bussola[sunElement]}
                </p>
              </div>
            )}
          </div>
        </div>
        <span className="ps-a4-folio">07</span>
      </section>

      {/* =====================================================================
          PÁGINA 8 · PARA IR MAIS FUNDO (ARQUÉTIPOS, SINAIS & BLINDAGEM EM CORES)
          ===================================================================== */}
      <section className="ps-a4-page ps-a4-tinted-bg" style={{ background: "#FAF6EE" }}>
        <div className="ps-a4-page-body" style={{ gap: "4.6mm", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
              {formatUiTemplate(a4.p8Eyebrow, { code: house.code })}
            </div>
            <h2 className="ps-a4-serif" style={{ fontSize: "28pt", lineHeight: 1.04, margin: "1.2mm 0 1.2mm", color: "#0F1B2E" }}>
              {ax.goDeeperHeading}
            </h2>
            <p style={{ fontSize: "9.6pt", margin: 0, color: "#475569" }}>
              {definitiveGuide
                ? `${definitiveGuide.latinTitle} · ${definitiveGuide.vedicTitle}`
                : atlas.title}
            </p>
          </div>

          {definitiveGuide ? (
            <>
              {/* Bloco 1 (Cor da Casa): Origem + Os 4 Arquétipos */}
              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "4.4mm 5.2mm", borderTop: `1.2mm solid ${house.env}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1.6mm" }}>
                  <span style={{ fontSize: "10.5pt", fontWeight: 800, color: house.envDark }}>{a4.p8TraditionTitle}</span>
                  <span style={{ fontSize: "7.2pt", fontWeight: 700, color: "#9A620A" }}>{a4.p8WallpapersHint}</span>
                </div>
                <p style={{ fontSize: "8.4pt", lineHeight: 1.46, margin: "0 0 3mm", color: "#334155" }}>
                  {definitiveGuide.intro}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.4mm 5mm" }}>
                  {definitiveGuide.archetypes.map((ar, idx) => (
                    <div key={ar.name} style={{ padding: "2.4mm 3mm", borderRadius: "2.2mm", background: "#F6F8FC" }}>
                      <div style={{ fontSize: "9.2pt", fontWeight: 800, color: "#0F1B2E" }}>
                        <span className="ps-a4-mono" style={{ color: house.env, marginRight: "1.4mm" }}>0{idx + 1}</span>
                        {ar.name}
                      </div>
                      <div style={{ fontSize: "6.8pt", fontWeight: 700, color: "#9A620A", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0.4mm 0 0.8mm" }}>
                        {ar.subtitle}
                      </div>
                      <p style={{ fontSize: "7.8pt", lineHeight: 1.38, margin: 0, color: "#334155" }}>{ar.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bloco 2 (Esmeralda): Como Saber Que Está Dando Certo */}
              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "4.2mm 5.2mm", borderTop: "1.2mm solid #0F766E" }}>
                <div style={{ fontSize: "10.5pt", fontWeight: 800, color: "#0F766E", marginBottom: "2.2mm" }}>
                  {a4.p8ConfirmTitle}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2mm 5mm" }}>
                  {definitiveGuide.activationSigns.map((sig, idx) => (
                    <div key={sig.title} style={{ display: "flex", gap: "2mm", alignItems: "flex-start" }}>
                      <span className="ps-a4-mono" style={{ fontSize: "8pt", fontWeight: 800, color: "#0F766E", marginTop: "0.3mm" }}>0{idx + 1}</span>
                      <div>
                        <strong style={{ fontSize: "8.5pt", color: "#0F1B2E" }}>{sig.title}</strong>
                        <p style={{ fontSize: "7.7pt", lineHeight: 1.36, margin: "0.4mm 0 0", color: "#334155" }}>{sig.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bloco 3 (Carmesim): Blindagem Ativa */}
              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "4.2mm 5.2mm", borderTop: "1.2mm solid #BE123C" }}>
                <div style={{ fontSize: "10.5pt", fontWeight: 800, color: "#BE123C", marginBottom: "2.2mm" }}>
                  {ui.dossierCards.deepLab.eyebrow5}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.2mm 5mm" }}>
                  {definitiveGuide.blindSpots.map((spot, idx) => {
                    const shield = definitiveGuide.shieldProtocol[idx % definitiveGuide.shieldProtocol.length];
                    return (
                      <div key={spot.title} style={{ padding: "2.2mm 2.8mm", borderRadius: "2.2mm", background: "#FFF8F9" }}>
                        <div style={{ fontSize: "8.2pt", fontWeight: 800, color: "#BE123C" }}>{spot.title}</div>
                        <p style={{ fontSize: "7.5pt", lineHeight: 1.34, margin: "0.5mm 0 1mm", color: "#475569" }}>{spot.text}</p>
                        {shield && (
                          <p style={{ fontSize: "7.5pt", lineHeight: 1.34, margin: 0, color: "#0F1B2E" }}>
                            <strong style={{ color: house.envDark }}>{ax.shieldWord}</strong> {shield.text}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Casas 1–10 e 12 — Mesma clareza visual em 3 blocos coloridos */}
              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "5mm 5.6mm", borderTop: `1.2mm solid ${house.env}` }}>
                <div style={{ fontSize: "11pt", fontWeight: 800, color: house.envDark, marginBottom: "2mm" }}>
                  {formatUiTemplate(a4.p8TreasureTitle, { code: house.code })}
                </div>
                <p style={{ fontSize: "9.4pt", lineHeight: 1.54, margin: "0 0 2.6mm", color: "#1E293B" }}>
                  {cityDbRich.deepDive || cityDbRich.realLife}
                </p>
                <p style={{ fontSize: "9pt", lineHeight: 1.5, margin: 0, color: "#9A620A", background: "#FDF8EE", padding: "2.8mm 3.6mm", borderRadius: "2.2mm" }}>
                  <strong>{ax.treasureWord}</strong> {atlas.tesouro}
                </p>
              </div>

              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "5mm 5.6mm", borderTop: "1.2mm solid #0F766E" }}>
                <div style={{ fontSize: "11pt", fontWeight: 800, color: "#0F766E", marginBottom: "2.2mm" }}>
                  {a4.p8ShieldTitle}
                </div>
                <p style={{ fontSize: "9.2pt", lineHeight: 1.5, margin: "0 0 3mm", color: "#1E293B" }}>
                  {atlas.protocolo}
                </p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2mm 5mm" }}>
                  {(cityDbRich.podeFavorecer || atlas.exemplos || []).map((item, idx) => (
                    <div key={idx} style={{ fontSize: "8.8pt", lineHeight: 1.42, color: "#0F1B2E" }}>
                      <strong style={{ color: "#0F766E" }}>✦ </strong>{item}
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ background: "#FFFFFF", borderRadius: "3.8mm", padding: "5mm 5.6mm", borderTop: "1.2mm solid #B8862D" }}>
                <div style={{ fontSize: "11pt", fontWeight: 800, color: "#9A620A", marginBottom: "2.4mm" }}>
                  {formatUiTemplate(a4.p8Compass4Title, { element: sunElDisplay })}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.6mm 5mm" }}>
                  {(["Fogo", "Terra", "Ar", "Água"] as const).map((el) => {
                    const mine = el === sunElement;
                    const elLabel = translateElement(el, locale) || el;
                    return (
                      <div key={el} style={{ padding: "2.6mm 3.2mm", borderRadius: "2.4mm", background: mine ? "#FDF8EE" : "#F6F8FB", border: mine ? "0.4mm solid #D69B2B" : "none" }}>
                        <div style={{ fontSize: "8.2pt", fontWeight: 800, color: mine ? "#9A620A" : house.envDark }}>
                          {mine ? "★ " : ""}{elLabel}{mine ? ax.yourElementTag : ""}
                        </div>
                        <p style={{ fontSize: "8.2pt", lineHeight: 1.42, margin: "0.8mm 0 0", color: "#334155" }}>{atlas.bussola[el]}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
        <span className="ps-a4-folio">08</span>
      </section>

      {/* =====================================================================
          PÁGINA 9 · ENCERRAMENTO REAL: OUTRAS ROTAS + 12 CASAS COLORIDAS + ADEUS
          ===================================================================== */}
      <section className="ps-a4-page ps-a4-page-bleed" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ justifyContent: "space-between" }}>
          {/* Parte Superior Branca: Outras Rotas + Visão 360º */}
          <div style={{ padding: "14mm 16mm 6mm", display: "flex", flexDirection: "column", gap: "5.5mm" }}>
            <div>
              <div style={{ fontSize: "8pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: house.env }}>
                {a4.p9Eyebrow}
              </div>
              <h2 className="ps-a4-serif" style={{ fontSize: "28pt", lineHeight: 1.04, margin: "1.4mm 0 0", color: "#0F1B2E" }}>
                {ax.otherPathsTitle}
              </h2>
            </div>

            {/* Outras Rotas com fotos reais */}
            {cityOptions.length > 0 && (
              <div>
                <div style={{ fontSize: "8.2pt", fontWeight: 800, color: "#475569", marginBottom: "2.4mm" }}>
                  {formatUiTemplate(a4.p9OtherRoutesTitle, { code: house.code, year: targetYear })}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(3, cityOptions.length)}, minmax(0, 1fr))`, gap: "4mm" }}>
                  {cityOptions.map((opt) => {
                    const optCity = translateCity(opt.city, locale) || opt.city;
                    const optCountry = opt.country ? translateCountry(opt.country, locale) : "";
                    const cur = optCity === displayActiveCity && opt.tier === activeCity.tier;
                    return (
                      <div
                        key={`${opt.tier}-${opt.city}`}
                        style={{
                          borderRadius: "3.4mm",
                          overflow: "hidden",
                          background: cur ? "#FDF8EE" : "#F5F7FA",
                          border: cur ? `0.55mm solid ${house.env}` : "0.3mm solid rgba(15,27,46,0.1)"
                        }}
                      >
                        {opt.photoUrl && (
                          <div style={{ height: "24mm", width: "100%", overflow: "hidden", background: "#0A1426", position: "relative" }}>
                            <img
                              src={opt.photoUrl}
                              alt={optCity}
                              style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).style.display = "none";
                              }}
                            />
                            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, transparent 35%, rgba(6,12,24,0.7) 100%)" }} />
                            <span className="ps-a4-mono" style={{ position: "absolute", left: "3mm", bottom: "2mm", fontSize: "6.8pt", fontWeight: 800, color: cur ? "#F5D993" : "#FFFFFF", textTransform: "uppercase" }}>
                              {opt.tier}
                            </span>
                            <span className="ps-a4-mono" style={{ position: "absolute", right: "3mm", bottom: "2mm", fontSize: "8pt", fontWeight: 800, color: "#FFFFFF" }}>
                              {opt.score}%
                            </span>
                          </div>
                        )}
                        <div style={{ padding: "2.8mm 3.4mm" }}>
                          <div style={{ fontSize: "11.5pt", fontWeight: 800, color: "#0F1B2E" }}>
                            {optCity}{cur ? " ★" : ""}
                          </div>
                          <div style={{ fontSize: "7.6pt", color: "#5B6A82", marginTop: "0.4mm" }}>
                            {optCountry || opt.desc}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Visão 360º — Cada Casa Liberada na SUA Própria Cor! */}
            <div>
              <div style={{ fontSize: "8.2pt", fontWeight: 800, color: "#475569", marginBottom: "2.4mm" }}>
                {formatUiTemplate(a4.p9VisionTitle, { year: targetYear })}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "2.6mm" }}>
                {allHouses.map((h) => {
                  const locked = isHouseLocked(h.id);
                  const active = h.id === numericHouse;
                  const ci = houseCities?.[h.id];
                  return (
                    <div
                      key={h.id}
                      className={active ? "ps-a4-dark-surface" : undefined}
                      style={{
                        borderRadius: "2.8mm",
                        padding: "2.8mm 3.4mm",
                        background: active ? h.envDark : locked ? "#F5F6F8" : "#FFFFFF",
                        color: active ? "#FFFFFF" : "#0F1B2E",
                        border: active ? `0.5mm solid #F5D993` : locked ? "0.25mm solid rgba(15,27,46,0.08)" : `0.45mm solid ${h.env}`
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span className="ps-a4-mono" style={{ fontSize: "7.2pt", fontWeight: 800, color: active ? "#F5D993" : locked ? "#94A3B8" : h.env }}>
                          {ui.common.houseUpper} {h.code}
                        </span>
                        <span style={{ fontSize: "6.4pt", fontWeight: 800, color: active ? "#F5D993" : locked ? "#94A3B8" : "#15803D" }}>
                          {active ? a4.p9BadgeActive : locked ? a4.p9BadgeLocked : a4.p9BadgeOpen}
                        </span>
                      </div>
                      <div style={{ fontSize: "8.2pt", fontWeight: 700, marginTop: "0.7mm", color: active ? "#FFFFFF" : locked ? "#64748B" : "#0F1B2E" }}>
                        {h.cover}
                      </div>
                      <div style={{ fontSize: "8.8pt", fontWeight: 800, marginTop: "0.4mm", color: active ? "#F5D993" : locked ? "#94A3B8" : h.envDark }}>
                        {locked ? a4.p9ActionLocked : ci?.city ? translateCity(ci.city, locale) : a4.p9ActionSeeMap}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Fechamento Real do Dossiê (Faixa Escura Final — O "FIM" claro e memorável!) */}
          <div
            className="ps-a4-dark-surface"
            style={{
              position: "relative",
              overflow: "hidden",
              background: `linear-gradient(150deg, ${house.envDark} 0%, #070D19 100%)`,
              color: "#FFFFFF",
              padding: "8.5mm 16mm 10mm",
              marginTop: "auto"
            }}
          >
            <OrbitWatermark color="#F5D993" opacity={0.14} />

            <div style={{ position: "relative", zIndex: 2 }}>
              <div style={{ fontSize: "7.4pt", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F5D993", marginBottom: "2.4mm" }}>
                {formatUiTemplate(a4.p9IntentionsPrompt, { year: targetYear, city: displayActiveCity })}
              </div>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    height: "7mm",
                    borderBottom: "0.3mm dashed rgba(255, 255, 255, 0.28)"
                  }}
                />
              ))}

              <div style={{ marginTop: "6mm", display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: "6mm" }}>
                <div>
                  <div className="ps-a4-serif" style={{ fontSize: "22pt", lineHeight: 1.05, color: "#FFFFFF" }}>
                    {formatUiTemplate(a4.p9BonVoyage, { firstName })}
                  </div>
                  <div style={{ fontSize: "9.4pt", color: "rgba(255,255,255,0.82)", marginTop: "1.2mm" }}>
                    {a4.p9CycleBegins} <strong style={{ color: "#F5D993" }}>{displayActiveCity}</strong> {formatUiTemplate(a4.p9OnDate, { date: displayReturnDate })}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "2mm" }}>
                    <SolarMarkSvg color="#F5D993" size={14} />
                    <span style={{ fontSize: "7.8pt", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#F5D993" }}>
                      Protocolo Solar
                    </span>
                  </div>
                  <div className="ps-a4-mono" style={{ fontSize: "7.2pt", color: "rgba(255,255,255,0.68)", marginTop: "0.8mm" }}>
                    {solarHash} · protocolosolar.com.br
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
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
  const { locale, ui } = useLocalizedData();
  const a4 = ui.a4;
  const localizedModalCity = translateCity(docProps.activeCity.city, locale) || docProps.activeCity.city;
  const [mode, setMode] = useState<A4PaperMode>("editorial");
  const deskRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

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

  const handlePrint = () => {
    const dossierWordByLocale: Record<SupportedLocale, string> = {
      pt: "Dossie",
      es: "Dossier",
      en: "Dossier",
      fr: "Dossier",
      it: "Dossier",
    };
    const houseSlug = ui.common.houseWord || "Casa";
    const fileTitle = `Protocolo-Solar-${dossierWordByLocale[locale] || "Dossie"}-${docProps.targetYear}-${docProps.userName}-${houseSlug}-${docProps.house.code}-${localizedModalCity}`;
    triggerSolarA4Print(fileTitle, locale);
  };

  return (
    <>
      <SolarA4PrintPortal>
        <SolarA4Document {...docProps} paperMode={mode} />
      </SolarA4PrintPortal>

      {isOpen && (
        <div
          className="no-print fixed inset-0 z-[140] flex flex-col"
          role="dialog"
          aria-modal="true"
          aria-label={a4.modalAria}
          style={{ backgroundColor: "#14171F" }}
        >
          <div
            className="shrink-0 px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5"
            style={{ backgroundColor: "#0B101B", borderBottom: "1px solid rgba(255,255,255,0.1)" }}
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
                  {formatUiTemplate(a4.modalHeaderTitle, { code: docProps.house.code, city: localizedModalCity })}
                </div>
                <div className="text-[11px] text-white/65 truncate">
                  {formatUiTemplate(a4.modalHeaderSub, { name: docProps.userName })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div
                className="inline-flex rounded-full p-0.5"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}
              >
                <button
                  type="button"
                  onClick={() => setMode("editorial")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: mode === "editorial" ? "#FFFFFF" : "transparent",
                    color: mode === "editorial" ? "#0F1B2E" : "rgba(255,255,255,0.75)"
                  }}
                >
                  <Sparkles className="w-3 h-3 inline mr-1 -mt-0.5" />
                  {a4.modeEditorial}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("economico")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer"
                  style={{
                    backgroundColor: mode === "economico" ? "#FFFFFF" : "transparent",
                    color: mode === "economico" ? "#0F1B2E" : "rgba(255,255,255,0.75)"
                  }}
                >
                  <Check className="w-3 h-3 inline mr-1 -mt-0.5" />
                  {a4.modeEco}
                </button>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="h-10 px-4 sm:px-5 rounded-full font-extrabold text-[12.5px] flex items-center gap-2 cursor-pointer active:scale-[0.98] transition-transform"
                style={{
                  background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                  color: "#0F1B2E",
                  boxShadow: "0 10px 24px -10px rgba(245, 217, 147, 0.55)"
                }}
              >
                <Printer className="w-4 h-4" />
                {a4.printBtn}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={a4.closePreviewAria}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/85 hover:text-white cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div ref={deskRef} className="ps-a4-desk flex-1 overflow-y-auto py-7 px-3 sm:px-6">
            <div className="ps-a4-scale-frame" style={{ height: scaledHeight ? `${scaledHeight + 28}px` : undefined }}>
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
   VERSÃO EDITORIAL A4 (1 PÁGINA) PARA A AUDITORIA GRÁTIS DO PASSADO (FreeAuditV2)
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
  const { locale, ui, focusMatrix } = useLocalizedData();
  const a4 = ui.a4;
  const ax = A4_EXTRA[locale] || A4_EXTRA.pt;
  const [mode, setMode] = useState<A4PaperMode>("editorial");
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [scaledHeight, setScaledHeight] = useState<number | undefined>(undefined);

  const matrixHouse = (focusMatrix as Record<string, any>)[String(house.id)] || {};
  const aff = AFFINITY_MATRIX_V2[house.id] || AFFINITY_MATRIX_V2[1];
  const auditHashTag = locale === "en" || locale === "fr" || locale === "it" ? "AUDIT" : "AUDITORIA";
  const houseHashInitial = locale === "en" ? "H" : locale === "fr" ? "M" : "C";
  const solarHash = `#${auditHashTag}-${pastYear}-${houseHashInitial}${house.code}`;
  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);
  const signDisplay = translateSign(sign, locale) || sign;
  const displayCityShort = translateCity(cityShort || cityDisplay, locale) || cityShort;
  const displayCityFull = translatePlaceDisplay(cityDisplay || cityShort, locale) || displayCityShort;
  const displayBirthCity = birthCity ? translatePlaceDisplay(birthCity, locale) : ax.notInformedDate;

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
      <section className="ps-a4-page ps-a4-page-bleed" style={{ background: "#FFFFFF" }}>
        <div className="ps-a4-page-body" style={{ justifyContent: "space-between" }}>
          {/* Capa superior na cor da Casa */}
          <div
            className="ps-a4-dark-surface"
            style={{
              position: "relative",
              overflow: "hidden",
              background: `linear-gradient(145deg, ${house.envDark} 0%, ${house.env} 100%)`,
              color: "#FFFFFF",
              padding: "12mm 16mm 10mm",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "8mm"
            }}
          >
            <OrbitWatermark color="#F5D993" opacity={0.2} />
            <div style={{ position: "relative", zIndex: 2, flex: 1 }}>
              <div style={{ fontSize: "7.8pt", fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", color: "#F5D993" }}>
                {formatUiTemplate(a4.freeA4Title, { year: pastYear, city: displayCityShort })}
              </div>
              <h1 className="ps-a4-serif" style={{ fontSize: "30pt", lineHeight: 1.02, margin: "2.2mm 0 2mm", color: "#FFFFFF" }}>
                {formatUiTemplate(a4.freeA4HouseLine, { code: house.code, title: house.title })}
              </h1>
              <p style={{ fontSize: "9.8pt", lineHeight: 1.5, margin: 0, color: "rgba(255,255,255,0.92)" }}>
                {house.copy}
              </p>
            </div>
            <img src={houseEnvelopeUrl} alt={formatUiTemplate(ui.dossierCards.signalsMeter.cardAlt, { code: house.code })} style={{ position: "relative", zIndex: 2, height: "32mm", width: "auto", flexShrink: 0 }} />
          </div>

          <div style={{ flex: 1, padding: "9mm 16mm 10mm", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "5mm" }}>
            {/* Dados Pessoais */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "3mm 6mm", paddingBottom: "4mm", borderBottom: "0.35mm solid rgba(15,27,46,0.12)" }}>
              {[
                { k: ax.holderField, v: userName },
                { k: ax.birthField, v: `${formatBirthDatePt(birthDate, locale)} · ${formatBirthTimePt(birthTime, usedApproximateTime, locale)}` },
                { k: a4.freeA4FieldBirthCity, v: displayBirthCity },
                { k: a4.freeA4FieldSunSign, v: sign ? formatUiTemplate(a4.sunTitle, { sign: signDisplay }) : ui.common.solarWord },
                { k: formatUiTemplate(a4.freeA4FieldCityInYear, { year: pastYear }), v: displayCityFull },
                { k: a4.freeA4FieldCode, v: solarHash }
              ].map((r) => (
                <div key={r.k}>
                  <div style={{ fontSize: "6.8pt", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "#64748B" }}>{r.k}</div>
                  <div style={{ fontSize: "9pt", fontWeight: 700, color: "#0F1B2E", marginTop: "0.4mm" }}>{r.v}</div>
                </div>
              ))}
            </div>

            {/* 8 Áreas */}
            <div>
              <div style={{ fontSize: "12pt", fontWeight: 800, color: house.envDark, marginBottom: "3mm" }}>
                {a4.freeA4AreasTitle}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.8mm 6mm" }}>
                {FOCUS_AREA_METADATA.map((area) => {
                  const entry = matrixHouse[area.id];
                  const sc = entry?.match ?? aff[area.id] ?? 80;
                  const areaLabel = ui.common.areaLabels[area.id as keyof typeof ui.common.areaLabels] || area.label;
                  return (
                    <div key={area.id} style={{ paddingBottom: "2.2mm", borderBottom: "0.25mm solid rgba(15,27,46,0.1)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <strong style={{ fontSize: "8.8pt", color: "#0F1B2E" }}>{areaLabel}</strong>
                        <span className="ps-a4-mono" style={{ fontSize: "8.4pt", fontWeight: 800, color: house.env }}>{sc}%</span>
                      </div>
                      <p style={{ fontSize: "7.8pt", lineHeight: 1.4, margin: "0.8mm 0 0", color: "#475569" }}>
                        {interpolateCityCopy(entry?.headline || "", displayCityShort, locale)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Próximo ciclo */}
            <div className="ps-a4-tinted-bg" style={{ background: "#FDF8EE", borderRadius: "3.4mm", padding: "4.4mm 5.4mm", borderLeft: "1.4mm solid #C98C1A" }}>
              <div style={{ fontSize: "9.8pt", fontWeight: 800, color: "#9A620A" }}>
                {formatUiTemplate(a4.freeA4NextTitle, { year: nextYear })}
              </div>
              <p style={{ fontSize: "8.8pt", lineHeight: 1.5, margin: "1.2mm 0 0", color: "#0F1B2E" }}>
                {a4.freeA4NextBody}
              </p>
            </div>
          </div>
        </div>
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
          aria-label={a4.freeA4ModalAria}
          style={{ backgroundColor: "#14171F" }}
        >
          <div className="shrink-0 px-3 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2.5" style={{ backgroundColor: "#0B101B", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: "rgba(245, 217, 147, 0.14)", color: "#F5D993" }}>
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-white truncate">
                  {formatUiTemplate(a4.freeA4ModalTitle, { year: pastYear, code: house.code })}
                </div>
                <div className="text-[11px] text-white/65 truncate">
                  {formatUiTemplate(a4.freeA4ModalSub, { name: userName })}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex rounded-full p-0.5" style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)" }}>
                <button
                  type="button"
                  onClick={() => setMode("editorial")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer"
                  style={{ backgroundColor: mode === "editorial" ? "#FFFFFF" : "transparent", color: mode === "editorial" ? "#0F1B2E" : "rgba(255,255,255,0.75)" }}
                >
                  {a4.modeEditorial}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("economico")}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-bold cursor-pointer"
                  style={{ backgroundColor: mode === "economico" ? "#FFFFFF" : "transparent", color: mode === "economico" ? "#0F1B2E" : "rgba(255,255,255,0.75)" }}
                >
                  {a4.modeEco}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  const auditSlug = locale === "en" || locale === "fr" || locale === "it" ? "Audit" : "Auditoria";
                  const houseSlug = ui.common.houseWord || "Casa";
                  triggerSolarA4Print(
                    `Protocolo-Solar-${auditSlug}-${pastYear}-${userName}-${houseSlug}-${house.code}-${displayCityShort}`,
                    locale
                  );
                }}
                className="h-10 px-4 sm:px-5 rounded-full font-extrabold text-[12.5px] flex items-center gap-2 cursor-pointer"
                style={{ background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)", color: "#0F1B2E" }}
              >
                <Printer className="w-4 h-4" />
                {a4.printBtn}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label={a4.closePreviewAria}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white/85 cursor-pointer"
                style={{ backgroundColor: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="ps-a4-desk flex-1 overflow-y-auto py-7 px-3 sm:px-6">
            <div className="ps-a4-scale-frame" style={{ height: scaledHeight ? `${scaledHeight + 28}px` : undefined }}>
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
