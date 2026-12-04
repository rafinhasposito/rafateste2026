import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Sparkles, Calendar, Compass } from "lucide-react";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import { AFFINITY_MATRIX_V2 } from "../data/housesV2";
import {
  FOCUS_SYMBOL_URLS,
  useSolarIdentity,
  type SolarFocusId,
} from "../context/SolarIdentityContext";
import { SolarChameleonPill } from "./SolarChameleonPill";

interface BannerCopy {
  unlockedBadge: string;
  unlockedTitleWithCity: string;
  unlockedTitleNoCity: string;
  unlockedSubPast: string;
  unlockedSubFuture: string;
  openSavedDossier: string;
  recalculateNewYear: string;
  tunedEyebrow: string;
  affinityLabel: string;
  synergyPeak: string;
  synergyStrong: string;
  synergyComplementary: string;
  daysLeft: string;
  birthdayToday: string;
  unlockOneClick: string;
  seeRecommendedHouse: string;
  coldPrompt: string;
}

const COPY: Record<SupportedLocale, BannerCopy> = {
  pt: {
    unlockedBadge: "✦ NO SEU MAPA · {year}",
    unlockedTitleWithCity: "Você já tem a Casa {code} em {city}",
    unlockedTitleNoCity: "A Casa {code} já está desbloqueada no seu mapa",
    unlockedSubPast: "Calculada na sua auditoria de passado — reveja o dossiê ou projete essa Casa no próximo ano.",
    unlockedSubFuture: "Seu dossiê desta Casa já está salvo na sua conta com acesso imediato.",
    openSavedDossier: "Abrir meu dossiê salvo →",
    recalculateNewYear: "Simular outro ano",
    tunedEyebrow: "✦ LEITURA PRO SEU MOMENTO",
    affinityLabel: "Afinidade com seu Foco em {focus}",
    synergyPeak: "Sinergia máxima pro seu Foco",
    synergyStrong: "Forte alinhamento pro seu ciclo",
    synergyComplementary: "Energia complementar ao seu Foco",
    daysLeft: "Faltam {days} dias pra sua virada",
    birthdayToday: "Sua virada solar é hoje",
    unlockOneClick: "Descobrir minhas cidades da Casa {code} →",
    seeRecommendedHouse: "Ver Casa {recCode} (foco principal)",
    coldPrompt: "Quer ver a afinidade da Casa {code} com o seu Foco e sua data de virada?",
  },
  es: {
    unlockedBadge: "✦ EN TU MAPA · {year}",
    unlockedTitleWithCity: "Ya tienes la Casa {code} en {city}",
    unlockedTitleNoCity: "La Casa {code} ya está desbloqueada en tu mapa",
    unlockedSubPast: "Calculada en tu auditoría del pasado — revisa el dosier o proyéctala para tu próximo año.",
    unlockedSubFuture: "Tu dosier de esta Casa ya está guardado en tu cuenta con acceso inmediato.",
    openSavedDossier: "Abrir mi dosier guardado →",
    recalculateNewYear: "Simular otro año",
    tunedEyebrow: "✦ LECTURA PARA TU MOMENTO",
    affinityLabel: "Afinidad con tu Foco en {focus}",
    synergyPeak: "Máxima sinergia para tu Foco",
    synergyStrong: "Fuerte alineación para tu ciclo",
    synergyComplementary: "Energía complementaria a tu Foco",
    daysLeft: "Faltan {days} días para tu vuelta",
    birthdayToday: "Tu vuelta solar es hoy",
    unlockOneClick: "Descubrir mis ciudades de Casa {code} →",
    seeRecommendedHouse: "Ver Casa {recCode} (foco principal)",
    coldPrompt: "¿Quieres ver la afinidad de la Casa {code} con tu Foco y tu cumpleaños?",
  },
  en: {
    unlockedBadge: "✦ IN YOUR MAP · {year}",
    unlockedTitleWithCity: "You already have House {code} in {city}",
    unlockedTitleNoCity: "House {code} is already unlocked in your map",
    unlockedSubPast: "Calculated in your past audit — review your dossier or project this House for next year.",
    unlockedSubFuture: "Your dossier for this House is saved in your account with instant access.",
    openSavedDossier: "Open saved dossier →",
    recalculateNewYear: "Calculate another year",
    tunedEyebrow: "✦ TUNED TO YOUR MOMENT",
    affinityLabel: "Affinity with your {focus} Focus",
    synergyPeak: "Peak match for your Focus",
    synergyStrong: "Strong alignment for your cycle",
    synergyComplementary: "Complementary energy to your Focus",
    daysLeft: "{days} days until your Solar Return",
    birthdayToday: "Your Solar Return is today",
    unlockOneClick: "Find my House {code} cities →",
    seeRecommendedHouse: "See House {recCode} (primary match)",
    coldPrompt: "Want to see House {code}'s exact match with your Focus & birthday?",
  },
  fr: {
    unlockedBadge: "✦ DANS VOTRE CARTE · {year}",
    unlockedTitleWithCity: "Vous avez déjà la Maison {code} à {city}",
    unlockedTitleNoCity: "La Maison {code} est déjà débloquée dans votre carte",
    unlockedSubPast: "Calculée lors de votre audit passé — relisez le dossier ou projetez-la pour l'an prochain.",
    unlockedSubFuture: "Votre dossier pour cette Maison est sauvegardé dans votre compte.",
    openSavedDossier: "Ouvrir mon dossier →",
    recalculateNewYear: "Simuler une autre année",
    tunedEyebrow: "✦ LECTURE POUR VOTRE MOMENT",
    affinityLabel: "Affinité avec votre Focus {focus}",
    synergyPeak: "Synergie maximale pour votre Focus",
    synergyStrong: "Fort alignement pour votre cycle",
    synergyComplementary: "Énergie complémentaire à votre Focus",
    daysLeft: "J-{days} avant votre retour solaire",
    birthdayToday: "Votre retour solaire est aujourd'hui",
    unlockOneClick: "Découvrir mes villes Maison {code} →",
    seeRecommendedHouse: "Voir Maison {recCode} (focus principal)",
    coldPrompt: "Voir l'affinité exacte de la Maison {code} avec votre Focus et votre date ?",
  },
  it: {
    unlockedBadge: "✦ NELLA TUA MAPPA · {year}",
    unlockedTitleWithCity: "Hai già la Casa {code} a {city}",
    unlockedTitleNoCity: "La Casa {code} è già sbloccata nella tua mappa",
    unlockedSubPast: "Calcolata nel test del passato — riapri il dossier o proiettala nel prossimo anno.",
    unlockedSubFuture: "Il tuo dossier per questa Casa è già salvato nel tuo account.",
    openSavedDossier: "Apri il mio dossier →",
    recalculateNewYear: "Simula un altro anno",
    tunedEyebrow: "✦ LETTURA PER IL TUO MOMENTO",
    affinityLabel: "Affinità con il tuo Focus {focus}",
    synergyPeak: "Massima sinergia per il tuo Focus",
    synergyStrong: "Forte allineamento per il tuo ciclo",
    synergyComplementary: "Energia complementare al tuo Focus",
    daysLeft: "-{days} giorni al tuo ritorno solare",
    birthdayToday: "Il tuo ritorno solare è oggi",
    unlockOneClick: "Scopri le mie città Casa {code} →",
    seeRecommendedHouse: "Vedi Casa {recCode} (focus principale)",
    coldPrompt: "Vuoi vedere l'affinità della Casa {code} con il tuo Focus e compleanno?",
  },
};

export interface SolarHouseIdentityBannerProps {
  houseId: number;
  houseCode: string;
  accent: string;
  accentDark: string;
  isMob: boolean;
}

export const SolarHouseIdentityBanner: React.FC<SolarHouseIdentityBannerProps> = ({
  houseId,
  houseCode,
  accent,
  accentDark,
  isMob,
}) => {
  const { locale, ui } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const focusMetas = ui.dossierCards.focusArc.metas as Record<
    SolarFocusId,
    { tag: string; name: string; subtitle: string }
  >;

  const {
    level,
    preferredFocus,
    recommendedHouseId,
    daysUntilBirthday,
    unlockedHousesMap,
  } = useSolarIdentity();

  const unlocked = unlockedHousesMap[houseId];

  // 1. STATUS REAL: Casa já desbloqueada / calculada no mapa da pessoa
  if (unlocked) {
    const title = unlocked.city
      ? copy.unlockedTitleWithCity.replace("{code}", houseCode).replace("{city}", unlocked.city)
      : copy.unlockedTitleNoCity.replace("{code}", houseCode);
    const dossierUrl = unlocked.isLocalAudit
      ? "/consulta-gratis"
      : `/resultado/${houseId}?consultationId=${encodeURIComponent(unlocked.consultationId)}`;

    return (
      <div
        data-house-identity-banner="unlocked"
        style={{
          maxWidth: 1120,
          margin: isMob ? "16px auto 0" : "22px auto 0",
          borderRadius: 20,
          background: "#0B101B",
          color: "#FFF8E6",
          border: "1px solid rgba(245, 217, 147, 0.34)",
          boxShadow: "0 20px 44px -22px rgba(11, 16, 27, 0.55)",
          padding: isMob ? "16px" : "20px 24px",
          display: "flex",
          flexDirection: isMob ? "column" : "row",
          alignItems: isMob ? "stretch" : "center",
          justifyContent: "space-between",
          gap: 14,
        }}
      >
        <div style={{ minWidth: 0 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 800, letterSpacing: "0.14em", color: "#F5D993", marginBottom: 6 }}>
            <CheckCircle2 size={13} />
            <span>{copy.unlockedBadge.replace("{year}", unlocked.year)}</span>
          </div>
          <div className="v2-serif" style={{ fontSize: isMob ? 19 : 22, lineHeight: 1.18, color: "#FFFDF9", marginBottom: 4 }}>
            {title}
          </div>
          <div style={{ fontSize: 13, lineHeight: 1.45, color: "rgba(255, 248, 230, 0.72)" }}>
            {unlocked.isPast ? copy.unlockedSubPast : copy.unlockedSubFuture}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, flexShrink: 0 }}>
          <Link
            to={dossierUrl}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
              color: "#101622",
              fontSize: 13,
              fontWeight: 800,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              flex: isMob ? "1 1 100%" : undefined,
            }}
          >
            <span>{copy.openSavedDossier}</span>
          </Link>
          <Link
            to={`/consultar?mode=house&house=${houseId}${preferredFocus ? `&focus=${preferredFocus}` : ""}`}
            style={{
              height: 44,
              padding: "0 16px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
              color: "#FFF8E6",
              fontSize: 12.5,
              fontWeight: 700,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flex: isMob ? "1 1 100%" : undefined,
            }}
          >
            {copy.recalculateNewYear}
          </Link>
        </div>
      </div>
    );
  }

  // 2. TEASER INTELIGENTE + DESTRAVE 1-CLIQUE (Nível 1 ou Nível 2)
  if (level >= 1) {
    const focusKey: SolarFocusId = preferredFocus || "dinheiro";
    const focusMeta = focusMetas[focusKey];
    const score = AFFINITY_MATRIX_V2[houseId]?.[focusKey] ?? 75;
    const synergyText =
      score >= 90 ? copy.synergyPeak : score >= 78 ? copy.synergyStrong : copy.synergyComplementary;
    const recCode = String(recommendedHouseId).padStart(2, "0");
    const daysBadge =
      daysUntilBirthday === null
        ? null
        : daysUntilBirthday === 0
          ? copy.birthdayToday
          : copy.daysLeft.replace("{days}", String(daysUntilBirthday));

    return (
      <div
        data-house-identity-banner="tuned"
        style={{
          maxWidth: 1120,
          margin: isMob ? "16px auto 0" : "22px auto 0",
          borderRadius: 20,
          background: "rgba(255, 253, 249, 0.88)",
          backdropFilter: "blur(14px)",
          WebkitBackdropFilter: "blur(14px)",
          border: `1px solid ${accent}33`,
          boxShadow: "0 18px 40px -22px rgba(16, 22, 34, 0.2)",
          padding: isMob ? "16px" : "18px 24px",
          display: "flex",
          flexDirection: isMob ? "column" : "row",
          alignItems: isMob ? "stretch" : "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: accentDark }}>
              {copy.tunedEyebrow}
            </span>
            {daysBadge && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "3px 9px",
                  borderRadius: 999,
                  background: `${accent}14`,
                  color: accentDark,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                <Calendar size={11} />
                {daysBadge}
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={FOCUS_SYMBOL_URLS[focusKey]}
              alt=""
              aria-hidden="true"
              style={{ width: 22, height: 22, objectFit: "contain", flexShrink: 0 }}
            />
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", gap: "2px 8px", minWidth: 0 }}>
              <span style={{ fontSize: isMob ? 14.5 : 16.5, fontWeight: 800, color: "#101622", lineHeight: 1.25 }}>
                {copy.affinityLabel.replace("{focus}", focusMeta?.name || focusKey)}:{" "}
                <span style={{ color: accentDark }}>{score}%</span>
              </span>
              <span style={{ fontSize: 12.5, color: "#54637F", fontWeight: 600 }}>· {synergyText}</span>
            </div>
          </div>

          <div style={{ width: "min(340px, 100%)", height: 6, borderRadius: 999, background: "rgba(16,22,34,0.08)", overflow: "hidden" }}>
            <div
              style={{
                width: `${score}%`,
                height: "100%",
                borderRadius: 999,
                background: `linear-gradient(90deg, ${accent} 0%, #D69B2B 100%)`,
              }}
            />
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, flexShrink: 0 }}>
          <Link
            to={`/consultar?mode=house&house=${houseId}&focus=${focusKey}`}
            style={{
              height: 44,
              padding: "0 18px",
              borderRadius: 999,
              background: "#101622",
              color: "#FFFDF9",
              fontSize: 13,
              fontWeight: 800,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              flex: isMob ? "1 1 100%" : undefined,
            }}
          >
            <Compass size={14} style={{ color: "#F5D993" }} />
            <span>{copy.unlockOneClick.replace("{code}", houseCode)}</span>
          </Link>
          {score < 85 && recommendedHouseId !== houseId && (
            <Link
              to={`/casas/${recommendedHouseId}`}
              style={{
                height: 44,
                padding: "0 14px",
                borderRadius: 999,
                border: `1px solid ${accent}38`,
                background: "#FFFFFF",
                color: accentDark,
                fontSize: 12,
                fontWeight: 700,
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 5,
                flex: isMob ? "1 1 100%" : undefined,
              }}
            >
              <span>{copy.seeRecommendedHouse.replace("{recCode}", recCode)}</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>
    );
  }

  // 3. VISITANTE NÍVEL 0: convite sutil inline para sintonizar em 2 toques
  return (
    <div
      data-house-identity-banner="cold"
      style={{
        maxWidth: 1120,
        margin: isMob ? "14px auto 0" : "18px auto 0",
        borderRadius: 18,
        background: "rgba(255, 253, 249, 0.72)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border: "1px solid rgba(16, 22, 34, 0.1)",
        padding: isMob ? "12px 14px" : "12px 18px",
        display: "flex",
        flexDirection: isMob ? "column" : "row",
        alignItems: isMob ? "flex-start" : "center",
        justifyContent: "space-between",
        gap: 10,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, fontWeight: 600, color: "#101622" }}>
        <Sparkles size={15} style={{ color: "#C8911E", flexShrink: 0 }} />
        <span>{copy.coldPrompt.replace("{code}", houseCode)}</span>
      </div>
      <SolarChameleonPill variant="inline" />
    </div>
  );
};
