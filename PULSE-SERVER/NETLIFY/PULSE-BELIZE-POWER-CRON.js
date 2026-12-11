// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-BELIZE-POWER-CRON.js
// Netlify Scheduled Function (every 5 minutes via netlify.toml)
// High-frequency San Pedro 6-zone power fluctuation & jitter logger.
// Continuously appends 5-minute time-series buckets into Supabase SQL
// (pulse_belize_power_zones, pulse_belize_power_history, pulse_belize_power_outages)
// matching the original 5-minute updateSanPedroPower engine.
// ============================================================================

import { jsonResponse } from "./_shared/pulse-domains.js";
import { updateSanPedroPowerZones } from "./_shared/belize-findings.js";

export async function handler(event = {}) {
  if (event?.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  try {
    const res = await updateSanPedroPowerZones();
    console.log(
      `[PULSE-BELIZE-POWER-CRON] Logged ${res.zones?.length || 0} San Pedro power zones (dbStatus=${res.dbStatus}, outages=${res.outageZones?.length || 0})`
    );
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-BELIZE-POWER-CRON",
      updatedAt: res.updatedAt,
      dbStatus: res.dbStatus,
      dbError: res.dbError,
      zoneCount: res.zones?.length || 0,
      outageCount: res.outageZones?.length || 0
    });
  } catch (err) {
    console.error("[PULSE-BELIZE-POWER-CRON] Failed:", err);
    return jsonResponse(500, {
      ok: false,
      error: err?.message || String(err)
    });
  }
}
