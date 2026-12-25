// ============================================================================
//  PBHeroGPU.js — HeroGPU / ZeroGPU Offscreen Earner Controller
//  Merged cleanly into PBHigherAI.html (single MV3 Offscreen Document —
//  never creates a conflicting second offscreen page!).
//
//  Features:
//   - Zero memory/CPU overhead when in standby or no edgeOperatorKey is set
//   - Built-in RAM/GPU safety guardrails (memoryBudgetFraction: 0.25,
//     clamped maxMemoryBudgetMb: 256–4096) so it never competes with Higher AI
//   - Safe budget & error normalization (eliminates `[object Object]` bugs)
//   - Epoch-guarded async transitions (prevents stale start/stop races)
//   - Live status, toggle, budget, and operator key management via chrome.runtime
// ============================================================================

const DEFAULT_BUDGET_MB = 2512;
const MIN_BUDGET_MB = 256;
const MAX_BUDGET_MB = 4096;
const MEMORY_BUDGET_FRACTION = 0.25;
const START_TIMEOUT_MS = 8 * 60 * 1000;

function parseBudgetMb(raw, fallback = DEFAULT_BUDGET_MB) {
  let candidate = raw;
  if (candidate && typeof candidate === "object") {
    candidate =
      candidate.maxMemoryBudgetMb ??
      candidate.value ??
      candidate.mb ??
      candidate.max ??
      candidate.budget;
  }
  if (typeof candidate === "string") {
    const cleaned = candidate.replace(/[^\d.]/g, "");
    candidate = cleaned ? Number(cleaned) : NaN;
  } else {
    candidate = Number(candidate);
  }
  if (!Number.isFinite(candidate) || candidate <= 0) {
    candidate = Number.isFinite(Number(fallback)) ? Number(fallback) : DEFAULT_BUDGET_MB;
  }
  return Math.round(Math.min(Math.max(candidate, MIN_BUDGET_MB), MAX_BUDGET_MB));
}

function formatErr(err) {
  if (!err) return "Unknown HeroGPU error";
  if (typeof err === "string") return err;
  if (typeof err.message === "string" && err.message.trim()) return err.message;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

const heroState = {
  sdkVersion: "0.6.1+e3bcd17",
  mergedInOffscreen: true,
  enabled: false,
  hasOperatorKey: false,
  keyPreview: "",
  status: "standby_no_key", // standby_no_key | disabled | starting | running | paused_for_ai | error
  maxMemoryBudgetMb: DEFAULT_BUDGET_MB,
  memoryBudgetFraction: MEMORY_BUDGET_FRACTION,
  activeModelId: null,
  contributionState: null,
  deviceId: null,
  lastEvent: null,
  lastError: null,
  startedAt: null,
  startingSince: null,
  updatedAt: new Date().toISOString(),
};

let sdkModule = null;
let sdkController = null;
let isStarting = false;
let runEpoch = 0; // Incremented on stop/reconfigure to invalidate in-flight starts

function isOffscreenContext() {
  try {
    return (
      typeof window !== "undefined" &&
      window.top === window &&
      location.protocol === "chrome-extension:"
    );
  } catch (_) {
    return false;
  }
}

function maskKey(key) {
  const s = String(key || "").trim();
  if (!s || /REPLACE_WITH|YOUR_OPERATOR_KEY/i.test(s)) return "";
  if (s.length <= 8) return "****";
  return `${s.slice(0, 4)}...${s.slice(-4)}`;
}

function isValidOperatorKey(key) {
  const s = String(key || "").trim();
  return Boolean(s && s.length >= 8 && !/REPLACE_WITH|YOUR_OPERATOR_KEY/i.test(s));
}

function updateHeroState(patch) {
  const safePatch = { ...patch };
  if (safePatch.maxMemoryBudgetMb !== undefined) {
    safePatch.maxMemoryBudgetMb = parseBudgetMb(
      safePatch.maxMemoryBudgetMb,
      heroState.maxMemoryBudgetMb
    );
  }
  if (safePatch.lastError != null && typeof safePatch.lastError !== "string") {
    safePatch.lastError = formatErr(safePatch.lastError);
  }
  Object.assign(heroState, safePatch, { updatedAt: new Date().toISOString() });
  try {
    chrome.runtime.sendMessage(
      { type: "PB_HEROGPU_STATE_PUSH", state: { ...heroState } },
      () => {
        void chrome.runtime.lastError;
      }
    );
  } catch (_) {}
}

// Chrome MV3 Offscreen Documents ONLY have chrome.runtime (NOT chrome.storage!).
// All persistence lives in PBCompanion.js (Service Worker).
let activeConfig = {
  enabled: false,
  operatorKey: "",
  maxMemoryBudgetMb: DEFAULT_BUDGET_MB,
};

function normalizeConfig(raw = {}, fallback = activeConfig) {
  return {
    enabled: raw.enabled !== undefined ? Boolean(raw.enabled) : Boolean(fallback.enabled),
    operatorKey:
      raw.operatorKey !== undefined
        ? String(raw.operatorKey || "").trim()
        : String(fallback.operatorKey || "").trim(),
    maxMemoryBudgetMb: parseBudgetMb(raw.maxMemoryBudgetMb, fallback.maxMemoryBudgetMb),
  };
}

function syncLiveSdkTelemetry() {
  try {
    const liveSdk =
      typeof sdkModule?.getHeroGpuSdk === "function" ? sdkModule.getHeroGpuSdk() : null;
    if (liveSdk) {
      heroState.activeModelId = liveSdk.activeModelId || heroState.activeModelId || null;
      heroState.contributionState =
        liveSdk.contributionState || heroState.contributionState || null;
      heroState.deviceId = liveSdk.deviceId || heroState.deviceId || null;
    }
    return liveSdk;
  } catch (_) {
    return null;
  }
}

async function readSavedHeroConfig() {
  if (isValidOperatorKey(activeConfig.operatorKey)) {
    return { ...activeConfig };
  }
  try {
    const res = await new Promise((resolve) => {
      if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
        resolve(null);
        return;
      }
      chrome.runtime.sendMessage({ type: "PB_HEROGPU_GET_CONFIG" }, (r) => {
        if (chrome.runtime.lastError) resolve(null);
        else resolve(r || null);
      });
    });
    if (res && res.ok) {
      activeConfig = normalizeConfig(res, activeConfig);
      return { ...activeConfig };
    }
  } catch (_) {}
  return { ...activeConfig };
}

async function stopHeroGpu(reason = "disabled") {
  runEpoch += 1; // Cancel any in-flight startHeroGpu
  try {
    if (sdkController && typeof sdkController.shutdown === "function") {
      await sdkController.shutdown();
    } else if (sdkController && typeof sdkController.stop === "function") {
      await sdkController.stop();
    } else if (sdkController && typeof sdkController.dispose === "function") {
      await sdkController.dispose();
    }
  } catch (err) {
    console.warn("[PBHeroGPU] Stop warning:", formatErr(err));
  } finally {
    sdkController = null;
    isStarting = false;
  }
  updateHeroState({
    status:
      reason === "paused_for_ai"
        ? "paused_for_ai"
        : heroState.hasOperatorKey
          ? "disabled"
          : "standby_no_key",
    startingSince: null,
    startedAt: null,
    lastEvent: `stopped:${reason}`,
  });
}

async function startHeroGpu(operatorKey, maxMemoryBudgetMb = DEFAULT_BUDGET_MB) {
  if (!isOffscreenContext()) {
    return {
      ok: false,
      error: "HeroGPU runs strictly inside the hidden MV3 Offscreen Document (PBHigherAI.html).",
    };
  }

  const cleanKey = String(operatorKey || "").trim();
  const budgetMb = parseBudgetMb(maxMemoryBudgetMb, heroState.maxMemoryBudgetMb);

  if (!isValidOperatorKey(cleanKey)) {
    updateHeroState({
      hasOperatorKey: false,
      keyPreview: "",
      maxMemoryBudgetMb: budgetMb,
      status: "standby_no_key",
      lastError: null,
      lastEvent: "awaiting_operator_key",
    });
    return {
      ok: true,
      status: "standby_no_key",
      note: "Add your HeroGPU edgeOperatorKey to activate background earning.",
    };
  }

  if (sdkController) {
    syncLiveSdkTelemetry();
    if (heroState.status !== "running") {
      updateHeroState({
        status: "running",
        maxMemoryBudgetMb: budgetMb,
        lastError: null,
        lastEvent: "sdk_already_running",
      });
    }
    return { ok: true, status: "running", alreadyRunning: true };
  }

  if (isStarting) {
    return { ok: true, status: heroState.status, alreadyRunning: true };
  }

  const myEpoch = ++runEpoch;
  isStarting = true;
  const startingSince = new Date().toISOString();

  updateHeroState({
    enabled: true,
    hasOperatorKey: true,
    keyPreview: maskKey(cleanKey),
    maxMemoryBudgetMb: budgetMb,
    status: "starting",
    startingSince,
    lastError: null,
    lastEvent: "sdk_init_starting",
  });

  let progressTimer = null;
  let timeoutId = null;
  const timeoutPromise = new Promise((_, reject) => {
    timeoutId = setTimeout(
      () =>
        reject(
          new Error(
            "HeroGPU SDK start timed out after 8 minutes (model download or network blocked). Press Start to retry."
          )
        ),
      START_TIMEOUT_MS
    );
  });

  progressTimer = setInterval(() => {
    if (myEpoch === runEpoch && heroState.status === "starting") {
      const mins = Math.max(1, Math.round((Date.now() - Date.parse(startingSince)) / 60000));
      updateHeroState({ lastEvent: `sdk_init_waiting_${mins}m` });
    }
  }, 30000);

  try {
    if (!sdkModule) {
      sdkModule = await import("./vendor/zerogpu/zerogpu-offscreen.js");
    }
    if (myEpoch !== runEpoch) return { ok: true, status: heroState.status, cancelled: true };

    const initFn =
      sdkModule.initZeroGpuOffscreen || sdkModule.initHeroGpuOffscreen || sdkModule.default;
    if (typeof initFn !== "function") {
      throw new Error("HeroGPU SDK initZeroGpuOffscreen export not found.");
    }

    const initResult = await Promise.race([
      initFn({
        edgeOperatorKey: cleanKey,
        enableConsoleLogs: false,
        memoryBudgetFraction: MEMORY_BUDGET_FRACTION,
        maxMemoryBudgetMb: budgetMb,
        maxCachedModels: 2,
      }),
      timeoutPromise,
    ]);

    if (myEpoch !== runEpoch) {
      // Stale start finished after stop/pause was called — shut it down immediately
      const stray = initResult || syncLiveSdkTelemetry();
      if (stray?.shutdown) await stray.shutdown().catch(() => {});
      else if (stray?.stop) await stray.stop().catch(() => {});
      return { ok: true, status: heroState.status, cancelled: true };
    }

    const liveSdk = syncLiveSdkTelemetry();
    sdkController = initResult || liveSdk || { active: true };

    updateHeroState({
      status: "running",
      startedAt: new Date().toISOString(),
      startingSince: null,
      maxMemoryBudgetMb: budgetMb,
      activeModelId: liveSdk?.activeModelId || null,
      contributionState: liveSdk?.contributionState || "connected",
      deviceId: liveSdk?.deviceId || null,
      lastError: null,
      lastEvent: "sdk_running_with_guardrails",
    });
    return { ok: true, status: "running" };
  } catch (err) {
    if (myEpoch !== runEpoch) return { ok: true, status: heroState.status, cancelled: true };
    const msg = formatErr(err);
    sdkController = null;
    updateHeroState({
      status: "error",
      startingSince: null,
      lastError: msg,
      lastEvent: "sdk_init_failed",
    });
    return { ok: false, error: msg };
  } finally {
    if (progressTimer) clearInterval(progressTimer);
    if (timeoutId) clearTimeout(timeoutId);
    if (myEpoch === runEpoch) isStarting = false;
  }
}

// Listen for HeroGPU control messages inside the single PBHigherAI.html offscreen host
if (isOffscreenContext() && typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || msg.target !== "pb-offscreen-herogpu") return false;
    (async () => {
      try {
        if (msg.op === "status") {
          const cfg =
            msg.operatorKey !== undefined
              ? normalizeConfig(msg, activeConfig)
              : await readSavedHeroConfig();
          activeConfig = { ...cfg };
          heroState.enabled = cfg.enabled;
          heroState.hasOperatorKey = isValidOperatorKey(cfg.operatorKey);
          heroState.keyPreview = maskKey(cfg.operatorKey);
          heroState.maxMemoryBudgetMb = cfg.maxMemoryBudgetMb;
          syncLiveSdkTelemetry();

          if (sdkController && heroState.status !== "paused_for_ai") {
            heroState.status = "running";
          } else if (!heroState.hasOperatorKey && heroState.status !== "running") {
            heroState.status = "standby_no_key";
          } else if (
            heroState.hasOperatorKey &&
            heroState.enabled &&
            !sdkController &&
            !isStarting &&
            heroState.status !== "paused_for_ai"
          ) {
            startHeroGpu(cfg.operatorKey, cfg.maxMemoryBudgetMb).catch(() => {});
          }
          sendResponse({ ok: true, state: { ...heroState } });
          return;
        }

        if (msg.op === "set_key") {
          const cleanKey = String(msg.operatorKey || "").trim();
          const maxMb = parseBudgetMb(msg.maxMemoryBudgetMb, heroState.maxMemoryBudgetMb);
          const enableNow = msg.enable !== false && isValidOperatorKey(cleanKey);
          activeConfig = { enabled: enableNow, operatorKey: cleanKey, maxMemoryBudgetMb: maxMb };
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
          const baseCfg =
            msg.operatorKey !== undefined
              ? normalizeConfig({ ...msg, enabled: wantOn }, activeConfig)
              : await readSavedHeroConfig();
          const maxMb = parseBudgetMb(msg.maxMemoryBudgetMb, baseCfg.maxMemoryBudgetMb);
          activeConfig = { enabled: wantOn, operatorKey: baseCfg.operatorKey, maxMemoryBudgetMb: maxMb };
          if (wantOn) {
            const res = await startHeroGpu(baseCfg.operatorKey, maxMb);
            sendResponse({ ...res, state: { ...heroState } });
          } else {
            await stopHeroGpu("disabled");
            updateHeroState({ enabled: false, maxMemoryBudgetMb: maxMb });
            sendResponse({ ok: true, state: { ...heroState } });
          }
          return;
        }

        if (msg.op === "pause_for_ai") {
          if (sdkController || isStarting) await stopHeroGpu("paused_for_ai");
          sendResponse({ ok: true, state: { ...heroState } });
          return;
        }

        sendResponse({ ok: false, error: "Unknown HeroGPU op: " + String(msg.op) });
      } catch (err) {
        sendResponse({ ok: false, error: formatErr(err), state: { ...heroState } });
      }
    })();
    return true;
  });

  // Lazy boot only if enabled and a real operator key is already saved
  setTimeout(async () => {
    if (
      sdkController ||
      isStarting ||
      heroState.status === "running" ||
      heroState.status === "paused_for_ai"
    ) {
      return;
    }
    const cfg = await readSavedHeroConfig();
    if (
      sdkController ||
      isStarting ||
      heroState.status === "running" ||
      heroState.status === "paused_for_ai"
    ) {
      return;
    }
    updateHeroState({
      enabled: cfg.enabled,
      hasOperatorKey: isValidOperatorKey(cfg.operatorKey),
      keyPreview: maskKey(cfg.operatorKey),
      maxMemoryBudgetMb: cfg.maxMemoryBudgetMb,
      status: isValidOperatorKey(cfg.operatorKey)
        ? cfg.enabled
          ? "starting"
          : "disabled"
        : "standby_no_key",
    });
    if (cfg.enabled && isValidOperatorKey(cfg.operatorKey)) {
      startHeroGpu(cfg.operatorKey, cfg.maxMemoryBudgetMb).catch(() => {});
    }
  }, 4500);
}

// Expose global reference for offscreen debugging
if (typeof globalThis !== "undefined") {
  globalThis.PulseHeroGPUOffscreen = {
    getState: () => ({ ...heroState }),
    startHeroGpu,
    stopHeroGpu,
    parseBudgetMb,
  };
}