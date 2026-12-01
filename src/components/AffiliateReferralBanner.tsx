import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Gift, Copy, Check, Share2, ArrowRight, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useIsAffiliate } from "@/hooks/useIsAffiliate";
import { useI18n, type SupportedLocale } from "@/lib/i18n";
import {
  buildAffiliateLink,
  buildAffiliateWhatsAppShareUrl,
  formatPartnerIdLabel,
} from "@/lib/affiliates";

const BANNER_COPY: Record<
  SupportedLocale,
  {
    toastCopied: string;
    referEarnBadge: string;
    postPurchaseTextPrefix: string;
    postPurchaseStrong: string;
    postPurchaseTextSuffix: string;
    copyMyLink: string;
    linkCopied: string;
    activateFree: string;
    partnerBadge: string;
    enjoyedCity: string;
    enjoyedDefault: string;
    activeDesc: string;
    inactiveDesc: string;
    dashboardBtn: string;
    activateAccount: string;
    simulateBtn: string;
  }
> = {
  pt: {
    toastCopied: "Seu link de indicação (20% Pix) foi copiado!",
    referEarnBadge: "Indique & Ganhe 20% no Pix",
    postPurchaseTextPrefix: "Indique 5 amigos para o Mapa Completo e receba",
    postPurchaseStrong: "R$ 99,90 de volta no Pix",
    postPurchaseTextSuffix: "— 20% em cada compra pelo seu link.",
    copyMyLink: "Copiar Meu Link",
    linkCopied: "Link Copiado!",
    activateFree: "Ativar Meu Cadastro Grátis",
    partnerBadge: "Programa de Parceiros • 20% no Pix",
    enjoyedCity: "Curtiu descobrir {city}? Ganhe indicando para seus amigos.",
    enjoyedDefault: "Curtiu seu Mapa Solar? Ganhe indicando para seus amigos.",
    activeDesc:
      "Seu cadastro ({code}) já está ativo. Cada amigo que comprar pelo seu link gera 20% direto para o seu saldo.",
    inactiveDesc:
      "Ative seu cadastro de parceiro em 10 segundos. O preço para seus amigos continua o mesmo e você recebe 20% no Pix por cada compra.",
    dashboardBtn: "Painel",
    activateAccount: "Ativar Meu Cadastro",
    simulateBtn: "Simular Ganhos",
  },
  es: {
    toastCopied: "¡Tu enlace de recomendación (20% Pix) ha sido copiado!",
    referEarnBadge: "Recomienda y gana 20% por Pix",
    postPurchaseTextPrefix: "Recomienda el Mapa Completo a 5 amigos y recibe",
    postPurchaseStrong: "R$ 99,90 de vuelta en Pix",
    postPurchaseTextSuffix: "— 20% en cada compra desde tu enlace.",
    copyMyLink: "Copiar mi enlace",
    linkCopied: "¡Enlace copiado!",
    activateFree: "Activar mi registro gratis",
    partnerBadge: "Programa de Socios • 20% por Pix",
    enjoyedCity: "¿Te gustó descubrir {city}? Gana compartiendo con tus amigos.",
    enjoyedDefault: "¿Te gustó tu Mapa Solar? Gana compartiendo con tus amigos.",
    activeDesc:
      "Tu registro ({code}) ya está activo. Cada amigo que compre con tu enlace genera 20% directo para tu saldo.",
    inactiveDesc:
      "Activa tu registro de socio en 10 segundos. El precio para tus amigos sigue igual y tú recibes 20% por Pix en cada compra.",
    dashboardBtn: "Panel",
    activateAccount: "Activar mi registro",
    simulateBtn: "Simular ganancias",
  },
  en: {
    toastCopied: "Your referral link (20% Pix) has been copied!",
    referEarnBadge: "Refer & Earn 20% via Pix",
    postPurchaseTextPrefix: "Refer 5 friends to the Full Map and get",
    postPurchaseStrong: "R$ 99,90 back via Pix",
    postPurchaseTextSuffix: "— 20% on every purchase through your link.",
    copyMyLink: "Copy My Link",
    linkCopied: "Link Copied!",
    activateFree: "Activate Free Partner Account",
    partnerBadge: "Partner Program • 20% via Pix",
    enjoyedCity: "Enjoyed discovering {city}? Earn by sharing with your friends.",
    enjoyedDefault: "Enjoyed your Solar Map? Earn by sharing with your friends.",
    activeDesc:
      "Your partner ID ({code}) is active. Every friend who buys via your link adds 20% directly to your balance.",
    inactiveDesc:
      "Activate your partner account in 10 seconds. The price stays the same for friends and you earn 20% per purchase.",
    dashboardBtn: "Dashboard",
    activateAccount: "Activate My Account",
    simulateBtn: "Simulate Earnings",
  },
  fr: {
    toastCopied: "Votre lien de parrainage (20% Pix) a été copié !",
    referEarnBadge: "Parrainez et gagnez 20% par Pix",
    postPurchaseTextPrefix: "Recommandez la Carte Complète à 5 amis et recevez",
    postPurchaseStrong: "R$ 99,90 reversés par Pix",
    postPurchaseTextSuffix: "— 20% sur chaque achat via votre lien.",
    copyMyLink: "Copier mon lien",
    linkCopied: "Lien copié !",
    activateFree: "Activer mon compte partenaire gratuit",
    partnerBadge: "Programme Partenaires • 20% par Pix",
    enjoyedCity: "Vous avez aimé découvrir {city} ? Gagnez en le partageant avec vos amis.",
    enjoyedDefault: "Votre Carte Solaire vous a plu ? Gagnez en la partageant avec vos amis.",
    activeDesc:
      "Votre compte ({code}) est déjà actif. Chaque ami qui achète via votre lien vous rapporte 20% directement sur votre solde.",
    inactiveDesc:
      "Activez votre compte partenaire en 10 secondes. Le prix reste identique pour vos amis et vous recevez 20% par achat.",
    dashboardBtn: "Tableau de bord",
    activateAccount: "Activer mon compte",
    simulateBtn: "Simuler les gains",
  },
  it: {
    toastCopied: "Il tuo link di segnalazione (20% Pix) è stato copiato!",
    referEarnBadge: "Segnala e guadagna il 20% su Pix",
    postPurchaseTextPrefix: "Presenta 5 amici alla Mappa Completa e ricevi",
    postPurchaseStrong: "R$ 99,90 di ritorno su Pix",
    postPurchaseTextSuffix: "— il 20% su ogni acquisto dal tuo link.",
    copyMyLink: "Copia il mio link",
    linkCopied: "Link copiato!",
    activateFree: "Attiva il mio account gratuito",
    partnerBadge: "Programma Partner • 20% su Pix",
    enjoyedCity: "Ti è piaciuto scoprire {city}? Guadagna condividendolo con i tuoi amici.",
    enjoyedDefault: "Ti è piaciuta la tua Mappa Solare? Guadagna condividendola con i tuoi amici.",
    activeDesc:
      "Il tuo profilo ({code}) è già attivo. Ogni amico che acquista dal tuo link genera il 20% diretto sul tuo saldo.",
    inactiveDesc:
      "Attiva il tuo account partner in 10 secondi. Il prezzo per i tuoi amici rimane invariato e tu ricevi il 20% per ogni acquisto.",
    dashboardBtn: "Pannello",
    activateAccount: "Attiva il mio account",
    simulateBtn: "Simula guadagni",
  },
};

interface AffiliateReferralBannerProps {
  variant?: "result" | "post-purchase";
  cityName?: string;
}

export const AffiliateReferralBanner = ({
  variant = "result",
  cityName,
}: AffiliateReferralBannerProps) => {
  const navigate = useNavigate();
  const { isAffiliate, affiliateCode } = useIsAffiliate();
  const { locale } = useI18n();
  const c = BANNER_COPY[locale] || BANNER_COPY.pt;
  const [copied, setCopied] = useState(false);

  const shareLink = affiliateCode ? buildAffiliateLink(affiliateCode) : null;
  const whatsappUrl = affiliateCode ? buildAffiliateWhatsAppShareUrl(affiliateCode) : null;

  const handleCopy = () => {
    if (!shareLink) return;
    navigator.clipboard.writeText(shareLink);
    setCopied(true);
    toast.success(c.toastCopied);
    setTimeout(() => setCopied(false), 2400);
  };

  if (!isAffiliate || !shareLink) {
    return null;
  }

  if (variant === "post-purchase") {
    return (
      <div className="mt-7 w-full max-w-lg mx-auto p-5 rounded-2xl border border-[#C9A227]/30 bg-[#07101A]/90 text-left space-y-3.5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/35 flex items-center justify-center text-[#F5DE98] shrink-0">
            <Gift className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <p className="font-ps-ui text-[11px] uppercase tracking-[0.18em] text-[#E8D59B] font-semibold">
              {c.referEarnBadge}
            </p>
            <p className="font-ps-ui text-sm text-[#CBD5E1] leading-relaxed">
              {c.postPurchaseTextPrefix}{" "}
              <strong className="text-[#F5DE98] font-semibold">{c.postPurchaseStrong}</strong> {c.postPurchaseTextSuffix}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {isAffiliate && shareLink ? (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? c.linkCopied : c.copyMyLink}</span>
              </button>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5 text-[#E5C158]" />
                  <span>WhatsApp</span>
                </a>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/afiliado")}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#C9A227]/16 hover:bg-[#C9A227]/26 border border-[#C9A227]/45 text-[#F5DE98] font-ps-ui text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 transition-all"
            >
              <span>{c.activateFree}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Variant "result": convite harmônico no fim da página de resultado
  return (
    <section className="w-full px-5 sm:px-6 pb-12 relative z-20">
      <div className="max-w-4xl mx-auto p-6 sm:p-8 rounded-[24px] border border-[#C9A227]/30 bg-gradient-to-b from-[#0E1A30]/92 via-[#07101C]/96 to-[#040912]/98 backdrop-blur-2xl shadow-[0_20px_55px_rgba(0,0,0,0.55)]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C9A227]/12 border border-[#C9A227]/35 text-[#F5DE98] text-[11px] font-ps-ui font-semibold uppercase tracking-[0.18em]">
              <Sparkles className="w-3 h-3 text-[#E5C158]" />
              {c.partnerBadge}
            </span>
            <h3 className="font-ps-display font-normal text-2xl sm:text-3xl text-white leading-snug">
              {cityName
                ? c.enjoyedCity.replace("{city}", cityName)
                : c.enjoyedDefault}
            </h3>
            <p className="font-ps-ui text-sm text-[#AAB6C4] leading-relaxed">
              {isAffiliate && affiliateCode
                ? c.activeDesc.replace("{code}", formatPartnerIdLabel(affiliateCode))
                : c.inactiveDesc}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2.5 shrink-0">
            {isAffiliate && shareLink ? (
              <>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? c.linkCopied : c.copyMyLink}</span>
                </button>
                <div className="flex gap-2">
                  {whatsappUrl && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#F2F4F7] font-ps-ui text-xs font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5"
                    >
                      <Share2 className="w-3.5 h-3.5 text-[#E5C158]" />
                      <span>WhatsApp</span>
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => navigate("/afiliado")}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-[#E8D59B] font-ps-ui text-xs font-semibold uppercase tracking-[0.12em]"
                  >
                    {c.dashboardBtn}
                  </button>
                </div>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => navigate("/afiliado")}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#C9A227] hover:bg-[#D9B643] text-[#02050A] font-ps-ui text-xs font-bold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <span>{c.activateAccount}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/parceiros")}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.09] border border-white/15 text-[#CBD5E1] hover:text-white font-ps-ui text-xs font-medium uppercase tracking-[0.12em] transition-all"
                >
                  {c.simulateBtn}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AffiliateReferralBanner;
