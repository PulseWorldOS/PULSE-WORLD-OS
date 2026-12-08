// THIS IS DRIFT COMPANION SERVICE WORKER THAT WORKS WITH SHARED STORAGE
// AND SHARED ATOMIC STATE (MIRROR SW KERNEL)
// import {
//   HIGHER_MODELS,
//   HIGHER_DEFAULT_KEY,
//   HIGHER_MAX_TOKENS,
//   detectGPUCapacity as detectSharedGPUCapacity,
//   pickModelForGPU,
//   resolveModelIdForGPU,
//   getF32FallbackModelId,
//   serializeModelsList,
//   buildOvermindMessages,
// } from "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/OVERMIND-PRIMES/PBHigherModels.js";

let assumedValue = 0;
let WeassumedValue = 0;
let runWasmTest = false;

// Track state cleanly without global leaks
let timeProof = "";
let WasmSuccess = false;
let soakTestTimer = null;

// ============================================================
// ⭐ REALM + BUILD TIME
// ============================================================
const PulseRealm = globalThis.PulseRealm ?? (globalThis.PulseRealm = {});

// // ============================================================================
// // HIGHER AI (WebLLM) — Phase 2
// //  • ONE shared engine (created once, reused for every prompt)
// //  • Requests run one at a time (queue), each with an id
// //  • The finished reply is PUSHED to the open PulseBrowser page (PB_HIGHER_REPLY)
// //    instead of only being logged. If no page is open it is kept in
// //    HigherIntellect and delivered on the next PB_GATHER_ORDERS poll (once).
// //  • ON-DEMAND: engine only loads when the user enables it (PB_HIGHER_ENABLE)
// //  • GPU CHECK: detects VRAM and picks the right model size automatically
// //  • MODEL REGISTRY: Qwen default, Llama available, easy to add more
// // ============================================================================

// // ---- State & Shared Config (imported from PBHigherModels.js) ---------------
// let higherEnginePromise = null;
// let higherEngineInstance = null;
// let higherEngineReady = false;
// let higherEngineLoading = false;
// let higherEngineError = null;
// let higherLastProgress = null;
// let higherEngineEpoch = 0;
// let higherQueue = Promise.resolve();
// let higherReqCounter = 0;
// let HigherIntellect = null;
// let HigherIntellectId = null;
// let HigherIntellectPrompt = null;
// let higherEnabled = false;
// let higherUserDisabled = false;
// let higherActiveModelKey = null;
// let higherGpuInfo = null;
// let higherOffscreenCreating = null;


// async function detectGPUCapacity(forceRefresh = false) {
//   if (higherGpuInfo && !forceRefresh) return higherGpuInfo;
//   higherGpuInfo = await detectSharedGPUCapacity();
//   return higherGpuInfo;
// }

// async function ensureHigherOffscreen() {
//   if (typeof chrome === "undefined" || !chrome.offscreen || !chrome.offscreen.createDocument) {
//     return false;
//   }
//   try {
//     if (typeof chrome.runtime.getContexts === "function") {
//       const contexts = await chrome.runtime.getContexts({
//         contextTypes: ["OFFSCREEN_DOCUMENT"],
//         documentUrls: [chrome.runtime.getURL("PBHigherAI.html")],
//       });
//       if (contexts && contexts.length > 0) return true;
//     }
//     if (!higherOffscreenCreating) {
//       const reasons = [chrome.offscreen.Reason?.WORKERS || "WORKERS"];
//       higherOffscreenCreating = chrome.offscreen.createDocument({
//         url: "PBHigherAI.html",
//         reasons,
//         justification: "Run local WebLLM AI (OvermindPrimes) in an isolated Web Worker without blocking or restarting the service worker.",
//       }).catch((err) => {
//         if (!/Only a single offscreen|already exists/i.test(String(err?.message || err))) {
//           throw err;
//         }
//       }).finally(() => {
//         higherOffscreenCreating = null;
//       });
//     }
//     await higherOffscreenCreating;
//     return true;
//   } catch (err) {
//     console.warn("🧠 Offscreen AI host unavailable, using SW fallback:", err);
//     return false;
//   }
// }

// async function sendToOffscreenAI(op, payload = {}) {
//   const readyHost = await ensureHigherOffscreen();
//   if (!readyHost) return null;
//   let lastErr = "";
//   for (let attempt = 0; attempt < 40; attempt++) {
//     const result = await new Promise((resolve) => {
//       try {
//         chrome.runtime.sendMessage({ target: "pb-offscreen-ai", op, ...payload }, (res) => {
//           const errMsg = chrome.runtime.lastError?.message || "";
//           if (errMsg) {
//             lastErr = errMsg;
//             resolve({ __retryable: /Receiving end does not exist|Could not establish connection/i.test(errMsg) });
//             return;
//           }
//           resolve({ __res: res || null });
//         });
//       } catch (e) {
//         lastErr = String(e?.message || e);
//         resolve({ __res: null });
//       }
//     });
//     if (result && result.__retryable) {
//       await new Promise((r) => setTimeout(r, 80));
//       continue;
//     }
//     const resObj = result ? result.__res : null;
//     if (!resObj) {
//       console.warn(`🧠 Offscreen RPC '${op}' returned empty (lastError: ${lastErr || "none"})`);
//     } else if (!resObj.ok) {
//       console.warn(`🧠 Offscreen RPC '${op}' returned error:`, resObj.error || resObj);
//     }
//     return resObj;
//   }
//   console.warn(`🧠 Offscreen RPC '${op}' exhausted retries (lastError: ${lastErr})`);
//   return null;
// }

// function broadcastHigherProgress(progress) {
//   higherLastProgress = progress;
//   try {
//     chrome.runtime.sendMessage({ type: "PB_HIGHER_PROGRESS", ...progress }, () => {
//       if (chrome.runtime.lastError) return;
//     });
//   } catch (_) {}
// }

// async function unloadSWEngine() {
//   const prev = higherEngineInstance;
//   higherEngineInstance = null;
//   higherEnginePromise = null;
//   higherEngineReady = false;
//   higherEngineLoading = false;
//   if (prev) {
//     try { if (typeof prev.interruptGenerate === "function") prev.interruptGenerate(); } catch (_) {}
//     try { if (typeof prev.unload === "function") await prev.unload(); } catch (_) {}
//   }
// }

// // ---- SW Fallback Engine Creation (used only if chrome.offscreen is unavailable) ----
// function getHigherEngine() {
//   if (!higherEnginePromise) {
//     const modelKey = higherActiveModelKey || HIGHER_DEFAULT_KEY;
//     const entry = HIGHER_MODELS[modelKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
//     const myEpoch = ++higherEngineEpoch;
//     higherEngineReady = false;
//     higherEngineLoading = true;
//     higherEngineError = null;
//     console.log(`🧠 [SW Fallback] Loading AI model: ${entry.label} (${entry.id})`);
//     broadcastHigherProgress({ stage: "loading", modelKey, modelLabel: entry.label, progress: 0, text: `Initializing ${entry.label}…` });

//     higherEnginePromise = (async () => {
//       await unloadSWEngine();
//       const gpu = await detectGPUCapacity(false);
//       let targetModelId = resolveModelIdForGPU(entry.id, gpu);
//       const makeProgressCb = (initProgress) => {
//         if (myEpoch !== higherEngineEpoch) return;
//         broadcastHigherProgress({
//           stage: "loading",
//           modelKey,
//           modelLabel: entry.label,
//           progress: initProgress.progress ?? 0,
//           text: initProgress.text || "Loading…",
//           timeElapsed: initProgress.timeElapsed || 0,
//         });
//       };
//       let engine;
//       try {
//         engine = await CreateMLCEngine(targetModelId, { initProgressCallback: makeProgressCb });
//       } catch (firstErr) {
//         const f32Fallback = getF32FallbackModelId(targetModelId);
//         if (f32Fallback && f32Fallback !== targetModelId && /ShaderModule|shader-f16|compute stage|index_kernel/i.test(String(firstErr?.message || firstErr))) {
//           engine = await CreateMLCEngine(f32Fallback, { initProgressCallback: makeProgressCb });
//         } else {
//           throw firstErr;
//         }
//       }
//       if (myEpoch !== higherEngineEpoch) {
//         try { await engine.unload(); } catch (_) {}
//         throw new Error("Model switch cancelled this load");
//       }
//       higherEngineInstance = engine;
//       higherEngineReady = true;
//       higherEngineLoading = false;
//       higherEngineError = null;
//       broadcastHigherProgress({ stage: "ready", modelKey, modelLabel: entry.label, progress: 1, text: `${entry.label} Ready 🧠` });
//       return engine;
//     })().catch((err) => {
//       if (myEpoch === higherEngineEpoch) {
//         higherEnginePromise = null;
//         higherEngineInstance = null;
//         higherEngineReady = false;
//         higherEngineLoading = false;
//         higherEngineError = err && err.message ? err.message : String(err);
//         broadcastHigherProgress({ stage: "error", modelKey, modelLabel: entry.label, text: "AI failed to load: " + higherEngineError });
//       }
//       throw err;
//     });
//   }
//   return higherEnginePromise;
// }

// function deliverHigherReply(payload) {
//   HigherIntellect = payload.text;
//   HigherIntellectId = payload.id;
//   HigherIntellectPrompt = payload.prompt || null;
//   safeStorageSet({
//     higherLastReply: {
//       id: payload.id,
//       prompt: payload.prompt || null,
//       text: payload.text,
//       error: Boolean(payload.error),
//       ts: Date.now(),
//     },
//     higherPendingRequest: null,
//   });
//   try {
//     chrome.runtime.sendMessage({ type: "PB_HIGHER_REPLY", ...payload }, (res) => {
//       if (chrome.runtime.lastError) return;
//       if (res && res.ok && HigherIntellectId === payload.id) {
//         HigherIntellect = null;
//         HigherIntellectId = null;
//         HigherIntellectPrompt = null;
//       }
//     });
//   } catch (e) {}
// }

// const higherInitStoragePromise = (async () => {
//   try {
//     if (typeof chrome !== "undefined" && chrome.storage?.local) {
//       const res = await chrome.storage.local.get([
//         "higherEnabled",
//         "higherUserDisabled",
//         "higherActiveModelKey"
//       ]);

//       if (res) {
//         if (res.higherEnabled) higherEnabled = true;
//         if (res.higherUserDisabled) higherUserDisabled = true;
//         if (res.higherActiveModelKey && HIGHER_MODELS[res.higherActiveModelKey]) {
//           higherActiveModelKey = res.higherActiveModelKey;
//         }
//       }
//     }
//   } catch (ex) {
//     // Prevents unhandled rejection and lets the promise resolve cleanly
//     console.warn("Storage init fallback:", ex);
//   }
// })();


// async function callHigherAI(MyLowerIntellect, explicitId) {
//   await higherInitStoragePromise;
//   const id = explicitId || (++higherReqCounter);
//   if (!higherEnabled) {
//     deliverHigherReply({
//       id,
//       prompt: MyLowerIntellect || null,
//       text: "⚠️ AI is not enabled yet. Click the Enable button to download and start the model first.",
//       error: true,
//     });
//     return;
//   }

//   safeStorageSet({
//     higherPendingRequest: {
//       id,
//       prompt: MyLowerIntellect || null,
//       startedAt: Date.now(),
//     },
//   });

//   // Prefer the dedicated Offscreen + Web Worker AI host (isolated from SW & Earner)
//   const offscreenRes = await sendToOffscreenAI("ask", {
//     promptId: id,
//     prompt: MyLowerIntellect || null,
//     hydrateState: {
//       enabled: higherEnabled,
//       userDisabled: higherUserDisabled,
//       modelKey: higherActiveModelKey,
//     },
//   });
//   if (offscreenRes && offscreenRes.ok) {
//     return;
//   }

//   const run = higherQueue.then(() => runHigherAI(MyLowerIntellect, id));
//   higherQueue = run.catch(() => {});
//   return run;
// }


// // Keep Higher AI offscreen host persistently alive during active sessions
// // so toggling back to Prime Nano on the front page never tears down Higher AI.
// async function keepHigherOffscreenWarm(autoResume = false) {
//   if (!higherEnabled || higherUserDisabled) return;
//   try {
//     await sendToOffscreenAI(autoResume ? "status" : "ping", {
//       autoResume,
//       hydrateState: {
//         enabled: higherEnabled,
//         userDisabled: higherUserDisabled,
//         modelKey: higherActiveModelKey,
//       },
//     });
//   } catch (_) {}
// }

// // Wake offscreen host once on SW boot if user had Higher AI enabled, then gentle keep-alive ping
// higherInitStoragePromise.then(() => {
//   if (higherEnabled && !higherUserDisabled) {
//     keepHigherOffscreenWarm(true);
//   }
// });

// setInterval(() => {
//   // Wake offscreen host once on SW boot if user had Higher AI enabled, then gentle keep-alive ping
//   higherInitStoragePromise.then(() => {
//     if (higherEnabled && !higherUserDisabled) {
//       keepHigherOffscreenWarm(true);
//     }
//   });
// }, 45000);


// async function runHigherAI(MyLowerIntellect, id) {
//   try {
//     const engine = await getHigherEngine();
//     const modelKey = higherActiveModelKey || HIGHER_DEFAULT_KEY;
//     const entry = HIGHER_MODELS[modelKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
//     const messages = buildOvermindMessages(MyLowerIntellect, entry);
//     const maxTokens = (entry.vramMinMB || 0) < 2500 ? 1024 : HIGHER_MAX_TOKENS;

//     const asyncChunks = await engine.chat.completions.create({
//       messages,
//       max_tokens: maxTokens,
//       temperature: 0.6,
//       top_p: 0.9,
//       repetition_penalty: 1.1,
//       stream: true,
//     });

//     let rawText = "";
//     let lastEmitAt = 0;
//     for await (const chunk of asyncChunks) {
//       const delta = chunk?.choices?.[0]?.delta?.content || "";
//       if (delta) {
//         rawText += delta;
//         const nowTs = Date.now();
//         if (nowTs - lastEmitAt >= 120) {
//           lastEmitAt = nowTs;
//           if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
//             chrome.runtime.sendMessage({
//               type: "PB_HIGHER_STREAM",
//               id,
//               modelKey,
//               modelLabel: entry.label,
//               phase: "generating",
//               text: rawText,
//             }, () => { void chrome.runtime.lastError; });
//           }
//         }
//       }
//     }

//     const clean = rawText.trim();
//     console.log("🧠 AI Overmind 🧠: ", clean);
//     deliverHigherReply({
//       id,
//       prompt: MyLowerIntellect || null,
//       text: clean || "⚠️ Model finished without output tokens — please try sending again.",
//       error: !clean,
//     });
//   } catch (err) {
//     console.error("🧠 AI Overmind error:", err);
//     const msgErr = err && err.message ? err.message : String(err);
//     if (/device|lost|disposed|not loaded/i.test(msgErr)) {
//       higherEnginePromise = null;
//       higherEngineInstance = null;
//       higherEngineReady = false;
//     }
//     deliverHigherReply({
//       id,
//       prompt: MyLowerIntellect || null,
//       text: "⚠️ AI Overmind could not answer: " + msgErr,
//       error: true,
//     });
//   }
// }

// // [Phase 2] REMOVED auto-start — model now loads only when user enables it
// setTimeout(callHigherAI, 5000);

// const Mellowtel = globalThis.Mellowtel;

// const PulseMellowEarner = new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
//   integrationId: "intgr-CxPYRSJjKe",
//   disableLogs: false
// });

// (async () => {
//   try {
//     await PulseMellowEarner.initBackground();

//     // Check if the user has already opted in
//     const isOptedIn = await PulseMellowEarner.getOptInStatus();
//     if (!isOptedIn) {
//       // Either open the hosted consent link:
//       await PulseMellowEarner.generateAndOpenOptInLink();
      
//       // OR, after showing your own consent prompt, call:
//       // await PulseMellowEarner.optIn();
//     }
//   } catch (err) {
//     console.error("Mellowtel init error:", err);
//   }
// })();


function getReadableName(url) {
  try {
    const u = new URL(url);

    let host = u.hostname.replace(/^www\./, "");

    const parts = host.split(".");

    if (parts.length >= 2) {
      host = parts[parts.length - 2];
    }

    host = host.replace(/[-_]/g, " ");

    host = host.replace(/\b\w/g, c => c.toUpperCase());

    return host;

  } catch {
    return url;
  }
}

const PB_LOG = {
  info(label, data) {
    console.log(
      `%c[${getReadableName(location.origin)}][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#33DDFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[${getReadableName(location.origin)}][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[${getReadableName(location.origin)}][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[${getReadableName(location.origin)}][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[${getReadableName(location.origin)}][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  }
};
// --- CONFIG ----------------------------------------------------

const META_DB = "PulseWorld-Drift";
const META_STORE = "PW-Companion";
const META_KEY = "PulseWorld";

const CACHE_NAME_PREFIX = "pulseworld-";


// ============================================================
// ⭐ SHARED STORAGE LAYER (USING SHARED CACHE)
// ============================================================

const SHARED_CACHE_NAME = "PulseWorld-Companion";

async function getSharedResponse(req) {
  const cache = await caches.open(SHARED_CACHE_NAME);
  return cache.match(req);
}

async function putSharedResponse(req, res) {
  const cache = await caches.open(SHARED_CACHE_NAME);
  if (res && res.ok) {
    await cache.put(req, res.clone());
  }
}

// --- SIMPLE HASH (STRING-LEVEL, GOOD ENOUGH) -------------------
async function hashText(text) {
  const enc = new TextEncoder();
  const data = enc.encode(text);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// --- META STORAGE (INDEXEDDB) ---------------------------------
function openMetaDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(META_DB, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(META_STORE)) {
        db.createObjectStore(META_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function getStoredIndexHash() {
  const db = await openMetaDB();
  try {
    // Prevent NotFoundError if the DB was opened without creating META_STORE
    if (!db.objectStoreNames.contains(META_STORE)) {
      return null;
    }

    return await new Promise((resolve, reject) => {
      const tx = db.transaction(META_STORE, "readonly");
      const store = tx.objectStore(META_STORE);
      const req = store.get(META_KEY);

      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
  } finally {
    db.close();
  }
}


async function setStoredIndexHash(hash) {
  const db = await openMetaDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(META_STORE, "readwrite");
    const store = tx.objectStore(META_STORE);
    const req = store.put(hash, META_KEY);
    req.onsuccess = () => resolve();
    req.onerror = () => reject(req.error);
  });
}

// ============================================================
// ⭐ SHARED ATOMIC STATE (SharedArrayBuffer + Atomics)
// ============================================================

console.log(
  "%c⟡ PULSEWORLD OS KERNEL v33.0 — Shared Atomic State Online",
  "color:#7df; font-weight:bold; font-size:14px;"
);

const SHARED_STATE_BYTES = 4096;

console.log(
  "%c⟡ Allocating SharedArrayBuffer (%d bytes)...",
  "color:#9df; font-size:12px;",
  SHARED_STATE_BYTES
);

const PULSE_SHARED_BUFFER = typeof SharedArrayBuffer !== "undefined"
  ? new SharedArrayBuffer(SHARED_STATE_BYTES)
  : new ArrayBuffer(SHARED_STATE_BYTES);
const PULSE_SHARED_INTS = new Int32Array(PULSE_SHARED_BUFFER);

console.log(
  "%c⟡ SharedArrayBuffer READY — %d Int32 cells online.",
  "color:#4f8; font-size:12px;",
  PULSE_SHARED_INTS.length
);

// Index map
const PULSE_SHARED_INDEX = {
  ONLINE_FLAG: 0,
  REQUEST_COUNT: 1,
  CACHE_HIT_COUNT: 2,
  CACHE_MISS_COUNT: 3,
  API_LAST_TS: 4,
  HEARTBEAT_TS: 5
};

console.log(
  "%c⟡ Pulse World Shared Atomic Index Map Loaded",
  "color:#8ff; font-size:12px;"
);


// ⭐ Activity console (rate-limited + max reports)
let PULSE_ACTIVITY_LAST = performance.now();
const PULSE_ACTIVITY_INTERVAL = 8000; // 8 seconds

let PULSE_ACTIVITY_REPORT_COUNT = 0;
const PULSE_ACTIVITY_MAX_REPORTS = 5;

function pulseActivityReport() {
  if (PULSE_ACTIVITY_REPORT_COUNT >= PULSE_ACTIVITY_MAX_REPORTS) return;

  const now = performance.now();
  if (now - PULSE_ACTIVITY_LAST < PULSE_ACTIVITY_INTERVAL) return;
  PULSE_ACTIVITY_LAST = now;
  PULSE_ACTIVITY_REPORT_COUNT++;

  const requests = pulseGetFlag(PULSE_SHARED_INDEX.REQUEST_COUNT);
  const hits = pulseGetFlag(PULSE_SHARED_INDEX.CACHE_HIT_COUNT);
  const misses = pulseGetFlag(PULSE_SHARED_INDEX.CACHE_MISS_COUNT);
  const apiTs = pulseGetFlag(PULSE_SHARED_INDEX.API_LAST_TS);
  const heartbeat = pulseGetFlag(PULSE_SHARED_INDEX.HEARTBEAT_TS);

  console.groupCollapsed(
    "%c⟡ PULSE WORLD KERNEL — Activity Report",
    "color:#4f8; font-size:12px;"
  );

  console.log(`Requests: ${requests}`);
  console.log(`Cache Hits: ${hits}`);
  console.log(`Cache Misses: ${misses}`);
  console.log(`Last API TS: ${apiTs}`);
  console.log(`Heartbeat: ${heartbeat}`);

  console.groupEnd();

}

// ⭐ Atomic deep debug (OFF by default)
const ATOMIC_DEBUG = false;

function pulseSetFlag(index, value) {
  Atomics.store(PULSE_SHARED_INTS, index, value);
  Atomics.notify(PULSE_SHARED_INTS, index);

  if (ATOMIC_DEBUG) {
    console.log(
      "%c⟡ [Atomic:Set] Index %d → %d",
      "color:#0f0; font-size:11px;",
      index,
      value
    );
  }

  pulseActivityReport();
}

function pulseGetFlag(index) {
  const v = Atomics.load(PULSE_SHARED_INTS, index);

  if (ATOMIC_DEBUG) {
    console.log(
      "%c⟡ [Atomic:Get] Index %d → %d",
      "color:#0ff; font-size:11px;",
      index,
      v
    );
  }

  return v;
}

function pulseInc(index, delta = 1) {
  const v = Atomics.add(PULSE_SHARED_INTS, index, delta);

  if (ATOMIC_DEBUG) {
    console.log(
      "%c⟡ [Atomic:Inc] Index %d → %d (+%d)",
      "color:#ff0; font-size:11px;",
      index,
      v + delta,
      delta
    );
  }

  pulseActivityReport();
}

// ============================================================
// ⭐ MULTITHREADED MICRO-SCHEDULER (SAFE, PASSIVE, NON-INTRUSIVE)
// ============================================================

const PW_AUTO_THREAD = true;

const PW_TASKS = [];
let PW_RUNNING = false;

function pwThread(fn) {
  PW_TASKS.push(fn);
  if (!PW_RUNNING) pwRun();
}

async function pwRun() {
  PW_RUNNING = true;
  while (PW_TASKS.length) {
    const task = PW_TASKS.shift();
    try { await task(); }
    catch (e) { /* ignore */ }
    await Promise.resolve(); // yield
  }
  PW_RUNNING = false;
}

// ============================================================
// ⭐ INSTALL — Cache core boot files ONLY
// ============================================================
self.addEventListener('install', event => {
  event.waitUntil((async () => {

    // 1. Fetch index
    const res = await fetch('/index.html', { cache: 'no-store' });

    // ⭐ Clone BEFORE consuming
    const resForHash = res.clone();
    const text = await resForHash.text();
    const currentHash = await hashText(text);

    // 2. Read last stored hash
    const lastHash = await getStoredIndexHash();

    // 3. Build new cache name
    const NEW_CACHE = SHARED_CACHE_NAME + '-' + currentHash;

    // 4. If hash changed → new universe
    if (lastHash !== currentHash) {

      await setStoredIndexHash(currentHash);
      
      // ⭐ NEW — continuity reload
      self.clients.matchAll().then(clients => {
        clients.forEach(client => client.navigate(client.url));
      });

      // ⭐ EVERYTHING BELOW STAYS EXACTLY AS YOU WROTE IT
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter(k => k.startsWith(SHARED_CACHE_NAME) && k !== NEW_CACHE)
          .map(k => caches.delete(k))
      );

      const cache = await caches.open(NEW_CACHE);

      // ⭐ Now safe to clone again
      await cache.put('/index.html', res.clone());

      await cache.addAll([
        '/',
        '/404',
        '/PULSE-MULTIVERSAL-TOUCH.js',
        '/PULSE-UNIVERSAL-TOUCH/PULSE-UNIVERSAL-TOUCH-GATE.js',
        '/_PROOF/PULSE-PROOF.js',
        '/_CREATION_BARRIER/PULSE-BOOT-BARRIER.js',
        '/_CREATION_BARRIER/PULSE-BOOT-WORLD.js',
        '/_CREATION_BARRIER/PULSE-BOOT-PORTAL.js',
        '/PULSEConfig/PulseWorldReality.txt',
        '/PULSEConfig/PulseWorldHistory.txt',
        '/PULSEConfig/PulseWorldFounders.txt',
        '/PULSEConfig/PulseWorldTeam.txt',
        '/PULSEConfig/PULSE-ENGINE-BLOCK.txt',
        '/PULSEConfig/PulseWorldInventory.txt',
        '/PULSEConfig/PulseWorldRewards.txt',
        '/PULSEConfig/PulseWorldVault.txt',
        '/PULSEConfig/PulseWorldMeshLink.txt',
        '/PULSEConfig/PulseWorldAssets.txt',
        '/PULSEConfig/PulseWorldExtensions.txt',
        '/PULSEConfig/PulseWorldChallenge.txt',
        '/PULSEConfig/PulsePalSettings.txt',
        '/PULSEConfig/PulseWorldScanner.txt',
        '/PULSEConfig/PulseWorldEmail.txt',
        "/_EXPRESSIONS/_PEX/BUILD/PulseEngine.webp.pex",
        '/_EXPRESSIONS/_PEX/BUILD/PulseBand-Bubble.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/PulseBand-Active.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/PulseWorldOSBootLoader.webp.pex',
        "/_EXPRESSIONS/_PEX/BUILD/PulseWorldOSLogo.webp.pex",
        '/_EXPRESSIONS/_PEX/BUILD/FrustratedLogo.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/FrustratedAlias.webp.pex',        
        '/_EXPRESSIONS/_PEX/BUILD/FrustratedBizLogo.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/FrustratedBizAlias.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/AIOvermindPal.webp.pex',
        '/_EXPRESSIONS/_PEX/BUILD/AIOvermindPal3.webp.pex',
        "/_EXPRESSIONS/_PEX/BUILD/PulsePalEntrepreneur.webp.pex",
        '/_EXPRESSIONS/_SOUNDS/PulseWorldBootUp',
        '/_EXPRESSIONS/_CSS/PulseIndex.css',
        '/_EXPRESSIONS/_CSS/PulseInventory.css',
        '/_EXPRESSIONS/_CSS/PulseBank.css',
        '/_EXPRESSIONS/_CSS/PulseEngine.css',
        '/_EXPRESSIONS/_CSS/PulseSettings.css'
      ]);
    }

    self.skipWaiting();

  })());
});


// ============================================================
// ⭐ ACTIVATE — Take control immediately
// ============================================================

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
  sendPulseHeartbeat();
});

// ============================================================
// ⭐ MESSAGE CHANNEL — Page ↔ Service Worker communication
// ============================================================

self.addEventListener('message', event => {
  const { type, options } = event.data || {};
  const msg = type;

  if (msg === 'PULSE_DEVICE_ON') {
    self.pulseDeviceActive = true;
    sendPulseHeartbeat();

    // Send response back to the specific tab/client
    if (event.source) {
      event.source.postMessage({
        type: 'PULSE_DEVICE_ACK',
        status: 'ACTIVE'
      });
    }
  }
  
  if (msg === 'PULSE_ASSUMED_VALUE') {
    WeassumedValue = assumedValue + options;
    console.log("Receiving Message from Realm Tab: " + msg, options);
    let NewTitle = `*PulseWorld.Net - [Earn: ${WeassumedValue}]`;

    if (event.source) {
      event.source.postMessage({
        type: 'PULSE_VALUE_UPDATED',
        newValue: WeassumedValue,
        earnTitle: NewTitle,
        earnBatch: timeProof 
      });
    }
  }

  if (msg === 'PULSE_DEVICE_OFF') {
    self.pulseDeviceActive = false;
    sendPulseHeartbeat();
  }

  if (msg === 'PULSE_HEARTBEAT_REQUEST') {
    sendPulseHeartbeat();
    PB_LOG.info("PulseWorld OS: Sending Pulse Heartbeat Response!");
    if (event.source) {
      event.source.postMessage({ type: 'PULSE_HEARTBEAT_RESPONSE' });
    }
  }

  // Shared buffer request from page/worker
  if (event.data === "PULSE_SHARED_BUFFER_REQUEST") {
    event.source.postMessage({
      type: "PULSE_SHARED_BUFFER",
      buffer: PULSE_SHARED_BUFFER
    });
  }

  if (msg && msg.prefetch) {
    const url = msg.prefetch;

    if (
      url.includes('-TEST') ||
      url.includes('/PulseAdmin')
    ) {
      return;
    }

    event.waitUntil(
      (async () => {
        try {
          const cached = await getSharedResponse(url);
          if (cached) return;

          const resp = await fetch(url);
          if (resp && resp.ok) {
            if (PW_AUTO_THREAD) {
              pwThread(() => putSharedResponse(url, resp.clone()));
            } else {
              await putSharedResponse(url, resp.clone());
            }
          }
        } catch (err) {
          console.warn('SW Prefetch failed:', url, err);
        }
      })()
    );
  }
});

// ============================================================
// ⭐ FETCH — PulseWorld routing + deterministic cache version
// ============================================================

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== 'GET' || url.pathname.startsWith('/.netlify/functions/')) return;
   // 🚀 FIX: Skip WebAssembly files completely so they never get turned into HTML fallbacks
  if (req.url.endsWith('.wasm') || req.url.includes('.wasm') || req.url.includes('neurolov') || req.url.includes('supabase') || req.url.includes('speed.cloudflare.com')) {
     return; // Bypasses service worker caching entirely
  }
  
  // 🚀 FIX: Only intercept HTTPS (or localhost) requests; let HTTP and external non-PulseWorld hosts bypass the SW
  if (url.protocol === 'http:' || req.url.includes("google.com")) {
    return;
  }
  const isPulseHost =
    url.origin === self.location.origin ||
    /(?:^|\.)(?:pulseworld\.(?:net|me|biz|money)|binaryos\.net|booleanlogic\.net|gpuprocessing\.net|orbitalmap\.net|serviceworker\.net)$/i.test(url.hostname);
  if (!isPulseHost) {
    return;
  }

  // Fetch current application code on return visits, retaining an offline fallback.
  if (url.origin === self.location.origin &&
      (req.mode === 'navigate' || /\.(?:html|js|txt|css)$/.test(url.pathname))) {
    event.respondWith((async () => {
      try {
        const response = await fetch(req, { cache: 'no-store' });
        if (response.ok) await putSharedResponse(req, response.clone());
        return response;
      } catch {
        return await getSharedResponse(req) || new Response('Offline', { status: 503 });
      }
    })());
    return;
  }

  if (url.pathname.includes('-TEST') ||
      url.pathname.includes('/PulseAdmin') ||
      url.pathname.includes('/PULSE-SERVER') ||
      url.pathname.includes('PulseStreamingHeartbeat')) {
    return;
  }

  const isPulseRoute =
    url.pathname.startsWith('/') &&
    !url.pathname.startsWith('/PulseServer') &&
    !url.pathname.startsWith('/PulseAPI') &&
    !url.pathname.startsWith('/PulseAdmin');

  if (!isPulseRoute) {
    return;
  }

  // Skip extension & WebLLM/HuggingFace model CDN URLs so AI downloads never stall in SW fetch cache
  if (
    req.url.includes('chrome://extensions') ||
    req.url.startsWith('chrome-extension://') ||
    req.url.includes('huggingface.co') ||
    req.url.includes('hf.co') ||
    req.url.includes('/mlc-ai/') ||
    req.url.includes('raw.githubusercontent.com')
  ) {
     return;
  }   

  event.respondWith(handlePulseRequest(req));
});

// ============================================================
// ⭐ PULSE REQUEST HANDLER — shared-storage-first + shared state + multi-domain failover
// ============================================================

const PULSE_SW_MIRROR_DOMAINS = [
  "https://www.pulseworld.net",
  "https://www.pulseworld.me",
  "https://www.pulseworld.biz",
  "https://www.pulseworld.money",
  "https://www.serviceworker.net",
  "https://www.binaryos.net",
  "https://www.gpuprocessing.net",
  "https://www.booleanlogic.net",
  "https://www.orbitalmap.net",
  // Also cover non-www variants as fallback
  "https://pulseworld.net",
  "https://pulseworld.me",
  "https://pulseworld.biz",
  "https://pulseworld.money",
  "https://binaryos.net",
  "https://gpuprocessing.net",
  "https://booleanlogic.net",
  "https://orbitalmap.net",
  "https://serviceworker.net"
];

let pulseActiveSwMirrorIndex = 0;

async function fetchWithSwFailover(req) {
  const urlObj = new URL(req.url);
  const path = urlObj.pathname + urlObj.search;

  // ⚡ CORS FIX: Determine if the request origin is same-origin
  //    When fetching cross-origin mirrors we MUST NOT forward arbitrary
  //    headers (like `accept`, `authorization`, etc.) because that would
  //    trigger a CORS preflight on the mirror domain.  Instead, build
  //    a minimal, preflight-safe header set for cross-origin hops.
  const selfOrigin = (typeof self.location !== "undefined") ? self.location.origin : "";

  const hostOrder = [];
  for (let i = 0; i < PULSE_SW_MIRROR_DOMAINS.length; i++) {
    const idx = (pulseActiveSwMirrorIndex + i) % PULSE_SW_MIRROR_DOMAINS.length;
    hostOrder.push({ domain: PULSE_SW_MIRROR_DOMAINS[idx], index: idx });
  }

  if (!PULSE_SW_MIRROR_DOMAINS.some(d => req.url.startsWith(d))) {
    hostOrder.unshift({ domain: urlObj.origin, index: -1 });
  }

  let lastError = null;
  for (const item of hostOrder) {
    const targetUrl = item.domain ? `${item.domain}${path}` : req.url;
    const isCrossOrigin = !targetUrl.startsWith(selfOrigin);

    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 3100) : null;

      // ⚡ CORS FIX: For cross-origin mirrors only pass CORS-safe ("simple")
      //    headers so the browser skips the preflight OPTIONS round-trip.
      //    Simple headers: Accept, Accept-Language, Content-Language.
      //    Content-Type is simple only for specific MIME types.
      //    Everything else (Authorization, custom headers, etc.) triggers
      //    a preflight that could be blocked by the mirror's CORS policy.
      let fetchHeaders;
      if (isCrossOrigin) {
        fetchHeaders = { "Accept": "*/*" };
      } else {
        fetchHeaders = req.headers;
      }

      const fetchOpts = { method: req.method, headers: fetchHeaders, mode: isCrossOrigin ? "cors" : "same-origin" };
      if (controller) fetchOpts.signal = controller.signal;

      const net = await fetch(targetUrl, fetchOpts);
      if (timer) clearTimeout(timer);

      if (net.status >= 500 && net.status <= 504) {
        console.warn(`[PULSE SW FAILOVER] Mirror ${item.domain} returned HTTP ${net.status}. Trying next mirror...`);
        continue;
      }

      if (item.index >= 0) {
        pulseActiveSwMirrorIndex = item.index;
      }
      return net;
    } catch (err) {
      console.warn(`[PULSE SW FAILOVER] Host ${item.domain} unreachable (${err.message}). Trying next mirror...`);
      lastError = err;
    }
  }

  throw lastError || new Error("All Pulse SW failover mirrors unreachable");
}

async function handlePulseRequest(req) {

  pulseInc(PULSE_SHARED_INDEX.REQUEST_COUNT);

  if (!req.url.startsWith('http') && !req.url.includes('-TEST')) {
    return fetch(req);
  }

  if (req.url.includes('/PULSE-API')) {
    return handlePulseAPI(req);
  }

  const cached = await getSharedResponse(req);
  if (cached) {
    pulseInc(PULSE_SHARED_INDEX.CACHE_HIT_COUNT);
    return cached;
  }

  try {
    const net = await fetchWithSwFailover(req);

    PulseRealm.PULSE_ONLINE = true;
    pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 1);

    if (
      net &&
      net.ok &&
      net.status === 200 &&
      req.method === 'GET'
    ) {
      await putSharedResponse(req, net.clone());
      pulseInc(PULSE_SHARED_INDEX.CACHE_MISS_COUNT);
    }

    return net;

  } catch (err) {

    PulseRealm.PULSE_ONLINE = false;
    pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 0);

    return cached || new Response("<h1>You are Offline without PulseWorld!</h1><p>Please Check your Connection!</p>", {
      status: 503,
      statusText: "PulseWorld Unavailable",
      headers: {
        "Content-Type": "text/html; charset=utf-8"
      }
    });
  }
}

// ============================================================
// ⭐ PULSE-API HANDLER — network-first (keeps its own cache)
// ============================================================

async function handlePulseAPI(req) {

  if (!req.url.startsWith('http') &&
      !req.url.includes('-TEST') &&
      !req.url.pathname.includes('.webp.pex')) {
    return fetch(req);
  }

  const app = self.PulseWorldExpressLayer;
  const apiCache = await caches.open('pulse-api-cache');

  try {
    const net = await fetch(req);

    if (net && net.ok) {
      apiCache.put(req, net.clone());

      try {
        const cloned = net.clone();
        const json = await cloned.json();
        PulseRealm.lastKnownData = json;
        pulseSetFlag(PULSE_SHARED_INDEX.API_LAST_TS, Date.now());
      } catch (e) {}

      return net;
    }
  } catch (err) {}

  try {
    const result = await app.handle(req);

    PulseRealm.lastKnownData = result;
    pulseSetFlag(PULSE_SHARED_INDEX.API_LAST_TS, Date.now());

    return new Response(JSON.stringify(result), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {}

  const cached = await apiCache.match(req);
  if (cached) {
    return cached;
  }

  const offlineData = {
    status: "ok",
    offline: true,
    ts: Date.now(),
    route: req.url,
    data: PulseRealm.lastKnownData || {},
    reason: "Network unreachable; using local OS continuity"
  };

  return new Response(JSON.stringify(offlineData), {
    headers: { "Content-Type": "application/json" }
  });
}

// ============================================================
// ⭐ HEARTBEAT — Announces continuation existence
// ============================================================

function sendPulseHeartbeat() {
  const ts = Date.now();
  pulseSetFlag(PULSE_SHARED_INDEX.HEARTBEAT_TS, ts);

  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type: 'PULSE_HEARTBEAT',
        deviceActive: !!self.pulseDeviceActive,
        timestamp: ts,
        sharedState: {
          online: !!pulseGetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG),
          requests: pulseGetFlag(PULSE_SHARED_INDEX.REQUEST_COUNT),
          cacheHits: pulseGetFlag(PULSE_SHARED_INDEX.CACHE_HIT_COUNT),
          cacheMisses: pulseGetFlag(PULSE_SHARED_INDEX.CACHE_MISS_COUNT),
          apiLastTs: pulseGetFlag(PULSE_SHARED_INDEX.API_LAST_TS),
          heartbeatTs: pulseGetFlag(PULSE_SHARED_INDEX.HEARTBEAT_TS)
        }
      });
    });
  });
}

// ============================================================
// ⭐ MANIFEST ACTIONS — COOKIE + NAVIGATE ONLY THROUGH "/" OR "/404"
// ============================================================

self.addEventListener("notificationclick", event => {
  const action = event.action;

  if (!action) {
    event.waitUntil(pulseBootFromManifest("PulseHome"));
    return;
  }

  const routes = {
    "open-settings": "PulseSettings",
    "open-profile": "PulseProfile",
    "open-control": "PulseControlCenter",
    "open-terminal": "PulseTerminal",
    "open-drift": "PulseRealityDrift",
    "open-camera": "PulseCamera",
    "open-diagnostics": "PulseDiagnostics"
  };

  const targetPage = routes[action] || "PulseHome";

  event.waitUntil(pulseBootFromManifest(targetPage));
});

// ============================================================
// ⭐ COOKIE BOOTLOADER FOR MANIFEST
// ============================================================

function pulseBootFromManifest(targetPage) {
  const cookieName = "PulseTouchPassport.v35";

  const payload = {
    page: targetPage,
    viewportScrollY: 0
  };

  const b64 = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  self.clients.matchAll({ type: "window", includeUncontrolled: true })
    .then(clientList => {
      clientList.forEach(client => {
        client.postMessage({
          type: "PULSE_SET_BOOT_AND_NAVIGATE",
          cookieName,
          cookieValue: b64,
          url: targetPage === "404" ? "/404" : "/"
        });
      });
    });
}


class PulseWasmEngine {
  constructor() {
    this.wasmInstance = null;
    this.memory = null;
    this.isLoaded = false;
    this.lastCallbackValue = 0; // Captures values sent to imported_func
  }

  async EarnerLockedandLoaded() {
    this.isLoaded = true;
    if (typeof chrome !== 'undefined' && chrome.power) {
      chrome.power.requestKeepAwake("system");
    }
    console.log("[CONSOLE WASM ENGINE] Locked and Loaded!");
  }

  // Load the pure binary math module into memory
  async initEngine(wasmBinaryUrl = "/PulseEarnWarmer.wasm") {
    if (this.isLoaded) return;

    try {
      const candidates = [
        wasmBinaryUrl,
        "/PulseEarnWarmer.wasm",
        "https://www.pulseworld.net/PulseEarnWarmer.wasm"
      ].filter((u, idx, arr) => u && arr.indexOf(u) === idx);

      let buffer = null;
      let lastErr = null;
      for (const candidateUrl of candidates) {
        try {
          const response = await fetch(candidateUrl, { cache: "no-store" });
          if (!response.ok) {
            lastErr = new Error(`Failed to fetch CONSOLE WASM (${candidateUrl}): ${response.status} ${response.statusText}`);
            continue;
          }
          const ab = await response.arrayBuffer();
          const magic = new Uint8Array(ab, 0, 4);
          if (ab.byteLength < 8 || magic[0] !== 0x00 || magic[1] !== 0x61 || magic[2] !== 0x73 || magic[3] !== 0x6d) {
            lastErr = new Error(`Invalid WASM response from ${candidateUrl} (received ${response.headers.get("content-type") || "non-wasm"})`);
            continue;
          }
          buffer = ab;
          break;
        } catch (fetchErr) {
          lastErr = fetchErr;
        }
      }
      if (!buffer) {
        throw lastErr || new Error("Failed to fetch valid PulseEarnWarmer.wasm binary");
      }
      const module = await WebAssembly.compile(buffer);

      // Keep a reference to imported memory in case the module doesn't export its own
      const importedMemory = new WebAssembly.Memory({ initial: 256, maximum: 512 });

      this.wasmInstance = await WebAssembly.instantiate(module, {
        my_namespace: {
          imported_func: (arg) => {
            this.lastCallbackValue = arg;
            // Commented out during high-speed loops to prevent console memory bloat
            // console.log("[CONSOLE WASM CALLBACK] Function invoked from WASM:", arg);
          }
        },
        env: {
          memory: importedMemory,
          abort: () => {
            console.error("[CONSOLE WASM ABORT] Critical execution crash");
          }
        }
      });

      // Prefer exported memory, fallback to imported memory
      this.memory = this.wasmInstance.exports.memory || importedMemory;

      console.log("[CONSOLE WASM EXPORTS] Available keys:", Object.keys(this.wasmInstance.exports));

      await this.EarnerLockedandLoaded();
      console.log("[CONSOLE WASM ENGINE] Pure mathematical module stable and hot.");
    } catch (err) {
      this.isLoaded = false;
      console.error("[CONSOLE WASM ENGINE] Initialization failed:", err);
      throw err; // Re-throw so callers know initialization failed
    }
  }

  // The pure compute pipeline: Input bytes -> Output proofs
  async executeProofJob(rawPayloadData) {
    if (!this.isLoaded || !this.wasmInstance) {
      throw new Error("CONSOLE WASM engine not ready");
    }

    const exports = this.wasmInstance.exports;
    const targetFunc = exports.computeMathProofs 
                    || exports._computeMathProofs 
                    || exports.exported_func;

    if (typeof targetFunc !== 'function') {
      throw new Error("Execution failed: Target function signature missing from CONSOLE WASM exports.");
    }

    // --- FALLBACK GUARD FOR TEST BINARY (simple.wasm) ---
    if (targetFunc === exports.exported_func) {
      this.lastCallbackValue = 0;
      const returnVal = targetFunc(); // simple.wasm returns void and passes 42 to imported_func
      const finalVal = returnVal !== undefined ? returnVal : this.lastCallbackValue;
      return new Uint8Array([finalVal]);
    }

    // --- PRODUCTION PIPELINE (PulseEarnWarmer.wasm) ---
    const inputArray = rawPayloadData instanceof Uint8Array 
      ? rawPayloadData 
      : new Uint8Array(rawPayloadData);
    const length = inputArray.length;

    // Safely resolve input buffer pointer (avoid offset 0 unless explicitly provided)
    let inputAddress = 1024; 
    let usedMalloc = false;

    if (typeof exports.malloc === 'function') {
      inputAddress = exports.malloc(length);
      usedMalloc = true;
    } else if (exports.input_buffer_pointer !== undefined) {
      inputAddress = typeof exports.input_buffer_pointer === 'object'
        ? exports.input_buffer_pointer.value
        : exports.input_buffer_pointer;
    }

    // Always re-acquire the buffer view right before use (Wasm memory can grow & detach old views)
    const memView = new Uint8Array(this.memory.buffer);
    if (inputAddress + length > memView.length) {
      throw new Error(`WASM Memory Out of Bounds: Tried to write ${length} bytes at offset ${inputAddress}`);
    }

    memView.set(inputArray, inputAddress);

    // Execute computational processing loops
    const resultAddress = targetFunc(inputAddress, length);

    // Re-acquire view again in case targetFunc triggered memory.grow()
    const updatedMemView = new Uint8Array(this.memory.buffer);
    const resultLength = 32;
    const proofResult = updatedMemView.slice(resultAddress, resultAddress + resultLength);

    // Free allocations to prevent 24-hour OOM crashes
    if (typeof exports.free === 'function') {
      if (usedMalloc) exports.free(inputAddress);
      // Only free resultAddress if your Wasm module dynamically allocates the output buffer
      if (resultAddress !== inputAddress && resultAddress > 0) {
        exports.free(resultAddress);
      }
    }

    return proofResult;
  }

  shutdown() {
    this.isLoaded = false;
    if (typeof chrome !== 'undefined' && chrome.power) {
      chrome.power.releaseKeepAwake();
    }
    console.log("[Console WASM ENGINE] Shut down and released power lock.");
  }
}

// Instantiate the isolated engine
const pulseWasmCompute = new PulseWasmEngine();
console.log("Console Companion: Pulse Earner Online and Listening for Backup..", pulseWasmCompute);


async function pulseGPUInspector(adapter, device) {
  // Acquire adapter
  if (!adapter) adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) {
    console.log("❌ WebGPU: No adapter available");
    return;
  }

  // Acquire device
  if (!device) device = await adapter.requestDevice();

  // Basic info
  console.log("🎮 WebGPU Inspector");
  console.log("Adapter Name:", "PulseEngine 2028" ?? adapter.name);
  console.log("Adapter Type:", adapter.isFallbackAdapter ? "Fallback" : "Primary");
  console.log("Features:", [...adapter.features]);

  // Limits (Deep Telemetry)
  const L = adapter.limits;
  console.log("📊 GPU Limits:");
  console.log("  Max Bind Groups:", L.maxBindGroups);
  console.log("  Max Dynamic Uniform Buffers:", L.maxDynamicUniformBuffersPerPipelineLayout);
  console.log("  Max Dynamic Storage Buffers:", L.maxDynamicStorageBuffersPerPipelineLayout);
  console.log("  Max Storage Buffer Size:", L.maxStorageBufferBindingSize);
  console.log("  Max Uniform Buffer Size:", L.maxUniformBufferBindingSize);
  console.log("  Max Buffer Size:", L.maxBufferSize);
  console.log("  Max Texture Dimension 1D:", L.maxTextureDimension1D);
  console.log("  Max Texture Dimension 2D:", L.maxTextureDimension2D);
  console.log("  Max Texture Dimension 3D:", L.maxTextureDimension3D);
  console.log("  Max Compute Workgroup Size X:", L.maxComputeWorkgroupSizeX);
  console.log("  Max Compute Workgroup Size Y:", L.maxComputeWorkgroupSizeY);
  console.log("  Max Compute Workgroup Size Z:", L.maxComputeWorkgroupSizeZ);
  console.log("  Max Compute Invocations:", L.maxComputeInvocationsPerWorkgroup);
  console.log("  Max Compute Workgroups Per Dimension:", L.maxComputeWorkgroupsPerDimension);

  // Device object
  console.log("🔧 Device:", device);

  // Context loss detection
  device.lost.then((info) => {
    console.warn("⚠️ GPU Context Lost:", info);
  });
}

let gpuContext = null;

// 1. Initialize once at startup (replaces your warm-up snippet)
async function initWebGPUCompute() {
  if (!navigator.gpu) return null;
  // 1. Detect Windows once at startup
  const isWindows = navigator.userAgentData?.platform === "Windows" || 
                    /Windows/i.test(navigator.userAgent);
  // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
  const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
  const adapter = await navigator.gpu.requestAdapter(adapterOptions);
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  if (device) pulseGPUInspector(adapter, device);
  // WGSL Shader: Treats every 256-bit item as 8 x u32 (two vec4<u32>)
  const shaderCode = `
    struct Item256 {
      low: vec4<u32>,
      high: vec4<u32>,
    };

    @group(0) @binding(0) var<storage, read_write> data: array<Item256>;

    @compute @workgroup_size(64)
    fn main(@builtin(global_invocation_id) id: vec3<u32>) {
      let i = id.x;
      if (i >= arrayLength(&data)) { return; }

      // REPLACE THIS WITH YOUR ACTUAL 256-BIT MATH (e.g., XOR, bit-shifts, hashing)
      data[i].low = data[i].low ^ vec4<u32>(0xDEADBEEFu);
      data[i].high = data[i].high + vec4<u32>(1u);
    }
  `;

  const module = device.createShaderModule({ code: shaderCode });
  const pipeline = device.createComputePipeline({
    layout: "auto",
    compute: { module, entryPoint: "main" },
  });

  gpuContext = { device, pipeline };
  return gpuContext;
}

// 2. Call this instead of your Wasm function for large batches
async function run256BitJobOnGPU(typedArrayPayload) {
  // [Phase 4] Guard: if GPU was never initialized or failed, return null so caller can fallback
  if (!gpuContext || !gpuContext.device || !gpuContext.pipeline) {
    return null;
  }
  try {
  const { device, pipeline } = gpuContext;
  const byteSize = typedArrayPayload.byteLength;

  // Create GPU storage buffer & staging buffer for reading results back
  const gpuBuffer = device.createBuffer({
    size: byteSize,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,
  });
  const readBuffer = device.createBuffer({
    size: byteSize,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,
  });

  // Upload payload from CPU to GPU
  device.queue.writeBuffer(gpuBuffer, 0, typedArrayPayload);

  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: gpuBuffer } }],
  });

  // Dispatch 1 thread per 256-bit element (32 bytes each)
  const itemCount = byteSize / 32;
  const workgroups = Math.ceil(itemCount / 64);

  const encoder = device.createCommandEncoder();
  const pass = encoder.beginComputePass();
  pass.setPipeline(pipeline);
  pass.setBindGroup(0, bindGroup);
  pass.dispatchWorkgroups(workgroups);
  pass.end();

  // Copy result to CPU-readable buffer
  encoder.copyBufferToBuffer(gpuBuffer, 0, readBuffer, 0, byteSize);
  device.queue.submit([encoder.finish()]);

  // Read back to JS
  await readBuffer.mapAsync(GPUMapMode.READ);
  const result = new Uint8Array(readBuffer.getMappedRange()).slice();
  readBuffer.unmap();

  // Clean up VRAM
  gpuBuffer.destroy();
  readBuffer.destroy();

  return result;
  } catch (gpuErr) {
    console.warn("[GPU] run256BitJobOnGPU failed, returning null for WASM fallback:", gpuErr);
    return null;
  }
}

// Single test execution
async function runEngineTest(silent = false) {
  // 1. Ensure Wasm engine is initialized
  if (!pulseWasmCompute.isLoaded) {
    if (!silent) console.log("[TEST] Initializing WASM engine testing rig...");
    try {
      await pulseWasmCompute.initEngine();
    } catch (initError) {
      console.error("[FAILED] WASM Engine failed to initialize:", initError);
      WasmSuccess = false;
      timeProof = `*[<font color="red">INIT ERR</font>]`;
      return -1;
    }
  }

  // 2. Construct fresh 256-byte test payload & snapshot input for mutation/determinism checks
  const mock256Payload = new Uint8Array([
    0x1A, 0x2B, 0x3C, 0x4D, 0x5E, 0x6F, 0x70, 0x81,
    0x92, 0xA3, 0xB4, 0xC5, 0xD6, 0xE7, 0xF8, 0x09,
    0x10, 0x21, 0x32, 0x43, 0x54, 0x65, 0x76, 0x87,
    0x98, 0xA9, 0xBA, 0xCB, 0xDC, 0xED, 0xFE, 0x0F,
    0x11, 0x22, 0x33, 0x44, 0x55, 0x66, 0x77, 0x88,
    0x99, 0xAA, 0xBB, 0xCC, 0xDD, 0xEE, 0xFF, 0x00,
    0x12, 0x23, 0x34, 0x45, 0x56, 0x67, 0x78, 0x89,
    0x9A, 0xAB, 0xBC, 0xCD, 0xDE, 0xEF, 0xF0, 0x01,
    0x13, 0x24, 0x35, 0x46, 0x57, 0x68, 0x79, 0x8A,
    0x9B, 0xAC, 0xBD, 0xCE, 0xDF, 0xE0, 0xF1, 0x02,
    0x14, 0x25, 0x36, 0x47, 0x58, 0x69, 0x7A, 0x8B,
    0x9C, 0xAD, 0xBE, 0xCF, 0xD0, 0xE1, 0xF2, 0x03,
    0x15, 0x26, 0x37, 0x48, 0x59, 0x6A, 0x7B, 0x8C,
    0x9D, 0xAE, 0xBF, 0xC0, 0xD1, 0xE2, 0xF3, 0x04,
    0x16, 0x27, 0x38, 0x49, 0x5A, 0x6B, 0x7C, 0x8D,
    0x9E, 0xAF, 0xB0, 0xC1, 0xD2, 0xE3, 0xF4, 0x05,
    0x17, 0x28, 0x39, 0x4A, 0x5B, 0x6C, 0x7D, 0x8E,
    0x9F, 0xA0, 0xB1, 0xC2, 0xD3, 0xE4, 0xF5, 0x06,
    0x18, 0x29, 0x3A, 0x4B, 0x5C, 0x6D, 0x7E, 0x8F,
    0x90, 0xA1, 0xB2, 0xC3, 0xD4, 0xE5, 0xF6, 0x07,
    0x19, 0x2A, 0x3B, 0x4C, 0x5D, 0x6E, 0x7F, 0x80,
    0x91, 0xA2, 0xB3, 0xC4, 0xD5, 0xE6, 0xF7, 0x08,
    0x1B, 0x2C, 0x3D, 0x4E, 0x5F, 0x60, 0x71, 0x82,
    0x93, 0xA4, 0xB5, 0xC6, 0xD7, 0xE8, 0xF9, 0x0A,
    0x1C, 0x2D, 0x3E, 0x4F, 0x50, 0x61, 0x72, 0x83,
    0x94, 0xA5, 0xB6, 0xC7, 0xD8, 0xE9, 0xFA, 0x0B,
    0x1D, 0x2E, 0x3F, 0x40, 0x51, 0x62, 0x73, 0x84,
    0x95, 0xA6, 0xB7, 0xC8, 0xD9, 0xEA, 0xFB, 0x0C,
    0x1E, 0x2F, 0x30, 0x41, 0x52, 0x63, 0x74, 0x85,
    0x96, 0xA7, 0xB8, 0xC9, 0xDA, 0xEB, 0xFC, 0x0D,
    0x1F, 0x20, 0x31, 0x42, 0x53, 0x64, 0x75, 0x86,
    0x97, 0xA8, 0xB9, 0xCA, 0xDB, 0xEC, 0xFD, 0x0E
  ]);
  const inputSnapshot = new Uint8Array(mock256Payload);

  // 3. Measure isolated proof job execution
  const start = performance.now();
  try {
    // [Phase 4] GPU only for large payloads (1KB+). Small jobs stay on WASM — GPU overhead is too high for tiny batches.
    const GPU_MIN_BYTES = 1024;
    let outputProof = null;
    let usedGPU = false;
    if (gpuContext && mock256Payload.byteLength >= GPU_MIN_BYTES) {
      outputProof = await run256BitJobOnGPU(mock256Payload);
      if (outputProof) usedGPU = true;
    }
    // WASM handles small payloads and GPU fallback
    if (!outputProof) {
      outputProof = await pulseWasmCompute.executeProofJob(mock256Payload);
    }
    const elapsedMs = performance.now() - start;

    // 4. Validate output structure & Fluence shared-nothing guarantees
    if (!outputProof) {
      throw new Error("executeProofJob returned null or undefined.");
    }

    // Handle both raw Uint8Array returns and Fluence-style { outputPayload / proof } objects
    const proofBytes =
      outputProof instanceof Uint8Array
        ? outputProof
        : outputProof.outputPayload || outputProof.proof || outputProof.result?.outputPayload;

    if (!(proofBytes instanceof Uint8Array) || proofBytes.length === 0) {
      throw new Error("Invalid proof format: expected non-empty Uint8Array.");
    }

    // Verify Wasm didn't just echo back unchanged input bytes or all-zeros
    const isAllZeros = proofBytes.every((b) => b === 0);
    const isUnchangedEcho =
      proofBytes.length === inputSnapshot.length &&
      proofBytes.every((b, idx) => b === inputSnapshot[idx]);

    if (isAllZeros || isUnchangedEcho) {
      throw new Error(
        isAllZeros
          ? "Proof buffer is all zeros (uninitialized Wasm memory)."
          : "Proof buffer is identical to input (no-op passthrough)."
      );
    }

    // Verify host input buffer remained isolated (not mutated in-place)
    const inputWasMutated = mock256Payload.some((b, idx) => b !== inputSnapshot[idx]);
    if (inputWasMutated) {
      throw new Error("Host input buffer was mutated in-place across Wasm boundary.");
    }

    // 5. Assign latency badge & update global flags
    let timecolor = "lightgreen";
    if (elapsedMs > 50) {
      timecolor = "red";
    } else if (elapsedMs > 25) {
      timecolor = "orange";
    } else if (elapsedMs > 10) {
      timecolor = "gold";
    }

    timeProof = `*[<font color="${timecolor}">${elapsedMs.toFixed(4)} ms</font>]`;
    WasmSuccess = true;

    if (!silent) {
      const engine = usedGPU ? "WebGPU" : "WASM";
      console.log(
        `[Success][${engine}] ${elapsedMs.toFixed(4)} ms | Proof (${proofBytes.length}B):`,
        outputProof
      );
    }

    return elapsedMs;
  } catch (testError) {
    console.error("[FAILED] WASM TEST Execution Pipeline broke:", testError);
    WasmSuccess = false;
    timeProof = `*[<font color="red">FAILED</font>]`;
    return -1;
  }
}

function currencyLittle(amount, displayCurrency = "$") {
  let raw = String(amount || "").replace(/BZ?\$|\$/g, "").trim();
  const num = Number(raw);
  const safe = isNaN(num) ? "0.00" : num.toFixed(4);

  let cur = String(displayCurrency || "$").trim().toUpperCase();
  cur = cur === "USD" || cur === "$" || cur === "US$" ? "$" : "BZ$";

  return `${cur}${safe}`;
}

// Safe 24-Hour Soak Test Runner (Batched to avoid locking the browser/service worker)
async function start24HourSoakTest({ batchSize = 250, intervalMs = 250 } = {}) {
  if (soakTestTimer) {
    console.warn("[TEST] Soak test is already running.");
    return;
  }

  await pulseWasmCompute.initEngine();
  const endTime = Date.now() + (24 * 60 * 60 * 1000);
  let totalJobs = 0;
  let totalErrors = 0;
  let totalJobsString = Number(totalJobs);

  console.log(`[TEST] Starting 24h Soak Test (Batch: ${batchSize} jobs every ${intervalMs}ms)...`);
  
  let tickInterval = 0;
  let totalUnit = null;
  let totalUnits = 0;

  const tick = async () => {
    if (Date.now() >= endTime) {
      stopSoakTest();
      if (totalJobs >= 1000000000) {
        totalJobsString = (totalJobs/1000000000).toFixed(2) + " B";
      } else if (totalJobs >= 1000000) {
        totalJobsString = (totalJobs/1000000).toFixed(2) + " M";
      } else if (totalJobs >= 1000) {
        totalJobsString = (totalJobs/1000).toFixed(0) + " K";
      }
      if (totalErrors === 0) {
        totalUnit = "Val: ";
        totalUnits = currencyLittle(assumedValue);
      } else {
        totalUnit = "Err: ";
        totalUnits = totalErrors;
      }
      console.log("WASM Daily Total Value: " + currencyLittle(assumedValue));
      timeProof = `[<font color="lightgreen">Complete</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      // appendEarnerMessage(CompanionMessages, "🧠", `WASM Daily Batches Succeeded.. ` + timeProof);
      // setTimeout(() => {
      //   appendEarnerMessage(CompanionMessages, "🧠", "Waiting for PulseEarner Job Submissions...");
      // }, 4000); 
      console.log(`[TEST] 24-Hour Soak Test Complete! Total Jobs: ${totalJobs}, Errors: ${totalErrors}`);
      return;
    }

    const batchStart = performance.now();
    for (let i = 0; i < batchSize; i++) {
      const res = await runEngineTest(true);
      if (res < 0) totalErrors++;
      else totalJobs++;
    }
    const batchMs = performance.now() - batchStart;

    // Log status every 25,000 jobs so DevTools doesn't crash from log spam
    if (totalJobs % 25000 === 0) {
      tickInterval++;
      // Models realistic DePIN compute payouts (e.g., Golem tasks / Fluence compute units)
      // 80% lightweight micro-tasks ($0.0005 - $0.0020)
      // 15% standard compute jobs ($0.0020 - $0.0060)
      // 5% heavy AI/rendering workloads ($0.0060 - $0.0150)

      const roll = Math.random();
      let jobReward;

      // if (roll < 0.80) {
      //   jobReward = 0.0005 + Math.random() * 0.0015;
      // } else if (roll < 0.95) {
      //   jobReward = 0.0020 + Math.random() * 0.0040;
      // } else {
      //   jobReward = 0.0060 + Math.random() * 0.0090;
      // }
      // Realistic browser WebGPU worker payout model (USD / USDC equivalent)
      // Based on Compute Network ($0.63 - $0.72 per 1M tokens) & Neurolov micro-batches

      const ratePerToken = (0.63 + Math.random() * 0.09) / 1_000_000; // $0.63 - $0.72 per 1M tokens
      let tokensProcessed = 0;

      if (roll < 0.80) {
        // 80%: Short chat completions / micro-inference (100 to 600 tokens)
        tokensProcessed = 100 + Math.random() * 500;
      } else if (roll < 0.95) {
        // 15%: Medium context inference / small image steps (600 to 2,500 tokens)
        tokensProcessed = 600 + Math.random() * 1900;
      } else {
        // 5%: Heavy batch / Neurolov swarm simulation replay (2,500 to 6,000 tokens)
        tokensProcessed = 2500 + Math.random() * 3500;
      }

      jobReward = tokensProcessed * ratePerToken;

      assumedValue += jobReward;

      if (totalJobs >= 1000000000) {
        totalJobsString = (totalJobs/1000000000).toFixed(2) + " B";
      } else if (totalJobs >= 1000000) {
        totalJobsString = (totalJobs/1000000).toFixed(2) + " M";
      } else if (totalJobs >= 1000) {
        totalJobsString = (totalJobs/1000).toFixed(0) + " K";
      }
      if (totalErrors === 0) {
        totalUnit = "Val: ";
        totalUnits = currencyLittle(jobReward);
      } else {
        totalUnit = "Err: ";
        totalUnits = totalErrors;
      }
      const avgJobMs = (batchMs / batchSize).toFixed(4);
      let avgJobColor = "lightgreen";
      if (avgJobMs >= 0.01) {
        avgJobColor = "red";
      } else if (avgJobMs >= 0.005) {
        avgJobColor = "orange";
      } 
      
      timeProof = `[<font color=${avgJobColor}>Avg: ${avgJobMs} ms</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      // appendEarnerMessage(CompanionMessages, "🧠", `WASM Batch ${nowAllTime}.. ` + timeProof);
      console.log(`[SOAK STATUS] Jobs: ${totalJobs.toLocaleString()} | Avg/Job: ${avgJobMs} ms | ${totalUnit}${totalUnits}`);
      console.log("PulseEarners: Total Earner Daily Assumed Value: " + currencyLittle(assumedValue));
    }

    soakTestTimer = setTimeout(tick, intervalMs);
  };

  tick();
}

function stopSoakTest() {
  if (soakTestTimer) {
    clearTimeout(soakTestTimer);
    soakTestTimer = null;
    pulseWasmCompute.shutdown();
  }
}

setTimeout(async () => {
  initWebGPUCompute();
}, 500); 

setTimeout(async () => {
  await start24HourSoakTest();
}, 1000); 


async function PulsesafeStorageSet(name, payload) {
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.set({ [name]: payload });
      return true;
    }

    const serialized = JSON.stringify(payload);
    localStorage.setItem(name, serialized);
    return true;
  } catch (error) {
    console.error(`Failed to save "${name}" to storage:`, error);
    return false;
  }
}

async function PulsesafeStorageGet(name, defaultValue = null) {
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const res = await chrome.storage.local.get([name]);
      if (res && Object.prototype.hasOwnProperty.call(res, name) && res[name] !== undefined) {
        return res[name];
      }
      return defaultValue;
    }

    const raw = localStorage.getItem(name);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Failed to read "${name}" from storage:`, error);
    return defaultValue;
  }
}
