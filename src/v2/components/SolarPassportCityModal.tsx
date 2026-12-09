import React, { useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X, MapPin, Loader2, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import CityAutocomplete, { type CityCoords } from "@/components/CityAutocomplete";
import { API_URL, normalizeBirthTime } from "@/lib/astro";
import { resolveSearchTerm } from "@/lib/cityAliases";
import type { SupportedLocale } from "@/lib/i18n";
import { useLocalizedData } from "@/i18n/dataLoader";
import {
  useSolarIdentity,
  type SolarConsultationSummary,
} from "../context/SolarIdentityContext";

interface ModalCopy {
  eyebrow: string;
  title: string;
  sub: string;
  cityLabel: string;
  cityPlaceholder: string;
  submitBtn: string;
  calculating: string;
  orPickSaved: string;
  missingNatalTitle: string;
  missingNatalSub: string;
  fillNatalBtn: string;
  errCity: string;
  errCalc: string;
  savedToast: string;
  housePrefix: string;
}

const COPY: Record<SupportedLocale, ModalCopy> = {
  pt: {
    eyebrow: "✦ PASSAPORTE SOLAR · REGISTRO REAL",
    title: "Onde você passou seu aniversário de {year}?",
    sub: "Informe a cidade real onde estava na virada de {year} — calculamos na hora qual Casa solar você viveu neste ano e destravamos seu roteiro mensal.",
    cityLabel: "Cidade onde passou o aniversário",
    cityPlaceholder: "Digite e escolha a cidade (ex.: São Paulo, Lisboa...)",
    submitBtn: "Calcular minha Casa de {year}",
    calculating: "Calculando via Swiss Ephemeris...",
    orPickSaved: "Ou confirme a partir de uma consulta salva de {year}:",
    missingNatalTitle: "Faltam seus Dados Natais",
    missingNatalSub: "Para calcular a Casa real de {year}, preencha primeiro sua data e cidade de nascimento na aba Dados.",
    fillNatalBtn: "Preencher Dados Natais →",
    errCity: "Selecione uma cidade válida na lista.",
    errCalc: "Não foi possível calcular agora. Tente novamente em instantes.",
    savedToast: "Aniversário de {year} registrado: Casa {code} em {city}",
    housePrefix: "Casa",
  },
  es: {
    eyebrow: "✦ PASAPORTE SOLAR · REGISTRO REAL",
    title: "¿Dónde pasaste tu cumpleaños de {year}?",
    sub: "Indica la ciudad real donde estuviste en {year} — calculamos al instante qué Casa solar viviste ese año y activamos tu guía mensual.",
    cityLabel: "Ciudad donde pasaste tu cumpleaños",
    cityPlaceholder: "Escribe y elige la ciudad (ej.: Madrid, Buenos Aires...)",
    submitBtn: "Calcular mi Casa de {year}",
    calculating: "Calculando con Swiss Ephemeris...",
    orPickSaved: "O confirma desde una consulta guardada de {year}:",
    missingNatalTitle: "Faltan tus Datos Natales",
    missingNatalSub: "Para calcular tu Casa real de {year}, completa primero tu fecha y ciudad de nacimiento en Datos.",
    fillNatalBtn: "Completar Datos Natales →",
    errCity: "Selecciona una ciudad válida de la lista.",
    errCalc: "No fue posible calcular ahora. Inténtalo nuevamente.",
    savedToast: "Cumpleaños de {year} registrado: Casa {code} en {city}",
    housePrefix: "Casa",
  },
  en: {
    eyebrow: "✦ SOLAR PASSPORT · REAL RECORD",
    title: "Where did you spend your {year} birthday?",
    sub: "Enter the real city where you spent your {year} Solar Return — we calculate your exact House immediately and unlock your monthly guide.",
    cityLabel: "City where you spent your birthday",
    cityPlaceholder: "Type and pick a city (e.g., New York, Lisbon...)",
    submitBtn: "Calculate my {year} House",
    calculating: "Calculating via Swiss Ephemeris...",
    orPickSaved: "Or confirm from a saved {year} reading:",
    missingNatalTitle: "Birth data needed",
    missingNatalSub: "To calculate your exact {year} House, first save your birth date and city under Birth Data.",
    fillNatalBtn: "Complete Birth Data →",
    errCity: "Please select a valid city from the list.",
    errCalc: "Could not calculate right now. Please try again shortly.",
    savedToast: "{year} birthday saved: House {code} in {city}",
    housePrefix: "House",
  },
  fr: {
    eyebrow: "✦ PASSEPORT SOLAIRE · LIEU RÉEL",
    title: "Où avez-vous passé votre anniversaire {year} ?",
    sub: "Indiquez la ville réelle de votre retour solaire {year} — nous calculons votre Maison exacte et activons votre feuille de route mensuelle.",
    cityLabel: "Ville de votre anniversaire",
    cityPlaceholder: "Tapez et choisissez une ville (ex. : Paris, Lisbonne...)",
    submitBtn: "Calculer ma Maison {year}",
    calculating: "Calcul Swiss Ephemeris...",
    orPickSaved: "Ou confirmez depuis une lecture {year} enregistrée :",
    missingNatalTitle: "Données de naissance requises",
    missingNatalSub: "Pour calculer votre Maison {year}, complétez d'abord votre date et ville de naissance.",
    fillNatalBtn: "Compléter mes données →",
    errCity: "Sélectionnez une ville valide dans la liste.",
    errCalc: "Calcul impossible pour le moment. Réessayez.",
    savedToast: "Anniversaire {year} enregistré : Maison {code} à {city}",
    housePrefix: "Maison",
  },
  it: {
    eyebrow: "✦ PASSAPORTO SOLARE · REGISTRO REALE",
    title: "Dove hai trascorso il tuo compleanno {year}?",
    sub: "Inserisci la città reale del tuo ritorno solare {year} — calcoliamo subito la tua Casa e attiviamo la guida mese per mese.",
    cityLabel: "Città del tuo compleanno",
    cityPlaceholder: "Scrivi e scegli la città (es.: Roma, Milano...)",
    submitBtn: "Calcola la mia Casa {year}",
    calculating: "Calcolo Swiss Ephemeris...",
    orPickSaved: "Oppure conferma da una lettura salvata del {year}:",
    missingNatalTitle: "Dati di nascita richiesti",
    missingNatalSub: "Per calcolare la Casa reale del {year}, completa prima data e città di nascita in Dati.",
    fillNatalBtn: "Completa Dati di Nascita →",
    errCity: "Seleziona una città valida dall'elenco.",
    errCalc: "Impossibile calcolare ora. Riprova tra poco.",
    savedToast: "Compleanno {year} salvato: Casa {code} a {city}",
    housePrefix: "Casa",
  },
};

async function resolveCoordsFallback(rawCity: string): Promise<{ display: string; coords: CityCoords } | null> {
  const query = resolveSearchTerm(rawCity.trim());
  if (query.length < 2) return null;
  try {
    const cityOnly = query.includes(",") ? query.split(",")[0].trim() : query;
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 3500);
    const res = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityOnly)}&count=5&language=pt&format=json`,
      { signal: ctrl.signal }
    );
    clearTimeout(t);
    if (res.ok) {
      const data = await res.json();
      const first = Array.isArray(data?.results) ? data.results[0] : null;
      if (first?.latitude != null && first?.longitude != null) {
        const parts = [first.name || rawCity.trim(), first.admin1, first.country].filter(Boolean);
        return { display: parts.join(", "), coords: { lat: Number(first.latitude), lon: Number(first.longitude) } };
      }
    }
  } catch {
    /* fall through */
  }
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 2800);
    const res = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=4`, { signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const data = await res.json();
    const features = Array.isArray(data?.features) ? data.features : [];
    const match = features.find((f: any) => {
      const osmVal = f?.properties?.osm_value;
      return osmVal !== "state" && osmVal !== "country" && osmVal !== "continent";
    });
    if (!match?.geometry?.coordinates) return null;
    const [lon, lat] = match.geometry.coordinates;
    const parts = [match.properties?.name || rawCity.trim(), match.properties?.state, match.properties?.country].filter(Boolean);
    return { display: parts.join(", "), coords: { lat: Number(lat), lon: Number(lon) } };
  } catch {
    return null;
  }
}

function getRowCityAndHouse(row: SolarConsultationSummary): { city: string; houseId: number } | null {
  const res = row.result;
  const city =
    (typeof res?.city === "string" && res.city.trim()) ||
    (typeof res?.selected_city === "string" && res.selected_city.trim()) ||
    (typeof res?.destination?.city === "string" && res.destination.city.trim()) ||
    (Array.isArray(res?.cities) && res.cities[0]?.name ? String(res.cities[0].name) : "") ||
    (typeof row.origin === "string" && row.origin.trim()) ||
    "";
  const houseId = Number(row.goal || res?.house?.id || res?.house_number || 0);
  if (!city || !Number.isInteger(houseId) || houseId < 1 || houseId > 12) return null;
  return { city, houseId };
}

export interface SolarPassportCityModalProps {
  open: boolean;
  year: number;
  initialCity?: string;
  onClose: () => void;
  onRequestEditBirth?: () => void;
}

export const SolarPassportCityModal: React.FC<SolarPassportCityModalProps> = ({
  open,
  year,
  initialCity = "",
  onClose,
  onRequestEditBirth,
}) => {
  const { locale, getHouseV2 } = useLocalizedData();
  const copy = COPY[locale] || COPY.pt;
  const { natal, consultations, savePassportYear } = useSolarIdentity();

  const [city, setCity] = useState(initialCity);
  const [coords, setCoords] = useState<CityCoords | undefined>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedOptions = consultations
    .filter((c) => Number(c.year) === year)
    .map((c) => {
      const parsed = getRowCityAndHouse(c);
      return parsed ? { id: c.id, ...parsed } : null;
    })
    .filter((v): v is { id: string; city: string; houseId: number } => Boolean(v))
    .slice(0, 4);

  const hasNatalBasics = Boolean(natal.birthDate && natal.birthCity);

  const handleConfirmSaved = async (opt: { id: string; city: string; houseId: number }) => {
    await savePassportYear({
      year,
      city: opt.city,
      houseId: opt.houseId,
      consultationId: opt.id,
      source: "consultation",
    });
    const h = getHouseV2(opt.houseId);
    toast.success(
      copy.savedToast
        .replace("{year}", String(year))
        .replace("{code}", h.code)
        .replace("{city}", opt.city)
    );
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    let finalCity = city.trim();
    let finalCoords = coords;

    if (!finalCity) {
      setError(copy.errCity);
      return;
    }

    setLoading(true);
    try {
      if (!finalCoords) {
        const fb = await resolveCoordsFallback(finalCity);
        if (fb) {
          finalCoords = fb.coords;
          finalCity = fb.display;
        }
      }
      if (!finalCoords) {
        setError(copy.errCity);
        return;
      }

      const safeTime = normalizeBirthTime(natal.birthTime || "12:00") || "12:00";
      const [yyyy, mm, dd] = natal.birthDate.split("-");
      const formattedDob = yyyy && mm && dd ? `${dd}/${mm}/${yyyy}` : natal.birthDate;

      const res = await fetch(`${API_URL}/audit_past`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: natal.fullName || "Viajante",
          place_of_birth: natal.birthCity,
          dob: formattedDob,
          time: safeTime,
          past_city: finalCity,
          past_lat: finalCoords.lat,
          past_lon: finalCoords.lon,
          target_year: Number(year),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.error || copy.errCalc);
      }
      const resolvedHouse = Number(data?.house || data?.sun_house || 1);
      const safeHouse = resolvedHouse >= 1 && resolvedHouse <= 12 ? resolvedHouse : 1;
      const shortCity = finalCity.split(",").slice(0, 2).join(",").trim() || finalCity;

      await savePassportYear({
        year,
        city: shortCity,
        houseId: safeHouse,
        returnDate: data?.return_date || null,
        source: "manual",
      });

      const h = getHouseV2(safeHouse);
      toast.success(
        copy.savedToast
          .replace("{year}", String(year))
          .replace("{code}", h.code)
          .replace("{city}", shortCity)
      );
      onClose();
    } catch (err: any) {
      setError(err?.message || copy.errCalc);
    } finally {
      setLoading(false);
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="passport-city-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9650,
            background: "rgba(8, 12, 22, 0.66)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 460,
              maxHeight: "90svh",
              overflowY: "auto",
              borderRadius: 24,
              background: "#FFFDF9",
              color: "#101622",
              border: "1px solid rgba(16, 22, 34, 0.1)",
              boxShadow: "0 30px 70px -20px rgba(8, 12, 22, 0.55)",
              padding: "22px 22px 24px",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.14em", color: "#9A6E14", marginBottom: 4 }}>
                  {copy.eyebrow}
                </div>
                <h2 className="v2-serif" style={{ fontSize: 22, lineHeight: 1.15, margin: 0, color: "#101622" }}>
                  {copy.title.replace("{year}", String(year))}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "1px solid rgba(16,22,34,0.12)",
                  background: "#FAF6F0",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <X size={16} />
              </button>
            </div>

            {!hasNatalBasics ? (
              <div style={{ padding: "14px 16px", borderRadius: 16, background: "#FAF6F0", border: "1px solid rgba(16,22,34,0.1)" }}>
                <div style={{ fontSize: 14, fontWeight: 800, color: "#101622", marginBottom: 4 }}>
                  {copy.missingNatalTitle}
                </div>
                <p style={{ fontSize: 13, color: "#54637F", lineHeight: 1.48, margin: "0 0 14px" }}>
                  {copy.missingNatalSub.replace("{year}", String(year))}
                </p>
                {onRequestEditBirth && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onRequestEditBirth();
                    }}
                    style={{
                      width: "100%",
                      height: 44,
                      borderRadius: 999,
                      border: 0,
                      background: "#101622",
                      color: "#FFFDF9",
                      fontSize: 13,
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    {copy.fillNatalBtn}
                  </button>
                )}
              </div>
            ) : (
              <>
                <p style={{ fontSize: 13, lineHeight: 1.48, color: "#54637F", margin: "0 0 16px" }}>
                  {copy.sub.replace(/\{year\}/g, String(year))}
                </p>

                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: "#54637F",
                        marginBottom: 6,
                      }}
                    >
                      <MapPin size={12} />
                      <span>{copy.cityLabel}</span>
                    </label>
                    <CityAutocomplete
                      value={city}
                      onChange={(val, _valid, c) => {
                        setCity(val);
                        setCoords(c);
                        setError(null);
                      }}
                      placeholder={copy.cityPlaceholder}
                      variant="light"
                      className="!min-h-[48px] !h-[48px] !rounded-[14px] !border !border-[#101622]/20 !bg-white !text-[#101622] !text-[15px] !font-semibold"
                    />
                  </div>

                  {error && (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        padding: "10px 12px",
                        borderRadius: 12,
                        background: "#FEF2F2",
                        border: "1px solid #FECACA",
                        color: "#991B1B",
                        fontSize: 12.5,
                        fontWeight: 600,
                      }}
                    >
                      <AlertCircle size={14} />
                      <span>{error}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      width: "100%",
                      height: 46,
                      borderRadius: 999,
                      border: 0,
                      background: "linear-gradient(135deg, #F5D993 0%, #D69B2B 100%)",
                      color: "#101622",
                      fontSize: 13.5,
                      fontWeight: 800,
                      cursor: loading ? "wait" : "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>{copy.calculating}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles size={14} />
                        <span>{copy.submitBtn.replace("{year}", String(year))}</span>
                      </>
                    )}
                  </button>
                </form>

                {savedOptions.length > 0 && (
                  <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid rgba(16,22,34,0.08)" }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "#54637F", marginBottom: 8 }}>
                      {copy.orPickSaved.replace("{year}", String(year))}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {savedOptions.map((opt) => {
                        const h = getHouseV2(opt.houseId);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => void handleConfirmSaved(opt)}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: 10,
                              padding: "10px 12px",
                              borderRadius: 12,
                              border: "1px solid rgba(16,22,34,0.1)",
                              background: "#FAF6F0",
                              color: "#101622",
                              cursor: "pointer",
                              textAlign: "left",
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: 12.5, fontWeight: 800, color: h.envDark }}>
                                {copy.housePrefix} {h.code} · {h.cover}
                              </div>
                              <div style={{ fontSize: 11.5, color: "#54637F", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {opt.city}
                              </div>
                            </div>
                            <CheckCircle2 size={16} style={{ color: "#9A6E14", flexShrink: 0 }} />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
