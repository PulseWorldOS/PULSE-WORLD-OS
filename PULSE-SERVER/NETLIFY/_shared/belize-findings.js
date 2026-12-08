// ============================================================================
// PULSE-SERVER/NETLIFY/_shared/belize-findings.js
// Pure Node 20/22 ESM + Supabase SQL Belize Live Findings & Long-Term Memory Engine
// Replaces legacy Firebase Cloud Functions from PulseOSLongTermMemory.js (tropicpulse.bz)
// and runs natively on pulseworld.net (Netlify + Supabase SQL).
// ============================================================================

import { getSupabaseAdmin } from "./pulse-domains.js";

export const BELIZE_LOCATION = {
  name: "San Pedro, Ambergris Caye, Belize",
  latitude: 17.92,
  longitude: -87.95,
  timezone: "America/Belize"
};

const BEL_POWER_UPDATES_URL = "https://www.bel.com.bz/PowerUpdates.aspx";

const WILDLIFE_LOCATIONS = {
  jellyfish: "North Beach",
  turtles: "Hol Chan",
  tarpon: "Boca del Rio",
  whalesharks: "Gladden Spit",
  manatees: "South Lagoon",
  stingrays: "Shark Ray Alley",
  nursesharks: "Shark Ray Alley",
  crocs: "Lagoon-side mangroves",
  iguanas: "Boca del Rio trees",
  crabs: "Shoreline",
  dolphins: "Reef-side",
  fish: "Everywhere along the reef"
};

const WEATHER_CODE_MAP = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail"
};

function cToF(c) {
  return Number(((c * 9) / 5 + 32).toFixed(1));
}

function fToC(f) {
  return Number((((f - 32) * 5) / 9).toFixed(1));
}

async function fetchJsonWithTimeout(url, timeoutMs = 8000, retries = 1) {
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "PulseWorld-BelizeFindings/1.0" },
        signal: controller.signal
      });
      if (!res.ok) {
        if ((res.status === 429 || res.status === 502 || res.status === 503) && attempt < retries) {
          await new Promise((r) => setTimeout(r, 450 * (attempt + 1)));
          continue;
        }
        throw new Error(`HTTP ${res.status} from ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
        continue;
      }
      throw lastErr;
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function fetchTextWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "PulseWorld-BelizeFindings/1.0" },
      signal: controller.signal
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

export function getWildlifeLocation(animal) {
  return WILDLIFE_LOCATIONS[String(animal || "").toLowerCase()] || "around the island";
}

function deriveWaveDirection(deg) {
  if (deg == null || Number.isNaN(Number(deg))) return null;
  const d = ((Number(deg) % 360) + 360) % 360;
  if (d < 45) return "from the north";
  if (d < 90) return "from the northeast";
  if (d < 135) return "from the east";
  if (d < 180) return "from the southeast";
  if (d < 225) return "from the south";
  if (d < 270) return "from the southwest";
  if (d < 315) return "from the west";
  return "from the northwest";
}

function computeAstronomicalMoonPhase(date = new Date()) {
  // Known new moon epoch: 2000-01-06T18:14:00Z, synodic month = 29.53058867 days
  const synodicMs = 29.53058867 * 86400 * 1000;
  const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
  const diff = date.getTime() - knownNewMoon;
  const phase = (((diff % synodicMs) + synodicMs) % synodicMs) / synodicMs;
  return Number(phase.toFixed(3));
}

function describeMoonPhase(phase) {
  const p = Number(phase || 0);
  if (p < 0.03 || p > 0.97) return "New Moon";
  if (p < 0.22) return "Waxing Crescent";
  if (p < 0.28) return "First Quarter";
  if (p < 0.47) return "Waxing Gibbous";
  if (p < 0.53) return "Full Moon";
  if (p < 0.72) return "Waning Gibbous";
  if (p < 0.78) return "Last Quarter";
  return "Waning Crescent";
}

export function parseBelPowerUpdatesHtml(html) {
  if (!html || typeof html !== "string") return [];
  const tableMatch = html.match(/<table[^>]*id="GridView1"[^>]*>([\s\S]*?)<\/table>/i);
  if (!tableMatch) return [];
  const tableHtml = tableMatch[1];
  const rows = tableHtml.split(/<\/tr>/i).map((r) => r.trim()).filter(Boolean);
  if (rows.length === 1 && /no power updates/i.test(rows[0])) return [];

  const outages = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (row.toLowerCase().includes("<th")) continue;
    const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
      m[1].replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").trim()
    );
    if (cells.length !== 5) continue;
    const [area, start, end, status, cause] = cells;
    outages.push({
      id: `bel-${Date.now()}-${i}`,
      source: "bel",
      area: area || null,
      startTime: start || null,
      endTime: end || null,
      status: status || "Unknown",
      cause: cause || "Unknown"
    });
  }
  return outages;
}

// ============================================================================
// INDIVIDUAL BELIZE COLLECTORS
// ============================================================================

export async function fetchBelizeWeather() {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${BELIZE_LOCATION.latitude}&longitude=${BELIZE_LOCATION.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,apparent_temperature` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code` +
    `&timezone=${encodeURIComponent(BELIZE_LOCATION.timezone)}`;
  const raw = await fetchJsonWithTimeout(url, 8000);
  if (!raw?.current || !raw?.daily) {
    throw new Error("Invalid weather response from Open-Meteo");
  }
  const c = raw.current;
  const tempC = Number(c.temperature_2m);
  const tempF = cToF(tempC);
  const feelsF = c.apparent_temperature != null ? cToF(Number(c.apparent_temperature)) : tempF;
  const condition = WEATHER_CODE_MAP[c.weather_code] || `Code ${c.weather_code}`;
  const highF = raw.daily.temperature_2m_max?.[0] != null ? cToF(raw.daily.temperature_2m_max[0]) : null;
  const lowF = raw.daily.temperature_2m_min?.[0] != null ? cToF(raw.daily.temperature_2m_min[0]) : null;
  const rainChance = raw.daily.precipitation_probability_max?.[0] ?? null;

  const data = {
    current: {
      ...c,
      temperature_f: tempF,
      apparent_temperature_f: feelsF,
      condition
    },
    daily: raw.daily,
    today: { highF, lowF, rainChancePct: rainChance }
  };

  const summary =
    `San Pedro weather: ${tempF}°F (${tempC}°C), feels like ${feelsF}°F, ${condition}, ` +
    `humidity ${c.relative_humidity_2m}%, wind ${c.wind_speed_10m} km/h` +
    (highF != null ? `, today's high ${highF}°F / low ${lowF}°F` : "") +
    (rainChance != null ? `, rain chance ${rainChance}%` : "") + ".";

  return { docKey: "weather", category: "weather", success: true, data, raw, summary };
}

export function computeHeatIndexFromCurrent(temp, rh, raw = null) {
  if (temp == null || rh == null) {
    throw new Error("Invalid heat index values");
  }
  let hiC;
  if (temp < 26.7) {
    hiC = Number(temp);
  } else {
    const tF = (temp * 9) / 5 + 32;
    const hiF =
      -42.379 +
      2.04901523 * tF +
      10.14333127 * rh -
      0.22475541 * tF * rh -
      0.00683783 * tF * tF -
      0.05481717 * rh * rh +
      0.00122874 * tF * tF * rh +
      0.00085282 * tF * rh * rh -
      0.00000199 * tF * tF * rh * rh;
    hiC = fToC(hiF);
  }
  const hiF = cToF(hiC);
  const advisory =
    hiF >= 105 ? "Danger — limit outdoor exertion" :
    hiF >= 95 ? "Extreme Caution — hydrate often" :
    hiF >= 85 ? "Warm tropical heat" : "Comfortable";

  const data = { heatIndex: hiC, heatIndexC: hiC, heatIndexF: hiF, tempC: temp, humidityPct: rh, advisory };
  const summary = `Heat index: ${hiF}°F (${hiC}°C) at ${rh}% humidity (${advisory}).`;
  return { docKey: "heatIndex", category: "heatIndex", success: true, data, raw, summary };
}

export async function fetchBelizeHeatIndex(prefetchedWeather = null) {
  if (prefetchedWeather?.data?.current?.temperature_2m != null && prefetchedWeather?.data?.current?.relative_humidity_2m != null) {
    return computeHeatIndexFromCurrent(
      prefetchedWeather.data.current.temperature_2m,
      prefetchedWeather.data.current.relative_humidity_2m,
      null
    );
  }
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${BELIZE_LOCATION.latitude}&longitude=${BELIZE_LOCATION.longitude}` +
    `&current=temperature_2m,relative_humidity_2m`;
  const raw = await fetchJsonWithTimeout(url, 8000);
  return computeHeatIndexFromCurrent(raw?.current?.temperature_2m, raw?.current?.relative_humidity_2m, raw);
}

export async function fetchBelizeWaves() {
  const url =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${BELIZE_LOCATION.latitude}&longitude=${BELIZE_LOCATION.longitude}` +
    `&hourly=wave_height,wave_direction,wave_period`;
  const raw = await fetchJsonWithTimeout(url, 8000);
  if (!raw?.hourly) {
    throw new Error("Invalid waves response from Open-Meteo Marine");
  }
  const time = (raw.hourly.time || []).slice(0, 24);
  const heightM = (raw.hourly.wave_height || []).slice(0, 24);
  const direction = (raw.hourly.wave_direction || []).slice(0, 24);
  const period = (raw.hourly.wave_period || []).slice(0, 24);
  const heightFt = heightM.map((m) => (m != null ? Number((m * 3.28084).toFixed(2)) : null));

  const nowFt = heightFt[0] ?? 0;
  const nowM = heightM[0] ?? 0;
  const nowPeriod = period[0] ?? 0;
  const derived = {
    currentHeightFt: nowFt,
    currentHeightM: nowM,
    currentPeriodSec: nowPeriod,
    friendlyDirection: deriveWaveDirection(direction[0]),
    swellType:
      nowPeriod < 8 ? "wind-driven chop" :
      nowPeriod < 12 ? "mixed swell" : "smooth long-period swell",
    trend3h:
      heightFt[3] != null
        ? heightFt[3] > nowFt ? "rising a little"
          : heightFt[3] < nowFt ? "calming down" : "holding steady"
        : null,
    trend6h:
      heightFt[6] != null
        ? heightFt[6] > nowFt ? "building later"
          : heightFt[6] < nowFt ? "easing later" : "steady"
        : null
  };

  const data = { time, heightM, heightFt, direction, period, derived };
  const summary =
    `Reef waves: ${nowFt} ft (${nowM} m) ${derived.friendlyDirection || ""} ` +
    `with ${nowPeriod}s ${derived.swellType}` +
    (derived.trend3h ? `, 3h trend: ${derived.trend3h}` : "") + ".";
  return { docKey: "waves", category: "waves", success: true, data, raw: { hourly_units: raw.hourly_units }, summary };
}

export async function fetchBelizeSargassum() {
  try {
    const url =
      "https://cwcgom.aoml.noaa.gov/erddap/griddap/SAI_5day.json?sargassum_index[0:1:0][0:1:0]";
    const raw = await fetchJsonWithTimeout(url, 7000);
    const val = raw?.table?.rows?.[0]?.[2];
    const value = val != null ? Number(val) : null;
    if (value !== null && !Number.isNaN(value)) {
      const level = value >= 0.05 ? "High" : value >= 0.01 ? "Moderate" : "Low";
      const data = { value, level, source: "noaa-aoml-erddap", stale: false };
      const summary = `Sargassum satellite index: ${value} (${level}).`;
      return { docKey: "sargassum", category: "sargassum", success: true, data, raw, summary };
    }
  } catch (_) {}

  // Seasonal Ambergris Caye baseline fallback when NOAA AOML ERDDAP dataset is offline/rotated
  const month = new Date().getMonth() + 1;
  const level = (month >= 4 && month <= 8) ? "Moderate-High (Peak Season)" : (month === 3 || month === 9 || month === 10) ? "Moderate (Shoulder Season)" : "Low (Off-Season)";
  const data = { value: null, level, month, source: "belize-seasonal-baseline", stale: false };
  const summary = `Sargassum outlook (San Pedro east coast): ${level} (NOAA ERDDAP satellite feed currently rotated).`;
  return { docKey: "sargassum", category: "sargassum", success: true, data, raw: null, summary };
}

export async function fetchBelizeMoon() {
  // Fast deterministic astronomical lunar cycle (zero extra Open-Meteo rate-limit hits!)
  const phase = computeAstronomicalMoonPhase(new Date());
  const phaseName = describeMoonPhase(phase);
  const data = { phase, phaseName, source: "astronomical" };
  const summary = `Moon phase: ${phaseName} (${Math.round(phase * 100)}% through lunar cycle).`;
  return { docKey: "moon", category: "moon", success: true, data, raw: null, summary };
}

export async function fetchBelizeStorms() {
  const url = "https://www.nhc.noaa.gov/CurrentStorms.json";
  const raw = await fetchJsonWithTimeout(url, 8000);
  const list = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.activeStorms)
      ? raw.activeStorms
      : [];

  const activeStorms = list.map((s) => ({
    id: s.id || null,
    name: s.name || "Unnamed",
    type: s.classification || s.type || "Storm",
    advisoryNumber: s.advisory || s.advisoryNumber || null,
    windKts: s.intensity || s.wind || null,
    pressureMb: s.pressure || null,
    lat: s.latitudeNumeric ?? s.lat ?? null,
    lon: s.longitudeNumeric ?? s.lon ?? null
  }));

  const data = { activeStorms, count: activeStorms.length, stale: false };
  const summary =
    activeStorms.length === 0
      ? "NOAA NHC Storms: No active tropical cyclones in the Atlantic/Caribbean basin."
      : `NOAA NHC Active Storms (${activeStorms.length}): ` +
        activeStorms.map((s) => `${s.type} ${s.name}`).join(", ") + ".";
  return { docKey: "storms", category: "storms", success: true, data, raw: { count: activeStorms.length }, summary };
}

export async function fetchBelizeWildlife(supabase = null) {
  const month = new Date().getMonth() + 1;
  const seasonal = {
    jellyfish: month === 8 || month === 9,
    turtles: month >= 5 && month <= 11,
    tarpon: month >= 5 && month <= 9,
    whalesharks: month >= 4 && month <= 6,
    manatees: month >= 3 && month <= 11,
    stingrays: month >= 6 && month <= 8,
    nursesharks: month >= 5 && month <= 7,
    crocs: true,
    iguanas: true,
    crabs: true,
    dolphins: true,
    fish: true
  };

  let latestByAnimal = {};
  if (supabase) {
    try {
      const { data: rows } = await supabase
        .from("pulse_wildlife_sightings")
        .select("animal, lat, lng, notes, source, sighted_at")
        .order("sighted_at", { ascending: false })
        .limit(60);
      for (const r of rows || []) {
        const key = String(r.animal || "").toLowerCase();
        if (key && !latestByAnimal[key]) {
          latestByAnimal[key] = {
            lat: r.lat,
            lng: r.lng,
            notes: r.notes || null,
            source: r.source || "user",
            sightedAt: r.sighted_at
          };
        }
      }
    } catch (_) {}
  }

  const results = {};
  const activeList = [];
  for (const [animal, active] of Object.entries(seasonal)) {
    const locationName = active ? getWildlifeLocation(animal) : null;
    results[animal] = {
      active,
      locationName,
      lastSeen: latestByAnimal[animal] || null
    };
    if (active) activeList.push(`${animal} (${locationName})`);
  }

  const summary = `Active Belize wildlife this month: ${activeList.join(", ")}.`;
  return { docKey: "wildlife", category: "wildlife", success: true, data: results, raw: seasonal, summary };
}

export async function fetchBelizePowerOutages() {
  let belOutages = [];
  let belWarning = null;
  try {
    const html = await fetchTextWithTimeout(BEL_POWER_UPDATES_URL, 7000);
    belOutages = parseBelPowerUpdatesHtml(html);
  } catch (err) {
    belWarning = err?.message || String(err);
  }

  const data = {
    outages: { bel: belOutages, engine: [] },
    count: belOutages.length,
    stale: Boolean(belWarning),
    warning: belWarning
  };
  const summary =
    belOutages.length > 0
      ? `BEL Power Updates (${belOutages.length} notices): ` +
        belOutages.slice(0, 3).map((o) => `${o.area || "Area"} (${o.status})`).join("; ") + "."
      : belWarning
        ? `BEL Power Updates: feed unreachable right now (${belWarning}).`
        : "BEL Power Updates: No active power outage notices posted on BEL.";
  return { docKey: "outages", category: "power", success: !belWarning, data, raw: { belCount: belOutages.length }, summary, errorText: belWarning };
}

// ============================================================================
// ORCHESTRATOR: REFRESH ALL BELIZE FINDINGS + PERSIST TO SUPABASE SQL
// ============================================================================

export function buildBelizeAISummary(findingsMap, updatedAt = new Date().toISOString()) {
  const parts = [];
  for (const key of ["weather", "heatIndex", "waves", "storms", "sargassum", "moon", "wildlife", "outages"]) {
    const entry = findingsMap[key];
    if (entry?.summary) parts.push(`- ${entry.summary}`);
  }
  return (
    `[LIVE BELIZE FINDINGS — ${BELIZE_LOCATION.name} | Updated ${updatedAt}]\n` +
    parts.join("\n")
  );
}

function isMissingTableError(err) {
  const msg = String(err?.message || err || "");
  const code = String(err?.code || "");
  return code === "PGRST205" || code === "42P01" || /Could not find the table|relation .* does not exist/i.test(msg);
}

let _inMemoryBelizeCache = null;
let _inMemoryBelizeCachedAt = 0;

export async function refreshAllBelizeFindings({ saveToSupabase = true } = {}) {
  const startedAt = Date.now();
  let supabase = null;
  let dbStatus = "not_requested";
  let dbError = null;

  if (saveToSupabase) {
    try {
      supabase = getSupabaseAdmin();
      dbStatus = "connected";
    } catch (err) {
      dbStatus = "unconfigured";
      dbError = err?.message || String(err);
    }
  }

  // Fetch weather first (1 Open-Meteo call instead of 3!) so heatIndex reuses it cleanly with zero rate-limiting
  const [weatherOutcome, wavesOutcome, sargOutcome, moonOutcome, stormsOutcome, wildlifeOutcome, outagesOutcome] =
    await Promise.allSettled([
      fetchBelizeWeather(),
      fetchBelizeWaves(),
      fetchBelizeSargassum(),
      fetchBelizeMoon(),
      fetchBelizeStorms(),
      fetchBelizeWildlife(supabase),
      fetchBelizePowerOutages()
    ]);

  const weatherSuccessObj = weatherOutcome.status === "fulfilled" ? weatherOutcome.value : null;
  const heatOutcome = await Promise.allSettled([fetchBelizeHeatIndex(weatherSuccessObj)]).then((a) => a[0]);

  const keyedOutcomes = [
    ["weather", weatherOutcome],
    ["heatIndex", heatOutcome],
    ["waves", wavesOutcome],
    ["sargassum", sargOutcome],
    ["moon", moonOutcome],
    ["storms", stormsOutcome],
    ["wildlife", wildlifeOutcome],
    ["outages", outagesOutcome]
  ];

  const updatedAt = new Date().toISOString();
  const findings = {};

  for (const [key, outcome] of keyedOutcomes) {
    if (outcome.status === "fulfilled") {
      findings[key] = { ...outcome.value, updatedAt };
    } else {
      const errMsg = outcome.reason?.message || String(outcome.reason);
      findings[key] = {
        docKey: key,
        category: key,
        success: false,
        data: { stale: true },
        raw: null,
        summary: `${key}: temporarily unavailable (${errMsg}).`,
        errorText: errMsg,
        updatedAt
      };
    }
  }

  const aiSummary = buildBelizeAISummary(findings, updatedAt);

  if (supabase && saveToSupabase) {
    try {
      const envRows = Object.values(findings).map((f) => ({
        doc_key: f.docKey,
        category: f.category,
        location: BELIZE_LOCATION.name,
        data: f.data || {},
        raw: f.raw || null,
        summary: f.summary || null,
        success: Boolean(f.success),
        error_text: f.errorText || null,
        updated_at: updatedAt
      }));

      const { error: envErr } = await supabase
        .from("pulse_belize_environment")
        .upsert(envRows, { onConflict: "doc_key" });

      if (envErr) {
        if (isMissingTableError(envErr)) {
          dbStatus = "setup_sql_required";
          dbError = "Run PULSE-SERVER/NETLIFY/sql/pulse_longterm_memory.sql once in Supabase SQL Editor.";
        } else {
          dbStatus = "write_error";
          dbError = envErr.message;
        }
      } else {
        dbStatus = "saved";
        // Best-effort history append + long-term memory snapshot upsert
        const histRows = Object.values(findings).map((f) => ({
          doc_key: f.docKey,
          category: f.category,
          data: f.data || {},
          summary: f.summary || null,
          success: Boolean(f.success),
          error_text: f.errorText || null,
          recorded_at: updatedAt
        }));
        await supabase.from("pulse_belize_history").insert(histRows).catch(() => {});

        await supabase
          .from("pulse_longterm_memory")
          .upsert(
            {
              namespace: "belize",
              topic: "live_san_pedro_conditions",
              title: "Live San Pedro & Ambergris Caye Belize Conditions",
              content: aiSummary,
              source_url: "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=belize",
              tags: ["belize", "san pedro", "ambergris caye", "weather", "waves", "sargassum", "wildlife", "storms", "power", "moon"],
              metadata: { location: BELIZE_LOCATION, updatedAt },
              created_by: "pulse-belize-cron",
              updated_at: updatedAt
            },
            { onConflict: "namespace,topic" }
          )
          .catch(() => {});
      }
    } catch (err) {
      dbStatus = isMissingTableError(err) ? "setup_sql_required" : "write_error";
      dbError = err?.message || String(err);
    }
  }

  const succeeded = Object.values(findings).filter((f) => f.success).length;
  const payload = {
    ok: true,
    location: BELIZE_LOCATION,
    updatedAt,
    elapsedMs: Date.now() - startedAt,
    succeeded,
    total: keyedOutcomes.length,
    dbStatus,
    dbError,
    aiSummary,
    findings
  };
  if (succeeded >= 5) {
    _inMemoryBelizeCache = payload;
    _inMemoryBelizeCachedAt = Date.now();
  }
  return payload;
}

export async function getCachedOrLiveBelizeFindings({ forceRefresh = false, maxAgeMinutes = 35 } = {}) {
  if (!forceRefresh && _inMemoryBelizeCache && (Date.now() - _inMemoryBelizeCachedAt) < 120_000) {
    return {
      ..._inMemoryBelizeCache,
      source: "memory-cache",
      ageMinutes: Number(((Date.now() - _inMemoryBelizeCachedAt) / 60000).toFixed(2))
    };
  }
  if (!forceRefresh) {
    try {
      const supabase = getSupabaseAdmin();
      const { data: rows, error } = await supabase
        .from("pulse_belize_environment")
        .select("doc_key, category, location, data, summary, success, error_text, updated_at");

      if (!error && Array.isArray(rows) && rows.length > 0) {
        const newestMs = Math.max(...rows.map((r) => new Date(r.updated_at).getTime() || 0));
        const ageMinutes = (Date.now() - newestMs) / 60000;
        if (ageMinutes <= maxAgeMinutes) {
          const findings = {};
          for (const r of rows) {
            findings[r.doc_key] = {
              docKey: r.doc_key,
              category: r.category,
              success: r.success,
              data: r.data,
              summary: r.summary,
              errorText: r.error_text,
              updatedAt: r.updated_at
            };
          }
          const updatedAt = new Date(newestMs).toISOString();
          return {
            ok: true,
            source: "supabase-cache",
            ageMinutes: Number(ageMinutes.toFixed(1)),
            location: BELIZE_LOCATION,
            updatedAt,
            dbStatus: "cached",
            aiSummary: buildBelizeAISummary(findings, updatedAt),
            findings
          };
        }
      }
    } catch (_) {
      // Fall through to live refresh
    }
  }

  const fresh = await refreshAllBelizeFindings({ saveToSupabase: true });
  return { ...fresh, source: "live-refresh" };
}

export async function saveLongTermMemoryItem({
  namespace = "belize",
  topic,
  title,
  content,
  sourceUrl = null,
  tags = [],
  metadata = {},
  createdBy = "pulse-ai"
} = {}) {
  const cleanNs = String(namespace || "belize").trim().toLowerCase().replace(/[^a-z0-9._-]/g, "-") || "belize";
  const cleanTitle = String(title || topic || "Untitled Memory").trim().slice(0, 200);
  const cleanTopic = String(topic || cleanTitle)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 120) || `mem_${Date.now()}`;
  const cleanContent = String(content || "").trim().slice(0, 12000);

  if (!cleanContent) {
    return { ok: false, error: "Memory 'content' cannot be empty." };
  }

  const cleanTags = Array.isArray(tags)
    ? tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 20)
    : String(tags || "").split(",").map((t) => t.trim().toLowerCase()).filter(Boolean).slice(0, 20);

  try {
    const supabase = getSupabaseAdmin();
    const nowIso = new Date().toISOString();
    const { data, error } = await supabase
      .from("pulse_longterm_memory")
      .upsert(
        {
          namespace: cleanNs,
          topic: cleanTopic,
          title: cleanTitle,
          content: cleanContent,
          source_url: sourceUrl ? String(sourceUrl).trim().slice(0, 500) : null,
          tags: cleanTags,
          metadata: metadata && typeof metadata === "object" ? metadata : {},
          created_by: String(createdBy || "pulse-ai").slice(0, 80),
          updated_at: nowIso
        },
        { onConflict: "namespace,topic" }
      )
      .select("id, namespace, topic, title, source_url, tags, updated_at")
      .single();

    if (error) {
      return {
        ok: false,
        dbStatus: isMissingTableError(error) ? "setup_sql_required" : "write_error",
        error: isMissingTableError(error)
          ? "Run PULSE-SERVER/NETLIFY/sql/pulse_longterm_memory.sql once in Supabase SQL Editor."
          : error.message
      };
    }

    return { ok: true, dbStatus: "saved", item: data };
  } catch (err) {
    return { ok: false, dbStatus: "unconfigured", error: err?.message || String(err) };
  }
}

export async function searchLongTermMemory({
  query = "",
  namespace = "belize",
  limit = 8,
  includeLiveBelize = true
} = {}) {
  const cleanQuery = String(query || "").trim();
  const cleanNs = String(namespace || "belize").trim().toLowerCase();
  const maxItems = Math.min(Math.max(Number(limit) || 8, 1), 25);

  let items = [];
  let dbStatus = "ok";
  let dbError = null;

  try {
    const supabase = getSupabaseAdmin();
    let req = supabase
      .from("pulse_longterm_memory")
      .select("id, namespace, topic, title, content, source_url, tags, created_by, updated_at")
      .order("updated_at", { ascending: false })
      .limit(50);

    if (cleanNs && cleanNs !== "all" && cleanNs !== "*") {
      req = req.eq("namespace", cleanNs);
    }

    const { data: rows, error } = await req;
    if (error) {
      dbStatus = isMissingTableError(error) ? "setup_sql_required" : "read_error";
      dbError = error.message;
    } else if (Array.isArray(rows)) {
      if (!cleanQuery) {
        items = rows.slice(0, maxItems);
      } else {
        const terms = cleanQuery
          .toLowerCase()
          .split(/[^a-z0-9]+/)
          .filter((t) => t.length >= 2);
        const scored = rows.map((r) => {
          const hay = `${r.title} ${r.topic} ${r.content} ${(r.tags || []).join(" ")}`.toLowerCase();
          let score = 0;
          if (hay.includes(cleanQuery.toLowerCase())) score += 8;
          for (const term of terms) {
            if (hay.includes(term)) score += 2;
            if ((r.title || "").toLowerCase().includes(term)) score += 3;
          }
          return { row: r, score };
        });
        items = scored
          .filter((s) => s.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, maxItems)
          .map((s) => s.row);

        // If keyword filter matched nothing, return most recent namespace entries as context
        if (items.length === 0) {
          items = rows.slice(0, Math.min(3, maxItems));
        }
      }
    }
  } catch (err) {
    dbStatus = "unconfigured";
    dbError = err?.message || String(err);
  }

  let liveBelize = null;
  const wantsBelize =
    includeLiveBelize &&
    (cleanNs === "belize" ||
      cleanNs === "all" ||
      /\b(belize|san pedro|ambergris|crocs|weather|wave|surf|reef|sargassum|storm|hurricane|wildlife|manatee|shark|turtle|power|bel|moon|heat)\b/i.test(cleanQuery));

  if (wantsBelize) {
    try {
      const bz = await getCachedOrLiveBelizeFindings({ forceRefresh: false });
      liveBelize = {
        source: bz.source,
        updatedAt: bz.updatedAt,
        aiSummary: bz.aiSummary,
        findings: bz.findings
      };
    } catch (_) {}
  }

  const contextParts = [];
  if (liveBelize?.aiSummary) {
    contextParts.push(liveBelize.aiSummary);
  }
  if (items.length > 0) {
    const memLines = items
      .filter((it) => it.topic !== "live_san_pedro_conditions")
      .map((it) => `- ${it.title}: ${String(it.content || "").slice(0, 420)}${it.source_url ? ` (${it.source_url})` : ""}`);
    if (memLines.length > 0) {
      contextParts.push(`[LONG-TERM MEMORY (${cleanNs})]\n${memLines.join("\n")}`);
    }
  }

  return {
    ok: true,
    namespace: cleanNs,
    query: cleanQuery,
    dbStatus,
    dbError,
    count: items.length,
    items,
    liveBelize,
    aiContext: contextParts.join("\n\n").slice(0, 3500)
  };
}
