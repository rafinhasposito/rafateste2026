import type { CityCoords } from "@/components/CityAutocomplete";

export const CONSULT_DRAFT_KEY = "ps_consult_draft_v1";
const DRAFT_TTL_MS = 1000 * 60 * 60 * 6; // 6 horas

export interface ConsultDraft {
  mode: "city" | "house" | "intent";
  targetCity?: string;
  targetCoords?: CityCoords;
  targetYear?: string;
  selectedHouse?: number;
  comboHouses?: number[];
  selectedIntent?: string;
  effectiveScope?: "single" | "combo3" | "full_map";
  savedAt: number;
}

export function saveConsultDraft(draft: Omit<ConsultDraft, "savedAt">): void {
  try {
    const payload: ConsultDraft = { ...draft, savedAt: Date.now() };
    sessionStorage.setItem(CONSULT_DRAFT_KEY, JSON.stringify(payload));
  } catch { /* ignore */ }
}

export function loadConsultDraft(): ConsultDraft | null {
  try {
    const raw = sessionStorage.getItem(CONSULT_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsultDraft;
    if (!parsed || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > DRAFT_TTL_MS) {
      sessionStorage.removeItem(CONSULT_DRAFT_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearConsultDraft(): void {
  try {
    sessionStorage.removeItem(CONSULT_DRAFT_KEY);
  } catch { /* ignore */ }
}
