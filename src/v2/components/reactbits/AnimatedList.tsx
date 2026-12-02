import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export interface AnimatedListItem {
  id: string | number;
  icon: React.ReactNode;
  badge?: string;
  text: string;
}

interface AnimatedListProps {
  items: AnimatedListItem[];
  accentColor: string;
  accentSoft: string;
  intervalMs?: number;
}

export default function AnimatedList({
  items,
  accentColor,
  accentSoft,
  intervalMs = 3400,
}: AnimatedListProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length <= 1) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const t = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % items.length);
    }, intervalMs);
    return () => window.clearInterval(t);
  }, [paused, items.length, intervalMs]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ display: "flex", flexDirection: "column", gap: 12 }}
    >
      <AnimatePresence initial={false}>
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <motion.button
              key={item.id}
              type="button"
              layout
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              animate={{
                scale: isActive ? 1.015 : 0.99,
                y: 0,
              }}
              transition={{
                type: "spring",
                stiffness: 380,
                damping: 30,
                delay: idx * 0.06,
              }}
              onClick={() => {
                setActiveIdx(idx);
                setPaused(true);
              }}
              style={{
                width: "100%",
                textAlign: "left",
                padding: "16px 16px",
                borderRadius: 18,
                background: isActive ? "#FFFFFF" : "rgba(255,255,255,0.82)",
                border: isActive
                  ? `1.5px solid ${accentColor}`
                  : "1px solid rgba(16,22,34,0.08)",
                boxShadow: isActive
                  ? "0 14px 30px -16px rgba(16,22,34,0.22)"
                  : "0 4px 12px -10px rgba(16,22,34,0.1)",
                display: "flex",
                alignItems: "flex-start",
                gap: 13,
                cursor: "pointer",
                transition: "background 220ms ease, border-color 220ms ease, box-shadow 220ms ease",
              }}
            >
              <span
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 12,
                  background: isActive ? accentColor : accentSoft,
                  color: isActive ? "#FFFDF9" : accentColor,
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                  transition: "background 220ms ease, color 220ms ease",
                }}
              >
                {item.icon}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                {item.badge && (
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: accentColor,
                      marginBottom: 4,
                      opacity: isActive ? 1 : 0.72,
                    }}
                  >
                    {item.badge}
                  </div>
                )}
                <p
                  style={{
                    fontSize: 14,
                    lineHeight: 1.52,
                    color: "#1E293B",
                    fontWeight: isActive ? 600 : 500,
                    margin: 0,
                  }}
                >
                  {item.text}
                </p>
              </div>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
