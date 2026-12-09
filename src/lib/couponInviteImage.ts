import { COUPON_REWARD_META, type RedeemCouponRow } from "@/lib/coupons";
import { renderQrSvg } from "@/lib/qrSvg";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines;
}

function loadSvgAsImage(svgMarkup: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = encoded;
  });
}

export async function renderCouponInvitePng(
  coupon: RedeemCouponRow,
  redeemUrl: string
): Promise<Blob> {
  if (typeof document !== "undefined" && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      /* ignore */
    }
  }

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível.");

  const meta = COUPON_REWARD_META[coupon.reward_type] || COUPON_REWARD_META.full_map;

  // 1. Deep spatial dark background
  const bgGrad = ctx.createLinearGradient(0, 0, W * 0.25, H);
  bgGrad.addColorStop(0, "#0A1222");
  bgGrad.addColorStop(0.5, "#070C17");
  bgGrad.addColorStop(1, "#04070E");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle warm solar glow behind header
  const solarGlow = ctx.createRadialGradient(W / 2, 230, 20, W / 2, 230, 520);
  solarGlow.addColorStop(0, "rgba(245, 198, 92, 0.20)");
  solarGlow.addColorStop(0.52, "rgba(201, 162, 39, 0.06)");
  solarGlow.addColorStop(1, "rgba(7, 12, 23, 0)");
  ctx.fillStyle = solarGlow;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle orbital rings watermark
  ctx.save();
  ctx.strokeStyle = "rgba(245, 217, 147, 0.09)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 12]);
  ctx.beginPath();
  ctx.arc(W / 2, 240, 390, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "rgba(245, 217, 147, 0.05)";
  ctx.beginPath();
  ctx.arc(W / 2, 240, 510, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. Outer gold luxury border frame
  const frameGrad = ctx.createLinearGradient(60, 60, W - 60, H - 60);
  frameGrad.addColorStop(0, "rgba(245, 217, 147, 0.55)");
  frameGrad.addColorStop(0.5, "rgba(201, 162, 39, 0.28)");
  frameGrad.addColorStop(1, "rgba(245, 217, 147, 0.52)");
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 44);
  ctx.strokeStyle = frameGrad;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 4. Brand emblem & wordmark at top
  const emblemY = 148;
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, emblemY, 38, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(245, 217, 147, 0.12)";
  ctx.fill();
  ctx.strokeStyle = "#F5D993";
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // 4-point solar star inside emblem
  ctx.fillStyle = "#F5D993";
  ctx.beginPath();
  ctx.moveTo(W / 2, emblemY - 22);
  ctx.quadraticCurveTo(W / 2, emblemY, W / 2 + 22, emblemY);
  ctx.quadraticCurveTo(W / 2, emblemY, W / 2, emblemY + 22);
  ctx.quadraticCurveTo(W / 2, emblemY, W / 2 - 22, emblemY);
  ctx.quadraticCurveTo(W / 2, emblemY, W / 2, emblemY - 22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.fillStyle = "#FFF8E6";
  ctx.font = '400 28px "Marcellus", Georgia, serif';
  ctx.fillText("P R O T O C O L O   S O L A R", W / 2, 232);

  // VIP Pill
  const pillText = "CONVITE VIP  ·  PRESENTE DE ANIVERSÁRIO";
  ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
  const pillW = Math.max(430, ctx.measureText(pillText).width + 64);
  drawRoundedRect(ctx, (W - pillW) / 2, 268, pillW, 46, 23);
  ctx.fillStyle = "rgba(201, 162, 39, 0.16)";
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 217, 147, 0.45)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = "#F5D993";
  ctx.fillText(pillText, W / 2, 297);

  // 5. Recipient greeting + Reward title
  const recipientLine = coupon.recipient_name?.trim()
    ? `Convite especial para ${coupon.recipient_name.trim()}`
    : "Um presente para o seu próximo ciclo anual";
  ctx.fillStyle = "#F5B041";
  ctx.font = '700 27px "DM Sans", system-ui, sans-serif';
  ctx.fillText(recipientLine, W / 2, 392);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '400 58px "Marcellus", Georgia, serif';
  const titleLines = wrapTextLines(ctx, meta.label, W - 180, 2);
  let cursorY = 472;
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 68;
  }

  ctx.fillStyle = "rgba(255, 248, 230, 0.78)";
  ctx.font = '400 25px "DM Sans", system-ui, sans-serif';
  const descText =
    meta.description ||
    "Descubra como a cidade do seu aniversário ativa a Casa Solar ideal do seu novo ano.";
  const descLines = wrapTextLines(ctx, descText, W - 210, 3);
  cursorY += 6;
  for (const line of descLines) {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 36;
  }

  // 6. Central Gold-Dashed Redemption Code Box
  const boxY = Math.max(660, cursorY + 32);
  const boxW = W - 176;
  const boxH = 216;
  const boxX = 88;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 30);
  ctx.fillStyle = "rgba(255, 255, 255, 0.04)";
  ctx.fill();
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = "#F5B041";
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "rgba(245, 217, 147, 0.82)";
  ctx.font = '800 18px "DM Sans", system-ui, sans-serif';
  ctx.fillText("SEU CÓDIGO DE RESGATE", W / 2, boxY + 52);

  // Dynamically size code font so long codes always fit cleanly
  const cleanCode = coupon.code.toUpperCase();
  let codeFontSize = 68;
  ctx.font = `800 ${codeFontSize}px "JetBrains Mono", ui-monospace, monospace`;
  while (ctx.measureText(cleanCode).width > boxW - 72 && codeFontSize > 34) {
    codeFontSize -= 4;
    ctx.font = `800 ${codeFontSize}px "JetBrains Mono", ui-monospace, monospace`;
  }
  ctx.fillStyle = "#FFF3D1";
  ctx.fillText(cleanCode, W / 2, boxY + 138);

  const validityText = coupon.expires_at
    ? `Válido até ${new Date(coupon.expires_at).toLocaleDateString("pt-BR")}  ·  Uso exclusivo`
    : "Acesso digital imediato  ·  Sem cartão necessário";
  ctx.fillStyle = "rgba(255, 248, 230, 0.62)";
  ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
  ctx.fillText(validityText, W / 2, boxY + 184);

  // 7. Bottom QR Code + Redemption Instructions Panel
  const footerY = 950;
  const footerH = 290;
  drawRoundedRect(ctx, 88, footerY, W - 176, footerH, 28);
  ctx.fillStyle = "rgba(255, 255, 255, 0.045)";
  ctx.fill();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.12)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // White QR tile on the left
  const qrBoxSize = 216;
  const qrBoxX = 124;
  const qrBoxY = footerY + (footerH - qrBoxSize) / 2;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 22);
  ctx.fillStyle = "#FFFFFF";
  ctx.fill();

  try {
    const svgStr = renderQrSvg(redeemUrl);
    const qrImg = await loadSvgAsImage(svgStr);
    ctx.drawImage(qrImg, qrBoxX + 16, qrBoxY + 16, qrBoxSize - 32, qrBoxSize - 32);
  } catch {
    /* keep clean white tile fallback if SVG decode fails */
  }

  // Instructions on the right
  const textX = qrBoxX + qrBoxSize + 40;
  const textMaxW = W - 124 - textX;
  ctx.textAlign = "left";

  ctx.fillStyle = "#F5D993";
  ctx.font = '800 18px "DM Sans", system-ui, sans-serif';
  ctx.fillText("COMO RESGATAR AGORA", textX, footerY + 74);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '400 30px "Marcellus", Georgia, serif';
  ctx.fillText("Escaneie o QR Code ou acesse:", textX, footerY + 118);

  ctx.fillStyle = "#F5B041";
  ctx.font = '700 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText("protocolosolar.com.br/resgatar", textX, footerY + 162);

  ctx.fillStyle = "rgba(255, 248, 230, 0.72)";
  ctx.font = '400 21px "DM Sans", system-ui, sans-serif';
  const stepLines = wrapTextLines(
    ctx,
    "Entre na sua conta, digite o código acima e desbloqueie seu mapa solar na hora.",
    textMaxW,
    3
  );
  let sy = footerY + 206;
  for (const line of stepLines) {
    ctx.fillText(line, textX, sy);
    sy += 30;
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Falha ao exportar imagem PNG."));
    }, "image/png");
  });
}

export function buildCouponWhatsappText(
  coupon: RedeemCouponRow,
  redeemUrl: string
): string {
  const meta = COUPON_REWARD_META[coupon.reward_type] || COUPON_REWARD_META.full_map;
  const greeting = coupon.recipient_name?.trim()
    ? `Oi, ${coupon.recipient_name.trim()}! ✨`
    : "Oi! ✨";
  return [
    greeting,
    "",
    `Separei um convite VIP do *Protocolo Solar* para você: *${meta.label}* (${meta.description}).`,
    "",
    `🎟️ *Seu código de resgate:* \`${coupon.code}\``,
    `🔗 *Resgate direto aqui:* ${redeemUrl}`,
    "",
    "É só clicar no link acima (ou apontar a câmera para o QR Code da imagem) e ativar o seu presente.",
  ].join("\n");
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadCouponInvitePng(
  coupon: RedeemCouponRow,
  redeemUrl: string
): Promise<void> {
  const blob = await renderCouponInvitePng(coupon, redeemUrl);
  const safeCode = coupon.code.replace(/[^A-Z0-9_-]/gi, "").toLowerCase() || "vip";
  triggerBlobDownload(blob, `convite-protocolo-solar-${safeCode}.png`);
}

export async function shareCouponInviteWhatsapp(
  coupon: RedeemCouponRow,
  redeemUrl: string
): Promise<{ mode: "native_share" | "desktop_whatsapp" | "cancelled"; copiedImage: boolean }> {
  const blob = await renderCouponInvitePng(coupon, redeemUrl);
  const safeCode = coupon.code.replace(/[^A-Z0-9_-]/gi, "").toLowerCase() || "vip";
  const filename = `convite-protocolo-solar-${safeCode}.png`;
  const text = buildCouponWhatsappText(coupon, redeemUrl);

  // 1. Mobile (iOS / Android) — Web Share API Level 2 sends IMAGE + TEXT directly into WhatsApp
  const file = new File([blob], filename, { type: "image/png" });
  const nav = navigator as Navigator & {
    canShare?: (data: ShareData) => boolean;
  };
  const isCoarsePointer =
    typeof window !== "undefined" &&
    window.matchMedia?.("(pointer: coarse)")?.matches;

  if (isCoarsePointer && typeof nav.share === "function" && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({
        title: `Convite VIP Protocolo Solar — ${coupon.code}`,
        text,
        files: [file],
      });
      return { mode: "native_share", copiedImage: false };
    } catch (err: any) {
      if (err?.name === "AbortError") {
        return { mode: "cancelled", copiedImage: false };
      }
      // Fall through to desktop/wa.me flow on error
    }
  }

  // 2. Desktop / Fallback — copy PNG to clipboard (for instant Cmd+V / Ctrl+V) + download PNG + open WhatsApp with message
  let copiedImage = false;
  try {
    if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      copiedImage = true;
    }
  } catch {
    copiedImage = false;
  }

  triggerBlobDownload(blob, filename);

  const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(waUrl, "_blank", "noopener,noreferrer");

  return { mode: "desktop_whatsapp", copiedImage };
}
