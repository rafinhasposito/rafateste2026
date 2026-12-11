#!/usr/bin/env node
/**
 * TRAVA DE SEGURANÇA AUTOMÁTICA — BUSCA DE CIDADES & GEOCODING
 * Manual oficial: docs/01_architecture/MANUAL-BLINDADO-GEOCODING-E-CIDADES.md
 *
 * Roda automaticamente em TODO `npm run build` e em `npm run check:geocoding`.
 * Use `--live` (`npm run check:geocoding:live`) para validar também a API real no Render.
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const LIVE_MODE = process.argv.includes("--live");
const failures = [];

function check(condition, message) {
  if (!condition) failures.push(message);
}

function readRel(relPath) {
  const full = path.resolve(ROOT, relPath);
  if (!fs.existsSync(full)) {
    failures.push(`Arquivo protegido ausente: ${relPath}`);
    return "";
  }
  return fs.readFileSync(full, "utf8");
}

// 1. CityAutocomplete.tsx — language=en, Open-Meteo primary, Photon fallback, state/country scoring
const autocomplete = readRel("src/components/CityAutocomplete.tsx");
if (autocomplete) {
  check(
    autocomplete.includes("geocoding-api.open-meteo.com/v1/search"),
    "CityAutocomplete.tsx precisa usar Open-Meteo (geocoding-api.open-meteo.com) como provedor primário."
  );
  check(
    autocomplete.includes("language=en"),
    "CityAutocomplete.tsx DEVE usar language=en (NUNCA language=pt)."
  );
  check(
    !/language=pt\b/i.test(autocomplete) && !/lang=pt\b/i.test(autocomplete),
    "PROIBIDO: detectado language=pt ou lang=pt em CityAutocomplete.tsx (quebra Nominatim, Wikimedia e os outros 4 idiomas)."
  );
  check(
    autocomplete.includes("fetchPhotonFallback"),
    "CityAutocomplete.tsx precisa manter fetchPhotonFallback como reserva."
  );
  check(
    autocomplete.includes("pickBestCityMatch"),
    "CityAutocomplete.tsx precisa manter pickBestCityMatch para desempatar estado/UF e país (ex.: Surubim, Pernambuco)."
  );
  check(
    autocomplete.includes("cleanAdmin1"),
    "CityAutocomplete.tsx precisa manter cleanAdmin1 para limpar sufixos GeoNames (Region/Municipality/District)."
  );
}

// 2. cityAliases.ts — PT-BR alias coverage
const aliases = readRel("src/lib/cityAliases.ts");
if (aliases) {
  for (const requiredAlias of ["nova york", "londres", "toquio"]) {
    check(
      aliases.toLowerCase().includes(requiredAlias),
      `src/lib/cityAliases.ts perdeu o alias obrigatório "${requiredAlias}".`
    );
  }
}

// 3. Frontend API callers — MUST forward natal_lat & natal_lon alongside place_of_birth
const callers = [
  "src/v2/pages/FreeAuditV2.tsx",
  "src/v2/pages/ConsultV2.tsx",
  "src/lib/pastAuditClient.ts",
  "src/v2/components/SolarPassportCityModal.tsx",
];

for (const file of callers) {
  const src = readRel(file);
  if (!src) continue;
  check(
    src.includes("natal_lat") && src.includes("natal_lon"),
    `${file} DEVE enviar natal_lat e natal_lon junto com place_of_birth (nunca depender só do geocoder do IP do Render).`
  );
  check(
    !/language=pt\b/i.test(src) && !/lang=pt\b/i.test(src),
    `PROIBIDO: detectado language=pt ou lang=pt em ${file}.`
  );
}

// 4. Local Backend check (when sibling ../protocolo-solar-api is present in workspace)
const siblingApiDir = path.resolve(ROOT, "..", "protocolo-solar-api");
const appPyPath = path.join(siblingApiDir, "app.py");
const scannerPyPath = path.join(siblingApiDir, "house_scanner.py");
if (fs.existsSync(appPyPath) && fs.existsSync(scannerPyPath)) {
  const appPy = fs.readFileSync(appPyPath, "utf8");
  const scannerPy = fs.readFileSync(scannerPyPath, "utf8");

  check(
    appPy.includes("resolve_natal_coords_from_payload"),
    "protocolo-solar-api/app.py DEVE manter resolve_natal_coords_from_payload para aceitar natal_lat/natal_lon direto."
  );
  check(
    scannerPy.includes("geocoding-api.open-meteo.com/v1/search"),
    "protocolo-solar-api/house_scanner.py DEVE manter Open-Meteo antes de Photon/Nominatim (Render sofre bloqueio de IP em Photon/Nominatim)."
  );
  check(
    scannerPy.includes("_BR_STATE_ABBR") && scannerPy.includes("_COUNTRY_SYNONYMS"),
    "protocolo-solar-api/house_scanner.py DEVE manter pontuação de UF brasileira e sinônimos Brasil/Brazil."
  );
}

// 5. Optional Live Render + Open-Meteo smoke verification (`--live`)
async function runLiveChecks() {
  const API_URL = "https://protocolo-solar-api.onrender.com";
  const cases = [
    { label: "Surubim EN", place: "Surubim, Pernambuco, Brazil" },
    { label: "Surubim PT", place: "Surubim, Pernambuco, Brasil" },
    { label: "São Paulo", place: "São Paulo, Brazil" },
    { label: "New York", place: "New York, United States" },
    { label: "Paris", place: "Paris, France" },
  ];

  for (const c of cases) {
    try {
      const res = await fetch(`${API_URL}/audit_past`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "GuardCheck",
          place_of_birth: c.place,
          dob: "01/01/1990",
          time: "12:00",
          target_year: 2025,
          past_city: "Paris",
          past_lat: 48.8566,
          past_lon: 2.3522,
        }),
      });
      const json = await res.json().catch(() => ({}));
      check(
        res.ok && Number.isFinite(Number(json?.house)),
        `[LIVE /audit_past] Falhou para "${c.place}": HTTP ${res.status} — ${JSON.stringify(json)}`
      );
    } catch (err) {
      failures.push(`[LIVE /audit_past] Erro de rede para "${c.place}": ${err.message}`);
    }
  }

  try {
    const res = await fetch(`${API_URL}/find_all_cities`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "GuardCheck",
        place_of_birth: "Surubim, Pernambuco, Brazil",
        dob: "01/01/1990",
        time: "12:00",
        target_year: 2026,
      }),
    });
    const json = await res.json().catch(() => ({}));
    const houseCount = json?.results ? Object.keys(json.results).length : 0;
    check(
      res.ok && houseCount === 12,
      `[LIVE /find_all_cities] Falhou para Surubim: HTTP ${res.status}, casas=${houseCount}`
    );
  } catch (err) {
    failures.push(`[LIVE /find_all_cities] Erro de rede para Surubim: ${err.message}`);
  }
}

if (LIVE_MODE) {
  await runLiveChecks();
}

if (failures.length > 0) {
  console.error("\n[GEOCODING GUARD] BLOQUEADO — Regressão detectada na busca de cidades/geocoding!");
  console.error("Leia obrigatoriamente: docs/01_architecture/MANUAL-BLINDADO-GEOCODING-E-CIDADES.md\n");
  for (const f of failures) {
    console.error("  ✗ " + f);
  }
  console.error("");
  process.exit(1);
}

console.log(
  `[geocoding-guard] OK — Trava de busca de cidades/geocoding aprovada${LIVE_MODE ? " (estático + API ao vivo no Render)" : " (contrato estático)"}.`
);
