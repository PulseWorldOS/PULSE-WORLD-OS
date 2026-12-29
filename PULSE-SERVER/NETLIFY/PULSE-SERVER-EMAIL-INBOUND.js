// PULSE-SERVER/NETLIFY/PULSE-SERVER-EMAIL-INBOUND.js
// Catch-All Inbound Reply Router across all 9 PulseWorld domains.
// Called by the Cloudflare Email Routing Worker (PULSE-SERVER/CLOUDFLARE/pulse-email-router-worker.js)
// or Brevo Inbound Parsing webhook whenever an external sender emails <alias>@<pulseworld-domain>.
//
// Privacy-First Routing:
//   1. Looks up <alias>@<domain> in Supabase public."PulseIdentity"
//   2. Resolves the user's real email via Stripe Connect (using their "stripeID")
//      or fallback attrs.userEmail in Supabase
//   3. Forwards the message privately via Brevo without exposing the user's real email!
//
// Required Netlify env vars:
//   INBOUND_EMAIL_SECRET      (shared secret header x-pulse-inbound-secret)
//   BREVO_API_KEY
//   SUPABASE_DATABASE_URL
//   SUPABASE_SERVICE_ROLE_KEY
// Optional env vars:
//   STRIPE_SECRET_KEY         (enables Stripe-backed real email lookup)
//   ADMIN_FALLBACK_EMAIL      (where aiovermind@ / admin@ / unmatched emails forward)

import crypto from "node:crypto";
import {
  DEFAULT_EMAIL_DOMAIN,
  getHeader,
  getStripeClient,
  getSupabaseAdmin,
  isPlaceholderEmail,
  isValidStripeAccountId,
  jsonResponse,
  maskEmail,
  parseBody,
  resolveAllowedDomain,
  sanitizeAliasHandle
} from "./_shared/pulse-domains.js";

const ADMIN_ALIASES = new Set([
  "aiovermind",
  "aiovermindprime",
  "admin",
  "support",
  "postmaster",
  "hello",
  "info",
  "security",
  "billing"
]);

function safeCompareSecret(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function extractEmailAddress(raw) {
  if (!raw) return "";
  const str = String(raw).trim();
  const angle = str.match(/<([^>]+)>/);
  return (angle ? angle[1] : str).trim().toLowerCase();
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const IMPORTANT_SUBJECT_RE =
  /\b(urgent|important|action required|asap|invoice|payment|billing|receipt|stripe|security|verify|verification|alert|outage|power|belize|emergency|bank|password|deadline|confirm|contract|offer|order|client|payout|chargeback|suspended|warning)\b/i;

function isImportantEmailSubject(subject = "", from = "") {
  const s = String(subject || "");
  const f = String(from || "");
  return IMPORTANT_SUBJECT_RE.test(s) || /\b(stripe|bank|security|billing|noreply@brevo|paypal|belize)\b/i.test(f);
}

// Anti-phishing & spam firewall: blocks spoofed billing/SSL phishing lures from EVER being
// relayed outbound through Brevo SMTP (protecting domain & Brevo account reputation).
function detectPhishingOrSpam({ from = "", subject = "", text = "", html = "" }, resolution = {}) {
  const cleanFrom = String(from || "").toLowerCase().trim();
  const cleanSubject = String(subject || "").trim();
  const combinedBody = `${String(text || "")}\n${String(html || "")}`;
  const lowerBody = combinedBody.toLowerCase();
  const lowerSubj = cleanSubject.toLowerCase();
  const routeType = String(resolution?.routeType || "");

  // 1. Google Apps Script credential/billing phishing redirect (exact campaign seen hitting info@/sales@)
  if (/https?:\/\/script\.google\.com\/macros\/s\/[a-z0-9_-]+\/exec/i.test(combinedBody)) {
    if (/(payment|billing|subscription|account|verify|openai|chatgpt|paypal|stripe|bank|password|suspended|action\s+required)/i.test(`${lowerSubj} ${lowerBody}`)) {
      return { blocked: true, reason: "phishing_google_apps_script_lure" };
    }
  }

  // 2. Classic spoofed cPanel / Horde / SSL certificate malware-attachment scam
  if (
    /(invalid\s+ssl\s+certificate|revalidate\s+ssl|revalidate\s+now\s*!!)/i.test(lowerSubj) ||
    (/horde\s+webmail/i.test(lowerBody) && /roundcube/i.test(lowerBody) && /(attachment|ssl\s+certificate)/i.test(lowerBody))
  ) {
    return { blocked: true, reason: "phishing_fake_cpanel_ssl_lure" };
  }

  // 3. Spoofed OpenAI/ChatGPT billing spam targeting generic role/catch-all addresses (info@, sales@, etc.)
  const isSpoofedOpenAiBilling =
    /@openai\.com$/i.test(cleanFrom) &&
    !/^(?:noreply|otp)@tm\d*\.openai\.com$/i.test(cleanFrom) &&
    /(payment\s+(?:could\s+not|method)|couldn.?t\s+process\s+your\s+latest\s+payment|subscription\s+alert|update\s+your\s+(?:billing|payment)|account\s+needs\s+attention|immediate\s+action\s+required.*openai)/i.test(lowerSubj);
  if (isSpoofedOpenAiBilling) {
    return { blocked: true, reason: "phishing_spoofed_openai_billing" };
  }

  // 4. Generic brand-billing phishing sent to role/catch-all mailboxes with external suspicious payment links
  if (
    (routeType === "admin_alias" || routeType === "catchall_admin_fallback") &&
    /(update\s+your\s+payment|payment\s+could\s+not\s+be\s+processed|your\s+history.*permanently\s+deleted|mailbox\s+quota.*exceeded)/i.test(`${lowerSubj} ${lowerBody}`)
  ) {
    return { blocked: true, reason: "phishing_catchall_billing_lure" };
  }

  return { blocked: false, reason: null };
}

function sanitizeForwardedHtml(rawHtml = "") {
  return String(rawHtml || "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[^>]*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");
}

async function logQuarantinedSpam(resolution, { from, subject, text, reason }) {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from("pulse_command_audit").insert({
      command_type: "email_quarantined",
      user_id: resolution?.routeType === "user_alias" ? (resolution.userID || null) : null,
      user_name: resolution?.ownerName || "PulseWorld Firewall",
      from_address: String(from || "").trim().toLowerCase().slice(0, 120),
      to_address: resolution?.aliasEmail || null,
      subject: String(subject || "(No Subject)").trim().slice(0, 180),
      status: "quarantined",
      is_owner_email: false,
      message_body: null,
      meta: {
        routeType: resolution?.routeType || "unknown",
        spam: true,
        quarantineReason: reason || "phishing_detected",
        snippetPreview: String(text || "").replace(/\s+/g, " ").trim().slice(0, 220),
      },
    });
  } catch (err) {
    console.warn("[PULSE-INBOUND] Quarantine log skipped:", err?.message || err);
  }
}

async function logInboundSubjectMetadata(resolution, { from, fromName, subject, text, messageId }) {
  try {
    const supabase = getSupabaseAdmin();
    let targetRow = resolution.routeType === "user_alias" ? (resolution.matchedRow || null) : null;

    if (!targetRow && resolution.routeType === "user_alias" && resolution.userID) {
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, attrs")
        .eq("userID", resolution.userID)
        .maybeSingle();
      targetRow = data || null;
    }

    // IMPORTANT: Never dump unmatched catch-all / admin_alias emails (like info@orbitalmap.net or sales@...)
    // into whichever user's PulseIdentity happened to have the newest lastUpdated! They stay strictly
    // in pulse_command_audit for the Admin Dashboard so user inboxes (e.g. Aldwyns-AlterEgo) stay 100% clean.

    const cleanSubject = String(subject || "(No Subject)").trim().slice(0, 180);
    const cleanFrom = String(from || "").trim().toLowerCase().slice(0, 120);
    const cleanFromName = String(fromName || "").trim().slice(0, 80);
    const cleanSnippet = String(text || "").replace(/\s+/g, " ").trim().slice(0, 800);
    const nowIso = new Date().toISOString();

    const entry = {
      id: messageId || `inb_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      from: cleanFrom,
      fromName: cleanFromName || cleanFrom,
      subject: cleanSubject,
      snippet: cleanSnippet || null,
      alias: resolution.aliasEmail || "",
      routeType: resolution.routeType || "user_alias",
      important: isImportantEmailSubject(cleanSubject, cleanFrom),
      read: false,
      receivedAt: nowIso
    };

    // Always record inbound arrival in global SQL command audit table (non-blocking)
    try {
      const adminEmails = String(process.env.PULSE_ADMIN_EMAILS || process.env.ADMIN_FALLBACK_EMAIL || "")
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      const isOwner = Boolean(
        resolution.routeType === "admin_alias" ||
        (resolution.destinationEmail && adminEmails.includes(resolution.destinationEmail.toLowerCase())) ||
        (cleanFrom && adminEmails.includes(cleanFrom))
      );
      await supabase.from("pulse_command_audit").insert({
        command_type: "email_inbound",
        user_id: targetRow?.userID || resolution.userID || null,
        user_name: resolution.ownerName || null,
        from_address: cleanFrom,
        to_address: resolution.aliasEmail || null,
        subject: cleanSubject,
        status: "received",
        is_owner_email: isOwner,
        message_body: isOwner ? (cleanSnippet || null) : null,
        meta: { routeType: resolution.routeType, important: entry.important }
      });
    } catch (_) {}

    if (!targetRow?.userID) return false;

    const existingAttrs =
      targetRow.attrs && typeof targetRow.attrs === "object" ? { ...targetRow.attrs } : {};
    const prevList = Array.isArray(existingAttrs.recentInboxSubjects)
      ? existingAttrs.recentInboxSubjects
      : [];

    const deduped = [entry, ...prevList.filter((item) => item && item.id !== entry.id)].slice(0, 35);
    existingAttrs.recentInboxSubjects = deduped;
    existingAttrs.lastInboxAt = entry.receivedAt;

    const { error: updErr } = await supabase
      .from("PulseIdentity")
      .update({
        attrs: existingAttrs,
        lastUpdated: nowIso
      })
      .eq("userID", targetRow.userID);

    if (updErr) {
      console.warn("[PULSE-INBOUND] PulseIdentity attrs update failed:", updErr.message);
      return false;
    }

    return true;
  } catch (err) {
    console.warn("[PULSE-INBOUND] Subject metadata log skipped:", err?.message || err);
    return false;
  }
}

async function resolveAliasDestination(recipientEmail) {
  const cleanRecipient = extractEmailAddress(recipientEmail);
  const atIdx = cleanRecipient.indexOf("@");
  if (atIdx <= 0) {
    return { found: false, reason: "invalid_recipient" };
  }

  const rawHandle = cleanRecipient.slice(0, atIdx);
  const rawDomain = cleanRecipient.slice(atIdx + 1);
  const { domain, valid } = resolveAllowedDomain(rawDomain);
  if (!valid) {
    return { found: false, reason: "unauthorized_domain", domain: rawDomain };
  }

  const handle = sanitizeAliasHandle(rawHandle).toLowerCase();

  // Check admin system aliases first
  if (ADMIN_ALIASES.has(handle) && process.env.ADMIN_FALLBACK_EMAIL) {
    return {
      found: true,
      routeType: "admin_alias",
      aliasEmail: `${handle}@${domain}`,
      domain,
      destinationEmail: process.env.ADMIN_FALLBACK_EMAIL.trim().toLowerCase(),
      ownerName: "PulseWorld Admin"
    };
  }

  const supabase = getSupabaseAdmin();
  let matched = null;

  // 1. Exact aliasEmail match
  const { data: byFull } = await supabase
    .from("PulseIdentity")
    .select("*")
    .ilike("attrs->>aliasEmail", `${handle}@${domain}`)
    .maybeSingle();
  matched = byFull || null;

  // 2. Match by aliasHandle across any of the 9 PulseWorld domains
  if (!matched) {
    const { data: byHandle } = await supabase
      .from("PulseIdentity")
      .select("*")
      .ilike("attrs->>aliasHandle", handle)
      .limit(5);
    if (Array.isArray(byHandle) && byHandle.length > 0) {
      matched =
        byHandle.find(
          (r) => String(r.attrs?.emailDomain || "").toLowerCase() === domain
        ) || byHandle[0];
    }
  }

  // 3. Fallback match by Identity Name (handles spaces vs hyphens like "Lockstep Router")
  if (!matched) {
    const { data: byName } = await supabase
      .from("PulseIdentity")
      .select("*")
      .or(`name.ilike.${handle},name.ilike.${handle.replace(/-/g, " ")}`)
      .limit(5);
    if (Array.isArray(byName) && byName.length > 0) {
      matched = byName[0];
    }
  }

  if (!matched) {
    if (process.env.ADMIN_FALLBACK_EMAIL) {
      return {
        found: true,
        routeType: "catchall_admin_fallback",
        aliasEmail: `${handle}@${domain}`,
        domain,
        destinationEmail: process.env.ADMIN_FALLBACK_EMAIL.trim().toLowerCase(),
        ownerName: "PulseWorld Catch-All Admin"
      };
    }
    return { found: false, reason: "alias_not_found", aliasEmail: `${handle}@${domain}` };
  }

  // Resolve real destination email (Privacy-First: check Stripe via stripeID first, then Supabase attrs)
  let destinationEmail = null;
  let emailSource = null;

  const stripeID = isValidStripeAccountId(matched.stripeID)
    ? matched.stripeID.trim()
    : isValidStripeAccountId(matched.attrs?.tokenID)
      ? matched.attrs.tokenID.trim()
      : null;

  if (stripeID && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = getStripeClient();
      const acct = await stripe.accounts.retrieve(stripeID);
      if (acct?.email && !isPlaceholderEmail(acct.email)) {
        destinationEmail = acct.email.trim().toLowerCase();
        emailSource = "stripe_connect";
      }
    } catch (stripeErr) {
      console.warn("[PULSE-INBOUND] Stripe email lookup fallback:", stripeErr.message);
    }
  }

  if (!destinationEmail && !isPlaceholderEmail(matched.attrs?.userEmail)) {
    destinationEmail = matched.attrs.userEmail.trim().toLowerCase();
    emailSource = "supabase_attrs";
  }

  if (!destinationEmail && !isPlaceholderEmail(matched.attrs?.realEmail)) {
    destinationEmail = matched.attrs.realEmail.trim().toLowerCase();
    emailSource = "supabase_real_email";
  }

  if (!destinationEmail) {
    return {
      found: false,
      reason: "owner_has_no_real_email",
      aliasEmail: `${handle}@${domain}`,
      ownerName: matched.name
    };
  }

  return {
    found: true,
    routeType: "user_alias",
    emailSource,
    aliasEmail: `${handle}@${domain}`,
    domain,
    destinationEmail,
    ownerName: matched.name || handle,
    userID: matched.userID,
    matchedRow: { userID: matched.userID, attrs: matched.attrs || {} }
  };
}

function pickPulseRecipient(item) {
  const candidates = [
    ...(Array.isArray(item.To) ? item.To.map((t) => t?.Address || t) : []),
    ...(Array.isArray(item.Cc) ? item.Cc.map((c) => c?.Address || c) : []),
    item.DeliveredTo,
    item.Recipient
  ].filter(Boolean);

  for (const addr of candidates) {
    const clean = extractEmailAddress(addr);
    const at = clean.indexOf("@");
    if (at > 0 && resolveAllowedDomain(clean.slice(at + 1)).valid) {
      return clean;
    }
  }
  return extractEmailAddress(candidates[0] || "");
}

function normalizeInboundItems(body) {
  // Support Brevo Inbound Parsing webhook format ({ items: [...] })
  if (Array.isArray(body.items)) {
    return body.items.map((item) => ({
      to: pickPulseRecipient(item),
      from: item.From?.Address || "",
      fromName: item.From?.Name || "",
      subject: item.Subject || "(No Subject)",
      text: item.RawTextBody || item.ExtractedMarkdownMessage || "",
      html: item.RawHtmlBody || "",
      messageId: item.MessageId || null
    }));
  }

  // Standard Cloudflare Email Worker JSON payload
  return [
    {
      to: body.to || body.recipient || "",
      from: body.from || body.sender || "",
      fromName: body.fromName || "",
      subject: body.subject || "(No Subject)",
      text: body.text || body.rawText || "",
      html: body.html || "",
      messageId: body.messageId || null
    }
  ];
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const expectedSecret = process.env.INBOUND_EMAIL_SECRET;
  const providedSecret =
    getHeader(event, "x-pulse-inbound-secret") ||
    event.queryStringParameters?.secret ||
    "";

  if (!expectedSecret) {
    return jsonResponse(503, {
      ok: false,
      error: "INBOUND_EMAIL_SECRET is not configured in Netlify environment variables."
    });
  }

  if (!safeCompareSecret(providedSecret, expectedSecret)) {
    return jsonResponse(401, { ok: false, error: "Unauthorized inbound webhook request" });
  }

  // Dry-run diagnostic mode: GET ?testAlias=Lockstep-Router@pulseworld.net
  if (event.httpMethod === "GET") {
    const testAlias = event.queryStringParameters?.testAlias || "";
    if (!testAlias) {
      return jsonResponse(200, {
        ok: true,
        status: "ready",
        brevoConfigured: Boolean(process.env.BREVO_API_KEY)
      });
    }
    const resolution = await resolveAliasDestination(testAlias);
    return jsonResponse(200, {
      ok: true,
      dryRun: true,
      found: resolution.found,
      routeType: resolution.routeType || null,
      emailSource: resolution.emailSource || null,
      aliasEmail: resolution.aliasEmail || testAlias,
      destinationMasked: resolution.destinationEmail
        ? maskEmail(resolution.destinationEmail)
        : null,
      reason: resolution.reason || null
    });
  }

  const brevoApiKey = process.env.BREVO_API_KEY;
  if (!brevoApiKey) {
    return jsonResponse(503, {
      ok: false,
      error: "BREVO_API_KEY is not configured — cannot forward inbound reply."
    });
  }

  try {
    const body = parseBody(event);
    const items = normalizeInboundItems(body);
    const results = [];

    for (const msg of items) {
      const resolution = await resolveAliasDestination(msg.to);
      if (!resolution.found) {
        results.push({
          ok: false,
          to: msg.to,
          routed: false,
          reason: resolution.reason
        });
        continue;
      }

      const originalSender = extractEmailAddress(msg.from);
      if (!originalSender || isPlaceholderEmail(originalSender)) {
        results.push({ ok: false, to: msg.to, routed: false, reason: "invalid_sender" });
        continue;
      }

      // 1. Anti-Phishing & Spam Firewall — NEVER relay spoofed billing/SSL phishing lures through Brevo SMTP!
      const spamCheck = detectPhishingOrSpam(
        { from: originalSender, subject: msg.subject, text: msg.text, html: msg.html },
        resolution
      );
      if (spamCheck.blocked) {
        await logQuarantinedSpam(resolution, {
          from: originalSender,
          subject: msg.subject,
          text: msg.text,
          reason: spamCheck.reason
        });
        results.push({
          ok: true,
          to: msg.to,
          routed: false,
          quarantined: true,
          alias: resolution.aliasEmail,
          routeType: resolution.routeType,
          reason: spamCheck.reason
        });
        continue;
      }

      // 2. Unmatched Catch-All Guard — bot scanners guess random addresses (sales@, billing@, webmaster@)
      // across all 9 domains. Log them strictly to Admin Audit without outbound Brevo SMTP relay unless explicitly enabled.
      if (
        resolution.routeType === "catchall_admin_fallback" &&
        String(process.env.ALLOW_CATCHALL_BREVO_FORWARD || "").toLowerCase() !== "true"
      ) {
        const auditLogged = await logInboundSubjectMetadata(resolution, {
          from: originalSender,
          fromName: msg.fromName,
          subject: msg.subject,
          text: msg.text,
          messageId: msg.messageId || null
        });
        results.push({
          ok: true,
          to: msg.to,
          routed: false,
          auditOnly: true,
          subjectLogged: auditLogged,
          alias: resolution.aliasEmail,
          routeType: resolution.routeType,
          reason: "catchall_audit_only_brevo_protected"
        });
        continue;
      }

      // Prevent SMTP forwarding loops back to sender's own mailbox —
      // STILL log the reply/forwarded email into PulseWorld's Check Emails inbox & AI Monitor!
      if (originalSender === resolution.destinationEmail) {
        const selfLogged = await logInboundSubjectMetadata(resolution, {
          from: originalSender,
          fromName: msg.fromName,
          subject: msg.subject,
          text: msg.text,
          messageId: msg.messageId || null
        });
        results.push({
          ok: true,
          to: msg.to,
          routed: false,
          subjectLogged: selfLogged,
          alias: resolution.aliasEmail,
          reason: "self_logged_no_loop"
        });
        continue;
      }

      const senderLabel = msg.fromName
        ? `${msg.fromName} (${originalSender})`
        : originalSender;

      const relayFromEmail = resolution.aliasEmail || `relay@${DEFAULT_EMAIL_DOMAIN}`;
      const bodyHtml = msg.html
        ? sanitizeForwardedHtml(msg.html)
        : `<pre style="white-space:pre-wrap; font-family:inherit; line-height:1.6;">${escapeHtml(msg.text || "(Empty message)")}</pre>`;

      const wrappedHtml = `
        <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif; max-width:640px; margin:0 auto;">
          <div style="background:#0f172a; color:#7dd3fc; padding:12px 16px; border-radius:10px 10px 0 0; font-size:13px;">
            <strong>PulseWorld Alias Relay</strong> • Message to <strong>${escapeHtml(resolution.aliasEmail)}</strong><br/>
            <span style="color:#cbd5e1;">From: ${escapeHtml(senderLabel)}</span>
          </div>
          <div style="padding:18px; border:1px solid #cbd5e1; border-top:none; border-radius:0 0 10px 10px; background:#ffffff; color:#111827;">
            ${bodyHtml}
          </div>
        </div>
      `;

      const forwardPayload = {
        sender: {
          name: `${msg.fromName || originalSender} via PulseWorld`,
          email: relayFromEmail
        },
        to: [{ email: resolution.destinationEmail, name: resolution.ownerName }],
        replyTo: { email: originalSender, name: msg.fromName || originalSender },
        subject: `[${resolution.aliasEmail}] ${msg.subject}`,
        htmlContent: wrappedHtml,
        textContent: `PulseWorld Alias Relay (${resolution.aliasEmail})\nFrom: ${senderLabel}\n\n${msg.text || ""}`,
        headers: {
          "X-PulseWorld-Routed-For": resolution.aliasEmail,
          "X-PulseWorld-Route-Type": resolution.routeType,
          "X-PulseWorld-Spam-Checked": "pass"
        }
      };

      const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": brevoApiKey
        },
        body: JSON.stringify(forwardPayload)
      });

      const brevoData = await brevoRes.json().catch(() => ({}));
      const subjectLogged = await logInboundSubjectMetadata(resolution, {
        from: originalSender,
        fromName: msg.fromName,
        subject: msg.subject,
        text: msg.text,
        messageId: brevoData.messageId || msg.messageId || null
      });
      results.push({
        ok: brevoRes.ok,
        routed: brevoRes.ok,
        subjectLogged,
        alias: resolution.aliasEmail,
        routeType: resolution.routeType,
        destinationMasked: maskEmail(resolution.destinationEmail),
        messageId: brevoData.messageId || null,
        error: brevoRes.ok ? null : brevoData.message || `HTTP ${brevoRes.status}`
      });
    }

    return jsonResponse(200, { ok: true, processed: results.length, results });
  } catch (err) {
    console.error("❌ [PULSE-INBOUND] Unhandled error:", err);
    return jsonResponse(500, { ok: false, error: err.message });
  }
}
