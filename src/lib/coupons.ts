import { supabase } from "@/integrations/supabase/client";
import type { SupportedLocale } from "@/lib/i18n";
import { formatUiTemplate, getV2UiSync } from "@/i18n/dataLoader";

export type CouponRewardType = "1_casa" | "expansao" | "full_map";

export const getCouponRewardMeta = (locale: SupportedLocale = "pt"): Record<
  CouponRewardType,
  {
    label: string;
    shortLabel: string;
    badge: string;
    credits: number;
    valueBrl: string;
    description: string;
  }
> => {
  const c = getV2UiSync(locale).coupons;
  return {
    "1_casa": {
      label: c.singleLabel,
      shortLabel: c.singleShort,
      badge: COUPON_REWARD_META["1_casa"].badge,
      credits: 1,
      valueBrl: "R$ 19,90",
      description: c.singleDesc,
    },
    expansao: {
      label: c.combo3Label,
      shortLabel: c.combo3Short,
      badge: COUPON_REWARD_META.expansao.badge,
      credits: 3,
      valueBrl: "R$ 49,90",
      description: c.combo3Desc,
    },
    full_map: {
      label: c.fullMapLabel,
      shortLabel: c.fullMapShort,
      badge: COUPON_REWARD_META.full_map.badge,
      credits: 7,
      valueBrl: "R$ 99,90",
      description: c.fullMapDesc,
    },
  };
};

export interface RedeemCouponRow {
  id: string;
  code: string;
  reward_type: CouponRewardType;
  credits_amount: number;
  recipient_name: string | null;
  note: string | null;
  max_uses: number;
  uses_count: number;
  active: boolean;
  expires_at: string | null;
  created_at: string;
}

export const COUPON_REWARD_META: Record<
  CouponRewardType,
  {
    label: string;
    shortLabel: string;
    badge: string;
    credits: number;
    valueBrl: string;
    description: string;
  }
> = {
  "1_casa": {
    label: "1 Casa ou Cidade Completa",
    shortLabel: "1 Casa (1 Crédito)",
    badge: "PRESENTE • 1 CASA SOLAR",
    credits: 1,
    valueBrl: "R$ 19,90",
    description: "Libera 1 Casa ou Cidade escolhida já com todas as 8 áreas da vida abertas.",
  },
  expansao: {
    label: "Pacote 3 Casas / Cidades (3 Créditos)",
    shortLabel: "3 Casas / Cidades (3 Créditos)",
    badge: "PRESENTE VIP • 3 CONSULTAS COMPLETAS",
    credits: 3,
    valueBrl: "R$ 49,90",
    description: "Libera até 3 Casas ou 3 Cidades completas à sua escolha (todas com as 8 áreas da vida abertas).",
  },
  full_map: {
    label: "Mapa Completo (Todas as 12 Casas)",
    shortLabel: "Mapa Completo (12 Casas)",
    badge: "PRESENTE EXCLUSIVO • MAPA COMPLETO 360º",
    credits: 7,
    valueBrl: "R$ 99,90",
    description: "Acesso total: desbloqueia TODAS as 12 Casas + todas as 8 áreas da vida na consulta escolhida.",
  },
};

const LOCAL_COUPONS_KEY = "ps_admin_coupons_v1";
const LOCAL_REDEEMED_KEY = "ps_redeemed_coupons_by_user_v1";

const readLocalCoupons = (): RedeemCouponRow[] => {
  try {
    const raw = localStorage.getItem(LOCAL_COUPONS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const writeLocalCoupons = (rows: RedeemCouponRow[]) => {
  try {
    localStorage.setItem(LOCAL_COUPONS_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage errors
  }
};

export const generateCouponCode = (prefix = "SOLAR"): string => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 símbolos sem I/O/0/1 (sem viés de módulo em 256)
  const bytes = new Uint8Array(8);
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.getRandomValues === "function") {
    cryptoObj.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[bytes[i] & 31];
  }
  const cleanPrefix = prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, "") || "SOLAR";
  return `${cleanPrefix}-${code.slice(0, 4)}-${code.slice(4, 8)}`;
};

export const listCoupons = async (): Promise<{
  rows: RedeemCouponRow[];
  dbReady: boolean;
}> => {
  const { data, error } = await (supabase as any)
    .from("redeem_codes")
    .select("*")
    .order("created_at", { ascending: false });

  if (!error && Array.isArray(data)) {
    return { rows: data as RedeemCouponRow[], dbReady: true };
  }

  return { rows: readLocalCoupons(), dbReady: false };
};

export const createCoupon = async (input: {
  code: string;
  reward_type: CouponRewardType;
  recipient_name?: string;
  note?: string;
  max_uses?: number;
  expires_at?: string | null;
  locale?: SupportedLocale;
}): Promise<{ row: RedeemCouponRow; dbReady: boolean }> => {
  const c = getV2UiSync(input.locale ?? "pt").coupons;
  const cleanCode = input.code.trim().toUpperCase().replace(/\s+/g, "-");
  if (cleanCode.length < 3) {
    throw new Error(c.errMinCode);
  }

  const meta = getCouponRewardMeta(input.locale ?? "pt")[input.reward_type];
  if (!meta) {
    throw new Error(c.errInvalidBenefit);
  }

  const { data, error } = await (supabase as any).rpc("admin_create_redeem_code_v1", {
    p_code: cleanCode,
    p_reward_type: input.reward_type,
    p_recipient_name: input.recipient_name?.trim() || null,
    p_note: input.note?.trim() || null,
    p_max_uses: Math.max(1, input.max_uses ?? 1),
    p_expires_at: input.expires_at || null,
  });

  if (!error && data) {
    return { row: data as RedeemCouponRow, dbReady: true };
  }

  const msg = String(error?.message || "");
  const isMissingRpcOrTable =
    msg.includes("Could not find the function") ||
    msg.includes("does not exist") ||
    msg.includes("relation") ||
    error?.code === "PGRST202" ||
    error?.code === "42883" ||
    error?.code === "42P01";

  if (!isMissingRpcOrTable && error) {
    if (msg.includes("duplicate key") || msg.includes("unique")) {
      throw new Error(c.errDuplicateCode);
    }
    throw new Error(msg);
  }

  // Fallback local enquanto a migration não foi rodada no Supabase remoto
  const current = readLocalCoupons();
  if (current.some((row) => row.code.toUpperCase() === cleanCode)) {
    throw new Error(c.errDuplicateCode);
  }

  const newRow: RedeemCouponRow = {
    id: crypto.randomUUID(),
    code: cleanCode,
    reward_type: input.reward_type,
    credits_amount: meta.credits,
    recipient_name: input.recipient_name?.trim() || null,
    note: input.note?.trim() || null,
    max_uses: Math.max(1, input.max_uses ?? 1),
    uses_count: 0,
    active: true,
    expires_at: input.expires_at || null,
    created_at: new Date().toISOString(),
  };

  writeLocalCoupons([newRow, ...current]);
  return { row: newRow, dbReady: false };
};

export const toggleCouponActive = async (id: string, active: boolean): Promise<void> => {
  const { error } = await (supabase as any)
    .from("redeem_codes")
    .update({ active, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    const updated = readLocalCoupons().map((c) => (c.id === id ? { ...c, active } : c));
    writeLocalCoupons(updated);
  }
};

export const deleteCoupon = async (id: string): Promise<void> => {
  const { error } = await (supabase as any).from("redeem_codes").delete().eq("id", id);
  const filtered = readLocalCoupons().filter((c) => c.id !== id);
  writeLocalCoupons(filtered);
  if (error && !String(error.message || "").includes("does not exist")) {
    // ignore if local-only
  }
};

export const redeemCouponCode = async (args: {
  code: string;
  userId: string;
  locale?: SupportedLocale;
}): Promise<{
  reward_type: CouponRewardType;
  credits_added: number;
  label: string;
}> => {
  const locale = args.locale ?? "pt";
  const c = getV2UiSync(locale).coupons;
  const rewardMeta = getCouponRewardMeta(locale);
  const cleanCode = args.code.trim().toUpperCase();
  if (!cleanCode) {
    throw new Error(c.errValidCodeRequired);
  }

  // 1. Tenta resgatar via RPC segura no Supabase (redeem_code_v1)
  const { data, error } = await (supabase as any).rpc("redeem_code_v1", {
    p_code: cleanCode,
  });

  if (!error && data) {
    if (data.success === false) {
      throw new Error(String(data.error || c.errRedeemFailed));
    }
    const rewardType = (data.reward_type || "1_casa") as CouponRewardType;
    return {
      reward_type: rewardType,
      credits_added: Number(data.credits_added || 1),
      label: String(
        locale === "pt" && data.label ? data.label : rewardMeta[rewardType]?.label || data.label || rewardMeta["1_casa"].label
      ),
    };
  }

  const msg = String(error?.message || "");
  const isMissingRpc =
    msg.includes("Could not find the function") ||
    msg.includes("does not exist") ||
    error?.code === "PGRST202" ||
    error?.code === "42883";

  if (!isMissingRpc && error) {
    throw new Error(msg.replace(/^.*RAISE EXCEPTION\s*/i, ""));
  }

  // 2. Fallback para cupons criados localmente no mesmo navegador / Admin
  const localCoupons = readLocalCoupons();
  const found = localCoupons.find((row) => row.code.toUpperCase() === cleanCode);
  if (!found) {
    throw new Error(c.errNotFound);
  }
  if (!found.active) {
    throw new Error(c.errDeactivated);
  }
  if (found.expires_at && new Date(found.expires_at).getTime() < Date.now()) {
    throw new Error(c.errExpired);
  }
  if (found.uses_count >= found.max_uses) {
    throw new Error(c.errMaxed);
  }

  const redeemedRaw = localStorage.getItem(LOCAL_REDEEMED_KEY);
  const redeemedMap: Record<string, string[]> = redeemedRaw ? JSON.parse(redeemedRaw) : {};
  const userRedeemed = redeemedMap[args.userId] || [];
  if (userRedeemed.includes(found.id)) {
    throw new Error(c.errAlreadyUsed);
  }

  const meta = rewardMeta[found.reward_type];

  const { error: adjError } = await supabase.rpc("admin_adjust_credits", {
    p_target_user_id: args.userId,
    p_amount: meta.credits,
    p_reason: formatUiTemplate(c.redeemReason, { code: found.code, label: meta.label }),
  });

  if (adjError) {
    throw new Error(c.errSqlMigration);
  }

  const nextCoupons = localCoupons.map((c) =>
    c.id === found.id ? { ...c, uses_count: c.uses_count + 1 } : c
  );
  writeLocalCoupons(nextCoupons);
  redeemedMap[args.userId] = [...userRedeemed, found.id];
  localStorage.setItem(LOCAL_REDEEMED_KEY, JSON.stringify(redeemedMap));

  return {
    reward_type: found.reward_type,
    credits_added: meta.credits,
    label: meta.label,
  };
};

export const PENDING_GIFT_CODE_KEY = "ps_pending_gift_code_v1";

export const savePendingGiftCode = (rawCode: string | null | undefined): string | null => {
  const clean = String(rawCode || "")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "");
  if (!clean || clean.length < 3) return null;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(PENDING_GIFT_CODE_KEY, clean);
    }
  } catch {
    // Ignore localStorage restrictions
  }
  return clean;
};

export const getPendingGiftCode = (): string | null => {
  try {
    if (typeof localStorage === "undefined") return null;
    const val = localStorage.getItem(PENDING_GIFT_CODE_KEY);
    const clean = String(val || "").trim().toUpperCase();
    return clean.length >= 3 ? clean : null;
  } catch {
    return null;
  }
};

export const clearPendingGiftCode = (): void => {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(PENDING_GIFT_CODE_KEY);
    }
  } catch {
    // Ignore localStorage restrictions
  }
};
