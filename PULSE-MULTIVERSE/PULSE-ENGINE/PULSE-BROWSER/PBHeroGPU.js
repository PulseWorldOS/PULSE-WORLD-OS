// ============================================================================
//  PBHeroGPU.js — HeroGPU / ZeroGPU Offscreen Earner Controller
//  Merged cleanly into PBHigherAI.html (single MV3 Offscreen Document —
//  never creates a conflicting second offscreen page!).
//
//  Features:
//   - Zero memory/CPU overhead when in standby or no edgeOperatorKey is set
//   - Built-in RAM/GPU safety guardrails (memoryBudgetFraction: 0.25,
//     maxMemoryBudgetMb: 512) so it never competes with Higher AI WebLLM
//   - Live status, toggle, and operator key management via chrome.runtime
//     messages (PB_HEROGPU_STATUS, PB_HEROGPU_TOGGLE, PB_HEROGPU_SET_KEY)
// ============================================================================

const STORAGE_KEY_ENABLED = "pwHeroGpuEnabled";
const STORAGE_KEY_OPKEY = "pwHeroGpuOperatorKey";
const STORAGE_KEY_BUDGET_MB = "pwHeroGpuMaxMemoryMb";

const heroState = {
  sdkVersion: "0.6.1+e3bcd17",
  mergedInOffscreen: true,
  enabled: false,
  hasOperatorKey: false,
  keyPreview: "",
  status: "standby_no_key", // standby_no_key | disabled | starting | running | paused_for_ai | error
  maxMemoryBudgetMb: 512,
  lastEvent: null,
  lastError: null,
  startedAt: null,
  updatedAt: new Date().toISOString(),
};

let sdkModule = null;
let sdkController = null;
let isStarting = false;

function isOffscreenContext() {
  try {
    return typeof window !== "undefined" && window.top === window && location.protocol === "chrome-extension:";
  } catch (_) {
    return false;
  }
}

function maskKey(key) {
  const s = String(key || "").trim();
  if (!s || s === "zgsk_X4e499h04AWUMBfeiBd__3m4fODyhYnnAGuhZvJqPhg") return "";
  if (s.length <= 8) return "****";
  return `${s.slice(0, 4)}...${s.slice(-4)}`;
}

function isValidOperatorKey(key) {
  const s = String(key || "").trim();
  return Boolean(s && s.length >= 8 && !/REPLACE_WITH|YOUR_OPERATOR_KEY/i.test(s));
}

function updateHeroState(patch) {
  Object.assign(heroState, patch, { updatedAt: new Date().toISOString() });
  try {
    chrome.runtime.sendMessage({ type: "PB_HEROGPU_STATE_PUSH", state: { ...heroState } }, () => {
      void chrome.runtime.lastError;
    });
  } catch (_) {}
}

async function readSavedHeroConfig() {
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const store = await chrome.storage.local.get([STORAGE_KEY_ENABLED, STORAGE_KEY_OPKEY, STORAGE_KEY_BUDGET_MB]);
      return {
        enabled: store[STORAGE_KEY_ENABLED] === true,
        operatorKey: String(store[STORAGE_KEY_OPKEY] || "").trim(),
        maxMemoryBudgetMb: Number(store[STORAGE_KEY_BUDGET_MB]) || 512,
      };
    }
  } catch (_) {}
  return { enabled: false, operatorKey: "", maxMemoryBudgetMb: 512 };
}

async function stopHeroGpu(reason = "disabled") {
  try {
    if (sdkController && typeof sdkController.shutdown === "function") {
      await sdkController.shutdown();
    } else if (sdkController && typeof sdkController.stop === "function") {
      await sdkController.stop();
    } else if (sdkController && typeof sdkController.dispose === "function") {
      await sdkController.dispose();
    }
  } catch (err) {
    console.warn("[PBHeroGPU] Stop warning:", err?.message || err);
  } finally {
    sdkController = null;
    isStarting = false;
  }
  updateHeroState({
    status: reason === "paused_for_ai" ? "paused_for_ai" : (heroState.hasOperatorKey ? "disabled" : "standby_no_key"),
    lastEvent: `stopped:${reason}`,
  });
}

async function startHeroGpu(operatorKey, maxMemoryBudgetMb = 512) {
  if (!isOffscreenContext()) {
    return { ok: false, error: "HeroGPU runs strictly inside the hidden MV3 Offscreen Document (PBHigherAI.html)." };
  }
  if (!isValidOperatorKey(operatorKey)) {
    updateHeroState({
      hasOperatorKey: false,
      keyPreview: "",
      status: "standby_no_key",
      lastError: null,
      lastEvent: "awaiting_operator_key",
    });
    return { ok: true, status: "standby_no_key", note: "Add your HeroGPU edgeOperatorKey to activate background earning." };
  }
  if (isStarting || sdkController) {
    return { ok: true, status: heroState.status, alreadyRunning: true };
  }

  isStarting = true;
  updateHeroState({
    enabled: true,
    hasOperatorKey: true,
    keyPreview: maskKey(operatorKey),
    maxMemoryBudgetMb,
    status: "starting",
    lastError: null,
    lastEvent: "sdk_init_starting",
  });

  try {
    if (!sdkModule) {
      sdkModule = await import("./vendor/zerogpu/zerogpu-offscreen.js");
    }
    const initFn = sdkModule.initZeroGpuOffscreen || sdkModule.initHeroGpuOffscreen || sdkModule.default;
    if (typeof initFn !== "function") {
      throw new Error("HeroGPU SDK initZeroGpuOffscreen export not found.");
    }

    const budgetMb = Math.min(Math.max(Number(maxMemoryBudgetMb) || 512, 256), 2048);
    sdkController = await initFn({
      edgeOperatorKey: operatorKey,
      enableConsoleLogs: false,
      memoryBudgetFraction: 0.25,
      maxMemoryBudgetMb: budgetMb,
      maxCachedModels: 2,
    });

    updateHeroState({
      status: "running",
      startedAt: new Date().toISOString(),
      lastError: null,
      lastEvent: "sdk_running_with_guardrails",
    });
    return { ok: true, status: "running" };
  } catch (err) {
    const msg = err?.message || String(err);
    sdkController = null;
    updateHeroState({
      status: "error",
      lastError: msg,
      lastEvent: "sdk_init_failed",
    });
    return { ok: false, error: msg };
  } finally {
    isStarting = false;
  }
}

// Listen for HeroGPU control messages inside the single PBHigherAI.html offscreen host
if (isOffscreenContext() && typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || msg.target !== "pb-offscreen-herogpu") return false;
    (async () => {
      try {
        if (msg.op === "status") {
          const cfg = await readSavedHeroConfig();
          heroState.enabled = cfg.enabled;
          heroState.hasOperatorKey = isValidOperatorKey(cfg.operatorKey);
          heroState.keyPreview = maskKey(cfg.operatorKey);
          heroState.maxMemoryBudgetMb = cfg.maxMemoryBudgetMb;
          if (!heroState.hasOperatorKey && heroState.status !== "running") {
            heroState.status = "standby_no_key";
          }
          sendResponse({ ok: true, state: { ...heroState } });
          return;
        }
        if (msg.op === "set_key") {
          const cleanKey = String(msg.operatorKey || "").trim();
          const maxMb = Number(msg.maxMemoryBudgetMb) || heroState.maxMemoryBudgetMb || 512;
          const enableNow = msg.enable !== false && isValidOperatorKey(cleanKey);
          await chrome.storage.local.set({
            [STORAGE_KEY_OPKEY]: cleanKey,
            [STORAGE_KEY_BUDGET_MB]: maxMb,
            [STORAGE_KEY_ENABLED]: enableNow,
          });
          await stopHeroGpu("reconfiguring");
          if (enableNow) {
            const res = await startHeroGpu(cleanKey, maxMb);
            sendResponse({ ...res, state: { ...heroState } });
          } else {
            updateHeroState({
              enabled: false,
              hasOperatorKey: isValidOperatorKey(cleanKey),
              keyPreview: maskKey(cleanKey),
              maxMemoryBudgetMb: maxMb,
              status: isValidOperatorKey(cleanKey) ? "disabled" : "standby_no_key",
            });
            sendResponse({ ok: true, state: { ...heroState } });
          }
          return;
        }
        if (msg.op === "toggle") {
          const wantOn = Boolean(msg.enabled);
          const cfg = await readSavedHeroConfig();
          const maxMb = Number(msg.maxMemoryBudgetMb) || cfg.maxMemoryBudgetMb || 512;
          await chrome.storage.local.set({ [STORAGE_KEY_ENABLED]: wantOn, [STORAGE_KEY_BUDGET_MB]: maxMb });
          if (wantOn) {
            const res = await startHeroGpu(cfg.operatorKey, maxMb);
            sendResponse({ ...res, state: { ...heroState } });
          } else {
            await stopHeroGpu("disabled");
            updateHeroState({ enabled: false });
            sendResponse({ ok: true, state: { ...heroState } });
          }
          return;
        }
        if (msg.op === "pause_for_ai") {
          if (sdkController) await stopHeroGpu("paused_for_ai");
          sendResponse({ ok: true, state: { ...heroState } });
          return;
        }
        sendResponse({ ok: false, error: "Unknown HeroGPU op: " + msg.op });
      } catch (err) {
        sendResponse({ ok: false, error: err?.message || String(err), state: { ...heroState } });
      }
    })();
    return true;
  });

  // Boot lazily ONLY if the user already saved a real operator key AND turned HeroGPU on
  setTimeout(async () => {
    const cfg = await readSavedHeroConfig();
    updateHeroState({
      enabled: cfg.enabled,
      hasOperatorKey: isValidOperatorKey(cfg.operatorKey),
      keyPreview: maskKey(cfg.operatorKey),
      maxMemoryBudgetMb: cfg.maxMemoryBudgetMb,
      status: isValidOperatorKey(cfg.operatorKey) ? (cfg.enabled ? "starting" : "disabled") : "standby_no_key",
    });
    if (cfg.enabled && isValidOperatorKey(cfg.operatorKey)) {
      startHeroGpu(cfg.operatorKey, cfg.maxMemoryBudgetMb).catch(() => {});
    }
  }, 4500);
}

// Expose global reference for offscreen debugging
if (typeof globalThis !== "undefined") {
  globalThis.PulseHeroGPUOffscreen = { getState: () => ({ ...heroState }), startHeroGpu, stopHeroGpu };
}
