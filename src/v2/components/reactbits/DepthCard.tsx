import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface DepthCardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  maxTilt?: number;
  glareColor?: string;
}

export default function DepthCard({
  children,
  style,
  className = "",
  maxTilt = 8,
  glareColor = "rgba(255, 255, 255, 0.28)",
}: DepthCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 260, damping: 24, mass: 0.6 });
  const smoothY = useSpring(mouseY, { stiffness: 260, damping: 24, mass: 0.6 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const glareX = useTransform(smoothX, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(smoothY, [0, 1], ["0%", "100%"]);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleLeave = () => {
    setHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <div style={{ perspective: 950, display: "flex", alignSelf: "stretch", width: "100%" }}>
      <motion.div
        ref={cardRef}
        className={className}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={{
          position: "relative",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          transformStyle: "preserve-3d",
          rotateX,
          rotateY,
          overflow: "hidden",
          willChange: "transform",
          ...style,
        }}
        whileHover={{ y: -4 }}
        transition={{ type: "spring", stiffness: 320, damping: 26 }}
      >
        {/* Specular depth sheen following cursor */}
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: hovered ? 1 : 0,
            transition: "opacity 220ms ease",
            background: `radial-gradient(280px circle at var(--gx, 50%) var(--gy, 50%), ${glareColor}, transparent 70%)`,
            // @ts-expect-error CSS custom properties
            "--gx": glareX,
            "--gy": glareY,
          }}
        />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            transform: "translateZ(16px)",
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: style?.justifyContent || "flex-start",
            gap: style?.gap,
          }}
        >
          {children}
        </div>
      </motion.div>
    </div>
  );
}
