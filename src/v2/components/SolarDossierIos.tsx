import React, { useEffect, useMemo, useRef, useState } from "react";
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
import CardSwap, { SwapCard } from "./CardSwap";
import SolarPassportCard from "./SolarPassportCard";
import SolarProjectRoadmap from "./SolarProjectRoadmap";
import SolarDeepLab from "./SolarDeepLab";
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
  onPrint: () => void;
  onCopyPassport: () => void;
  isHouseLocked: (houseId: number) => boolean;
  houseCities?: Record<number, { city: string; country?: string; photoUrl?: string }>;
  onSelectHouse: (houseId: number) => void;
}

type DailyTabId = "trabalho" | "dinheiro" | "amor";

const DAILY_TAB_OPTIONS: ReadonlyArray<{ id: DailyTabId; label: string }> = [
  { id: "trabalho", label: "Trabalho" },
  { id: "dinheiro", label: "Dinheiro" },
  { id: "amor", label: "Amor" }
];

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
  onPrint,
  onCopyPassport,
  isHouseLocked,
  houseCities,
  onSelectHouse
}) => {
  const [dailyTab, setDailyTab] = useState<DailyTabId>("trabalho");

  // Sinais de sintonia vivos (Print 1)
  const [checkedSignals, setCheckedSignals] = useState<boolean[]>([true, false, false]);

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
    setCheckedSignals([true, false, false]);
  }, [numericHouse]);

  const firstName = userName.split(" ")[0] || "Viajante";
  const realAge = useMemo(() => computeAgeAtYear(birthDate, targetYear), [birthDate, targetYear]);
  const cycleMonths = useMemo(() => realCycleMonths(parseReturnDatePt(returnDate, targetYear)), [returnDate, targetYear]);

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

  const sunElement = elementOf(sunSign);
  const activeGender = definitiveGuide?.genderProfiles.find((g) => g.id === genderId) || definitiveGuide?.genderProfiles[0];
  const alertBody = activeGender?.alert || pillars[2]?.body || "";

  const houseEnvelopeUrl = useMemo(() => getEnvelopeDataUrl(house), [house]);
  const houseEnvelopesMap = useMemo(() => {
    const map: Record<number, string> = {};
    allHouses.forEach((h) => {
      map[h.id] = getEnvelopeDataUrl(h);
    });
    return map;
  }, [allHouses]);

  // Termômetro de sintonia (Print 1)
  const signalCount = checkedSignals.filter(Boolean).length;
  const feelStates = [
    { pct: 0, msg: `Escolha o que ressoa com você acima para medir sua sintonia com a Casa ${house.code}.` },
    { pct: 38, msg: `1 sinal marcado — a Casa ${house.code} já começou a falar com você.` },
    { pct: 74, msg: `2 sinais marcados — forte alinhamento com a energia da Casa ${house.code}.` },
    { pct: 98, msg: `98% de sintonia — ${activeCity.city} é exatamente a virada do seu novo ciclo.` }
  ];
  const feel = feelStates[signalCount];
  const envScales = [0.88, 0.94, 1.0, 1.06];
  const envRots = [-3, -1, 1.5, 3];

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
                    Sua Casa {house.code} em {activeCity.city}.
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
                  Contraste da Sua Escolha
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9.5px] font-bold bg-[#0B1A33]/[0.06] text-[#435978]">
                  <Compass className="w-3 h-3" style={{ color: house.env }} />
                  Virada de Eixo
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="rounded-2xl p-3.5 border border-dashed border-[#0B1A33]/15 bg-[#0B1A33]/[0.025]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#5B708E]">
                    Se você escolher não viajar
                  </span>
                  <span className="text-[9.5px] font-bold text-[#64748B]">Mesmo eixo</span>
                </div>
                <p className="text-[13px] leading-[1.52] text-[#435978]">
                  Permanece no mesmo eixo geográfico da sua rotina atual — sem virada de mapa, tendendo a repetir os mesmos papéis no piloto automático.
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
                    Ao celebrar em {activeCity.city}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-[0.1em]"
                    style={{ backgroundColor: `${house.ticket}22`, color: house.ticket, border: `1px solid ${house.ticket}55` }}
                  >
                    Casa {house.code} Ativa
                  </span>
                </div>
                <p className="relative z-10 text-[13.5px] leading-[1.54] text-white/95">
                  Passar o aniversário em {activeCity.city} desloca o ângulo do seu Retorno Solar para ativar a Casa {house.code} — colocando {house.cover.toLowerCase()} no centro do ciclo.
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
                  O Tema do Seu Ano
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
                  O Segredo Deste Ano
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
                    Na Vida Real
                  </span>
                </div>

                {/* Mesmo efeito líquido WebGL2 (GooeyNav) usado em Q1 · Q2 · Q3 · Q4 */}
                <div className="flex justify-center">
                  <GooeyNav
                    items={DAILY_TAB_OPTIONS.map((t) => ({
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
                      DAILY_TAB_OPTIONS.findIndex((t) => t.id === dailyTab)
                    )}
                    onChange={(idx) => setDailyTab(DAILY_TAB_OPTIONS[idx]?.id || "trabalho")}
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
          eyebrow={`01 · Sua Essência · ${selectedAreaLabel}`}
          eyebrowColor={house.env}
          title={`Sol em ${sunSign}.`}
          body={narrative.essencia.body}
          accent={house.env}
          align="left"
        />
        <ChoreoBeat
          eyebrow={`02 · Seu Método · ${narrative.ascElement}`}
          eyebrowColor={house.envDark}
          title={`Ascendente em ${ascendant}.`}
          body={narrative.metodo.body}
          accent={house.envDark}
          align="right"
        />
        <ChoreoBeat
          eyebrow={`03 · Fase Atual · ${realAge} Anos`}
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
              ✦ Assinatura Solar · Leitura 3D do Mapa
            </div>
            <h2
              className="v2-serif text-[30px] lg:text-[46px] leading-[1.08] tracking-[-0.025em] text-[#0B1A33]"
              style={{ fontFamily: "'Marcellus', Georgia, serif" }}
            >
              O DNA do Seu Novo Ciclo.
            </h2>
            <p className="text-[13.5px] lg:text-[16px] text-[#1E3250]/80 mt-2 leading-[1.6]">
              Como a sua essência, o seu estilo de ação e o momento atual da sua vida se combinam em{" "}
              <strong className="text-[#0B1A33]">{activeCity.city}</strong>.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
            {(() => {
              const cap = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
              const cleanSunTitle =
                !sunSign || sunSign.toLowerCase() === "solar"
                  ? "Essência Solar."
                  : `Sol em ${sunSign}.`;
              const cleanAscTitle =
                !ascendant || ascendant.toLowerCase().includes("mapa")
                  ? "Estilo de Ação."
                  : `Ascendente em ${ascendant}.`;
              const dnaCards = [
                {
                  key: "essencia",
                  num: "01",
                  eyebrow: "Sua Essência",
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
                  eyebrow: "Seu Método",
                  pill: `Elemento ${narrative.ascElement}`,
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
                  eyebrow: "Fase Atual",
                  pill: `${realAge} Anos`,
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
                          Casa {house.code}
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
          ATO A · SINAIS DE SINTONIA INTERATIVOS (MESMO RAIL 1120PX + ANEL ORBITAL NO DESKTOP)
          ===================================================================== */}
      <RevealOnce>
        <div>
          <div className="px-1 mb-3.5 lg:mb-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] lg:text-[11px] font-extrabold uppercase tracking-[0.2em] whitespace-nowrap" style={{ color: house.envDark }}>
                Sinais da Casa {house.code}
              </span>
              <span
                className="px-3 py-0.5 rounded-full text-[10px] font-bold whitespace-nowrap shrink-0"
                style={{ backgroundColor: "rgba(255,253,249,0.88)", color: house.envDark }}
              >
                {house.cover}
              </span>
            </div>
            <h2
              className="v2-serif text-[28px] lg:text-[38px] leading-[1.08] mt-1.5 text-[#0B1A33]"
              style={{ fontFamily: "'Marcellus', Georgia, serif" }}
            >
              Você Sente Isso?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1.12fr_0.88fr] gap-4 items-stretch">
          <div className="space-y-2.5">
            {house.signals.map((sig, idx) => {
              const on = checkedSignals[idx];
              return (
                <button
                  key={`after-${sig.tag}`}
                  type="button"
                  onClick={() => setCheckedSignals((prev) => prev.map((v, i) => (i === idx ? !v : v)))}
                  className="w-full flex items-center gap-3.5 p-3.5 rounded-[20px] text-left transition-all cursor-pointer active:scale-[0.99]"
                  style={{
                    backgroundColor: on ? house.env : "rgba(255, 253, 249, 0.92)",
                    color: on ? "#FFFFFF" : "#0B1A33",
                    border: `1.5px solid ${on ? house.env : "rgba(255,255,255,0.95)"}`,
                    boxShadow: on ? `0 14px 28px -18px ${house.envDark}` : "0 8px 20px -16px rgba(11,26,51,0.15)"
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 v2-serif text-[14px]"
                    style={{
                      fontFamily: "'Marcellus', Georgia, serif",
                      backgroundColor: on ? "rgba(245, 217, 147, 0.2)" : "rgba(11, 26, 51, 0.05)",
                      color: on ? "#F5D993" : house.envDark,
                      border: `1px solid ${on ? "rgba(245, 217, 147, 0.45)" : "rgba(11, 26, 51, 0.1)"}`
                    }}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-extrabold uppercase tracking-[0.06em] leading-tight">
                      {sig.tag}
                    </div>
                    <div className="text-[12.5px] leading-snug mt-0.5" style={{ opacity: on ? 0.9 : 0.72 }}>
                      {sig.line}
                    </div>
                  </div>
                  <span
                    className="w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-black shrink-0"
                    style={{
                      backgroundColor: on ? "#F5D993" : "rgba(11, 26, 51, 0.06)",
                      color: on ? house.envDark : "#0B1A33"
                    }}
                  >
                    {on ? "✓" : "+"}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            data-desk-tilt="3.2"
            className="mt-0 rounded-[24px] p-5 lg:p-7 relative overflow-hidden flex flex-col justify-between"
            style={{
              background: `linear-gradient(155deg, ${house.env} 0%, ${house.envDark} 100%)`,
              color: "#FFF8E6",
              boxShadow: `0 22px 44px -18px ${house.envDark}AA`
            }}
          >
            {/* Mobile (<1024px): layout original aprovado preservado */}
            <div className="flex lg:hidden items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] opacity-80">
                  Sintonia com a Casa {house.code}
                </div>
                <div
                  className="v2-serif text-[46px] leading-none mt-1.5"
                  style={{ fontFamily: "'Marcellus', Georgia, serif", color: "#F5D993", fontVariantNumeric: "tabular-nums" }}
                >
                  {feel.pct}%
                </div>
              </div>

              <div
                className="relative w-[78px] h-[90px] rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  background: signalCount === 3
                    ? "radial-gradient(circle at 50% 50%, rgba(245,217,147,0.28) 0%, rgba(255,255,255,0.08) 72%)"
                    : "rgba(255,255,255,0.08)",
                  border: `1px solid ${signalCount === 3 ? "rgba(245,217,147,0.45)" : "rgba(255,255,255,0.16)"}`
                }}
              >
                <img
                  src={houseEnvelopeUrl}
                  alt={`Carta Casa ${house.code}`}
                  className="h-[74px] w-auto pointer-events-none"
                  style={{
                    transform: `scale(${envScales[signalCount]}) rotate(${envRots[signalCount]}deg)`,
                    filter: signalCount === 3 ? "drop-shadow(0 8px 16px rgba(245,217,147,0.45))" : "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease"
                  }}
                />
              </div>
            </div>

            {/* Desktop (>=1024px): Anel Orbital Solar animado em SVG + Envelope físico */}
            <div className="hidden lg:flex items-center justify-between gap-6">
              <div className="flex items-center gap-5 min-w-0">
                <div className="relative w-[108px] h-[108px] shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 108 108" aria-hidden="true">
                    <circle
                      cx="54"
                      cy="54"
                      r="46"
                      fill="none"
                      stroke="rgba(255,255,255,0.14)"
                      strokeWidth="6"
                    />
                    <circle
                      cx="54"
                      cy="54"
                      r="46"
                      fill="none"
                      stroke="#F5D993"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={2 * Math.PI * 46 * (1 - feel.pct / 100)}
                      style={{
                        transition: "stroke-dashoffset 680ms cubic-bezier(0.22, 1, 0.36, 1)",
                        filter: "drop-shadow(0 0 8px rgba(245, 217, 147, 0.65))"
                      }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span
                      className="v2-serif text-[28px] leading-none"
                      style={{ fontFamily: "'Marcellus', Georgia, serif", color: "#F5D993", fontVariantNumeric: "tabular-nums" }}
                    >
                      {feel.pct}%
                    </span>
                    <span className="text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-white/65 mt-1">
                      {signalCount}/3 sinais
                    </span>
                  </div>
                </div>

                <div className="min-w-0 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#F5D993] whitespace-nowrap">
                    Sintonia com a Casa {house.code}
                  </div>
                  <p className="text-[14.5px] font-semibold leading-snug text-white/95">
                    {feel.msg}
                  </p>
                </div>
              </div>

              <div
                className="relative w-[86px] h-[100px] rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  background: signalCount === 3
                    ? "radial-gradient(circle at 50% 50%, rgba(245,217,147,0.32) 0%, rgba(255,255,255,0.08) 72%)"
                    : "rgba(255,255,255,0.08)",
                  border: `1px solid ${signalCount === 3 ? "rgba(245,217,147,0.5)" : "rgba(255,255,255,0.16)"}`
                }}
              >
                <img
                  src={houseEnvelopeUrl}
                  alt={`Carta Casa ${house.code}`}
                  className="h-[80px] w-auto pointer-events-none"
                  style={{
                    transform: `scale(${envScales[signalCount]}) rotate(${envRots[signalCount]}deg)`,
                    filter: signalCount === 3 ? "drop-shadow(0 10px 18px rgba(245,217,147,0.5))" : "drop-shadow(0 8px 14px rgba(0,0,0,0.35))",
                    transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), filter 350ms ease"
                  }}
                />
              </div>
            </div>

            <div className="mt-4 lg:hidden">
              <div className="h-[6px] rounded-full bg-white/15 overflow-hidden mb-3">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${feel.pct}%`,
                    backgroundColor: "#F5D993",
                    transition: "width 400ms cubic-bezier(0.22, 1, 0.36, 1)"
                  }}
                />
              </div>
              <p className="text-[13.5px] font-semibold leading-snug text-white/90">
                {feel.msg}
              </p>
            </div>
          </div>
          </div>
        </div>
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
                    Risco de Autossabotagem
                  </span>

                  <h3
                    className="v2-serif text-[32px] lg:text-[46px] leading-[1.08] text-white mt-4"
                    style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                  >
                    O Ponto Cego.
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
                      Protocolo de Defesa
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
                O Mantra de Ativação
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
                  1º Passo · Primeiras 24h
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
                Ritual 24h em {activeCity.city}
              </h3>
              <p className="text-[12.5px] text-[#5B708E] mt-1 leading-[1.5]">
                Três gestos simples nas primeiras 24h do seu aniversário em {activeCity.city} para marcar o início do ciclo.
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
                          Gesto 0{idx + 1}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1 lg:w-full">
                        <span className={`text-[13.5px] lg:text-[14px] leading-[1.52] block ${done ? "font-semibold text-[#0B1A33]" : "text-[#243A59]"}`}>
                          {step}
                        </span>
                        {done && (
                          <span className="inline-block mt-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#15803D]">
                            ✓ Ativado no seu ciclo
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

          {/* Ação discreta para imprimir / salvar PDF com a capa oficial */}
          <div className="flex justify-center pt-1">
            <button
              type="button"
              data-desk-magnetic
              onClick={onPrint}
              className="no-print w-full sm:w-auto sm:min-w-[300px] sm:px-8 h-12 rounded-full flex items-center justify-center gap-2 text-[13px] font-bold bg-[#FFFDF9] text-[#0B1A33] cursor-pointer active:scale-[0.98] transition-transform"
              style={{
                border: "1px solid rgba(11, 26, 51, 0.12)",
                boxShadow: "0 8px 20px -14px rgba(11, 26, 51, 0.25)"
              }}
            >
              <Printer className="w-4 h-4" style={{ color: house.envDark }} />
              Abrir Dossiê A4 · Imprimir / Salvar PDF
            </button>
          </div>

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
          country={activeCity.country || "Rota Solar"}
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
          ATO H · ROTAS ALTERNATIVAS COM CARDSWAP 3D INTERATIVO (2 COLUNAS DESKTOP!)
          ===================================================================== */}
      {cityOptions.length > 1 && (
        <RevealOnce>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
            <div className="lg:col-span-5 px-1 space-y-4">
              <div>
                <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: house.envDark }}>
                  Outras Rotas · Casa {house.code}
                </div>
                <h2
                  className="v2-serif text-[24px] lg:text-[32px] leading-[1.08] mt-1 text-[#0B1A33]"
                  style={{ fontFamily: "'Marcellus', Georgia, serif" }}
                >
                  Outros Destinos no Seu Mapa
                </h2>
                <p className="hidden lg:block text-[14.5px] leading-[1.58] text-[#243A59] mt-2">
                  Cada opção abaixo ativa a mesma Casa {house.code} em um raio de viagem diferente — perto de casa, regional ou global.
                </p>
              </div>

              <div className="hidden lg:flex items-center gap-2 flex-wrap">
                {cityOptions.map((opt, idx) => {
                  const active = idx === Math.min(selectedCityIdx, cityOptions.length - 1);
                  return (
                    <button
                      key={`desk-pill-${opt.city}`}
                      type="button"
                      onClick={() => onSelectCity(idx)}
                      className="px-3.5 py-2 rounded-full text-[12px] font-bold transition-all cursor-pointer active:scale-[0.97]"
                      style={{
                        backgroundColor: active ? house.env : "rgba(255,253,249,0.92)",
                        color: active ? "#FFFDF9" : "#0B1A33",
                        border: active ? `1px solid ${house.env}` : "1px solid rgba(255,255,255,0.95)"
                      }}
                    >
                      {opt.city} · {opt.score}%
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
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
                                {active ? "Ativa ✓" : "Selecionar"}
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

      {/* =====================================================================
          ATO I · VISÃO 360º · EXPANDA O SEU MAPA (CONVITE AO DESBLOQUEIO DAS 12 CASAS)
          ===================================================================== */}
      <RevealOnce>
        <div>
          <div className="px-1 mb-4">
            <div className="text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: house.envDark }}>
              Visão 360º · 12 Dimensões do Seu Ciclo
            </div>
            <h2
              className="v2-serif text-[28px] leading-[1.08] mt-1 text-[#0B1A33]"
              style={{ fontFamily: "'Marcellus', Georgia, serif" }}
            >
              Expanda o Seu Mapa.
            </h2>
            <p className="text-[13.5px] leading-[1.55] mt-1.5" style={{ color: "#243A59" }}>
              {allHouses.every((h) => !isHouseLocked(h.id))
                ? "Todas as 12 rotas do seu mapa estão liberadas. Toque em qualquer cidade abaixo para abrir o dossiê completo daquela casa."
                : `Você desbloqueou a rota principal da Casa ${house.code} em ${activeCity.city}. Descubra quais cidades do mundo ativam a sua saúde, seu amor e as outras 11 dimensões da sua vida.`}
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
                      Casa {h.code}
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
                        {current ? activeCity.city : tileCity?.city || "Aberta"}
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
                      <span>{locked ? "Destino Restrito" : current ? "Rota Ativa" : "Ver Rota"}</span>
                      <span>{locked ? "Bloqueado" : "→"}</span>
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
                Descobrir as Cidades das 12 Casas →
              </button>
            </div>
          )}
        </div>
      </RevealOnce>
    </section>
  );
};

export default SolarDossierIos;
