
import "./PULSE-MULTIVERSAL-TOUCH.js";
import "./PULSE-UNIVERSAL-TOUCH/PULSE-UNIVERSAL-TOUCH-GATE.js";

import "./_CREATION_BARRIER/PULSE-BOOT-BARRIER.js";
import "./_CREATION_BARRIER/PULSE-BOOT-WORLD.js";

import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/PULSE-WORLD-STRANDED-DNA.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/3RDPARTY/PULSE-WORLD-OPTIMIZE.js";

import "./_PROOF/PULSE-PROOF.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-BAND/PULSE-BAND.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/PULSE-AI-ORGANISM.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-OS/PulseOS-v30.js";
import {
  HIGHER_MODELS,
  HIGHER_DEFAULT_KEY,
  HIGHER_MAX_TOKENS,
  detectGPUCapacity as detectSharedGPUCapacity,
  pickModelForGPU,
  resolveModelIdForGPU,
  getF32FallbackModelId,
  serializeModelsList,
  buildOvermindMessages,
} from "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/OVERMIND-PRIMES/PBHigherModels.js";

console.groupCollapsed(
  "%c[PULSEWORLD::OS] Importing PulseOSWorld.js...",
  "color:#00FFCC; font-weight:bold; font-family:monospace;"
);

console.log("🌐 Import Source:", import.meta.url);


// ============================================================================
// HIGHER AI (WebLLM) — Phase 2
//  • ONE shared engine (created once, reused for every prompt)
//  • Requests run one at a time (queue), each with an id
//  • The finished reply is PUSHED to the open PulseBrowser page (PB_HIGHER_REPLY)
//    instead of only being logged. If no page is open it is kept in
//    HigherIntellect and delivered on the next PB_GATHER_ORDERS poll (once).
//  • ON-DEMAND: engine only loads when the user enables it (PB_HIGHER_ENABLE)
//  • GPU CHECK: detects VRAM and picks the right model size automatically
//  • MODEL REGISTRY: Qwen default, Llama available, easy to add more
// ============================================================================

// ---- State & Shared Config (imported from PBHigherModels.js) ---------------
let higherEnginePromise = null;
let higherEngineInstance = null;
let higherEngineReady = false;
let higherEngineLoading = false;
let higherEngineError = null;
let higherLastProgress = null;
let higherEngineEpoch = 0;
let higherQueue = Promise.resolve();
let higherReqCounter = 0;
let HigherIntellect = null;
let HigherIntellectId = null;
let HigherIntellectPrompt = null;
let higherEnabled = false;
let higherUserDisabled = false;
let higherActiveModelKey = null;
let higherGpuInfo = null;
let higherOffscreenCreating = null;


async function detectGPUCapacity(forceRefresh = false) {
  if (higherGpuInfo && !forceRefresh) return higherGpuInfo;
  higherGpuInfo = await detectSharedGPUCapacity();
  return higherGpuInfo;
}

async function ensureHigherOffscreen() {
  if (typeof chrome === "undefined" || !chrome.offscreen || !chrome.offscreen.createDocument) {
    return false;
  }
  try {
    if (typeof chrome.runtime.getContexts === "function") {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: ["OFFSCREEN_DOCUMENT"],
        documentUrls: [chrome.runtime.getURL("PBHigherAI.html")],
      });
      if (contexts && contexts.length > 0) return true;
    }
    if (!higherOffscreenCreating) {
      const reasons = [chrome.offscreen.Reason?.WORKERS || "WORKERS"];
      higherOffscreenCreating = chrome.offscreen.createDocument({
        url: "PBHigherAI.html",
        reasons,
        justification: "Run local WebLLM AI (OvermindPrimes) in an isolated Web Worker without blocking or restarting the service worker.",
      }).catch((err) => {
        if (!/Only a single offscreen|already exists/i.test(String(err?.message || err))) {
          throw err;
        }
      }).finally(() => {
        higherOffscreenCreating = null;
      });
    }
    await higherOffscreenCreating;
    return true;
  } catch (err) {
    console.warn("🧠 Offscreen AI host unavailable, using SW fallback:", err);
    return false;
  }
}

async function sendToOffscreenAI(op, payload = {}) {
  const readyHost = await ensureHigherOffscreen();
  if (!readyHost) return null;
  let lastErr = "";
  for (let attempt = 0; attempt < 40; attempt++) {
    const result = await new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage({ target: "pb-offscreen-ai", op, ...payload }, (res) => {
          const errMsg = chrome.runtime.lastError?.message || "";
          if (errMsg) {
            lastErr = errMsg;
            resolve({ __retryable: /Receiving end does not exist|Could not establish connection/i.test(errMsg) });
            return;
          }
          resolve({ __res: res || null });
        });
      } catch (e) {
        lastErr = String(e?.message || e);
        resolve({ __res: null });
      }
    });
    if (result && result.__retryable) {
      await new Promise((r) => setTimeout(r, 80));
      continue;
    }
    const resObj = result ? result.__res : null;
    if (!resObj) {
      console.warn(`🧠 Offscreen RPC '${op}' returned empty (lastError: ${lastErr || "none"})`);
    } else if (!resObj.ok) {
      console.warn(`🧠 Offscreen RPC '${op}' returned error:`, resObj.error || resObj);
    }
    return resObj;
  }
  console.warn(`🧠 Offscreen RPC '${op}' exhausted retries (lastError: ${lastErr})`);
  return null;
}

function broadcastHigherProgress(progress) {
  higherLastProgress = progress;
  try {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_PROGRESS", ...progress }, () => {
      if (chrome.runtime.lastError) return;
    });
  } catch (_) {}
}

async function unloadSWEngine() {
  const prev = higherEngineInstance;
  higherEngineInstance = null;
  higherEnginePromise = null;
  higherEngineReady = false;
  higherEngineLoading = false;
  if (prev) {
    try { if (typeof prev.interruptGenerate === "function") prev.interruptGenerate(); } catch (_) {}
    try { if (typeof prev.unload === "function") await prev.unload(); } catch (_) {}
  }
}

// ---- SW Fallback Engine Creation (used only if chrome.offscreen is unavailable) ----
function getHigherEngine() {
  if (!higherEnginePromise) {
    const modelKey = higherActiveModelKey || HIGHER_DEFAULT_KEY;
    const entry = HIGHER_MODELS[modelKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
    const myEpoch = ++higherEngineEpoch;
    higherEngineReady = false;
    higherEngineLoading = true;
    higherEngineError = null;
    console.log(`🧠 [SW Fallback] Loading AI model: ${entry.label} (${entry.id})`);
    broadcastHigherProgress({ stage: "loading", modelKey, modelLabel: entry.label, progress: 0, text: `Initializing ${entry.label}…` });

    higherEnginePromise = (async () => {
      await unloadSWEngine();
      const gpu = await detectGPUCapacity(false);
      let targetModelId = resolveModelIdForGPU(entry.id, gpu);
      const makeProgressCb = (initProgress) => {
        if (myEpoch !== higherEngineEpoch) return;
        broadcastHigherProgress({
          stage: "loading",
          modelKey,
          modelLabel: entry.label,
          progress: initProgress.progress ?? 0,
          text: initProgress.text || "Loading…",
          timeElapsed: initProgress.timeElapsed || 0,
        });
      };
      let engine;
      try {
        engine = await CreateMLCEngine(targetModelId, { initProgressCallback: makeProgressCb });
      } catch (firstErr) {
        const f32Fallback = getF32FallbackModelId(targetModelId);
        if (f32Fallback && f32Fallback !== targetModelId && /ShaderModule|shader-f16|compute stage|index_kernel/i.test(String(firstErr?.message || firstErr))) {
          engine = await CreateMLCEngine(f32Fallback, { initProgressCallback: makeProgressCb });
        } else {
          throw firstErr;
        }
      }
      if (myEpoch !== higherEngineEpoch) {
        try { await engine.unload(); } catch (_) {}
        throw new Error("Model switch cancelled this load");
      }
      higherEngineInstance = engine;
      higherEngineReady = true;
      higherEngineLoading = false;
      higherEngineError = null;
      broadcastHigherProgress({ stage: "ready", modelKey, modelLabel: entry.label, progress: 1, text: `${entry.label} Ready 🧠` });
      return engine;
    })().catch((err) => {
      if (myEpoch === higherEngineEpoch) {
        higherEnginePromise = null;
        higherEngineInstance = null;
        higherEngineReady = false;
        higherEngineLoading = false;
        higherEngineError = err && err.message ? err.message : String(err);
        broadcastHigherProgress({ stage: "error", modelKey, modelLabel: entry.label, text: "AI failed to load: " + higherEngineError });
      }
      throw err;
    });
  }
  return higherEnginePromise;
}

function deliverHigherReply(payload) {
  HigherIntellect = payload.text;
  HigherIntellectId = payload.id;
  HigherIntellectPrompt = payload.prompt || null;
  safeStorageSet({
    higherLastReply: {
      id: payload.id,
      prompt: payload.prompt || null,
      text: payload.text,
      error: Boolean(payload.error),
      ts: Date.now(),
    },
    higherPendingRequest: null,
  });
  try {
    chrome.runtime.sendMessage({ type: "PB_HIGHER_REPLY", ...payload }, (res) => {
      if (chrome.runtime.lastError) return;
      if (res && res.ok && HigherIntellectId === payload.id) {
        HigherIntellect = null;
        HigherIntellectId = null;
        HigherIntellectPrompt = null;
      }
    });
  } catch (e) {}
}

const higherInitStoragePromise = new Promise((resolve) => {
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const enabled = chrome.storage.local.get(["higherEnabled"]);
      const disabled = chrome.storage.local.get(["higherUserDisabled"]);
      const active = chrome.storage.local.get(["higherActiveModelKey"]);
      if (!chrome.runtime?.lastError && res) {
        if (enabled.higherEnabled) higherEnabled = true;
        if (disabled.higherUserDisabled) higherUserDisabled = true;
        if (active.higherActiveModelKey && HIGHER_MODELS[active.higherActiveModelKey]) {
          higherActiveModelKey = active.higherActiveModelKey;
        }
      }
      resolve();
    } else {
      // Prevents the promise from hanging if running on a normal web page or offscreen doc
      resolve();
    }
  } catch (ex) {
    // Prevents the promise from hanging if running on a normal web page or offscreen doc
    resolve();
  }
});

async function callHigherAI(MyLowerIntellect, explicitId) {
  await higherInitStoragePromise;
  const id = explicitId || (++higherReqCounter);
  if (!higherEnabled) {
    deliverHigherReply({
      id,
      prompt: MyLowerIntellect || null,
      text: "⚠️ AI is not enabled yet. Click the Enable button to download and start the model first.",
      error: true,
    });
    return;
  }

  safeStorageSet({
    higherPendingRequest: {
      id,
      prompt: MyLowerIntellect || null,
      startedAt: Date.now(),
    },
  });

  // Prefer the dedicated Offscreen + Web Worker AI host (isolated from SW & Earner)
  const offscreenRes = await sendToOffscreenAI("ask", {
    promptId: id,
    prompt: MyLowerIntellect || null,
    hydrateState: {
      enabled: higherEnabled,
      userDisabled: higherUserDisabled,
      modelKey: higherActiveModelKey,
    },
  });
  if (offscreenRes && offscreenRes.ok) {
    return;
  }

  const run = higherQueue.then(() => runHigherAI(MyLowerIntellect, id));
  higherQueue = run.catch(() => {});
  return run;
}


// Keep Higher AI offscreen host persistently alive during active sessions
// so toggling back to Prime Nano on the front page never tears down Higher AI.
async function keepHigherOffscreenWarm(autoResume = false) {
  if (!higherEnabled || higherUserDisabled) return;
  try {
    await sendToOffscreenAI(autoResume ? "status" : "ping", {
      autoResume,
      hydrateState: {
        enabled: higherEnabled,
        userDisabled: higherUserDisabled,
        modelKey: higherActiveModelKey,
      },
    });
  } catch (_) {}
}

// Wake offscreen host once on SW boot if user had Higher AI enabled, then gentle keep-alive ping
higherInitStoragePromise.then(() => {
  if (higherEnabled && !higherUserDisabled) {
    keepHigherOffscreenWarm(true);
  }
});

setInterval(() => {
  // Wake offscreen host once on SW boot if user had Higher AI enabled, then gentle keep-alive ping
  higherInitStoragePromise.then(() => {
    if (higherEnabled && !higherUserDisabled) {
      keepHigherOffscreenWarm(true);
    }
  });
}, 45000);


async function runHigherAI(MyLowerIntellect, id) {
  try {
    const engine = await getHigherEngine();
    const modelKey = higherActiveModelKey || HIGHER_DEFAULT_KEY;
    const entry = HIGHER_MODELS[modelKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
    const messages = buildOvermindMessages(MyLowerIntellect, entry);
    const maxTokens = (entry.vramMinMB || 0) < 2500 ? 1024 : HIGHER_MAX_TOKENS;

    const asyncChunks = await engine.chat.completions.create({
      messages,
      max_tokens: maxTokens,
      temperature: 0.6,
      top_p: 0.9,
      repetition_penalty: 1.1,
      stream: true,
    });

    let rawText = "";
    let lastEmitAt = 0;
    for await (const chunk of asyncChunks) {
      const delta = chunk?.choices?.[0]?.delta?.content || "";
      if (delta) {
        rawText += delta;
        const nowTs = Date.now();
        if (nowTs - lastEmitAt >= 120) {
          lastEmitAt = nowTs;
          if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
            chrome.runtime.sendMessage({
              type: "PB_HIGHER_STREAM",
              id,
              modelKey,
              modelLabel: entry.label,
              phase: "generating",
              text: rawText,
            }, () => { void chrome.runtime.lastError; });
          }
        }
      }
    }

    const clean = rawText.trim();
    console.log("🧠 AI Overmind 🧠: ", clean);
    deliverHigherReply({
      id,
      prompt: MyLowerIntellect || null,
      text: clean || "⚠️ Model finished without output tokens — please try sending again.",
      error: !clean,
    });
  } catch (err) {
    console.error("🧠 AI Overmind error:", err);
    const msgErr = err && err.message ? err.message : String(err);
    if (/device|lost|disposed|not loaded/i.test(msgErr)) {
      higherEnginePromise = null;
      higherEngineInstance = null;
      higherEngineReady = false;
    }
    deliverHigherReply({
      id,
      prompt: MyLowerIntellect || null,
      text: "⚠️ AI Overmind could not answer: " + msgErr,
      error: true,
    });
  }
}

// [Phase 2] REMOVED auto-start — model now loads only when user enables it
setTimeout(callHigherAI, 5000);

// ============================================================================
// ⭐ SERVICE WORKER BOOT — UPGRADED WITH TIMING + SIGNATURE
// ============================================================================
if (typeof navigator !== "undefined" && navigator.serviceWorker) {
  const swStart = performance.now();

  navigator.serviceWorker
    .register("./DriftCompanion.js", { updateViaCache: "none" })
    .then(reg => {
      console.log(
        "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] Service Worker Registered",
        "color:#00FF9C; font-weight:bold; font-family:monospace;"
      );

      console.log(
        "%c[PULSEWORLD::Speed] SW Registration Time:",
        "color:#00FFCC; font-family:monospace;",
        (performance.now() - swStart).toFixed(2) + "ms"
      );

      if (reg.waiting) {
        reg.waiting.postMessage({ type: "SKIP_WAITING" });
      }

      reg.addEventListener("updatefound", () => {
        const newSW = reg.installing;

        newSW.addEventListener("statechange", () => {
          if (newSW.state === "activated") {
            console.log(
              "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] SW → Activated Instantly!",
              "color:#00FF9C; font-weight:bold; font-family:monospace;"
            );

            navigator.serviceWorker.controller?.postMessage({
              type: "PULSE_WARM_BOOT",
              ts: Date.now()
            });

            navigator.serviceWorker.controller?.postMessage({
              type: "PULSE_PREFETCH",
              urls: [
                "/PulseWorldReality.txt",
                "/PULSE-ENGINE-BLOCK.txt",
                "/PulseWorldScanner.txt",
                "/PulseWorldInventory.txt",
                "/PulseWorldChallenge.txt",
                "/PulseWorldHistory.txt",
                "/PulseWorldMeshLink.txt",
                "/PulseWorldEmail.txt",
                "/PulsePalSettings.txt",
                "/PulseWorldAssets.txt",
                "/PulseWorldRewards.txt",
                "/PulseWorldVault.txt",
                "/PulseWorldFounders.txt",
                "/PulseWorldTeam.txt",
                
              ]
            });
          }
        });
      });

      if (reg.active) {
        console.log(
          "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] SW → Already Active (Warm Now)",
          "color:#00FF9C; font-weight:bold; font-family:monospace;"
        );

        navigator.serviceWorker.controller?.postMessage({
          type: "PULSE_WARM_BOOT",
          ts: Date.now()
        });
      }
    })
    .catch(() => {});
}

// ---------------------------------------------------------------------------
// REALM INITIALIZATION (SAFE / IDEMPOTENT)
// ---------------------------------------------------------------------------
const PulseRealm = globalThis.PulseRealm ?? (globalThis.PulseRealm = {});

PulseRealm.__os        ??= [];
PulseRealm.__osQueue     ??= [];
PulseRealm.__osSandbox   ??= {};


export const World = {
  name:    "Pulse World OS",
  version: "v30.0-IMMORTAL",
  realm:   PulseRealm,
  signature: "PulseMultiverse-OS-Core-v2",
  ts: Date.now(),
  log:     (...args) => (PulseRealm.PulseLog   ?? console.log)(...args),
  warn:    (...args) => (PulseRealm.PulseWarn  ?? console.warn)(...args),
  error:   (...args) => (PulseRealm.PulseError ?? console.error)(...args),
};

console.log(
  "%c[PULSEWORLD::OS] Binary OS Module ONLINE — Signature:",
  "color:#00FFCC; font-weight:bold; font-family:monospace;",
  World.signature
);
console.groupEnd();

export const world = World;
// DEFAULT EXPORT (for import speed from "...")
export default world;
