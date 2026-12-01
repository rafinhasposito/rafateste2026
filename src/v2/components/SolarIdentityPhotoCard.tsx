import React, { useEffect, useRef, useState } from "react";
import { Camera, Sparkles, Upload } from "lucide-react";
import { useV2Ui } from "../i18n/useV2Ui";
import type { SupportedLocale } from "@/lib/i18n";
import { getV2UiSync } from "@/i18n/dataLoader";

export type SolarCardStyleId = "escultural" | "talisma" | "prisma";

interface SolarIdentityPhotoCardProps {
  photoUrl?: string | null;
  name: string;
  headline: string;
  subtitle: string;
  topBadge: string;
  scoreBadge: string;
  credits: number;
  styleId?: SolarCardStyleId;
  accentColor?: string;
  accentDark?: string;
  accentTicket?: string;
  symbolUrl?: string;
  onChangeStyle?: (id: SolarCardStyleId) => void;
  onUploadPhoto: (dataUrl: string) => void;
  uploading?: boolean;
  hideExternalControls?: boolean;
}

const STYLE_CONFIG: Record<
  SolarCardStyleId,
  {
    label: string;
    bg: string;
    border: string;
    glow: string;
    badgeBg: string;
    badgeBorder: string;
    badgeColor: string;
    scoreColor: string;
    titleColor: string;
    subColor: string;
    photoFade: string;
    ringColor: string;
  }
> = {
  escultural: {
    label: "Escultural",
    bg: "radial-gradient(ellipse at 50% 24%, #1A3A78 0%, #0C1B3D 52%, #060D20 100%)",
    border: "1.5px solid rgba(130, 178, 255, 0.42)",
    glow: "0 28px 64px -18px rgba(8, 22, 56, 0.72), inset 0 1px 0 rgba(255,255,255,0.22)",
    badgeBg: "rgba(9, 20, 46, 0.65)",
    badgeBorder: "1px solid rgba(245, 217, 147, 0.48)",
    badgeColor: "#F5D993",
    scoreColor: "#FFF3D1",
    titleColor: "#FFFFFF",
    subColor: "#E8C97E",
    photoFade: "linear-gradient(180deg, rgba(8,18,42,0.08) 0%, rgba(8,18,42,0.16) 44%, rgba(6,13,32,0.92) 68%, #060D20 75%, #060D20 100%)",
    ringColor: "rgba(155, 202, 255, 0.35)"
  },
  talisma: {
    label: "Talismã",
    bg: "radial-gradient(ellipse at 50% 26%, #4B3310 0%, #1C1206 54%, #0B0703 100%)",
    border: "1.5px solid rgba(245, 210, 128, 0.62)",
    glow: "0 28px 64px -18px rgba(42, 26, 4, 0.72), inset 0 1px 0 rgba(255,232,168,0.35)",
    badgeBg: "rgba(24, 15, 4, 0.72)",
    badgeBorder: "1px solid rgba(245, 210, 128, 0.58)",
    badgeColor: "#F7DC94",
    scoreColor: "#FFF2CC",
    titleColor: "#FFFDF6",
    subColor: "#EBC86E",
    photoFade: "linear-gradient(180deg, rgba(22,14,4,0.08) 0%, rgba(22,14,4,0.12) 48%, rgba(12,8,3,0.92) 78%, #0B0703 100%)",
    ringColor: "rgba(245, 210, 128, 0.42)"
  },
  prisma: {
    label: "Prisma",
    bg: "radial-gradient(ellipse at 50% 24%, #FFFFFF 0%, #F5ECE1 52%, #E8DCD0 100%)",
    border: "1.5px solid rgba(255, 255, 255, 0.96)",
    glow: "0 26px 56px -20px rgba(34, 42, 66, 0.28), inset 0 1px 0 rgba(255,255,255,1)",
    badgeBg: "#1A2948",
    badgeBorder: "1px solid rgba(26, 41, 72, 0.25)",
    badgeColor: "#FFF7E6",
    scoreColor: "#14223D",
    titleColor: "#0E1D3B",
    subColor: "#54637F",
    photoFade: "linear-gradient(180deg, rgba(255,255,255,0.02) 0%, rgba(245,236,225,0.12) 50%, rgba(244,234,222,0.94) 76%, #EFE4D8 100%)",
    ringColor: "rgba(201, 152, 58, 0.36)"
  }
};

const EmblemSvg: React.FC<{ styleId: SolarCardStyleId }> = ({ styleId }) => {
  if (styleId === "escultural") {
    return (
      <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="ps-crown-g" x1="14" y1="14" x2="66" y2="66" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF4CC" />
            <stop offset="0.45" stopColor="#E6B84C" />
            <stop offset="1" stopColor="#9E6B16" />
          </linearGradient>
        </defs>
        <circle cx="40" cy="40" r="35" stroke="url(#ps-crown-g)" strokeWidth="1.2" strokeOpacity="0.55" />
        <path
          d="M19 52L14 28L29 38L40 20L51 38L66 28L61 52H19Z"
          fill="url(#ps-crown-g)"
          stroke="#FFF7DC"
          strokeWidth="1.1"
          strokeLinejoin="round"
        />
        <rect x="21" y="55" width="38" height="5" rx="2.5" fill="url(#ps-crown-g)" />
        <circle cx="40" cy="17" r="2.6" fill="#FFF7DC" />
      </svg>
    );
  }
  if (styleId === "talisma") {
    return (
      <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id="ps-gem-g" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(36 32) rotate(50) scale(34)">
            <stop stopColor="#FFF9E6" />
            <stop offset="0.45" stopColor="#F0BE52" />
            <stop offset="1" stopColor="#8C590C" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="32" fill="url(#ps-gem-g)" fillOpacity="0.22" stroke="#F5D37E" strokeWidth="2.4" />
        <circle cx="40" cy="40" r="24" stroke="#FFF4CC" strokeWidth="1" strokeOpacity="0.7" />
        <path d="M40 16L46 34L64 40L46 46L40 64L34 46L16 40L34 34L40 16Z" fill="url(#ps-gem-g)" stroke="#FFF9E6" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width="78" height="78" viewBox="0 0 80 80" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="ps-prism-g" x1="16" y1="16" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFF6DC" />
          <stop offset="0.5" stopColor="#D7A74C" />
          <stop offset="1" stopColor="#8E6822" />
        </linearGradient>
      </defs>
      <circle cx="40" cy="40" r="32" stroke="url(#ps-prism-g)" strokeWidth="1.2" strokeOpacity="0.65" />
      <path d="M40 10L44.5 35.5L70 40L44.5 44.5L40 70L35.5 44.5L10 40L35.5 35.5L40 10Z" fill="url(#ps-prism-g)" stroke="#FFFFFF" strokeWidth="1" />
      <path d="M22 22L36 36M58 22L44 36M58 58L44 44M22 58L36 44" stroke="#C99B3B" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
};

async function compressAvatarFile(file: File, locale: SupportedLocale = "pt"): Promise<string> {
  const ic = getV2UiSync(locale).dossierCards.identityCard;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(ic.errReadImage));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(ic.errUnsupportedFormat));
      img.onload = () => {
        const size = 560;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        const scale = Math.max(size / img.width, size / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        const dx = (size - w) / 2;
        const dy = Math.min(0, (size - h) * 0.25); // prioriza rosto no topo
        ctx.drawImage(img, dx, dy, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export const SolarIdentityPhotoCard: React.FC<SolarIdentityPhotoCardProps> = ({
  photoUrl,
  name,
  headline,
  subtitle,
  topBadge,
  scoreBadge,
  credits,
  styleId = "escultural",
  accentColor,
  accentDark,
  accentTicket,
  symbolUrl,
  onChangeStyle,
  onUploadPhoto,
  uploading = false,
  hideExternalControls = true
}) => {
  const { locale, ui } = useV2Ui();
  const baseCfg = STYLE_CONFIG[styleId];
  const cfg = accentColor && accentDark
    ? {
        ...baseCfg,
        bg: `radial-gradient(ellipse at 50% 24%, ${accentColor} 0%, ${accentDark} 58%, #050811 100%)`,
        border: `1.5px solid ${accentTicket || "rgba(245, 217, 147, 0.48)"}55`,
        glow: `0 28px 64px -18px ${accentDark}CC, inset 0 1px 0 rgba(255,255,255,0.22)`,
        badgeBg: `${accentDark}B8`,
        badgeBorder: `1px solid ${accentTicket || "#F5D993"}66`,
        badgeColor: accentTicket || "#F5D993",
        subColor: accentTicket || "#F5D993",
        photoFade: `linear-gradient(180deg, rgba(6,10,18,0.06) 0%, rgba(6,10,18,0.16) 44%, ${accentDark}EB 67%, ${accentDark} 75%, ${accentDark} 100%)`,
        ringColor: `${accentTicket || "#F5D993"}58`
      }
    : baseCfg;
  const fileRef = useRef<HTMLInputElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30 });
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoUrl]);

  const hasPhoto = Boolean(photoUrl && !imgError);
  const initials = (name || "PS")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressAvatarFile(file, locale);
      onUploadPhoto(compressed);
    } catch {
      // erro tratado no pai se necessário
    } finally {
      e.target.value = "";
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 9,
      ry: (px - 0.5) * 11,
      gx: Math.round(px * 100),
      gy: Math.round(py * 100)
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%" }}>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: "none" }}
      />

      {/* Cartão Solar Pessoal integrado */}
      <div
        ref={cardRef}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 30 })}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: hideExternalControls ? "100%" : 340,
          aspectRatio: "3 / 4.25",
          borderRadius: 24,
          overflow: "hidden",
          background: cfg.bg,
          border: cfg.border,
          boxShadow: cfg.glow,
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: "transform 220ms cubic-bezier(0.22, 1, 0.36, 1), background 320ms ease",
          willChange: "transform"
        }}
      >
        {/* Halo orbital sutil */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "33%",
            width: 248,
            height: 248,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            border: `1px solid ${cfg.ringColor}`,
            pointerEvents: "none",
            zIndex: 1
          }}
        />

        {/* Foto da pessoa ocupando a metade superior com fusão suave */}
        {hasPhoto ? (
          <img
            src={photoUrl!}
            alt={name}
            onError={() => setImgError(true)}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "76%",
              objectFit: "cover",
              objectPosition: "center top",
              display: "block"
            }}
          />
        ) : (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "33%",
              transform: "translate(-50%, -50%)",
              width: 132,
              height: 132,
              borderRadius: "50%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              background: styleId === "prisma" ? "rgba(14,29,59,0.07)" : "rgba(255,255,255,0.08)",
              border: `1.5px dashed ${cfg.ringColor}`,
              color: cfg.titleColor,
              zIndex: 2
            }}
          >
            <span className="v2-serif" style={{ fontSize: 38, lineHeight: 1 }}>{initials}</span>
            <span style={{ fontSize: 10, fontWeight: 700, opacity: 0.75, marginTop: 4 }}>Sua foto aqui</span>
          </div>
        )}

        {/* Fusão cinematográfica da foto com o cartão */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: cfg.photoFade,
            pointerEvents: "none",
            zIndex: 2
          }}
        />

        {/* Brilho holográfico dinâmico no mouse */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,244,204,0.22) 0%, transparent 56%)`,
            mixBlendMode: styleId === "prisma" ? "soft-light" : "screen",
            pointerEvents: "none",
            zIndex: 3
          }}
        />

        {/* Camada de Conteúdo */}
        <div
          style={{
            position: "relative",
            zIndex: 4,
            height: "100%",
            padding: "18px 20px 22px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between"
          }}
        >
          {/* Topo: Badge + Score / Créditos */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 12px",
                borderRadius: 999,
                background: cfg.badgeBg,
                border: cfg.badgeBorder,
                color: cfg.badgeColor,
                fontSize: 9.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                backdropFilter: "blur(10px)"
              }}
            >
              <Sparkles className="w-3 h-3" />
              {topBadge}
            </span>
            <span
              className="v2-serif"
              style={{
                fontSize: 22,
                color: cfg.scoreColor,
                textShadow: styleId === "prisma" ? "none" : "0 2px 12px rgba(0,0,0,0.45)"
              }}
            >
              {scoreBadge}
            </span>
          </div>

          {/* Base: Emblema 3D do Foco + Título + Subtítulo */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 8 }}>
            <div style={{ position: "relative", display: "grid", placeItems: "center" }}>
              {accentTicket && (
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    width: 72,
                    height: 72,
                    borderRadius: "50%",
                    background: `radial-gradient(circle, ${accentTicket}55 0%, transparent 72%)`,
                    filter: "blur(8px)",
                    pointerEvents: "none"
                  }}
                />
              )}
              {symbolUrl ? (
                <img
                  src={symbolUrl}
                  alt={headline}
                  draggable={false}
                  style={{
                    position: "relative",
                    width: 82,
                    height: 82,
                    objectFit: "contain",
                    filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.48))"
                  }}
                />
              ) : (
                <div style={{ filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.38))" }}>
                  <EmblemSvg styleId={styleId} />
                </div>
              )}
            </div>

            <div>
              <h2
                className="v2-serif"
                style={{
                  fontSize: 34,
                  lineHeight: 1.02,
                  color: cfg.titleColor,
                  margin: 0
                }}
              >
                {headline}
              </h2>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 800,
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  color: cfg.subColor,
                  marginTop: 6
                }}
              >
                {subtitle}
              </div>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 600,
                  color: styleId === "prisma" ? "rgba(14,29,59,0.72)" : "rgba(255,255,255,0.72)",
                  marginTop: 7
                }}
              >
                {name} · {credits} {credits === 1 ? ui.common.creditSingular : ui.common.creditPlural}
              </div>

              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                style={{
                  marginTop: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  height: 32,
                  padding: "0 14px",
                  borderRadius: 999,
                  background: "rgba(255, 255, 255, 0.09)",
                  border: "1px solid rgba(245, 217, 147, 0.32)",
                  color: "#F5D993",
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: uploading ? "wait" : "pointer",
                  backdropFilter: "blur(8px)",
                  transition: "background 180ms ease, border-color 180ms ease"
                }}
              >
                {hasPhoto ? <Camera className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
                <span>
                  {uploading
                    ? ui.dossierCards.identityCard.savingPhoto
                    : hasPhoto
                      ? ui.dossierCards.identityCard.changePhoto
                      : ui.dossierCards.identityCard.uploadPhoto}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {!hideExternalControls && onChangeStyle && (
        <div style={{ width: "100%", maxWidth: 340, display: "flex", flexDirection: "column", gap: 10 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 6,
              padding: 4,
              borderRadius: 999,
              background: "rgba(16, 22, 34, 0.08)"
            }}
          >
            {(["escultural", "talisma", "prisma"] as SolarCardStyleId[]).map((id) => {
              const active = styleId === id;
              const styleLabel =
                id === "escultural"
                  ? ui.dossierCards.identityCard.styleEscultural
                  : id === "talisma"
                    ? ui.dossierCards.identityCard.styleTalisma
                    : ui.dossierCards.identityCard.stylePrisma;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeStyle(id)}
                  style={{
                    height: 34,
                    borderRadius: 999,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 11.5,
                    fontWeight: 800,
                    background: active ? "#101622" : "transparent",
                    color: active ? "#F5D993" : "#384357",
                    transition: "all 180ms ease"
                  }}
                >
                  {styleLabel}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SolarIdentityPhotoCard;
