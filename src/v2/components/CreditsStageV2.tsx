import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { usePricing } from "@/hooks/usePricing";
import { useI18n } from "@/lib/i18n";
import { HOUSES_V2, V2_UI, getHouseV2 } from "../data/housesV2";
import { getEnvelopeDataUrl } from "./envelopeCanvas";
import { SolarCoin, formatCredits } from "./SolarCoin";

type PkgKey = "single" | "3" | "full";

interface CreditsStageV2Props {
  id?: string;
  focusHouseId?: number;
  initialPkg?: PkgKey;
}

export function CreditsStageV2({ id = "creditos", focusHouseId = 1, initialPkg = "3" }: CreditsStageV2Props) {
  const { locale } = useI18n();
  const { user, profile } = useAuth();
  const { isAdmin } = useIsAdmin();
  const { getCost } = usePricing();
  const ui = V2_UI[locale] || V2_UI.pt;
  const navigate = useNavigate();
  const [pkg, setPkg] = useState<PkgKey>(initialPkg);
  const [isCompact] = useState(() => typeof window !== "undefined" && window.innerWidth < 820);

  const availableCredits = profile?.credits ?? 0;
  const houseCost = getCost("cost_house_1", 1);
  const fullMapCost = getCost("cost_full_map", 7);
  const combo3Cost = houseCost * 3;
  const hasCreditsMode = Boolean(user && (availableCredits > 0 || isAdmin));

  const heroHouse = getHouseV2(focusHouseId);
  const heroIdx = heroHouse.id - 1;
  const comboIds = [(heroIdx + 11) % 12, heroIdx, (heroIdx + 1) % 12];
  const comboHousesText = comboIds
    .map((idx) => `Casa ${HOUSES_V2[idx]?.code || String(idx + 1).padStart(2, "0")}`)
    .join(", ");

  const envUrls = useMemo(() => HOUSES_V2.map((h) => getEnvelopeDataUrl(h)), []);

  const tierMap: Record<
    PkgKey,
    {
      idx: number;
      pill: string;
      badge: string;
      title: string;
      bullets: string[];
      cta: string;
      costCredits: number;
      tierParam: "single" | "combo3" | "full_map";
    }
  > = hasCreditsMode
    ? {
        single: {
          idx: 0,
          pill: `${houseCost} CRÉDITO · CONSULTA INDIVIDUAL`,
          badge: `Casa ${heroHouse.code}`,
          title: `Consultar Casa ${heroHouse.code}`,
          bullets: [
            `Libera imediatamente a Casa ${heroHouse.code} (${heroHouse.title}) + cidades recomendadas`,
            "Todas as 8 áreas da vida abertas + Guia completo (12 meses e ritual 24h)"
          ],
          cta: `Consultar Casa ${heroHouse.code} agora →`,
          costCredits: houseCost,
          tierParam: "single"
        },
        "3": {
          idx: 1,
          pill: `${combo3Cost} CRÉDITOS · COMPARAR 3 CASAS`,
          badge: "Comparativo de 3 rotas",
          title: "Consultar 3 Casas no Mesmo Mapa",
          bullets: [
            `Libera ${comboHousesText} (ou escolha outras 2 Casas na próxima tela)`,
            "Todas as 8 áreas abertas em cada uma das 3 Casas para comparar destinos lado a lado"
          ],
          cta: "Comparar 3 Casas agora →",
          costCredits: combo3Cost,
          tierParam: "combo3"
        },
        full: {
          idx: 2,
          pill: `${fullMapCost} CRÉDITOS · MAPA COMPLETO 360°`,
          badge: "Todas as 12 Casas",
          title: "Mapa Completo · 12 Casas",
          bullets: [
            "Desbloqueia todas as 12 Casas e todas as 8 áreas do seu próximo aniversário de uma só vez",
            "Explore destinos perto de casa (300 km), nacionais e internacionais sem restrições"
          ],
          cta: "Liberar Mapa das 12 Casas →",
          costCredits: fullMapCost,
          tierParam: "full_map"
        }
      }
    : {
        single: {
          idx: 0,
          pill: "1 CRÉDITO · PRIMEIRO PASSO",
          badge: "Acesso imediato",
          title: "1 Crédito Solar",
          bullets: [
            `Libera 1 Casa (ex.: Casa ${heroHouse.code}) ou 1 Cidade completa`,
            "Inclui todas as 8 áreas da vida abertas + Guia personalizado (12 meses + 24h)"
          ],
          cta: ui.ctaUnlock,
          costCredits: houseCost,
          tierParam: "single"
        },
        "3": {
          idx: 1,
          pill: "3 CRÉDITOS · PARA COMPARAR 3 OPÇÕES",
          badge: "Economize R$ 9,80",
          title: "3 Créditos Solares",
          bullets: [
            "Compare até 3 Casas ou 3 Cidades lado a lado antes de decidir a viagem",
            "Todas as 8 áreas da vida abertas em cada consulta + Guia completo"
          ],
          cta: ui.ctaUnlock,
          costCredits: combo3Cost,
          tierParam: "combo3"
        },
        full: {
          idx: 2,
          pill: "12 CRÉDITOS · MAPA COMPLETO",
          badge: "Todas as 12 Casas",
          title: "Mapa Completo · 12 Casas",
          bullets: [
            "Libera todas as 12 Casas do seu próximo aniversário com as 8 áreas abertas",
            "Explore destinos perto de casa (300 km), no Brasil e no mundo"
          ],
          cta: ui.ctaUnlockAll,
          costCredits: fullMapCost,
          tierParam: "full_map"
        }
      };

  const t = tierMap[pkg];
  const canCoverSelected = isAdmin || availableCredits >= t.costCredits;
  const remainingAfterUse = Math.max(0, availableCredits - t.costCredits);
  const missingCredits = Math.max(0, t.costCredits - availableCredits);

  const handleAction = () => {
    if (hasCreditsMode && canCoverSelected) {
      navigate(`/consultar?mode=house&house=${focusHouseId}&tier=${t.tierParam}`);
      return;
    }
    const returnUrl = `/consultar?mode=house&house=${focusHouseId}&tier=${t.tierParam}`;
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.set("pkg", pkg);
    if (hasCreditsMode) {
      currentParams.set("returnTo", returnUrl);
    }
    navigate(`/creditos?${currentParams.toString()}`);
  };

  return (
    <section id={id} className="v2-credits-sec" data-pkg={pkg}>
      <div style={{ maxWidth: 1080, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.72, marginBottom: 8 }}>
            {hasCreditsMode
              ? `SALDO DISPONÍVEL · ${isAdmin ? "MODO ADMIN" : `${availableCredits} ${availableCredits === 1 ? "CRÉDITO" : "CRÉDITOS"} NA CONTA`}`
              : ui.creditsEyebrow}
          </div>
          <h2 className="v2-serif" style={{ fontSize: "clamp(30px, 4.2vw, 52px)", lineHeight: 1.02, marginBottom: 10 }}>
            {hasCreditsMode ? "Consulte Usando Seu Saldo" : ui.creditsTitle}
          </h2>
          <p style={{ fontSize: 15, color: "rgba(16, 22, 34, 0.76)", maxWidth: "58ch", margin: "0 auto" }}>
            {hasCreditsMode
              ? `Você já possui ${isAdmin ? "créditos liberados" : `${availableCredits} crédito(s)`} para consultar o seu ano. Escolha se deseja abrir só a Casa ${heroHouse.code}, comparar 3 Casas ou liberar o Mapa Completo:`
              : ui.creditsRule}
          </p>
        </div>

        <div
          className="v2-tier-seg"
          role="tablist"
          aria-label={hasCreditsMode ? "Escolha quantas Casas consultar com seu saldo" : "Escolha o pacote de créditos"}
        >
          <div className="v2-tier-thumb" style={{ transform: `translateX(${t.idx * 100}%)` }} />
          <button
            className={`v2-tier-btn${pkg === "single" ? " active" : ""}`}
            type="button"
            role="tab"
            aria-selected={pkg === "single"}
            onClick={() => setPkg("single")}
          >
            {hasCreditsMode ? "1 Casa" : ui.tab1}
          </button>
          <button
            className={`v2-tier-btn${pkg === "3" ? " active" : ""}`}
            type="button"
            role="tab"
            aria-selected={pkg === "3"}
            onClick={() => setPkg("3")}
          >
            {hasCreditsMode ? "3 Casas" : ui.tab3}
          </button>
          <button
            className={`v2-tier-btn${pkg === "full" ? " active" : ""}`}
            type="button"
            role="tab"
            aria-selected={pkg === "full"}
            onClick={() => setPkg("full")}
          >
            {hasCreditsMode ? "Mapa 12" : ui.tab12}
          </button>
        </div>

        <div className="v2-pricing-card">
          <div className="v2-morph-deck" aria-hidden="true">
            {HOUSES_V2.map((h, i) => {
              let opacity = 0;
              let zIndex = 1;
              let transform = "scale(0.7)";
              let stagger = "0ms";

              if (pkg === "single") {
                const isH = i === heroIdx;
                opacity = isH ? 1 : 0;
                zIndex = isH ? 15 : 1;
                transform = isH ? `translate3d(0,0,0) scale(${isCompact ? 1.06 : 1.12}) rotate(-3deg)` : "scale(0.7)";
              } else if (pkg === "3") {
                const slot = comboIds.indexOf(i);
                if (slot !== -1) {
                  opacity = 1;
                  zIndex = slot === 1 ? 16 : 10 + slot;
                  stagger = `${slot * 45}ms`;
                  const dx = (slot - 1) * (isCompact ? 54 : 84);
                  const dy = slot === 1 ? -10 : 8;
                  const sc = slot === 1 ? 1.06 : 0.94;
                  transform = `translate3d(${dx}px,${dy}px,0) scale(${sc}) rotate(${(slot - 1) * 14}deg)`;
                }
              } else {
                const ang = -28 + i * (56 / 11);
                opacity = 1;
                zIndex = 10 + i;
                stagger = `${i * 18}ms`;
                const dx = ((i - 5.5) * (isCompact ? 12 : 19)).toFixed(1);
                const dy = (Math.abs(i - 5.5) * 2.4 - 6).toFixed(1);
                transform = `translate3d(${dx}px,${dy}px,0) scale(${isCompact ? 0.82 : 0.9}) rotate(${ang.toFixed(1)}deg)`;
              }

              return (
                <img
                  key={h.id}
                  src={envUrls[i]}
                  alt={`Casa ${h.code}`}
                  className="v2-morph-card"
                  style={{ opacity, zIndex, transform, ["--stagger" as string]: stagger }}
                />
              );
            })}
          </div>

          <div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12 }}>
              <span style={{ padding: "5px 12px", borderRadius: 999, background: "#101622", color: "#FFF8E6", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.1em" }}>
                {t.pill}
              </span>
              <span style={{ padding: "5px 12px", borderRadius: 999, background: "rgba(16,22,34,0.08)", color: "#101622", fontSize: 10.5, fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase" }}>
                {t.badge}
              </span>
            </div>

            <h3 style={{ fontSize: "clamp(22px, 2.4vw, 30px)", fontWeight: 900, letterSpacing: "-0.02em", textTransform: "uppercase" }}>
              {t.title}
            </h3>

            {hasCreditsMode ? (
              <div style={{ margin: "14px 0 18px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
                <SolarCoin size={30} />
                <span style={{ fontSize: "clamp(34px, 4vw, 48px)", fontWeight: 900, letterSpacing: "-0.04em", color: "#101622", lineHeight: 1 }}>
                  {isAdmin ? "0" : t.costCredits}
                </span>
                <span style={{ fontSize: 16, fontWeight: 800, color: "#101622" }}>
                  {isAdmin ? "modo admin · sem desconto de saldo" : t.costCredits === 1 ? "crédito do seu saldo" : "créditos do seu saldo"}
                </span>
                {!isAdmin && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "5px 11px",
                      borderRadius: 999,
                      fontSize: 11.5,
                      fontWeight: 800,
                      background: canCoverSelected ? "rgba(16, 185, 129, 0.14)" : "rgba(217, 119, 6, 0.16)",
                      color: canCoverSelected ? "#065F46" : "#92400E"
                    }}
                  >
                    <SolarCoin size={13} />
                    <span>
                      {canCoverSelected
                        ? `Sobram ${formatCredits(remainingAfterUse)}`
                        : `Você tem ${formatCredits(availableCredits)} · faltam ${formatCredits(missingCredits)}`}
                    </span>
                  </span>
                )}
              </div>
            ) : (
              <div className="v2-odo-price">
                <span style={{ fontSize: 22, fontWeight: 800, opacity: 0.72 }}>R$</span>
                <span className="v2-odo-win">
                  <span className="v2-odo-col" style={{ transform: `translateY(-${((t.idx * 100) / 3).toFixed(2)}%)` }}>
                    <span>1</span>
                    <span>4</span>
                    <span>9</span>
                  </span>
                </span>
                <span className="v2-odo-win">
                  <span className="v2-odo-col" style={{ transform: `translateY(-${((t.idx * 100) / 3).toFixed(2)}%)` }}>
                    <span>9</span>
                    <span>9</span>
                    <span>9</span>
                  </span>
                </span>
                <span style={{ fontSize: "clamp(32px, 4vw, 46px)", fontWeight: 900, letterSpacing: "-0.04em" }}>,90</span>
                <span style={{ fontSize: 13.5, fontWeight: 600, color: "rgba(16,22,34,0.62)", marginLeft: 4 }}>pagamento único</span>
              </div>
            )}

            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 8, marginBottom: 22 }}>
              {t.bullets.map((b, idx) => (
                <li key={idx} style={{ fontSize: 14.5, lineHeight: 1.45, color: "rgba(16,22,34,0.82)", display: "flex", gap: 8 }}>
                  <span style={{ color: "#101622", fontWeight: 900 }}>✦</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <button className="v2-specular-btn" style={{ width: "100%" }} type="button" onClick={handleAction}>
              {hasCreditsMode && !canCoverSelected
                ? `Completar saldo (faltam ${formatCredits(missingCredits)}) →`
                : t.cta}
            </button>

            {hasCreditsMode && !canCoverSelected && availableCredits >= houseCost && (
              <div style={{ marginTop: 10, textAlign: "center" }}>
                <Link
                  to={`/consultar?mode=house&house=${focusHouseId}&tier=single`}
                  style={{ fontSize: 12.5, fontWeight: 700, color: "#101622", textDecoration: "underline" }}
                >
                  Ou consultar apenas a Casa {heroHouse.code} agora ({formatCredits(houseCost)}) →
                </Link>
              </div>
            )}
          </div>
        </div>

        <p style={{ marginTop: 22, textAlign: "center", fontSize: 12, color: "rgba(16,22,34,0.62)", maxWidth: "74ch", marginInline: "auto", lineHeight: 1.5 }}>
          {ui.compliance}
        </p>
      </div>
    </section>
  );
}
