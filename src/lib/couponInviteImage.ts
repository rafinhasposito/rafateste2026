import { COUPON_REWARD_META, type CouponRewardType, type RedeemCouponRow } from "@/lib/coupons";
import { VOUCHER_CONFIGS } from "@/lib/mediaKitPrint";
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

function parsePct(v: string): number {
  return parseFloat(v) / 100;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function loadSvgAsImage(svgMarkup: string): Promise<HTMLImageElement> {
  const encoded = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
  return loadImage(encoded);
}

/**
 * Gera a imagem oficial do Voucher com o Theo (a mesma arte de "Imprimir A4")
 * já com o QR Code dinâmico e o Código de Resgate estampados exatamente
 * nas posições calibradas de cada pacote, pronta para enviar no WhatsApp.
 */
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

  const rewardType = (
    coupon.reward_type in VOUCHER_CONFIGS ? coupon.reward_type : "full_map"
  ) as CouponRewardType;
  const cfg = VOUCHER_CONFIGS[rewardType];

  // Exact A4 portrait proportion (210mm x 297mm @ 96dpi = 793.7px x 1122.5px)
  // Rendered at 1240 x 1754 for crisp WhatsApp & mobile viewing without 11MB bloat
  const W = 1240;
  const H = 1754;
  const cssScale = W / 793.7;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponível.");

  // 1. Official Canva A4 Voucher background (with Theo)
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);

  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "";
  const bgImg = await loadImage(`${origin}${cfg.path}`);

  // Draw cover-fitted to exact A4 canvas (matches CSS object-fit: cover)
  const imgRatio = bgImg.naturalWidth / Math.max(1, bgImg.naturalHeight);
  const canvasRatio = W / H;
  let drawW = W;
  let drawH = H;
  let drawX = 0;
  let drawY = 0;
  if (imgRatio > canvasRatio) {
    drawH = H;
    drawW = H * imgRatio;
    drawX = (W - drawW) / 2;
  } else {
    drawW = W;
    drawH = W / imgRatio;
    drawY = (H - drawH) / 2;
  }
  ctx.drawImage(bgImg, drawX, drawY, drawW, drawH);

  // 2. Dynamic QR Code in the exact calibrated A4 coordinates
  if (cfg.hasQr) {
    const qrX = parsePct(cfg.qrPos.left) * W;
    const qrY = parsePct(cfg.qrPos.top) * H;
    const qrOuterW = parsePct(cfg.qrPos.width) * W;
    const pad = (cfg.qrPos.bordered ? 6 : 4) * cssScale;
    const radius = (cfg.qrPos.bordered ? 10 : 6) * cssScale;
    const qrInnerSize = qrOuterW - pad * 2;
    const captionFontPx = 9 * cssScale;
    const captionMarginTop = 4 * cssScale;
    const extraCaptionH = cfg.qrPos.caption ? captionMarginTop + captionFontPx * 1.15 : 0;
    const qrOuterH = pad * 2 + qrInnerSize + extraCaptionH;

    ctx.save();
    if (cfg.qrPos.bordered) {
      ctx.shadowColor = "rgba(11, 25, 44, 0.14)";
      ctx.shadowBlur = 18 * cssScale;
      ctx.shadowOffsetY = 6 * cssScale;
    }
    drawRoundedRect(ctx, qrX, qrY, qrOuterW, qrOuterH, radius);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    if (cfg.qrPos.bordered) {
      drawRoundedRect(ctx, qrX, qrY, qrOuterW, qrOuterH, radius);
      ctx.strokeStyle = "#B58E43";
      ctx.lineWidth = 1.5 * cssScale;
      ctx.stroke();
    }

    try {
      const qrSvg = renderQrSvg(redeemUrl, "#0B192C");
      const qrImg = await loadSvgAsImage(qrSvg);
      ctx.drawImage(qrImg, qrX + pad, qrY + pad, qrInnerSize, qrInnerSize);
    } catch {
      /* keep white QR container if SVG decode fails */
    }

    if (cfg.qrPos.caption) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#6B4F1D";
      ctx.font = `700 ${captionFontPx}px "DM Sans", -apple-system, BlinkMacSystemFont, sans-serif`;
      if ("letterSpacing" in ctx) {
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.06 * captionFontPx}px`;
      }
      ctx.fillText(
        cfg.qrPos.caption.toUpperCase(),
        qrX + qrOuterW / 2,
        qrY + pad + qrInnerSize + captionMarginTop
      );
      ctx.restore();
    }
  }

  // 3. Redemption Code centered in the exact calibrated A4 box
  const codeX = parsePct(cfg.codePos.left) * W;
  const codeY = parsePct(cfg.codePos.top) * H;
  const codeW = parsePct(cfg.codePos.width) * W;
  const codeH = parsePct(cfg.codePos.height) * H;

  const baseFontPx = parseFloat(cfg.codePos.fontSize || "17") * cssScale;
  const cleanCode = coupon.code.trim().toUpperCase();

  ctx.save();
  ctx.fillStyle = "#0B192C";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let fontPx = baseFontPx;
  const setCodeFont = (px: number) => {
    ctx.font = `700 ${px}px "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace`;
    if ("letterSpacing" in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${0.08 * px}px`;
    }
  };
  setCodeFont(fontPx);
  while (ctx.measureText(cleanCode).width > codeW * 0.92 && fontPx > 14) {
    fontPx -= 1.5;
    setCodeFont(fontPx);
  }
  ctx.fillText(cleanCode, codeX + codeW / 2, codeY + codeH / 2 + fontPx * 0.03);
  ctx.restore();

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
    "É só clicar no link acima (ou apontar a câmera para o QR Code do voucher) e ativar o seu presente.",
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
  triggerBlobDownload(blob, `voucher-protocolo-solar-${safeCode}.png`);
}

export async function shareCouponInviteWhatsapp(
  coupon: RedeemCouponRow,
  redeemUrl: string
): Promise<{ mode: "native_share" | "desktop_whatsapp" | "cancelled"; copiedImage: boolean }> {
  const blob = await renderCouponInvitePng(coupon, redeemUrl);
  const safeCode = coupon.code.replace(/[^A-Z0-9_-]/gi, "").toLowerCase() || "vip";
  const filename = `voucher-protocolo-solar-${safeCode}.png`;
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
        title: `Voucher Protocolo Solar — ${coupon.code}`,
        text,
        files: [file],
      });
      return { mode: "native_share", copiedImage: false };
    } catch (err: any) {
      if (err?.name === "AbortError") {
        return { mode: "cancelled", copiedImage: false };
      }
    }
  }

  // 2. Desktop / Fallback — copy PNG to clipboard (instant Cmd+V / Ctrl+V) + download PNG + open WhatsApp with message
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
