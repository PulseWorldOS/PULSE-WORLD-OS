// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-GRAVITY.js
// Secure Server-Side Gravity AI Ad Auction Proxy (Netlify Function)
//
// Reads ONLY server environment variables (NEVER exposes API keys to browsers):
//   GRAVITY_API_KEY       — Private Gravity API key (required for live ads)
//   GRAVITY_PLACEMENT_ID  — Optional placement ID (default: "below_response")
//   GRAVITY_PIXEL_ID      — Optional Gravity web pixel ID for pulseworld.net
//   GRAVITY_PRODUCTION    — "true" for live paid ads, default "false" (sandbox test ads)
//
// Endpoints:
//   GET  /.netlify/functions/PULSE-SERVER-GRAVITY?action=status
//   POST /.netlify/functions/PULSE-SERVER-GRAVITY { messages, gravity_context, placement, placement_id }
// ============================================================================

import { getHeader, jsonResponse, parseBody } from "./_shared/pulse-domains.js";

const GRAVITY_AD_ENDPOINT = "https://server.trygravity.ai/api/v1/ad";

function normalizeMessages(rawMessages) {
  if (!Array.isArray(rawMessages)) return [];
  return rawMessages
    .filter((m) => m && typeof m === "object" && (m.content || m.text))
    .slice(-10)
    .map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || m.text || "").slice(0, 1800)
    }));
}

export async function handler(event = {}) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const qs = event.queryStringParameters || {};
  const body = event.httpMethod === "POST" ? parseBody(event) : {};
  const apiKey = (process.env.GRAVITY_API_KEY || "").trim();
  const placementId = (body.placement_id || process.env.GRAVITY_PLACEMENT_ID || "below_response").trim();
  const pixelId = (process.env.GRAVITY_PIXEL_ID || "").trim() || null;
  const production =
    typeof body.production === "boolean"
      ? body.production
      : String(process.env.GRAVITY_PRODUCTION || "false").toLowerCase() === "true";

  // 1. Health / Config Status (safe public metadata — never leaks API key)
  if (event.httpMethod === "GET" || qs.action === "status" || body.action === "status") {
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-SERVER-GRAVITY",
      gravityConfigured: Boolean(apiKey),
      production,
      placementId,
      pixelId,
      endpoint: GRAVITY_AD_ENDPOINT
    });
  }

  // 2. Non-blocking ad auction proxy (NEVER throws or blocks chat!)
  if (!apiKey) {
    return jsonResponse(200, {
      ok: true,
      configured: false,
      production,
      ads: [],
      note: "Set GRAVITY_API_KEY in Netlify Environment Variables to activate live Gravity AI ads."
    });
  }

  const messages = normalizeMessages(body.messages);
  if (messages.length === 0) {
    return jsonResponse(200, { ok: true, configured: true, production, ads: [] });
  }

  const clientIp =
    (getHeader(event, "x-nf-client-connection-ip") ||
      getHeader(event, "x-forwarded-for") ||
      "").split(",")[0].trim() || undefined;
  const clientUa = getHeader(event, "user-agent") || undefined;

  const ctx = body.gravity_context && typeof body.gravity_context === "object"
    ? body.gravity_context
    : {};
  const sessionId = String(ctx.sessionId || body.sessionId || `pw_${Date.now().toString(36)}`);
  const userId = String(ctx.user?.userId || body.userId || "pulse_user");

  const placements = Array.isArray(body.placements) && body.placements.length > 0
    ? body.placements
    : [{ placement: String(body.placement || "below_response"), placement_id: placementId }];

  const payload = {
    messages,
    placements,
    sessionId,
    user: {
      userId,
      ...(ctx.user && typeof ctx.user === "object" ? ctx.user : {})
    },
    device: {
      ...(ctx.device && typeof ctx.device === "object" ? ctx.device : {}),
      ...(clientIp ? { ip: clientIp } : {}),
      ...(clientUa ? { ua: clientUa } : {})
    },
    testAd: !production,
    ...(ctx.url ? { url: String(ctx.url).slice(0, 500) } : {}),
    ...(ctx.timezone ? { timezone: String(ctx.timezone).slice(0, 80) } : {})
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(GRAVITY_AD_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
        ...(clientIp ? { "X-Forwarded-For": clientIp } : {}),
        ...(clientUa ? { "User-Agent": clientUa } : {})
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (res.status === 204) {
      return jsonResponse(200, { ok: true, configured: true, production, ads: [] });
    }
    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return jsonResponse(200, {
        ok: true,
        configured: true,
        production,
        ads: [],
        warning: `Gravity HTTP ${res.status}${errText ? ": " + errText.slice(0, 140) : ""}`
      });
    }

    const data = await res.json().catch(() => ({}));
    const rawAds = Array.isArray(data)
      ? data
      : Array.isArray(data?.ads)
        ? data.ads
        : data?.ad
          ? [data.ad]
          : [];

    const ads = rawAds
      .filter((a) => a && typeof a === "object")
      .slice(0, 2)
      .map((a) => ({
        id: a.id || a.adId || a.placement_id || `grav_${Date.now()}`,
        title: a.title || a.headline || a.brandName || "Sponsored",
        adText: a.adText || a.body || a.description || a.text || "",
        cta: a.cta || a.callToAction || "Learn more",
        brandName: a.brandName || a.advertiser || "Sponsor",
        clickUrl: a.clickUrl || a.url || a.destinationUrl || "",
        impUrl: a.impUrl || a.impressionUrl || "",
        favicon: a.favicon || a.logoUrl || "",
        placement: a.placement || "below_response"
      }));

    return jsonResponse(200, {
      ok: true,
      configured: true,
      production,
      count: ads.length,
      ads
    });
  } catch (err) {
    // Non-blocking contract: never break user chat if Gravity times out
    return jsonResponse(200, {
      ok: true,
      configured: true,
      production,
      ads: [],
      warning: err?.message || String(err)
    });
  } finally {
    clearTimeout(timer);
  }
}
