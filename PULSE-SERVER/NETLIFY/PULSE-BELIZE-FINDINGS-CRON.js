// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-BELIZE-FINDINGS-CRON.js
// Netlify Scheduled Function (every 30 minutes via netlify.toml)
// Continuously fetches live Belize findings (weather, heatIndex, waves,
// sargassum, moon, storms, wildlife, BEL power updates) and stores them in
// Supabase SQL on pulseworld.net — zero Firebase needed!
// ============================================================================

import { jsonResponse } from "./_shared/pulse-domains.js";
import { refreshAllBelizeFindings } from "./_shared/belize-findings.js";

export async function handler(event = {}) {
  if (event?.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  try {
    const result = await refreshAllBelizeFindings({ saveToSupabase: true });
    console.log(
      `[PULSE-BELIZE-CRON] Refreshed ${result.succeeded}/${result.total} Belize feeds in ${result.elapsedMs}ms (dbStatus=${result.dbStatus})`
    );
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-BELIZE-FINDINGS-CRON",
      updatedAt: result.updatedAt,
      elapsedMs: result.elapsedMs,
      succeeded: result.succeeded,
      total: result.total,
      dbStatus: result.dbStatus,
      dbError: result.dbError
    });
  } catch (err) {
    console.error("[PULSE-BELIZE-CRON] Failed:", err);
    return jsonResponse(500, {
      ok: false,
      error: err?.message || String(err)
    });
  }
}
