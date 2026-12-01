import React, { useId } from "react";

interface SolarCoinProps {
  size?: number;
  className?: string;
}

/**
 * Moeda Solar dourada vetorial (representação visual dos Créditos Solares).
 */
export const SolarCoin: React.FC<SolarCoinProps> = ({ size = 16, className = "" }) => {
  const uid = useId().replace(/:/g, "");
  const gOuter = `sc-outer-${uid}`;
  const gInner = `sc-inner-${uid}`;
  const gShine = `sc-shine-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{
        display: "inline-block",
        verticalAlign: "middle",
        flexShrink: 0,
        filter: "drop-shadow(0 1px 2px rgba(154, 99, 9, 0.35))"
      }}
    >
      <defs>
        <radialGradient id={gOuter} cx="32%" cy="26%" r="72%">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="38%" stopColor="#F5C44E" />
          <stop offset="82%" stopColor="#CE8A18" />
          <stop offset="100%" stopColor="#945C08" />
        </radialGradient>
        <linearGradient id={gInner} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE596" />
          <stop offset="55%" stopColor="#E4A229" />
          <stop offset="100%" stopColor="#AD6E0B" />
        </linearGradient>
        <linearGradient id={gShine} x1="15%" y1="5%" x2="75%" y2="75%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Borda metálica externa */}
      <circle cx="12" cy="12" r="10.8" fill={`url(#${gOuter})`} stroke="#7D4C05" strokeWidth="0.7" />
      {/* Relevo interno da moeda */}
      <circle cx="12" cy="12" r="8.1" fill={`url(#${gInner})`} stroke="#FFF4C2" strokeOpacity="0.6" strokeWidth="0.75" />
      {/* Brilho especular superior */}
      <ellipse cx="9.6" cy="8.2" rx="5.2" ry="3.2" transform="rotate(-24 9.6 8.2)" fill={`url(#${gShine})`} />
      {/* Estrela Solar central em relevo */}
      <path
        d="M12 6.6 Q12 12 17.4 12 Q12 12 12 17.4 Q12 12 6.6 12 Q12 12 12 6.6Z"
        fill="#FFF9E2"
        stroke="#8B5608"
        strokeOpacity="0.35"
        strokeWidth="0.45"
      />
    </svg>
  );
};

import type { SupportedLocale } from "@/lib/i18n";
import { getV2UiSync } from "@/i18n/dataLoader";

export function formatCredits(count: number, locale: SupportedLocale = "pt"): string {
  const { common } = getV2UiSync(locale);
  return `${count} ${count === 1 ? common.creditSingular : common.creditPlural}`;
}

export default SolarCoin;
