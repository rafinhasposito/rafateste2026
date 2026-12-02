import React from "react";
import { motion } from "framer-motion";
import { Check, Compass, ShieldAlert, Sparkles, X } from "lucide-react";

export type PipelineNodeStatus = "idle" | "active" | "yes" | "no";

export interface PipelineStep {
  id: string;
  label: string;
  sublabel?: string;
  status: PipelineNodeStatus;
  isTrap?: boolean;
}

interface PipelineProps {
  steps: PipelineStep[];
  verdictPct: number;
  verdictReady: boolean;
  verdictLabel: string;
  accentColor: string;
  accentDark: string;
  isMob?: boolean;
}

export default function Pipeline({
  steps,
  verdictPct,
  verdictReady,
  verdictLabel,
  accentColor,
  accentDark,
  isMob = false,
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
      isFinal: true,
      idx: steps.length,
    },
  ];

  return (
    <div
      style={{
        padding: isMob ? "14px 12px" : "18px 20px",
        borderRadius: 20,
        background: "linear-gradient(155deg, #FAF6F0 0%, #F4ECE1 100%)",
        border: "1px solid rgba(16, 22, 34, 0.08)",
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
          const isCurrent = !node.isFinal && node.status === "idle" && prevAnswered;
          const isFlowing = node.status === "yes" || node.status === "no";

          const nodeBg = node.isFinal
            ? verdictReady
              ? "#101622"
              : "#FFFFFF"
            : node.status === "yes"
              ? node.isTrap
                ? "#101622"
                : accentColor
              : node.status === "no"
                ? "#E2E8F0"
                : "#FFFFFF";

          const nodeColor = node.isFinal
            ? verdictReady
              ? "#F5D993"
              : "#64748B"
            : node.status === "yes"
              ? node.isTrap
                ? "#F5D993"
                : "#FFFFFF"
              : node.status === "no"
                ? "#475569"
                : isCurrent
                  ? accentDark
                  : "#94A3B8";

          const nodeBorder = node.isFinal
            ? verdictReady
              ? "2px solid #D99B26"
              : "1.5px dashed rgba(16,22,34,0.2)"
            : node.status === "yes"
              ? `2px solid ${node.isTrap ? "#D99B26" : accentColor}`
              : isCurrent
                ? `2px solid ${accentColor}`
                : "1.5px solid rgba(16,22,34,0.12)";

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
                    top: isMob ? 18 : 21,
                    left: "50%",
                    width: "100%",
                    height: 6,
                    zIndex: 0,
                    pointerEvents: "none",
                  }}
                >
                  <svg width="100%" height="6" viewBox="0 0 100 6" preserveAspectRatio="none" style={{ display: "block", overflow: "visible" }}>
                    <line
                      x1="14"
                      y1="3"
                      x2="86"
                      y2="3"
                      stroke="rgba(16,22,34,0.12)"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <motion.line
                      x1="14"
                      y1="3"
                      x2="86"
                      y2="3"
                      stroke={node.status === "yes" ? (node.isTrap ? "#D99B26" : accentColor) : "#94A3B8"}
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{
                        pathLength: isFlowing ? 1 : 0,
                        opacity: isFlowing ? 1 : 0,
                      }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    />
                    {node.status === "yes" && (
                      <motion.circle
                        r="3"
                        cy="3"
                        fill={node.isTrap ? "#F5D993" : accentColor}
                        initial={{ cx: 14, opacity: 0 }}
                        animate={{ cx: [14, 86], opacity: [0, 1, 1, 0] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                  </svg>
                </div>
              )}

              {/* Node Circle */}
              <motion.div
                animate={{
                  scale: node.status === "yes" || (node.isFinal && verdictReady) ? [1, 1.08, 1] : isCurrent ? 1.04 : 1,
                }}
                transition={{ duration: 0.35 }}
                style={{
                  position: "relative",
                  zIndex: 1,
                  width: isMob ? 38 : 44,
                  height: isMob ? 38 : 44,
                  borderRadius: 14,
                  background: nodeBg,
                  color: nodeColor,
                  border: nodeBorder,
                  display: "grid",
                  placeItems: "center",
                  boxShadow:
                    node.status === "yes" || (node.isFinal && verdictReady)
                      ? "0 10px 22px -10px rgba(16,22,34,0.38)"
                      : isCurrent
                        ? `0 0 0 4px ${accentColor}22`
                        : "0 4px 10px -8px rgba(16,22,34,0.14)",
                  transition: "background 220ms ease, color 220ms ease, border-color 220ms ease",
                }}
              >
                {node.isFinal ? (
                  <span style={{ fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace", fontSize: isMob ? 11 : 12.5, fontWeight: 900 }}>
                    {verdictPct}%
                  </span>
                ) : node.status === "yes" ? (
                  <Check className={isMob ? "w-4 h-4" : "w-[18px] h-[18px]"} strokeWidth={2.6} />
                ) : node.status === "no" ? (
                  <X className={isMob ? "w-4 h-4" : "w-[18px] h-[18px]"} strokeWidth={2.4} />
                ) : node.isTrap ? (
                  <ShieldAlert className={isMob ? "w-4 h-4" : "w-[18px] h-[18px]"} />
                ) : i === 0 ? (
                  <Sparkles className={isMob ? "w-4 h-4" : "w-[18px] h-[18px]"} />
                ) : (
                  <Compass className={isMob ? "w-4 h-4" : "w-[18px] h-[18px]"} />
                )}
              </motion.div>

              {/* Node Label */}
              <div
                style={{
                  marginTop: 7,
                  fontSize: isMob ? 9.5 : 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: node.status === "yes" || (node.isFinal && verdictReady) ? "#101622" : "#54637F",
                  lineHeight: 1.2,
                  maxWidth: "100%",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  padding: "0 2px",
                }}
              >
                {node.label}
              </div>
              {!isMob && node.sublabel && !node.isFinal && (
                <div
                  style={{
                    fontSize: 10,
                    color: "#64748B",
                    marginTop: 2,
                    maxWidth: "96%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {node.sublabel}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
