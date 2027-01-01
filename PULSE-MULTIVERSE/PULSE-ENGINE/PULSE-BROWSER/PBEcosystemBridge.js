// ============================================================================
//  PBEcosystemBridge.js — Unified Front-Page Ecosystem Integration
//    1. Wires LIVE Supabase Pulse Messenger + "Ask AI" directly inside
//       Aldwyn's existing Front-Page PNG popup (#messenger-panel)
//    2. Opens Admin Dashboard & Check Emails inside integrated Half-Screen
//       PulseWorld frames (NO detached new tabs!)
//    3. Integrates HeroGPU / ZeroGPU live status, jobs/budget, toggle & key
//       directly inside Aldwyn's Earner panel (#earner-inner-panel)
//    4. Always-On Background AI Email Subject Monitor alerts + Desktop Bunker
//       heartbeat (45s while visible, zero leaks)
// ============================================================================

(function initPulseEcosystemBridge(globalScope) {
  const MSG_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER";
  const SQL_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL";
  const ADMIN_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-ADMIN-DASHBOARD";
  const SITE_ORIGIN = "https://www.pulseworld.net";
  
  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function formatMsgHtml(raw) {
    return esc(raw)
      .replace(/`([^`]+)`/g, '<code style="background:rgba(32,217,255,0.18);padding:1px 4px;border-radius:4px;color:#7ef9ff;">$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong style="color:#9beeff;">$1</strong>');
  }

  function sendRuntimeMsg(payload) {
    return new Promise((resolve) => {
      if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
        resolve({ ok: false, error: "Chrome extension runtime unavailable" });
        return;
      }
      chrome.runtime.sendMessage(payload, (res) => {
        if (chrome.runtime.lastError) {
          resolve({ ok: false, error: chrome.runtime.lastError.message });
        } else {
          resolve(res || { ok: false });
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 1. Public HeroGPU / ZeroGPU control API
  // --------------------------------------------------------------------------
  const DEFAULT_HEROGPU_BUDGET_MB = 2512;

  const PulseHeroGPU = {
    async getStatus() {
      return await sendRuntimeMsg({ type: "PB_HEROGPU_STATUS" });
    },
    async setKey(operatorKey, { enable = true, maxMemoryBudgetMb = DEFAULT_HEROGPU_BUDGET_MB } = {}) {
      return await sendRuntimeMsg({ type: "PB_HEROGPU_SET_KEY", operatorKey, enable, maxMemoryBudgetMb });
    },
    async toggle(enabled, { maxMemoryBudgetMb = DEFAULT_HEROGPU_BUDGET_MB } = {}) {
      return await sendRuntimeMsg({ type: "PB_HEROGPU_TOGGLE", enabled: Boolean(enabled), maxMemoryBudgetMb });
    },
    async checkEmailsNow() {
      return await sendRuntimeMsg({ type: "PB_EMAIL_MONITOR_CHECK_NOW" });
    },
  };
  globalScope.PulseHeroGPU = PulseHeroGPU;
  if (globalScope.PulseRealm && typeof globalScope.PulseRealm === "object") {
    globalScope.PulseRealm.HeroGPU = PulseHeroGPU;
  }

  let lastKnownDesktopUserId = "";

  async function resolveCurrentIdentity() {
    let idObj = globalScope.MyPulseIdentity || globalScope.PulseRealm?.PulseIdentity || null;
    if (!idObj || (!idObj.id && !idObj.localId && !idObj.userID && !idObj.name)) {
      try {
        if (typeof chrome !== "undefined" && chrome.storage?.local) {
          const store = await chrome.storage.local.get(["MyPulseIdentity", "PulseIdentityBackup"]);
          if (store?.MyPulseIdentity) idObj = store.MyPulseIdentity;
          else if (store?.PulseIdentityBackup) idObj = store.PulseIdentityBackup;
        }
      } catch (_) {}
    }
    const uid = String(idObj?.userID || lastKnownDesktopUserId || "").trim();
    const localOrId = String(idObj?.id || idObj?.localId || "").trim();
    const pulseId = String(uid || localOrId || "").trim();
    const rawName = String(idObj?.name || "").replace(/-\d+$/, "").trim();
    const aliasEmail = String(idObj?.aliasEmail || idObj?.attrs?.aliasEmail || (rawName ? `${rawName}@pulseworld.net` : "")).trim();
    return {
      pulseId: pulseId || rawName || "",
      userID: uid,
      localId: localOrId,
      name: rawName || "PulseWorld User",
      aliasEmail,
      raw: idObj || {},
    };
  }

  async function resolveCurrentPulseId() {
    const id = await resolveCurrentIdentity();
    return id.pulseId;
  }

  // --------------------------------------------------------------------------
  // 2. Integrated Half-Screen PulseWorld Frame Overlay (Admin & Check Emails)
  //    Matches Aldwyn's PulseEarnerFrame / PulseBrowserOSFrame glass style!
  // --------------------------------------------------------------------------
  function applyHalfFrameLayout(wrap, isFull) {
    if (!wrap) return;
    wrap.dataset.pwFull = isFull ? "1" : "0";
    if (isFull) {
      wrap.style.top = "6px";
      wrap.style.left = "6px";
      wrap.style.right = "6px";
      wrap.style.bottom = "6px";
      wrap.style.width = "calc(100vw - 12px)";
      wrap.style.height = "calc(100dvh - 12px)";
      wrap.style.maxWidth = "calc(100vw - 12px)";
      wrap.style.maxHeight = "calc(100dvh - 12px)";
      wrap.style.transform = "none";
      wrap.style.borderRadius = "12px";
    } else {
      wrap.style.top = "auto";
      wrap.style.right = "auto";
      wrap.style.left = "50%";
      wrap.style.bottom = "16px";
      wrap.style.transform = "translateX(-50%)";
      wrap.style.width = "min(1180px, calc(100vw - 24px))";
      wrap.style.height = "min(56vh, calc(100dvh - 88px))";
      wrap.style.maxWidth = "calc(100vw - 16px)";
      wrap.style.maxHeight = "calc(100dvh - 24px)";
      wrap.style.borderRadius = "18px";
    }
    const sizeBtn = document.getElementById("pwHalfFrameSizeBtn");
    if (sizeBtn) sizeBtn.textContent = isFull ? "◧ Half" : "⛶ Full";
  }

  function ensureHalfFrameOverlay() {
    let wrap = document.getElementById("pwHalfFrameOverlay");
    if (wrap) return wrap;
    wrap = document.createElement("div");
    wrap.id = "pwHalfFrameOverlay";
    wrap.style.cssText =
      "display:none;position:fixed;z-index:2147483647;min-height:320px;box-sizing:border-box;" +
      "overflow:hidden;background:rgba(2,11,26,0.98);border:2px solid rgba(0,234,255,0.72);" +
      "box-shadow:0 0 36px rgba(0,170,255,0.48),0 18px 50px rgba(0,0,0,0.9);backdrop-filter:blur(14px);" +
      "flex-direction:column;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
    wrap.innerHTML = `
      <div id="pwHalfFrameHeader" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;min-height:42px;position:relative;z-index:5;background:linear-gradient(90deg,rgba(4,24,54,0.99),rgba(2,14,34,0.98));border-bottom:1px solid rgba(0,234,255,0.45);flex-shrink:0;">
        <div style="display:flex;align-items:center;gap:8px;min-width:0;">
          <span style="width:9px;height:9px;border-radius:50%;background:#00ffc8;box-shadow:0 0 8px #00ffc8;display:inline-block;flex-shrink:0;"></span>
          <strong id="pwHalfFrameTitle" style="color:#0FF;font-size:13px;letter-spacing:0.03em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">PulseWorld Panel</strong>
        </div>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          <button id="pwHalfFrameSizeBtn" type="button" title="Toggle Half / Full Screen" style="cursor:pointer;background:rgba(0,200,255,0.16);border:1px solid rgba(0,234,255,0.55);color:#bdf6ff;border-radius:8px;padding:4px 10px;font-size:11.5px;font-weight:700;">⛶ Full</button>
          <button id="pwHalfFrameReloadBtn" type="button" title="Reload Frame" style="cursor:pointer;background:rgba(0,200,255,0.12);border:1px solid rgba(0,234,255,0.4);color:#bdf6ff;border-radius:8px;padding:4px 8px;font-size:11.5px;font-weight:700;">🔄</button>
          <button id="pwHalfFramePopBtn" type="button" title="Open in New Tab (Optional Backup)" style="cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.28);color:#cde8ff;border-radius:8px;padding:4px 8px;font-size:11.5px;font-weight:700;">↗ Tab</button>
          <button id="pwHalfFrameCloseBtn" type="button" title="Close Frame (Esc)" style="cursor:pointer;background:rgba(255,60,88,0.28);border:1.5px solid rgba(255,107,129,0.85);color:#ffd0d7;border-radius:8px;padding:4px 12px;font-size:12px;font-weight:800;">✕ Close</button>
        </div>
      </div>
      <iframe id="pwHalfFrameEl" src="about:blank" style="flex:1;min-height:0;width:100%;height:100%;border:0;background:#030c1c;" allow="clipboard-read *; clipboard-write *; webnn *" referrerpolicy="no-referrer-when-downgrade"></iframe>
    `;
    document.body.appendChild(wrap);
    applyHalfFrameLayout(wrap, false);

    const frameEl = document.getElementById("pwHalfFrameEl");
    const sizeBtn = document.getElementById("pwHalfFrameSizeBtn");
    const closeOverlay = () => {
      wrap.style.display = "none";
      applyHalfFrameLayout(wrap, false);
      if (frameEl) frameEl.src = "about:blank";
    };
    sizeBtn.onclick = () => {
      applyHalfFrameLayout(wrap, wrap.dataset.pwFull !== "1");
    };
    document.getElementById("pwHalfFrameReloadBtn").onclick = () => {
      if (frameEl && frameEl.dataset.url) frameEl.src = frameEl.dataset.url;
    };
    document.getElementById("pwHalfFramePopBtn").onclick = () => {
      if (frameEl && frameEl.dataset.url) window.open(frameEl.dataset.url, "_blank");
    };
    document.getElementById("pwHalfFrameCloseBtn").onclick = closeOverlay;
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && wrap.style.display !== "none") closeOverlay();
    });
    return wrap;
  }

  function openIntegratedHalfFrame(title, url) {
    const wrap = ensureHalfFrameOverlay();
    // Move overlay to end of document.body so it paints above EVERY z-index: 99999999999 element!
    if (document.body && wrap.parentElement === document.body) {
      document.body.appendChild(wrap);
    }
    applyHalfFrameLayout(wrap, false);
    const titleEl = document.getElementById("pwHalfFrameTitle");
    const frameEl = document.getElementById("pwHalfFrameEl");
    if (titleEl) titleEl.textContent = title;
    if (frameEl) {
      frameEl.dataset.url = url;
      frameEl.src = url;
    }
    wrap.style.display = "flex";
  }

  globalScope.openPulseHalfFrame = openIntegratedHalfFrame;

  // --------------------------------------------------------------------------
  // 3. HeroGPU / ZeroGPU Live Strip Integrated Inside #earner-inner-panel
  // --------------------------------------------------------------------------
  let lastHeroState = { status: "standby_no_key", maxMemoryBudgetMb: DEFAULT_HEROGPU_BUDGET_MB, enabled: false, hasOperatorKey: false };
  let lastHeroEarnings = { configured: false, earningsUsd: 0, totalRequests: 0, totalTokens: 0, devices: 0, note: "" };
  let lastHeroLoggedStatus = "";

  function renderHeroGpuEarningsSlot() {
    const slot = document.getElementById("earner-mini-rate-panel");
    if (!slot) return;
    slot.dataset.pwHeroOwned = "1";
    const usd = Number(lastHeroEarnings?.earningsUsd || 0);
    const jobs = Number(lastHeroEarnings?.totalRequests || 0);
    const devs = Number(lastHeroEarnings?.devices || 0);
    if (lastHeroEarnings?.configured) {
      slot.textContent = `⚡ $${usd.toFixed(2)}`;
      slot.title = `HeroGPU Earnings (30d): $${usd.toFixed(4)} | ${jobs.toLocaleString()} jobs | ${devs} device(s) — click to refresh`;
    } else {
      slot.textContent = `⚡ $0.00`;
      slot.title = "HeroGPU Earnings slot ready — add HEROGPU_REPORTING_KEY in Netlify Environment Variables to display live HeroGPU payouts";
    }
    const meBal = document.getElementById("accountBalanceMe");
    if (meBal && lastHeroEarnings?.configured) {
      meBal.textContent = `⚡ $${usd.toFixed(2)}`;
    }
  }

  async function refreshHeroGpuEarnings(force = false) {
    try {
      const res = await fetch(`${ADMIN_API}?action=herogpu_earnings&range=30d${force ? "&force=1" : ""}`)
        .then((r) => r.json())
        .catch(() => null);
      if (res && typeof res === "object") {
        lastHeroEarnings = {
          configured: Boolean(res.configured),
          earningsUsd: Number(res.earningsUsd || 0),
          totalRequests: Number(res.totalRequests || 0),
          totalTokens: Number(res.totalTokens || 0),
          devices: Number(res.devices || 0),
          note: res.note || res.error || "",
        };
        renderHeroGpuEarningsSlot();
        renderHeroGpuEarnerBar();
      }
      return res;
    } catch (_) {
      return null;
    }
  }
  PulseHeroGPU.getEarnings = refreshHeroGpuEarnings;

  function renderHeroGpuEarnerBar(state) {
    if (state && typeof state === "object") lastHeroState = { ...lastHeroState, ...state };
    const bar = document.getElementById("pwHeroGpuEarnerBar");
    if (!bar) return;

    const status = String(lastHeroState.status || "standby_no_key");
    const budget = lastHeroState.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB;
    let dotColor = "#ffbe76";
    let statusLabel = "Standby (Add Key)";
    if (status === "running") {
      dotColor = "#00ff9c";
      const modelBit = lastHeroState.activeModelId ? ` · ${String(lastHeroState.activeModelId).slice(0, 18)}` : "";
      statusLabel = `Active · ${budget}MB cap${modelBit}`;
    } else if (status === "starting") {
      dotColor = "#20d9ff";
      const sMins = lastHeroState.startingSince ? Math.max(1, Math.round((Date.now() - Date.parse(lastHeroState.startingSince)) / 60000)) : 0;
      statusLabel = sMins >= 2
        ? `Starting SDK… ${sMins}m (first start downloads a model)`
        : "Starting SDK…";
    } else if (status === "paused_for_ai") {
      dotColor = "#ffd166";
      statusLabel = "Paused (AI Active)";
    } else if (status === "disabled") {
      dotColor = "#94a3b8";
      statusLabel = lastHeroState.hasOperatorKey ? `Off (${lastHeroState.keyPreview || "Key Saved"})` : "Off";
    } else if (status === "error") {
      dotColor = "#ff6b81";
      statusLabel = lastHeroState.lastError ? `Error: ${String(lastHeroState.lastError).slice(0, 70)}` : `Error`;
    }

    let uptimeStr = "";
    if (status === "running" && lastHeroState.startedAt) {
      const mins = Math.max(1, Math.round((Date.now() - Date.parse(lastHeroState.startedAt)) / 60000));
      uptimeStr = mins >= 60 ? ` · ${Math.floor(mins / 60)}h ${mins % 60}m` : ` · ${mins}m`;
    }

    const statusEl = bar.querySelector("[data-hero-status]");
    const dotEl = bar.querySelector("[data-hero-dot]");
    const toggleBtn = bar.querySelector("[data-hero-toggle]");
    if (dotEl) {
      dotEl.style.background = dotColor;
      dotEl.style.boxShadow = `0 0 8px ${dotColor}`;
    }
    if (statusEl) {
      const earnBit = lastHeroEarnings?.configured
        ? ` · $${Number(lastHeroEarnings.earningsUsd || 0).toFixed(2)} (${Number(lastHeroEarnings.totalRequests || 0)} jobs)`
        : "";
      statusEl.textContent = `HeroGPU: ${statusLabel}${uptimeStr}${earnBit}`;
      statusEl.title = lastHeroState.lastError
        ? `HeroGPU Error: ${lastHeroState.lastError}`
        : `HeroGPU / ZeroGPU Offscreen Compute (${status} | ${budget} MB cap${earnBit})`;
    }
    if (toggleBtn) {
      const isOn = status === "running" || status === "starting";
      toggleBtn.textContent = isOn ? "Stop" : "Start";
      toggleBtn.style.borderColor = isOn ? "rgba(255,107,129,0.65)" : "rgba(0,255,156,0.65)";
      toggleBtn.style.color = isOn ? "#ff9aa8" : "#00ff9c";
    }

    // Echo milestone status transition cleanly into #CompanionMessage once per state change
    if (status === "running" && lastHeroLoggedStatus !== "running") {
      lastHeroLoggedStatus = "running";
      const cm = document.getElementById("CompanionMessage");
      if (cm && typeof globalScope.appendEarnerMessage === "function") {
        globalScope.appendEarnerMessage(
          cm,
          "⚡",
          `<strong><font color="#00ff9c">HeroGPU / ZeroGPU</font></strong> Active (${budget}MB GPU guardrail · Offscreen Compute Ready)`
        );
      }
    } else if (status !== "running") {
      lastHeroLoggedStatus = status;
    }
  }

  function mountHeroGpuInEarnerPanel() {
    const earnerInner = document.getElementById("earner-inner-panel");
    if (!earnerInner || document.getElementById("pwHeroGpuEarnerBar")) return;

    const bar = document.createElement("div");
    bar.id = "pwHeroGpuEarnerBar";
    bar.style.cssText =
      "position:absolute;left:12px;right:12px; bottom:-28px;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:6px;" +
      "padding:4px 9px;border-radius:14px;background:rgba(3,16,36,0.88);border:1px solid rgba(0,255,156,0.42);" +
      "box-shadow:0 4px 14px rgba(0,0,0,0.65);backdrop-filter:blur(8px);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;font-size:10.5px;color:#dffaff;";
    bar.innerHTML = `
      <div style="display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;">
        <span data-hero-dot style="width:7px;height:7px;border-radius:50%;background:#ffbe76;flex-shrink:0;display:inline-block;"></span>
        <span data-hero-status style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:700;">HeroGPU: Checking…</span>
      </div>
      <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
        <button type="button" data-hero-toggle style="cursor:pointer;background:rgba(0,255,156,0.12);border:1px solid rgba(0,255,156,0.55);color:#00ff9c;border-radius:8px;padding:1px 7px;font-size:10px;font-weight:700;">Start</button>
        <button type="button" data-hero-key title="Set HeroGPU Operator Key" style="cursor:pointer;background:rgba(0,200,255,0.14);border:1px solid rgba(0,200,255,0.5);color:#7ef9ff;border-radius:8px;padding:1px 6px;font-size:10px;font-weight:700;">🔑 Key</button>
      </div>
    `;
    earnerInner.appendChild(bar);

    const promptHeroKey = async () => {
      const st = await PulseHeroGPU.getStatus();
      const cur = st?.state || lastHeroState;
      const entered = window.prompt(
        `HeroGPU / ZeroGPU Offscreen Earner\nCurrent status: ${cur.status || "standby_no_key"} (RAM cap: ${cur.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB} MB)\n\nPaste your HeroGPU edgeOperatorKey to activate:`,
        ""
      );
      if (entered && entered.trim()) {
        const res = await PulseHeroGPU.setKey(entered.trim(), { enable: true, maxMemoryBudgetMb: cur.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB });
        if (res?.state) renderHeroGpuEarnerBar(res.state);
      }
    };

    bar.querySelector("[data-hero-key]").onclick = (ev) => {
      ev.stopPropagation();
      promptHeroKey();
    };
    bar.querySelector("[data-hero-toggle]").onclick = async (ev) => {
      ev.stopPropagation();
      const isOn = lastHeroState.status === "running" || lastHeroState.status === "starting";
      if (!isOn && !lastHeroState.hasOperatorKey) {
        await promptHeroKey();
        return;
      }
      const res = await PulseHeroGPU.toggle(!isOn, { maxMemoryBudgetMb: lastHeroState.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB });
      if (res?.state) renderHeroGpuEarnerBar(res.state);
    };

    PulseHeroGPU.getStatus().then((res) => {
      if (res?.state) renderHeroGpuEarnerBar(res.state);
    }).catch(() => {});

    // Wire Aldwyn's cleared bottom-left slot (#earner-mini-rate-panel) to live HeroGPU earnings
    renderHeroGpuEarningsSlot();
    const heroLeftSlot = document.getElementById("earner-mini-rate-panel");
    if (heroLeftSlot && !heroLeftSlot.dataset.pwHeroClickWired) {
      heroLeftSlot.dataset.pwHeroClickWired = "1";
      heroLeftSlot.addEventListener("click", () => { refreshHeroGpuEarnings(true); });
    }
    refreshHeroGpuEarnings(false);

    // Keep the label alive: refresh uptime text every 30s, status every 60s, and live earnings every 5 min
    if (!globalScope.__pwHeroBarTimers) {
      globalScope.__pwHeroBarTimers = true;
      setInterval(() => { if (!document.hidden) renderHeroGpuEarnerBar(); }, 30000);
      setInterval(() => {
        if (document.hidden) return;
        PulseHeroGPU.getStatus().then((res) => { if (res?.state) renderHeroGpuEarnerBar(res.state); }).catch(() => {});
      }, 60000);
      setInterval(() => {
        if (!document.hidden) refreshHeroGpuEarnings(false);
      }, 5 * 60 * 1000);
    }
  }

  // --------------------------------------------------------------------------
  // 4. Live Pulse Messenger + "Ask AI" Inside Aldwyn's Front-Page PNG Popup
  //    Uses his exact #messenger-panel, #consoleMessagesCompanion,
  //    #consoleMessengerCompanion, #consoleMessages2Companion, Home/Notify/Discover!
  // --------------------------------------------------------------------------
  const pngMessengerState = {
    initialized: false,
    contacts: [],
    activePeer: null,
    messages: [],
    lastMsgId: 0,
    resolvedUserId: "",
    pollTimer: null,
    inboxItems: [],
  };

  const MESSENGER_COMPANION_IDS = [
    "consoleMessagesCompanion",
    "consoleMessages2Companion",
    "consoleMessengerCompanion",
    "consoleHomeCompanion",
    "consoleHomeCompanion2",
    "consoleNotificationCompanion",
    "consoleNotifyHomeCompanion",
    "consoleNotify2HomeCompanion",
    "consoleNotify3HomeCompanion",
    "consoleNotify4HomeCompanion",
    "consoleDiscoverCompanion",
    "consoleDiscover2Companion",
    "consoleDiscover3Companion",
    "consoleDiscoverHomeCompanion",
  ];

  function getLocalUserAvatarUrl() {
    try {
      const picEl = document.getElementById("identityPicture") || document.getElementById("miniidentityPicture");
      const src = String(picEl?.getAttribute("src") || picEl?.src || "").trim();
      if (src && /^(https?:\/\/|data:image\/|blob:)/i.test(src)) return src;
      const raw = globalScope.MyPulseIdentity || globalScope.PulseRealm?.PulseIdentity || {};
      const p = String(raw.avatarThumb || raw.photo || raw.avatar || raw.avatarUrl || raw.PulsePhoto || raw.attrs?.avatarThumb || raw.attrs?.photo || "").trim();
      if (p && /^(https?:\/\/|data:image\/)/i.test(p)) return p;
    } catch (_) {}
    return "";
  }

  async function buildAvatarThumb64(rawSrc) {
    const src = String(rawSrc || "").trim();
    if (!src || !/^(https?:\/\/|data:image\/|blob:)/i.test(src)) return "";
    // Skip default extension placeholder icons if any
    if (/\/PulseIdentity\.png$/i.test(src)) return "";
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = src;
      });
      const w = img.naturalWidth || img.width || 0;
      const h = img.naturalHeight || img.height || 0;
      if (!w || !h) return "";
      const side = Math.min(w, h);
      const sx = Math.floor((w - side) / 2);
      const sy = Math.floor((h - side) / 2);
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext("2d");
      if (!ctx) return "";
      ctx.drawImage(img, sx, sy, side, side, 0, 0, 64, 64);
      let out = canvas.toDataURL("image/webp", 0.72);
      if (!out.startsWith("data:image/webp") || out.length > 14000) {
        out = canvas.toDataURL("image/jpeg", 0.68);
      }
      if (!/^data:image\/(webp|jpeg|png);base64,/i.test(out) || out.length > 15800) return "";
      return out;
    } catch (_) {
      return "";
    }
  }

  let avatarSyncInFlight = false;
  async function syncOwnAvatarThumbOnce(force = false) {
    if (avatarSyncInFlight) return;
    const rawSrc = getLocalUserAvatarUrl();
    if (!rawSrc) return;
    const me = await resolveCurrentIdentity();
    if (!me.pulseId) return;
    avatarSyncInFlight = true;
    try {
      const thumb = await buildAvatarThumb64(rawSrc);
      if (!thumb) return;
      const sig = `${me.pulseId}:${thumb.length}:${thumb.slice(0, 44)}:${thumb.slice(-24)}`;
      if (!force) {
        try {
          if (sessionStorage.getItem("pwSyncedAvatarSig") === sig) return;
        } catch (_) {}
      }
      const res = await fetch(MSG_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "sync_avatar",
          userID: me.pulseId,
          avatarThumb: thumb,
        }),
      }).then((r) => r.json()).catch(() => null);
      if (res?.ok) {
        try { sessionStorage.setItem("pwSyncedAvatarSig", sig); } catch (_) {}
      }
    } finally {
      avatarSyncInFlight = false;
    }
  }

  function renderAvatarHtml(contact, size = 26) {
    const imgUrl = contact?.avatarUrl || "";
    const fallbackGlyph = esc(contact?.avatar || (contact?.name || "P").charAt(0).toUpperCase());
    const bg = contact?.isAI
      ? "radial-gradient(circle,#00eaff,#09254a)"
      : "radial-gradient(circle,#168aff,#07142a)";
    if (imgUrl && /^(https?:\/\/|data:image\/|blob:)/i.test(imgUrl)) {
      return `<img src="${esc(imgUrl)}" alt="" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:1.5px solid #20d9ff;flex-shrink:0;background:#07142a;" />`;
    }
    return `<span style="width:${size}px;height:${size}px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;background:${bg};border:1px solid rgba(32,217,255,0.45);font-size:${Math.round(size * 0.5)}px;color:#fff;font-weight:800;">${fallbackGlyph}</span>`;
  }

  function syncMessengerPointerEvents() {
    for (const id of MESSENGER_COMPANION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      const visible = el.style.opacity === "1" || parseFloat(getComputedStyle(el).opacity || "0") > 0.5;
      el.style.pointerEvents = visible ? "auto" : "none";
      if (visible) {
        // Rich dark glass backdrop over PNG visuals so contacts, chats, and buttons stay super readable
        el.style.background = "linear-gradient(180deg, rgba(2, 10, 24, 0.94), rgba(1, 6, 16, 0.96))";
        el.style.border = "1px solid rgba(0, 234, 255, 0.34)";
        el.style.backdropFilter = "blur(10px)";
        el.style.boxShadow = "inset 0 0 18px rgba(0, 0, 0, 0.85), 0 4px 16px rgba(0, 0, 0, 0.55)";
      }
    }
  }

  async function askLocalAiForMessenger(promptText, contextLines = []) {
    const cleanPrompt = String(promptText || "").trim();
    if (!cleanPrompt) return { ok: false, error: "Enter a prompt for AI first." };
    const ctxText = contextLines.length
      ? `Recent Pulse Messenger chat context:\n${contextLines.slice(-8).join("\n")}\n\n`
      : "";
    const fullPrompt = `${ctxText}User request inside Pulse Messenger: ${cleanPrompt}\n\nRespond concisely and helpfully so it can be shared directly in chat.`;

    // 1. Try Chrome Built-in Gemini Nano directly (fastest, instant, zero VRAM conflict)
    try {
      if (typeof LanguageModel !== "undefined" && typeof LanguageModel.availability === "function") {
        const avail = await LanguageModel.availability();
        if (avail === "available" || avail === "readily") {
          const sess = await LanguageModel.create({
            systemPrompt: "You are PulseWorld AI Overmind assisting inside Pulse Messenger. Keep answers crisp, helpful, and natural for messaging.",
          });
          const reply = await sess.prompt(fullPrompt);
          try { sess.destroy(); } catch (_) {}
          if (reply && String(reply).trim()) {
            return { ok: true, model: "AI Overmind Prime", text: String(reply).trim() };
          }
        }
      }
    } catch (_) {}

    // 2. Try Offscreen DeepAgent / Higher AI if available
    try {
      if (typeof globalScope.runPulseDeepAgent === "function") {
        const res = await globalScope.runPulseDeepAgent(fullPrompt, { threadId: `messenger_ai_${Date.now()}` });
        const txt = String(res?.text || res?.result || "").trim();
        if (res?.ok && txt) {
          return { ok: true, model: res.modelLabel || "Higher AI", text: txt };
        }
      }
    } catch (_) {}

    // 3. Fallback: $0 live PulseWorld Web/Belize search for factual queries
    try {
      if (typeof globalScope.PulseRealm?.SearchWeb === "function") {
        const ws = await globalScope.PulseRealm.SearchWeb(cleanPrompt, { mode: "free", maxResults: 3 });
        if (ws?.ok && Array.isArray(ws.results) && ws.results.length > 0) {
          const top = ws.results[0];
          return { ok: true, model: "PulseWeb AI", text: `${top.title}: ${String(top.snippet || "").slice(0, 320)}` };
        }
      }
    } catch (_) {}

    return { ok: false, error: "Enable Chrome Gemini Nano or Higher AI to use Ask AI in Messenger." };
  }

  function renderPngContactsList(filterText = "") {
    const leftBox = document.getElementById("consoleMessagesCompanion");
    if (!leftBox) return;

    const allContacts = Array.isArray(pngMessengerState?.contacts) ? pngMessengerState.contacts : [];
    window.onlinePulseIdentities = allContacts.filter((c) => Boolean(c && (c.isAI || c.online))).length;
    window.PulseIdentities = pngMessengerState?.contacts.length;

    let listEl = document.getElementById("pwPngContactList");
    if (!listEl) {
      leftBox.style.display = "flex";
      leftBox.style.flexDirection = "column";
      leftBox.style.gap = "5px";
      leftBox.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:4px;border-bottom:1px solid rgba(0,234,255,0.28);padding-bottom:4px;flex-shrink:0;">
          <span style="color:#0FF;font-size:10px;font-weight:800;letter-spacing:0.08em;">💬 CONTACTS</span>
          <button id="pwPngAddFriendBtn" type="button" style="cursor:pointer;background:rgba(0,255,156,0.16);border:1px solid rgba(0,255,156,0.5);color:#7ef9d4;border-radius:6px;padding:1px 6px;font-size:10px;font-weight:700;">+ Add</button>
        </div>
        <input id="pwPngContactSearch" type="search" placeholder="Search friends…" style="width:100%;box-sizing:border-box;background:rgba(2,10,24,0.9);border:1px solid rgba(0,200,255,0.35);color:#eaf6ff;border-radius:7px;padding:4px 7px;font-size:11px;outline:none;flex-shrink:0;" />
        <div id="pwPngContactList" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:4px;"></div>
      `;
      listEl = document.getElementById("pwPngContactList");
      const searchEl = document.getElementById("pwPngContactSearch");
      searchEl.addEventListener("input", () => renderPngContactsList(searchEl.value));
      document.getElementById("pwPngAddFriendBtn").onclick = () => {
        const target = window.prompt("Enter friend's PulseWorld handle or world-... ID:", "");
        if (target && target.trim()) {
          const clean = target.trim();
          const newPeer = { id: clean, userID: clean, name: clean, handle: clean, isAI: false, online: false, avatar: "⚡" };
          if (!pngMessengerState.contacts.some((c) => c.id === clean)) {
            pngMessengerState.contacts.push(newPeer);
          }
          selectPngPeer(newPeer);
          renderPngContactsList(searchEl.value);
        }
      };
    }

    const q = String(filterText || "").trim().toLowerCase();
    const filtered = allContacts.filter((c) => {
      if (!q) return true;
      return `${c.name || ""} ${c.handle || ""} ${c.id || ""}`.toLowerCase().includes(q);
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div style="color:#89b8d9;font-size:11px;padding:8px 4px;text-align:center;">No contacts matched. Click + Add to message any handle!</div>`;
      return;
    }

    listEl.innerHTML = "";
    for (const c of filtered) {
      const isActive = pngMessengerState.activePeer && pngMessengerState.activePeer.id === c.id;
      const row = document.createElement("button");
      row.type = "button";
      row.style.cssText =
        `width:100%;text-align:left;cursor:pointer;display:flex;align-items:center;gap:7px;padding:6px 7px;border-radius:8px;border:1px solid ${
          isActive ? "rgba(0,255,200,0.7)" : "rgba(0,180,255,0.22)"
        };background:${isActive ? "rgba(0,180,255,0.22)" : "rgba(6,22,46,0.78)"};color:#eef8ff;font-size:11px;`;
      row.innerHTML = `
        ${renderAvatarHtml(c, 26)}
        <span style="flex:1;min-width:0;overflow:hidden;">
          <span style="display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.name)}</span>
          <span style="display:block;font-size:9.5px;color:${c.isAI || c.online ? "#4dff9e" : "#8eb5d6"};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">● ${esc(
            c.isAI ? "Desktop Bunker AI" : (c.online ? "Online" : (c.handle || "PulseWorld"))
          )}</span>
        </span>
      `;
      row.onclick = () => selectPngPeer(c);
      listEl.appendChild(row);
    }
  }

  function renderPngRightTools() {
    const rightBox = document.getElementById("consoleMessages2Companion");
    if (!rightBox) return;
    const peer = pngMessengerState.activePeer;
    rightBox.style.display = "flex";
    rightBox.style.flexDirection = "column";
    rightBox.style.gap = "6px";
    rightBox.innerHTML = `
      <div style="color:#0FF;font-size:10px;font-weight:800;letter-spacing:0.08em;border-bottom:1px solid rgba(0,234,255,0.28);padding-bottom:4px;">✨ MESSENGER AI TOOLS</div>
      <div style="display:flex;align-items:center;gap:8px;padding:7px;border-radius:8px;background:rgba(4,20,42,0.92);border:1px solid rgba(0,200,255,0.28);font-size:11px;color:#d6f3ff;">
        ${renderAvatarHtml(peer || { name: "?", avatar: "💬" }, 32)}
        <div style="min-width:0;flex:1;">
          <div style="font-weight:700;color:#fff;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(peer ? peer.name : "Select a Contact")}</div>
          <div style="font-size:10px;color:#7fdfff;word-break:break-word;">${esc(peer ? (peer.isAI ? "Live Desktop Bunker AI Session" : (peer.handle || peer.id)) : "Pick a friend on the left")}</div>
        </div>
      </div>
      <button type="button" id="pwPngAiDraftBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(0,255,200,0.5);background:rgba(0,255,200,0.12);color:#aefee8;font-size:11px;font-weight:700;">✨ AI Draft Reply</button>
      <button type="button" id="pwPngAiAnswerBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(32,217,255,0.5);background:rgba(32,217,255,0.12);color:#bdf3ff;font-size:11px;font-weight:700;">🧠 Ask AI &amp; Post to Chat</button>
      <button type="button" id="pwPngCopyLinkBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.8);color:#e2e8f0;font-size:11px;font-weight:600;">📋 Copy Mobile AI Link</button>
      <button type="button" id="pwPngOpenEmailsBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.8);color:#e2e8f0;font-size:11px;font-weight:600;">📬 Check Emails (Frame)</button>
      <button type="button" id="pwPngOpenAdminBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.8);color:#e2e8f0;font-size:11px;font-weight:600;">🛡️ Admin Panel (Frame)</button>
      <button type="button" id="pwPngRefreshBtn" style="cursor:pointer;text-align:left;padding:6px 8px;border-radius:8px;border:1px solid rgba(0,200,255,0.35);background:rgba(6,22,46,0.85);color:#7fdfff;font-size:11px;font-weight:600;">🔄 Sync Now</button>
      <div id="pwPngAiSideStatus" style="font-size:10px;color:#93c5fd;min-height:14px;"></div>
    `;

    const sideStatus = document.getElementById("pwPngAiSideStatus");
    document.getElementById("pwPngAiDraftBtn").onclick = async () => {
      const input = document.getElementById("pwPngMsgInput");
      if (!pngMessengerState.activePeer) return;
      sideStatus.textContent = "🧠 Drafting reply…";
      const recent = pngMessengerState.messages.slice(-6).map((m) => `${m.sender_name || "User"}: ${m.body}`);
      const aiRes = await askLocalAiForMessenger("Write a friendly, clear reply to the latest message in this chat.", recent);
      if (aiRes.ok && input) {
        input.value = aiRes.text;
        input.focus();
        sideStatus.textContent = `✅ Draft ready (${aiRes.model})`;
      } else {
        sideStatus.textContent = `⚠️ ${aiRes.error || "AI unavailable"}`;
      }
    };

    document.getElementById("pwPngAiAnswerBtn").onclick = async () => {
      if (!pngMessengerState.activePeer) return;
      const q = window.prompt("Ask PulseWorld AI anything to post directly into this chat:", "");
      if (!q || !q.trim()) return;
      sideStatus.textContent = "🧠 Asking AI…";
      const recent = pngMessengerState.messages.slice(-6).map((m) => `${m.sender_name || "User"}: ${m.body}`);
      const aiRes = await askLocalAiForMessenger(q.trim(), recent);
      if (aiRes.ok) {
        await sendPngMessage(`✨ [Ask AI · ${aiRes.model}] ${aiRes.text}`);
        sideStatus.textContent = "✅ Posted AI answer to chat!";
      } else {
        sideStatus.textContent = `⚠️ ${aiRes.error || "AI unavailable"}`;
      }
    };

    document.getElementById("pwPngCopyLinkBtn").onclick = async () => {
      const pid = await resolveCurrentPulseId();
      const bKey = await ensureDesktopBunkerKey();
      const link = `${SITE_ORIGIN}/${pid ? `?bunkerId=${encodeURIComponent(pid)}${bKey ? `&bunkerKey=${encodeURIComponent(bKey)}` : ""}` : ""}`;
      try {
        await navigator.clipboard.writeText(link);
        sideStatus.textContent = bKey ? "✅ Private Mobile AI Link + Bunker Code copied!" : "✅ Mobile AI link copied!";
      } catch (_) {
        window.prompt("Copy your private Mobile AI link:", link);
      }
    };

    document.getElementById("pwPngOpenEmailsBtn").onclick = async () => {
      const pid = await resolveCurrentPulseId();
      openIntegratedHalfFrame("📬 Check Emails & AI Subject Monitor", `${SITE_ORIGIN}/PulseCheckEmails.html${pid ? `?pulseId=${encodeURIComponent(pid)}` : ""}`);
    };
    document.getElementById("pwPngOpenAdminBtn").onclick = () => {
      openIntegratedHalfFrame("🛡️ PulseWorld Admin Reporting Dashboard", `${SITE_ORIGIN}/PulseAdminDashboard.html`);
    };
    document.getElementById("pwPngRefreshBtn").onclick = async () => {
      sideStatus.textContent = "🔄 Syncing…";
      await loadPngMessengerDirectory();
      await refreshPngActiveThread(true);
      sideStatus.textContent = "✅ Synced";
    };
  }

  function ensurePngCenterChatUI() {
    const centerBox = document.getElementById("consoleMessengerCompanion");
    if (!centerBox) return null;
    if (document.getElementById("pwPngMsgFeed")) return centerBox;

    centerBox.style.display = "flex";
    centerBox.style.flexDirection = "column";
    centerBox.style.gap = "5px";
    centerBox.innerHTML = `
      <div id="MessengerTitle" class="MessengerTitle" style="display:flex;align-items:center;justify-content:space-between;padding-bottom:4px;border-bottom:1px solid rgba(0,234,255,0.28);flex-shrink:0;">
        <span id="pwPngPeerHeading" style="color:#0FF;font-size:11px;font-weight:800;">💬 Pulse Messenger</span>
        <span id="pwPngPeerBadge" style="font-size:9.5px;color:#00ff9c;font-weight:600;">Live Sync</span>
      </div>
      <div id="pwPngMsgFeed" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding:4px 2px;"></div>
      <div id="pwPngAiAssistRow" style="display:none;gap:4px;align-items:center;padding:4px 6px;border-radius:8px;background:rgba(0,45,70,0.85);border:1px solid rgba(0,255,200,0.45);flex-shrink:0;">
        <input id="pwPngAiPromptInput" type="text" placeholder="Ask AI to draft or answer in chat…" style="flex:1;min-width:0;background:rgba(2,10,24,0.92);border:1px solid rgba(0,255,200,0.35);color:#eafffb;border-radius:6px;padding:4px 7px;font-size:11px;outline:none;" />
        <button id="pwPngAiInsertBtn" type="button" style="cursor:pointer;background:rgba(0,255,200,0.18);border:1px solid #00ffc8;color:#b8fff0;border-radius:6px;padding:3px 7px;font-size:10px;font-weight:700;">Draft</button>
        <button id="pwPngAiPostBtn" type="button" style="cursor:pointer;background:linear-gradient(135deg,#00eaff,#00ff9c);border:none;color:#02101e;border-radius:6px;padding:3px 7px;font-size:10px;font-weight:800;">Post</button>
      </div>
      <div style="display:flex;gap:5px;align-items:center;flex-shrink:0;">
        <button id="pwPngAskAiToggle" type="button" title="Ask AI to draft a reply or answer directly inside chat" style="cursor:pointer;flex-shrink:0;background:rgba(0,255,200,0.14);border:1px solid rgba(0,255,200,0.55);color:#7ef9d4;border-radius:8px;padding:5px 7px;font-size:11px;font-weight:700;">✨ AI</button>
        <input id="pwPngMsgInput" type="text" placeholder="Type a live message…" style="flex:1;min-width:0;background:rgba(2,10,24,0.92);border:1px solid rgba(32,217,255,0.45);color:#eef8ff;border-radius:8px;padding:6px 9px;font-size:11.5px;outline:none;" />
        <button id="pwPngSendBtn" type="button" style="cursor:pointer;flex-shrink:0;border:none;border-radius:8px;padding:6px 11px;font-weight:800;font-size:11px;background:linear-gradient(135deg,#20d9ff,#00ff9c);color:#02101e;">Send</button>
      </div>
    `;

    const inputEl = document.getElementById("pwPngMsgInput");
    const sendBtn = document.getElementById("pwPngSendBtn");
    const aiRow = document.getElementById("pwPngAiAssistRow");
    const aiInput = document.getElementById("pwPngAiPromptInput");

    const handleSend = async () => {
      const txt = (inputEl.value || "").trim();
      if (!txt) return;
      inputEl.value = "";
      sendBtn.disabled = true;
      try {
        await sendPngMessage(txt);
      } finally {
        sendBtn.disabled = false;
        inputEl.focus();
      }
    };
    sendBtn.onclick = handleSend;
    inputEl.addEventListener("keydown", (e) => { if (e.key === "Enter") handleSend(); });

    document.getElementById("pwPngAskAiToggle").onclick = () => {
      aiRow.style.display = aiRow.style.display === "flex" ? "none" : "flex";
      if (aiRow.style.display === "flex") aiInput.focus();
    };

    const runInlineAskAi = async (autoPost) => {
      const q = (aiInput.value || inputEl.value || "Draft a helpful reply to the last message").trim();
      const badge = document.getElementById("pwPngPeerBadge");
      if (badge) badge.textContent = "🧠 Asking AI…";
      const recent = pngMessengerState.messages.slice(-6).map((m) => `${m.sender_name || "User"}: ${m.body}`);
      const aiRes = await askLocalAiForMessenger(q, recent);
      if (aiRes.ok) {
        aiInput.value = "";
        aiRow.style.display = "none";
        if (autoPost) {
          await sendPngMessage(`✨ [Ask AI · ${aiRes.model}] ${aiRes.text}`);
        } else {
          inputEl.value = aiRes.text;
          inputEl.focus();
        }
        if (badge) badge.textContent = `✅ ${aiRes.model}`;
      } else {
        if (badge) badge.textContent = "⚠️ AI Offline";
      }
    };
    document.getElementById("pwPngAiInsertBtn").onclick = () => runInlineAskAi(false);
    document.getElementById("pwPngAiPostBtn").onclick = () => runInlineAskAi(true);
    aiInput.addEventListener("keydown", (e) => { if (e.key === "Enter") runInlineAskAi(false); });

    return centerBox;
  }

  function renderPngMessages(messages) {
    const feedEl = document.getElementById("pwPngMsgFeed");
    if (!feedEl) return;
    pngMessengerState.messages = Array.isArray(messages) ? messages : [];
    if (!pngMessengerState.messages.length) {
      feedEl.innerHTML = `<div style="margin:auto;text-align:center;color:#8bb9dc;font-size:11.5px;padding:18px 8px;">No messages yet with <strong>${esc(pngMessengerState.activePeer?.name || "this contact")}</strong>.<br/>Send a message or tap <strong>✨ AI</strong> below!</div>`;
      return;
    }

    resolveCurrentIdentity().then((me) => {
      const meLower = String(me.pulseId || "").toLowerCase();
      const resLower = String(pngMessengerState.resolvedUserId || "").toLowerCase();
      const myPhoto = getLocalUserAvatarUrl();
      feedEl.innerHTML = pngMessengerState.messages.map((m) => {
        const sId = String(m.sender_id || "").toLowerCase();
        const isMe =
          ((resLower && sId === resLower) || (meLower && sId === meLower)) &&
          m.message_type !== "ai_reply" &&
          sId !== "ai-bunker";
        const time = m.created_at
          ? new Date(m.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })
          : "";
        const avatarObj = isMe
          ? { name: me.name, avatar: "🧑", avatarUrl: myPhoto }
          : (pngMessengerState.activePeer || { name: m.sender_name || "User", avatar: "⚡" });
        return `
          <div style="display:flex;align-items:flex-end;gap:6px;flex-direction:${isMe ? "row-reverse" : "row"};">
            ${renderAvatarHtml(avatarObj, 22)}
            <div style="max-width:82%;padding:6px 9px;border-radius:10px;font-size:11.5px;line-height:1.4;white-space:pre-wrap;word-break:break-word;background:${
              isMe ? "linear-gradient(135deg,rgba(22,138,255,0.46),rgba(0,217,255,0.24))" : "rgba(7,25,52,0.96)"
            };border:1px solid ${isMe ? "rgba(32,217,255,0.58)" : "rgba(0,255,156,0.36)"};color:#eef8ff;">
              <div style="font-size:9.5px;color:#20d9ff;font-weight:700;margin-bottom:2px;">${esc(m.sender_name || (isMe ? me.name : pngMessengerState.activePeer?.name))} ${time ? "• " + esc(time) : ""}</div>
              ${formatMsgHtml(m.body)}
            </div>
          </div>
        `;
      }).join("");
      feedEl.scrollTop = feedEl.scrollHeight;
    });
  }

  async function refreshPngActiveThread(force = false) {
    const panel = document.getElementById("messenger-inner-panel");
    if (!force && (!panel || panel.style.display === "none")) return;
    if (!pngMessengerState.activePeer) return;
    const me = await resolveCurrentIdentity();
    if (!me.pulseId) return;
    try {
      const res = await fetch(
        `${MSG_API}?action=thread&userID=${encodeURIComponent(me.pulseId)}&peerId=${encodeURIComponent(pngMessengerState.activePeer.id)}`
      ).then((r) => r.json());
      if (res?.resolvedUserId) pngMessengerState.resolvedUserId = String(res.resolvedUserId);
      if (res?.ok && Array.isArray(res.messages)) {
        const newest = res.messages.length ? Number(res.messages[res.messages.length - 1].id || 0) : 0;
        if (force || newest !== pngMessengerState.lastMsgId) {
          pngMessengerState.lastMsgId = newest;
          renderPngMessages(res.messages);
        }
      }
    } catch (_) {}
  }

  async function sendPngMessage(text) {
    if (!pngMessengerState.activePeer || !text) return;
    const me = await resolveCurrentIdentity();
    const senderId = me.pulseId || window.prompt("Enter your PulseWorld Handle or world-... ID:", "");
    if (!senderId) return;
    const peer = pngMessengerState.activePeer;
    const badge = document.getElementById("pwPngPeerBadge");
    if (badge) badge.textContent = "Sending…";
    try {
      const desktopKey = peer.isAI ? await ensureDesktopBunkerKey() : "";
      const res = await fetch(MSG_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          senderId,
          senderName: me.name,
          recipientId: peer.id,
          recipientName: peer.name,
          body: text,
          ...(desktopKey ? { bunkerKey: desktopKey } : {}),
        }),
      }).then((r) => r.json());
      if (res?.ok) {
        if (badge) badge.textContent = "Synced ✓";
        await refreshPngActiveThread(true);
        // Notify synced pulseworld.net iframe so website stays updated too
        try {
          const frame = document.getElementById("PulseEarnerFrame");
          frame?.contentWindow?.postMessage({ type: "PW_MESSENGER_SYNC", peerId: peer.id, ts: Date.now() }, "*");
        } catch (_) {}
        if (peer.isAI && res.commandId) {
          if (badge) badge.textContent = "🧠 Desktop AI running…";
          const idFields = {
            userID: pngMessengerState.resolvedUserId || (/^[0-9a-f-]{36}$/i.test(senderId) ? senderId : undefined),
            localId: senderId,
          };
          for (let i = 0; i < 24; i++) {
            await new Promise((r) => setTimeout(r, 2500));
            const pRes = await fetch(SQL_API, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ action: "getHigherResponse", ...idFields, ...(desktopKey ? { bunkerKey: desktopKey } : {}) }),
            }).then((r) => r.json()).catch(() => null);
            const matched = Array.isArray(pRes?.commandHistory)
              ? pRes.commandHistory.find((c) => c && c.id === res.commandId && c.response)
              : null;
            if (matched?.response || (pRes?.commandId === res.commandId && pRes?.HigherResponse)) {
              await refreshPngActiveThread(true);
              if (badge) badge.textContent = "Live Sync";
              break;
            }
          }
        }
      } else if (badge) {
        badge.textContent = "⚠️ Send error";
      }
    } catch (_) {
      if (badge) badge.textContent = "⚠️ Offline";
    }
  }

  async function selectPngPeer(peer) {
    pngMessengerState.activePeer = peer;
    pngMessengerState.lastMsgId = -1;
    ensurePngCenterChatUI();
    const heading = document.getElementById("pwPngPeerHeading");
    const badge = document.getElementById("pwPngPeerBadge");
    if (heading) heading.textContent = `${peer.avatar || "💬"} ${peer.name}`;
    if (badge) badge.textContent = peer.isAI ? "Desktop AI Live" : (peer.online ? "Online" : "Supabase Sync");
    renderPngContactsList(document.getElementById("pwPngContactSearch")?.value || "");
    renderPngRightTools();
    await refreshPngActiveThread(true);
  }

  async function loadPngMessengerDirectory() {
    // Render default Desktop Bunker AI + center chat + right AI tools IMMEDIATELY (<5ms) before network fetch!
    if (!pngMessengerState.contacts.length) {
      pngMessengerState.contacts = [
        { id: "ai-bunker", userID: "ai-bunker", name: "My Desktop Bunker AI", handle: "AI Overmind Prime", isAI: true, online: true, avatar: "🧠" },
      ];
    }
    if (!pngMessengerState.activePeer) {
      pngMessengerState.activePeer = pngMessengerState.contacts[0];
    }
    renderPngContactsList(document.getElementById("pwPngContactSearch")?.value || "");
    ensurePngCenterChatUI();
    renderPngRightTools();
    renderPngHomeView();
    renderPngDiscoverView();

    const me = await resolveCurrentIdentity();
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
    try {
      const excludeTokens = [me.pulseId, me.localId, me.name]
        .map((v) => String(v || "").trim())
        .filter(Boolean);
      const dirQs = new URLSearchParams({
        action: "directory",
        userID: me.pulseId || "",
      });
      if (excludeTokens.length > 0) {
        dirQs.set("excludeIds", Array.from(new Set(excludeTokens)).join(","));
      }
      const res = await fetch(`${MSG_API}?${dirQs.toString()}`, ctrl ? { signal: ctrl.signal } : undefined).then((r) => r.json());
      if (res?.selfProfile?.avatarUrl && /^(https?:\/\/|data:image\/)/i.test(res.selfProfile.avatarUrl)) {
        ["identityPicture", "miniidentityPicture", "middleidentityPicture"].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.tagName === "IMG") {
            const cur = String(el.getAttribute("src") || el.src || "");
            if (!cur || /PulseIdentity\.png$|Frustrated/i.test(cur)) {
              el.src = res.selfProfile.avatarUrl;
            }
          }
        });
      }
      if (res?.ok && Array.isArray(res.contacts) && res.contacts.length > 0) {
        pngMessengerState.contacts = res.contacts;
        if (!pngMessengerState.activePeer || !res.contacts.some((c) => c.id === pngMessengerState.activePeer.id)) {
          pngMessengerState.activePeer = res.contacts[0];
        }
        renderPngContactsList(document.getElementById("pwPngContactSearch")?.value || "");
        renderPngRightTools();
        renderPngHomeView();
        renderPngDiscoverView();
      }
    } catch (_) {
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function renderPngHomeView() {
    const h1 = document.getElementById("consoleHomeCompanion");
    const h2 = document.getElementById("consoleHomeCompanion2");
    if (!h1 || !h2) return;
    const me = await resolveCurrentIdentity();
    const bKey = await ensureDesktopBunkerKey();
    h1.innerHTML = `
      <div style="color:#0FF;font-size:10px;font-weight:800;letter-spacing:0.08em;border-bottom:1px solid rgba(0,234,255,0.28);padding-bottom:4px;margin-bottom:6px;">🌐 PULSE IDENTITY</div>
      <div style="font-size:12px;font-weight:800;color:#fff;margin-bottom:4px;">🧑 ${esc(me.name)}</div>
      <div style="font-size:10.5px;color:#7fdfff;margin-bottom:4px;word-break:break-all;">ID: <code>${esc(me.pulseId || "Syncing…")}</code></div>
      <div style="font-size:10.5px;color:#9be7ff;margin-bottom:5px;word-break:break-all;">Alias: ${esc(me.aliasEmail || "Not linked")}</div>
      <div style="font-size:10.5px;color:#ffd166;margin-bottom:7px;display:flex;align-items:center;justify-content:space-between;gap:4px;padding:4px 6px;border-radius:6px;background:rgba(255,209,102,0.1);border:1px solid rgba(255,209,102,0.35);">
        <span>🔐 Code: <code id="pwHomeBunkerCodeVal">${esc(bKey || "Generating…")}</code></span>
        <button type="button" id="pwHomeRotateBunkerBtn" title="Generate a brand-new secret Bunker Code (revokes old links)" style="cursor:pointer;background:rgba(255,209,102,0.18);border:1px solid rgba(255,209,102,0.5);color:#ffe9a8;border-radius:5px;padding:1px 5px;font-size:9.5px;font-weight:700;">🔄 Rotate</button>
      </div>
      <div style="padding:6px 8px;border-radius:8px;background:rgba(0,255,156,0.12);border:1px solid rgba(0,255,156,0.4);color:#7ef9d4;font-size:10.5px;font-weight:700;">🟢 Desktop Bunker Locked & Online · ${pngMessengerState.contacts.length} Contacts</div>
    `;
    const rotBtn = document.getElementById("pwHomeRotateBunkerBtn");
    if (rotBtn) {
      rotBtn.onclick = async () => {
        rotBtn.disabled = true;
        rotBtn.textContent = "…";
        await sendDesktopBunkerHeartbeat({ rotate: true });
        renderPngHomeView();
      };
    }
    h2.innerHTML = `
      <div style="color:#0FF;font-size:10px;font-weight:800;letter-spacing:0.08em;border-bottom:1px solid rgba(0,234,255,0.28);padding-bottom:4px;margin-bottom:6px;">⚡ QUICK CONTROLS</div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        <button type="button" data-home-act="catalog" style="cursor:pointer;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid rgba(0,255,156,0.4);background:rgba(0,255,156,0.1);color:#c9ffe9;font-size:11px;font-weight:700;">🧑‍🎨 AI Overmind Catalog (Half Frame)</button>
        <button type="button" data-home-act="talk" style="cursor:pointer;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid rgba(0,234,255,0.45);background:rgba(0,200,255,0.14);color:#eaf8ff;font-size:11px;font-weight:700;">💬 Open Live Messages</button>
        <button type="button" data-home-act="emails" style="cursor:pointer;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid rgba(0,255,156,0.4);background:rgba(0,255,156,0.1);color:#c9ffe9;font-size:11px;font-weight:700;">📬 Check Emails (Half Frame)</button>
        <button type="button" data-home-act="admin" style="cursor:pointer;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.85);color:#e2e8f0;font-size:11px;font-weight:700;">🛡️ Admin Dashboard (Half Frame)</button>
        <button type="button" data-home-act="copy" style="cursor:pointer;text-align:left;padding:7px 9px;border-radius:8px;border:1px solid rgba(148,163,184,0.35);background:rgba(15,23,42,0.85);color:#7ef9d4;font-size:11px;font-weight:700;">📋 Copy Private Mobile AI Link</button>
      </div>
    `;
    h2.querySelectorAll("button[data-home-act]").forEach((btn) => {
      btn.onclick = async () => {
        const act = btn.getAttribute("data-home-act");
        const pid = await resolveCurrentPulseId();
        if (act === "talk") document.getElementById("PulseMessengerMessages")?.click();
        else if (act === "emails") openIntegratedHalfFrame("📬 Check Emails & AI Subject Monitor", `${SITE_ORIGIN}/PulseCheckEmails.html${pid ? `?pulseId=${encodeURIComponent(pid)}` : ""}`);
        else if (act === "admin") openIntegratedHalfFrame("🛡️ PulseWorld Admin Reporting Dashboard", `${SITE_ORIGIN}/PulseAdminDashboard.html`);
        else if (act === "catalog") openIntegratedHalfFrame("🛡️ PulseWorld AI Overmind Catalog", `${SITE_ORIGIN}/FutureAICatalog.html`);
        else if (act === "copy") {
          const freshKey = await ensureDesktopBunkerKey();
          const link = `${SITE_ORIGIN}/${pid ? `?bunkerId=${encodeURIComponent(pid)}${freshKey ? `&bunkerKey=${encodeURIComponent(freshKey)}` : ""}` : ""}`;
          try { await navigator.clipboard.writeText(link); btn.textContent = "✅ Private Link + Code Copied!"; } catch (_) { window.prompt("Copy Private Mobile AI Link:", link); }
        }
      };
    });
  }

  async function renderPngNotifyView() {
    const center = document.getElementById("consoleNotificationCompanion");
    const left = document.getElementById("consoleNotifyHomeCompanion");
    if (!center) return;
    const me = await resolveCurrentIdentity();
    if (left) {
      left.innerHTML = `
        <div style="color:#0FF;font-size:10px;font-weight:800;letter-spacing:0.08em;border-bottom:1px solid rgba(0,234,255,0.28);padding-bottom:4px;margin-bottom:6px;">🔔 ALERT FEEDS</div>
        <div style="font-size:11px;color:#cde9ff;margin-bottom:8px;">Monitors your PulseWorld alias emails &amp; unread Messenger threads automatically.</div>
        <button type="button" id="pwPngNotifyScanBtn" style="width:100%;cursor:pointer;padding:6px 8px;border-radius:8px;border:1px solid #00ffc8;background:rgba(0,255,200,0.14);color:#b8fff0;font-size:11px;font-weight:700;margin-bottom:6px;">🔄 Check Emails Now</button>
        <button type="button" id="pwPngNotifyFrameBtn" style="width:100%;cursor:pointer;padding:6px 8px;border-radius:8px;border:1px solid rgba(32,217,255,0.45);background:rgba(32,217,255,0.12);color:#d0f4ff;font-size:11px;font-weight:700;">📬 Open Email Reader</button>
      `;
      document.getElementById("pwPngNotifyScanBtn").onclick = async () => {
        await PulseHeroGPU.checkEmailsNow();
        renderPngNotifyView();
      };
      document.getElementById("pwPngNotifyFrameBtn").onclick = () => {
        openIntegratedHalfFrame("📬 Check Emails & AI Subject Monitor", `${SITE_ORIGIN}/PulseCheckEmails.html${me.pulseId ? `?pulseId=${encodeURIComponent(me.pulseId)}` : ""}`);
      };
    }

    center.innerHTML = `<div style="color:#0FF;font-size:10px;font-weight:800;margin-bottom:6px;">🔔 LIVE INBOX &amp; MESSAGE ALERTS</div><div style="color:#89b8d9;font-size:11px;">Loading alerts…</div>`;
    try {
      const res = await fetch(
        `${ADMIN_API}?action=inbox&localId=${encodeURIComponent(me.pulseId)}&alias=${encodeURIComponent(me.aliasEmail || me.name)}`
      ).then((r) => r.json());
      const inbox = Array.isArray(res?.inbox) ? res.inbox : [];
      pngMessengerState.inboxItems = inbox;
      if (!inbox.length) {
        center.innerHTML = `
          <div style="color:#0FF;font-size:10px;font-weight:800;margin-bottom:6px;">🔔 LIVE INBOX &amp; MESSAGE ALERTS</div>
          <div style="padding:10px;border-radius:8px;background:rgba(5,22,44,0.85);border:1px solid rgba(0,200,255,0.22);font-size:11.5px;color:#bfe7ff;">
            No unread alias emails yet for <code>${esc(res?.aliasEmail || me.aliasEmail || "your alias")}</code>.<br/>
            Forward any email or reply to your <code>@pulseworld.me</code> alias and AI will triage it here!
          </div>
        `;
        return;
      }
      center.innerHTML =
        `<div style="color:#0FF;font-size:10px;font-weight:800;margin-bottom:6px;">🔔 ALIAS EMAILS (${inbox.length})</div>` +
        inbox.slice(0, 12).map((em) => `
          <div style="padding:6px 8px;margin-bottom:5px;border-radius:8px;background:rgba(5,20,42,0.9);border:1px solid ${
            em.important ? "rgba(255,190,118,0.65)" : "rgba(0,200,255,0.25)"
          };font-size:11px;color:#eef8ff;">
            <div style="font-weight:700;color:${em.important ? "#ffd166" : "#7fdfff"};">${em.important ? "⚠️ " : "📧 "}${esc(em.subject || "(No Subject)")}</div>
            <div style="font-size:10px;color:#94b8d8;">From: ${esc(em.from || "Unknown")} • ${esc(em.category || "general")}</div>
          </div>
        `).join("");
    } catch (_) {
      center.innerHTML = `<div style="color:#ff9aa8;font-size:11px;">Could not load alerts right now.</div>`;
    }
  }

  function renderPngDiscoverView() {
    const disc = document.getElementById("consoleDiscoverCompanion");
    if (!disc) return;
    disc.innerHTML = `
      <div id="DiscoverTitle" class="DiscoverTitle" style="text-align:center;margin-bottom:6px;">🌍 DISCOVER PULSEWORLD MEMBERS (${pngMessengerState.contacts.length})</div>
      <div id="pwPngDiscoverList" style="display:flex;flex-direction:column;gap:5px;"></div>
    `;
    const list = document.getElementById("pwPngDiscoverList");
    for (const c of pngMessengerState.contacts) {
      const card = document.createElement("div");
      card.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border-radius:8px;background:rgba(6,22,46,0.88);border:1px solid rgba(0,200,255,0.28);font-size:11px;color:#eaf6ff;";
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
          ${renderAvatarHtml(c, 28)}
          <div style="min-width:0;flex:1;">
            <div style="font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.name)}</div>
            <div style="font-size:9.5px;color:#8cc8e8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(c.handle || c.id)}</div>
          </div>
        </div>
        <button type="button" style="cursor:pointer;flex-shrink:0;background:linear-gradient(135deg,#20d9ff,#00ff9c);border:none;color:#02101e;border-radius:7px;padding:4px 9px;font-size:10.5px;font-weight:800;">💬 Chat</button>
      `;
      card.querySelector("button").onclick = () => {
        document.getElementById("PulseMessengerMessages")?.click();
        setTimeout(() => selectPngPeer(c), 40);
      };
      list.appendChild(card);
    }
  }

  function activateTalkPanels() {
    ["consoleMessagesCompanion", "consoleMessages2Companion", "consoleMessengerCompanion"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.opacity = "1";
        el.style.pointerEvents = "auto";
      }
    });
    syncMessengerPointerEvents();
  }

  function openFrontPagePngMessenger(jumpToTalk = true) {
    const inner = document.getElementById("messenger-inner-panel");
    const bubble = document.getElementById("pbPulseMessenger");
    if (inner && (inner.style.display === "none" || getComputedStyle(inner).display === "none")) {
      if (bubble) bubble.click();
      if (inner.style.display === "none" || getComputedStyle(inner).display === "none") {
        inner.style.display = "flex";
      }
    }
    if (jumpToTalk) {
      activateTalkPanels();
    }
    setTimeout(() => {
      if (jumpToTalk) {
        document.getElementById("PulseMessengerMessages")?.click();
        activateTalkPanels();
      }
      syncMessengerPointerEvents();
      setTimeout(syncMessengerPointerEvents, 140);
      syncOwnAvatarThumbOnce();
      loadPngMessengerDirectory().then(() => refreshPngActiveThread(true));
    }, 80);
  }
  globalScope.openFrontPagePngMessenger = openFrontPagePngMessenger;

  function wireFrontPagePngMessenger() {
    if (pngMessengerState.initialized) return;
    const messengerPanelEl = document.getElementById("messenger-panel");
    if (!document.getElementById("messenger-inner-panel")) return;
    pngMessengerState.initialized = true;

    // Belt-and-suspenders guard: stop keystrokes typed inside Messenger from bubbling up
    // to any global console hotkey or search-box capture listener!
    if (messengerPanelEl) {
      ["keydown", "keypress", "keyup"].forEach((evtName) => {
        messengerPanelEl.addEventListener(evtName, (e) => {
          const tag = e.target?.tagName;
          if (tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable) {
            e.stopPropagation();
          }
        });
      });
    }

    const hookClick = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("click", () => setTimeout(() => { syncMessengerPointerEvents(); fn(); }, 40));
    };
    setTimeout(() => {
      syncOwnAvatarThumbOnce();
      loadPngMessengerDirectory().then(() => refreshPngActiveThread(true));
    }, 1000);
    // Re-sync contacts & avatars automatically once FillPulseRealms / identity storage finish hydrating on tab open
    setTimeout(() => {
      syncOwnAvatarThumbOnce();
      loadPngMessengerDirectory();
    }, 3200);
    setTimeout(() => {
      syncOwnAvatarThumbOnce();
      loadPngMessengerDirectory();
    }, 7500);

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        syncOwnAvatarThumbOnce();
        loadPngMessengerDirectory();
      }
    });
    window.addEventListener("message", (ev) => {
      if (ev?.data?.type === "PW_AVATAR_UPDATED") {
        syncOwnAvatarThumbOnce(true).then(() => loadPngMessengerDirectory());
      }
    });
    try {
      if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
        chrome.storage.onChanged.addListener((changes, areaName) => {
          if (areaName !== "local") return;
          if (changes.MyPulseIdentity || changes.PulsePhoto || changes.PulseIdentity) {
            syncOwnAvatarThumbOnce(true).then(() => loadPngMessengerDirectory());
          }
        });
      }
    } catch (_) {}
    
    hookClick("PulseMessengerMessages", () => {
      activateTalkPanels();
      ensurePngCenterChatUI();
      loadPngMessengerDirectory().then(() => refreshPngActiveThread(true));
    });
    hookClick("HomeMessenger", () => renderPngHomeView());
    hookClick("NotifyMessenger", () => renderPngNotifyView());
    hookClick("DiscoverMessenger", () => loadPngMessengerDirectory());
    hookClick("PulseMessengerWallet", () => {});
    hookClick("PulseMessengerWorlds", () => {});
    hookClick("pbPulseMessenger", () => {
      const inner = document.getElementById("messenger-inner-panel");
      if (inner && inner.style.display !== "none") {
        // Default into Talk view if no companion panel is visible yet
        const anyVis = MESSENGER_COMPANION_IDS.some((id) => document.getElementById(id)?.style.opacity === "1");
        if (!anyVis) {
          document.getElementById("PulseMessengerMessages")?.click();
          activateTalkPanels();
        }
        loadPngMessengerDirectory().then(() => refreshPngActiveThread(true));
      }
    });

    let dirTick = 0;
    if (pngMessengerState.pollTimer) clearInterval(pngMessengerState.pollTimer);
    pngMessengerState.pollTimer = setInterval(() => {
      if (document.hidden) return;
      const inner = document.getElementById("messenger-inner-panel");
      if (inner && inner.style.display !== "none") {
        dirTick++;
        if (dirTick % 5 === 0) {
          loadPngMessengerDirectory();
        }
        if (document.getElementById("consoleMessengerCompanion")?.style.opacity === "1") {
          refreshPngActiveThread(false);
        }
      }
    }, 4500);
  }

  // --------------------------------------------------------------------------
  // 5. Runtime listeners (Email Monitor Alerts + HeroGPU State Push)
  // --------------------------------------------------------------------------
  if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg) return;
      if (msg.type === "PB_HEROGPU_STATE_PUSH" && msg.state) {
        renderHeroGpuEarnerBar(msg.state);
        return;
      }
      if (msg.type === "PB_EMAIL_MONITOR_ALERT") {
        const items = Array.isArray(msg.items) ? msg.items : [];
        if (!items.length) return;
        const area = document.getElementById("consoleOvermindCompanion");
        if (area && typeof globalScope.appendCompanionMessage === "function") {
          const lines = items.map((it) => `- **${it.subject || "(No Subject)"}** *(from ${it.from || "Unknown"})*`).join("\n");
          globalScope.appendCompanionMessage(
            area,
            "📬 Email Monitor Alert",
            `New important email subject(s) arrived for \`${msg.aliasEmail || "your alias"}\`:\n${lines}\n\nOpen **Check Emails** in the Hub or Messenger Notify tab to review with consent.`,
            { persist: false, skipGravity: true }
          );
        }
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. Lightweight Desktop Bunker online heartbeat + private per-bunker secret key
  //    (keeps Home PC marked online & locked behind a private Bunker Code!)
  // --------------------------------------------------------------------------
  let lastKnownBunkerKey = "";
  async function ensureDesktopBunkerKey() {
    if (lastKnownBunkerKey) return lastKnownBunkerKey;
    try {
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        const st = await chrome.storage.local.get(["pwDesktopBunkerKey"]);
        if (st?.pwDesktopBunkerKey) {
          lastKnownBunkerKey = String(st.pwDesktopBunkerKey).trim();
          return lastKnownBunkerKey;
        }
      }
    } catch (_) {}
    await sendDesktopBunkerHeartbeat();
    return lastKnownBunkerKey;
  }

  async function sendDesktopBunkerHeartbeat(opts = {}) {
    const idInfo = await resolveCurrentIdentity();
    const pulseId = idInfo.pulseId;

    if (!pulseId) return;
    try {
      const hb = await fetch(MSG_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bunker_heartbeat",
          pulseId,
          source: "desktop",
          ...(opts.rotate ? { rotateBunkerKey: true } : {}),
        }),
      }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      if (hb?.userID) lastKnownDesktopUserId = String(hb.userID);
      if (hb?.bunkerKey) {
        lastKnownBunkerKey = String(hb.bunkerKey).trim();
        try {
          if (typeof chrome !== "undefined" && chrome.storage?.local) {
            chrome.storage.local.set({ pwDesktopBunkerKey: lastKnownBunkerKey });
          }
        } catch (_) {}
      }
    } catch (_) {}
  }
  globalScope.sendDesktopBunkerHeartbeat = sendDesktopBunkerHeartbeat;
  window.sendDesktopBunkerHeartbeat = sendDesktopBunkerHeartbeat;
  globalScope.ensureDesktopBunkerKey = ensureDesktopBunkerKey;
  // --------------------------------------------------------------------------
  // 7. Compact Front-Page Hub Dock — ALL items stay integrated inside Front Page!
  // --------------------------------------------------------------------------
  function mountEcosystemDock() {
    if (document.getElementById("pwEcosystemHubDock")) return;
    const wrap = document.createElement("div");
    wrap.id = "pwEcosystemHubDock";
    wrap.style.cssText =
      "position:fixed;right:14px;bottom:14px;z-index:2147483644;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
    wrap.innerHTML = `
      <div id="pwEcosystemMenu" style="display:none;position:absolute;right:0;bottom:44px;width:248px;background:rgba(5,16,36,0.96);border:1px solid rgba(32,217,255,0.5);border-radius:12px;padding:8px;box-shadow:0 12px 32px rgba(0,0,0,0.75);backdrop-filter:blur(10px);">
        <div style="font-size:11px;font-weight:800;color:#20d9ff;letter-spacing:0.05em;padding:4px 6px 6px;border-bottom:1px solid rgba(32,217,255,0.2);margin-bottom:6px;">⚡ PULSEWORLD FRONT-PAGE HUB</div>
        <button type="button" data-eco="catalog" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">🧑‍🎨 AI Overmind Catalog (Half Frame)</button>
        <button type="button" data-eco="messenger" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">💬 Pulse Messenger (Front Popup)</button>
        <button type="button" data-eco="emails" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">📬 Check Emails (Half Frame)</button>
        <button type="button" data-eco="admin" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">🛡️ Admin Dashboard (Half Frame)</button>
        <button type="button" data-eco="copy-mobile" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#7ef9d4;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">📋 Copy Mobile AI Pairing Link</button>
        <button type="button" data-eco="herogpu" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#00ff9c;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">⚡ HeroGPU / ZeroGPU Key</button>
      </div>
      <button id="pwEcosystemToggleBtn" type="button" title="PulseWorld Front-Page Hub (Messenger, Half-Screen Emails & Admin, Mobile Link, HeroGPU)" style="cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid rgba(32,217,255,0.55);background:rgba(5,18,40,0.9);color:#eaf6ff;font-size:12px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,0.55);backdrop-filter:blur(8px);">⚡ Hub</button>
    `;
    document.body.appendChild(wrap);

    const toggleBtn = document.getElementById("pwEcosystemToggleBtn");
    const menu = document.getElementById("pwEcosystemMenu");
    toggleBtn.onclick = (ev) => {
      ev.stopPropagation();
      menu.style.display = menu.style.display === "block" ? "none" : "block";
    };
    document.addEventListener("click", () => {
      if (menu) menu.style.display = "none";
    });
    menu.querySelectorAll("button[data-eco]").forEach((btn) => {
      btn.onmouseenter = () => { btn.style.background = "rgba(32,217,255,0.16)"; };
      btn.onmouseleave = () => { btn.style.background = "transparent"; };
      btn.onclick = async (ev) => {
        ev.stopPropagation();
        menu.style.display = "none";
        const kind = btn.getAttribute("data-eco");
        const pulseId = await resolveCurrentPulseId();
        const q = pulseId ? `?pulseId=${encodeURIComponent(pulseId)}` : "";
        if (kind === "messenger") {
          openFrontPagePngMessenger(true);
        } else if (kind === "emails") {
          openIntegratedHalfFrame("📬 Check Emails & AI Subject Monitor", `${SITE_ORIGIN}/PulseCheckEmails.html${q}`);
        } else if (kind === "admin") {
          openIntegratedHalfFrame("🛡️ PulseWorld Admin Reporting Dashboard", `${SITE_ORIGIN}/PulseAdminDashboard.html`);
        } else if (kind === "catalog") {
          openIntegratedHalfFrame("🛡️ PulseWorld AI Overmind Catalog", `${SITE_ORIGIN}/FutureAICatalog.html`);
        } else if (kind === "copy-mobile") {
          const bKey = await ensureDesktopBunkerKey();
          const link = `${SITE_ORIGIN}/${pulseId ? `?bunkerId=${encodeURIComponent(pulseId)}${bKey ? `&bunkerKey=${encodeURIComponent(bKey)}` : ""}` : ""}`;
          try {
            await navigator.clipboard.writeText(link);
            window.alert(`Paired Mobile AI Link copied!\n\n${link}\n\nOpen PulseWorld on your phone (or tap it in Chrome Synced History) and talk directly inside the website AI chat — your Desktop Bunker executes and replies right in chat!`);
          } catch (_) {
            window.prompt("Copy this paired Mobile AI link to open on your phone:", link);
          }
        } else if (kind === "herogpu") {
          const st = await PulseHeroGPU.getStatus();
          const cur = st?.state || {};
          const entered = window.prompt(
            `HeroGPU / ZeroGPU Offscreen Earner\nCurrent status: ${cur.status || "standby_no_key"} (RAM cap: ${cur.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB} MB)\n\nPaste your HeroGPU edgeOperatorKey to activate (or leave blank to keep current):`,
            ""
          );
          if (entered && entered.trim()) {
            const setRes = await PulseHeroGPU.setKey(entered.trim(), { enable: true, maxMemoryBudgetMb: cur.maxMemoryBudgetMb || DEFAULT_HEROGPU_BUDGET_MB });
            if (setRes?.state) renderHeroGpuEarnerBar(setRes.state);
            window.alert(`HeroGPU updated -> status: ${setRes?.state?.status || (setRes?.ok ? "running" : setRes?.error)}`);
          }
        }
      };
    });
  }

  function bootEcosystemUI() {
    mountEcosystemDock();
    mountHeroGpuInEarnerPanel();
    wireFrontPagePngMessenger();
    const picEl = document.getElementById("identityPicture");
    if (picEl) {
      picEl.addEventListener("load", () => {
        setTimeout(() => { syncOwnAvatarThumbOnce(); }, 600);
      });
    }
    setTimeout(() => { syncOwnAvatarThumbOnce(); }, 7500);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootEcosystemUI, { once: true });
  } else {
    bootEcosystemUI();
  }

  setTimeout(() => {
    sendDesktopBunkerHeartbeat();
    setInterval(sendDesktopBunkerHeartbeat, 45000);
  }, 6000);
})(typeof window !== "undefined" ? window : globalThis);
