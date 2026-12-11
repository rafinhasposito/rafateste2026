# MANUAL BLINDADO — BUSCA DE CIDADES & GEOCODING (PROTOCOLO SOLAR)

> **STATUS: PATRIMÔNIO CRÍTICO DO PROJETO — PROIBIDO ALTERAR SEM AUTORIZAÇÃO EXPLÍCITA DE RAFAEL E SEM PASSAR NA TRAVA AUTOMÁTICA (`npm run check:geocoding` e `npm run check:geocoding:live`).**
>
> Este documento existe por exigência direta de Rafael para **nunca mais** regredir o sistema de busca de cidades, autocomplete e resolução de coordenadas — a alma do cálculo astronômico do Protocolo Solar.

---

## 1. POR QUE ESTE SISTEMA FOI PROJETADO ASSIM (A ARQUITETURA QUE FUNCIONA)

O Protocolo Solar opera em **5 idiomas (`pt / es / en / fr / it`)**, recebe cidades do **Brasil inteiro** (inclusive municípios menores como `Surubim, Pernambuco`) e do **mundo inteiro** (`New York`, `Paris`, `Tokyo`, `Nadi, Fiji`), e calcula a Revolução Solar no backend Python hospedado no **Render** (`https://protocolo-solar-api.onrender.com`).

Para funcionar **100% do tempo** sem bloqueio de IP, sem timeout e sem homônimo errado, o fluxo oficial usa **defesa em 2 camadas**:

### Camada 1 — Frontend (`solar-release-candidate`)
1. **Autocomplete & Resolução Única ([src/components/CityAutocomplete.tsx](../../src/components/CityAutocomplete.tsx)):**
   - **Provedor Primário:** Open-Meteo Geocoding API (`https://geocoding-api.open-meteo.com/v1/search`) com **`language=en`** (sempre em inglês canônico).
     - **Por quê `language=en`?** Mantém acentos nativos de cidades brasileiras (`São Paulo, Brazil`, `Surubim, Pernambuco, Brazil`, `Florianópolis, Santa Catarina, Brazil`) e evita exônimos em português (`Nova Iorque`, `Tóquio`, `Estados Unidos`) que distorcem Nominatim, Wikimedia (fotos) e os outros 4 idiomas.
   - **Tradução de Digitação PT-BR ([src/lib/cityAliases.ts](../../src/lib/cityAliases.ts)):** traduz entradas em português (inclusive parciais, ex.: `"Nova Yo"` → `"New York"`, `"Londres"` → `"London"`, `"Tóquio"` → `"Tokyo"`) **antes** de consultar o geocoder.
   - **Limpeza de Ruído GeoNames (`cleanAdmin1`):** remove sufixos administrativos que quebram geocoders (`Region`, `Municipality`, `District`, `Canton of`, `Prefecture`, etc.).
   - **Desempate por Estado/UF e País (`pickBestCityMatch`):** quando a consulta contém vírgula (ex.: `"Surubim, Pernambuco, Brazil"` ou `"Surubim, PE, Brasil"`), a Open-Meteo só busca pelo primeiro termo (`"Surubim"`) e retorna vários homônimos (`Pernambuco`, `Maranhão`, `Bahia`, `Amazonas`). `pickBestCityMatch` pontua estado/UF (`PE` ↔ `Pernambuco`) e país (`Brasil` ↔ `Brazil`) para escolher **sempre** o município exato.
   - **Fallback Secundário:** Photon (`https://photon.komoot.io/api/?lang=en`) com timeout rígido (`2.8s`) caso a Open-Meteo não devolva resultados.
2. **Contrato Obrigatório de Envio de Coordenadas à API:**
   - **TODOS** os pontos que chamam `/audit_past`, `/find_all_cities` ou `/find_city_for_house` (**[FreeAuditV2.tsx](../../src/v2/pages/FreeAuditV2.tsx)**, **[ConsultV2.tsx](../../src/v2/pages/ConsultV2.tsx)**, **[pastAuditClient.ts](../../src/lib/pastAuditClient.ts)**, **[SolarPassportCityModal.tsx](../../src/v2/components/SolarPassportCityModal.tsx)**) **DEVEM** enviar `natal_lat` e `natal_lon` (já resolvidos no navegador do usuário ou salvos no perfil) **junto com** `place_of_birth`.
   - **Por quê?** O navegador do usuário nunca sofre bloqueio de datacenter; enviando `natal_lat`/`natal_lon`, o backend pula o geocoding externo e calcula em `0 ms` de rede externa.

### Camada 2 — Backend (`protocolo-solar-api` no Render)
1. **Curto-Circuito por Coordenadas Diretas (`protocolo-solar-api/app.py` → `resolve_natal_coords_from_payload`):**
   - Em `/find_city_for_house`, `/find_all_cities` e `/audit_past`, se `natal_lat` e `natal_lon` vierem válidos no JSON, **usa diretamente sem chamar API externa nenhuma**.
2. **Cascata Resiliente de 4 Níveis (`protocolo-solar-api/house_scanner.py` → `get_natal_coordinates`):**
   - Caso um cliente chame a API apenas com texto (`place_of_birth: "Surubim, Pernambuco, Brazil"` ou `"Surubim, Pernambuco, Brasil"`), o servidor executa nesta ordem exata:
     1. **Cache em memória** (`_NATAL_GEO_CACHE`).
     2. **Banco local `PREMIUM_CITIES`** (`0 ms`, zero rede externa — resolve São Paulo, Rio, Recife, New York, Paris, Tokyo, etc. instantaneamente).
     3. **Open-Meteo Geocoding API (`language=en`)** com pontuação por estado/UF brasileira (`_BR_STATE_ABBR`) e sinônimos de país (`_COUNTRY_SYNONYMS`: `Brasil` ↔ `Brazil`, `EUA` ↔ `United States`, etc.) — **não bloqueia IPs de nuvem do Render**.
     4. **Photon** (`photon.komoot.io`) → **Nominatim** (`nominatim.openstreetmap.org`) apenas como reservas finais.

---

## 2. O QUE DÁ ERRO — OS 5 PECADOS PROIBIDOS (HISTÓRICO REAL DE FALHAS)

**NUNCA** repita nenhum dos 5 erros abaixo. Todos já aconteceram em produção e custaram horas/semanas:

| # | Erro Proibido | Sintoma Real em Produção | Por que Aconteceu | Regra Inviolável |
|---|---|---|---|---|
| **1** | Colocar `language=pt` ou `lang=pt` no `CityAutocomplete` / Open-Meteo / Photon | Cidades globais viram `"Nova Iorque, Estados Unidos"`, `"Tóquio, Japão"`, `"Paris, Île-de-France Region"`; Nominatim erra 300 km, fotos falham e outros 4 idiomas quebram. | Exônimos PT-BR não são canônicos fora do Brasil e sufixos GeoNames confundem geocoders. | **SEMPRE `language=en` / `lang=en`** + tradução de entrada via `cityAliases.ts` + limpeza em `cleanAdmin1`. |
| **2** | Depender só de `photon.komoot.io` e/ou `nominatim.openstreetmap.org` no servidor do Render (ou sem Open-Meteo no frontend) | `"Não foi possível localizar as coordenadas para: Surubim, Pernambuco, Brazil"` (e até `"São Paulo"` / `"New York"` falham com erro 500!). | **Photon e Nominatim bloqueiam/rate-limitam IPs compartilhados de datacenter (Render.com)** com HTTP 403/429/timeout. | **Open-Meteo + `PREMIUM_CITIES` local** devem SEMPRE vir antes de Photon/Nominatim no backend e no frontend. |
| **3** | Enviar `place_of_birth` sem `natal_lat`/`natal_lon` ou o `app.py` ignorar `natal_lat`/`natal_lon` | Qualquer oscilação de geocoder no Render derruba consultas mesmo quando o usuário já selecionou a cidade no autocomplete. | `app.py` chamava `get_natal_coordinates(data["place_of_birth"])` incondicionalmente e os callers do frontend não enviavam `birthCoords`. | Frontend **SEMPRE** envia `natal_lat` + `natal_lon`; backend **SEMPRE** prioriza `natal_lat` + `natal_lon` via `resolve_natal_coords_from_payload`. |
| **4** | Passar `"Cidade, Estado, País"` inteiro no `?name=` da Open-Meteo sem separar a cidade e pontuar estado/país | Open-Meteo retorna lista vazia (`[]`) com vírgula ou pega o homônimo errado (ex.: `Surubim, Bahia` em vez de `Surubim, Pernambuco`). | O parâmetro `?name=` da Open-Meteo espera apenas o nome da cidade; o filtro de estado/país precisa ser aplicado sobre os resultados. | Extrair `parts[0]` para `?name=` e pontuar `admin1` / UF / `country` com `pickBestCityMatch` (front) e `get_natal_coordinates` (back). |
| **5** | Mexer em busca de cidades sem testar `Surubim` + `São Paulo` + `Nova York` + `Paris` + `Tokyo` | Regressão silenciosa descoberta só pelo usuário final. | Build passava sem verificar contrato de geocoding. | **Trava técnica automática no build** (`scripts/verify-geocoding-guard.mjs`) + teste ao vivo `npm run check:geocoding:live`. |

---

## 3. ARQUIVOS PROTEGIDOS (EXIGEM CHECKLIST ANTES DE QUALQUER EDIÇÃO)

**Frontend (`solar-release-candidate`):**
- `src/components/CityAutocomplete.tsx`
- `src/lib/cityAliases.ts`
- `src/lib/pastAuditClient.ts`
- `src/v2/pages/FreeAuditV2.tsx` (bloco de envio ao `/audit_past`)
- `src/v2/pages/ConsultV2.tsx` (blocos de envio ao `/audit_past` e `/find_all_cities`)
- `src/v2/components/SolarPassportCityModal.tsx`
- `scripts/verify-geocoding-guard.mjs` (a própria trava — **PROIBIDO enfraquecer ou desativar**)

**Backend (`protocolo-solar-api`):**
- `app.py` (`resolve_natal_coords_from_payload` e rotas `/audit_past`, `/find_all_cities`, `/find_city_for_house`)
- `house_scanner.py` (`get_natal_coordinates`)

---

## 4. TRAVAS AUTOMÁTICAS & COMANDOS DE VALIDAÇÃO

1. **Trava automática em TODO `npm run build`:**
   - `npm run build` executa `node scripts/verify-geocoding-guard.mjs` **antes** do `vite build`.
   - Se alguém introduzir `language=pt`, `lang=pt`, remover Open-Meteo, remover `pickBestCityMatch`, ou deixar de enviar `natal_lat`/`natal_lon`, **o build FALHA imediatamente e bloqueia o deploy**.
2. **Validação estática rápida:**
   ```bash
   npm run check:geocoding
   ```
3. **Validação AO VIVO contra a API real no Render (obrigatória após qualquer mudança de geocoding/backend):**
   ```bash
   npm run check:geocoding:live
   ```
   Testa ao vivo na API de produção:
   - `Surubim, Pernambuco, Brazil` (`/audit_past` e `/find_all_cities`)
   - `Surubim, Pernambuco, Brasil` (`/audit_past`)
   - `São Paulo, Brazil` (`/audit_past`)
   - `New York, United States` (`/audit_past`)
   - `Paris, France` (`/audit_past`)
   - Autocomplete Open-Meteo para `Surubim`, `Nova York` (`New York`), `Tóquio` (`Tokyo`).

---

## 5. REFERÊNCIA DE COMMITS QUE CONSOLIDARAM ESTA BLINDAGEM

- `b5e6ad4` (`solar-release-candidate`): Padronização canônica `language=en` + `cityAliases.ts` + `cleanAdmin1`.
- `47bb712` (`protocolo-solar-api`): Aceite direto de `natal_lat`/`natal_lon` em `app.py` + cascata `Cache → PREMIUM_CITIES → Open-Meteo → Photon → Nominatim` em `house_scanner.py`.
- `4e553d8` (`solar-release-candidate`): Envio obrigatório de `natal_lat`/`natal_lon` em todos os callers + `pickBestCityMatch` por estado/país.
