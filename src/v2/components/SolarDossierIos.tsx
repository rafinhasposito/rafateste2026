import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Check,
  Coins,
  Compass,
  Flame,
  Heart,
  KeyRound,
  Lock,
  MapPin,
  Printer,
  ShieldAlert,
  Sparkles,
  Sun
} from "lucide-react";
import type { DefinitiveHouseGuide } from "@/data/definitiveGuides";
import type { HouseV2 } from "../data/housesV2";
import { getEnvelopeDataUrl } from "./envelopeCanvas";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";
import { translateElement, translateSign } from "@/lib/astroI18n";
import CardSwap, { SwapCard } from "./CardSwap";
import SolarExpandingDestinations from "./SolarExpandingDestinations";
import SolarPassportCard from "./SolarPassportCard";
import SolarProjectRoadmap from "./SolarProjectRoadmap";
import SolarDeepLab from "./SolarDeepLab";
import { SolarSignalsMeter } from "./SolarSignalsMeter";
import GooeyNav from "./reactbits/GooeyNav";
import FrameBorder from "./reactbits/FrameBorder";
import BorderGlow from "./reactbits/BorderGlow";
import {
  buildNarrative,
  computeAgeAtYear,
  elementOf,
  parseReturnDatePt,
  realCycleMonths,
  type GenderId,
  type MomentId
} from "../lib/personalize";

export interface DossierPillar {
  id: "essencia" | "metodo" | "alerta";
  num: string;
  tag: string;
  title: string;
  body: string;
  tone: "gold" | "house" | "alert";
}

export interface DossierCityOption {
  tier: string;
  desc: string;
  city: string;
  country: string;
  coords?: string;
  score: number;
  photoUrl?: string;
}

export interface DossierPhaseFallback {
  title: string;
  period: string;
  description: string;
}

interface SolarDossierIosProps {
  house: HouseV2;
  allHouses: HouseV2[];
  numericHouse: number;
  targetYear: string;
  userName: string;
  birthPlace: string;
  birthDate?: string;
  returnDate: string;
  returnTimeUtc: string;
  solarHash: string;
  sunSign: string;
  ascendant: string;
  selectedAreaId: string;
  selectedAreaLabel: string;
  selectedScore: number;
  activeCity: DossierCityOption;
  cityOptions: DossierCityOption[];
  selectedCityIdx: number;
  onSelectCity: (idx: number) => void;
  heroPhotoUrl: string;
  pillars: DossierPillar[];
  dna: { essencia: string; metodo: string; fase: string };
  dynamicTheme: string;
  realLifeSubtitle?: string;
  dynamicSecret: string;
  dynamicMantra: string;
  dynamicPhases: DossierPhaseFallback[];
  dynamicRitualSteps: string[];
  definitiveGuide: DefinitiveHouseGuide | null;
  checkedRituals: number[];
  onToggleRitual: (idx: number) => void;
  checkedSignals?: boolean[];
  onToggleSignal?: (idx: number) => void;
  onPrint: () => void;
  onCopyPassport: () => void;
  isHouseLocked: (houseId: number) => boolean;
  houseCities?: Record<number, { city: string; country?: string; photoUrl?: string }>;
  onSelectHouse: (houseId: number) => void;
}

type DailyTabId = "trabalho" | "dinheiro" | "amor";

const DOSSIER_EXTRA: Record<
  SupportedLocale,
  {
    contrastChoice: string;
    axisShift: string;
    sameAxis: string;
    whenCelebratingIn: string;
    inRealLife: string;
    riskOfSabotage: string;
    blindSpotTitle: string;
    firstStep24h: string;
    gesture: string;
    activatedInCycle: string;
    solarRoute: string;
    activeCheck: string;
    selectBtn: string;
    openWord: string;
    blockedWord: string;
  }
> = {
  pt: {
    contrastChoice: "Contraste da Sua Escolha",
    axisShift: "Virada de Eixo",
    sameAxis: "Mesmo eixo",
    whenCelebratingIn: "Ao celebrar em {city}",
    inRealLife: "Na Vida Real",
    riskOfSabotage: "Risco de Autossabotagem",
    blindSpotTitle: "O Ponto Cego.",
    firstStep24h: "1º Passo · Primeiras 24h",
    gesture: "Gesto",
    activatedInCycle: "✓ Ativado no seu ciclo",
    solarRoute: "Rota Solar",
    activeCheck: "Ativa ✓",
    selectBtn: "Selecionar",
    openWord: "Aberta",
    blockedWord: "Bloqueado"
  },
  es: {
    contrastChoice: "Contraste de Tu Elección",
    axisShift: "Giro de Eje",
    sameAxis: "Mismo eje",
    whenCelebratingIn: "Al celebrar en {city}",
    inRealLife: "En la Vida Real",
    riskOfSabotage: "Riesgo de Autosabotaje",
    blindSpotTitle: "El Punto Ciego.",
    firstStep24h: "1er Paso · Primeras 24h",
    gesture: "Gesto",
    activatedInCycle: "✓ Activado en tu ciclo",
    solarRoute: "Ruta Solar",
    activeCheck: "Activa ✓",
    selectBtn: "Seleccionar",
    openWord: "Abierta",
    blockedWord: "Bloqueado"
  },
  en: {
    contrastChoice: "Your Choice Contrast",
    axisShift: "Axis Shift",
    sameAxis: "Same axis",
    whenCelebratingIn: "When celebrating in {city}",
    inRealLife: "In Real Life",
    riskOfSabotage: "Self-Sabotage Risk",
    blindSpotTitle: "The Blind Spot.",
    firstStep24h: "Step 1 · First 24h",
    gesture: "Step",
    activatedInCycle: "✓ Activated in your cycle",
    solarRoute: "Solar Route",
    activeCheck: "Active ✓",
    selectBtn: "Select",
    openWord: "Open",
    blockedWord: "Locked"
  },
  fr: {
    contrastChoice: "Contraste de Votre Choix",
    axisShift: "Basculer d'Axe",
    sameAxis: "Même axe",
    whenCelebratingIn: "En célébrant à {city}",
    inRealLife: "Dans la Vraie Vie",
    riskOfSabotage: "Risque d'Auto-sabotage",
    blindSpotTitle: "L'Angle Mort.",
    firstStep24h: "Étape 1 · Premières 24h",
    gesture: "Geste",
    activatedInCycle: "✓ Activé dans votre cycle",
    solarRoute: "Route Solaire",
    activeCheck: "Active ✓",
    selectBtn: "Sélectionner",
    openWord: "Ouverte",
    blockedWord: "Verrouillé"
  },
  it: {
    contrastChoice: "Contrasto della Tua Scelta",
    axisShift: "Cambio d'Asse",
    sameAxis: "Stesso asse",
    whenCelebratingIn: "Festeggiando a {city}",
    inRealLife: "Nella Vita Reale",
    riskOfSabotage: "Rischio di Autosabotaggio",
    blindSpotTitle: "Il Punto Cieco.",
    firstStep24h: "1° Passo · Prime 24h",
    gesture: "Gesto",
    activatedInCycle: "✓ Attivato nel tuo ciclo",
    solarRoute: "Rotta Solare",
    activeCheck: "Attiva ✓",
    selectBtn: "Seleziona",
    openWord: "Aperta",
    blockedWord: "Bloccato"
  }
};

const PREFS_KEY = "ps_dossier_personal_prefs";

function RevealOnce({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -40px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{
        opacity: seen ? 1 : 0,
        transform: seen ? "none" : "translateY(14px)",
        transition: `opacity 480ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 520ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`
      }}
    >
      {children}
    </div>
  );
}

/** Coreografia orgânica (skill choreograph): Lead -> linha direcional -> Support em overlap */
function ChoreoBeat({
  eyebrow,
  eyebrowColor,
  title,
  body,
  accent,
  align
}: {
  eyebrow: string;
  eyebrowColor: string;
  title: string;
  body: string;
  accent: string;
  align: "left" | "right" | "center";
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.22 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const origin = align === "left" ? "left center" : align === "right" ? "right center" : "center center";
  const textAlignCls =
    align === "left" ? "text-left pr-4" : align === "right" ? "text-right pl-4" : "text-center px-2";
  const lineMargin = align === "left" ? "mr-auto" : align === "right" ? "ml-auto" : "mx-auto";

  return (
    <div ref={ref} className={textAlignCls}>
      {/* Decoration: fades only */}
      <div
        className="text-[10px] font-extrabold uppercase tracking-[0.2em]"
        style={{
          color: eyebrowColor,
          opacity: seen ? 1 : 0,
          transition: "opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)"
        }}
      >
        {eyebrow}
      </div>

      {/* Lead: moves first, travels furthest */}
      <h3
        className="v2-serif text-[34px] leading-[1.06] mt-1.5 text-[#0B1A33]"
        style={{
          fontFamily: "'Marcellus', Georgia, serif",
          opacity: seen ? 1 : 0,
          transform: seen ? "translateY(0)" : "translateY(22px)",
          transition: "opacity 460ms cubic-bezier(0.22, 1, 0.36, 1) 40ms, transform 540ms cubic-bezier(0.22, 1, 0.36, 1) 40ms"
        }}
      >
        {title}
      </h3>

      {/* Directional horizon line */}
      <div
        aria-hidden="true"
        className={`h-[2px] w-12 rounded-full mt-3 ${lineMargin}`}
        style={{
          backgroundColor: accent,
          transformOrigin: origin,
          transform: seen ? "scaleX(1)" : "scaleX(0)",
          transition: "transform 440ms cubic-bezier(0.22, 1, 0.36, 1) 110ms"
        }}
      />

      {/* Support: follows in organic overlap with smaller travel */}
      <p
        className={`text-[15px] leading-[1.66] mt-3 ${align === "center" ? "max-w-[36ch] mx-auto" : ""}`}
        style={{
          color: "#1E3250",
          opacity: seen ? 1 : 0,
          transform: seen ? "translateY(0)" : "translateY(10px)",
          transition: "opacity 440ms cubic-bezier(0.22, 1, 0.36, 1) 130ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) 130ms"
        }}
      >
        {body}
      </p>
    </div>
  );
}

export const SolarDossierIos: React.FC<SolarDossierIosProps> = ({
  house,
  allHouses,
  numericHouse,
  targetYear,
  userName,
  birthPlace: _birthPlace,
  birthDate,
  returnDate,
  returnTimeUtc,
  solarHash,
  sunSign,
  ascendant,
  selectedAreaId,
  selectedAreaLabel,
  selectedScore,
  activeCity,
  cityOptions,
  selectedCityIdx,
  onSelectCity,
  heroPhotoUrl,
  pillars,
  dynamicTheme,
  realLifeSubtitle: _realLifeSubtitle,
  dynamicSecret,
  dynamicMantra,
  dynamicPhases: _dynamicPhases,
  dynamicRitualSteps,
  definitiveGuide,
  checkedRituals,
  onToggleRitual,
  checkedSignals: controlledSignals,
  onToggleSignal,
  onPrint,
  onCopyPassport,
  isHouseLocked,
  houseCities,
  onSelectHouse
}) => {
  const { locale, ui, fmt } = useV2Ui();
  const ds = ui.dossier;
  const dx = DOSSIER_EXTRA[locale] || DOSSIER_EXTRA.pt;
  const dailyTabOptions = ds.dailyTabs as ReadonlyArray<{ id: DailyTabId; label: string }>;
  const [dailyTab, setDailyTab] = useState<DailyTabId>("trabalho");

  // Sinais de sintonia vivos (sincronizados com o Dossiê A4 quando controlado pelo ResultV2)
  const [internalSignals, setInternalSignals] = useState<boolean[]>([true, false, false]);
  const checkedSignals = controlledSignals ?? internalSignals;
  const toggleSignal = (idx: number) => {
    if (onToggleSignal) {
      onToggleSignal(idx);
      return;
    }
    setInternalSignals((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const [genderId] = useState<GenderId>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      return saved.gender || "neutro";
    } catch {
      return "neutro";
    }
  });
  const [momentId] = useState<MomentId>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      return saved.moment || "carreira";
    } catch {
      return "carreira";
    }
  });

  useEffect(() => {
    setInternalSignals([true, false, false]);
  }, [numericHouse]);

  const firstName = userName.split(" ")[0] || ui.freeAudit.travelerDefault;
  const realAge = useMemo(() => computeAgeAtYear(birthDate, targetYear), [birthDate, targetYear]);
  const cycleMonths = useMemo(
    () => realCycleMonths(parseReturnDatePt(returnDate, targetYear), locale),
    [returnDate, targetYear, locale]
  );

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
        activeCity.city,
        locale
      ),
    [firstName, realAge, sunSign, ascendant, genderId, momentId, numericHouse, selectedAreaId, activeCity.city, locale, ui]
  );

  const sunElement = elementOf(sunSign);
  const sunDisplay = translateSign(sunSign, locale) || sunSign;
  const ascDisplay = translateSign(ascendant, locale) || ascendant;
  const ascElDisplay = translateElement(narrative.ascElement, locale);
  const activeGender = definitiveGuide?.genderProfiles.find((g) => g.id === genderId) || definitiveGuide?.genderProfiles[0];
  const alertBody = activeGender?.alert || pillars[2]?.body || "";

  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house, locale), [house, locale]);
  const houseEnvelopesMap = useMemo(() => {
    const map: Record<number, string> = {};
    allHouses.forEach((h) => {
      map[h.id] = getEnvelopeDataUrl(h, locale);
    });
    return map;
  }, [allHouses, locale]);

  const cardSurfaceStyle: React.CSSProperties = {
    backgroundColor: "#FFFDF9",
    border: "1px solid rgba(255, 255, 255, 0.96)",
    boxShadow: `0 16px 36px -26px ${house.envDark}48, 0 1px 2px rgba(11, 26, 51, 0.05)`
  };

  return (
    <section
      id="solar-ios-dossier"
      className="relative z-20 w-full max-w-[430px] md:max-w-[780px] lg:max-w-[1120px] mx-auto px-5 md:px-8 pt-2 pb-28 md:pb-24 text-left space-y-11 lg:space-y-20"
      style={{ color: "#0B1A33" }}
    >
      {/* =====================================================================
          ATO B · PAINEL CIDADE & O SEGREDO (FRAME BORDER + PARALLAX SCRUBBED NO DESKTOP)
          ===================================================================== */}
      <RevealOnce>
        <div className="rounded-[26px] lg:rounded-[34px] overflow-hidden" style={cardSurfaceStyle}>
          <div className="p-3 lg:p-5 pb-0 lg:pb-0">
            <FrameBorder
              primaryColor={house.env}
              accentColor={house.ticket}
              darkColor={house.envDark}
              borderRadius={22}
            >
              <div className="relative w-full aspect-[16/10] lg:aspect-[21/8] bg-[#0B1A33] overflow-hidden">
                <img
                  src={heroPhotoUrl}
                  alt={activeCity.city}
                  data-desk-parallax-img
                  className="w-full h-full object-cover block will-change-transform"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `linear-gradient(180deg, rgba(6,13,26,0.06) 25%, ${house.envDark}EE 100%)`
                  }}
                />
                <div className="absolute top-3.5 left-3.5">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.14em] text-white"
                    style={{ backgroundColor: "rgba(6, 13, 26, 0.56)", backdropFilter: "blur(10px)" }}
                  >
                    <MapPin className="w-3 h-3" style={{ color: house.ticket }} />
                    {activeCity.city}{activeCity.country ? ` · ${activeCity.country}` : ""}
                  </span>
                </div>
                <div className="absolute bottom-3.5 left-4 right-4 lg:bottom-7 lg:left-8 lg:right-8">
                  <h2
                    className="v2-serif text-[23px] lg:text-[38px] leading-[1.12] text-white"
                    style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                  >
                    {fmt(ds.yourHouseInCity, { code: house.code, city: activeCity.city })}
                  </h2>
                  <div className="text-[10.5px] lg:text-[12px] font-mono text-white/80 mt-1.5 tracking-[0.06em]">
                    {returnDate} · {returnTimeUtc}{activeCity.coords ? ` · ${activeCity.coords}` : ""}
                  </div>
                </div>
              </div>
            </FrameBorder>
          </div>

          <div className="p-5 lg:p-8 space-y-5 lg:space-y-7">
            {/* Choque de Contraste visual: Sem Viagem vs. Destino Ativado */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: house.envDark }}>
                  {dx.contrastChoice}
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-[#0B1A33]/[0.06] text-[#435978]">
                  <Compass className="w-3 h-3" style={{ color: house.env }} />
                  {dx.axisShift}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 border border-dashed border-[#0B1A33]/15 bg-[#0B1A33]/[0.025]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#5B708E]">
                    {ds.ifNoTravelTitle}
                  </span>
                  <span className="text-[9.5px] font-bold text-[#64748B]">{dx.sameAxis}</span>
                </div>
                <p className="text-[13px] leading-[1.52] text-[#435978]">
                  {ds.ifNoTravelBody}
                </p>
              </div>

              <div
                className="relative rounded-2xl p-4 overflow-hidden text-white"
                style={{
                  background: `linear-gradient(145deg, ${house.envDark} 0%, #071226 100%)`,
                  boxShadow: `0 16px 32px -20px ${house.envDark}CC`,
                  border: `1px solid ${house.ticket}66`
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-30 blur-2xl"
                  style={{ backgroundColor: house.ticket }}
                />
                <div className="relative z-10 flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.14em]" style={{ color: house.ticket }}>
                    {fmt(dx.whenCelebratingIn, { city: activeCity.city })}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-[0.1em]"
                    style={{ backgroundColor: `${house.ticket}22`, color: house.ticket, border: `1px solid ${house.ticket}55` }}
                  >
                    {fmt(ds.activeHouseTitle, { code: house.code })}
                  </span>
                </div>
                <p className="relative z-10 text-[13.5px] leading-[1.54] text-white/95">
                  {fmt(ds.activeHouseBodyPrefix, { city: activeCity.city, code: house.code })} {house.cover.toLowerCase()} {ds.activeHouseBodySuffix}
                </p>
              </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              {/* O Tema com filete lateral luminoso */}
              <div className="relative pl-3.5 flex flex-col justify-center">
                <div
                  aria-hidden="true"
                  className="absolute left-0 top-1 bottom-1 w-[3px] rounded-full"
                  style={{ background: `linear-gradient(180deg, ${house.env} 0%, ${house.ticket} 100%)` }}
                />
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: house.env }}>
                  {ds.themeOfYearLabel}
                </div>
                <p className="text-[15.5px] lg:text-[17px] font-medium leading-[1.55] mt-1.5 text-[#0B1A33]">
                  {dynamicTheme}
                </p>
              </div>

              {/* O Segredo em card tátil dourado */}
              <div
                className="relative rounded-2xl p-4 lg:p-5 overflow-hidden"
                style={{
                  background: "linear-gradient(145deg, rgba(245, 217, 147, 0.16) 0%, rgba(255, 253, 249, 0.9) 100%)",
                  border: "1px solid rgba(214, 155, 43, 0.34)"
                }}
              >
                <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#7A5207]">
                  <KeyRound className="w-3.5 h-3.5" />
                  {ds.secretOfYearLabel}
                </div>
                <p className="text-[14.5px] leading-[1.6] mt-1.5 text-[#0B1A33]">
                  {dynamicSecret}
                </p>
              </div>
            </div>

            {definitiveGuide && (
              <div className="pt-3.5 space-y-3" style={{ borderTop: "1px solid rgba(11, 26, 51, 0.08)" }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.15em]" style={{ color: house.envDark }}>
                    {dx.inRealLife}
                  </span>
                </div>

                {/* Mesmo efeito líquido WebGL2 (GooeyNav) usado em Q1 · Q2 · Q3 · Q4 */}
                <div className="flex justify-center">
                  <GooeyNav
                    items={dailyTabOptions.map((t) => ({
                      label: t.label,
                      icon:
                        t.id === "trabalho" ? (
                          <Briefcase className="w-3 h-3" />
                        ) : t.id === "dinheiro" ? (
                          <Coins className="w-3 h-3" />
                        ) : (
                          <Heart className="w-3 h-3" />
                        )
                    }))}
                    activeIndex={Math.max(
                      0,
                      dailyTabOptions.findIndex((t) => t.id === dailyTab)
                    )}
                    onChange={(idx) => setDailyTab(dailyTabOptions[idx]?.id || "trabalho")}
                    theme="light"
                    color={house.envDark}
                    activeTextColor="#FFFDF9"
                    colors={[house.env, "#E6A94C", house.envDark]}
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
                    key={dailyTab}
                    initial={{ opacity: 0, y: 6, filter: "blur(3px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    exit={{ opacity: 0, y: -4, filter: "blur(3px)" }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-2xl p-3.5 bg-[#0B1A33]/[0.03] border border-[#0B1A33]/[0.07]"
                  >
                    <p className="text-[14px] leading-[1.6]" style={{ color: "#243A59" }}>
                      {definitiveGuide.dailyLife[dailyTab]}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </RevealOnce>

      {/* =====================================================================
          ATO C · NARRATIVA COREOGRAFADA ORIGINAL NO MOBILE (<1024px) + 3 CARDS BORDERGLOW NO WEB (>=1024px)
          ===================================================================== */}
      <div className="py-4 space-y-12 lg:hidden">
        <ChoreoBeat
          eyebrow={fmt(ds.dnaEssenceEyebrow, { area: selectedAreaLabel })}
          eyebrowColor={house.env}
          title={
            !sunSign || sunSign.toLowerCase() === "solar"
              ? ds.dnaSunFallback
              : fmt(ds.dnaSunTitle, { sign: sunDisplay })
          }
          body={narrative.essencia.body}
          accent={house.env}
          align="left"
        />
        <ChoreoBeat
          eyebrow={fmt(ds.dnaMethodEyebrow, { element: ascElDisplay })}
          eyebrowColor={house.envDark}
          title={
            !ascendant || ascendant.toLowerCase().includes("mapa")
              ? ds.dnaAscFallback
              : fmt(ds.dnaAscTitle, { asc: ascDisplay })
          }
          body={narrative.metodo.body}
          accent={house.envDark}
          align="right"
        />
        <ChoreoBeat
          eyebrow={fmt(ds.dnaPhaseEyebrow, { age: realAge })}
          eyebrowColor="#9E6E14"
          title={`${narrative.phase}.`}
          body={narrative.fase.body}
          accent="#D69B2B"
          align="center"
        />
      </div>

      <RevealOnce>
        <div className="hidden lg:block space-y-9">
          <div className="text-center max-w-[700px] mx-auto px-1">
            <div
              className="text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.24em] mb-2"
              style={{ color: house.envDark }}
            >
              {ds.dnaEyebrow}
            </div>
            <h2
              className="v2-serif text-[30px] lg:text-[46px] leading-[1.08] tracking-[-0.025em] text-[#0B1A33]"
              style={{ fontFamily: "'Marcellus', Georgia, serif" }}
            >
              {ds.dnaTitle}
            </h2>
            <p className="text-[13.5px] lg:text-[16px] text-[#1E3250]/80 mt-2 leading-[1.6]">
              {ds.dnaSubPrefix}{" "}
              <strong className="text-[#0B1A33]">{activeCity.city}</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
            {(() => {
              const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
              const cleanSunTitle =
                !sunSign || sunSign.toLowerCase() === "solar"
                  ? ds.dnaSunFallback
                  : fmt(ds.dnaSunTitle, { sign: sunDisplay });
              const cleanAscTitle =
                !ascendant || ascendant.toLowerCase().includes("mapa")
                  ? ds.dnaAscFallback
                  : fmt(ds.dnaAscTitle, { asc: ascDisplay });
              const dnaCards = [
                {
                  key: "essencia",
                  num: "01",
                  eyebrow: ds.dnaCardEssence,
                  pill: selectedAreaLabel,
                  title: cleanSunTitle,
                  body: cap(narrative.essencia.body),
                  accent: house.env,
                  glow: "212 90 66",
                  colors: [house.env, house.ticket, "#60A5FA"],
                  Icon: Sun
                },
                {
                  key: "metodo",
                  num: "02",
                  eyebrow: ds.dnaCardMethod,
                  pill: ascElDisplay,
                  title: cleanAscTitle,
                  body: cap(narrative.metodo.body),
                  accent: house.envDark,
                  glow: "198 85 62",
                  colors: [house.envDark, house.env, "#93C5FD"],
                  Icon: Compass
                },
                {
                  key: "fase",
                  num: "03",
                  eyebrow: ds.dnaCardPhase,
                  pill: fmt(ui.common.ageYearsCap, { age: realAge }),
                  title: `${narrative.phase}.`,
                  body: cap(narrative.fase.body),
                  accent: "#D69B2B",
                  glow: "42 92 66",
                  colors: ["#F5D993", "#D69B2B", house.env],
                  Icon: Sparkles
                }
              ];

              return dnaCards.map((card) => {
                const CardIcon = card.Icon;
                return (
                  <div key={card.key} data-desk-stagger data-desk-tilt="4.2" className="h-full">
                  <BorderGlow
                    backgroundColor="#091324"
                    glowColor={card.glow}
                    colors={card.colors}
                    borderRadius={28}
                    glowRadius={34}
                    glowIntensity={0.85}
                    className="h-full"
                  >
                    <div
                      className="h-full p-6 lg:p-8 flex flex-col justify-between text-left relative overflow-hidden rounded-[28px]"
                      style={{
                        background:
                          card.key === "fase"
                            ? "radial-gradient(ellipse at 85% 0%, rgba(214,155,43,0.2) 0%, #091324 62%)"
                            : `radial-gradient(ellipse at 85% 0%, ${card.accent}35 0%, #091324 64%)`
                      }}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <span
                            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                            style={{
                              backgroundColor: "rgba(255,255,255,0.06)",
                              border: `1px solid ${card.accent}66`,
                              color: card.key === "fase" ? "#F5D993" : "#93C5FD"
                            }}
                          >
                            <CardIcon className="w-5 h-5" />
                          </span>

                          <span
                            className="px-3 py-1 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.16em]"
                            style={{
                              backgroundColor: "rgba(255,255,255,0.05)",
                              border: "1px solid rgba(255,255,255,0.12)",
                              color: card.key === "fase" ? "#F5D993" : "rgba(255,255,255,0.8)"
                            }}
                          >
                            {card.num} · {card.eyebrow}
                          </span>
                        </div>

                        <h3
                          className="v2-serif text-[28px] lg:text-[31px] leading-[1.1] text-white"
                          style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                        >
                          {card.title}
                        </h3>

                        <div
                          aria-hidden="true"
                          className="h-[2px] w-12 rounded-full mt-4 mb-4"
                          style={{
                            background: `linear-gradient(90deg, ${card.accent}, transparent)`
                          }}
                        />

                        <p className="text-[14.5px] lg:text-[15.5px] leading-[1.68] text-white/80">
                          {card.body}
                        </p>
                      </div>

                      <div className="mt-7 pt-4 border-t border-white/10 flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.14em] text-white/60">
                        <span>{card.pill}</span>
                        <span style={{ color: card.key === "fase" ? "#F5D993" : "#93C5FD" }}>
                          {ui.common.houseWord} {house.code}
                        </span>
                      </div>
                    </div>
                  </BorderGlow>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </RevealOnce>

      {/* =====================================================================
          ATO A · SINAIS DE SINTONIA INTERATIVOS (COMPONENTE CANÔNICO COMPARTILHADO)
          ===================================================================== */}
      <RevealOnce>
        <SolarSignalsMeter
          houseCode={house.code}
          houseCover={house.cover}
          accent={house.env}
          accentDark={house.envDark}
          bg1={house.bg1}
          bg2={house.bg2}
          signals={house.signals}
          envelopeUrl={houseEnvelopeUrl}
          checkedSignals={checkedSignals}
          onToggleSignal={toggleSignal}
          fullMatchMessage={fmt(ds.signalsFullMatch, { city: activeCity.city })}
        />
      </RevealOnce>

      {/* =====================================================================
          ATO D & E · O PONTO CEGO + O MANTRA DE ATIVAÇÃO (RAIL 1120PX + SPOTLIGHT SCRUBBED)
          ===================================================================== */}
      <RevealOnce>
        <div className="space-y-6 lg:space-y-10">
          {alertBody && (
            <div data-desk-spotlight-reveal>
            <BorderGlow
              backgroundColor="#070C17"
              glowColor="348 86 64"
              colors={["#FB7185", "#E11D48", "#F5D993"]}
              borderRadius={30}
              glowRadius={36}
              glowIntensity={0.85}
            >
              <div
                className="rounded-[30px] px-6 py-8 lg:px-14 lg:py-14 text-center flex flex-col items-center"
                style={{
                  background: "radial-gradient(ellipse at 50% 0%, rgba(225,29,72,0.16) 0%, #09101E 56%, #050811 100%)"
                }}
              >
                <div className="max-w-[58ch] mx-auto">
                  <span
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[9.5px] lg:text-[10.5px] font-extrabold uppercase tracking-[0.2em]"
                    style={{
                      backgroundColor: "rgba(225, 29, 72, 0.14)",
                      border: "1px solid rgba(225, 29, 72, 0.35)",
                      color: "#FB7185"
                    }}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FB7185]" />
                    {dx.riskOfSabotage}
                  </span>

                  <h3
                    className="v2-serif text-[32px] lg:text-[46px] leading-[1.08] text-white mt-4"
                    style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                  >
                    {dx.blindSpotTitle}
                  </h3>

                  <p className="text-[14.5px] lg:text-[17px] leading-[1.68] text-white/80 mt-4">
                    {alertBody}
                  </p>
                </div>

                {definitiveGuide?.shieldProtocol?.[0] && (
                  <div
                    className="mt-7 w-full max-w-[660px] rounded-2xl p-4 lg:p-6 text-left"
                    style={{
                      backgroundColor: "rgba(255, 255, 255, 0.035)",
                      border: "1px solid rgba(251, 113, 133, 0.25)"
                    }}
                  >
                    <div className="flex items-center gap-1.5 text-[9.5px] lg:text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#FB7185] mb-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      {ds.defenseLabel}
                    </div>
                    <p className="text-[13.5px] lg:text-[15.5px] italic leading-[1.6] text-white/90">
                      “{definitiveGuide.shieldProtocol[0].text}”
                    </p>
                  </div>
                )}
              </div>
            </BorderGlow>
            </div>
          )}

          <div data-desk-spotlight-reveal>
          <BorderGlow
            backgroundColor="#08111F"
            glowColor="212 92 68"
            colors={["#7EB2F8", house.env, "#F5D993"]}
            borderRadius={30}
            glowRadius={40}
            glowIntensity={0.9}
          >
            <div
              className="rounded-[30px] px-6 py-10 lg:px-16 lg:py-16 text-center flex flex-col items-center justify-center"
              style={{
                background: "radial-gradient(ellipse at 50% 0%, #172C47 0%, #0C1728 56%, #060D17 100%)"
              }}
            >
              <span
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[9.5px] lg:text-[10.5px] font-bold uppercase tracking-[0.22em]"
                style={{
                  backgroundColor: "rgba(255, 255, 255, 0.05)",
                  border: "1px solid rgba(125, 179, 255, 0.3)",
                  color: "#7EB2F8"
                }}
              >
                <Sparkles className="w-3 h-3" />
                {fmt(ds.mantraLabel, { code: house.code })}
              </span>
              <blockquote
                className="v2-serif mt-6 max-w-[26ch] mx-auto tracking-[-0.02em] leading-[1.16]"
                style={{
                  fontFamily: "'Marcellus', Georgia, serif",
                  fontSize: "clamp(26px, 3.6vw, 44px)",
                  backgroundImage: "linear-gradient(125deg, #FFFFFF 0%, #FFFFFF 38%, #8FC0FF 72%, #5294FF 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent"
                }}
              >
                “{dynamicMantra}”
              </blockquote>
            </div>
          </BorderGlow>
          </div>
        </div>
      </RevealOnce>

      {/* =====================================================================
          ATO F · 1º RITUAL 24H NA CIDADE → 2º PLANO DOS PRÓXIMOS 12 MESES (RAIL 1120PX)
          ===================================================================== */}
      <RevealOnce>
        <div className="space-y-5 lg:space-y-9">
          {/* 1º Passo: Ritual 24h na cidade em cartão claro solar (quebra o escuro do Mantra + check positivo sem riscado!) */}
          <div className="rounded-[26px] overflow-hidden" style={cardSurfaceStyle}>
            <div className="p-5 lg:p-8">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em]" style={{ color: house.envDark }}>
                  <Flame className="w-3.5 h-3.5" style={{ color: house.env }} />
                  {dx.firstStep24h}
                </span>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold"
                  style={{
                    backgroundColor: checkedRituals.length === dynamicRitualSteps.length ? "#FFF3CC" : "rgba(11, 26, 51, 0.06)",
                    color: checkedRituals.length === dynamicRitualSteps.length ? "#7A5207" : "#0B1A33"
                  }}
                >
                  {checkedRituals.length}/{dynamicRitualSteps.length}
                </span>
              </div>

              <h3
                className="v2-serif text-[23px] leading-[1.15] text-[#0B1A33]"
                style={{ fontFamily: "'Marcellus', Georgia, serif" }}
              >
                {fmt(ds.ritualTitle, { city: activeCity.city })}
              </h3>
              <p className="text-[12.5px] text-[#5B708E] mt-1 leading-[1.5]">
                {fmt(ds.ritualSub, { city: activeCity.city })}
              </p>

              <div className="mt-4 lg:mt-6 space-y-2.5 lg:space-y-0 lg:grid lg:grid-cols-3 lg:gap-4">
                {dynamicRitualSteps.map((step, idx) => {
                  const done = checkedRituals.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-desk-stagger
                      data-desk-tilt="3"
                      onClick={() => onToggleRitual(idx)}
                      className="w-full p-3.5 lg:p-5 rounded-2xl flex items-start lg:flex-col lg:justify-between gap-3 text-left cursor-pointer transition-all active:scale-[0.99] lg:h-full"
                      style={{
                        backgroundColor: done ? "rgba(245, 217, 147, 0.22)" : "#FFFFFF",
                        border: `1.5px solid ${done ? "#D69B2B" : "rgba(11, 26, 51, 0.09)"}`,
                        boxShadow: done ? "0 8px 18px -12px rgba(214, 155, 43, 0.45)" : "0 4px 12px -10px rgba(11, 26, 51, 0.1)"
                      }}
                    >
                      <div className="lg:flex lg:items-center lg:justify-between lg:w-full shrink-0">
                        <span
                          className="mt-0.5 lg:mt-0 w-5 h-5 lg:w-6 lg:h-6 rounded-full flex items-center justify-center shrink-0 transition-colors"
                          style={{
                            backgroundColor: done ? "#15803D" : "transparent",
                            border: done ? "1px solid #15803D" : "1.5px solid rgba(11, 26, 51, 0.28)",
                            color: "#FFFFFF"
                          }}
                        >
                          {done && <Check className="w-3 h-3 stroke-[3]" />}
                        </span>
                        <span className="hidden lg:inline-block text-[10px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#5B708E]">
                          {dx.gesture} 0{idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 lg:w-full">
                        <span className={`text-[13.5px] lg:text-[14px] leading-[1.52] block ${done ? "font-semibold text-[#0B1A33]" : "text-[#243A59]"}`}>
                          {step}
                        </span>
                        {done && (
                          <span className="inline-block mt-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#15803D]">
                            {dx.activatedInCycle}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 2º Passo: Projeto de Execução em 4 Marcos Trimestrais (todas as 12 Casas!) */}
          <SolarProjectRoadmap
            houseId={numericHouse}
            city={activeCity.city}
            env={house.env}
            envDark={house.envDark}
            sunSign={sunSign}
            sunElement={sunElement}
            selectedAreaId={selectedAreaId}
            selectedAreaLabel={selectedAreaLabel}
            cycleMonths={cycleMonths}
            definitiveGuide={definitiveGuide}
          />

          {/* Guia Definitivo Gamificado (Pasta + Arquétipos + Radar + Escudo) */}
          {definitiveGuide && (
            <SolarDeepLab
              guide={definitiveGuide}
              genderProfile={activeGender}
              houseCode={house.code}
              cityName={activeCity.city}
              env={house.env}
              envDark={house.envDark}
            />
          )}
        </div>
      </RevealOnce>

      {/* =====================================================================
          ATO G · CAPA OFICIAL EXCLUSIVA PARA IMPRESSÃO / PDF (OCULTA NA TELA)
          ===================================================================== */}
      <div className="hidden print:block">
        <SolarPassportCard
          env={house.env}
          envDark={house.envDark}
          ticket={house.ticket}
          houseCode={house.code}
          city={activeCity.city}
          country={activeCity.country || dx.solarRoute}
          score={selectedScore}
          photoUrl={heroPhotoUrl}
          userName={userName}
          selectedAreaLabel={selectedAreaLabel}
          returnDate={returnDate}
          sunSign={sunSign}
          ascendant={ascendant}
          solarHash={solarHash}
          targetYear={targetYear}
          mantra={dynamicMantra}
          onPrint={onPrint}
          onCopyPassport={onCopyPassport}
        />
      </div>

      {/* =====================================================================
          ATO H · ROTAS ALTERNATIVAS: EXPANDING GRID NO DESKTOP + CARDSWAP NO MOBILE
          ===================================================================== */}
      {cityOptions.length > 1 && (
        <RevealOnce>
          {/* DESKTOP: Expanding Grid panorâmico com todas as cidades lado a lado */}
          <SolarExpandingDestinations
            house={house}
            eyebrow={fmt(ds.otherRoutesEyebrow, { code: house.code })}
            title={ds.otherRoutesTitle}
            subtitle={fmt(ds.otherRoutesSub, { code: house.code })}
            cityOptions={cityOptions}
            selectedCityIdx={selectedCityIdx}
            heroPhotoUrl={heroPhotoUrl}
            activeLabel={dx.activeCheck}
            selectLabel={dx.selectBtn}
            onSelectCity={onSelectCity}
          />

          {/* MOBILE (preservado): CardSwap 3D + pílulas diretas */}
          <div className="grid grid-cols-1 gap-6 items-center lg:hidden">
            <div className="px-1 space-y-4">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: house.envDark }}>
                  {fmt(ds.otherRoutesEyebrow, { code: house.code })}
                </div>
                <h2
                  className="v2-serif text-[24px] leading-[1.08] mt-1 text-[#0B1A33]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  {ds.otherRoutesTitle}
                </h2>
              </div>
            </div>

            <div>
              <div className="h-[310px] w-full flex items-center justify-center overflow-visible">
                <CardSwap
                  width={286}
                  height={210}
                  cardDistance={24}
                  verticalDistance={22}
                  depth={52}
                  skewAmount={3}
                  visibleCards={Math.min(3, cityOptions.length)}
                  autoplay={false}
                  theme="dark"
                  onCardClick={(idx) => onSelectCity(idx)}
                >
                  {cityOptions.map((opt, idx) => {
                    const active = idx === Math.min(selectedCityIdx, cityOptions.length - 1);
                    return (
                      <SwapCard key={`${opt.tier}-${opt.city}`}>
                        <div className="relative w-full h-full overflow-hidden">
                          <img
                            src={opt.photoUrl || heroPhotoUrl}
                            alt={opt.city}
                            className="absolute inset-0 w-full h-full object-cover"
                            draggable={false}
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0"
                            style={{
                              background: "linear-gradient(180deg, rgba(6,13,26,0.14) 0%, rgba(6,13,26,0.88) 100%)"
                            }}
                          />
                          <div className="relative z-10 h-full p-4 flex flex-col justify-between text-left">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="px-2.5 py-0.5 rounded-full text-[9.5px] font-extrabold uppercase tracking-[0.14em]"
                                style={{
                                  backgroundColor: active ? house.ticket : "rgba(255,253,249,0.22)",
                                  color: active ? "#0B1A33" : "#FFFDF9",
                                  backdropFilter: "blur(8px)"
                                }}
                              >
                                {opt.tier}
                              </span>
                              <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-black/45 text-white">
                                ★ {opt.score}%
                              </span>
                            </div>

                            <div className="flex items-end justify-between gap-2">
                              <div className="min-w-0">
                                <div
                                  className="v2-serif text-[25px] leading-tight text-white truncate"
                                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                                >
                                  {opt.city}
                                </div>
                                <div className="text-[11.5px] text-white/80 truncate">
                                  {opt.country || opt.desc}
                                </div>
                              </div>
                              <span
                                className="px-3 py-1.5 rounded-full text-[10.5px] font-bold shrink-0"
                                style={{
                                  backgroundColor: active ? house.ticket : "rgba(255,255,255,0.92)",
                                  color: "#0B1A33"
                                }}
                              >
                                {active ? dx.activeCheck : dx.selectBtn}
                              </span>
                            </div>
                          </div>
                        </div>
                      </SwapCard>
                    );
                  })}
                </CardSwap>
              </div>

              {/* Pílulas diretas mobile abaixo do deck */}
              <div className="flex lg:hidden items-center justify-center gap-2 mt-1 flex-wrap">
                {cityOptions.map((opt, idx) => {
                  const active = idx === Math.min(selectedCityIdx, cityOptions.length - 1);
                  return (
                    <button
                      key={`pill-${opt.city}`}
                      type="button"
                      onClick={() => onSelectCity(idx)}
                      className="px-3 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer active:scale-[0.97]"
                      style={{
                        backgroundColor: active ? house.env : "rgba(255,253,249,0.85)",
                        color: active ? "#FFFDF9" : "#0B1A33",
                        border: active ? `1px solid ${house.env}` : "1px solid rgba(255,255,255,0.9)"
                      }}
                    >
                      {opt.city} · {opt.score}%
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </RevealOnce>
      )}

      {/* Incentivo inteligente: testar qualquer cidade que caiba no plano / perto de casa */}
      <RevealOnce>
        <div
          className="rounded-[24px] p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
          style={{
            background: "rgba(255, 253, 249, 0.92)",
            border: "1px solid rgba(16, 22, 34, 0.09)",
            boxShadow: "0 14px 32px -20px rgba(16, 22, 34, 0.16)"
          }}
        >
          <div className="min-w-0">
            <div className="text-[10.5px] font-extrabold uppercase tracking-[0.16em]" style={{ color: "#9A7214" }}>
              ✦ {locale === "en" ? "YOUR OWN ITINERARY" : locale === "es" ? "TU PROPIA RUTA" : locale === "fr" ? "VOTRE ITINÉRAIRE" : locale === "it" ? "IL TUO ITINERARIO" : "NA CIDADE QUE CABE NO SEU PLANO"}
            </div>
            <p className="text-[14px] md:text-[15px] font-bold mt-1 leading-snug" style={{ color: "#0B1A33" }}>
              {locale === "en"
                ? "Want to celebrate closer to home or test a city you can actually travel to?"
                : locale === "es"
                  ? "¿Prefieres viajar cerca de casa o probar una ciudad a la que realmente puedes ir?"
                  : locale === "fr"
                    ? "Vous préférez voyager près de chez vous ou tester une ville accessible ?"
                    : locale === "it"
                      ? "Preferisci festeggiare vicino casa o testare una città che puoi davvero raggiungere?"
                      : "Prefere viajar para perto de casa ou testar uma cidade onde você realmente pode ir?"}
            </p>
          </div>
          <Link
            to="/consultar?mode=city"
            className="shrink-0 inline-flex items-center justify-center gap-2 px-5 min-h-[46px] rounded-full text-[13px] font-extrabold no-underline transition-transform active:scale-[0.97]"
            style={{
              background: "linear-gradient(135deg, #F7C766 0%, #E8A528 54%, #C98212 100%)",
              color: "#101622",
              border: "1px solid rgba(154, 100, 12, 0.34)",
              boxShadow: "0 10px 22px -10px rgba(201, 130, 18, 0.48)"
            }}
          >
            <span>
              {locale === "en"
                ? "Test my own city →"
                : locale === "es"
                  ? "Probar mi ciudad →"
                  : locale === "fr"
                    ? "Tester ma ville →"
                    : locale === "it"
                      ? "Testare la mia città →"
                      : "Testar a cidade que eu posso ir →"}
            </span>
          </Link>
        </div>
      </RevealOnce>

      {/* =====================================================================
          ATO I · VISÃO 360º · EXPANDA O SEU MAPA (CONVITE AO DESBLOQUEIO DAS 12 CASAS)
          ===================================================================== */}
      <RevealOnce>
        <div>
          <div className="px-1 mb-4">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: house.envDark }}>
              {ds.vision360Eyebrow}
            </div>
            <h2
              className="v2-serif text-[28px] leading-[1.08] mt-1 text-[#0B1A33]"
              style={{ fontFamily: "'Marcellus', Georgia, serif" }}
            >
              {ds.vision360Title}
            </h2>
            <p className="text-[13.5px] leading-[1.55] mt-1.5" style={{ color: "#243A59" }}>
              {allHouses.every((h) => !isHouseLocked(h.id))
                ? ds.vision360SubAllOpen
                : fmt(ds.vision360SubLocked, { code: house.code, city: activeCity.city })}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 md:gap-3">
            {allHouses.map((h) => {
              const locked = isHouseLocked(h.id);
              const current = h.id === numericHouse;
              const envImg = houseEnvelopesMap[h.id];
              const tileCity = houseCities?.[h.id];
              const tilePhoto = current ? heroPhotoUrl : tileCity?.photoUrl;
              return (
                <button
                  key={`grid-h-${h.id}`}
                  type="button"
                  data-desk-stagger
                  data-desk-tilt="3.5"
                  onClick={() => onSelectHouse(h.id)}
                  className="rounded-[22px] p-3.5 flex flex-col justify-between text-left cursor-pointer active:scale-[0.98] transition-transform relative overflow-hidden min-h-[168px]"
                  style={
                    current
                      ? {
                          backgroundColor: "#060D1A",
                          border: `2px solid ${house.ticket}`,
                          boxShadow: `0 18px 34px -16px ${house.envDark}`
                        }
                      : locked
                        ? {
                            background: "linear-gradient(160deg, #0D1729 0%, #070D19 100%)",
                            border: "1px solid rgba(255, 255, 255, 0.08)",
                            boxShadow: "0 12px 24px -18px rgba(6, 13, 26, 0.55)"
                          }
                        : {
                            background: `linear-gradient(155deg, ${h.env} 0%, ${h.envDark} 100%)`,
                            border: "1px solid rgba(255, 255, 255, 0.22)",
                            boxShadow: `0 14px 28px -18px ${h.envDark}`
                          }
                  }
                >
                  {/* Casas desbloqueadas mostram a foto real da cidade ao fundo */}
                  {!locked && tilePhoto && (
                    <>
                      <img
                        src={tilePhoto}
                        alt={tileCity?.city || h.title}
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                        className={`absolute inset-0 w-full h-full object-cover ${current ? "opacity-55" : "opacity-42"}`}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0"
                        style={{
                          background: current
                            ? "linear-gradient(180deg, rgba(6,13,26,0.22) 0%, rgba(6,13,26,0.92) 100%)"
                            : `linear-gradient(180deg, ${h.envDark}66 0%, ${h.envDark}F2 100%)`
                        }}
                      />
                    </>
                  )}

                  {/* Topo: Casa + Nome da Cidade (ou Cadeado) */}
                  <div className="relative z-10 flex items-center justify-between gap-1 w-full">
                    <span
                      className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] shrink-0"
                      style={{ color: current ? house.ticket : locked ? "rgba(255,255,255,0.45)" : "#F5D993" }}
                    >
                      {ui.common.houseWord} {h.code}
                    </span>
                    {locked ? (
                      <span className="w-6 h-6 rounded-full flex items-center justify-center bg-white/[0.06] text-white/45 shrink-0">
                        <Lock className="w-3 h-3" />
                      </span>
                    ) : (
                      <span
                        className="px-2 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase truncate max-w-[92px]"
                        style={{
                          backgroundColor: current ? house.ticket : "rgba(6, 13, 26, 0.55)",
                          color: current ? "#0B1A33" : "#FFFDF9",
                          border: current ? "none" : "1px solid rgba(255,255,255,0.22)"
                        }}
                      >
                        {current ? activeCity.city : tileCity?.city || dx.openWord}
                      </span>
                    )}
                  </div>

                  {/* Mini-envelope nas bloqueadas */}
                  {locked && (
                    <div className="relative z-10 my-1.5 flex justify-end">
                      <img
                        src={envImg}
                        alt=""
                        className="h-11 w-auto object-contain"
                        style={{
                          opacity: 0.35,
                          filter: "grayscale(0.4)"
                        }}
                      />
                    </div>
                  )}

                  {/* Dimensão + Convite */}
                  <div className="relative z-10 mt-auto">
                    <div
                      className="v2-serif text-[16px] leading-[1.18] text-white"
                      style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                    >
                      {h.title.split("&")[0].trim()}
                    </div>
                    <div
                      className="mt-2 pt-2 flex items-center justify-between text-[9.5px] font-bold uppercase tracking-[0.12em]"
                      style={{
                        borderTop: "1px solid rgba(255,255,255,0.12)",
                        color: current ? house.ticket : locked ? "rgba(255,255,255,0.48)" : "rgba(255,255,255,0.88)"
                      }}
                    >
                      <span>{locked ? ds.statusRestricted : current ? ds.statusActiveRoute : ds.statusSeeRoute}</span>
                      <span>{locked ? dx.blockedWord : "→"}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* CTA de conversão incentivando abrir as outras Casas */}
          {allHouses.some((h) => isHouseLocked(h.id)) && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                data-desk-magnetic
                onClick={() => {
                  const firstLocked = allHouses.find((h) => isHouseLocked(h.id));
                  if (firstLocked) onSelectHouse(firstLocked.id);
                }}
                className="w-full sm:w-auto sm:min-w-[340px] sm:px-10 h-12 rounded-full text-[13px] font-extrabold tracking-[0.02em] cursor-pointer active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                style={{
                  background: "linear-gradient(90deg, #F5D993 0%, #E6A94C 100%)",
                  color: "#0B1A33",
                  boxShadow: "0 14px 30px -12px rgba(214, 155, 43, 0.7)"
                }}
              >
                {ds.unlockAll12Cta}
              </button>
            </div>
          )}
        </div>
      </RevealOnce>

      {/* =====================================================================
          FECHAMENTO OFICIAL · SALVAR / IMPRIMIR DOSSIÊ A4 COM DESTAQUE SPECULAR
          ===================================================================== */}
      <RevealOnce>
        {(() => {
          const printFinale = {
            pt: {
              eyebrow: "✦ VERSÃO OFICIAL PARA GUARDAR",
              title: "Leve seu Dossiê A4 com você o ano inteiro",
              sub: `${activeCity.city} · Casa ${house.code} · Ciclo ${targetYear} — pronto para salvar em PDF ou imprimir em alta definição.`
            },
            es: {
              eyebrow: "✦ VERSIÓN OFICIAL PARA GUARDAR",
              title: "Lleva tu Dosier A4 contigo todo el año",
              sub: `${activeCity.city} · Casa ${house.code} · Ciclo ${targetYear} — listo para guardar en PDF o imprimir.`
            },
            en: {
              eyebrow: "✦ OFFICIAL KEEPSAKE EDITION",
              title: "Keep your A4 Solar Dossier with you all year",
              sub: `${activeCity.city} · House ${house.code} · Cycle ${targetYear} — ready to save as PDF or print in high resolution.`
            },
            fr: {
              eyebrow: "✦ ÉDITION OFFICIELLE À CONSERVER",
              title: "Gardez votre Dossier A4 toute l'année",
              sub: `${activeCity.city} · Maison ${house.code} · Cycle ${targetYear} — prêt à enregistrer en PDF ou imprimer.`
            },
            it: {
              eyebrow: "✦ EDIZIONE UFFICIALE DA CONSERVARE",
              title: "Porta il tuo Dossier A4 con te tutto l'anno",
              sub: `${activeCity.city} · Casa ${house.code} · Ciclo ${targetYear} — pronto da salvare in PDF o stampare.`
            }
          }[locale] || {
            eyebrow: "✦ VERSÃO OFICIAL PARA GUARDAR",
            title: "Leve seu Dossiê A4 com você o ano inteiro",
            sub: `${activeCity.city} · Casa ${house.code} · Ciclo ${targetYear} — pronto para salvar em PDF ou imprimir em alta definição.`
          };

          return (
            <div
              className="no-print relative overflow-hidden rounded-[28px] lg:rounded-[34px] p-6 sm:p-9 lg:p-11 text-center"
              style={{
                background: `linear-gradient(145deg, #0B101B 0%, ${house.envDark} 100%)`,
                border: "1px solid rgba(245, 217, 147, 0.34)",
                boxShadow: "0 28px 64px -26px rgba(11, 16, 27, 0.52)"
              }}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[360px] h-[220px] rounded-full blur-3xl opacity-35"
                style={{ background: "radial-gradient(circle, #F5D993 0%, transparent 72%)" }}
              />
              <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-3.5">
                <span
                  className="inline-flex items-center px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-[0.18em]"
                  style={{
                    background: "rgba(245, 217, 147, 0.14)",
                    border: "1px solid rgba(245, 217, 147, 0.34)",
                    color: "#F5D993"
                  }}
                >
                  {printFinale.eyebrow}
                </span>
                <h2
                  className="v2-serif text-[24px] sm:text-[32px] leading-[1.1] text-[#FFFDF9]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  {printFinale.title}
                </h2>
                <p className="text-[13.5px] sm:text-[15px] leading-[1.55] text-[#FFF8E6]/80 max-w-[48ch]">
                  {printFinale.sub}
                </p>
                <div className="pt-2 w-full sm:w-auto">
                  <button
                    type="button"
                    data-desk-magnetic
                    onClick={onPrint}
                    className="v2-specular-btn v2-specular-gold w-full sm:w-auto sm:min-w-[320px] inline-flex items-center justify-center gap-2.5 cursor-pointer"
                    style={{ height: 54, padding: "0 30px", fontSize: 14.5 }}
                  >
                    <Printer className="w-4 h-4 shrink-0" />
                    <span>{ds.printA4Action}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </RevealOnce>
    </section>
  );
};

export default SolarDossierIos;
