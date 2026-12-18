// PULSE-SERVER/NETLIFY/PULSE-SERVER-EMAIL.js
// Multi-Domain Dynamic Email Alias Sender via Brevo Transactional REST API.
// Zero hardcoded credentials; works on Node 20/22 with native fetch across all PulseWorld domains.
// Required Netlify env var:
//   BREVO_API_KEY
// Optional env vars:
//   PULSE_ALLOWED_EMAIL_DOMAINS (comma-separated extra domains beyond the 9 PulseWorld domains)
//   PULSE_DEFAULT_FROM_ALIAS    (default: AIOvermindPrime)

import {
  DEFAULT_EMAIL_DOMAIN,
  getAllowedEmailDomains,
  getSupabaseAdmin,
  isPlaceholderEmail,
  isValidStripeAccountId,
  jsonResponse,
  parseBody,
  resolveAllowedDomain,
  sanitizeAliasHandle,
  stripTimestamp
} from "./_shared/pulse-domains.js";

function parseAddressList(value) {
  if (!value) return [];
  const rawList = Array.isArray(value) ? value : String(value).split(/[;,]+/);
  return rawList
    .map((item) => {
      if (typeof item === "object" && item?.email) {
        return { email: String(item.email).trim().toLowerCase(), name: item.name || undefined };
      }
      const str = String(item || "").trim();
      const angle = str.match(/^(.*)<([^>]+)>$/);
      if (angle) {
        return {
          name: angle[1].trim().replace(/^["']|["']$/g, "") || undefined,
          email: angle[2].trim().toLowerCase()
        };
      }
      return { email: str.toLowerCase() };
    })
    .filter((entry) => entry.email && !isPlaceholderEmail(entry.email));
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildBrandedHtml({ mode, fromDisplay, fromEmail, subject, htmlBody, textBody, templateId }) {
  const innerContent =
    htmlBody && String(htmlBody).trim()
      ? htmlBody
      : `<p style="white-space:pre-wrap; line-height:1.6;">${escapeHtml(textBody || "")}</p>`;

  if (mode === "raw") {
    return innerContent;
  }

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif; max-width:640px; margin:0 auto; padding:24px; background:#0b0f17; color:#e6f4ff; border-radius:14px; border:1px solid #1d2d44;">
      <div style="text-align:center; margin-bottom:18px;">
        <img
          src="https://www.pulseworld.net/_EXPRESSIONS/_PICTURES/PulseWorldOSLogo.webp"
          alt="PulseWorld OS"
          style="width:72px; height:auto; border-radius:12px;"
        />
        <div style="font-size:12px; color:#5eead4; letter-spacing:1.2px; text-transform:uppercase; margin-top:8px;">
          PulseWorld OS • ${mode === "admin" ? "Admin Dispatch" : "Digital Identity Mail"}
        </div>
      </div>

      <div style="background:#111827; padding:18px 20px; border-radius:10px; border:1px solid #1f2937; color:#f3f4f6; line-height:1.6;">
        ${innerContent}
      </div>

      <div style="margin-top:18px; padding-top:12px; border-top:1px solid #1f2937; font-size:12px; color:#9ca3af;">
        <div><strong>Sent From:</strong> ${escapeHtml(fromDisplay)} &lt;${escapeHtml(fromEmail)}&gt;</div>
        ${templateId && mode === "admin" ? `<div><strong>Template:</strong> ${escapeHtml(templateId)}</div>` : ""}
        <div style="margin-top:6px;">
          Replying to this message routes privately through PulseWorld Identity Alias Relay — your personal email stays protected.
        </div>
      </div>
    </div>
  `;
}

async function resolveSavedIdentityAlias({ userID, localId, stripeID, alias }) {
  if (!userID && !localId && !isValidStripeAccountId(stripeID) && !alias) return null;
  try {
    const supabase = getSupabaseAdmin();
    let row = null;
    if (userID && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(userID).trim())) {
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, name, email, stripeID, attrs")
        .eq("userID", String(userID).trim())
        .maybeSingle();
      row = data || null;
    }
    if (!row && isValidStripeAccountId(stripeID)) {
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, name, email, stripeID, attrs")
        .eq("stripeID", stripeID.trim())
        .maybeSingle();
      row = data || null;
    }
    if (!row && (localId || userID)) {
      const lid = String(localId || userID).trim();
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, name, email, stripeID, attrs")
        .eq("attrs->>localId", lid)
        .maybeSingle();
      row = data || null;
      if (!row) {
        const { data: byCol } = await supabase
          .from("PulseIdentity")
          .select("userID, name, email, stripeID, attrs")
          .eq("localId", lid)
          .maybeSingle();
        row = byCol || null;
      }
    }
    if (!row && alias) {
      const cleanAlias = String(alias).trim().toLowerCase();
      const handle = cleanAlias.includes("@") ? cleanAlias.split("@")[0] : cleanAlias;
      const { data } = await supabase
        .from("PulseIdentity")
        .select("userID, name, email, stripeID, attrs")
        .or(`attrs->>aliasEmail.ilike.${cleanAlias},attrs->>aliasHandle.ilike.${handle},name.ilike.${handle}`)
        .limit(1)
        .maybeSingle();
      row = data || null;
    }
    if (!row) return null;
    return {
      userID: row.userID,
      attrs: row.attrs && typeof row.attrs === "object" ? row.attrs : {},
      name: stripTimestamp(row.name || row.attrs?.name || ""),
      aliasHandle: row.attrs?.aliasHandle || sanitizeAliasHandle(row.name || ""),
      emailDomain: row.attrs?.emailDomain || DEFAULT_EMAIL_DOMAIN
    };
  } catch (err) {
    console.warn("[PULSE-EMAIL] Supabase alias lookup skipped:", err.message);
    return null;
  }
}

function isOwnerAdminEmail(address = "", savedAlias = null) {
  const configured = [
    process.env.PULSE_ADMIN_EMAILS || "",
    process.env.ADMIN_FALLBACK_EMAIL || ""
  ]
    .join(",")
    .toLowerCase()
    .split(/[;,\s]+/)
    .filter(Boolean);
  if (!configured.length) return false;
  const candidates = [
    String(address || "").trim().toLowerCase(),
    String(savedAlias?.attrs?.userEmail || "").trim().toLowerCase(),
    String(savedAlias?.attrs?.email || "").trim().toLowerCase(),
    String(savedAlias?.attrs?.aliasEmail || "").trim().toLowerCase()
  ].filter(Boolean);
  return candidates.some((c) => configured.includes(c));
}

async function logCommandAuditSql({
  commandType = "email_send",
  savedAlias = null,
  fromAddress = "",
  toList = [],
  subject = "",
  status = "sent",
  messageBody = "",
  meta = {}
}) {
  try {
    const supabase = getSupabaseAdmin();
    const toCsv = (Array.isArray(toList) ? toList : [])
      .map((r) => (typeof r === "string" ? r : r?.email))
      .filter(Boolean)
      .slice(0, 10)
      .join(", ");
    const ownerFlag =
      isOwnerAdminEmail(fromAddress, savedAlias) ||
      (Array.isArray(toList) && toList.some((r) => isOwnerAdminEmail(r?.email || r, null)));
    await supabase.from("pulse_command_audit").insert({
      command_type: commandType,
      user_id: savedAlias?.userID ? String(savedAlias.userID) : (savedAlias?.attrs?.localId || null),
      user_name: savedAlias?.name || savedAlias?.aliasHandle || null,
      from_address: String(fromAddress || "").slice(0, 200) || null,
      to_address: toCsv.slice(0, 500) || null,
      subject: String(subject || "(No Subject)").trim().slice(0, 240),
      status: String(status || "sent").slice(0, 40),
      is_owner_email: ownerFlag,
      // Privacy-first: ONLY hold full message body when it involves the owner/admin email!
      message_body: ownerFlag ? String(messageBody || "").slice(0, 12000) : null,
      meta: meta && typeof meta === "object" ? meta : {}
    });
    return true;
  } catch (err) {
    // Non-blocking until pulse_command_audit SQL migration is run
    console.warn("[PULSE-EMAIL] pulse_command_audit insert skipped:", err?.message || err);
    return false;
  }
}

async function logSentSubjectMetadata(savedAlias, { toList, subject, fromEmail, messageId, textBody = "" }) {
  // Always attempt global SQL audit log (even if sender has no savedAlias row yet)
  await logCommandAuditSql({
    commandType: "email_send",
    savedAlias,
    fromAddress: fromEmail,
    toList,
    subject,
    status: "sent",
    messageBody: textBody,
    meta: { messageId: messageId || null }
  });
  if (!savedAlias?.userID) return false;
  try {
    const supabase = getSupabaseAdmin();
    const existingAttrs =
      savedAlias.attrs && typeof savedAlias.attrs === "object" ? { ...savedAlias.attrs } : {};
    const prevSent = Array.isArray(existingAttrs.recentSentSubjects)
      ? existingAttrs.recentSentSubjects
      : [];
    const entry = {
      id: messageId || `sent_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      to: toList.map((r) => r.email).slice(0, 5),
      from: fromEmail,
      subject: String(subject || "(No Subject)").trim().slice(0, 180),
      sentAt: new Date().toISOString()
    };
    existingAttrs.recentSentSubjects = [entry, ...prevSent].slice(0, 20);
    existingAttrs.lastSentEmailAt = entry.sentAt;
    await supabase
      .from("PulseIdentity")
      .update({
        attrs: existingAttrs,
        updated_at: new Date().toISOString()
      })
      .eq("userID", savedAlias.userID);
    return true;
  } catch (err) {
    console.warn("[PULSE-EMAIL] Sent subject log skipped:", err?.message || err);
    return false;
  }
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const body =
    event.httpMethod === "GET"
      ? event.queryStringParameters || {}
      : parseBody(event);

  // Privacy-First Subject-Only Inbox Reader for Master AI (GET or POST ?action=inbox)
  if (body.action === "inbox" || body.action === "subjects") {
    try {
      const userID = body.userID || null;
      const localId = body.localId || body.id || body.pulseId || null;
      const stripeID = body.stripeID || body.tokenID || null;
      const alias = body.alias || body.aliasHandle || body.aliasEmail || null;
      const markRead = body.markRead === true || body.markRead === "true" || body.markRead === "1";

      const saved = await resolveSavedIdentityAlias({ userID, localId, stripeID, alias });
      if (!saved) {
        return jsonResponse(200, {
          ok: true,
          found: false,
          inboxSubjects: [],
          sentSubjects: [],
          unreadCount: 0,
          importantCount: 0,
          importantSubjects: [],
          summary: "No synced PulseWorld identity found yet for email subjects."
        });
      }

      const inboxSubjects = Array.isArray(saved.attrs?.recentInboxSubjects)
        ? saved.attrs.recentInboxSubjects
        : [];
      const sentSubjects = Array.isArray(saved.attrs?.recentSentSubjects)
        ? saved.attrs.recentSentSubjects
        : [];

      const unreadCount = inboxSubjects.filter((item) => item && !item.read).length;
      const importantSubjects = inboxSubjects.filter((item) => item && item.important);

      if (markRead && unreadCount > 0 && saved.userID) {
        try {
          const supabase = getSupabaseAdmin();
          const updatedAttrs = {
            ...saved.attrs,
            recentInboxSubjects: inboxSubjects.map((item) => ({ ...item, read: true }))
          };
          await supabase
            .from("PulseIdentity")
            .update({ attrs: updatedAttrs, updated_at: new Date().toISOString() })
            .eq("userID", saved.userID);
        } catch (markErr) {
          console.warn("[PULSE-EMAIL] markRead skipped:", markErr?.message || markErr);
        }
      }

      const aliasEmail = saved.attrs?.aliasEmail || `${saved.aliasHandle}@${saved.emailDomain}`;
      return jsonResponse(200, {
        ok: true,
        found: true,
        identityName: saved.name,
        aliasEmail,
        inboxSubjects,
        sentSubjects,
        unreadCount,
        importantCount: importantSubjects.length,
        importantSubjects: importantSubjects.slice(0, 10),
        summary: inboxSubjects.length
          ? `${inboxSubjects.length} PulseWorld inbox subject(s) (${importantSubjects.length} important, ${unreadCount} unread) and ${sentSubjects.length} recent sent email(s) for ${aliasEmail}.`
          : `No inbound PulseWorld emails yet for ${aliasEmail} (${sentSubjects.length} recent sent).`
      });
    } catch (inboxErr) {
      console.error("❌ [PULSE-EMAIL] inbox error:", inboxErr);
      return jsonResponse(500, { ok: false, error: inboxErr.message });
    }
  }

  // Admin-gated global command & email audit log reader (?action=audit)
  if (body.action === "audit") {
    const adminSecret = process.env.PULSE_ADMIN_KEY || process.env.INBOUND_EMAIL_SECRET || "";
    const providedSecret =
      event.headers?.["x-pulse-admin-key"] ||
      event.headers?.["X-Pulse-Admin-Key"] ||
      body.adminKey ||
      "";
    if (!adminSecret || providedSecret !== adminSecret) {
      return jsonResponse(403, { ok: false, error: "Admin authorization required for pulse_command_audit." });
    }
    try {
      const supabase = getSupabaseAdmin();
      const limit = Math.min(Math.max(Number(body.limit) || 50, 1), 200);
      const includeBody = body.includeBody === true || body.includeBody === "true" || body.includeBody === "1";
      const cols = includeBody
        ? "id, created_at, command_type, user_id, user_name, from_address, to_address, subject, status, is_owner_email, message_body, meta"
        : "id, created_at, command_type, user_id, user_name, from_address, to_address, subject, status, is_owner_email, meta";
      let q = supabase.from("pulse_command_audit").select(cols).order("created_at", { ascending: false }).limit(limit);
      if (body.commandType) q = q.eq("command_type", String(body.commandType));
      const { data, error } = await q;
      if (error) return jsonResponse(500, { ok: false, error: error.message });
      return jsonResponse(200, { ok: true, count: (data || []).length, rows: data || [] });
    } catch (auditErr) {
      return jsonResponse(500, { ok: false, error: auditErr.message });
    }
  }

  // Status / readiness endpoint (zero secrets exposed)
  if (body.action === "status" || event.httpMethod === "GET") {
    return jsonResponse(200, {
      ok: true,
      provider: "brevo",
      configured: Boolean(process.env.BREVO_API_KEY),
      defaultDomain: DEFAULT_EMAIL_DOMAIN,
      domains: getAllowedEmailDomains(),
      supportsInboxSubjects: true
    });
  }

  try {
    const brevoApiKey = process.env.BREVO_API_KEY;
    if (!brevoApiKey) {
      return jsonResponse(503, {
        ok: false,
        success: false,
        error:
          "Email relay is not configured yet — add BREVO_API_KEY in Netlify Environment Variables."
      });
    }

    const templateId = body.templateId || "PulseCustomMessage";
    const payload = body.payload && typeof body.payload === "object" ? body.payload : body;
    const mode = body.mode || payload.mode || (templateId === "PulseCustomMessage" ? "user" : "admin");

    const toList = parseAddressList(payload.to || body.to || payload.email || body.email);
    const ccList = parseAddressList(payload.cc || body.cc);

    if (!toList.length) {
      return jsonResponse(400, {
        ok: false,
        success: false,
        error: "Please enter a valid recipient email address in the 'To' field."
      });
    }

    const subject = String(
      payload.subject || body.subject || `PulseWorld Message (${templateId})`
    ).trim();
    const htmlBody = payload.html || body.html || "";
    const textBody =
      payload.text ||
      body.text ||
      (htmlBody ? String(htmlBody).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "");

    if (!htmlBody && !textBody) {
      return jsonResponse(400, {
        ok: false,
        success: false,
        error: "Email body cannot be empty."
      });
    }

    // Resolve sender alias & domain (supports all 9 PulseWorld domains dynamically)
    const savedAlias = await resolveSavedIdentityAlias({
      localId: body.localId || payload.localId || payload.meta?.localId || null,
      stripeID: body.stripeID || payload.stripeID || payload.meta?.stripeID || null,
      alias: body.fromAlias || payload.fromAlias || null
    });

    const rawFromAlias =
      body.fromAlias ||
      payload.fromAlias ||
      (typeof payload.from === "string" && payload.from.includes("@")
        ? payload.from.split("@")[0]
        : null) ||
      savedAlias?.aliasHandle ||
      (mode === "admin" ? process.env.PULSE_DEFAULT_FROM_ALIAS || "AIOvermindPrime" : "PulseUser");

    const rawFromDomain =
      body.fromDomain ||
      payload.fromDomain ||
      (typeof payload.from === "string" && payload.from.includes("@")
        ? payload.from.split("@")[1]
        : null) ||
      savedAlias?.emailDomain ||
      DEFAULT_EMAIL_DOMAIN;

    const { domain: verifiedDomain, valid: domainAllowed } = resolveAllowedDomain(rawFromDomain);
    if (!domainAllowed) {
      return jsonResponse(403, {
        ok: false,
        success: false,
        error: `Domain "${rawFromDomain}" is not in the authorized PulseWorld email domain list.`,
        allowedDomains: getAllowedEmailDomains()
      });
    }

    const aliasHandle = sanitizeAliasHandle(rawFromAlias);
    const fromEmail = `${aliasHandle}@${verifiedDomain}`;
    const fromDisplay =
      String(
        body.fromName ||
          payload.fromName ||
          savedAlias?.name ||
          (mode === "admin" ? "PulseWorld Overmind" : aliasHandle)
      ).trim() || aliasHandle;

    // Reply-To defaults to the user's dynamic PulseWorld alias so replies hit Catch-All routing
    // and never expose the user's private email address!
    // Note: pulseworld.net keeps its GoDaddy/Proofpoint MX for AIOvermind@pulseworld.net, so
    // non-admin user aliases on pulseworld.net route replies via @pulseworld.me (our Catch-All
    // identity domain), which resolves the exact same aliasHandle back to the user privately.
    const customReplyTo = parseAddressList(body.replyTo || payload.replyTo)[0] || null;
    const defaultReplyEmail =
      verifiedDomain === "pulseworld.net" && mode !== "admin"
        ? `${aliasHandle}@pulseworld.me`
        : fromEmail;
    const replyToObj = customReplyTo || { email: defaultReplyEmail, name: fromDisplay };

    const finalHtml = buildBrandedHtml({
      mode,
      fromDisplay,
      fromEmail,
      subject,
      htmlBody,
      textBody,
      templateId
    });

    const brevoPayload = {
      sender: { name: fromDisplay, email: fromEmail },
      to: toList,
      ...(ccList.length ? { cc: ccList } : {}),
      replyTo: replyToObj,
      subject,
      htmlContent: finalHtml,
      textContent: textBody || subject,
      headers: {
        "X-PulseWorld-Alias": fromEmail,
        "X-PulseWorld-Template": String(templateId)
      }
    };

    const brevoRes = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": brevoApiKey
      },
      body: JSON.stringify(brevoPayload)
    });

    const brevoData = await brevoRes.json().catch(() => ({}));

    if (!brevoRes.ok) {
      console.error("❌ [PULSE-EMAIL] Brevo API error:", brevoRes.status, brevoData);
      return jsonResponse(brevoRes.status >= 400 && brevoRes.status < 600 ? brevoRes.status : 502, {
        ok: false,
        success: false,
        provider: "brevo",
        from: fromEmail,
        error:
          brevoData.message ||
          `Brevo rejected email send (HTTP ${brevoRes.status}). Verify DNS/DKIM for ${verifiedDomain} in Brevo.`
      });
    }

    await logSentSubjectMetadata(savedAlias, {
      toList,
      subject,
      fromEmail,
      messageId: brevoData.messageId || null,
      textBody
    });

    return jsonResponse(200, {
      ok: true,
      success: true,
      provider: "brevo",
      messageId: brevoData.messageId || null,
      from: fromEmail,
      fromName: fromDisplay,
      replyTo: replyToObj.email,
      to: toList.map((r) => r.email),
      domain: verifiedDomain
    });
  } catch (err) {
    console.error("❌ [PULSE-EMAIL] Unhandled error:", err);
    return jsonResponse(500, {
      ok: false,
      success: false,
      error: err.message
    });
  }
}
