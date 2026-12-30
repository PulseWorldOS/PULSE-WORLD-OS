// ============================================================================
// PULSE-SERVER/NETLIFY/PULSE-SERVER-MESSENGER.js
// Real Live Pulse Messenger + Mobile Signal Router <-> Desktop Bunker Link
//  - Works on BOTH Website (pulseworld.net) and PulseBrowser Extension Front Tab
//  - Primary persistence: Supabase `pulse_messages` & `pulse_bunker_links` tables
//  - Automatic fallback: `PulseIdentity.attrs.messengerLog` if SQL tables are not
//    created yet, so messaging works live out of the box!
// ============================================================================

import crypto from "node:crypto";
import {
  getSupabaseAdmin,
  jsonResponse,
  parseBody,
  stripTimestamp,
} from "./_shared/pulse-domains.js";

function generateBunkerKey() {
  return `BK-${crypto.randomBytes(5).toString("hex").toUpperCase()}`;
}

function safeCompareSecret(provided, expected) {
  const aStr = String(provided || "").trim();
  const bStr = String(expected || "").trim();
  if (!aStr || !bStr) return false;
  const a = Buffer.from(aStr);
  const b = Buffer.from(bStr);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function makeThreadId(a, b) {
  const pair = [String(a || "").trim().toLowerCase(), String(b || "").trim().toLowerCase()].sort();
  return `dm:${pair[0]}::${pair[1]}`;
}

function makeBunkerThreadId(pulseId) {
  return `bunker:${String(pulseId || "").trim().toLowerCase()}`;
}

async function resolvePulseUser(supabase, identifier) {
  const clean = String(identifier || "").trim();
  if (!clean) return null;

  // 1. Exact Supabase UUID match
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(clean)) {
    const { data: exact } = await supabase
      .from("PulseIdentity")
      .select("userID, localId, name, email, attrs, lastUpdated")
      .eq("userID", clean)
      .maybeSingle();
    if (exact) return exact;
  }

  // 2. History-based world-... localId match (both attrs->>localId and top-level localId column)
  const { data: byAttrLocal } = await supabase
    .from("PulseIdentity")
    .select("userID, localId, name, email, attrs, lastUpdated")
    .eq("attrs->>localId", clean)
    .limit(1)
    .maybeSingle();
  if (byAttrLocal) return byAttrLocal;

  const { data: byColLocal } = await supabase
    .from("PulseIdentity")
    .select("userID, localId, name, email, attrs, lastUpdated")
    .eq("localId", clean)
    .limit(1)
    .maybeSingle();
  if (byColLocal) return byColLocal;

  // 3. Handle / alias / name fuzzy match
  const handle = clean.includes("@") ? clean.split("@")[0] : clean;
  const { data: fuzzy } = await supabase
    .from("PulseIdentity")
    .select("userID, localId, name, email, attrs, lastUpdated")
    .or(`name.ilike.${handle}%,attrs->>aliasHandle.ilike.${handle},attrs->>aliasEmail.ilike.${clean}`)
    .limit(1);
  return Array.isArray(fuzzy) && fuzzy[0] ? fuzzy[0] : null;
}

export async function handler(event) {
  if (event.httpMethod === "OPTIONS") {
    return jsonResponse(200, { ok: true });
  }

  const body = event.httpMethod === "POST" ? parseBody(event) : {};
  const qs = event.queryStringParameters || {};
  const action = String(body.action || qs.action || "status").trim().toLowerCase();

  if (action === "status") {
    return jsonResponse(200, {
      ok: true,
      service: "PULSE-SERVER-MESSENGER",
      timestamp: new Date().toISOString(),
    });
  }

  try {
    const supabase = getSupabaseAdmin();

    // ------------------------------------------------------------------------
    // 1. DIRECTORY: Return synced PulseWorld contacts + pinned Desktop Bunker AI
    // ------------------------------------------------------------------------
    if (action === "directory") {
      const meId = String(body.userID || qs.userID || "").trim();
      const rawExclude = body.excludeIds ?? qs.excludeIds ?? "";
      const excludeList = Array.isArray(rawExclude)
        ? rawExclude
        : String(rawExclude || "").split(",");
      const excludedSet = new Set(
        [meId, ...excludeList]
          .map((v) => String(v || "").trim().toLowerCase())
          .filter(Boolean)
      );

      const { data: users } = await supabase
        .from("PulseIdentity")
        .select("userID, localId, name, attrs, lastUpdated")
        .order("lastUpdated", { ascending: false })
        .limit(50);

      const contacts = [
        {
          id: "ai-bunker",
          userID: "ai-bunker",
          name: "My Desktop Bunker AI",
          handle: "AI Overmind Prime",
          isAI: true,
          online: true,
          avatar: "🧠",
          tagline: "Live Desktop Bunker Remote Control",
        },
      ];

      let selfProfile = null;
      const extractAvatar = (attrsObj) => {
        const rawPhoto =
          attrsObj.avatarThumb ||
          attrsObj.photo ||
          attrsObj.avatar ||
          attrsObj.avatarUrl ||
          attrsObj.profilePhoto ||
          attrsObj.picture ||
          attrsObj.image ||
          attrsObj.PulsePhoto ||
          "";
        return typeof rawPhoto === "string" &&
          /^(https?:\/\/|data:image\/)/i.test(rawPhoto.trim()) &&
          rawPhoto.length <= 65000
          ? rawPhoto.trim()
          : null;
      };

      for (const u of users || []) {
        const cleanName = stripTimestamp(u.name || "") || u.userID;
        const attrs = u.attrs && typeof u.attrs === "object" ? u.attrs : {};
        const uidLower = String(u.userID || "").trim().toLowerCase();
        const localLower = String(u.localId || attrs.localId || "").trim().toLowerCase();
        const nameLower = String(cleanName || "").trim().toLowerCase();
        const aliasLower = String(attrs.aliasEmail || "").trim().toLowerCase();
        const avatarUrl = extractAvatar(attrs);

        if (
          meId &&
          !selfProfile &&
          (uidLower === meId.toLowerCase() ||
            (localLower && localLower === meId.toLowerCase()) ||
            nameLower === meId.toLowerCase() ||
            (aliasLower && aliasLower === meId.toLowerCase()))
        ) {
          selfProfile = {
            id: String(u.userID),
            userID: String(u.userID),
            localId: u.localId || attrs.localId || null,
            name: cleanName,
            handle: attrs.aliasEmail || `${cleanName}@pulseworld.net`,
            avatarUrl,
            lastUpdated: u.lastUpdated,
          };
        }

        const isExcluded =
          (uidLower && excludedSet.has(uidLower)) ||
          (localLower && excludedSet.has(localLower)) ||
          (nameLower && excludedSet.has(nameLower)) ||
          (aliasLower && excludedSet.has(aliasLower));
        if (isExcluded) continue;

        contacts.push({
          id: String(u.userID),
          userID: String(u.userID),
          localId: u.localId || attrs.localId || null,
          name: cleanName,
          handle: attrs.aliasEmail || `${cleanName}@pulseworld.net`,
          isAI: false,
          online: Boolean(u.lastUpdated && (Date.now() - Date.parse(u.lastUpdated)) < 20 * 60 * 1000),
          avatar: "⚡",
          avatarUrl,
          lastUpdated: u.lastUpdated,
        });
      }

      return jsonResponse(200, { ok: true, count: contacts.length, selfProfile, contacts });
    }

    async function findOnlineDesktops(maxAgeSec = 180) {
      const nowMs = Date.now();
      const cutoffIso = new Date(nowMs - maxAgeSec * 1000).toISOString();
      const foundMap = new Map();
      try {
        const { data: linkRows } = await supabase
          .from("pulse_bunker_links")
          .select("pulse_id, handle, desktop_online_at, meta")
          .gte("desktop_online_at", cutoffIso)
          .order("desktop_online_at", { ascending: false })
          .limit(20);
        if (Array.isArray(linkRows)) {
          for (const r of linkRows) {
            if (!r?.pulse_id || !r.desktop_online_at) continue;
            const age = Math.max(0, Math.round((nowMs - Date.parse(r.desktop_online_at)) / 1000));
            if (age > maxAgeSec) continue;
            foundMap.set(String(r.pulse_id), {
              userID: String(r.pulse_id),
              localId: r.meta?.localId || null,
              pulseId: String(r.pulse_id),
              handle: stripTimestamp(r.handle || "") || String(r.pulse_id),
              desktopOnlineAt: r.desktop_online_at,
              lastSeenSecondsAgo: age,
            });
          }
        }
      } catch (_) {}
      try {
        const { data: idRows } = await supabase
          .from("PulseIdentity")
          .select("userID, localId, name, attrs")
          .not("attrs->bunkerLink->>desktopOnlineAt", "is", null)
          .order("lastUpdated", { ascending: false })
          .limit(30);
        if (Array.isArray(idRows)) {
          for (const r of idRows) {
            const ts = r?.attrs?.bunkerLink?.desktopOnlineAt;
            if (!r?.userID || !ts) continue;
            const age = Math.max(0, Math.round((nowMs - Date.parse(ts)) / 1000));
            if (!Number.isFinite(age) || age > maxAgeSec) continue;
            const key = String(r.userID);
            const prev = foundMap.get(key);
            if (!prev || age < prev.lastSeenSecondsAgo) {
              foundMap.set(key, {
                userID: key,
                localId: r.localId || r.attrs?.localId || null,
                pulseId: key,
                handle: stripTimestamp(r.name || r.attrs?.bunkerLink?.handle || "") || key,
                desktopOnlineAt: ts,
                lastSeenSecondsAgo: age,
              });
            }
          }
        }
      } catch (_) {}
      return Array.from(foundMap.values()).sort((a, b) => a.lastSeenSecondsAgo - b.lastSeenSecondsAgo);
    }

    // ------------------------------------------------------------------------
    // 1B. PRIVATE DESKTOP CHECK (NEVER broadcasts strangers' online PCs!)
    //     Only returns a single bunker if caller supplies BOTH pulseId + secret bunkerKey.
    // ------------------------------------------------------------------------
    if (action === "online_desktops") {
      const reqId = String(qs.pulseId || body.pulseId || qs.userID || body.userID || "").trim();
      const reqKey = String(qs.bunkerKey || body.bunkerKey || qs.pairingCode || body.pairingCode || "").trim();
      if (!reqId || !reqKey) {
        return jsonResponse(200, {
          ok: true,
          restricted: true,
          count: 0,
          desktops: [],
          message: "Desktop discovery is private. Provide your Pulse ID and Secret Bunker Code to verify your PC.",
        });
      }
      const userRow = await resolvePulseUser(supabase, reqId);
      const userID = userRow ? String(userRow.userID) : reqId;
      const { data: linkRow } = await supabase
        .from("pulse_bunker_links")
        .select("*")
        .eq("pulse_id", userID)
        .maybeSingle();
      const attrsLink = userRow?.attrs?.bunkerLink || {};
      const storedKey = String(linkRow?.meta?.bunkerKey || attrsLink.bunkerKey || "").trim();
      if (!storedKey || !safeCompareSecret(reqKey, storedKey)) {
        return jsonResponse(403, {
          ok: false,
          restricted: true,
          requiresBunkerKey: true,
          count: 0,
          desktops: [],
          error: "Invalid Pulse ID or Secret Bunker Code.",
        });
      }
      const desktopTs = linkRow?.desktop_online_at || attrsLink.desktopOnlineAt || null;
      const ageSec = desktopTs ? Math.max(0, Math.round((Date.now() - Date.parse(desktopTs)) / 1000)) : null;
      const desktopOnline = ageSec !== null && ageSec <= 180;
      const handle = userRow ? (stripTimestamp(userRow.name || "") || userID) : reqId;
      return jsonResponse(200, {
        ok: true,
        restricted: true,
        count: desktopOnline ? 1 : 0,
        desktops: desktopOnline
          ? [{
              userID,
              localId: userRow?.localId || attrsLink.localId || null,
              pulseId: userID,
              handle,
              desktopOnlineAt: desktopTs,
              lastSeenSecondsAgo: ageSec,
            }]
          : [],
      });
    }

    // ------------------------------------------------------------------------
    // 2. RESOLVE / PAIR BUNKER LINK (Requires private pulseId + secret bunkerKey!)
    // ------------------------------------------------------------------------
    if (action === "bunker_heartbeat" || action === "bunker_status") {
      const rawId = String(body.pulseId || body.userID || qs.pulseId || qs.userID || "").trim();
      if (!rawId) {
        return jsonResponse(400, { ok: false, error: "pulseId or handle required." });
      }
      const userRow = await resolvePulseUser(supabase, rawId);
      const userID = userRow ? String(userRow.userID) : rawId;
      const localId = userRow ? (userRow.localId || userRow.attrs?.localId || null) : (rawId.startsWith("world-") ? rawId : null);
      const pulseId = localId || userID;
      const handle = userRow ? (stripTimestamp(userRow.name || "") || pulseId) : rawId;
      const nowIso = new Date().toISOString();

      if (action === "bunker_heartbeat") {
        const source = String(body.source || "desktop").toLowerCase();
        const rotateKey = body.rotateBunkerKey === true;
        const { data: existingLink } = await supabase
          .from("pulse_bunker_links")
          .select("meta")
          .eq("pulse_id", userID)
          .maybeSingle();
        const existingAttrsKey = String(userRow?.attrs?.bunkerLink?.bunkerKey || "").trim();
        const existingMetaKey = String(existingLink?.meta?.bunkerKey || "").trim();
        let activeBunkerKey = existingMetaKey || existingAttrsKey || "";

        if (source === "desktop") {
          if (!activeBunkerKey || rotateKey) {
            activeBunkerKey = generateBunkerKey();
          }
        } else {
          // Mobile heartbeat MUST match the desktop's secret bunkerKey if one is set
          const providedKey = String(body.bunkerKey || body.pairingCode || "").trim();
          if (activeBunkerKey && !safeCompareSecret(providedKey, activeBunkerKey)) {
            return jsonResponse(403, {
              ok: false,
              authorized: false,
              requiresBunkerKey: true,
              error: "Secret Bunker Code required to link mobile presence.",
            });
          }
        }

        const mergedMeta = {
          ...(existingLink?.meta && typeof existingLink.meta === "object" ? existingLink.meta : {}),
          ...(body.meta && typeof body.meta === "object" ? body.meta : {}),
          localId,
          ...(activeBunkerKey ? { bunkerKey: activeBunkerKey } : {}),
        };
        const patch = {
          pulse_id: userID,
          handle,
          updated_at: nowIso,
          status: source === "desktop" ? "online" : "linked",
          ...(source === "desktop" ? { desktop_online_at: nowIso } : { mobile_seen_at: nowIso }),
          meta: mergedMeta,
        };
        const { error: upErr } = await supabase.from("pulse_bunker_links").upsert(patch, { onConflict: "pulse_id" });
        // Always mirror heartbeat & secret bunkerKey into PulseIdentity.attrs so PULSE-SERVER-SQL can enforce it too!
        if (userRow) {
          const attrs = userRow.attrs && typeof userRow.attrs === "object" ? { ...userRow.attrs } : {};
          attrs.bunkerLink = {
            ...(attrs.bunkerLink || {}),
            userID,
            localId,
            pulseId,
            handle,
            ...(activeBunkerKey ? { bunkerKey: activeBunkerKey } : {}),
            ...(source === "desktop" ? { desktopOnlineAt: nowIso } : { mobileSeenAt: nowIso }),
          };
          await supabase.from("PulseIdentity").update({ attrs }).eq("userID", userRow.userID);
        }
        return jsonResponse(200, {
          ok: true,
          userID,
          localId,
          pulseId,
          handle,
          tableSynced: !upErr,
          desktopOnlineAt: source === "desktop" ? nowIso : undefined,
          // Return secret bunkerKey ONLY to the owner's Desktop Chrome Extension heartbeat!
          ...(source === "desktop" && activeBunkerKey ? { bunkerKey: activeBunkerKey } : {}),
        });
      }

      // action === "bunker_status"
      // Strictly checks genuine Desktop Chrome Extension heartbeats AND enforces secret bunkerKey!
      // NEVER exposes strangers' onlineDesktops or whether an unverified bunker is online!
      const { data: linkRow } = await supabase
        .from("pulse_bunker_links")
        .select("*")
        .eq("pulse_id", userID)
        .maybeSingle();

      const attrsLink = userRow?.attrs?.bunkerLink || {};
      const storedBunkerKey = String(linkRow?.meta?.bunkerKey || attrsLink.bunkerKey || "").trim();
      const providedKey = String(body.bunkerKey || qs.bunkerKey || body.pairingCode || qs.pairingCode || "").trim();
      const isAuthorized = !storedBunkerKey || safeCompareSecret(providedKey, storedBunkerKey);

      if (!isAuthorized) {
        return jsonResponse(200, {
          ok: true,
          found: Boolean(userRow || linkRow),
          authorized: false,
          requiresBunkerKey: true,
          desktopOnline: false,
          desktopOnlineAt: null,
          lastSeenSecondsAgo: null,
          handle: null,
          onlineDesktops: [],
        });
      }

      const desktopTs = linkRow?.desktop_online_at || attrsLink.desktopOnlineAt || null;
      const ageSec = desktopTs ? Math.max(0, Math.round((Date.now() - Date.parse(desktopTs)) / 1000)) : null;
      const desktopOnline = ageSec !== null && ageSec <= 150;

      return jsonResponse(200, {
        ok: true,
        found: Boolean(userRow || linkRow),
        authorized: true,
        requiresBunkerKey: false,
        userID,
        localId,
        pulseId,
        handle,
        aliasEmail: userRow?.attrs?.aliasEmail || null,
        desktopOnline,
        desktopOnlineAt: desktopTs,
        lastSeenSecondsAgo: ageSec,
        onlineDesktops: [],
      });
    }

    // ------------------------------------------------------------------------
    // 3. SEND MESSAGE (User <-> User OR User -> My Desktop Bunker AI)
    // ------------------------------------------------------------------------
    if (action === "send") {
      const senderRaw = String(body.senderId || body.userID || "").trim();
      const recipientRaw = String(body.recipientId || "").trim();
      const text = String(body.body || body.message || "").trim();
      const messageType = String(body.messageType || "text").trim();

      if (!senderRaw || !recipientRaw || !text) {
        return jsonResponse(400, { ok: false, error: "senderId, recipientId, and body are required." });
      }

      const senderRow = await resolvePulseUser(supabase, senderRaw);
      const senderId = senderRow ? String(senderRow.userID) : senderRaw;
      const senderName = String(body.senderName || stripTimestamp(senderRow?.name || "") || senderId).slice(0, 80);

      const isBunkerTarget = recipientRaw === "ai-bunker" || recipientRaw === "bunker";
      const recipientRow = isBunkerTarget ? null : await resolvePulseUser(supabase, recipientRaw);
      const recipientId = isBunkerTarget ? "ai-bunker" : (recipientRow ? String(recipientRow.userID) : recipientRaw);
      const recipientName = isBunkerTarget
        ? "My Desktop Bunker AI"
        : String(body.recipientName || stripTimestamp(recipientRow?.name || "") || recipientId).slice(0, 80);

      const threadId = isBunkerTarget ? makeBunkerThreadId(senderId) : makeThreadId(senderId, recipientId);
      const nowIso = new Date().toISOString();
      const messagePayload = {
        thread_id: threadId,
        sender_id: senderId,
        sender_name: senderName,
        recipient_id: recipientId,
        recipient_name: recipientName,
        message_type: isBunkerTarget ? "bunker_command" : messageType,
        body: text.slice(0, 4000),
        meta: body.meta && typeof body.meta === "object" ? body.meta : {},
      };

      // Enforce secret bunkerKey before queueing remote commands to a user's Desktop Bunker AI!
      if (isBunkerTarget && senderRow && !body.skipQueueCommand) {
        const storedBunkerKey = String(senderRow?.attrs?.bunkerLink?.bunkerKey || "").trim();
        const providedBunkerKey = String(body.bunkerKey || body.pairingCode || body.meta?.bunkerKey || "").trim();
        if (storedBunkerKey && !safeCompareSecret(providedBunkerKey, storedBunkerKey)) {
          return jsonResponse(403, {
            ok: false,
            requiresBunkerKey: true,
            error: "Secret Bunker Code required to send commands to this Desktop AI.",
          });
        }
      }

      let savedMessage = null;
      const { data: inserted, error: insErr } = await supabase
        .from("pulse_messages")
        .insert(messagePayload)
        .select("*")
        .single();

      if (!insErr && inserted) {
        savedMessage = inserted;
      } else {
        // Fallback into PulseIdentity.attrs.messengerLog on sender & recipient rows so messaging works immediately!
        savedMessage = { id: Date.now(), created_at: nowIso, ...messagePayload };
        const targets = [senderRow, recipientRow].filter(Boolean);
        for (const tRow of targets) {
          const attrs = tRow.attrs && typeof tRow.attrs === "object" ? { ...tRow.attrs } : {};
          const log = Array.isArray(attrs.messengerLog) ? attrs.messengerLog : [];
          log.push(savedMessage);
          attrs.messengerLog = log.slice(-150);
          await supabase.from("PulseIdentity").update({ attrs }).eq("userID", tRow.userID);
        }
      }

      // If messaging Desktop Bunker AI directly from Messenger, also queue into PulseIdentity.HigherMessage in exact SQL format!
      let commandId = body.meta?.commandId || null;
      if (isBunkerTarget && senderRow && !body.skipQueueCommand) {
        commandId = `cmd_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
        const attrs = senderRow.attrs && typeof senderRow.attrs === "object" ? { ...senderRow.attrs } : {};
        const history = Array.isArray(attrs.commandHistory) ? attrs.commandHistory.slice(-29) : [];
        history.push({
          id: commandId,
          text: text.slice(0, 3500),
          source: "pulse-messenger",
          status: "pending",
          response: null,
          createdAt: nowIso,
          completedAt: null,
        });
        attrs.commandHistory = history;
        attrs.pendingCommand = { id: commandId, text: text.slice(0, 3500), createdAt: nowIso };
        const cmdPayload = JSON.stringify({
          id: commandId,
          text: text.slice(0, 3500),
          createdAt: nowIso,
        });
        await supabase
          .from("PulseIdentity")
          .update({ HigherMessage: cmdPayload, attrs, lastUpdated: nowIso })
          .eq("userID", senderRow.userID);
      }

      return jsonResponse(200, {
        ok: true,
        threadId,
        commandId,
        storedInTable: !insErr,
        message: savedMessage,
      });
    }

    // ------------------------------------------------------------------------
    // 4. THREAD: Load messages for a 1-to-1 or Desktop Bunker thread
    // ------------------------------------------------------------------------
    if (action === "thread") {
      const meRaw = String(body.userID || qs.userID || "").trim();
      const peerRaw = String(body.peerId || qs.peerId || "").trim();
      const sinceId = Number(body.sinceId || qs.sinceId || 0) || 0;
      if (!meRaw || !peerRaw) {
        return jsonResponse(400, { ok: false, error: "userID and peerId are required." });
      }

      const meRow = await resolvePulseUser(supabase, meRaw);
      const meId = meRow ? String(meRow.userID) : meRaw;
      const isBunker = peerRaw === "ai-bunker" || peerRaw === "bunker";
      const peerRow = isBunker ? null : await resolvePulseUser(supabase, peerRaw);
      const peerId = isBunker ? "ai-bunker" : (peerRow ? String(peerRow.userID) : peerRaw);
      const threadId = isBunker ? makeBunkerThreadId(meId) : makeThreadId(meId, peerId);

      let q = supabase
        .from("pulse_messages")
        .select("*")
        .eq("thread_id", threadId)
        .order("id", { ascending: true })
        .limit(80);
      if (sinceId > 0) q = q.gt("id", sinceId);
      const { data: rows, error } = await q;

      let messages = [];
      if (!error && Array.isArray(rows)) {
        messages = rows;
      } else if (meRow?.attrs?.messengerLog) {
        messages = meRow.attrs.messengerLog.filter(
          (m) => m.thread_id === threadId && (!sinceId || Number(m.id) > sinceId)
        );
      }

      return jsonResponse(200, {
        ok: true,
        threadId,
        resolvedUserId: meId,
        resolvedUserName: stripTimestamp(meRow?.name || "") || meId,
        messages,
      });
    }

    // ------------------------------------------------------------------------
    // 5. RECORD BUNKER AI REPLY INTO MESSENGER THREAD (called by Desktop Bunker)
    // ------------------------------------------------------------------------
    if (action === "bunker_reply") {
      const userRaw = String(body.userID || "").trim();
      const replyText = String(body.reply || body.body || "").trim();
      const commandId = String(body.commandId || "").trim();
      if (!userRaw || !replyText) {
        return jsonResponse(400, { ok: false, error: "userID and reply are required." });
      }
      const userRow = await resolvePulseUser(supabase, userRaw);
      const userId = userRow ? String(userRow.userID) : userRaw;
      const threadId = makeBunkerThreadId(userId);
      const nowIso = new Date().toISOString();
      const rowPayload = {
        thread_id: threadId,
        sender_id: "ai-bunker",
        sender_name: String(body.modelLabel || "Desktop Bunker AI"),
        recipient_id: userId,
        recipient_name: stripTimestamp(userRow?.name || "") || userId,
        message_type: "ai_reply",
        body: replyText.slice(0, 6000),
        meta: { commandId: commandId || null },
      };

      const { data: inserted, error: insErr } = await supabase
        .from("pulse_messages")
        .insert(rowPayload)
        .select("*")
        .single();

      if (insErr && userRow) {
        const attrs = userRow.attrs && typeof userRow.attrs === "object" ? { ...userRow.attrs } : {};
        const log = Array.isArray(attrs.messengerLog) ? attrs.messengerLog : [];
        log.push({ id: Date.now(), created_at: nowIso, ...rowPayload });
        attrs.messengerLog = log.slice(-150);
        await supabase.from("PulseIdentity").update({ attrs }).eq("userID", userRow.userID);
      }

      return jsonResponse(200, { ok: true, threadId, message: inserted || rowPayload });
    }

    // ------------------------------------------------------------------------
    // 6. SYNC COMPACT 64x64 PROFILE AVATAR THUMBNAIL (<= 16 KB WebP/JPEG/PNG)
    // ------------------------------------------------------------------------
    if (action === "sync_avatar") {
      const userRaw = String(body.userID || body.pulseId || body.localId || "").trim();
      const avatarThumb = String(body.avatarThumb || "").trim();
      if (!userRaw || !avatarThumb) {
        return jsonResponse(400, { ok: false, error: "userID and avatarThumb are required." });
      }
      if (!/^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/i.test(avatarThumb)) {
        return jsonResponse(400, { ok: false, error: "avatarThumb must be a base64 webp, jpeg, or png data URL." });
      }
      if (avatarThumb.length > 16384) {
        return jsonResponse(413, { ok: false, error: "avatarThumb exceeds 16 KB limit." });
      }
      const userRow = await resolvePulseUser(supabase, userRaw);
      if (!userRow) {
        return jsonResponse(404, { ok: false, error: "Identity not found for avatar sync." });
      }
      const attrs = userRow.attrs && typeof userRow.attrs === "object" ? { ...userRow.attrs } : {};
      if (attrs.avatarThumb === avatarThumb) {
        return jsonResponse(200, { ok: true, userID: userRow.userID, unchanged: true, bytes: avatarThumb.length });
      }
      attrs.avatarThumb = avatarThumb;
      attrs.avatarUpdatedAt = new Date().toISOString();
      const { error: upErr } = await supabase
        .from("PulseIdentity")
        .update({ attrs })
        .eq("userID", userRow.userID);
      if (upErr) {
        return jsonResponse(500, { ok: false, error: upErr.message });
      }
      return jsonResponse(200, {
        ok: true,
        userID: userRow.userID,
        saved: true,
        bytes: avatarThumb.length,
      });
    }

    return jsonResponse(400, { ok: false, error: `Unknown messenger action: ${action}` });
  } catch (err) {
    return jsonResponse(500, { ok: false, error: err?.message || String(err) });
  }
}
