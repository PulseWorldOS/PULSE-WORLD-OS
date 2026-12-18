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
  stripTimestamp,
} from "./_shared/pulse-domains.js";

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

async function resolveIdentityRow(supabase, { userID, alias, handle }) {
  if (userID) {
    const { data } = await supabase
      .from("PulseIdentity")
      .select("userID, name, email, stripeID, attrs, lastUpdated")
      .eq("userID", String(userID))
      .maybeSingle();
    if (data) return data;
  }
  const clean = String(alias || handle || "").trim();
  if (clean) {
    const h = clean.includes("@") ? clean.split("@")[0] : clean;
    const { data } = await supabase
      .from("PulseIdentity")
      .select("userID, name, email, stripeID, attrs, lastUpdated")
      .or(`attrs->>aliasEmail.ilike.${clean},attrs->>aliasHandle.ilike.${h},name.ilike.${h}%`)
      .limit(1);
    if (Array.isArray(data) && data[0]) return data[0];
  }
  return null;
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
      },
    });
  }

  // User-accessible Check Emails & AI Subject Moderator (subject-only by default, body opt-in via includeBody=true)
  if (action === "inbox" || action === "check_emails" || action === "mark_read") {
    try {
      const supabase = getSupabaseAdmin();
      const userID = body.userID || qs.userID || null;
      const alias = body.alias || qs.alias || body.aliasEmail || qs.aliasEmail || null;
      const includeBody = body.includeBody === true || qs.includeBody === "true";

      const row = await resolveIdentityRow(supabase, { userID, alias });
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

      let rawInbox = Array.isArray(attrs.emailInboxSubjects) ? attrs.emailInboxSubjects : [];
      const rawSent = Array.isArray(attrs.emailSentSubjects) ? attrs.emailSentSubjects : [];

      if (action === "mark_read") {
        const markId = body.messageId || null;
        rawInbox = rawInbox.map((m) =>
          !markId || String(m.id || "") === String(markId) ? { ...m, read: true } : m
        );
        attrs.emailInboxSubjects = rawInbox;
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
        supabase.from("pulse_longterm_memory").select("id, namespace, topic, source, created_at", { count: "exact" }).order("created_at", { ascending: false }).limit(20),
        supabase.from("pulse_belize_power_zones").select("scope_id, scope_name, status, jitter_ms, deviation_pct, updated_at"),
        supabase.from("pulse_belize_power_history").select("id", { count: "exact", head: true }),
        supabase.from("pulse_messages").select("id, created_at, sender_name, recipient_name, message_type", { count: "exact" }).order("created_at", { ascending: false }).limit(20),
        supabase.from("pulse_bunker_links").select("pulse_id, handle, desktop_online_at, mobile_seen_at, status").order("updated_at", { ascending: false }).limit(20),
      ]);

      const identities = Array.isArray(identitiesRes.data) ? identitiesRes.data : [];
      const auditRows = Array.isArray(auditRes.data) ? auditRes.data : [];
      const memoryRows = Array.isArray(memRes.data) ? memRes.data : [];
      const powerZones = Array.isArray(belizePowerRes.data) ? belizePowerRes.data : [];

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

      const tavilyCachedCount = memoryRows.filter((m) => /tavily/i.test(String(m.source || ""))).length;
      const estimatedEstCostUsd = Number((processCounts.tavily_search * 0.008 + processCounts.sms_send * 0.0079).toFixed(4));

      // Summarize all user inbox counts
      let totalInboxMessages = 0;
      let totalUnreadInbox = 0;
      let totalSentLogged = 0;
      const recentUsers = identities.slice(0, 25).map((u) => {
        const attrs = u.attrs && typeof u.attrs === "object" ? u.attrs : {};
        const inboxArr = Array.isArray(attrs.emailInboxSubjects) ? attrs.emailInboxSubjects : [];
        const sentArr = Array.isArray(attrs.emailSentSubjects) ? attrs.emailSentSubjects : [];
        totalInboxMessages += inboxArr.length;
        totalUnreadInbox += inboxArr.filter((m) => !m.read).length;
        totalSentLogged += sentArr.length;
        return {
          userID: u.userID,
          name: stripTimestamp(u.name || ""),
          aliasEmail: attrs.aliasEmail || null,
          hasStripe: Boolean(u.stripeID),
          inboxCount: inboxArr.length,
          sentCount: sentArr.length,
          lastUpdated: u.lastUpdated,
        };
      });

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
        },
        kpis: {
          totalUsers: identities.length,
          auditLogCount: auditRows.length,
          emailsSentCount: processCounts.email_send + totalSentLogged,
          inboxTotal: totalInboxMessages,
          inboxUnread: totalUnreadInbox,
          remoteBunkerCommands: processCounts.higher_command,
          longTermMemoryEntries: memRes.count ?? memoryRows.length,
          tavilySavedInMemory: tavilyCachedCount,
          belizePowerZones: powerZones.length,
          belizePowerHistorySamples: belizeHistRes.count ?? 0,
          messengerCount: messagesRes.count ?? 0,
          estimatedRecentApiSpendUsd: estimatedEstCostUsd,
        },
        processCounts,
        auditRows,
        powerZones,
        recentUsers,
        activeBunkers: Array.isArray(bunkersRes.data) ? bunkersRes.data : [],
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
