import React from "react";
import "./FrameBorder.css";

interface FrameBorderProps {
  children: React.ReactNode;
  primaryColor?: string;
  accentColor?: string;
  darkColor?: string;
  borderRadius?: number;
  className?: string;
}

/**
 * Crisp glowing frame border inspired by React Bits Pro <FrameBorder />.
 * Wraps media/cards with a luminous animated specular perimeter + subtle halo.
 */
export const FrameBorder: React.FC<FrameBorderProps> = ({
  children,
  primaryColor = "#2B6CE6",
  accentColor = "#F5D993",
  darkColor = "#0B245C",
  borderRadius = 22,
  className = ""
}) => {
  const outerRadius = borderRadius + 2;
  const beamGradient = `conic-gradient(from 0deg at 50% 50%, ${primaryColor}55 0deg, #FFF3D1 52deg, ${accentColor} 108deg, ${primaryColor}CC 175deg, ${darkColor}44 235deg, ${accentColor}EE 305deg, ${primaryColor}55 360deg)`;
  const haloGradient = `linear-gradient(135deg, ${primaryColor}66 0%, ${accentColor}88 55%, ${primaryColor}55 100%)`;

  return (
    <div
      className={`rb-frame-border ${className}`}
      style={{ borderRadius: `${outerRadius}px` }}
    >
      <div
        aria-hidden="true"
        className="rb-frame-border__halo"
        style={{ background: haloGradient }}
      />
      <div
        className="rb-frame-border__track"
        style={{ borderRadius: `${outerRadius}px` }}
      >
        <div
          aria-hidden="true"
          className="rb-frame-border__beam"
          style={{ background: beamGradient }}
        />
        <div
          className="rb-frame-border__surface"
          style={{
            borderRadius: `${borderRadius}px`,
            backgroundColor: darkColor
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export default FrameBorder;
