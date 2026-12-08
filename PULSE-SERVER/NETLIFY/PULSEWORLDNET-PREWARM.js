// ============================================================================
//  PULSE-PREWARM-v10 — SELF-ORIGIN IGNITION + PRESENCE SWEEP (Node 20/22 ESM)
//  Runs as a Netlify Scheduled Function (* * * * *) and supports HTTP GET/POST.
//  • Single-pass parallel HTTPS warm against the live site origin (never relative paths!)
//  • Clean Supabase PulseIdentity inactivity/offline presence sweep
//  • Zero browser-only APIs, zero circular imports, zero 10-second busy-wait loops
// ============================================================================
import { getSupabaseAdmin, jsonResponse } from "./_shared/pulse-domains.js";

const DEFAULT_ORIGIN = "https://www.pulseworld.net";

const WARM_PATHS = [
  "/",
  "/DriftCompanion.js",
  "/PULSE-PORT/PulseOSWorld.js",
  "/PULSE-PORT/PulseOSEvolution.js",
  "/PULSE-PORT/PulseOSSpeed.js",
  "/PULSEConfig/PulseWorldReality.txt",
  "/PULSEConfig/PULSE-ENGINE-BLOCK.txt",
  "/PULSEConfig/PulseWorldInventory.txt",
  "/PULSEConfig/PulseWorldBusiness.txt",
  "/PULSEConfig/PulseWorldRewards.txt",
  "/PULSEConfig/PulseWorldVault.txt",
  "/PULSEConfig/PulseWorldEmail.txt",
  "/PULSEConfig/PulseWorldHistory.txt"
];

function resolveSiteOrigin(event) {
  const envOrigin = (
    process.env.PULSE_SITE_ORIGIN ||
    process.env.URL ||
    process.env.DEPLOY_PRIME_URL ||
    ""
  ).trim();

  if (/^https?:\/\//i.test(envOrigin)) {
    return envOrigin.replace(/\/+$/, "");
  }

  const host = event?.headers?.host || event?.headers?.Host || "";
  if (host && !/localhost|127\.0\.0\.1/i.test(host)) {
    return `https://${host.replace(/\/+$/, "")}`;
  }

  return DEFAULT_ORIGIN;
}

async function warmOne(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      headers: { "User-Agent": "PulseWorld-Prewarm/10.0" },
      signal: controller.signal
    });
    // Drain body cleanly to avoid socket leaks in Node undici
    await res.arrayBuffer().catch(() => {});
    return { url, ok: res.ok, status: res.status, ms: Date.now() - t0 };
  } catch (err) {
    return { url, ok: false, status: 0, ms: Date.now() - t0, error: err?.message || String(err) };
  } finally {
    clearTimeout(timer);
  }
}

async function runPresenceSweep() {
  try {
    const client = getSupabaseAdmin();

    // Preserve existing PulseIdentity MST/UTC-7 timestamp convention
    const corrected = Date.now() - 7 * 60 * 60 * 1000;
    const nowISO = new Date(corrected).toISOString();
    const nowMs = new Date(nowISO).getTime();

    const inactiveCutoff = new Date(nowMs - 3 * 60_000).toISOString();
    const offlineCutoff = new Date(nowMs - 10 * 60_000).toISOString();

    const { error: inactiveErr } = await client
      .from("PulseIdentity")
      .update({ inactive: true })
      .eq("online", true)
      .lt("lastUpdated", inactiveCutoff);

    const { error: offlineErr } = await client
      .from("PulseIdentity")
      .update({
        online: false,
        inactive: false,
        lastOffline: nowISO
      })
      .eq("online", true)
      .lt("lastUpdated", offlineCutoff);

    return {
      ok: !inactiveErr && !offlineErr,
      nowISO,
      inactiveError: inactiveErr?.message || null,
      offlineError: offlineErr?.message || null
    };
  } catch (err) {
    return {
      ok: false,
      skipped: true,
      error: err?.message || String(err)
    };
  }
}

export async function handler(event = {}) {
  if (event?.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const startedAt = Date.now();
  const origin = resolveSiteOrigin(event);
  const skipWarm = event?.queryStringParameters?.dryRun === "1";

  const [presence, warmResults] = await Promise.all([
    runPresenceSweep(),
    skipWarm
      ? Promise.resolve([])
      : Promise.all(WARM_PATHS.map((p) => warmOne(`${origin}${p}`)))
  ]);

  const warmedOk = warmResults.filter((r) => r.ok).length;
  const warmedFailed = warmResults.filter((r) => !r.ok).length;

  return jsonResponse(200, {
    ok: true,
    version: "PULSE-PREWARM-v10",
    origin,
    elapsedMs: Date.now() - startedAt,
    presence,
    warm: {
      total: warmResults.length,
      ok: warmedOk,
      failed: warmedFailed,
      failures: warmResults.filter((r) => !r.ok).slice(0, 5)
    }
  });
}
