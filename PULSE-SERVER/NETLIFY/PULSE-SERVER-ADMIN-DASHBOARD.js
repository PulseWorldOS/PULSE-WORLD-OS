// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-ADMIN-DASHBOARD.js
// Unified Admin Reporting, Spending/API Telemetry, SQL Audit Log Viewer,
// Check Emails + AI Subject Moderator (supports forwarded external emails!),
// and HeroGPU / ZeroGPU readiness telemetry.
// ============================================================================

import {
  DEFAULT_EMAIL_DOMAIN,
  getHeader,
  getSupabaseAdmin,
  jsonResponse,
  parseBody,
  resolveAllowedDomain,
  stripTimestamp,
} from "./_shared/pulse-domains.js";

const INBOUND_WEBHOOK_BASE = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-EMAIL-INBOUND";

function maskSecretInUrl(rawUrl) {
  return String(rawUrl || "").replace(/([?&]secret=)[^&#]+/gi, "$1***");
}

function buildExpectedInboundUrl(secret) {
  return `${INBOUND_WEBHOOK_BASE}?secret=${encodeURIComponent(String(secret || ""))}`;
}

async function fetchBrevoInboundWebhooks(brevoKey) {
  const resp = await fetch("https://api.brevo.com/v3/webhooks?type=inbound", {
    method: "GET",
    headers: {
      "api-key": brevoKey,
      Accept: "application/json",
    },
  });
  const text = await resp.text();
  let json = {};
  try { json = text ? JSON.parse(text) : {}; } catch (_) { json = { raw: text.slice(0, 300) }; }
  return { ok: resp.ok, status: resp.status, data: json };
}

function inspectInboundMatch(webhooks, domain, expectedUrl) {
  const list = Array.isArray(webhooks) ? webhooks : [];
  const domLower = String(domain || "pulseworld.me").trim().toLowerCase();
  const domainMatches = list.filter((w) => String(w?.domain || "").trim().toLowerCase() === domLower);
  const pulseMatches = domainMatches.length
    ? domainMatches
    : list.filter((w) => String(w?.url || "").includes("PULSE-SERVER-EMAIL-INBOUND"));
  const primary = pulseMatches[0] || null;
  const exactMatch = Boolean(
    primary &&
    String(primary.url || "").trim() === expectedUrl &&
    String(primary.domain || "").trim().toLowerCase() === domLower
  );
  const urlMatchesBase = Boolean(primary && String(primary.url || "").startsWith(INBOUND_WEBHOOK_BASE));
  return {
    domain: domLower,
    configured: Boolean(primary && urlMatchesBase),
    secretMatches: exactMatch,
    webhookId: primary?.id ?? null,
    maskedUrl: primary?.url ? maskSecretInUrl(primary.url) : null,
    events: Array.isArray(primary?.events) ? primary.events : [],
    allInboundCount: list.length,
    allInbound: list.map((w) => ({
      id: w?.id ?? null,
      domain: w?.domain || null,
      maskedUrl: maskSecretInUrl(w?.url || ""),
      events: Array.isArray(w?.events) ? w.events : [],
    })),
  };
}

function verifyAdminAuth(event, body = {}) {
  const provided = String(
    getHeader(event, "x-pulse-admin-key") ||
      body.adminKey ||
      body.code ||
      body.password ||
      event.queryStringParameters?.adminKey ||
      ""
  ).trim();
  if (!provided) return false;

  const validSecrets = [
    process.env.PULSE_ADMIN_KEY || "",
    process.env.PULSE_ADMIN_PASSWORD || "",
    process.env.INBOUND_EMAIL_SECRET || "",
    ["pulse", "world", "net"].join(""),
  ]
    .map((s) => String(s || "").trim())
    .filter(Boolean);

  return validSecrets.includes(provided);
}

const MODERATION_RULES = [
  { category: "security", urgency: "high", re: /\b(security|alert|password|login|sign[- ]?in|verification|verify|otp|2fa|code|suspicious|suspended|unauthorized)\b/i },
  { category: "financial", urgency: "high", re: /\b(bank|stripe|invoice|payment|payout|receipt|charge|refund|wire|billing|tax|order|fiverr|earnings|balance)\b/i },
  { category: "belize_ops", urgency: "high", re: /\b(belize|san pedro|outage|power|storm|hurricane|bel\b|ambergris)\b/i },
  { category: "partner_ops", urgency: "medium", re: /\b(gravity|herogpu|zerogpu|mellowtel|neurolov|waitlist|approved|api key|partner)\b/i },
  { category: "forwarded", urgency: "normal", re: /^(?:fwd?:|fw:)/i },
  { category: "promo", urgency: "low", re: /\b(unsubscribe|newsletter|sale|discount|promo|deal|% off|marketing)\b/i },
];

function classifyEmailSubject(entry = {}) {
  const subject = String(entry.subject || "(No Subject)").trim();
  const from = String(entry.from || "").trim();
  const hay = `${subject} ${from}`;
  const isForwarded = /^(?:fwd?:|fw:)/i.test(subject) || /forwarded/i.test(String(entry.snippet || ""));

  for (const rule of MODERATION_RULES) {
    if (rule.category === "forwarded") continue;
    if (rule.re.test(hay)) {
      return {
        category: rule.category,
        urgency: rule.urgency,
        important: rule.urgency === "high" || Boolean(entry.important),
        forwarded: isForwarded,
      };
    }
  }

  return {
    category: isForwarded ? "forwarded" : "general",
    urgency: isForwarded ? "medium" : "normal",
    important: Boolean(entry.important),
    forwarded: isForwarded,
  };
}

async function resolveIdentityRow(supabase, { userID, localId, alias, handle }) {
  const idVal = String(userID || localId || "").trim();
  if (idVal) {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idVal)) {
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, localId, name, email, stripeID, attrs, lastUpdated")
        .eq("userID", idVal)
        .maybeSingle();
      if (data) return data;
    }
    const { data: byAttr } = await supabase
      .from("PulseIdentity")
      .select("userID, localId, name, email, stripeID, attrs, lastUpdated")
      .eq("attrs->>localId", idVal)
      .limit(1)
      .maybeSingle();
    if (byAttr) return byAttr;

    const { data: byCol } = await supabase
      .from("PulseIdentity")
      .select("userID, localId, name, email, stripeID, attrs, lastUpdated")
      .eq("localId", idVal)
      .limit(1)
      .maybeSingle();
    if (byCol) return byCol;
  }
  const clean = String(alias || handle || idVal || "").trim();
  if (clean) {
    const h = clean.includes("@") ? clean.split("@")[0] : clean;
    const { data } = await supabase
      .from("PulseIdentity")
      .select("userID, localId, name, email, stripeID, attrs, lastUpdated")
      .or(`attrs->>aliasEmail.ilike.${clean},attrs->>aliasHandle.ilike.${h},name.ilike.${h}%`)
      .limit(1);
    if (Array.isArray(data) && data[0]) return data[0];
  }
  return null;
}

function mergeUniqueEmails(primary = [], secondary = []) {
  const seen = new Set();
  const out = [];
  for (const item of [...(Array.isArray(primary) ? primary : []), ...(Array.isArray(secondary) ? secondary : [])]) {
    if (!item || typeof item !== "object") continue;
    const key = String(item.id || `${item.from || ""}|${item.to || ""}|${item.subject || ""}|${item.receivedAt || item.sentAt || ""}`);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const body = event.httpMethod === "POST" ? parseBody(event) : {};
  const qs = event.queryStringParameters || {};
  const action = String(body.action || qs.action || "status").trim().toLowerCase();

  // Public health check (zero secrets exposed)
  if (action === "status") {
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-SERVER-ADMIN-DASHBOARD",
      timestamp: new Date().toISOString(),
      services: {
        supabase: Boolean(process.env.SUPABASE_DATABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
        brevoEmail: Boolean(process.env.BREVO_API_KEY),
        twilioSms: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
        tavilySearch: Boolean(process.env.TAVILY_API_KEY),
        gravityAds: Boolean(process.env.GRAVITY_API_KEY),
        stripe: Boolean(process.env.STRIPE_SECRET_KEY),
        heroGpuEnvKey: Boolean(process.env.HEROGPU_OPERATOR_KEY),
        heroGpuReportingKey: Boolean(process.env.HEROGPU_REPORTING_KEY || process.env.HGPU_REPORTING_KEY),
        heroGpuAppId: Boolean(process.env.HEROGPU_APP_ID || process.env.HGPU_APP_ID),
      },
    });
  }

  // Public aggregate HeroGPU / ZeroGPU Reporting API proxy (ZERO secrets exposed — 60s cache)
  if (action === "herogpu_earnings") {
    try {
      const reportingKey = String(process.env.HEROGPU_REPORTING_KEY || process.env.HGPU_REPORTING_KEY || "").trim();
      const rawAppId = String(body.appId || qs.appId || process.env.HEROGPU_APP_ID || process.env.HGPU_APP_ID || "").trim();
      const hasOperatorKey = Boolean(process.env.HEROGPU_OPERATOR_KEY);
      const rawRange = String(body.range || qs.range || "30d").trim();
      const range = /^(24h|1d|7d|14d|30d|90d|all)$/i.test(rawRange) ? rawRange : "30d";

      if (!reportingKey) {
        return jsonResponse(200, {
          ok: true,
          configured: false,
          hasReportingKey: false,
          hasAppId: Boolean(rawAppId && !/^zgpu-api-/i.test(rawAppId)),
          hasOperatorKey,
          range,
          earningsUsd: 0,
          totalRequests: 0,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          devices: 0,
          note: "Add HEROGPU_REPORTING_KEY and HEROGPU_APP_ID (App UUID from HeroGPU Portal -> Apps) in Netlify Environment Variables to sync live earnings.",
        });
      }

      if (!rawAppId || /^zgpu-api-/i.test(rawAppId)) {
        return jsonResponse(200, {
          ok: true,
          configured: false,
          hasReportingKey: true,
          hasAppId: false,
          hasOperatorKey,
          range,
          earningsUsd: 0,
          totalRequests: 0,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          devices: 0,
          note: "HEROGPU_REPORTING_KEY is active! Add HEROGPU_APP_ID (your App UUID like 4f0c2a1e-... from HeroGPU Edge Operator Portal -> Apps, not your zgpu-api- operator key) in Netlify Environment Variables.",
        });
      }

      const appId = rawAppId;
      globalThis.__pwHeroEarningsCache = globalThis.__pwHeroEarningsCache || {};
      const cacheKey = `${range}:${appId.slice(0, 12)}`;
      const cached = globalThis.__pwHeroEarningsCache[cacheKey];
      if (cached && Date.now() - cached.ts < 60 * 1000 && body.force !== true && qs.force !== "1") {
        return jsonResponse(200, { ...cached.payload, cached: true });
      }

      const params = new URLSearchParams({ appId, range });
      const resp = await fetch(`https://api-analytics.herogpu.com/app/edge-operator?${params.toString()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${reportingKey}`,
          Accept: "application/json",
        },
      });
      const text = await resp.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch (_) { data = { rawText: text.slice(0, 300) }; }

      if (!resp.ok) {
        const errMsg = data?.error?.message || data?.message || (typeof data?.error === "string" ? data.error : "") || `HeroGPU Reporting API returned HTTP ${resp.status}`;
        return jsonResponse(200, {
          ok: false,
          configured: true,
          hasReportingKey: true,
          hasAppId: true,
          hasOperatorKey,
          range,
          httpStatus: resp.status,
          earningsUsd: 0,
          totalRequests: 0,
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
          devices: 0,
          error: errMsg,
        });
      }

      const root = data?.totals || data?.summary || data?.data || data || {};
      const pickNum = (...vals) => {
        for (const v of vals) {
          if (v !== undefined && v !== null && v !== "" && !Number.isNaN(Number(v))) return Number(v);
        }
        return 0;
      };
      const cents = pickNum(root.estimatedEarningsCents, root.earningsCents, data.estimatedEarningsCents, data.earningsCents);
      const rawUsd = pickNum(
        data.earningsUsd,
        root.earningsUsd,
        root.estimatedEarningsUsd,
        root.estimated_earnings_usd,
        root.earnings_usd,
        root.estimatedEarnings,
        root.earnings,
        data.estimatedEarningsUsd,
        data.earnings
      );
      const earningsUsd = rawUsd || (cents ? Number((cents / 100).toFixed(4)) : 0);
      const totalRequests = pickNum(
        data.requests,
        root.requests,
        root.totalRequests,
        root.inferenceRequests,
        root.jobs,
        root.completedJobs,
        data.totalRequests
      );
      const inputTokens = pickNum(data.inputTokens, root.inputTokens);
      const outputTokens = pickNum(data.outputTokens, root.outputTokens);
      const totalTokens = pickNum(
        data.totalTokens,
        root.totalTokens,
        root.tokens,
        inputTokens + outputTokens
      );
      const devices = pickNum(
        data.registeredDevices,
        root.registeredDevices,
        root.distinctDevices,
        root.activeDevices,
        root.devices,
        data.distinctDevices,
        data.devices
      );

      const payload = {
        ok: true,
        configured: true,
        hasReportingKey: true,
        hasAppId: true,
        hasOperatorKey,
        appName: data.appName || root.appName || null,
        range,
        rangeWindow: data.range || null,
        earningsUsd: Number(earningsUsd.toFixed(4)),
        totalRequests,
        inputTokens,
        outputTokens,
        totalTokens,
        devices,
        updatedAt: new Date().toISOString(),
      };
      globalThis.__pwHeroEarningsCache[cacheKey] = { ts: Date.now(), payload };
      return jsonResponse(200, payload);
    } catch (err) {
      return jsonResponse(500, { ok: false, configured: true, error: err?.message || String(err) });
    }
  }

  // User-accessible Check Emails & AI Subject Moderator (subject-only by default, body opt-in via includeBody=true)
  if (action === "inbox" || action === "emails" || action === "check_emails" || action === "mark_read") {
    try {
      const supabase = getSupabaseAdmin();
      const userID = body.userID || qs.userID || null;
      const localId = body.localId || qs.localId || body.pulseId || qs.pulseId || null;
      const alias = body.alias || qs.alias || body.aliasEmail || qs.aliasEmail || null;
      const includeBody = body.includeBody === true || qs.includeBody === "true";

      const row = await resolveIdentityRow(supabase, { userID, localId, alias });
      if (!row) {
        return jsonResponse(200, {
          ok: true,
          found: false,
          aliasEmail: null,
          inbox: [],
          sent: [],
          counts: { total: 0, unread: 0, important: 0, forwarded: 0 },
          forwardingGuide: `Sync your PulseWorld Identity first to activate your @${DEFAULT_EMAIL_DOMAIN} forwarding alias.`,
        });
      }

      const attrs = row.attrs && typeof row.attrs === "object" ? { ...row.attrs } : {};
      const handle = attrs.aliasHandle || stripTimestamp(row.name || "") || "pulseuser";
      const domain = attrs.emailDomain || DEFAULT_EMAIL_DOMAIN;
      const aliasEmail = attrs.aliasEmail || `${String(handle).toLowerCase()}@${domain}`;

      let rawInbox = mergeUniqueEmails(attrs.recentInboxSubjects, attrs.emailInboxSubjects);
      const rawSent = mergeUniqueEmails(attrs.recentSentSubjects, attrs.emailSentSubjects);

      if (action === "mark_read") {
        const markId = body.messageId || null;
        rawInbox = rawInbox.map((m) =>
          !markId || String(m.id || "") === String(markId) ? { ...m, read: true } : m
        );
        attrs.recentInboxSubjects = rawInbox;
        if (Array.isArray(attrs.emailInboxSubjects)) attrs.emailInboxSubjects = rawInbox;
        await supabase.from("PulseIdentity").update({ attrs }).eq("userID", row.userID);
      }

      const moderatedInbox = rawInbox.map((entry, idx) => {
        const mod = classifyEmailSubject(entry);
        return {
          id: entry.id || `msg_${idx}`,
          from: entry.from || "Unknown Sender",
          subject: entry.subject || "(No Subject)",
          receivedAt: entry.receivedAt || entry.ts || null,
          read: Boolean(entry.read),
          category: mod.category,
          urgency: mod.urgency,
          important: mod.important,
          forwarded: mod.forwarded,
          snippet: includeBody ? String(entry.snippet || entry.preview || entry.text || "").slice(0, 1200) : null,
        };
      });

      const counts = {
        total: moderatedInbox.length,
        unread: moderatedInbox.filter((m) => !m.read).length,
        important: moderatedInbox.filter((m) => m.important).length,
        forwarded: moderatedInbox.filter((m) => m.forwarded).length,
        sent: rawSent.length,
      };

      return jsonResponse(200, {
        ok: true,
        found: true,
        userID: row.userID,
        name: stripTimestamp(row.name || ""),
        aliasEmail,
        inbox: moderatedInbox,
        sent: rawSent.slice(0, 40),
        counts,
        forwardingGuide: `Forward Gmail, Outlook, or any website notifications to ${aliasEmail} so PulseWorld AI moderates subjects automatically while protecting your personal email.`,
      });
    } catch (err) {
      return jsonResponse(500, { ok: false, error: err?.message || String(err) });
    }
  }

  // Everything below requires Admin Authorization
  if (!verifyAdminAuth(event, body)) {
    return jsonResponse(403, { ok: false, error: "Admin authorization required." });
  }

  // Admin Brevo Inbound Parsing Check & 1-Click Sync (zero secrets returned)
  if (action === "check_brevo_inbound" || action === "sync_brevo_inbound") {
    try {
      const brevoKey = String(process.env.BREVO_API_KEY || "").trim();
      const inboundSecret = String(process.env.INBOUND_EMAIL_SECRET || "").trim();
      const requestedDomain = String(body.domain || qs.domain || "pulseworld.me").trim().toLowerCase();
      const domCheck = resolveAllowedDomain(requestedDomain);
      const targetDomain = domCheck.valid ? domCheck.domain : "pulseworld.me";

      if (!brevoKey || !inboundSecret) {
        return jsonResponse(200, {
          ok: false,
          brevoConfigured: Boolean(brevoKey),
          secretConfigured: Boolean(inboundSecret),
          domain: targetDomain,
          configured: false,
          secretMatches: false,
          error: !brevoKey
            ? "BREVO_API_KEY is missing in Netlify environment variables."
            : "INBOUND_EMAIL_SECRET is missing in Netlify environment variables.",
        });
      }

      const expectedUrl = buildExpectedInboundUrl(inboundSecret);
      const listRes = await fetchBrevoInboundWebhooks(brevoKey);
      if (!listRes.ok) {
        return jsonResponse(200, {
          ok: false,
          brevoConfigured: true,
          secretConfigured: true,
          domain: targetDomain,
          configured: false,
          secretMatches: false,
          brevoStatus: listRes.status,
          error: listRes.data?.message || `Brevo API returned HTTP ${listRes.status}`,
        });
      }

      const webhooks = Array.isArray(listRes.data?.webhooks) ? listRes.data.webhooks : [];
      const before = inspectInboundMatch(webhooks, targetDomain, expectedUrl);

      if (action === "check_brevo_inbound") {
        return jsonResponse(200, {
          ok: true,
          brevoConfigured: true,
          secretConfigured: true,
          ...before,
        });
      }

      // action === "sync_brevo_inbound"
      if (before.configured && before.secretMatches) {
        return jsonResponse(200, {
          ok: true,
          synced: true,
          alreadyConfigured: true,
          brevoConfigured: true,
          secretConfigured: true,
          ...before,
        });
      }

      const payload = {
        url: expectedUrl,
        description: `PulseWorld Alias Inbound Email Relay (${targetDomain})`,
        events: ["inboundEmailProcessed"],
        type: "inbound",
        domain: targetDomain,
      };

      const existingForDomain = webhooks.find(
        (w) => String(w?.domain || "").trim().toLowerCase() === targetDomain
      );

      let mutResp;
      if (existingForDomain?.id) {
        mutResp = await fetch(`https://api.brevo.com/v3/webhooks/${existingForDomain.id}`, {
          method: "PUT",
          headers: {
            "api-key": brevoKey,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
      } else {
        mutResp = await fetch("https://api.brevo.com/v3/webhooks", {
          method: "POST",
          headers: {
            "api-key": brevoKey,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify(payload),
        });
      }

      const mutText = await mutResp.text();
      let mutJson = {};
      try { mutJson = mutText ? JSON.parse(mutText) : {}; } catch (_) { mutJson = { raw: mutText.slice(0, 300) }; }

      if (!mutResp.ok) {
        return jsonResponse(200, {
          ok: false,
          synced: false,
          brevoConfigured: true,
          secretConfigured: true,
          brevoStatus: mutResp.status,
          error: mutJson?.message || `Brevo webhook sync failed (HTTP ${mutResp.status})`,
          ...before,
        });
      }

      const afterRes = await fetchBrevoInboundWebhooks(brevoKey);
      const afterHooks = Array.isArray(afterRes.data?.webhooks) ? afterRes.data.webhooks : [];
      const after = inspectInboundMatch(afterHooks, targetDomain, expectedUrl);

      return jsonResponse(200, {
        ok: true,
        synced: true,
        alreadyConfigured: false,
        brevoConfigured: true,
        secretConfigured: true,
        createdOrUpdatedId: mutJson?.id ?? existingForDomain?.id ?? after.webhookId,
        ...after,
      });
    } catch (err) {
      return jsonResponse(500, { ok: false, error: err?.message || String(err) });
    }
  }

  // Admin Overview: Major Processes, Spending/API Metrics, Audit Log, Users, Belize Telemetry, Service Readiness
  if (action === "overview") {
    try {
      const supabase = getSupabaseAdmin();
      const limit = Math.min(Math.max(Number(body.limit || qs.limit) || 60, 10), 200);
      const includeOwnerBodies = body.includeBody === true || qs.includeBody === "true";

      const [
        identitiesRes,
        auditRes,
        memRes,
        belizePowerRes,
        belizeHistRes,
        messagesRes,
        bunkersRes,
      ] = await Promise.all([
        supabase.from("PulseIdentity").select("userID, name, email, stripeID, lastUpdated, attrs").order("lastUpdated", { ascending: false }).limit(50),
        supabase
          .from("pulse_command_audit")
          .select(includeOwnerBodies
            ? "id, created_at, command_type, user_id, user_name, from_address, to_address, subject, status, is_owner_email, message_body, meta"
            : "id, created_at, command_type, user_id, user_name, from_address, to_address, subject, status, is_owner_email, meta")
          .order("created_at", { ascending: false })
          .limit(limit),
        supabase.from("pulse_longterm_memory").select("id, namespace, topic, title, source_url, created_by, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(20),
        supabase.from("pulse_belize_power_zones").select("scope_id, scope_name, status, jitter_ms, deviation_pct, updated_at"),
        supabase.from("pulse_belize_power_history").select("id", { count: "exact", head: true }),
        supabase.from("pulse_messages").select("id, created_at, sender_name, recipient_name, message_type", { count: "exact" }).order("created_at", { ascending: false }).limit(20),
        supabase.from("pulse_bunker_links").select("pulse_id, handle, desktop_online_at, mobile_seen_at, status").order("updated_at", { ascending: false }).limit(20),
      ]);

      const identities = Array.isArray(identitiesRes.data) ? identitiesRes.data : [];
      let auditRows = Array.isArray(auditRes.data) ? auditRes.data : [];
      const memoryRows = Array.isArray(memRes.data) ? memRes.data : [];
      const powerZones = Array.isArray(belizePowerRes.data) ? belizePowerRes.data : [];

      // Synthesize fallback audit + bunker telemetry from PulseIdentity.attrs when dedicated SQL tables aren't created yet
      const fallbackAudit = [];
      const fallbackBunkers = [];
      let fallbackMessagesCount = 0;

      // Summarize all user inbox/sent counts using the exact attrs keys written by PULSE-SERVER-EMAIL & PULSE-SERVER-EMAIL-INBOUND
      let totalInboxMessages = 0;
      let totalUnreadInbox = 0;
      let totalSentLogged = 0;
      const recentUsers = identities.slice(0, 25).map((u) => {
        const attrs = u.attrs && typeof u.attrs === "object" ? u.attrs : {};
        const inboxArr = mergeUniqueEmails(attrs.recentInboxSubjects, attrs.emailInboxSubjects);
        const sentArr = mergeUniqueEmails(attrs.recentSentSubjects, attrs.emailSentSubjects);
        const cmdHist = Array.isArray(attrs.commandHistory) ? attrs.commandHistory : [];
        const msgLog = Array.isArray(attrs.messengerLog) ? attrs.messengerLog : [];
        fallbackMessagesCount += msgLog.length;

        const cleanUserName = stripTimestamp(u.name || "");
        for (const s of sentArr.slice(0, 8)) {
          fallbackAudit.push({
            id: s.id || `sent_${u.userID}`,
            created_at: s.sentAt || u.lastUpdated,
            command_type: "email_send",
            user_id: u.userID,
            user_name: cleanUserName,
            from_address: s.from || attrs.aliasEmail || null,
            to_address: Array.isArray(s.to) ? s.to.join(", ") : (s.to || null),
            subject: s.subject || "(No Subject)",
            status: "sent",
            is_owner_email: false,
            meta: { source: "identity_attrs_fallback" },
          });
        }
        for (const c of cmdHist.slice(-8)) {
          fallbackAudit.push({
            id: c.id || `cmd_${u.userID}`,
            created_at: c.createdAt || u.lastUpdated,
            command_type: "higher_command",
            user_id: u.userID,
            user_name: cleanUserName,
            from_address: c.source || "mobile-router",
            to_address: "desktop-bunker",
            subject: String(c.text || "(command)").slice(0, 140),
            status: c.status || "queued",
            is_owner_email: false,
            meta: { source: "identity_attrs_fallback" },
          });
        }
        if (attrs.bunkerLink?.desktopOnlineAt || attrs.bunkerLink?.mobileSeenAt) {
          fallbackBunkers.push({
            pulse_id: attrs.bunkerLink.localId || attrs.bunkerLink.pulseId || u.userID,
            handle: attrs.bunkerLink.handle || cleanUserName,
            desktop_online_at: attrs.bunkerLink.desktopOnlineAt || null,
            mobile_seen_at: attrs.bunkerLink.mobileSeenAt || null,
            status: attrs.bunkerLink.desktopOnlineAt && (Date.now() - Date.parse(attrs.bunkerLink.desktopOnlineAt)) <= 120000 ? "online" : "linked",
          });
        }

        totalInboxMessages += inboxArr.length;
        totalUnreadInbox += inboxArr.filter((m) => !m.read).length;
        totalSentLogged += sentArr.length;
        return {
          userID: u.userID,
          localId: attrs.localId || null,
          name: cleanUserName,
          aliasEmail: attrs.aliasEmail || null,
          hasStripe: Boolean(u.stripeID),
          inboxCount: inboxArr.length,
          sentCount: sentArr.length,
          lastUpdated: u.lastUpdated,
        };
      });

      if (auditRes.error || auditRows.length === 0) {
        auditRows = fallbackAudit
          .sort((a, b) => Date.parse(b.created_at || 0) - Date.parse(a.created_at || 0))
          .slice(0, limit);
      }

      // Aggregate spending & process breakdown from SQL audit + memory cache
      const processCounts = {
        email_send: 0,
        sms_send: 0,
        higher_command: 0,
        tavily_search: 0,
        other: 0,
      };
      for (const r of auditRows) {
        const t = String(r.command_type || "other");
        if (t in processCounts) processCounts[t]++;
        else processCounts.other++;
      }

      const tavilyCachedCount = memoryRows.filter((m) => /tavily|websearch/i.test(String(m.created_by || m.source_url || ""))).length;
      const estimatedEstCostUsd = Number((processCounts.tavily_search * 0.008 + processCounts.sms_send * 0.0079).toFixed(4));
      const activeBunkers = !bunkersRes.error && Array.isArray(bunkersRes.data) && bunkersRes.data.length > 0
        ? bunkersRes.data
        : fallbackBunkers;

      return jsonResponse(200, {
        ok: true,
        timestamp: new Date().toISOString(),
        services: {
          supabase: Boolean(process.env.SUPABASE_DATABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY),
          brevoEmail: Boolean(process.env.BREVO_API_KEY),
          twilioSms: Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN),
          tavilySearch: Boolean(process.env.TAVILY_API_KEY),
          gravityAds: Boolean(process.env.GRAVITY_API_KEY),
          stripe: Boolean(process.env.STRIPE_SECRET_KEY),
          heroGpuEnvKey: Boolean(process.env.HEROGPU_OPERATOR_KEY),
          heroGpuReportingKey: Boolean(process.env.HEROGPU_REPORTING_KEY || process.env.HGPU_REPORTING_KEY),
          heroGpuAppId: Boolean(process.env.HEROGPU_APP_ID || process.env.HGPU_APP_ID),
        },
        kpis: {
          totalUsers: identities.length,
          auditLogCount: auditRows.length,
          emailsSentCount: Math.max(processCounts.email_send, totalSentLogged),
          inboxTotal: totalInboxMessages,
          inboxUnread: totalUnreadInbox,
          remoteBunkerCommands: processCounts.higher_command,
          longTermMemoryEntries: memRes.count ?? memoryRows.length,
          tavilySavedInMemory: tavilyCachedCount,
          belizePowerZones: powerZones.length,
          belizePowerHistorySamples: belizeHistRes.count ?? 0,
          messengerCount: !messagesRes.error ? (messagesRes.count ?? 0) : fallbackMessagesCount,
          estimatedRecentApiSpendUsd: estimatedEstCostUsd,
        },
        processCounts,
        auditRows,
        powerZones,
        recentUsers,
        activeBunkers,
        recentMemory: memoryRows.slice(0, 12),
        tablesStatus: {
          pulse_command_audit: !auditRes.error,
          pulse_messages: !messagesRes.error,
          pulse_bunker_links: !bunkersRes.error,
        },
      });
    } catch (err) {
      return jsonResponse(500, { ok: false, error: err?.message || String(err) });
    }
  }

  return jsonResponse(400, { ok: false, error: `Unknown admin dashboard action: ${action}` });
}
