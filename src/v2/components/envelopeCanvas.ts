import type { HouseV2 } from "../data/housesV2";
import type { SupportedLocale } from "@/lib/i18n";
import { getV2UiSync, formatUiTemplate } from "@/i18n/dataLoader";

const cache = new Map<string, string>();
const backCache = new Map<string, string>();

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function getEnvelopeDataUrl(house: HouseV2, locale: SupportedLocale = "pt"): string {
  const cacheKey = `${locale}|${house.id}|${house.cover}`;
  const existing = cache.get(cacheKey);
  if (existing) return existing;
  if (typeof document === "undefined") return "";
  const envUi = getV2UiSync(locale).envelope;

  const c = document.createElement("canvas");
  const dpr = 2;
  c.width = 260 * dpr;
  c.height = 408 * dpr;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.scale(dpr, dpr);

  // Ticket sticking out of envelope
  ctx.fillStyle = house.ticket;
  ctx.beginPath();
  ctx.roundRect(24, 6, 212, 94, 14);
  ctx.fill();
  ctx.fillStyle = "rgba(16,22,34,0.22)";
  for (let i = 0; i < 6; i++) ctx.fillRect(204, 22 + i * 7, 18, i % 2 === 0 ? 3 : 2);

  // Main envelope body with semicircular thumb notch
  ctx.save();
  ctx.beginPath();
  const topY = 48;
  const nr = 26;
  const W = 260;
  const H = 404;
  ctx.moveTo(14, topY);
  ctx.lineTo(W / 2 - nr, topY);
  ctx.arc(W / 2, topY, nr, Math.PI, 0, true);
  ctx.lineTo(W - 14, topY);
  ctx.quadraticCurveTo(W - 4, topY, W - 4, topY + 12);
  ctx.lineTo(W - 4, H - 12);
  ctx.quadraticCurveTo(W - 4, H, W - 16, H);
  ctx.lineTo(16, H);
  ctx.quadraticCurveTo(4, H, 4, H - 12);
  ctx.lineTo(4, topY + 12);
  ctx.quadraticCurveTo(4, topY, 14, topY);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, topY, W, H);
  grad.addColorStop(0, house.env);
  grad.addColorStop(1, house.envDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, W, H - topY);

  // Subtle gold radial glow
  const glow = ctx.createRadialGradient(W / 2, 220, 12, W / 2, 220, 140);
  glow.addColorStop(0, "rgba(245, 217, 147, 0.16)");
  glow.addColorStop(1, "rgba(245, 217, 147, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, topY, W, H - topY);

  // Brand oval
  ctx.strokeStyle = "rgba(244,230,193,0.48)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(W / 2, 126, 66, 17, -0.18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#F5E7C3";
  ctx.font = "600 11.5px 'DM Sans', sans-serif";
  ctx.fillText(envUi.brandTop, W / 2, 125);
  ctx.font = "600 10.5px 'DM Sans', sans-serif";
  ctx.fillText(envUi.brandBottom, W / 2, 140);

  ctx.font = "400 16px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "rgba(245,231,195,0.88)";
  ctx.fillText(envUi.houseSpaced, W / 2, 186);

  ctx.font = "400 92px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "#FFF4D1";
  ctx.fillText(String(house.id), W / 2, 276);

  // Subtle orbital arcs like the 3D Home envelope
  ctx.save();
  ctx.strokeStyle = "rgba(245, 231, 195, 0.34)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(W * 0.62, 396, 128, Math.PI * 1.12, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(W * 0.72, 412, 92, Math.PI * 1.08, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = "#FFF4D1";
  ctx.beginPath();
  ctx.arc(W * 0.34, 304, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.font = "700 10.5px 'DM Sans', sans-serif";
  ctx.fillStyle = "#F5E7C3";
  ctx.fillText("— " + house.cover + " —", W / 2, 378);
  ctx.restore();

  const url = c.toDataURL("image/png");
  cache.set(cacheKey, url);
  return url;
}

const cityMysteryCache = new Map<string, string>();

export function getCityMysteryEnvelopeDataUrl(cityLabel?: string, locale: SupportedLocale = "pt"): string {
  const cleanCity = (cityLabel || "").split(",")[0].trim();
  const fallbackCity = {
    pt: "SUA CIDADE",
    es: "TU CIUDAD",
    en: "YOUR CITY",
    fr: "VOTRE VILLE",
    it: "LA TUA CITTÀ"
  }[locale];
  const topWord = {
    pt: "D E S T I N O",
    es: "D E S T I N O",
    en: "D E S T I N A T I O N",
    fr: "D E S T I N A T I O N",
    it: "D E S T I N A Z I O N E"
  }[locale];
  const displayCity = (cleanCity || fallbackCity).toUpperCase().slice(0, 22);
  const cacheKey = `${locale}|${displayCity}`;
  const existing = cityMysteryCache.get(cacheKey);
  if (existing) return existing;
  if (typeof document === "undefined") return "";
  const envUi = getV2UiSync(locale).envelope;

  const c = document.createElement("canvas");
  const dpr = 2;
  c.width = 260 * dpr;
  c.height = 408 * dpr;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.scale(dpr, dpr);

  // Gold boarding ticket peeking out
  ctx.fillStyle = "#F5D993";
  ctx.beginPath();
  ctx.roundRect(24, 6, 212, 94, 14);
  ctx.fill();
  ctx.fillStyle = "rgba(16,22,34,0.22)";
  for (let i = 0; i < 6; i++) ctx.fillRect(204, 22 + i * 7, 18, i % 2 === 0 ? 3 : 2);

  // Obsidian envelope body with semicircular thumb notch (NO house number!)
  ctx.save();
  ctx.beginPath();
  const topY = 48;
  const nr = 26;
  const W = 260;
  const H = 404;
  ctx.moveTo(14, topY);
  ctx.lineTo(W / 2 - nr, topY);
  ctx.arc(W / 2, topY, nr, Math.PI, 0, true);
  ctx.lineTo(W - 14, topY);
  ctx.quadraticCurveTo(W - 4, topY, W - 4, topY + 12);
  ctx.lineTo(W - 4, H - 12);
  ctx.quadraticCurveTo(W - 4, H, W - 16, H);
  ctx.lineTo(16, H);
  ctx.quadraticCurveTo(4, H, 4, H - 12);
  ctx.lineTo(4, topY + 12);
  ctx.quadraticCurveTo(4, topY, 14, topY);
  ctx.closePath();
  ctx.clip();

  const grad = ctx.createLinearGradient(0, topY, W, H);
  grad.addColorStop(0, "#182236");
  grad.addColorStop(1, "#0B101B");
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, W, H - topY);

  const glow = ctx.createRadialGradient(W / 2, 224, 10, W / 2, 224, 138);
  glow.addColorStop(0, "rgba(245, 217, 147, 0.22)");
  glow.addColorStop(1, "rgba(245, 217, 147, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, topY, W, H - topY);

  // Brand oval
  ctx.strokeStyle = "rgba(244,230,193,0.48)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(W / 2, 126, 66, 17, -0.18, 0, Math.PI * 2);
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.fillStyle = "#F5E7C3";
  ctx.font = "600 11.5px 'DM Sans', sans-serif";
  ctx.fillText(envUi.brandTop, W / 2, 125);
  ctx.font = "600 10.5px 'DM Sans', sans-serif";
  ctx.fillText(envUi.brandBottom, W / 2, 140);

  ctx.font = "400 12.5px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "rgba(245,231,195,0.82)";
  ctx.fillText(topWord, W / 2, 186);

  ctx.font = "400 94px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "#F5D993";
  ctx.fillText("?", W / 2, 280);

  // Subtle orbital arcs
  ctx.save();
  ctx.strokeStyle = "rgba(245, 231, 195, 0.34)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(W * 0.62, 396, 128, Math.PI * 1.12, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(W * 0.72, 412, 92, Math.PI * 1.08, Math.PI * 1.95);
  ctx.stroke();
  ctx.fillStyle = "#FFF4D1";
  ctx.beginPath();
  ctx.arc(W * 0.34, 304, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.font = "700 10.5px 'DM Sans', sans-serif";
  ctx.fillStyle = "#F5E7C3";
  ctx.fillText("— " + displayCity + " —", W / 2, 378);
  ctx.restore();

  const url = c.toDataURL("image/png");
  cityMysteryCache.set(cacheKey, url);
  return url;
}

export function getEnvelopeBackDataUrl(house: HouseV2, locale: SupportedLocale = "pt"): string {
  const cacheKey = `${locale}|${house.id}|${house.title}`;
  const existing = backCache.get(cacheKey);
  if (existing) return existing;
  if (typeof document === "undefined") return "";
  const envUi = getV2UiSync(locale).envelope;

  const c = document.createElement("canvas");
  const dpr = 2;
  c.width = 260 * dpr;
  c.height = 408 * dpr;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  ctx.scale(dpr, dpr);

  const W = 260;
  const H = 404;
  const topY = 48;

  // Peeking ticket behind flap
  ctx.fillStyle = house.ticket;
  ctx.beginPath();
  ctx.roundRect(24, 6, 212, 94, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.34)";
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.arc(W * 0.55, 60, 74, Math.PI * 1.1, Math.PI * 1.9);
  ctx.stroke();
  ctx.setLineDash([]);

  // Back envelope body (flat top with folded flap shadow, matching Print 2!)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(4, topY, W - 8, H - topY, 12);
  ctx.clip();

  const grad = ctx.createLinearGradient(0, topY, W, H);
  grad.addColorStop(0, house.env);
  grad.addColorStop(1, house.envDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, topY, W, H - topY);

  // Subtle folded envelope flap line at top
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, topY + 26);
  ctx.lineTo(W - 4, topY + 26);
  ctx.stroke();

  // Four-point star emblem
  ctx.fillStyle = "#F5E7C3";
  ctx.textAlign = "center";
  ctx.font = "400 18px 'Marcellus', Georgia, serif";
  ctx.fillText("✦", W / 2, topY + 56);

  // Title: RAIO-X DA CASA X
  ctx.font = "400 14px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "#F5E7C3";
  ctx.fillText(envUi.xrayTop, W / 2, topY + 88);
  ctx.fillText(formatUiTemplate(envUi.xrayBottom, { id: house.id }), W / 2, topY + 108);

  // Hairline
  ctx.strokeStyle = "rgba(245,231,195,0.35)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 42, topY + 124);
  ctx.lineTo(W / 2 + 42, topY + 124);
  ctx.stroke();

  // Subtitle (italic serif feel)
  ctx.font = "italic 400 13.5px Georgia, serif";
  ctx.fillStyle = "#FFF4D1";
  const subLines = wrapLines(ctx, house.title, 180).slice(0, 2);
  subLines.forEach((ln, idx) => ctx.fillText(ln, W / 2, topY + 148 + idx * 18));

  // Hairline 2
  ctx.beginPath();
  ctx.moveTo(W / 2 - 42, topY + 186);
  ctx.lineTo(W / 2 + 42, topY + 186);
  ctx.stroke();

  // "Quando escolher"
  ctx.font = "italic 600 13px Georgia, serif";
  ctx.fillStyle = "#FFF4D1";
  ctx.fillText(envUi.whenToChoose, W / 2, topY + 212);

  ctx.font = "400 11.5px 'DM Sans', sans-serif";
  ctx.fillStyle = "rgba(245,231,195,0.9)";
  const bodyLines = wrapLines(ctx, house.forWho, 184).slice(0, 4);
  bodyLines.forEach((ln, idx) => ctx.fillText(ln, W / 2, topY + 234 + idx * 16));

  // Bottom orbital emblem
  ctx.strokeStyle = "rgba(244,230,193,0.45)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(W / 2, H - 38, 42, 11, -0.22, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#FFF4D1";
  ctx.font = "400 13px 'Marcellus', Georgia, serif";
  ctx.fillText("✦", W / 2, H - 33);

  ctx.restore();

  const url = c.toDataURL("image/png");
  backCache.set(cacheKey, url);
  return url;
}

const lanyardFrontCache = new Map<string, string>();
const lanyardBackCache = new Map<string, string>();

/** Full-bleed 2x Retina Front artwork (1.6 : 2.25) — MINIMALIST LARGE-TYPE VIP PASS FOR MOBILE */
export function getLanyardFrontDataUrl(
  house: HouseV2,
  opts?: { city?: string; firstName?: string; year?: number | string; locale?: SupportedLocale }
): string {
  const locale = opts?.locale || "pt";
  const key = `v3|${locale}|${house.id}|${house.cover}|${opts?.city || ""}|${opts?.firstName || ""}|${opts?.year || ""}`;
  const existing = lanyardFrontCache.get(key);
  if (existing) return existing;
  if (typeof document === "undefined") return "";
  const envUi = getV2UiSync(locale).envelope;

  const W = 512;
  const H = 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return "";

  // Rich house gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, house.env);
  grad.addColorStop(1, house.envDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle gold radial glow behind the giant house number
  const glow = ctx.createRadialGradient(W / 2, H * 0.45, 24, W / 2, H * 0.45, 280);
  glow.addColorStop(0, "rgba(245, 217, 147, 0.25)");
  glow.addColorStop(1, "rgba(245, 217, 147, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Inner luxury hairline border
  ctx.strokeStyle = "rgba(245, 231, 195, 0.3)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, 22, W - 44, H - 44, 30);
  ctx.stroke();

  ctx.textAlign = "center";

  // Top label (big & readable on phone)
  ctx.fillStyle = "rgba(255, 244, 209, 0.94)";
  ctx.font = "800 32px 'DM Sans', sans-serif";
  ctx.fillText(envUi.vipPass, W / 2, 148);

  // C A S A
  ctx.font = "400 38px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "rgba(245, 231, 195, 0.92)";
  ctx.fillText(envUi.housePlain, W / 2, 224);

  // GIANT luminous gold House number
  ctx.font = "400 250px 'Marcellus', Georgia, serif";
  ctx.fillStyle = "#FFF4D1";
  ctx.fillText(String(house.id), W / 2, 444);

  // Signature orbital arc
  ctx.save();
  ctx.strokeStyle = "rgba(245, 231, 195, 0.34)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.arc(W * 0.62, 620, 230, Math.PI * 1.12, Math.PI * 1.92);
  ctx.stroke();
  ctx.restore();

  // Dashed divider
  ctx.strokeStyle = "rgba(245, 231, 195, 0.34)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  ctx.moveTo(54, 514);
  ctx.lineTo(W - 54, 514);
  ctx.stroke();
  ctx.setLineDash([]);

  // HUGE personalized traveler name (fits cleanly even for 10+ char names)
  const displayName = (opts?.firstName || envUi.travelerDefault).toUpperCase();
  const nameSize = displayName.length > 9 ? 44 : 56;
  ctx.font = `800 ${nameSize}px 'DM Sans', sans-serif`;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText(displayName, W / 2, 594);

  // Big year / city line
  const yearLabel = opts?.year ? formatUiTemplate(envUi.cycleYear, { year: opts.year }) : house.cover.toUpperCase();
  ctx.font = "800 30px 'DM Sans', sans-serif";
  ctx.fillStyle = house.ticket;
  ctx.fillText(yearLabel, W / 2, 648);

  const url = c.toDataURL("image/png");
  lanyardFrontCache.set(key, url);
  return url;
}

/** Full-bleed 2x Retina Back artwork — ULTRA-READABLE BIG VIP PASS CREDENTIAL FOR MOBILE */
export function getLanyardBackDataUrl(
  house: HouseV2,
  opts?: {
    firstName?: string;
    city?: string;
    returnDate?: string;
    solarHash?: string;
    score?: number;
    locale?: SupportedLocale;
  }
): string {
  const locale = opts?.locale || "pt";
  const key = `v3|${locale}|${house.id}|${opts?.firstName || ""}|${opts?.city || ""}|${opts?.returnDate || ""}|${opts?.solarHash || ""}|${opts?.score || ""}`;
  const existing = lanyardBackCache.get(key);
  if (existing) return existing;
  if (typeof document === "undefined") return "";
  const envUi = getV2UiSync(locale).envelope;

  const W = 512;
  const H = 720;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d");
  if (!ctx) return "";

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, house.envDark);
  grad.addColorStop(0.5, house.env);
  grad.addColorStop(1, house.envDark);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "rgba(245, 231, 195, 0.3)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(22, 22, W - 44, H - 44, 30);
  ctx.stroke();

  ctx.textAlign = "center";

  // Top big label
  ctx.fillStyle = "#FFF4D1";
  ctx.font = "800 32px 'DM Sans', sans-serif";
  ctx.fillText(formatUiTemplate(envUi.houseBadge, { code: house.code }), W / 2, 152);

  ctx.strokeStyle = "rgba(245, 231, 195, 0.34)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(64, 186);
  ctx.lineTo(W - 64, 186);
  ctx.stroke();

  // HUGE Name
  const name = opts?.firstName || envUi.travelerTitle;
  const nameSize = name.length > 9 ? 54 : 68;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `400 ${nameSize}px 'Marcellus', Georgia, serif`;
  ctx.fillText(name, W / 2, 286);

  // HUGE City
  const city = (opts?.city || "Londres").toUpperCase();
  const citySize = city.length > 10 ? 40 : city.length > 7 ? 48 : 58;
  ctx.fillStyle = house.ticket;
  ctx.font = `800 ${citySize}px 'DM Sans', sans-serif`;
  ctx.fillText(city, W / 2, 384);

  // HUGE Year / Short Date
  const yearMatch = (opts?.returnDate || "2027").match(/\d{4}/);
  const yearText = yearMatch ? yearMatch[0] : "2027";
  ctx.fillStyle = "#FFF4D1";
  ctx.font = "800 54px 'DM Sans', sans-serif";
  ctx.fillText(yearText, W / 2, 474);

  // HUGE Sintonia Pill
  const pillW = 310;
  const pillH = 74;
  ctx.fillStyle = "rgba(0, 0, 0, 0.32)";
  ctx.beginPath();
  ctx.roundRect((W - pillW) / 2, 526, pillW, pillH, 37);
  ctx.fill();
  ctx.strokeStyle = `${house.ticket}99`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = house.ticket;
  ctx.font = "800 38px 'DM Sans', sans-serif";
  ctx.fillText(`★ ${opts?.score ?? 98}%`, W / 2, 577);

  // Crisp VIP footer
  ctx.fillStyle = "rgba(255, 244, 209, 0.88)";
  ctx.font = "800 24px 'DM Sans', sans-serif";
  ctx.fillText(envUi.accessGranted, W / 2, 654);

  const url = c.toDataURL("image/png");
  lanyardBackCache.set(key, url);
  return url;
}
