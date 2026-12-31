// ============================================================================
//  PULSEENGINE OS — SHARED TIER 3 FLASHCUA BRIDGE CLIENT (v1.0.0)
//  Integrates seamlessly across BOTH Tier 1 (Website) AND Tier 2 (Extension)!
//  - Auto-detects local PulseDesktopBridge at http://127.0.0.1:47821
//  - Secret token auth (shared across localStorage + chrome.storage.local)
//  - AMD-Compatible FlashCUA Vision + Action Loop (uses local Qwen/VLM/Nano)
//  - Visual Screenshot Crosshair Confirmation Popup + Instant Emergency Stop
// ============================================================================

const BRIDGE_BASE_DEFAULT = "http://127.0.0.1:47821";
const TOKEN_STORAGE_KEY = "pwTier3BridgeToken";
const URL_STORAGE_KEY = "pwTier3BridgeUrl";

function escHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getBridgeUrl() {
  try {
    const saved = localStorage.getItem(URL_STORAGE_KEY);
    if (saved && /^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/i.test(saved.trim())) {
      return saved.trim();
    }
  } catch (_) {}
  return BRIDGE_BASE_DEFAULT;
}

export async function getStoredBridgeToken() {
  try {
    const localTok = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (localTok && localTok.trim()) return localTok.trim();
  } catch (_) {}
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const res = await chrome.storage.local.get([TOKEN_STORAGE_KEY]);
      if (res?.[TOKEN_STORAGE_KEY]) return String(res[TOKEN_STORAGE_KEY]).trim();
    }
  } catch (_) {}
  return "";
}

export async function setStoredBridgeToken(token) {
  const clean = String(token || "").trim();
  try {
    if (clean) localStorage.setItem(TOKEN_STORAGE_KEY, clean);
    else localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch (_) {}
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.set({ [TOKEN_STORAGE_KEY]: clean });
    }
  } catch (_) {}
  return clean;
}

async function bridgeFetch(route, { method = "GET", body = null, token = null, timeoutMs = 12000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const headers = {};
    if (body !== null) headers["Content-Type"] = "application/json";
    const tok = token !== null ? token : await getStoredBridgeToken();
    if (tok) headers["X-Pulse-Bridge-Token"] = tok;
    const res = await fetch(`${getBridgeUrl()}${route}`, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    return { status: res.status, ...data };
  } catch (err) {
    return { ok: false, offline: true, error: err?.name === "AbortError" ? "Bridge request timed out" : (err?.message || "Tier 3 Bridge offline") };
  } finally {
    clearTimeout(timer);
  }
}

export async function checkTier3Health() {
  return await bridgeFetch("/health", { method: "GET", token: "", timeoutMs: 2200 });
}

export async function verifyTier3Token(token) {
  const clean = String(token || "").trim();
  if (!clean) return { ok: false, error: "Please paste your PW-T3-... secret token." };
  const res = await bridgeFetch("/verify-token", { method: "POST", body: {}, token: clean, timeoutMs: 4000 });
  if (res?.ok && res.verified) {
    await setStoredBridgeToken(clean);
  }
  return res;
}

export async function triggerTier3EmergencyStop(reason = "Emergency Stop pressed by user") {
  return await bridgeFetch("/emergency-stop", { method: "POST", body: { reason }, timeoutMs: 3000 });
}

export async function resumeTier3Bridge() {
  return await bridgeFetch("/resume", { method: "POST", body: {}, timeoutMs: 3000 });
}

export async function captureDesktopScreenshot(maxWidth = 1280) {
  return await bridgeFetch("/screen/capture", { method: "POST", body: { maxWidth }, timeoutMs: 20000 });
}

export async function executeDesktopBridgeAction(actionPayload) {
  return await bridgeFetch("/action/execute", { method: "POST", body: actionPayload, timeoutMs: 15000 });
}

export async function listAllowedDesktopFolder(folder = null) {
  return await bridgeFetch("/fs/list", { method: "POST", body: folder ? { folder } : {}, timeoutMs: 8000 });
}

export async function readAllowedDesktopFile(filePath) {
  return await bridgeFetch("/fs/read", { method: "POST", body: { filePath }, timeoutMs: 8000 });
}

export async function listTier3NativeAIModels() {
  return await bridgeFetch("/ai/models", { method: "GET", timeoutMs: 5000 });
}

export async function askTier3NativeAI({ model = "", backend = "", prompt = "", messages = null, imageDataUrl = null, maxTokens = 1024 } = {}) {
  return await bridgeFetch("/ai/chat", {
    method: "POST",
    body: { model, backend, prompt, messages, imageDataUrl, maxTokens },
    timeoutMs: 120000,
  });
}

function parseActionJson(rawText) {
  const cleaned = String(rawText || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const fenced = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : cleaned;
  const a = candidate.indexOf("{");
  const b = candidate.lastIndexOf("}");
  if (a >= 0 && b > a) {
    try {
      return JSON.parse(candidate.slice(a, b + 1));
    } catch (_) {}
  }
  return null;
}

function deterministicDesktopPlan(goal, history, screenCap) {
  const g = String(goal || "").trim();
  if (history.length >= 2) {
    return {
      thought: "Desktop task steps completed.",
      action: "done",
      summary: `Completed ${history.length} desktop step(s) via PulseEngine Tier 3 Bridge.`,
      planner: "🧭 Direct Desktop Router",
    };
  }
  const appMatch = g.match(/\b(?:open|launch|start)\s+(notepad|calc(?:ulator)?|explorer|paint|mspaint|chrome|edge|msedge|vscode|code)\b/i);
  if (appMatch && !history.some((h) => h.action === "open_app")) {
    const raw = appMatch[1].toLowerCase();
    const map = { calculator: "calc", paint: "mspaint", edge: "msedge", vscode: "code" };
    const app = map[raw] || raw;
    return {
      thought: `Launch ${app} on your Windows desktop`,
      action: "open_app",
      app,
      planner: "🧭 Direct Desktop Router",
    };
  }
  const typeMatch = g.match(/\b(?:type|write)\s+["']?([^"']+?)["']?$/i);
  if (typeMatch && !history.some((h) => h.action === "type")) {
    return {
      thought: `Type "${typeMatch[1].trim()}" into the active Windows window`,
      action: "type",
      text: typeMatch[1].trim(),
      pressEnter: false,
      planner: "🧭 Direct Desktop Router",
    };
  }
  const hotkeyMatch = g.match(/\b(?:press|hotkey|shortcut)\s+([a-z0-9+]+)\b/i);
  if (hotkeyMatch && !history.some((h) => h.action === "hotkey")) {
    return {
      thought: `Send keyboard shortcut ${hotkeyMatch[1]}`,
      action: "hotkey",
      keys: hotkeyMatch[1].toLowerCase(),
      planner: "🧭 Direct Desktop Router",
    };
  }
  if (/\bscroll\s+(up|down)\b/i.test(g) && !history.some((h) => h.action === "scroll")) {
    const dir = g.match(/\bscroll\s+(up|down)\b/i)[1].toLowerCase();
    return {
      thought: `Scroll desktop ${dir}`,
      action: "scroll",
      deltaY: dir === "up" ? 420 : -420,
      planner: "🧭 Direct Desktop Router",
    };
  }
  if (/\b(list|show|check)\s+(?:my\s+)?(?:files|folder|pulseworld\s+folder)\b/i.test(g) && !history.some((h) => h.action === "fs_list")) {
    return {
      thought: "List files in your allowed PulseWorld folder",
      action: "fs_list",
      planner: "🧭 Direct Desktop Router",
    };
  }
  if (/\b(screenshot|screen|what(?:'s| is) on my (?:screen|desktop))\b/i.test(g) && screenCap?.dataUrl) {
    const wins = Array.isArray(screenCap.windows) && screenCap.windows.length
      ? screenCap.windows.slice(0, 8).map((w) => `- \`${w.process}\`: ${w.title}`).join("\n")
      : "- Active Windows Desktop captured";
    return {
      thought: "Captured desktop screenshot and open windows list",
      action: "done",
      summary: `Captured live desktop (${screenCap.screenWidth}×${screenCap.screenHeight}).\n\n**Open Windows:**\n${wins}`,
      planner: "🧭 Direct Desktop Router",
    };
  }
  return null;
}

export function createTier3Controller({ postMessage, askPlannerModel, openInstallPage } = {}) {
  let running = false;
  let aborted = false;
  let pendingResolver = null;
  let lastHealth = null;

  const log = (sender, md) => {
    if (typeof postMessage === "function") postMessage(sender, md);
  };

  function removeUi() {
    document.getElementById("pwTier3EmergencyBar")?.remove();
    document.getElementById("pwTier3ConfirmModal")?.remove();
  }

  function updateEmergencyBar(statusText) {
    let bar = document.getElementById("pwTier3EmergencyBar");
    if (!running) {
      if (bar) bar.remove();
      return;
    }
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "pwTier3EmergencyBar";
      bar.style.cssText =
        "position:fixed;top:14px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
        "display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;" +
        "background:rgba(20,6,14,0.97);border:2px solid #ff4d6d;box-shadow:0 0 28px rgba(255,77,109,0.65);" +
        "color:#fff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;font-size:12px;";
      bar.innerHTML =
        `<span id="pwTier3EmergencyText" style="font-weight:800;color:#ffd6df;max-width:440px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;"></span>` +
        `<button id="pwTier3KillBtn" type="button" style="cursor:pointer;background:#dc2626;border:1.5px solid #fecaca;color:#fff;border-radius:999px;padding:4px 13px;font-size:11.5px;font-weight:900;">🛑 EMERGENCY KILL-SWITCH</button>`;
      document.body.appendChild(bar);
      document.getElementById("pwTier3KillBtn").onclick = () => emergencyStop();
    }
    const el = document.getElementById("pwTier3EmergencyText");
    if (el) el.textContent = statusText || "🖥️ Tier 3 FlashCUA Active…";
  }

  async function emergencyStop(reason = "Emergency Kill-Switch activated by user") {
    aborted = true;
    if (pendingResolver) {
      const r = pendingResolver;
      pendingResolver = null;
      r({ decision: "stop" });
    }
    await triggerTier3EmergencyStop(reason).catch(() => {});
    const wasRunning = running;
    running = false;
    removeUi();
    if (wasRunning) {
      log("🛑 Tier 3 FlashCUA", `**EMERGENCY KILL-SWITCH TRIGGERED.** ${reason} Local Windows bridge is now LOCKED until you click Resume.`);
    }
  }

  function showConfirmModal(stepNum, maxSteps, plan, screenCap) {
    return new Promise((resolve) => {
      if (aborted) { resolve({ decision: "stop" }); return; }
      document.getElementById("pwTier3ConfirmModal")?.remove();
      pendingResolver = resolve;

      const hasCoords = typeof plan.xNorm === "number" && typeof plan.yNorm === "number";
      const xPct = hasCoords ? Math.max(0, Math.min(100, plan.xNorm * 100)) : 50;
      const yPct = hasCoords ? Math.max(0, Math.min(100, plan.yNorm * 100)) : 50;

      const actionSummary =
        plan.action === "click" ? `Click (${Math.round(xPct)}%, ${Math.round(yPct)}%)` :
        plan.action === "move" ? `Move cursor to (${Math.round(xPct)}%, ${Math.round(yPct)}%)` :
        plan.action === "type" ? `Type: "${String(plan.text || "").slice(0, 90)}"${plan.pressEnter ? " + Enter" : ""}` :
        plan.action === "hotkey" ? `Press hotkey: ${plan.keys}` :
        plan.action === "open_app" ? `Launch Windows app: ${plan.app || plan.url}` :
        plan.action === "scroll" ? `Scroll desktop (${(plan.deltaY || -360) > 0 ? "up" : "down"})` :
        plan.action === "fs_list" ? `List allowed folder: ${plan.folder || "Documents\\PulseWorld"}` :
        String(plan.action || "").toUpperCase();

      const overlay = document.createElement("div");
      overlay.id = "pwTier3ConfirmModal";
      overlay.style.cssText =
        "position:fixed;inset:0;z-index:2147483647;background:rgba(2,8,20,0.84);backdrop-filter:blur(6px);" +
        "display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
      overlay.innerHTML = `
        <div style="width:min(620px,96vw);max-height:92vh;overflow:auto;background:#071528;border:2px solid #f59e0b;border-radius:14px;box-shadow:0 0 36px rgba(245,158,11,0.34);color:#eaf6ff;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 14px;background:rgba(6,18,36,0.98);border-bottom:1px solid rgba(245,158,11,0.35);">
            <strong style="color:#fde68a;font-size:13.5px;">🖥️ Approve Tier 3 Desktop Action (Step ${stepNum}/${maxSteps})</strong>
            <span style="font-size:11px;padding:2px 8px;border-radius:999px;background:rgba(0,255,200,0.16);border:1px solid #00ffc8;color:#5dff9e;">${escHtml(plan.planner || "FlashCUA")}</span>
          </div>
          ${screenCap?.dataUrl ? `
            <div style="position:relative;background:#020710;border-bottom:1px solid rgba(255,255,255,0.1);">
              <img src="${screenCap.dataUrl}" alt="Desktop Screen Preview" style="width:100%;max-height:44vh;object-fit:contain;display:block;" />
              ${hasCoords ? `<div title="Target Crosshair" style="position:absolute;left:${xPct}%;top:${yPct}%;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:50%;border:3px solid #ff3b5c;background:rgba(255,59,92,0.22);box-shadow:0 0 18px #ff3b5c;pointer-events:none;"></div>` : ""}
            </div>` : ""}
          <div style="padding:12px 14px;">
            <div style="font-weight:800;font-size:13px;color:#5dff9e;margin-bottom:4px;">⚡ ${escHtml(actionSummary)}</div>
            <div style="font-size:12px;color:#cbd5e1;margin-bottom:10px;">💭 ${escHtml(plan.thought || "Requested desktop step")}</div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              <button id="pwT3ApproveBtn" type="button" style="cursor:pointer;flex:1;background:linear-gradient(90deg,#059669,#10b981);border:1px solid #34d399;color:#022c22;border-radius:8px;padding:8px 12px;font-size:12.5px;font-weight:900;">✅ Approve &amp; Execute on PC</button>
              <button id="pwT3SkipBtn" type="button" style="cursor:pointer;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.3);color:#e2e8f0;border-radius:8px;padding:8px 12px;font-size:12px;font-weight:700;">⏭️ Skip</button>
              <button id="pwT3StopBtn" type="button" style="cursor:pointer;background:#dc2626;border:1.5px solid #fca5a5;color:#fff;border-radius:8px;padding:8px 14px;font-size:12px;font-weight:900;">🛑 EMERGENCY STOP</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const finish = (decision) => {
        pendingResolver = null;
        overlay.remove();
        resolve({ decision });
      };
      document.getElementById("pwT3ApproveBtn").onclick = () => finish("approve");
      document.getElementById("pwT3SkipBtn").onclick = () => finish("skip");
      document.getElementById("pwT3StopBtn").onclick = () => emergencyStop();
    });
  }

  async function openConnectionDrawer() {
    document.getElementById("pwTier3DrawerModal")?.remove();
    const health = await checkTier3Health();
    lastHealth = health;
    const savedTok = await getStoredBridgeToken();
    const online = Boolean(health?.ok);

    const overlay = document.createElement("div");
    overlay.id = "pwTier3DrawerModal";
    overlay.style.cssText =
      "position:fixed;inset:0;z-index:2147483647;background:rgba(2,10,24,0.86);backdrop-filter:blur(8px);" +
      "display:flex;align-items:center;justify-content:center;padding:14px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Inter,sans-serif;";
    overlay.innerHTML = `
      <div style="width:min(540px,96vw);background:#07172b;border:1.5px solid #00ffc8;border-radius:14px;box-shadow:0 0 34px rgba(0,255,200,0.28);color:#eaf6ff;overflow:hidden;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:11px 14px;background:rgba(4,18,36,0.98);border-bottom:1px solid rgba(0,255,200,0.3);">
          <strong style="font-size:14px;color:#5dff9e;">🖥️ PulseEngine Tier 3 — FlashCUA Desktop Bridge</strong>
          <button id="pwT3DrawerClose" type="button" style="cursor:pointer;background:#2a1420;border:1px solid #ff6b81;color:#ff9aa2;border-radius:6px;padding:3px 9px;font-size:11.5px;font-weight:700;">✕ Close</button>
        </div>
        <div style="padding:14px;font-size:12px;line-height:1.45;">
          <div id="pwT3DrawerStatus" style="padding:8px 10px;border-radius:8px;margin-bottom:10px;background:${online ? "rgba(16,185,129,0.16)" : "rgba(251,191,36,0.14)"};border:1px solid ${online ? "#34d399" : "#fbbf24"};color:${online ? "#a7f3d0" : "#fde68a"};font-weight:700;">
            ${online
              ? `🟢 Connected to Localhost Bridge (127.0.0.1:47821 • ${escHtml(health.platform)} • AMD/WebGPU Ready • Zero CUDA)${health.emergencyStopped ? " — 🛑 LOCKED (Emergency Stop)" : ""}`
              : `⚪ Tier 3 Desktop Bridge is not running yet on 127.0.0.1:47821. Download & launch START-PULSE-TIER3.bat on Windows.`}
          </div>

          <label style="display:block;font-size:11.5px;color:#93c5fd;margin-bottom:4px;font-weight:700;">🔑 Secret Pairing Token (shown in your Tier 3 Bridge terminal):</label>
          <div style="display:flex;gap:6px;margin-bottom:10px;">
            <input id="pwT3TokenInput" type="password" value="${escHtml(savedTok)}" placeholder="PW-T3-XXXXXXXXXXXXXXXXXXXXXXXX" style="flex:1;background:#040d1c;border:1px solid #24486b;color:#eaf6ff;border-radius:7px;padding:7px 9px;font-size:12px;" />
            <button id="pwT3VerifyBtn" type="button" style="cursor:pointer;background:linear-gradient(90deg,#0284c7,#06b6d4);border:1px solid #38bdf8;color:#fff;border-radius:7px;padding:7px 12px;font-size:12px;font-weight:800;">Verify &amp; Pair</button>
          </div>

          <div id="pwT3DrawerMsg" style="font-size:11.5px;color:#bae6fd;margin-bottom:10px;min-height:16px;"></div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
            <button id="pwT3ScanNativeAiBtn" type="button" style="cursor:pointer;background:rgba(168,85,247,0.22);border:1px solid #c084fc;color:#f3e8ff;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:800;">🧠 Scan Native 32GB AI (Ollama / LM Studio)</button>
            <button id="pwT3TestShotBtn" type="button" style="cursor:pointer;background:#0f2e3d;border:1px solid #00ffc8;color:#5dff9e;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:700;">📸 Test Screen Capture</button>
            <button id="pwT3ListFolderBtn" type="button" style="cursor:pointer;background:#0c2a3a;border:1px solid #00c8ff;color:#bae6fd;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:700;">📂 List Allowed Folder</button>
            ${online && health.emergencyStopped
              ? `<button id="pwT3ResumeBtn" type="button" style="cursor:pointer;background:#059669;border:1px solid #34d399;color:#fff;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:800;">▶️ Resume Bridge</button>`
              : `<button id="pwT3LockBtn" type="button" style="cursor:pointer;background:#dc2626;border:1px solid #fca5a5;color:#fff;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:800;">🛑 Emergency Stop</button>`}
            <button id="pwT3DownloadBtn" type="button" style="cursor:pointer;background:linear-gradient(90deg,#d97706,#f59e0b);border:1px solid #fde68a;color:#1e1302;border-radius:7px;padding:6px 10px;font-size:11.5px;font-weight:800;">⬇️ Tier 3 Download &amp; Guide</button>
          </div>

          <div style="font-size:11px;color:#94a3b8;border-top:1px solid rgba(255,255,255,0.1);padding-top:8px;">
            💡 <b>Both Ways:</b> Use browser WebGPU/WebNN/Nano for smaller cards (4GB–8GB), OR run <b>Ollama / LM Studio</b> on Windows to unleash your full <b>32GB AMD GPU</b> outside Chrome's tab cap via <code>/nativeai &lt;prompt&gt;</code> &amp; <code>/desktop &lt;goal&gt;</code>!
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const msgEl = document.getElementById("pwT3DrawerMsg");
    const close = () => overlay.remove();
    document.getElementById("pwT3DrawerClose").onclick = close;
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });

    document.getElementById("pwT3VerifyBtn").onclick = async () => {
      const tok = document.getElementById("pwT3TokenInput").value.trim();
      msgEl.textContent = "⏳ Verifying secret token with 127.0.0.1:47821…";
      const res = await verifyTier3Token(tok);
      if (res?.ok && res.verified) {
        msgEl.style.color = "#5dff9e";
        msgEl.textContent = `✅ Paired! Allowed folders: ${(res.allowedFolders || []).join(", ")}`;
      } else {
        msgEl.style.color = "#ff9aa2";
        msgEl.textContent = `❌ ${res?.error || "Could not verify token. Make sure START-PULSE-TIER3.bat is running."}`;
      }
    };

    document.getElementById("pwT3ScanNativeAiBtn").onclick = async () => {
      msgEl.style.color = "#bae6fd";
      msgEl.textContent = "🧠 Scanning native Windows AI runtimes (Ollama :11434, LM Studio :1234, llama.cpp :8080)…";
      const aiRes = await listTier3NativeAIModels();
      if (aiRes?.ok && Array.isArray(aiRes.models) && aiRes.models.length > 0) {
        msgEl.style.color = "#5dff9e";
        msgEl.innerHTML = `✅ Found <b>${aiRes.models.length}</b> standalone native model(s) outside Chrome's 4GB cap: ${aiRes.models.slice(0, 6).map((m) => `<code>${escHtml(m.id)}</code>`).join(", ")}`;
      } else if (aiRes?.ok) {
        msgEl.style.color = "#fde68a";
        msgEl.textContent = "ℹ️ Tier 3 Bridge is connected! To unleash 14B–32B+ models outside Chrome, start Ollama (free, AMD ROCm/Vulkan) or LM Studio on Windows and re-scan.";
      } else {
        msgEl.style.color = "#ff9aa2";
        msgEl.textContent = `❌ ${aiRes?.error || "Pair your Tier 3 token first."}`;
      }
    };

    document.getElementById("pwT3TestShotBtn").onclick = async () => {
      msgEl.textContent = "📸 Capturing Windows screen via localhost bridge…";
      const cap = await captureDesktopScreenshot(960);
      if (cap?.ok && cap.dataUrl) {
        msgEl.style.color = "#5dff9e";
        msgEl.innerHTML = `✅ Captured ${cap.screenWidth}×${cap.screenHeight} (${(cap.windows || []).length} open windows)<br><img src="${cap.dataUrl}" style="margin-top:6px;max-width:100%;max-height:180px;border-radius:6px;border:1px solid #00ffc8;" />`;
      } else {
        msgEl.style.color = "#ff9aa2";
        msgEl.textContent = `❌ ${cap?.error || "Screenshot failed"}`;
      }
    };

    document.getElementById("pwT3ListFolderBtn").onclick = async () => {
      msgEl.textContent = "📂 Reading allowed PulseWorld folder…";
      const res = await listAllowedDesktopFolder();
      if (res?.ok) {
        const names = (res.entries || []).slice(0, 10).map((e) => `${e.type === "dir" ? "📁" : "📄"} ${e.name}`).join(", ");
        msgEl.style.color = "#5dff9e";
        msgEl.textContent = `✅ ${res.folder}: ${names || "(folder is currently empty)"}`;
      } else {
        msgEl.style.color = "#ff9aa2";
        msgEl.textContent = `❌ ${res?.error || "Folder check failed"}`;
      }
    };

    const resumeBtn = document.getElementById("pwT3ResumeBtn");
    if (resumeBtn) {
      resumeBtn.onclick = async () => {
        const res = await resumeTier3Bridge();
        msgEl.textContent = res?.ok ? "✅ Tier 3 Bridge resumed and ready!" : `❌ ${res?.error || "Resume failed"}`;
        if (res?.ok) { close(); openConnectionDrawer(); }
      };
    }

    const lockBtn = document.getElementById("pwT3LockBtn");
    if (lockBtn) {
      lockBtn.onclick = async () => {
        await emergencyStop("Manual Emergency Stop from Tier 3 Panel");
        close();
        openConnectionDrawer();
      };
    }

    document.getElementById("pwT3DownloadBtn").onclick = () => {
      close();
      if (typeof openInstallPage === "function") {
        openInstallPage();
      } else {
        window.open("https://www.pulseworld.net/#PulseWorldDeviceInstall", "_blank", "noopener");
      }
    };
  }

  async function runDesktopGoal(goalText) {
    const goal = String(goalText || "").trim();
    if (!goal) {
      await openConnectionDrawer();
      return;
    }
    if (running) {
      log("🖥️ Tier 3 FlashCUA", "⚠️ A Tier 3 desktop run is already active! Click **🛑 EMERGENCY KILL-SWITCH** or type `/stop` first.");
      return;
    }

    const health = await checkTier3Health();
    if (!health?.ok) {
      log("🖥️ Tier 3 FlashCUA", "⚠️ Local Tier 3 Windows Bridge (`127.0.0.1:47821`) is not running yet. Opening the Tier 3 Setup & Pairing panel so you can download or start `START-PULSE-TIER3.bat`!");
      await openConnectionDrawer();
      return;
    }
    if (health.emergencyStopped) {
      log("🛑 Tier 3 FlashCUA", "Tier 3 Bridge is currently LOCKED by Emergency Stop. Opening Tier 3 panel so you can review and click **Resume** when ready.");
      await openConnectionDrawer();
      return;
    }
    const tok = await getStoredBridgeToken();
    if (!tok) {
      log("🔑 Tier 3 FlashCUA", "Please paste your `PW-T3-...` Secret Pairing Token once to authorize desktop actions.");
      await openConnectionDrawer();
      return;
    }

    running = true;
    aborted = false;
    const maxSteps = 6;
    const history = [];

    updateEmergencyBar(`🖥️ FlashCUA starting: ${goal.slice(0, 60)}`);
    log("🖥️ Tier 3 FlashCUA", `Starting AMD-compatible Tier 3 Desktop FlashCUA for: **${goal}**\n*(Every desktop click/keystroke shows a preview & requires your explicit approval.)*`);

    try {
      for (let step = 1; step <= maxSteps; step++) {
        if (aborted) break;
        updateEmergencyBar(`🖥️ Step ${step}/${maxSteps} • Capturing desktop screen…`);
        const cap = await captureDesktopScreenshot(1280);
        if (!cap?.ok) {
          log("🖥️ Tier 3 FlashCUA", `❌ Screen capture failed: ${cap?.error || "Bridge error"}`);
          break;
        }
        if (aborted) break;

        updateEmergencyBar(`🖥️ Step ${step}/${maxSteps} • Planning desktop action…`);
        let plan = null;

        if (typeof askPlannerModel === "function") {
          const winSummary = (cap.windows || []).slice(0, 12).map((w) => `- ${w.process}: ${w.title}`).join("\n");
          const histSummary = history.length
            ? history.map((h, i) => `${i + 1}. ${h.action}: ${h.summary}`).join("\n")
            : "(none)";
          const plannerPrompt = [
            "You are PulseEngine Tier 3 FlashCUA Desktop Agent running locally on Windows (AMD WebGPU compatible).",
            "Return ONLY ONE raw JSON object describing the next single Windows desktop action:",
            '{"thought":"short reason","action":"click|move|type|hotkey|scroll|open_app|fs_list|done","xNorm":0.5,"yNorm":0.5,"button":"left","doubleClick":false,"text":"","pressEnter":false,"keys":"ctrl+s","deltaY":-360,"app":"notepad|calc|explorer|mspaint|chrome|msedge|code","summary":"final answer when done"}',
            `User Goal: ${goal}`,
            `Screen Resolution: ${cap.screenWidth}x${cap.screenHeight}`,
            `Open Windows:\n${winSummary || "(none)"}`,
            `Previous Steps:\n${histSummary}`,
            "Respond with ONLY JSON:"
          ].join("\n\n");

          const modelReply = await askPlannerModel(plannerPrompt, cap.dataUrl).catch(() => null);
          if (modelReply?.text) {
            const parsed = parseActionJson(modelReply.text);
            if (parsed && parsed.action) {
              plan = { ...parsed, planner: modelReply.planner || "🧠 FlashCUA Vision AI" };
            }
          }
        }

        if (!plan) {
          plan = deterministicDesktopPlan(goal, history, cap);
        }
        if (aborted) break;

        if (!plan || !plan.action) {
          log("🖥️ Tier 3 FlashCUA", "⚠️ Could not determine the next desktop action. Enable a Vision/Qwen model in Higher AI (e.g. **Qwen2.5-VL 3B** or **SmolVLM2 2.2B**) or give a direct command like `/desktop open notepad` or `/desktop list files`.");
          break;
        }

        if (plan.action === "done") {
          log("🖥️ Tier 3 FlashCUA", `✅ **Desktop Goal Complete** (${plan.planner || "FlashCUA"}):\n\n${plan.summary || "Finished!"}`);
          break;
        }

        updateEmergencyBar(`🖥️ Step ${step}/${maxSteps} • Waiting for your approval (${plan.action.toUpperCase()})…`);
        const { decision } = await showConfirmModal(step, maxSteps, plan, cap);
        if (aborted || decision === "stop") break;
        if (decision === "skip") {
          history.push({ action: plan.action, summary: "Skipped by user" });
          log("🖥️ Tier 3 FlashCUA", `⏭️ Skipped Step ${step} (${plan.action})`);
          continue;
        }

        updateEmergencyBar(`🖥️ Step ${step}/${maxSteps} • Executing ${plan.action.toUpperCase()} on Windows…`);
        let execRes = null;
        if (plan.action === "fs_list") {
          execRes = await listAllowedDesktopFolder(plan.folder || null);
          if (execRes?.ok) {
            const listStr = (execRes.entries || []).slice(0, 20).map((e) => `- ${e.type === "dir" ? "📁" : "📄"} \`${e.name}\``).join("\n");
            log("📂 Tier 3 Allowed Folder", `**${execRes.folder}**\n${listStr || "*(empty folder)*"}`);
            history.push({ action: "fs_list", summary: `Listed ${execRes.entries?.length || 0} item(s)` });
          }
        } else {
          execRes = await executeDesktopBridgeAction(plan);
          if (execRes?.ok) {
            history.push({ action: plan.action, summary: execRes.summary || plan.action });
            log("🖥️ Tier 3 FlashCUA", `✅ **Step ${step}:** ${execRes.summary || plan.action}`);
          }
        }

        if (!execRes?.ok) {
          log("🖥️ Tier 3 FlashCUA", `⚠️ **Step ${step} failed:** ${execRes?.error || "Bridge error"}`);
          break;
        }

        await new Promise((r) => setTimeout(r, 900));
      }
    } finally {
      running = false;
      removeUi();
    }
  }

  return {
    checkHealth: checkTier3Health,
    openConnectionDrawer,
    runDesktopGoal,
    emergencyStop,
    listNativeModels: listTier3NativeAIModels,
    askNativeAI: askTier3NativeAI,
    isRunning: () => running,
    getLastHealth: () => lastHealth,
  };
}
