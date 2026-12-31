// ============================================================================
//  PBMessenger.js — Live PulseWorld Messenger (Website + Extension)
//  Connects real PulseWorld users & your Desktop Bunker AI through Supabase
//  via https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER
// ============================================================================

(function initPulseMessenger() {
  const MSG_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER";
  const SQL_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL";

  const toast = document.getElementById("toast");
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  let currentUserId = "";
  let resolvedUserId = "";
  let currentUserName = "PulseWorld User";
  let currentUserAvatarUrl = "";
  let pairedBunkerId = "";
  let pairedBunkerLabel = "";
  let currentBunkerKey = "";
  let ownDeviceId = "";
  let ownDeviceName = "";
  let activeContact = null;
  let pollTimer = null;
  let directoryPollTimer = null;
  let lastMessageId = 0;

  function getActiveBunkerTargetId() {
    return (pairedBunkerId || currentUserId || "").trim();
  }

  function formatMsgBody(raw) {
    return esc(raw)
      .replace(/`([^`]+)`/g, '<code style="background:rgba(32,217,255,.15);padding:1px 5px;border-radius:4px;color:#6ef5ff;">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#9beeff;">$1</strong>');
  }

  function updateHeaderProfileUI() {
    const profileStrong = document.querySelector(".top-user .mini-profile strong");
    const rightStrong = document.querySelector(".profile-info strong");
    const profileSub = document.querySelector(".top-user .mini-profile small, .top-user .mini-profile span");
    const rightSub = document.querySelector(".profile-info small, .profile-info span");
    if (currentUserName && currentUserName !== "PulseWorld User") {
      if (profileStrong) profileStrong.textContent = currentUserName;
      if (rightStrong) rightStrong.textContent = currentUserName;
    }
    const bunkerTarget = getActiveBunkerTargetId();
    const hasSeparateBunker = Boolean(
      bunkerTarget &&
      currentUserId &&
      bunkerTarget.toLowerCase() !== currentUserId.toLowerCase() &&
      bunkerTarget.toLowerCase() !== String(resolvedUserId || "").toLowerCase()
    );
    if (hasSeparateBunker) {
      const bLabel = String(pairedBunkerLabel || bunkerTarget.slice(0, 14)).replace(/-\d+$/, "").trim();
      const linkNote = `Remote Bunker Linked: ${bLabel}`;
      if (profileSub) profileSub.textContent = linkNote;
      if (rightSub) rightSub.textContent = linkNote;
    }
    if (currentUserAvatarUrl && /^(https?:\/\/|data:image\/)/i.test(currentUserAvatarUrl)) {
      document.querySelectorAll(".top-user img, .profile-info img").forEach((img) => {
        img.src = currentUserAvatarUrl;
      });
    }
  }

  async function detectIdentity() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = (params.get("pulseId") || params.get("userID") || "").trim();
    const bunkerIdFromUrl = (params.get("bunkerId") || "").trim();
    const keyFromUrl = (params.get("bunkerKey") || params.get("bunkerCode") || params.get("pairingCode") || "").trim();
    const selfIdParam = (params.get("selfId") || params.get("ownId") || "").trim();
    const selfNameParam = (params.get("selfName") || "").trim();
    if (selfIdParam) ownDeviceId = selfIdParam;
    if (selfNameParam) ownDeviceName = selfNameParam.replace(/-\d+$/, "").trim();

    if (keyFromUrl) {
      currentBunkerKey = keyFromUrl;
      try { localStorage.setItem("pwPairedBunkerKey", keyFromUrl); } catch (_) {}
    } else {
      try { currentBunkerKey = (localStorage.getItem("pwPairedBunkerKey") || "").trim(); } catch (_) {}
    }

    // Separate paired Remote Bunker ID from THIS device's REAL PulseIdentity!
    if (bunkerIdFromUrl) {
      pairedBunkerId = bunkerIdFromUrl;
      try { localStorage.setItem("pwPairedDesktopPulseId", bunkerIdFromUrl); } catch (_) {}
    } else {
      try { pairedBunkerId = (localStorage.getItem("pwPairedDesktopPulseId") || "").trim(); } catch (_) {}
    }
    if (pairedBunkerId) {
      try {
        const savedList = JSON.parse(localStorage.getItem("pwSavedBunkers") || "[]");
        const hit = Array.isArray(savedList)
          ? savedList.find((b) => b && (b.pulseId === pairedBunkerId || b.userID === pairedBunkerId))
          : null;
        if (hit?.label) pairedBunkerLabel = String(hit.label).replace(/-\d+$/, "").trim();
        if (!currentBunkerKey && hit?.bunkerKey) currentBunkerKey = String(hit.bunkerKey).trim();
      } catch (_) {}
    }

    // Always detect this device's OWN local PulseIdentity first (e.g. Aldwyn-SignalRouter on mobile)
    // so connecting to a remote Bunker NEVER overwrites your real identity!
    try {
      const localStored = JSON.parse(localStorage.getItem("PulseIdentity") || "{}");
      const localOwnId = String(localStored?.userID || localStored?.id || localStored?.localId || "").trim();
      const localOwnName = String(localStored?.name || localStored?.displayName || "").replace(/-\d+$/, "").trim();
      if (!ownDeviceId && localOwnId) ownDeviceId = localOwnId;
      if (!ownDeviceName && localOwnName) ownDeviceName = localOwnName;
    } catch (_) {}

    // If URL carried a legacy ?pulseId=<bunker>&selfId=<me> link, keep selfId as REAL identity and pulseId as pairedBunkerId
    if (selfIdParam && fromUrl && selfIdParam !== fromUrl) {
      if (!pairedBunkerId) pairedBunkerId = fromUrl;
      currentUserId = selfIdParam;
    } else if (fromUrl) {
      // Only treat ?pulseId= as real identity if it isn't strictly a bunker-only pairing override when ownDeviceId exists
      if (ownDeviceId && fromUrl !== ownDeviceId && keyFromUrl && !bunkerIdFromUrl) {
        pairedBunkerId = fromUrl;
        currentUserId = ownDeviceId;
      } else {
        currentUserId = fromUrl;
      }
    }

    if (!currentUserId) {
      try {
        if (typeof chrome !== "undefined" && chrome.storage?.local) {
          const store = await chrome.storage.local.get(["MyPulseIdentity"]);
          if (store?.MyPulseIdentity) {
            currentUserId = String(store.MyPulseIdentity.userID || store.MyPulseIdentity.id || store.MyPulseIdentity.localId || "").trim();
            currentUserName = String(store.MyPulseIdentity.name || currentUserName).replace(/-\d+$/, "").trim();
          }
        }
      } catch (_) {}
    }
    if (!currentUserId) {
      currentUserId = (ownDeviceId || localStorage.getItem("pwSignalRouterPulseId") || pairedBunkerId || "").trim();
    }
    if (currentUserId && (!pairedBunkerId || currentUserId !== pairedBunkerId)) {
      try { localStorage.setItem("pwSignalRouterPulseId", currentUserId); } catch (_) {}
    }
    if (!currentUserName || currentUserName === "PulseWorld User") {
      if (ownDeviceName) {
        currentUserName = ownDeviceName;
      }
    }
    updateHeaderProfileUI();
  }

  const heroPanel = document.querySelector(".hero-panel");
  const originalHeroHTML = heroPanel ? heroPanel.innerHTML : "";
  const friendListEl = document.getElementById("friendList");

  function renderAvatarBadge(c, size = 44) {
    const imgUrl = c?.avatarUrl || "";
    const glyph = esc(c?.avatar || (c?.name || "P").charAt(0).toUpperCase());
    const bg = c?.isAI
      ? "radial-gradient(circle,#20d9ff,#09254a)"
      : "radial-gradient(circle,#168aff,#07142a)";
    if (imgUrl && /^(https?:\/\/|data:image\/)/i.test(imgUrl)) {
      return `<img class="avatar" src="${esc(imgUrl)}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:1.5px solid #20d9ff;flex-shrink:0;background:#07142a;" />`;
    }
    return `<div class="avatar" style="width:${size}px;height:${size}px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;background:${bg};color:#fff;font-size:${Math.round(size * 0.46)}px;font-weight:800;">${glyph}</div>`;
  }

  function renderContactList(contacts) {
    if (!friendListEl) return;
    friendListEl.innerHTML = "";
    for (const c of contacts) {
      const item = document.createElement("div");
      item.className = "friend";
      item.dataset.name = c.name || c.id;
      item.dataset.id = c.id;
      const dotClass = c.isAI ? "green" : (c.online ? "green" : "blue");
      const statusText = c.isAI ? "Live Desktop AI Link" : (c.online ? "Online" : (c.handle || "PulseWorld Member"));
      item.innerHTML = `
        ${renderAvatarBadge(c, 44)}
        <div>
          <div class="friend-name">${esc(c.name)}</div>
          <div class="friend-status"><span class="status-dot ${dotClass}"></span>${esc(statusText)}</div>
        </div>
        <i class="friend-action fa-regular fa-message"></i>
        <i class="star fa-${c.isAI ? "solid" : "regular"} fa-star"></i>
      `;
      item.addEventListener("click", (ev) => {
        if (ev.target.classList.contains("star")) {
          ev.target.classList.toggle("fa-solid");
          ev.target.classList.toggle("fa-regular");
          return;
        }
        openChatThread(c);
      });
      friendListEl.appendChild(item);
    }
  }

  async function loadDirectory(silent = false) {
    // Immediately replace static placeholder items with live Desktop Bunker AI so users never click stale demo rows
    if (!silent) {
      renderContactList([
        { id: "ai-bunker", userID: "ai-bunker", name: "My Desktop Bunker AI", handle: "AI Overmind Prime", isAI: true, online: true, avatar: "🧠" },
      ]);
    }
    try {
      const excludeTokens = [currentUserId, resolvedUserId, ownDeviceId, ownDeviceName]
        .map((v) => String(v || "").trim())
        .filter(Boolean);
      const qs = new URLSearchParams({
        action: "directory",
        userID: currentUserId || "",
      });
      if (excludeTokens.length > 0) {
        qs.set("excludeIds", Array.from(new Set(excludeTokens)).join(","));
      }
      const res = await fetch(`${MSG_API}?${qs.toString()}`).then((r) => r.json());
      if (res?.selfProfile) {
        if (res.selfProfile.userID) resolvedUserId = res.selfProfile.userID;
        if (res.selfProfile.name) currentUserName = res.selfProfile.name;
        if (res.selfProfile.avatarUrl) currentUserAvatarUrl = res.selfProfile.avatarUrl;
        updateHeaderProfileUI();
      }
      if (res?.ok && Array.isArray(res.contacts) && res.contacts.length > 0) {
        renderContactList(res.contacts);
      }
    } catch (err) {
      console.warn("[PBMessenger] Directory load skipped:", err?.message || err);
    }
  }

  // Auto-refresh contacts & avatars whenever returning to this tab or when Inventory syncs an avatar
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) loadDirectory(true);
  });
  window.addEventListener("message", (ev) => {
    if (ev?.data?.type === "PW_AVATAR_UPDATED") {
      if (ev.data.avatarThumb) {
        currentUserAvatarUrl = ev.data.avatarThumb;
        updateHeaderProfileUI();
      }
      loadDirectory(true);
    }
  });
  directoryPollTimer = setInterval(() => {
    if (!document.hidden) loadDirectory(true);
  }, 25000);

  function renderMessagesIntoFeed(feedEl, messages) {
    if (!feedEl) return;
    if (!messages || messages.length === 0) {
      feedEl.innerHTML = `<div style="text-align:center;color:#9dbce1;font-size:13px;padding:24px 12px;">No messages yet with <strong>${esc(activeContact?.name || "contact")}</strong>. Say hello below!</div>`;
      return;
    }
    feedEl.innerHTML = messages.map((m) => {
      const sId = String(m.sender_id || "").toLowerCase();
      const bunkerTargetLower = getActiveBunkerTargetId().toLowerCase();
      const isMe = (
        (resolvedUserId && sId === String(resolvedUserId).toLowerCase()) ||
        (currentUserId && sId === String(currentUserId).toLowerCase()) ||
        (activeContact?.isAI && bunkerTargetLower && sId === bunkerTargetLower)
      ) && m.message_type !== "ai_reply" && sId !== "ai-bunker";
      const time = m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "";
      const displaySender = isMe ? (currentUserName || m.sender_name || "You") : (m.sender_name || activeContact?.name || "User");
      return `
        <div style="display:flex;align-items:flex-end;gap:8px;flex-direction:${isMe ? "row-reverse" : "row"};margin-bottom:8px;">
          ${renderAvatarBadge(isMe ? { name: currentUserName, avatar: "🧑", avatarUrl: currentUserAvatarUrl } : (activeContact || { name: m.sender_name || "User", avatar: "⚡" }), 26)}
          <div style="max-width:82%;padding:9px 13px;border-radius:13px;font-size:13px;line-height:1.45;white-space:pre-wrap;word-break:break-word;background:${isMe ? "linear-gradient(135deg,rgba(22,138,255,.38),rgba(32,217,255,.22))" : "rgba(6,22,48,.92)"};border:1px solid ${isMe ? "rgba(32,217,255,.55)" : "rgba(0,255,156,.32)"};color:#eef7ff;">
            <div style="font-size:10px;color:#20d9ff;font-weight:700;margin-bottom:3px;">${esc(displaySender)} ${time ? "• " + esc(time) : ""}</div>
            ${formatMsgBody(m.body)}
          </div>
        </div>
      `;
    }).join("");
    feedEl.scrollTop = feedEl.scrollHeight;
  }

  async function refreshActiveThread() {
    const threadOwnerId = activeContact?.isAI ? getActiveBunkerTargetId() : currentUserId;
    if (!activeContact || !threadOwnerId) return;
    const feedEl = document.getElementById("pmLiveFeed");
    if (!feedEl) return;
    try {
      const res = await fetch(`${MSG_API}?action=thread&userID=${encodeURIComponent(threadOwnerId)}&peerId=${encodeURIComponent(activeContact.id)}`).then((r) => r.json());
      if (!activeContact.isAI) {
        if (res?.resolvedUserId) resolvedUserId = String(res.resolvedUserId);
        if (res?.resolvedUserName && currentUserName === "PulseWorld User") {
          currentUserName = res.resolvedUserName;
          updateHeaderProfileUI();
        }
      } else if (res?.resolvedUserName && !pairedBunkerLabel && threadOwnerId !== currentUserId) {
        pairedBunkerLabel = String(res.resolvedUserName).replace(/-\d+$/, "").trim();
        updateHeaderProfileUI();
      }
      if (res?.ok && Array.isArray(res.messages)) {
        const newest = res.messages.length ? Number(res.messages[res.messages.length - 1].id || 0) : 0;
        if (newest !== lastMessageId || feedEl.dataset.loaded !== "1") {
          lastMessageId = newest;
          feedEl.dataset.loaded = "1";
          renderMessagesIntoFeed(feedEl, res.messages);
        }
      }
    } catch (_) {}
  }

  function ensureUserIdPrompt() {
    if (currentUserId) return true;
    const entered = window.prompt("Enter your PulseWorld Handle or world-... ID to connect PulseMessenger (never Stripe ID):", "");
    if (entered && entered.trim()) {
      currentUserId = entered.trim();
      localStorage.setItem("pwSignalRouterPulseId", currentUserId);
      return true;
    }
    showToast("Link your PulseWorld Handle or ID first");
    return false;
  }

  async function openChatThread(contact) {
    if (!heroPanel) return;
    if (!ensureUserIdPrompt()) return;
    activeContact = contact;
    lastMessageId = 0;
    if (pollTimer) clearInterval(pollTimer);

    heroPanel.style.justifyContent = "flex-start";
    heroPanel.style.alignItems = "stretch";
    heroPanel.style.textAlign = "left";
    heroPanel.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding-bottom:10px;border-bottom:1px solid rgba(39,159,255,.35);">
        <div style="display:flex;align-items:center;gap:10px;">
          <button id="pmBackBtn" type="button" style="cursor:pointer;border:1px solid rgba(32,217,255,.45);background:rgba(10,28,58,.8);color:#eaf6ff;border-radius:8px;padding:5px 10px;font-weight:700;">←</button>
          ${renderAvatarBadge(contact, 34)}
          <div>
            <div style="font-weight:800;font-size:15px;color:#20d9ff;">${esc(contact.name)}</div>
            <div style="font-size:11px;color:#9dbce1;">${esc(contact.isAI ? "Real Desktop Bunker AI Session • Commands execute on your PC" : (contact.handle || contact.id))}</div>
          </div>
        </div>
        <a href="https://www.pulseworld.net/${pairedBunkerId ? `?bunkerId=${encodeURIComponent(pairedBunkerId)}${currentBunkerKey ? `&bunkerKey=${encodeURIComponent(currentBunkerKey)}` : ""}` : ""}" target="_blank" rel="noopener" style="text-decoration:none;font-size:11px;font-weight:700;color:#00ff9c;border:1px solid rgba(0,255,156,.4);padding:5px 9px;border-radius:8px;white-space:nowrap;">🧠 Website AI</a>
      </div>
      <div id="pmLiveFeed" style="flex:1;width:100%;min-height:260px;max-height:420px;overflow-y:auto;padding:12px 4px;"></div>
      <div id="pmAiAssistBar" style="display:none;gap:6px;width:100%;padding:8px 0 4px;">
        <input id="pmAiPrompt" type="text" placeholder="Ask PulseWorld AI to draft a reply or answer directly in chat..." style="flex:1;background:rgba(2,14,32,.95);color:#eafffb;border:1px solid rgba(0,255,200,.5);border-radius:9px;padding:7px 10px;font-size:12px;outline:none;" />
        <button id="pmAiDraftBtn" type="button" style="cursor:pointer;border:1px solid #00ffc8;background:rgba(0,255,200,.14);color:#b8fff0;border-radius:9px;padding:0 11px;font-weight:700;font-size:12px;">Draft</button>
        <button id="pmAiPostBtn" type="button" style="cursor:pointer;border:none;background:linear-gradient(135deg,#00eaff,#00ff9c);color:#02101e;border-radius:9px;padding:0 11px;font-weight:800;font-size:12px;">Post</button>
      </div>
      <div style="display:flex;gap:8px;width:100%;padding-top:10px;border-top:1px solid rgba(39,159,255,.3);">
        <button id="pmAskAiBtn" type="button" title="Ask AI to draft or answer in this conversation" style="cursor:pointer;border:1px solid rgba(0,255,200,.55);background:rgba(0,255,200,.12);color:#7ef9d4;border-radius:10px;padding:0 12px;font-weight:800;font-size:12px;white-space:nowrap;">✨ Ask AI</button>
        <input id="pmMsgInput" type="text" placeholder="${contact.isAI ? "Send real command to your Desktop Bunker AI..." : "Type a live message..."}" style="flex:1;background:rgba(2,10,24,.9);color:#eef7ff;border:1px solid rgba(32,217,255,.45);border-radius:10px;padding:10px 12px;font-size:13px;outline:none;" />
        <button id="pmSendBtn" type="button" style="cursor:pointer;border:none;border-radius:10px;padding:0 16px;font-weight:800;background:linear-gradient(135deg,#20d9ff,#00ff9c);color:#02101e;">Send</button>
      </div>
    `;

    document.getElementById("pmBackBtn").addEventListener("click", () => {
      if (pollTimer) clearInterval(pollTimer);
      activeContact = null;
      heroPanel.style.justifyContent = "";
      heroPanel.style.alignItems = "";
      heroPanel.style.textAlign = "";
      heroPanel.innerHTML = originalHeroHTML;
    });

    const inputEl = document.getElementById("pmMsgInput");
    const sendBtn = document.getElementById("pmSendBtn");
    const doSend = async () => {
      const txt = (inputEl.value || "").trim();
      if (!txt) return;
      inputEl.value = "";
      sendBtn.disabled = true;
      try {
        const bunkerTarget = getActiveBunkerTargetId();
        const effectiveSenderId = contact.isAI ? bunkerTarget : currentUserId;
        const res = await fetch(MSG_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "send",
            senderId: effectiveSenderId,
            senderName: currentUserName,
            recipientId: contact.id,
            recipientName: contact.name,
            body: txt,
            meta: contact.isAI && currentUserId && currentUserId !== bunkerTarget
              ? { fromDeviceId: currentUserId, fromDeviceName: currentUserName }
              : {},
            ...(contact.isAI && currentBunkerKey ? { bunkerKey: currentBunkerKey } : {}),
          }),
        }).then((r) => r.json());
        if (res?.requiresBunkerKey) {
          const entered = window.prompt("🔒 Enter your Desktop PC's Secret Bunker Code (e.g. BK-...):", currentBunkerKey || "");
          if (entered && entered.trim()) {
            currentBunkerKey = entered.trim();
            try { localStorage.setItem("pwPairedBunkerKey", currentBunkerKey); } catch (_) {}
            showToast("Secret Bunker Code saved — tap Send again!");
            inputEl.value = txt;
          } else {
            showToast("Secret Bunker Code required for Desktop AI.");
          }
          return;
        }
        if (res?.ok) {
          await refreshActiveThread();
          if (contact.isAI && res.commandId) {
            showToast("Command relayed to Desktop Bunker AI…");
            // Poll SQL getHigherResponse on the paired Bunker target once reply arrives and refresh thread
            const idFields = {
              userID: (/^[0-9a-f-]{36}$/i.test(bunkerTarget) ? bunkerTarget : (bunkerTarget === currentUserId ? resolvedUserId : undefined)) || undefined,
              localId: bunkerTarget || undefined,
              name: !bunkerTarget.startsWith("world-") && !/^[0-9a-f-]{36}$/i.test(bunkerTarget) ? bunkerTarget : undefined,
              ...(currentBunkerKey ? { bunkerKey: currentBunkerKey } : {}),
            };
            const cid = res.commandId;
            for (let i = 0; i < 30; i++) {
              await new Promise((r) => setTimeout(r, 2500));
              const pRes = await fetch(SQL_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "getHigherResponse", ...idFields }),
              }).then((r) => r.json()).catch(() => null);
              const matched = Array.isArray(pRes?.commandHistory)
                ? pRes.commandHistory.find((c) => c && c.id === cid && c.response)
                : null;
              const liveText = matched?.response || (pRes?.commandId === cid ? pRes?.HigherResponse : null);
              if (liveText) {
                await refreshActiveThread();
                break;
              }
            }
          }
        } else {
          showToast(res?.error || "Failed to send");
        }
      } catch (err) {
        showToast("Network error sending message");
      } finally {
        sendBtn.disabled = false;
      }
    };
    sendBtn.addEventListener("click", doSend);
    inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") doSend(); });

    // Wire "✨ Ask AI" directly inside Pulse Messenger chat
    const askAiBtn = document.getElementById("pmAskAiBtn");
    const aiBar = document.getElementById("pmAiAssistBar");
    const aiPromptEl = document.getElementById("pmAiPrompt");
    const runAskAiInChat = async (autoPost) => {
      const q = (aiPromptEl?.value || inputEl?.value || "Draft a friendly helpful reply").trim();
      if (!q) return;
      showToast("🧠 Asking PulseWorld AI…");
      let answer = "";
      let modelLabel = "PulseWorld AI";
      try {
        if (typeof LanguageModel !== "undefined" && typeof LanguageModel.availability === "function") {
          const av = await LanguageModel.availability();
          if (av === "available" || av === "readily") {
            const sess = await LanguageModel.create({
              systemPrompt: "You are PulseWorld AI inside Pulse Messenger. Write crisp, helpful replies ready to share in chat.",
            });
            answer = String(await sess.prompt(q) || "").trim();
            try { sess.destroy(); } catch (_) {}
            modelLabel = "AI Overmind Prime";
          }
        }
      } catch (_) {}
      if (!answer) {
        try {
          const ws = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-WEBSEARCH", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: q, mode: "free", maxResults: 3 }),
          }).then((r) => r.json());
          if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
            answer = `${ws.results[0].title}: ${String(ws.results[0].snippet || "").slice(0, 320)}`;
            modelLabel = "PulseWeb AI";
          }
        } catch (_) {}
      }
      if (!answer) {
        showToast("AI offline — try messaging My Desktop Bunker AI!");
        return;
      }
      if (aiPromptEl) aiPromptEl.value = "";
      if (aiBar) aiBar.style.display = "none";
      if (autoPost) {
        inputEl.value = `✨ [Ask AI · ${modelLabel}] ${answer}`;
        await doSend();
      } else {
        inputEl.value = answer;
        inputEl.focus();
        showToast(`✨ Draft ready (${modelLabel})`);
      }
    };
    if (askAiBtn && aiBar) {
      askAiBtn.addEventListener("click", () => {
        aiBar.style.display = aiBar.style.display === "flex" ? "none" : "flex";
        if (aiBar.style.display === "flex" && aiPromptEl) aiPromptEl.focus();
      });
    }
    document.getElementById("pmAiDraftBtn")?.addEventListener("click", () => runAskAiInChat(false));
    document.getElementById("pmAiPostBtn")?.addEventListener("click", () => runAskAiInChat(true));
    aiPromptEl?.addEventListener("keydown", (e) => { if (e.key === "Enter") runAskAiInChat(false); });

    await refreshActiveThread();
    pollTimer = setInterval(refreshActiveThread, 3500);
  }

  // Wire existing UI buttons cleanly
  document.querySelectorAll("[data-toast]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.classList.contains("add-friend")) {
        if (!ensureUserIdPrompt()) return;
        const target = window.prompt("Enter friend's PulseWorld handle or world-... ID:", "");
        if (target && target.trim()) {
          openChatThread({ id: target.trim(), name: target.trim(), handle: target.trim(), isAI: false, avatar: "⚡" });
        }
        return;
      }
      showToast(button.dataset.toast);
    });
  });

  document.querySelectorAll(".bottom-item").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".bottom-item").forEach((nav) => nav.classList.remove("active"));
      item.classList.add("active");
      const label = (item.textContent || "").toLowerCase();
      if (label.includes("messages")) {
        openChatThread({ id: "ai-bunker", name: "My Desktop Bunker AI", isAI: true, avatar: "🧠" });
      }
    });
  });

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      showToast(`${tab.dataset.tab} selected`);
    });
  });

  const searchInput = document.getElementById("friendSearch");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      const query = event.target.value.toLowerCase();
      document.querySelectorAll(".friend").forEach((friend) => {
        friend.style.display = (friend.dataset.name || "").toLowerCase().includes(query) ? "grid" : "none";
      });
    });
  }

  detectIdentity().then(async () => {
    await loadDirectory();
    if (currentUserId && !activeContact) {
      openChatThread({
        id: "ai-bunker",
        userID: "ai-bunker",
        name: "My Desktop Bunker AI",
        handle: "AI Overmind Prime",
        isAI: true,
        online: true,
        avatar: "🧠",
      });
    }
  });
})();
