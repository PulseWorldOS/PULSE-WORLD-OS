// ============================================================================
//  PBEcosystemBridge.js — Front-Tab Hub for:
//    1. HeroGPU / ZeroGPU Offscreen Earner API (`window.PulseHeroGPU`)
//    2. Always-On Background AI Email Subject Monitor live console alerts
//    3. Desktop Bunker Live Presence Heartbeat (`bunker_heartbeat`)
//    4. Compact 1-click Front-Tab Quick Launcher (Messenger, Check Emails,
//       Admin Dashboard, Mobile Signal Router with ?pulseId=..., HeroGPU)
//  Zero memory leaks, zero polling spam, lightweight & MV3-compliant.
// ============================================================================

(function initPulseEcosystemBridge(globalScope) {
  const MSG_API = "https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER";
  const SITE_ORIGIN = "https://www.pulseworld.net";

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

  // 1. Public HeroGPU / ZeroGPU control API
  const PulseHeroGPU = {
    async getStatus() {
      return await sendRuntimeMsg({ type: "PB_HEROGPU_STATUS" });
    },
    async setKey(operatorKey, { enable = true, maxMemoryBudgetMb = 512 } = {}) {
      return await sendRuntimeMsg({ type: "PB_HEROGPU_SET_KEY", operatorKey, enable, maxMemoryBudgetMb });
    },
    async toggle(enabled, { maxMemoryBudgetMb = 512 } = {}) {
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

  async function resolveCurrentPulseId() {
    try {
      const idObj = globalScope.MyPulseIdentity || globalScope.PulseRealm?.PulseIdentity || null;
      const direct = String(idObj?.id || idObj?.localId || idObj?.userID || "").trim();
      if (direct) return direct;
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        const store = await chrome.storage.local.get(["MyPulseIdentity"]);
        const s = store?.MyPulseIdentity;
        if (s) return String(s.id || s.localId || s.userID || s.name || "").replace(/-\d+$/, "").trim();
      }
    } catch (_) {}
    return "";
  }

  // 2. Listen for Always-On Background AI Email Subject Monitor alerts
  if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
    chrome.runtime.onMessage.addListener((msg) => {
      if (!msg || msg.type !== "PB_EMAIL_MONITOR_ALERT") return;
      const items = Array.isArray(msg.items) ? msg.items : [];
      if (!items.length) return;
      const area = document.getElementById("consoleOvermindCompanion");
      if (area && typeof globalScope.appendCompanionMessage === "function") {
        const lines = items.map((it) => `- **${it.subject || "(No Subject)"}** *(from ${it.from || "Unknown"})*`).join("\n");
        globalScope.appendCompanionMessage(
          area,
          "📬 Email Monitor Alert",
          `New important email subject(s) arrived for \`${msg.aliasEmail || "your alias"}\`:\n${lines}\n\nOpen **Check Emails** to review full details with consent.`,
          { persist: false, skipGravity: true }
        );
      }
    });
  }

  // 3. Lightweight Desktop Bunker online heartbeat (every 45s while visible)
  async function sendDesktopBunkerHeartbeat() {
    if (document.hidden) return;
    const pulseId = await resolveCurrentPulseId();
    if (!pulseId) return;
    try {
      await fetch(MSG_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "bunker_heartbeat",
          pulseId,
          source: "desktop",
        }),
      });
    } catch (_) {}
  }

  // 4. Sleek collapsible Front-Tab Ecosystem Hub Pill (bottom-right)
  function mountEcosystemDock() {
    if (document.getElementById("pwEcosystemHubDock")) return;
    const wrap = document.createElement("div");
    wrap.id = "pwEcosystemHubDock";
    wrap.style.cssText =
      "position:fixed;right:14px;bottom:14px;z-index:9998;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
    wrap.innerHTML = `
      <div id="pwEcosystemMenu" style="display:none;position:absolute;right:0;bottom:44px;width:240px;background:rgba(5,16,36,0.96);border:1px solid rgba(32,217,255,0.5);border-radius:12px;padding:8px;box-shadow:0 12px 32px rgba(0,0,0,0.75);backdrop-filter:blur(10px);">
        <div style="font-size:11px;font-weight:800;color:#20d9ff;letter-spacing:0.05em;padding:4px 6px 6px;border-bottom:1px solid rgba(32,217,255,0.2);margin-bottom:6px;">⚡ PULSEWORLD HUB</div>
        <button type="button" data-eco="messenger" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">💬 Pulse Messenger</button>
        <button type="button" data-eco="signal" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">📡 Mobile Signal Router</button>
        <button type="button" data-eco="copy-mobile" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#7ef9d4;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">📋 Copy Phone Pairing Link</button>
        <button type="button" data-eco="emails" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">📬 Check Emails &amp; AI Mod</button>
        <button type="button" data-eco="admin" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#eaf6ff;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">🛡️ Admin Dashboard</button>
        <button type="button" data-eco="herogpu" style="display:block;width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:#00ff9c;padding:6px 8px;border-radius:7px;font-size:12px;font-weight:600;">⚡ HeroGPU / ZeroGPU Setup</button>
      </div>
      <button id="pwEcosystemToggleBtn" type="button" title="PulseWorld Ecosystem Hub (Messenger, Signal Router, Emails, Admin, HeroGPU)" style="cursor:pointer;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;border:1px solid rgba(32,217,255,0.55);background:rgba(5,18,40,0.9);color:#eaf6ff;font-size:12px;font-weight:700;box-shadow:0 4px 16px rgba(0,0,0,0.55);backdrop-filter:blur(8px);">⚡ Hub</button>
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
          const extUrl = typeof chrome !== "undefined" && chrome.runtime?.getURL
            ? chrome.runtime.getURL(`PBMessenger.html${q}`)
            : `${SITE_ORIGIN}/PBMessenger.html${q}`;
          window.open(extUrl, "_blank");
        } else if (kind === "signal") {
          window.open(`${SITE_ORIGIN}/PulseSignalRouter.html${q}`, "_blank");
        } else if (kind === "copy-mobile") {
          const link = `${SITE_ORIGIN}/PulseSignalRouter.html${q}`;
          try {
            await navigator.clipboard.writeText(link);
            window.alert(`Mobile Signal Router link copied!\n\n${link}\n\nOpen this on your phone (or open PulseWorld from Chrome synced history) to send live commands to your Desktop Bunker AI!`);
          } catch (_) {
            window.prompt("Copy this paired Mobile Signal Router link to open on your phone:", link);
          }
        } else if (kind === "emails") {
          window.open(`${SITE_ORIGIN}/PulseCheckEmails.html${q}`, "_blank");
        } else if (kind === "admin") {
          window.open(`${SITE_ORIGIN}/PulseAdminDashboard.html`, "_blank");
        } else if (kind === "herogpu") {
          const st = await PulseHeroGPU.getStatus();
          const cur = st?.state || {};
          const entered = window.prompt(
            `HeroGPU / ZeroGPU Offscreen Earner\nCurrent status: ${cur.status || "standby_no_key"} (RAM cap: ${cur.maxMemoryBudgetMb || 512} MB)\n\nPaste your HeroGPU edgeOperatorKey to activate (or leave blank to keep current):`,
            ""
          );
          if (entered && entered.trim()) {
            const setRes = await PulseHeroGPU.setKey(entered.trim(), { enable: true, maxMemoryBudgetMb: 512 });
            window.alert(`HeroGPU updated -> status: ${setRes?.state?.status || (setRes?.ok ? "running" : setRes?.error)}`);
          }
        }
      };
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountEcosystemDock, { once: true });
  } else {
    mountEcosystemDock();
  }

  setTimeout(() => {
    sendDesktopBunkerHeartbeat();
    setInterval(sendDesktopBunkerHeartbeat, 45000);
  }, 6000);
})(typeof window !== "undefined" ? window : globalThis);
