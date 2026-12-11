// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-LONGTERM-MEMORY.js
// Unified Long-Term Memory + Live Belize Findings HTTP API (Supabase SQL + Netlify)
// Full CORS (*) so pulseworld.net, PulseBrowser OS extension, AND Aldwyn's
// brother's Belize website Nano AI can query & teach knowledge seamlessly.
//
// Endpoints:
//   GET  /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=status
//   GET  /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=belize[&refresh=1]
//   GET  /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY?action=search&namespace=belize&q=...
//   POST /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY { action: "save"|"teach", namespace, topic, title, content, sourceUrl, tags }
//   POST /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY { action: "sighting", animal, lat, lng, notes, source }
//   POST /.netlify/functions/PULSE-SERVER-LONGTERM-MEMORY { action: "refresh_belize" }
// ============================================================================

import { getSupabaseAdmin, jsonResponse, parseBody } from "./_shared/pulse-domains.js";
import {
  BELIZE_LOCATION,
  fetchBelizeWildlife,
  getCachedOrLiveBelizeFindings,
  getSanPedroPowerSummary,
  recordSanPedroPowerSample,
  refreshAllBelizeFindings,
  saveLongTermMemoryItem,
  searchLongTermMemory,
  updateSanPedroPowerZones
} from "./_shared/belize-findings.js";

export async function handler(event = {}) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const qs = event.queryStringParameters || {};
  const body = event.httpMethod === "POST" ? parseBody(event) : {};
  const action = String(body.action || qs.action || (event.httpMethod === "POST" ? "save" : "belize"))
    .trim()
    .toLowerCase();

  try {
    // 1. Health / Readiness check
    if (action === "status" || action === "health") {
      let supabaseConfigured = false;
      let tablesReady = false;
      let powerTablesReady = false;
      let belizeCount = 0;
      let memoryCount = 0;
      let powerZonesCount = 0;
      let powerHistoryCount = 0;
      let wildlifeSightingsCount = 0;
      let lastBelizeUpdate = null;
      let note = null;

      try {
        const supabase = getSupabaseAdmin();
        supabaseConfigured = true;
        const [envRes, memRes, pZonesRes, pHistRes, wildRes] = await Promise.all([
          supabase.from("pulse_belize_environment").select("doc_key, updated_at"),
          supabase.from("pulse_longterm_memory").select("id", { count: "exact", head: true }),
          supabase.from("pulse_belize_power_zones").select("scope_id", { count: "exact", head: true }),
          supabase.from("pulse_belize_power_history").select("id", { count: "exact", head: true }),
          supabase.from("pulse_wildlife_sightings").select("id", { count: "exact", head: true })
        ]);
        if (!envRes.error && !memRes.error) {
          tablesReady = true;
          belizeCount = (envRes.data || []).length;
          memoryCount = memRes.count || 0;
          wildlifeSightingsCount = wildRes.error ? 0 : (wildRes.count || 0);
          if (belizeCount > 0) {
            const maxTs = Math.max(...envRes.data.map((r) => new Date(r.updated_at).getTime() || 0));
            lastBelizeUpdate = maxTs > 0 ? new Date(maxTs).toISOString() : null;
          }
          if (!pZonesRes.error && !pHistRes.error) {
            powerTablesReady = true;
            powerZonesCount = pZonesRes.count || 0;
            powerHistoryCount = pHistRes.count || 0;
          } else {
            note = "Re-run PULSE-SERVER/NETLIFY/sql/pulse_longterm_memory.sql once in Supabase SQL Editor to create San Pedro power fluctuation tables.";
          }
        } else {
          note = "Run PULSE-SERVER/NETLIFY/sql/pulse_longterm_memory.sql once in Supabase SQL Editor.";
        }
      } catch (err) {
        note = err?.message || String(err);
      }

      return jsonResponse(200, {
        ok: true,
        service: "PULSE-SERVER-LONGTERM-MEMORY",
        location: BELIZE_LOCATION,
        supabaseConfigured,
        tablesReady,
        powerTablesReady,
        belizeCount,
        memoryCount,
        powerZonesCount,
        powerHistoryCount,
        wildlifeSightingsCount,
        lastBelizeUpdate,
        note
      });
    }

    // 2. Live or Cached Belize Environment Findings
    if (action === "belize" || action === "findings" || action === "environment") {
      const forceRefresh = qs.refresh === "1" || qs.refresh === "true" || body.refresh === true;
      const result = await getCachedOrLiveBelizeFindings({ forceRefresh });
      return jsonResponse(200, result);
    }

    // 3. Explicit Manual Refresh of All Belize Findings
    if (action === "refresh_belize" || action === "refresh") {
      const result = await refreshAllBelizeFindings({ saveToSupabase: true });
      return jsonResponse(200, result);
    }

    // 4. Search Long-Term Memory + Live Belize Findings (for Brother's Website Nano AI & PulseBrowser)
    if (action === "search" || action === "query" || action === "recall") {
      const q = body.q ?? body.query ?? qs.q ?? qs.query ?? "";
      const namespace = body.namespace || qs.namespace || "belize";
      const limit = Number(body.limit || qs.limit || 8);
      const includeLiveBelize = qs.includeBelize !== "0" && body.includeBelize !== false;
      const result = await searchLongTermMemory({
        query: q,
        namespace,
        limit,
        includeLiveBelize
      });
      return jsonResponse(200, result);
    }

    // 5. Save / Teach Long-Term Memory
    if (action === "save" || action === "teach" || action === "upsert") {
      const result = await saveLongTermMemoryItem({
        namespace: body.namespace || qs.namespace || "belize",
        topic: body.topic,
        title: body.title,
        content: body.content || body.text || body.fact,
        sourceUrl: body.sourceUrl || body.source_url || body.url || null,
        tags: body.tags || [],
        metadata: body.metadata || {},
        createdBy: body.createdBy || body.created_by || "pulse-ai"
      });
      return jsonResponse(result.ok ? 200 : 400, result);
    }

    // 6. Report Belize Wildlife Sighting
    if (action === "sighting" || action === "report_wildlife") {
      const animal = String(body.animal || "").trim().toLowerCase();
      const lat = body.lat != null ? Number(body.lat) : null;
      const lng = body.lng != null ? Number(body.lng) : null;
      const notes = body.notes ? String(body.notes).slice(0, 500) : null;
      const source = String(body.source || "user").slice(0, 60);

      if (!animal) {
        return jsonResponse(400, { ok: false, error: "Field 'animal' is required." });
      }
      const supabase = getSupabaseAdmin();
      const { data, error } = await supabase
        .from("pulse_wildlife_sightings")
        .insert({ animal, lat, lng, notes, source })
        .select("*")
        .single();

      if (error) {
        return jsonResponse(500, { ok: false, error: error.message });
      }
      return jsonResponse(200, { ok: true, sighting: data });
    }

    // 7. San Pedro Power Fluctuation Zones, History & Inferred Outages
    if (action === "power" || action === "power_zones" || action === "power_history") {
      const limitHistory = Number(body.limit || qs.limit || 40);
      const summary = await getSanPedroPowerSummary({ limitHistory });
      return jsonResponse(200, summary);
    }

    if (action === "refresh_power" || action === "update_power") {
      const res = await updateSanPedroPowerZones();
      return jsonResponse(200, res);
    }

    if (action === "power_sample" || action === "report_power") {
      const res = await recordSanPedroPowerSample({
        scopeId: body.scopeId || body.zoneId || qs.scopeId || "sanpedro_global",
        rate: body.rate ?? body.effectiveRate ?? qs.rate,
        jitterMs: body.jitterMs ?? body.jitter_ms ?? qs.jitterMs ?? 0,
        source: body.source || "device-sensor",
        notes: body.notes || null
      });
      return jsonResponse(res.ok ? 200 : 400, res);
    }

    // 8. Belize Wildlife (active seasonal list + recent community sightings)
    if (action === "wildlife" || action === "animals") {
      const supabase = getSupabaseAdmin();
      const [wildlife, sightingsRes] = await Promise.all([
        fetchBelizeWildlife(supabase),
        supabase.from("pulse_wildlife_sightings").select("*").order("sighted_at", { ascending: false }).limit(25)
      ]);
      return jsonResponse(200, {
        ok: true,
        wildlife,
        sightings: sightingsRes.error ? [] : (sightingsRes.data || [])
      });
    }

    return jsonResponse(400, {
      ok: false,
      error: `Unknown action '${action}'. Supported actions: status, belize, refresh_belize, power, refresh_power, power_sample, wildlife, search, save, sighting.`
    });
  } catch (err) {
    console.error("[PULSE-LONGTERM-MEMORY] Unhandled error:", err);
    return jsonResponse(500, {
      ok: false,
      error: err?.message || String(err)
    });
  }
}
