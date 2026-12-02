import React from "react";
import { motion } from "framer-motion";
import { Check, Compass, DollarSign, Heart, ShieldAlert, Sparkles, X } from "lucide-react";

export type PipelineNodeStatus = "idle" | "active" | "yes" | "no";

export interface PipelineStep {
  id: string;
  label: string;
  sublabel?: string;
  status: PipelineNodeStatus;
  isTrap?: boolean;
  pillar?: "money" | "love" | "energy" | "trap";
}

interface PipelineProps {
  steps: PipelineStep[];
  verdictPct: number;
  verdictReady: boolean;
  verdictLabel: string;
  accentColor: string;
  accentDark: string;
  isMob?: boolean;
  activeIndex?: number;
  onStepClick?: (idx: number) => void;
}

export default function Pipeline({
  steps,
  verdictPct,
  verdictReady,
  verdictLabel,
  accentColor,
  accentDark,
  isMob = false,
  activeIndex,
  onStepClick,
}: PipelineProps) {
  const allNodes = [
    ...steps.map((s, idx) => ({
      ...s,
      isFinal: false,
      idx,
    })),
    {
      id: "verdict",
      label: verdictLabel,
      sublabel: `${verdictPct}%`,
      status: (verdictReady ? "yes" : "idle") as PipelineNodeStatus,
      isTrap: false,
      pillar: undefined,
      isFinal: true,
      idx: steps.length,
    },
  ];

  return (
    <div
      style={{
        padding: isMob ? "6px 0 18px" : "6px 4px 20px",
        borderBottom: "1px solid rgba(11, 26, 51, 0.08)",
        overflow: "hidden",
      }}
      aria-label="Fluxo de validação dos sinais"
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${allNodes.length}, minmax(0, 1fr))`,
          alignItems: "start",
          gap: isMob ? 4 : 8,
          position: "relative",
        }}
      >
        {allNodes.map((node, i) => {
          const isLast = i === allNodes.length - 1;
          const prevAnswered = i === 0 ? true : allNodes[i - 1].status === "yes" || allNodes[i - 1].status === "no";
          const isCurrent =
            typeof activeIndex === "number"
              ? activeIndex === i && !node.isFinal
              : !node.isFinal && node.status === "idle" && prevAnswered;
          const isFlowing = node.status === "yes" || node.status === "no";
          const canClick = Boolean(onStepClick && (!node.isFinal || verdictReady));

          const nodeBg = node.isFinal
            ? verdictReady
              ? "#0B1220"
              : "#FFFFFF"
            : isCurrent
              ? node.isTrap
                ? "#0B1220"
                : accentColor
              : node.status === "yes"
                ? node.isTrap
                  ? "#0B1220"
                  : accentColor
                : node.status === "no"
                  ? "#EEF2F7"
                  : "#FFFFFF";

          const nodeColor = node.isFinal
            ? verdictReady
              ? "#F5D993"
              : "#64748B"
            : isCurrent
              ? node.isTrap
                ? "#F5D993"
                : "#FFFFFF"
              : node.status === "yes"
                ? node.isTrap
                  ? "#F5D993"
                  : "#FFFFFF"
                : node.status === "no"
                  ? "#475569"
                  : "#64748B";

          const nodeBorder = node.isFinal
            ? verdictReady
              ? "1.5px solid #D99B26"
              : "1px dashed rgba(11,26,51,0.22)"
            : isCurrent
              ? `1.5px solid ${node.isTrap ? "#D99B26" : accentColor}`
              : node.status === "yes"
                ? `1.5px solid ${node.isTrap ? "#D99B26" : accentColor}`
                : "1px solid rgba(11,26,51,0.14)";

          const iconSize = isMob ? "w-3.5 h-3.5" : "w-4 h-4";
          const renderPillarIcon = () => {
            if (node.pillar === "money") return <DollarSign className={iconSize} strokeWidth={1.9} />;
            if (node.pillar === "love") return <Heart className={iconSize} strokeWidth={1.9} />;
            if (node.pillar === "energy") return <Sparkles className={iconSize} strokeWidth={1.9} />;
            if (node.pillar === "trap" || node.isTrap) return <ShieldAlert className={iconSize} strokeWidth={1.9} />;
            return <Compass className={iconSize} strokeWidth={1.9} />;
          };

          return (
            <div
              key={node.id}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                position: "relative",
              }}
            >
              {/* Animated SVG Flow Beam to Next Node */}
              {!isLast && (
                <div
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    top: isMob ? 17 : 19,
                    left: "50%",
                    width: "100%",
                    height: 4,
                    zIndex: 0,
                    pointerEvents: "none",
                  }}
                >
                  <svg width="100%" height="4" viewBox="0 0 100 4" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
                    <line
                      x1="18"
                      y1="2"
                      x2="82"
                      y2="2"
                      stroke="rgba(11,26,51,0.1)"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                    <motion.line
                      x1="18"
                      y1="2"
                      x2="82"
                      y2="2"
                      stroke={node.status === "yes" ? (node.isTrap ? "#D99B26" : accentColor) : "#94A3B8"}
                      strokeWidth="2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{
                        pathLength: isFlowing ? 1 : 0,
                        opacity: isFlowing ? 1 : 0,
                      }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    />
                  </svg>
                </div>
              )}

              {/* Clickable Circular Medallion */}
              <motion.button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onStepClick?.(i)}
                animate={{
                  scale: isCurrent ? 1.06 : 1,
                }}
                transition={{ duration: 0.28 }}
                style={{
                  position: "relative",
                  zIndex: 1,
                  width: isMob ? 36 : 40,
                  height: isMob ? 36 : 40,
                  borderRadius: 999,
                  background: nodeBg,
                  color: nodeColor,
                  border: nodeBorder,
                  display: "grid",
                  placeItems: "center",
                  cursor: canClick ? "pointer" : "default",
                  padding: 0,
                  boxShadow: isCurrent
                    ? `0 0 0 4px ${node.isTrap ? "rgba(217,155,38,0.22)" : `${accentColor}22`}`
                    : node.status === "yes" || (node.isFinal && verdictReady)
                      ? "0 8px 18px -10px rgba(11,26,51,0.36)"
                      : "none",
                  transition: "background 220ms ease, color 220ms ease, border-color 220ms ease, box-shadow 220ms ease",
                }}
              >
                {node.isFinal ? (
                  <span style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: isMob ? 10.5 : 11.5, fontWeight: 800 }}>
                    {verdictPct}%
                  </span>
                ) : isCurrent ? (
                  renderPillarIcon()
                ) : node.status === "yes" ? (
                  <Check className={iconSize} strokeWidth={2.5} />
                ) : node.status === "no" ? (
                  <X className={iconSize} strokeWidth={2.2} />
                ) : (
                  renderPillarIcon()
                )}
              </motion.button>

              {/* Refined Editorial Node Label */}
              <div
                style={{
                  marginTop: 8,
                  fontSize: isMob ? 9 : 10,
                  fontWeight: isCurrent || node.status === "yes" ? 800 : 700,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  color: isCurrent ? accentDark : node.status === "yes" || (node.isFinal && verdictReady) ? "#0B1A33" : "#64748B",
                  lineHeight: 1.25,
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  padding: "0 2px",
                }}
              >
                {node.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
