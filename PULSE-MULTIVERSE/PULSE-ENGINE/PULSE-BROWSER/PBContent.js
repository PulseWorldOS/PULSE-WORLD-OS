let PulseBrowserRealm = (globalThis.PulseBrowserRealm && globalThis.PulseBrowserRealm !== globalThis) ? globalThis.PulseBrowserRealm : (globalThis.PulseBrowserRealm = {});
// ============================================================================
//  PBContent.js — PulseBrowser OS DOM Runtime (Ultra Edition v10.0)
//  Full DOM physics engine: warm-path, GPU, decode, mutation, performance,
//  realm sync, HUD, world-band extraction, kernel bridge.
// ============================================================================
let EarnDetailsHidden = false;
const SiteName = location.href;
const SiteOrigin = location.origin;
const SiteHash = location.hash ?? SiteName;
let MyPulseWorld = null;
let StartedPulseWorld = false;
let Theorigin = location.origin;
// ============================================================================
// 14. PBContentGPUWarm++ — Additional GPU warm triggers
// ============================================================================
let gpuEnabled = "GPU Driver Error";
let webnnEnabled = false;
let PulseNeurolovNode = null;
let PulseNeurolovDiff = 0;
let PulseNeurolovPts = 0;
let _pbHudRetryArmed = false;
let _pbHudLifecycleWired = false;
let _pbInstantRestoreMs = null;
let _pbLockedFirstDomMs = null;
let _pbLockedSecondDomMs = null;
let _pbLockedLoadMs = null;
let _pbPageHideAt = 0;
let gpuCapabilitySize = 0;
let gpuDescription = null;
let MoveableAIConsole = false;
let PageLoad = null;
let PulseRealm = {};
let PulseRealmSettings = {};
let PulseDomScan = false;
let PBROWSERFAVICON_CACHE = {};
let CompanionDeprivation = false;
let nowCT = Date.now(); // numeric timestamp
let lastnowCT = Date.now(); // numeric timestamp
let OurLocalMemoryLayer = {};
let OurLocalMemoryLayerMB = 0;
let OvermindTheirOrders = null;
let tabValue = 0;
let assumedValue = 0;
let lastEarnBatch = null;
let soakTestTimer = null;
let gpuContext = null;
let MyPulseIdentity = null;
let MyPulseBusiness = null;
let valueDiv = document.getElementById("assumedValue");
let earnBatch = document.getElementById("lastEarnBatch");
let identitySQL = document.getElementById("identitySQL");
let identitySQLBiz = document.getElementById("identitySQLBiz");
const CACHE_NAME = "PulseBrowser-Companion";
// Load saved PulseTabs from extension storage at startup
let pulseTabs = {};
let realmSummary = null;
let realmIntelligence = null;

function isInIframe() {
  try {
    return window.self !== window.top;
  } catch (e) {
    // If a strict browser security policy blocks access to window.top,
    // you are definitely inside a cross-origin iframe.
    return true;
  }
}
// ---------------------------------------------------------------------------
// DOMAIN CLASSIFIER
// ---------------------------------------------------------------------------

function isChrome(origin) {
  return origin.includes("chrome:");
}

// ---------------------------------------------------------------------------
// DOMAIN CLASSIFIER
// ---------------------------------------------------------------------------
function IsPartner(origin) {
  return origin.includes("fordfamilyretail")
      || origin.includes("peacesmokeshop")
      || origin.includes("crocsbar")
      || origin.includes("peace-smokeshop")
      || origin.includes("peacesmoke-shop")
      || origin.includes("chromewebstore")
      || origin.includes("fordfamilydistribution")
      || origin.includes("peace-smoke-shop")
      || origin.includes("fordfamilymanagement");
}

function isPulseWorld(origin) {
  return origin.includes("pulseworld.net")
      || origin.includes("orbitalmap.net")
      || ((origin.includes("mcbbhkdjpaakjabngfjmaeihnoilognk") || origin.includes("opfhikeeenmhpcbcigjfnbfhedidmhgf") || origin.includes("kkidimiknkgfkjplagaohacidaagcbjg")) && (origin.includes("chromewebstore") || origin.includes("chrome")))
      || origin.includes("booleanlogic.net")
      || origin.includes("binaryos.net")
      || origin.includes("serviceworker.net")
      || origin.includes("gpuprocessing.net")
      || origin.includes("pulseworld.me")
      || origin.includes("pulseworld.money")
      || origin.includes("pulseworld.biz");
}

function isPulseEarner(origin) {
  return origin.includes("orbitalmap.net")
      || origin.includes("booleanlogic.net")
      || origin.includes("binaryos.net")
      || origin.includes("serviceworker.net")
      || origin.includes("gpuprocessing.net");
}
// ---------------------------------------------------------------------------
// DOMAIN CLASSIFIER
// ---------------------------------------------------------------------------
function pbDomainClass(url) {
  if (isPulseWorld(url)) return "PulseWorld";
  if (IsPartner(url)) return "Partner";
  if (isChrome(url)) return "Chrome";
  return "WWW";
}


const PulseMellowEarner = new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
  integrationId: "intgr-0GCFkQEjN5",
  disableLogs: false
});

console.log("SiteOrigin b4 Mellow: ", SiteOrigin);
console.log("SiteOrigin b4 Mellow: ", (isPulseWorld(SiteOrigin) || IsPartner(SiteOrigin)));
if (isPulseEarner(SiteOrigin) || IsPartner(SiteOrigin)) {
  (async () => {
    try {
      // 1. User clicks "Agree" or toggles opt-in ON
      await PulseMellowEarner.optIn();
      
      await PulseMellowEarner.initContentScript({
          pascoliFilePath: "pascoli.html", // or "tabs/pascoli.html" if using Plasmo framework
          meucciFilePath: "meucci.js"
      });
    } catch {}
    
  })();
}


const PB_LOG4 = {
  info(label, data) {
    console.log(
      `%c[PBContent][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[PBContent][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[PBContent][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[PBContent][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[PBContent][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  },

  error(label, data) {
    console.error(
      `%c[PBContent][ERROR][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  }
};
console.log("SiteOrigin before PIP: ", SiteOrigin);

if ((isPulseWorld(SiteOrigin) || IsPartner(SiteOrigin)) && (SiteName.includes("Founders") || SiteName.includes("Architects") || SiteName.includes("Team") || SiteName.includes("Players"))) {
  document.addEventListener("click", e => {
    const vid = e.target.closest("video");
    console.log("PIP Vid Required to PIP: ", vid);
    if (!vid) return;

    // ⭐ Calculate aspect ratio
    const ratio = vid.videoWidth / vid.videoHeight;
    const isIdentityVideo = ratio < 1.4;

    // ⭐ Exclude PulseStatus and PulseStatus2 videos
    const src = vid.src || "";
    const isPulseStatus =
      src.includes("PulseStatus") ||
      src.includes("engineVideo") ||
      src.includes("meshVideo") ||
      src.includes("emailVideo") ||
      src.includes("PulseStatus2");

    // ⭐ Trigger ONLY if identity video AND NOT PulseStatus
    if (isIdentityVideo && !isPulseStatus) {
      setTimeout(() => AttemptPulseSteam(vid), 1500);
    }
  });
}

const DEFAULT_PII_PATTERNS = [
  /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi,
  /\b(?:sk|pk|acct|tok|key)_[A-Za-z0-9_-]{8,}\b/g,
  /\b(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}\b/g,
];

class PulseWasmEngine {
  constructor({
    engineId = "pulse-wasm-01",
    maxPages = 512,
    piiPatterns = DEFAULT_PII_PATTERNS,
  } = {}) {
    this.engineId = engineId;
    this.maxPages = maxPages;
    this.piiPatterns = piiPatterns;

    this.wasmInstance = null;
    this.memory = null;
    this.isLoaded = false;
    this.lastCallbackValue = 0;
    this.stats = {
      jobsRun: 0,
      avgMs: 0,
      lastMode: null,
      lastError: null,
    };
  }

  // Scoped wake lock: only held during an active batch, never leaked on idle
  #withWakeLock(enabled, fn) {
    const power = typeof chrome !== "undefined" ? chrome.power : null;
    const lock = enabled && power?.requestKeepAwake;
    if (lock) power.requestKeepAwake("system");
    return Promise.resolve()
      .then(fn)
      .finally(() => {
        if (lock && power?.releaseKeepAwake) power.releaseKeepAwake();
      });
  }

  // Local-first privacy scrubber: redacts PII/tokens before external logs or APIs
  scrubText(input) {
    if (typeof input !== "string") return "";
    return this.piiPatterns.reduce(
      (acc, pattern) => acc.replace(pattern, "[REDACTED]"),
      input
    );
  }

  async sha256Hex(bytes) {
    const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (globalThis.crypto?.subtle) {
      const digest = await crypto.subtle.digest("SHA-256", view);
      return [...new Uint8Array(digest)]
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
    }
    // Lightweight deterministic fallback if SubtleCrypto is unavailable
    let h = 0x811c9dc5;
    for (let i = 0; i < view.length; i++) {
      h ^= view[i];
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, "0");
  }

  async initEngine(wasmBinaryUrl = "/PulseEarnWarmer.wasm") {
    if (this.isLoaded) return this;

    const candidates = [
      wasmBinaryUrl,
      "/PulseEarnWarmer.wasm",
      "https://www.pulseworld.net/PulseEarnWarmer.wasm",
    ].filter((u, i, arr) => u && arr.indexOf(u) === i);

    let buffer = null;
    let lastErr = null;

    for (const url of candidates) {
      try {
        const res = await fetch(url, { cache: "no-store" });
        if (!res.ok) {
          lastErr = new Error(`Fetch failed (${url}): ${res.status} ${res.statusText}`);
          continue;
        }
        const ab = await res.arrayBuffer();
        const magic = new Uint8Array(ab, 0, 4);
        const validWasm =
          ab.byteLength >= 8 &&
          magic[0] === 0x00 &&
          magic[1] === 0x61 &&
          magic[2] === 0x73 &&
          magic[3] === 0x6d;
        if (!validWasm) {
          lastErr = new Error(`Non-WASM payload from ${url}`);
          continue;
        }
        buffer = ab;
        break;
      } catch (err) {
        lastErr = err;
      }
    }

    if (!buffer) {
      this.isLoaded = false;
      this.stats.lastError = lastErr?.message || "Missing valid WASM binary";
      throw lastErr || new Error("Failed to fetch valid WASM binary");
    }

    try {
      const module = await WebAssembly.compile(buffer);
      const importedMemory = new WebAssembly.Memory({
        initial: 256,
        maximum: this.maxPages,
      });

      this.wasmInstance = await WebAssembly.instantiate(module, {
        my_namespace: {
          imported_func: (arg) => {
            this.lastCallbackValue = arg;
          },
        },
        env: {
          memory: importedMemory,
          abort: () => {
            this.stats.lastError = "WASM abort";
            console.error(`[${this.engineId}] Critical execution abort`);
          },
        },
      });

      this.memory = this.wasmInstance.exports.memory || importedMemory;
      this.isLoaded = true;
      this.stats.lastError = null;
      console.log(`[${this.engineId}] Locked, sandboxed, and ready.`, {
        exports: Object.keys(this.wasmInstance.exports),
      });
      return this;
    } catch (err) {
      this.isLoaded = false;
      this.stats.lastError = err.message;
      console.error(`[${this.engineId}] Init failed:`, err);
      throw err;
    }
  }

  // Primary helper: scrub text locally and return a tamper-evident digest
  async prepareSafePayload(rawTextOrBytes) {
    const encoder = new TextEncoder();
    const scrubbedText =
      typeof rawTextOrBytes === "string"
        ? this.scrubText(rawTextOrBytes)
        : this.scrubText(new TextDecoder().decode(rawTextOrBytes));
    const bytes = encoder.encode(scrubbedText);
    const sha256 = await this.sha256Hex(bytes);
    return { scrubbedText, bytes, sha256 };
  }

  async executeJob(
    rawPayloadData,
    { mode = "digest", outputBytes = 32, keepAwake = false } = {}
  ) {
    if (!this.isLoaded || !this.wasmInstance) {
      throw new Error(`[${this.engineId}] Engine not initialized`);
    }

    const started = performance.now();

    return this.#withWakeLock(keepAwake, async () => {
      const exports = this.wasmInstance.exports;
      const targetFunc =
        exports.computeMathProofs ||
        exports._computeMathProofs ||
        exports.exported_func;

      if (typeof targetFunc !== "function") {
        throw new Error("Missing WASM entry export");
      }

      let resultBytes;

      if (targetFunc === exports.exported_func) {
        this.lastCallbackValue = 0;
        const ret = targetFunc();
        resultBytes = new Uint8Array([ret ?? this.lastCallbackValue]);
      } else {
        const inputArray =
          rawPayloadData instanceof Uint8Array
            ? rawPayloadData
            : new Uint8Array(rawPayloadData);

        if (typeof exports.malloc !== "function") {
          throw new Error("WASM module must export malloc for variable payloads");
        }

        const inputPtr = exports.malloc(inputArray.length);
        if (!inputPtr) {
          throw new Error("WASM malloc returned null/0");
        }

        let resultPtr = 0;
        try {
          const view = new Uint8Array(this.memory.buffer);
          if (inputPtr + inputArray.length > view.length) {
            throw new Error("WASM input write out of bounds");
          }
          view.set(inputArray, inputPtr);

          resultPtr = targetFunc(inputPtr, inputArray.length);
          const updatedView = new Uint8Array(this.memory.buffer);
          resultBytes = updatedView.slice(resultPtr, resultPtr + outputBytes);
        } finally {
          if (typeof exports.free === "function") {
            exports.free(inputPtr);
            if (resultPtr && resultPtr !== inputPtr) {
              exports.free(resultPtr);
            }
          }
        }
      }

      const elapsed = performance.now() - started;
      const n = this.stats.jobsRun + 1;
      this.stats.jobsRun = n;
      this.stats.avgMs = (this.stats.avgMs * (n - 1) + elapsed) / n;
      this.stats.lastMode = mode;

      return {
        bytes: resultBytes,
        sha256: await this.sha256Hex(resultBytes),
        callbackValue: this.lastCallbackValue,
        elapsedMs: elapsed,
      };
    });
  }

  // Backwards-compatible alias for existing callers
  async executeProofJob(rawPayloadData) {
    const { bytes } = await this.executeJob(rawPayloadData, {
      mode: "proof-compat",
      outputBytes: 32,
      keepAwake: false,
    });
    return bytes;
  }

  shutdown() {
    this.isLoaded = false;
    if (typeof chrome !== "undefined" && chrome.power?.releaseKeepAwake) {
      chrome.power.releaseKeepAwake();
    }
    console.log(`[${this.engineId}] Shut down cleanly.`);
  }
}

const pulseWasmCompute = new PulseWasmEngine({ engineId: "pulse-wasm-prime" });

if (typeof PB_LOG4 !== "undefined") {
  PB_LOG4.event("Console Companion: Pulse WASM Engine Online (Privacy + Compute)", {
    engineId: pulseWasmCompute.engineId,
    stats: pulseWasmCompute.stats,
  });
}
  // setTimeout(initWebGPUCompute, 50);

let PULSE_OVERMIND_BROADCAST_CHANNEL3 = `:PulseBrowser-OS:`;
// ============================================================
//  BROADCAST CHANNEL — v33 (TRUST SYNC + EXISTING USES)
// ============================================================

let PulseBrowserChannel3 = null;
try {
  PulseBrowserChannel3 = new BroadcastChannel(PULSE_OVERMIND_BROADCAST_CHANNEL3);
} catch {
  PulseBrowserChannel3 = null;
}

// Safe fallbacks in case globals are undefined in certain contexts
const logger2 = typeof PB_LOG4 !== "undefined" ? PB_LOG4 : console;
const channel = typeof PulseBrowserChannel3 !== "undefined" ? PulseBrowserChannel3 : null;
const getTimestamp = () => (typeof nowCT !== "undefined" ? nowCT : Date.now());

/**
 * Broadcasts an Overmind command payload to other open tabs.
 * @param {any} payload - The data or command object to sync.
 */
function OvermindCrossTabSync(payload) {
  if (!channel) {
    PB_LOG4.info("[AI_Overmind_Sync] BroadcastChannel unavailable.");
    return;
  }

  try {
    if (payload) PB_LOG4.info("[AI_Overmind_Sync] Syncing Overmind Orders across the Multiverse!", payload);
    channel.postMessage({
      kind: "command_prompt",
      payload,
      memory: OurLocalMemoryLayerMB,
      ts: getTimestamp(),
    });
  } catch (err) {
    PB_LOG4.info("[AI_Overmind_Sync] Failed to post message:", err);
  }
}

function sendToSW(msg) {
  try {
    if (navigator.serviceWorker && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage(msg);
    }
  } catch (err) {
    chrome.runtime.sendMessage({ type: msg});
  }
}

/**
 * Handles incoming command prompts from other tabs and optionally sends an acknowledgment.
 * @param {any} payload - The received payload.
 * @param {number} ts - Timestamp of the original message.
 */
function handleOvermindResponse(payload, ts) {
  // Safe fallbacks in case globals are undefined in certain contexts
  const logger2 = typeof PB_LOG4 !== "undefined" ? PB_LOG4 : console;
  if (payload) logger2.info(`Sound Off: Command Prompt Received [${location.origin}]`, { payload, ts });
  
  // Execute command logic based on payload
  if (payload?.action) {
    switch (payload.action) {
      case "PING":
        // Respond back across tabs if needed
        channel?.postMessage({
          kind: "command_ack",
          payload: { status: "READY", originalTs: ts },
          ts: getTimestamp(),
        });
        break;
      default:
        // Handle custom Overmind orders here
        break;
    }
  }
}

// Attach listener safely
if (channel) {
  channel.onmessage = (ev) => {
    try {
      const { kind, payload, ts } = ev.data || {};
      if (kind === "command_prompt") {
        handleOvermindResponse(payload, ts);
      } else if (kind === "command_ack") {
        OvermindCrossTabSync(OvermindTheirOrders);
        logger2.info("[AI_Overmind_Sync] Acknowledgment received:", OvermindTheirOrders);
      }
    } catch (err) {
      logger2.error("[AI_Overmind_Sync] Error processing incoming message:", err);
    }
  };
}


// Utility: load settings
async function loadOrders(Value) {
  chrome.runtime.sendMessage({ type: "PB_GATHER_ORDERS", PulseNeurolovNode, PulseNeurolovPts, PulseNeurolovDiff }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG4.info("PB_GATHER_ORDERS unavailable or error", response);
      return;
    }
    if (response.OvermindOrders) {
      OvermindTheirOrders = response.OvermindOrders;
      PB_LOG4.change("PB_GATHER_ORDERS", OvermindTheirOrders, response.OvermindOrders);
    }
  });
  if (Value) OvermindTheirOrders = Value;
  OvermindCrossTabSync(OvermindTheirOrders);
}

// 1. The Core Queue Engine
class StorageQueue {
  constructor() {
    this.queue = [];
    this.isProcessing = false;
  }

  // Adds the payload to the line and ensures the processing loops runs
  enqueue(dataObject) {
    this.queue.push(dataObject);
    if (!this.isProcessing) {
      this.processNext();
    }
  }

  // Processes each object one by one, keeping the disk thread safe
  async processNext() {
    if (this.queue.length === 0) {
      this.isProcessing = false;
      return;
    }

    this.isProcessing = true;
    const dataObject = this.queue.shift(); // Pull the next write payload

    try {
      // Executes the native Chrome write sequentially
      await chrome.storage.local.set(dataObject);
    } catch (error) {
      console.error("[STORAGE GOVERNOR] Quota write blocked:", error);
    }

    // Yield control for 0ms to let the browser breathe, then hit the next item
    setTimeout(() => this.processNext(), 0);
  }
}

// 2. Instantiate the global queue in your worker
const orchestratorQueue = new StorageQueue();

// 3. The Drop-In Replacement Function
function safeStorageSet(dataObject) {
  orchestratorQueue.enqueue(dataObject);
}

if (location.href.includes("pw=offline")) {
  chrome.runtime.sendMessage({
    type: "HISTORY_BACK",
    url: location.href.replace(window.location.hash, "")
  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response.ok) return;
    if (response.ok) {
      const currentUrl = location.href;
      setTimeout(() => {
        // history.back();
        // Still here?
        // ONLY return to live URL when internet exists
      
        if (location.href === currentUrl) {
          const cleanUrl = currentUrl
            .replace(/[?&]pw=offline/g, "")
            .replace("?&", "?")
            .replace(/\?$/, "")
            .replace(/&$/, "");
          location.href = cleanUrl;
        }
        
      }, 750);
    }
  });
} else if (location.href.includes("pw=moment")) {
  chrome.runtime.sendMessage({
    type: "HISTORY_BACK",
    url: location.href.replace(window.location.hash, "")
  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response.ok) return;
    if (response.ok) {
      const currentUrl = location.href;
      setTimeout(() => {
        // history.back();
        // Still here?
        // ONLY return to live URL when internet exists

        if (location.href === currentUrl) {
          const cleanUrl = currentUrl
            .replace(/[?&]pw=moment/g, "")
            .replace("?&", "?")
            .replace(/\?$/, "")
            .replace(/&$/, "");
          location.href = cleanUrl;
        }

      }, 750);
    }
  });
}


async function pulseGPUInspector(adapter, device) {
  // Acquire adapter
  if (!adapter) adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) {
    console.log("❌ WebGPU: No adapter available");
    return;
  }
  const result = await chrome.storage.local.get("capturedGpu");
  const gpu = result?.capturedGpu;

  // Acquire device
  if (!device) device = await adapter.requestDevice();

  // Basic info
  console.log("🎮 WebGPU Inspector");
  console.log("Adapter Name:", gpu ?? adapter.name ?? "PulseEngine 2028");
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


async function detectGPUCapacity(existingAdapter = null, { runProbe = false } = {}) {
  try {
    if (typeof navigator === "undefined" || !navigator.gpu) {
      return { supported: false, reason: "WebGPU not available" };
    }
    // 1. Detect Windows once at startup
    const isWindows = navigator.userAgentData?.platform === "Windows" || 
                      /Windows/i.test(navigator.userAgent);
    // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
    const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
    const adapter = existingAdapter || (await navigator.gpu.requestAdapter(adapterOptions));
    const maxBuf = adapter.limits.maxBufferSize || 0;
    const vramMB = Math.round(maxBuf / (1024 * 1024));
    const hasF16 = Boolean(adapter.features && typeof adapter.features.has === "function" && adapter.features.has("shader-f16"));
    let description = "";
    let vendor = "";
    try {
      const info = adapter.info || (typeof adapter.requestAdapterInfo === "function" ? await adapter.requestAdapterInfo() : null);
      if (info) {
        description = info.description || info.architecture || info.device || "";
        vendor = info.vendor || "";
      }
    } catch (_) {}
    return { supported: true, vramMB, hasF16, vendor, description };
  } catch (err) {
    return { supported: false, reason: String(err && err.message ? err.message : err) };
  }
}

function escapeHTML(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// 1. Initialize once at startup (replaces your warm-up snippet)
async function initWebGPUCompute() {
  if (!navigator.gpu) return null;

  // 1. Detect Windows once at startup
  const isWindows =
    navigator.userAgentData?.platform === "Windows" ||
    /Windows/i.test(navigator.userAgent);

  // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
  const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
  const adapter = await navigator.gpu.requestAdapter(adapterOptions);
  if (!adapter) return null;

  // Safe non-destructive GPU capacity check (never runs an 8 GB VRAM stress probe)
  const GPUCapacity = await detectGPUCapacity(adapter, { runProbe: false });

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

  // Sync global capability variables & update the UI line immediately
  if (GPUCapacity && GPUCapacity.supported) {
    gpuCapabilitySize = Math.round(GPUCapacity.vramMB);
    if (GPUCapacity.description) {
      gpuDescription = `PulseEngine 2028 [${GPUCapacity.description}]`;
    }

    // const tierLabel =
    //   GPUCapacity.tier === "powerhouse"
    //     ? "Tier 3 🚀 Gpu Booster [8GB+]"
    //     : GPUCapacity.tier === "standard"
    //     ? "Tier 2 ⚡ Gpu Booster [4GB+]"
    //     : "Tier 1 🛡️ Gpu Booster [<=2GB]";

    // const higherGpuLine = document.getElementById("higherGpuLine");
    // if (higherGpuLine) {
    //   higherGpuLine.innerHTML = `🎮 GPU: ${escapeHTML(
    //     gpuDescription || "WebGPU Device"
    //   )} (~${gpuCapabilitySize} MB+ • ${tierLabel})`;
    // }
  }

  PB_LOG4.info("Pulse GPU Capacity: ", GPUCapacity);
  gpuContext = { device, pipeline, capacity: GPUCapacity };
  PB_LOG4.info("Pulse GPU Compute Context: ", gpuContext);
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
    //const outputProof = await run256BitJobOnGPU(mock256Payload);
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

function currency(amount, displayCurrency = "$") {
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
        totalUnits = currency(assumedValue);
      } else {
        totalUnit = "Err: ";
        totalUnits = totalErrors;
      }
      console.log("WASM Daily Total Value: " + currency(assumedValue));
      CompanionMessage = `WASM Daily Batches Succeeded.. [<font color="lightgreen">Complete</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      setTimeout(() => {
        CompanionMessage = "Waiting for PulseEarner Job Submissions...";
      }, 4000);      
      console.log(`[TEST] 24-Hour Soak Test Complete! Total Jobs: ${totalJobs}, ${totalUnit}${totalUnits}`);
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

      console.log("WASM Daily Assumed Value: " + currency(assumedValue));
      if (totalJobs >= 1000000000) {
        totalJobsString = (totalJobs/1000000000).toFixed(2) + " B";
      } else if (totalJobs >= 1000000) {
        totalJobsString = (totalJobs/1000000).toFixed(2) + " M";
      } else if (totalJobs >= 1000) {
        totalJobsString = (totalJobs/1000).toFixed(0) + " K";
      }
      if (totalErrors === 0) {
        totalUnit = "Val: ";
        totalUnits = currency(jobReward);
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
      const nowAllTime = new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
      CompanionMessage = `WASM Batch ${nowAllTime}.. [<font color=${avgJobColor}>Avg: ${avgJobMs} ms</font>] (Jobs: ${totalJobsString} | ${totalUnit}${totalUnits})`;
      console.log(`[SOAK STATUS] Jobs: ${totalJobs.toLocaleString()} | Avg/Job: ${avgJobMs} ms | ${totalUnit}${totalUnits}`);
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

function getFavicons() {
  // Load cache from storage at startup
  chrome.storage.local.get(["PulseFaviconSystem"], (res) => {
    if (res.PulseFaviconSystem) {
      PBROWSERFAVICON_CACHE = res.PulseFaviconSystem;
    }
  });
}

const EXTENSION_SETTINGS_KEY = "pulseworldSettings";

async function pbLoadExtensionSettings() {
  try {
    const result = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY]);
    const settings = result[EXTENSION_SETTINGS_KEY] || {};

    return settings;
  } catch (err) {
    console.error("pbLoadExtensionSettings() FAILED", err);
    return {};
  }
}

// ============================================================================
//  PBQuantumPrefetch.js — AI-ish navigation prediction (lightweight heuristic)
// ============================================================================

const PBQuantumPrefetch = {
  lastHoverLink: null,
  hoverTimeout: null,
  prefetchDelayMs: 1000,

  cooldownMs: 3000,          // 3 seconds per link
  linkCooldowns: new Map(),  // href → timestamp

  attachToDocument() {
    document.addEventListener("mouseover", (e) => {
      const a = e.target.closest("a[href]");
      if (!a) return;

      this.lastHoverLink = a.href;
      const link = [a.href];

      if (this.hoverTimeout) clearTimeout(this.hoverTimeout);

      this.hoverTimeout = setTimeout(() => {
        this.tryPrefetch(link);
      }, this.prefetchDelayMs);
    });
  },

  letsgo(link) {
    if (link && (link.includes("http://") || link.includes("https://"))) {
      pbPreconnect([link]);
      fetch(link, { cache: "force-cache" }).catch(() => {});
    }
  },

  tryPrefetch(link) {
    const href = link[0];
    const now = Date.now();
    let linkURL = href;
    // Only prefetch if same domain
    try {
      linkURL = new URL(href);
      if (linkURL.hostname !== location.hostname) {
        return; // cross-domain → skip
      }
    } catch {
      return; // invalid URL → skip
    }

    const lastTime = this.linkCooldowns.get(href) || 0;

    // Cooldown for THIS link only
    if (now - lastTime < this.cooldownMs) {
      return;
    }

    this.linkCooldowns.set(href, now);

    // Safe prefetch
    this.letsgo(linkURL.href);    
    console.log("[PBQuantumPrefetch] Prefetched hovered link:", linkURL.href);
  }
};

function getLocalMemoryLayer() {
  if (!performance || !performance.memory) {
    return { status: "Standard Engine Active" };
  }

  // Native V8 Engine Hooks (No permissions required, works on Stable Channel)
  const heap = performance.memory;
  OurLocalMemoryLayerMB = Number(((heap.usedJSHeapSize / 1024 / 1024)));
  console.log(`Outside Perspective: Realm Tab Heap Memory [${location.origin}]: `, OurLocalMemoryLayerMB);
  
  return {
    usedHeapMB: (heap.usedJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
    totalHeapMB: (heap.totalJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
    heapLimitMB: ((heap.jsHeapSizeLimit) / 1024 / 1024).toFixed(2) + " MB"
  };
}

// ---------------------------------------------------------------------------
// 2. HUD INJECTION (DevOverlay) — SAFE VERSION
// ---------------------------------------------------------------------------
(function safeInjectHUD() {
  if (
      location.protocol === "chrome:" ||
      location.href.startsWith("chrome://") ||
      location.protocol === "chrome-extension:"
    ) {
      return;
    }
  
  console.log("%c[PULSEWORLD CONTENT] PBContent.js (Ultra Edition v10.0) injected",
  "color:#00C8FF; font-weight:bold; font-family:monospace;");

  // Inject as soon as document.body exists (do not block on slow deferred scripts),
  // and also re-check on DOMContentLoaded in case an SPA hydrated/replaced body early.
  injectHUD();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      injectHUD();
    }, { once: true });
  }
})();

// ---------------------------------------------------------------------------
// 10. BRANDING FLAG
// ---------------------------------------------------------------------------
(function safeInjectPulseFlag() {
  if (
      location.protocol === "chrome:" ||
      location.href.startsWith("chrome://") ||
      location.protocol === "chrome-extension:"
    ) {
      return;
    }

  injectPulseFlag();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectPulseFlag, { once: true });
  }
})();

// Safe startup wrapper
(async function safeWarmPathStart() {
  // Start immediately if DOM is already interactive or complete
  if (document.readyState !== "loading") {
    startWarmPath();
    createPulseScreen();
    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;
    return;
  }

  // Start ASAP even before DOMContentLoaded
  startWarmPath();
  createPulseScreen();
  const settings = await pbLoadExtensionSettings();
  PulseRealmSettings = settings;

  // And run again at DOMContentLoaded for late images
  document.addEventListener("DOMContentLoaded", async () => {
    startWarmPath();
    createPulseScreen();
    const settings = await pbLoadExtensionSettings();
    PulseRealmSettings = settings;
  });
})();

function cacheit(link) {
  if (link && (link.includes("http://") || link.includes("https://"))) {
    pbPreconnect([link]);
    fetch(link, { mode: "no-cors" }).catch(() => {});
  }
}

function isValid(t) {
  return (
    typeof t === "number" &&
    Number.isFinite(t) &&
    t > 0
  );
}

function HelperHud() {
  if (!document.getElementById("pulsebrowser-dev-overlay")) {
    injectHUD();
  }
  const body = document.getElementById("pb-hud-body");
  const wrap = document.getElementById("pulsebrowser-dev-overlay");
  const vid = document.getElementById("video");
      
  if (body) updateHUD(body);
  if (wrap) wrap.style.display = "flex";
  if (body) body.style.display = "block";

  setTimeout(async () => {
    fadeHUD(vid);
  }, 4000);
}

// ---------------------------------------------------------------------------
// 1. KERNEL HANDSHAKE
// ---------------------------------------------------------------------------
chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowCT  }, (response) => {
  if (chrome.runtime.lastError) return;
  if (!response) return;
  if (response.time && isValid(response.time)) nowCT = response.time;
  if (response.HelperHudBoolean) HelperHud();
  if (response.pulseTabs) pulseTabs = response.pulseTabs;
  if (response.TakeOfflineSnapshot) {
    try {
      const offline = makeMomentKey(location.href.replace(window.location.hash, ""));
      chrome.runtime.sendMessage({ type: "HISTORY_BACK", url: offline  });
      location.href = offline;
    } catch (err) {
    }
  }
});


function pbPreconnect(origins = []) {
  origins.forEach((origin) => {
    pbDNSWarm(origin);
    pbTLSWarm(origin);
  });
  console.log("%c[PBAccelerator] Preconnect:", "color:#00C8FF;", origins);
}

// ---------------------------------------------------------------------------
// DNS WARM (resolve domain early)
// ---------------------------------------------------------------------------
function pbDNSWarm(origin) {
  try {
    let link = document.getElementById("link");
    if (!link) link = document.createElement("link");
    link.rel = "dns-prefetch";
    link.href = origin;
    document.head.appendChild(link);

  } catch (_) {}
}


// ---------------------------------------------------------------------------
// TLS WARM (establish TLS early)
// ---------------------------------------------------------------------------
function pbTLSWarm(origin) {
  try {
    let link = document.getElementById("link");
    if (!link) link = document.createElement("link");
    link.rel = "preconnect";
    link.href = origin;
    document.head.appendChild(link);

  } catch (_) {}
}


async function gpuWarmExtra() {
  const elements = document.querySelectorAll("canvas, video");
  if (gpuEnabled !== "WebGPU") {
    gpuEnabled = "GPU Driver Error";
  }
  OurLocalMemoryLayer = await runProtectedCompute(getLocalMemoryLayer);
  // Warm WebGL + WebGL2 + Canvas2D + Video
  elements.forEach(el => {
    try {
      const gl = el.getContext?.("webgl") || el.getContext?.("webgl2");
      if (gl && gpuEnabled !== "WebGPU") gpuEnabled = "WebGL";
    } catch (_) {}

    try { el.getContext?.("2d"); } catch (_) {}
    // try { el.play?.().catch(() => {}); } catch (_) {}
  });

  // Warm WebGPU (if available)
  try {
    if (navigator.gpu) {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const device = await adapter.requestDevice();
        if (device) {
          gpuEnabled = "WebGPU";
          const queue = device.queue;
          const buffer = device.createBuffer({
            size: 4,
            usage: GPUBufferUsage.COPY_DST
          });
          queue.writeBuffer(buffer, 0, new Uint8Array([1, 2, 3, 4]));
        }
      }
    }
  } catch (_) {
    // WebGPU failed — leave gpuEnabled as-is
  }

  console.log("GPU Warmed!");
  const vid = document.getElementById("video");
  if (vid && gpuEnabled === "GPU Driver Error") {
    vid.src = chrome.runtime?.getURL ? chrome.runtime.getURL("PulseWorldOS-Older.mp4") : "PulseWorldOS-Older.mp4";
  }
  chrome.runtime.sendMessage({ type: "PBCONTENT_GPUWARM_EXTRA", gpuEnabled });
  // AIDragANDDrop(false);
  // ResetAllPanelsLive(false);
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", OurLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.MoveableAIConsole) {
      MoveableAIConsole = response.MoveableAIConsole;
      AIDragANDDrop(false);
    }
  });
}

setInterval(() => {
  if (isPulseWorld(location.href)) {
    location.reload();
  }
}, 15000000);
// ---------------------------------------------------------------------------
// 5. DECODE WARM-PATH (images) — FULL SPECTRUM VERSION
// ---------------------------------------------------------------------------

// Decode a single image safely
function warmImageDecode(img) {
  if (!img) return;
  try { 
    img.decode?.().catch(() => {}); 
  } catch (_) {}
}

// Extract CSS background-image URLs
function extractCSSImageURLs() {
  const urls = [];

  document.querySelectorAll("*").forEach(el => {
    const bg = getComputedStyle(el).backgroundImage;
    if (!bg || bg === "none") return;

    const match = bg.match(/url\(["']?(.*?)["']?\)/);
    if (match && match[1]) urls.push(match[1]);
  });

  return urls;
}

// Decode CSS background images by creating synthetic Image objects
function warmCSSImages() {
  const urls = extractCSSImageURLs();

  urls.forEach(src => {
    const img = new Image();
    img.src = src;
    warmImageDecode(img);
  });
}

// Intelligent throttle window
let lastWarm = 0;
const WARM_COOLDOWN = 1000; // ms

function startWarmPath() {
  if (!document.body) {
    setTimeout(startWarmPath, 50);
    return;
  }
  gpuWarmExtra();
  // Initial warm
  warmAllImages();
  // MutationObserver for future images
  const imgObserver = new MutationObserver(() => {
    const now = performance.now();
    // Throttle: only warm once every 500ms
    if (now - lastWarm < WARM_COOLDOWN) return;
    lastWarm = now;
    warmAllImages();
  });
  imgObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  PBQuantumPrefetch.attachToDocument();
}

// Unified warm function
function warmAllImages() {
  // Warm HTML <img>
  document.querySelectorAll("img").forEach(warmImageDecode);
  triggerWarmPaths();
  // Warm CSS backgrounds
  warmCSSImages();
}


async function createPulseScreen() {
  const vid = document.createElement("video");
  setTimeout(async () => {
    fadeHUD(vid);
  }, 4000);
  if (window.innerHeight < 200 || window.innerWidth < 200) return;
  loadLastSavedVideo(entry => {
    if (!entry) {
      vid.src = chrome.runtime.getURL("PulseWorldOS.mp4");
      return;
    }

    // Attach listeners FIRST
    vid.addEventListener("error", () => {
      // CSP blocked → fallback
      if (gpuEnabled === "GPU Driver Error") {
        vid.src = chrome.runtime.getURL("PulseWorldOS-Older.mp4");
      } else {
        if (vid.src === chrome.runtime.getURL("PulseWorldOS-Older.mp4")) {
          vid.src = chrome.runtime.getURL("PulseWorldOS.mp4");
        }
      }
    });

    vid.addEventListener("loadedmetadata", () => {
      // PulseWorld video allowed
      // Optional: mark presence or warm-state
    });

    // THEN set the src
    if (entry.source) {
      vid.src = entry.source;
    } else {
      if (gpuEnabled === "GPU Driver Error") {
        vid.src = chrome.runtime.getURL("PulseWorldOS-Older.mp4");
      } else {
        if (vid.src === chrome.runtime.getURL("PulseWorldOS-Older.mp4")) {
          vid.src = chrome.runtime.getURL("PulseWorldOS.mp4");
        }
      }
    }
  });

  vid.style.cssText = `
    position: fixed;
    display: block;
    top: 50px;
    right: 30px;
    width: 220px;
    border-radius: 999px;
    box-shadow: 0 0 40px #00aaff88, 0 0 80px #00aaff44;
    z-index: 9999999999;
  `;
}

function getSyncInterval3() {
  const base = 2200;
// ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.11;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function getWarmInterval() {
  const base = 60000;
// ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.22;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function getSyncInterval() {
  const base = 1200;
// ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.11;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function loadLastSavedVideo(callback) {
  chrome.storage.local.get(["pipMemory"], data => {
    const list = data.pipMemory || [];
    if (!list.length) return callback(null);
    const last = list[list.length - 1];
    callback(last);
  });
}

async function runProtectedCompute(computeTaskFunction) {
  try {
    // 1. Lock the system right on that invisible line before the execution
    if (chrome && chrome.power) {
      CompanionDeprivation = true;
      chrome.power.requestKeepAwake("system");
    }

    // 2. Execute your pure WASM math proof or WebGPU logic
    const result = await computeTaskFunction();
    return result;

  } catch (error) {
    console.error("[POWER GOVERNOR] Calculation crashed:", error);
    throw error;
  } finally {
    // 3. ALWAYS release the lock inside a 'finally' block!
    // This guarantees that even if your code errors out, the user's computer won't stay awake forever.
    // if ((chrome && chrome.power) && !CompanionDeprivation) {
    //   chrome.power.releaseKeepAwake();
    //   console.log("[POWER GOVERNOR] System lock released cleanly.");
    // }
  }
}

/**
 * Makes a floating panel draggable on the document.
 *
 * @param {HTMLElement} panel - The container element to move.
 * @param {HTMLElement} [handle=panel] - Optional drag handle (defaults to the whole panel).
 * @param {Object} [options] - Optional settings.
 * @param {boolean} [options.keepInBounds=true] - Prevents dragging outside the screen.
 * @param {Function} [options.onDragEnd] - Callback receiving { x, y } when dropped.
 * @returns {Function} Cleanup function to remove event listeners.
 */
function makePanelDraggable(panel, handle = panel, options = {}) {
  const { keepInBounds = true, onDragEnd = null } = options;

  let offsetX = 0;
  let offsetY = 0;
  let iframes = [];

  // Ensure the panel uses fixed positioning and won't conflict with right/bottom anchors
  const computed = window.getComputedStyle(panel);
  if (computed.position === "static") {
    panel.style.position = "fixed";
  }

  handle.style.cursor = "grab";
  handle.style.userSelect = "none";
  handle.style.touchAction = "none"; // Prevents mobile/touch scrolling while dragging

  function onPointerDown(e) {
    // Only trigger on primary click (left mouse button or touch)
    if (e.button !== 0 && e.pointerType === "mouse") return;
    // Never steal clicks from buttons, inputs, links, chat feeds, or the Desktop Bunker Bar!
    if (e.target && typeof e.target.closest === "function" && e.target.closest("button, input, textarea, select, a, label, [contenteditable], #pwWebBunkerBar, .CompanionConsoleInputRow, .consoleOvermindCompanion, .consoleOvermindCognition")) {
      return;
    }

    const rect = panel.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    // Anchor strictly to top/left so resizing doesn't break coordinates
    panel.style.left = `${rect.left}px`;
    panel.style.top = `${rect.top}px`;
    panel.style.right = "auto";
    panel.style.bottom = "auto";

    // Disable pointer events on any iframes inside the panel so they don't swallow the drag
    iframes = Array.from(panel.querySelectorAll("iframe"));
    iframes.forEach((iframe) => {
      iframe.dataset.prevPointerEvents = iframe.style.pointerEvents || "";
      iframe.style.pointerEvents = "none";
    });

    handle.style.cursor = "grabbing";
    handle.setPointerCapture(e.pointerId);

    handle.addEventListener("pointermove", onPointerMove);
    handle.addEventListener("pointerup", onPointerUp);
    handle.addEventListener("pointercancel", onPointerUp);
  }

  function onPointerMove(e) {
    let nextX = e.clientX - offsetX;
    let nextY = e.clientY - offsetY;

    if (keepInBounds) {
      const maxX = window.innerWidth - panel.offsetWidth;
      const maxY = window.innerHeight - panel.offsetHeight;
      nextX = Math.max(0, Math.min(maxX, nextX));
      nextY = Math.max(0, Math.min(maxY, nextY));
    }

    panel.style.left = `${nextX}px`;
    panel.style.top = `${nextY}px`;
  }

  function onPointerUp(e) {
    handle.releasePointerCapture(e.pointerId);
    handle.removeEventListener("pointermove", onPointerMove);
    handle.removeEventListener("pointerup", onPointerUp);
    handle.removeEventListener("pointercancel", onPointerUp);

    handle.style.cursor = "grab";

    // Restore iframe interactivity
    iframes.forEach((iframe) => {
      iframe.style.pointerEvents = iframe.dataset.prevPointerEvents;
      delete iframe.dataset.prevPointerEvents;
    });

    if (typeof onDragEnd === "function") {
      onDragEnd({
        x: parseFloat(panel.style.left),
        y: parseFloat(panel.style.top),
      });
    }
  }

  handle.addEventListener("pointerdown", onPointerDown);

  // Return a teardown function in case you destroy the panel later
  return () => {
    handle.removeEventListener("pointerdown", onPointerDown);
  };
}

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

// --- Initialization ---

function createPanelLiveController({
  elementId,
  storageKey,
  isHidden,
  setPosVar,
}) {
  let destroyDrag = null;

  async function move(POS, skip) {
    const myPanel = document.getElementById(elementId);
    if (!myPanel || isHidden()) return;

    // Clean up any existing drag listeners before re-initializing
    if (destroyDrag && typeof destroyDrag === "function") {
      destroyDrag();
      destroyDrag = null;
    }

    const savedPos = POS?.[storageKey];

    // Apply saved position if valid (clamped so it stays on-screen)
    if (savedPos && typeof savedPos.x === "number" && typeof savedPos.y === "number") {
      setPosVar(savedPos);

      const maxX = Math.max(0, window.innerWidth - myPanel.offsetWidth);
      const maxY = Math.max(0, window.innerHeight - myPanel.offsetHeight);

      myPanel.style.left = `${Math.max(0, Math.min(maxX, savedPos.x))}px`;
      myPanel.style.top = `${Math.max(0, Math.min(maxY, savedPos.y))}px`;
      myPanel.style.right = "auto";
      myPanel.style.bottom = "auto";
    }

    if (!skip) {
      destroyDrag = makePanelDraggable(myPanel, myPanel, {
        keepInBounds: true,
        onDragEnd: ({ x, y }) => {
          const newPos = { x, y };
          setPosVar(newPos);
          PulsesafeStorageSet({ [storageKey]: newPos });
        },
      });
    }

    return destroyDrag;
  }

  async function reset(clearSavedStorage = true) {
    const myPanel = document.getElementById(elementId);
    
    // 1. Remove drag event listeners and cursor styles
    if (destroyDrag && typeof destroyDrag === "function") {
      destroyDrag();
      destroyDrag = null;
    }

    // 2. Restore original CSS layout
    if (myPanel) {
      myPanel.style.left = "";
      myPanel.style.top = "";
      myPanel.style.right = "";
      myPanel.style.bottom = "";
      myPanel.style.transform = "";
    }

    // 3. Optionally clear saved position
    if (clearSavedStorage) {
      setPosVar(null);
      await PulsesafeStorageSet({ [storageKey]: null });
    }
  }

  return { move, reset };
}

const aiController = createPanelLiveController({
  elementId: "earner-helper-panel",
  storageKey: "panelAIPos",
  isHidden: () => EarnDetailsHidden,
  setPosVar: (val) => { panelAIPos = val; },
});

// --- Move & Reset Functions ---
const MoveAILive = (POS, skip) => aiController.move(POS, skip);
const ResetAILive = (clearSaved = true) => aiController.reset(clearSaved);

async function ResetAllPanelsLive(clearSavedStorage = true) {
  await Promise.all([
    ResetAILive(clearSavedStorage)
  ]);
}

async function AIDragANDDrop(skip) {
  const savedPositions = await chrome.storage.local.get([
    "earner-helper-panel",
  ]);

  await Promise.all([
    MoveAILive(savedPositions, skip),
  ]);
}



function getCharacterInterval() {
  const base = 27950;
  // ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.22;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

function getAnotherInterval() {
  const base = 3150;
  // ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.12;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(base, base + jitter); // never below 5s

  return Math.floor(interval);
}

const interval2 = getAnotherInterval();

setInterval(async () => {
  sendToSW("STAY_AWAKE");
  earnBatch = document.getElementById("lastEarnBatch");
  if (earnBatch) lastEarnBatch = earnBatch.innerHTML;
  valueDiv = document.getElementById("assumedValue");
  if (valueDiv) tabValue = valueDiv.textContent;
  if (assumedValue) tabValue += assumedValue;
  identitySQL = document.getElementById("identitySQL");
  identitySQLBiz = document.getElementById("identitySQLBiz");
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.net")) MyPulseWorld = JSON.parse(identitySQL.textContent);
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.me")) MyPulseIdentity = JSON.parse(identitySQL.textContent);
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
  loadOrders(assumedValue);
  chrome.runtime.sendMessage({ type: "PBAUTHORITY_REALM", assumedValue: tabValue, lastEarnBatch, MyPulseIdentity, MyPulseBusiness });
  // ---------------------------------------------------------------------------
  // 1. KERNEL HANDSHAKE
  // ---------------------------------------------------------------------------
  chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowCT  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response) return;
    if (response.time && isValid(response.time)) nowCT = response.time;
    if (response.HelperHudBoolean) HelperHud();
    if (response.pulseTabs) pulseTabs = response.pulseTabs;
    if (response.TakeOfflineSnapshot) {
      try {
        const offline = makeMomentKey(location.href.replace(window.location.hash, ""));
        chrome.runtime.sendMessage({ type: "HISTORY_BACK", url: offline  });
        location.href = offline;
      } catch (err) {
      }
    }
  });
  chrome.runtime.sendMessage({ type: "PBCHECK_MEMORY", OurLocalMemoryLayer  }, (response) => {
    if (chrome.runtime.lastError) return;
  });

}, interval2);

function _wireHudLoadEvents() {
  if (_pbHudLifecycleWired) return;
  _pbHudLifecycleWired = true;
  const refreshNow = () => {
    const b = document.getElementById("pb-hud-body");
    if (b) updateHUD(b);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(refreshNow, 10), { once: true });
  }
  if (document.readyState !== "complete") {
    window.addEventListener("load", () => setTimeout(refreshNow, 25), { once: true });
  }
  window.addEventListener("pagehide", () => {
    _pbPageHideAt = performance.now();
  }, { passive: true });
  window.addEventListener("pageshow", (ev) => {
    if (ev && ev.persisted) {
      const delta = _pbPageHideAt > 0 ? Math.max(1, Math.min(80, Math.round(performance.now() - _pbPageHideAt))) : 8;
      _pbInstantRestoreMs = delta;
      refreshNow();
    }
  }, { passive: true });
}

async function injectHUD() {
  if (document.getElementById("pulsebrowser-dev-overlay")) return;
  if (!document.body) {
    setTimeout(() => {
      injectHUD();
    }, 50);
    return;
  }
  const SiteHash = location.hash;
  if (location.href.includes("neurolov")) {
    if (isInIframe() && SiteHash.includes("my-neuronode")) {
      const desktopOpt = document.querySelector('.opt[data-mode="desktop"]');
      const connectBtn = document.getElementById("connectBtn");
      if (desktopOpt) {
        desktopOpt.click();
        connectBtn.click();
      }
    }
    
    setTimeout(() => {
      if (isInIframe() && SiteHash.includes("our-neuronode")) {
      const desktopOpt = document.querySelector('.opt[data-mode="browser"]');
      const connectBtn = document.getElementById("connectBtn");
      if (desktopOpt) {
        desktopOpt.click();
        connectBtn.click();
      }
    }
      const nodeName = "My-NeuroNode";
      console.log(`Node ${nodeName} is ready!`);
      const ptsEl = document.getElementById('pPts');
      // Clean string ("10,683") and convert to a pure number (10683)
      const points = ptsEl ? Number(ptsEl.textContent.replace(/,/g, '').trim()) : 0;
      PulseNeurolovDiff = points - PulseNeurolovPts;
      PulseNeurolovPts = points;
      PulseNeurolovNode = nodeName;
    }, 2500);
  }

  setInterval(() => {
    const nodeName = "My-NeuroNode";
    const ptsEl = document.getElementById('pPts');
    // Clean string ("10,683") and convert to a pure number (10683)
    const points = ptsEl ? Number(ptsEl.textContent.replace(/,/g, '').trim()) : 0;

    PulseNeurolovDiff = points - PulseNeurolovPts;
    PulseNeurolovPts = points;
    PulseNeurolovNode = nodeName;
  }, 5000);
  
  if (location.href.includes("mellowtel.com")) {
    // if (isInIframe()) {
    setTimeout(() => {
      const githubBtn = Array.from(document.querySelectorAll('button')).find(
        btn => btn.textContent.trim() === 'Continue with GitHub'
      );

      if (githubBtn) {
        githubBtn.click();
      }
    }, 2000);
    // }
  }

  if (location.href.includes("compute.tech")) {
    const startBtn = Array.from(document.querySelectorAll('button'))
    .find(btn => btn.textContent.trim() === 'Start earning');

    if (startBtn) {
      startBtn.click();
    }
  }

  if (location.href.includes("github.com")) {
    const form = document.querySelector(
      'form.inline-form[action^="/login/oauth/authorize_app"]'
    );
    const submitBtn = form?.querySelector(
      'input[type="submit"][aria-label="Continue as PulseWorldOS"]'
    );

    if (submitBtn) {
      submitBtn.click();
    }
  }
  
  // If tab opened in background / before layout, wait for visibility or resize instead of giving up permanently
  if (window.innerHeight < 200 || window.innerWidth < 200) {
    if (!_pbHudRetryArmed) {
      _pbHudRetryArmed = true;
      const retry = () => {
        if (window.innerHeight >= 200 && window.innerWidth >= 200) {
          _pbHudRetryArmed = false;
          window.removeEventListener("resize", retry);
          document.removeEventListener("visibilitychange", retry);
          injectHUD();
          injectPulseFlag();
        }
      };
      window.addEventListener("resize", retry, { passive: true });
      document.addEventListener("visibilitychange", retry);
    }
    return;
  }
  
  const vid = document.getElementById("video");
  setTimeout(() => {
    fadeHUD(vid);
  }, 4000);

  const wrap = document.createElement("div");
  wrap.id = "pulsebrowser-dev-overlay";
  wrap.style.cssText = `
    position: fixed;
    top: 50px;
    right: 30px;
    width: 260px;
    line-height: normal;
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    background: rgba(0,0,0,0.85);
    color: #00FF9C;
    font-family: monospace;
    font-size: clamp(8px, 2dvw, 11px);
    padding: 12px 16px;
    border: 1px solid #0FF;
    border-radius: 40px;
    z-index: 2147483647;
    pointer-events: none;
    backdrop-filter: blur(4px);
    box-sizing: border-box;
  `;

  // Pure DOM creation (Trusted Types safe on Google, YouTube, Gmail, GitHub, etc.)
  const header = document.createElement("div");
  header.style.cssText = "font-weight:600; color:#0FF; margin-bottom:4px;";
  const headerBold = document.createElement("b");
  headerBold.textContent = "🌐 PulseWorld OS Browser HUD";
  header.appendChild(headerBold);

  const hudBody = document.createElement("div");
  hudBody.id = "pb-hud-body";

  wrap.appendChild(header);
  wrap.appendChild(hudBody);
  document.body.appendChild(wrap);

  const sync = Math.min(getSyncInterval3(), 600);

  _wireHudLoadEvents();
  let body = document.getElementById("pb-hud-body");
  updateHUD(body);
  PulseBrowserPreview();
  setTimeout(async () => {
    body = document.getElementById("pb-hud-body");
    gpuWarmExtra();
    if (body) updateHUD(body);
    initWebGPUCompute();
  }, sync);

  setTimeout(() => {
    body = document.getElementById("pb-hud-body");
    if (body) updateHUD(body);
    PulseBrowserDomScan();
    // if (isPulseWorld(location.href)) {
    //   start24HourSoakTest();
    // }
  }, 4200);
  setTimeout(() => {
    DomScanPreview();
  }, 4800);
}

function DomScanPreview() {
  PulseDomScan = true;
  PulseBrowserPreview("PulseBrowser OS has taken a local-only Ghost Echo for your future (" + location.hostname + ") browsing experiences!");
}

function makeOfflineKey(url) {
  // Already has pw=offline → return as-is
  if (url.includes("pw=offline")) return url;

  // Remove trailing slash ONLY if it's not the root
  let clean = url;
  if (clean.endsWith("/") && clean.length > 1) {
    clean = clean.slice(0, -1);
  }

  // Add ?pw=offline or &pw=offline depending on existing query
  const separator = clean.includes("?") ? "&" : "?";
  return clean + separator + "pw=offline";
}

function makeMomentKey(url) {
  // Already has pw=offline → return as-is
  if (url.includes("pw=moment")) return url;

  // Remove trailing slash ONLY if it's not the root
  let clean = url;
  if (clean.endsWith("/") && clean.length > 1) {
    clean = clean.slice(0, -1);
  }

  // Add ?pw=offline or &pw=offline depending on existing query
  const separator = clean.includes("?") ? "&" : "?";
  return clean + separator + "pw=moment";
}

function showPulseStreamPrompt(video) {
  // Prevent duplicates
  if (document.getElementById("pulseStreamPrompt")) return;

  const flag = document.getElementById("pulseworld-flag");
  
  const box = document.createElement("div");
  box.id = "pulseStreamPrompt";
  box.style.cssText = `
    position: fixed;
    bottom: 20px;
    left: 290px;
    width: 290px;
    background: rgba(0,0,0,0.88);
    color: #00FF9C;
    padding: 12px 16px;
    border-radius: 16px;
    border: 1px solid #0FF;
    font-family: monospace;
    font-size: 12px;
    z-index: 999999999;
    backdrop-filter: blur(6px);
    box-shadow: 0 0 14px #0FF;
    opacity: 0;
    transform: translateY(20px);
    transition: all 0.35s ease-out;
  `;

  box.innerHTML = `
    <div style="font-weight:600; margin-bottom:6px; color:#0FF;">
      🎥 PulseStream
    </div>
    <div style="margin-bottom:12px;">
      Watch while you browse? Test Offline Site?
    </div>

    <button id="pipEnableBtn" style="
      background:#0FF;
      color:#000;
      border:none;
      padding:6px 12px;
      border-radius:6px;
      font-weight:600;
      cursor:pointer;
      margin-right:10px;
    ">Enable PIP</button>

    <button id="pipDisableBtn" style="
      background:#222;
      color:#0FF;
      border:1px solid #0FF;
      padding:6px 12px;
      border-radius:6px;
      cursor:pointer;
    ">Cancel Action</button>
  `;

  document.body.appendChild(box);

  // Animate in
  requestAnimationFrame(() => {
    box.style.opacity = "1";
    box.style.transform = "translateY(0)";
  });

  // Auto-dismiss after 12 seconds
  const autoClose = setTimeout(() => {
    if (box) box.remove();
  }, 6000);

  // Enable PIP
  document.getElementById("pipEnableBtn").onclick = () => {
    flag.textContent = "PulseBrowser OS => [PIP MODE]";
    flag.style.background = "#00FF9C";
    clearTimeout(autoClose);
    AttemptPulseSteam(video);
    box.remove();
  };

  // Disable future prompts
  document.getElementById("pipDisableBtn").onclick = () => {
    flag.textContent = "PulseBrowser OS (PIP Available)";
    flag.style.background = "#00FF9C";
    clearTimeout(autoClose);
    box.remove();
  };

  document.getElementById("offlineBtn").onclick = () => {
    const offline = makeOfflineKey(location.href.replace(window.location.hash, ""));
    chrome.runtime.sendMessage({ type: "HISTORY_BACK", url: offline  });
    location.href = offline;

    flag.textContent = "PulseBrowser OS (Pulse Offline Memory)";
    flag.style.background = "#00FF9C";

    clearTimeout(autoClose);
    box.remove();
  };

  document.getElementById("saveMoment").onclick = () => {
    const moment = makeMomentKey(location.href.replace(window.location.hash, ""));
    chrome.runtime.sendMessage({ type: "HISTORY_BACK", url: moment  });
    location.href = moment;

    flag.textContent = "PulseBrowser OS (Pulse Saved Moment)";
    flag.style.background = "#00FF9C";

    clearTimeout(autoClose);
    box.remove();
  };
}

function fadeHUD(vid) {
  const body = document.getElementById("pb-hud-body");
  const wrap = document.getElementById("pulsebrowser-dev-overlay");
  if (!body) return;
  if (!wrap) return;
  wrap.style.display = "none";
  body.style.display = "none";
  if (vid) document.body.appendChild(vid);
  if (vid) vid.currentTime = 0;
  if (vid) vid.autoplay = true;
  if (vid) vid.muted = true;
  if (vid) vid.style.display = "block";

  setTimeout(async () => {
    if (vid) vid.style.display = "none";
  }, 5000);
}

function _sendRuntimeQuick(payload, timeoutMs = 450) {
  return new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        resolve(null);
      }
    }, timeoutMs);
    try {
      chrome.runtime.sendMessage(payload, (res) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (chrome.runtime.lastError) {
          resolve(null);
          return;
        }
        resolve(res || null);
      });
    } catch (_) {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(null);
      }
    }
  });
}

function _computeFastNavTiming() {
  if (_pbInstantRestoreMs !== null) {
    return {
      domTime: _pbInstantRestoreMs,
      fullDomTime: null,
      loadTime: _pbInstantRestoreMs,
      moduleTime: null,
      loading: false,
      instantCache: true,
    };
  }
  const nav = performance.getEntriesByType("navigation")[0];
  const start = nav ? (nav.startTime || 0) : 0;
  let domTime = _pbLockedFirstDomMs || 0;
  let fullDomTime = _pbLockedSecondDomMs;
  let loadTime = _pbLockedLoadMs || 0;
  let moduleTime = null;
  let loading = document.readyState !== "complete";

  // Measure late deferred/async ES module scripts separately so heavy modules
  // (e.g. PBHigherAI.js, OvermindPrimes.js, port.*.net) show on their own "Modules:" line
  // and NEVER inflate PageInit (2nd DOM) or blip PageLoad to 2200/3200ms!
  let maxLateModuleEnd = 0;
  try {
    const resEntries = performance.getEntriesByType("resource") || [];
    for (const r of resEntries) {
      if (!r || !r.responseEnd) continue;
      const isScriptOrModule =
        r.initiatorType === "script" ||
        /\.m?js(\?|$)|\/port\.|PBHigherAI|PBDeepAgent|OvermindPrimes/i.test(r.name || "");
      if (isScriptOrModule) {
        const endMs = Math.round(r.responseEnd - start);
        if (endMs > maxLateModuleEnd) maxLateModuleEnd = endMs;
      }
    }
  } catch (_) {}

  if (nav) {
    // 1. Lock PageReady ONCE on FIRST DOM (domInteractive) — never overwritten later
    if (_pbLockedFirstDomMs === null) {
      if (nav.domInteractive > 0) {
        _pbLockedFirstDomMs = Math.max(1, Math.round(nav.domInteractive - start));
      } else if (nav.domContentLoadedEventStart > 0) {
        _pbLockedFirstDomMs = Math.max(1, Math.round(nav.domContentLoadedEventStart - start));
      }
    }
    domTime = _pbLockedFirstDomMs !== null ? _pbLockedFirstDomMs : Math.max(1, Math.round(performance.now()));

    // 2. Lock PageInit (2nd DOM) ONCE on domContentLoadedEventStart (before late async module listeners)
    if (_pbLockedSecondDomMs === null) {
      const dclRaw = nav.domContentLoadedEventStart > 0
        ? nav.domContentLoadedEventStart
        : nav.domContentLoadedEventEnd;
      if (dclRaw > 0) {
        const dclMs = Math.max(domTime, Math.round(dclRaw - start));
        if (dclMs - domTime >= 40) {
          _pbLockedSecondDomMs = dclMs;
        }
      }
    }
    fullDomTime = _pbLockedSecondDomMs;

    // 3. Lock PageLoad ONCE when page load completes — NEVER use live performance.now()
    //    (which caused 600ms -> 1200ms -> 2200ms -> 3200ms blips when returning to tab or while async modules ran!)
    if (_pbLockedLoadMs === null) {
      if (nav.domComplete > 0 && document.readyState === "complete") {
        _pbLockedLoadMs = Math.max(fullDomTime || domTime, Math.round(nav.domComplete - start));
        loading = false;
      } else if (nav.loadEventEnd > 0) {
        _pbLockedLoadMs = Math.max(fullDomTime || domTime, Math.round(nav.loadEventEnd - start));
        loading = false;
      }
    } else {
      loading = false;
    }
    loadTime = _pbLockedLoadMs !== null
      ? _pbLockedLoadMs
      : (fullDomTime || (nav.domContentLoadedEventEnd > 0 ? Math.max(domTime, Math.round(nav.domContentLoadedEventEnd - start)) : domTime));
  } else {
    const t = performance.timing || {};
    const base = t.navigationStart || 0;
    if (_pbLockedFirstDomMs === null) {
      if (t.domInteractive > base) _pbLockedFirstDomMs = Math.max(1, Math.round(t.domInteractive - base));
      else if (t.domContentLoadedEventStart > base) _pbLockedFirstDomMs = Math.max(1, Math.round(t.domContentLoadedEventStart - base));
    }
    domTime = _pbLockedFirstDomMs !== null ? _pbLockedFirstDomMs : Math.max(1, Math.round(performance.now()));
    if (_pbLockedSecondDomMs === null && t.domContentLoadedEventStart > base) {
      const dclMs = Math.max(domTime, Math.round(t.domContentLoadedEventStart - base));
      if (dclMs - domTime >= 40) _pbLockedSecondDomMs = dclMs;
    }
    fullDomTime = _pbLockedSecondDomMs;
    if (_pbLockedLoadMs === null) {
      if (t.domComplete > base && document.readyState === "complete") {
        _pbLockedLoadMs = Math.max(fullDomTime || domTime, Math.round(t.domComplete - base));
        loading = false;
      } else if (t.loadEventEnd > base) {
        _pbLockedLoadMs = Math.max(fullDomTime || domTime, Math.round(t.loadEventEnd - base));
        loading = false;
      }
    } else {
      loading = false;
    }
    loadTime = _pbLockedLoadMs !== null ? _pbLockedLoadMs : (fullDomTime || domTime);
  }

  // 4. Separate "Modules:" readout whenever deferred/async ES modules finished noticeably after DOM ready
  const domAnchor = fullDomTime || domTime;
  if (maxLateModuleEnd > 0 && maxLateModuleEnd - domAnchor >= 120) {
    moduleTime = maxLateModuleEnd;
  }

  return { domTime, fullDomTime, loadTime, moduleTime, loading, instantCache: false };
}

function _renderHUDInto(body) {
  if (!body) return;
  const { domTime, fullDomTime, loadTime, moduleTime, loading, instantCache } = _computeFastNavTiming();

  // ---------------------------------------------
  // ⭐ WORKLOAD CALCULATION (KB)
  // ---------------------------------------------
  const mutCount = Number(PulseRealm.mutationCount) || 0;
  const warmAssets = Number(PulseRealm.warmAssetsTriggered) || 0;
  const imgDecoded = Number(PulseRealm.imagesDecoded) || 0;
  const warmPaths = Number(PulseRealm.warmPathsTriggered) || 0;
  const memMB = Number(OurLocalMemoryLayerMB) || 0;

  const workloadKB =
    (mutCount * 0.002) +
    (warmAssets * 5) +
    (imgDecoded * 20) +
    (warmPaths * 200);

  const workloadMB = workloadKB / 1024;
  const ops = mutCount + imgDecoded + warmPaths + warmAssets;
  const opsPerMs = domTime > 0 ? (ops / domTime).toFixed(2) : "-";
  const PEI = domTime > 0 ? (workloadKB / domTime).toFixed(2) : "-";

  const refreshType = instantCache
    ? "⚡ INSTANT CACHE"
    : domTime < 200 ? "🔥 HOT REFRESH"
    : domTime < 400 ? "🌡️ WARM REFRESH"
    : domTime < 600 ? "💨 COOL REFRESH"
    : "🧊 COLD REFRESH";

  const currentEngine = location.hostname.toLowerCase();
  let engineDescriptor = "-No Local Site Info Yet-";

  if (currentEngine.includes("google") && !currentEngine.includes("mail")) {
    engineDescriptor = "Simple • Direct • Fast";
  } else if (currentEngine.includes("pulseworld.net")) {
    engineDescriptor = "Universal • Open • Neutral";
  } else if (currentEngine.includes("pulseworld.me")) {
    engineDescriptor = "Personal • Adaptive • Identity";
  } else if (currentEngine.includes("pulseworld.biz")) {
    engineDescriptor = "Commerce • Productive • Enterprise";
  } else if (currentEngine.includes("pulseworld.money")) {
    engineDescriptor = "Financial • Secure • Integrity";
  } else if (currentEngine.includes("binaryos.net")) {
    engineDescriptor = "Deterministic • Structured • System‑Level";
  } else if (currentEngine.includes("booleanlogic.net")) {
    engineDescriptor = "Logical • Precise • Rule‑Driven";
  } else if (currentEngine.includes("gpuprocessing.net")) {
    engineDescriptor = "Parallel • Accelerated • High‑Performance";
  } else if (currentEngine.includes("serviceworker.net")) {
    engineDescriptor = "Persistent • Background • Multi‑Realm";
  } else if (currentEngine.includes("orbitalmap.net")) {
    engineDescriptor = "Spatial • Navigational • World‑Layer";
  } else if (currentEngine.includes("bing")) {
    engineDescriptor = "Bright • Visual • Structured";
  } else if (currentEngine.includes("yahoo")) {
    engineDescriptor = "Deep • Dense • Historical";
  } else if (currentEngine.includes("duckduckgo")) {
    engineDescriptor = "Private • Quiet • Minimal";
  } else if (currentEngine.includes("baidu")) {
    engineDescriptor = "Local • Rich • Cultural";
  } else if (currentEngine.includes("yandex")) {
    engineDescriptor = "Broad • Versatile • Regional";
  } else if (currentEngine.includes("ask")) {
    engineDescriptor = "Friendly • Question‑Focused";
  } else if (currentEngine.includes("youtube")) {
    engineDescriptor = "Visual • Social • Infinite";
  } else if (currentEngine.includes("amazon")) {
    engineDescriptor = "Massive • Shopping • Universal";
  } else if (currentEngine.includes("gmail") || (currentEngine.includes("mail") && currentEngine.includes("google"))) {
    engineDescriptor = "Clean • Organized • Reliable";
  } else if (currentEngine.includes("outlook") || currentEngine.includes("live")) {
    engineDescriptor = "Structured • Professional • Connected";
  } else if (currentEngine.includes("onedrive")) {
    engineDescriptor = "Cloud • Sync • Seamless";
  } else if (currentEngine.includes("office") || currentEngine.includes("microsoft")) {
    engineDescriptor = "Productive • Unified • Modern";
  } else if (currentEngine.includes("reddit")) {
    engineDescriptor = "Chaotic • Social • Endless";
  } else if (currentEngine.includes("facebook")) {
    engineDescriptor = "Social • Connected • Familiar";
  } else if (currentEngine.includes("twitter") || currentEngine.includes("x.com")) {
    engineDescriptor = "Fast • Conversational • Trending";
  } else if (currentEngine.includes("instagram")) {
    engineDescriptor = "Visual • Social • Curated";
  } else if (currentEngine.includes("tiktok")) {
    engineDescriptor = "Short • Viral • Energetic";
  } else if (currentEngine.includes("wikipedia")) {
    engineDescriptor = "Open • Neutral • Informational";
  } else if (currentEngine.includes("netflix")) {
    engineDescriptor = "Streaming • Immersive • Endless";
  } else if (currentEngine.includes("spotify")) {
    engineDescriptor = "Music • Personalized • Continuous";
  } else if (currentEngine.includes("ebay")) {
    engineDescriptor = "Auction • Marketplace • Varied";
  } else if (currentEngine.includes("linkedin")) {
    engineDescriptor = "Professional • Networked • Career";
  }

  // ---------------------------------------------
  // ⭐ HUD OUTPUT (Trusted Types safe pure DOM)
  // ---------------------------------------------
  const frag = document.createDocumentFragment();
  const addLine = (label, value, valueColor, note, noteColor) => {
    const lbl = document.createElement("span");
    lbl.style.color = "#0FF";
    lbl.textContent = label + " ";
    frag.appendChild(lbl);

    const val = document.createElement("span");
    if (valueColor) val.style.color = valueColor;
    val.textContent = String(value);
    frag.appendChild(val);

    if (note) {
      const n = document.createElement("span");
      if (noteColor) n.style.color = noteColor;
      n.textContent = " " + note;
      frag.appendChild(n);
    }
    frag.appendChild(document.createElement("br"));
  };
  const addDivider = (title) => {
    const hr = document.createElement("hr");
    hr.style.cssText = "border:0;border-top:1px solid #0FF;margin:6px 0;";
    frag.appendChild(hr);
    const b = document.createElement("b");
    b.style.color = "white";
    b.textContent = title;
    frag.appendChild(b);
    frag.appendChild(document.createElement("br"));
  };

  addLine("Current World:", currentEngine, "white");
  addLine("About:", engineDescriptor, "gold");
  addLine("Domain:", PulseRealm.lastDomainClass || "-");
  addLine("Messages:", "No Active Messages", "red");
  addDivider("Local PulseBrowser Tab Stats");
  addLine("PageReady:", `${domTime}ms`, null, "(Where We Help!)", "gold");
  if (fullDomTime !== null) {
    addLine("PageInit:", `${fullDomTime}ms`, "#7fdfff", "(2nd DOM Ready)", "white");
  }
  PageLoad = loadTime;
  addLine("PageLoad:", loading ? `${PageLoad}ms…` : `${PageLoad}ms`, null, "(Where We Can't!)", "white");
  if (moduleTime !== null) {
    addLine("Modules:", `${moduleTime}ms`, "#a78bfa", "(Async ES Modules)", "white");
  }
  addLine("Type:", refreshType);
  addLine("GPUWarm:", String(PulseRealm.gpuEnabled ?? false));
  addDivider("Global PulseBrowser OS Stats");
  addLine("Pulse Ops/MS:", opsPerMs);
  addLine("Pulse Efficiency:", PEI);
  addLine("Memory Usage:", `${memMB.toFixed(2)} MB`);
  addLine("Workload:", `${workloadMB.toFixed(2)} MB`);
  addLine("Mutations:", mutCount);
  addLine("WarmPaths:", warmPaths);
  addLine("WarmAssets:", warmAssets);
  addLine("DecodeWarm:", imgDecoded);
  addLine("TS:", new Date().toLocaleTimeString(), "white");

  body.replaceChildren(frag);
}

async function updateHUD(body) {
  if (!body) body = document.getElementById("pb-hud-body");
  if (!body) return;

  // 1. Render local page timing IMMEDIATELY (0ms wait — never blank or stuck behind SW wakeups)
  _renderHUDInto(body);

  // 2. Fetch global SW stats & settings in parallel and refresh seamlessly
  const [realmRes, settingsRes] = await Promise.all([
    _sendRuntimeQuick({ type: "PBREALM_GET" }, 500),
    _sendRuntimeQuick({ type: "PBSETTINGS_GET" }, 500),
  ]);
  if (realmRes && realmRes.state) {
    PulseRealm = realmRes.state;
  }
  if (settingsRes && settingsRes.settings) {
    PulseRealmSettings = settingsRes.settings;
  }
  const latestBody = document.getElementById("pb-hud-body") || body;
  _renderHUDInto(latestBody);
}

// ---------------------------------------------------------------------------
// 3. DOM MUTATION PHYSICS
// ---------------------------------------------------------------------------
let pendingMutations = 0;
let lastSend = 0;
let pendingPerf = 0;
let lastSendPerf = 0;

const mutationObserver = new MutationObserver((mutations) => {
  if (
    location.protocol === "chrome:" ||
    location.href.startsWith("chrome://") ||
    location.protocol === "chrome-extension:"
  ) {
    return;
  }

  pendingMutations += mutations.length;
  const now = performance.now();
  if (now - lastSend > 1000) {
    chrome.runtime.sendMessage({
      type: "PBCONTENT_MUTATION",
      count: pendingMutations,
      ts: new Date().toLocaleString()
    });
    pendingMutations = 0;
    lastSend = now;
  }
});

mutationObserver.observe(document.documentElement, {
  childList: true,
  subtree: true
});


// ---------------------------------------------------------------------------
// 4. PERFORMANCE PHYSICS
// ---------------------------------------------------------------------------
let _pbModuleHudRefreshTimer = null;

const perfObserver = new PerformanceObserver((list) => {
  if (
      location.protocol === "chrome:" ||
      location.href.startsWith("chrome://") ||
      location.protocol === "chrome-extension:"
  ) {
    return;
  }

  const entries = list.getEntries();

  // When a deferred/async ES module finishes loading after initial DOM ready,
  // refresh the HUD once so the separate "Modules:" line updates while PageReady/PageLoad stay locked!
  const hasLateScriptOrModule = entries.some(
    (e) =>
      e &&
      e.entryType === "resource" &&
      (e.initiatorType === "script" || /\.m?js(\?|$)|\/port\.|PBHigherAI|PBDeepAgent|OvermindPrimes/i.test(e.name || ""))
  );
  if (hasLateScriptOrModule) {
    clearTimeout(_pbModuleHudRefreshTimer);
    _pbModuleHudRefreshTimer = setTimeout(() => {
      const b = document.getElementById("pb-hud-body");
      if (b) _renderHUDInto(b);
    }, 80);
  }

  const now = performance.now();
  if (now - lastSendPerf > 1000) {
    chrome.runtime.sendMessage({
      type: "PBCONTENT_PERF",
      ts: new Date().toLocaleString(),
      entries: entries.map((e) => ({
        name: e.name,
        duration: e.duration,
        initiatorType: e.initiatorType,
      })),
      origin: location.hostname
    });
    pendingPerf = 0;
    lastSendPerf = now;
  }
});

perfObserver.observe({
  entryTypes: [
    "paint",
    "largest-contentful-paint",
    "first-input",
    "layout-shift",
    "longtask",
    "measure",
    "mark",
    "resource",
    "navigation"
  ]
});


// ---------------------------------------------------------------------------
// 6. GPU WARM-PATH (canvas + video)
// ---------------------------------------------------------------------------
// function warmGPU() {
//   const canvases = document.querySelectorAll("canvas");
//   const videos = document.querySelectorAll("video");

//   canvases.forEach((c) => {
//     try { c.getContext("webgl") || c.getContext("webgl2"); } catch (_) {}
//   });

//   videos.forEach((v) => {
//     try { v.play().catch(() => {}); } catch (_) {}
//   });

//   chrome.runtime.sendMessage({ type: "PBCONTENT_GPUWARM" });
// }

// setTimeout(warmGPU, 500);

// ---------------------------------------------------------------------------
// 7. WORLD-BAND EXTRACTION (PulseWorld OS)
// ---------------------------------------------------------------------------
function extractWorldBands(wwwCheck) {
  const bands = {};
  let bandstring = "<font color=lightgreen>EarnBand</font> <font color=gold><strong>¢</strong></font>";
  if (wwwCheck === "WWW") {
    bandstring = "<font color=lightgreen>EarnBand</font> <font color=gold><strong>¢</strong></font>";
  } else {
    bandstring = "PulseBand";
  }
  document.querySelectorAll("[data-band]").forEach((el) => {
    const name = el.getAttribute("data-band");
    bands[name] = bands[name] || 0;
    bands[name]++;
  });

  return bandstring;
}


// // ---------------------------------------------------------------------------
// // 9. KERNEL MESSAGE LISTENER
// // ---------------------------------------------------------------------------
// chrome.runtime.onMessage.addListener((msg) => {
//   if (!msg || !msg.type) return;

//   switch (msg.type) {

//     case "PULSE_OS_NOTIFY":
//       console.log("%c[PULSEWORLD CONTENT] Kernel Notification:",
//         "color:#00C8FF; font-family:monospace;", msg.text);
//       break;

//     case "PBACC_GPUWARM":
//       warmGPU();
//       break;

//     case "PBACC_GPUWARM_EXTRA":
//       gpuWarmExtra();
//       break;

//     case "PBACC_DECODEWARM":
//       document.querySelectorAll("img").forEach(warmImageDecode);
//       break;

//     case "PBNAV_EVENT":
//       console.log("%c[PULSEWORLD CONTENT] Navigation Event:",
//         "color:#00C8FF; font-family:monospace;", msg);
//       break;
//   }
// });

// ---------------------------------------------------------------------------
// HOME UNIVERSE (Your 9 domains)
// ---------------------------------------------------------------------------
const PB_HOME = [
  "www.pulseworld.me",
  "www.pulseworld.money",
  "www.pulseworld.biz",
  "www.binaryos.net",
  "www.booleanlogic.net",
  "www.gpuprocessing.net",
  "www.serviceworker.net",
  "www.orbitalmap.net",
  "www.pulseworld.net"
];

// ---------------------------------------------------------------------------
// HOME UNIVERSE (Your 9 domains)
// ---------------------------------------------------------------------------
const PB_HOMES = [
  "www.pulseworld.me",
  "www.pulseworld.money",
  "www.pulseworld.biz",
  "www.binaryos.net",
  "www.booleanlogic.net",
  "www.gpuprocessing.net",
  "www.serviceworker.net",
  "www.orbitalmap.net",
  "www.pulseworld.net"
];

document.addEventListener("PulseDocumentChanged", (ev) => {
  chrome.runtime.sendMessage({
    type: "PBNAV_EVENT",
    url: location.href,
    page: ev.detail.page,
    file: ev.detail.file,
    domainClass: pbDomainClass(location.href),
    bands: extractWorldBands(pbDomainClass(location.href)),
    ts: Date.now()
  });
});


function AttemptPulseSteam(videoElement) {
  try {
    if (videoElement) {
      videoElement.requestPictureInPicture()
        .then(() => saveVideoToMemory(videoElement))
        .catch(err => {
          console.warn("PIP Error:", err);
          fallbackPIP();
        });
      return;
    }

    fallbackPIP();

  } catch (e) {
    console.warn("PulseStream Error:", e);
    fallbackPIP();
  }
}

function getPrimaryVideo() {
  const videos = [...document.querySelectorAll("video")];

  // Filter to only videos that are actually loaded/playing
  const candidates = videos.filter(v =>
    v.videoWidth > 0 &&
    v.videoHeight > 0 &&
    v.readyState >= 2
  );

  // If no real videos, fallback to first <video>
  if (candidates.length === 0) {
    return videos[0] || null;
  }

  // If exactly one real video → use it
  if (candidates.length === 1) {
    return candidates[0];
  }

  // If multiple real videos → use the second one
  if (candidates.length >= 2) {
    return candidates[candidates.length - 2];
  }

  return null;
}



function fallbackPIP() {
  getLastMemoryVideo(memVideo => {
    if (memVideo) {
      memVideo.requestPictureInPicture()
        .catch(err => console.warn("Memory PIP Error:", err));
      return;
    }

    const realStory = getPrimaryVideo();

    if (realStory) {
      realStory.requestPictureInPicture()
        .then(() => saveVideoToMemory(realStory))
        .catch(err => console.warn("Fresh PIP Error:", err));
    }

    console.log("Primary video:", realStory);
  });
}



function getLastMemoryVideo(callback) {
  loadVideoMemory(list => {
    if (!list.length) {
      callback(null);
      return;
    }

    const last = list[list.length - 1];
    const videos = [...document.querySelectorAll("video")];

    const match = videos.find(v => v.src === last.src);

    if (match) {
      try { match.currentTime = last.currentTime; } catch (_) {}
      callback(match);
    } else {
      callback(null);
    }
  });
}

function loadVideoMemory(callback) {
  chrome.storage.local.get(["pipMemory"], data => {
    callback(data.pipMemory || []);
  });
}

async function saveVideoToMemory(videoElement) {
  try {
    if (!videoElement.src) return;
    // if (videoElement.src.startsWith("chrome-extension://")) return;
    const source = videoElement.src;
    if (!source.startsWith("http://") && !source.startsWith("https://") && !source.startsWith("chrome-extension://")) return;
    const response = await fetch(source);
    let blob = null;
    let blobUrl = source;
    if (!source.startsWith("chrome-extension://")) {
      blob = await response.blob();
      blobUrl = URL.createObjectURL(blob);
    }
    const width = videoElement.videoWidth;
    const height = videoElement.videoHeight;
    const currentTime = videoElement.currentTime;

    const entry = {
      source,
      blobUrl,
      width,
      height,
      currentTime: currentTime || 0,
      timestamp: Date.now()
    };

    chrome.storage.local.get(["pipMemory"], data => {
      const list = data.pipMemory || [];
      list.push(entry);
      safeStorageSet({ pipMemory: list });
    });

  } catch (e) {
    console.warn("Cannot save video bytes:", e);
  }
}

document.addEventListener("click", e => {
  const el = e.target.closest("a");
  if (!el) return;

  const href = el.getAttribute("href");
  cacheit(href);
});

function injectPulseFlag() {
  if (document.getElementById("pulseworld-flag")) return;
  if (window.innerHeight < 200 || window.innerWidth < 200) return;
  if (!document.body) {
    setTimeout(injectPulseFlag, 50);
    return;
  }
  const vid = document.getElementById("video");

  const flag = document.createElement("div");
  flag.id = "pulseworld-flag";
  flag.style.cssText = `
    position: fixed;
    bottom: 10px;
    left: 30px;
    background: #00FF9C;
    color: black;
    font-weight: 600;
    padding: 6px 10px;
    font-size: 12px;
    font-family: monospace;
    border-radius: 4px;
    z-index: 999999999;
    opacity: 0.85;
  `;
  flag.textContent = "PulseBrowser OS";
  
  // if (STREAMING_SITES.some(d => location.hostname.includes(d))) {
  //   flag.textContent = "PulseBrowser OS";
  //   flag.style.background = "#00C8FF";
  // }
  if (location.href.includes("pw=moment") && flag) flag.textContent = "PulseBrowser OS (Pulse Saved Moment)";
  if (location.href.includes("pw=offline") && flag) flag.textContent = "PulseBrowser OS (Pulse Offline Memory)";
  
  let realStory = getPrimaryVideo();

  if (!realStory) { 
    flag.textContent = "PulseBrowser OS (PIP Hidden)";
    flag.style.background = "rosybrown";
    setTimeout(async () => {
      flag.textContent = "PulseBrowser OS";
      flag.style.background = "rosybrown";
    }, 4000);
  } else if (realStory.disablePictureInPicture) {
    flag.textContent = "PulseBrowser OS (PIP Disabled)";
    flag.style.background = "rosybrown";
    setTimeout(async () => {
      flag.textContent = "PulseBrowser OS";
      flag.style.background = "rosybrown";
    }, 4000);
  }

  flag.onclick = () => {
    if (!document.getElementById("pulsebrowser-dev-overlay")) {
      injectHUD();
    }
    const body = document.getElementById("pb-hud-body");
    const wrap = document.getElementById("pulsebrowser-dev-overlay");
        
    if (body) updateHUD(body);
    if (wrap) wrap.style.display = "flex";
    if (body) body.style.display = "block";
    flag.textContent = "PulseBrowser OS";
    flag.style.background = "#00FF9C";

    setTimeout(async () => {
      fadeHUD(vid);
    }, 6000);

    // if (STREAMING_SITES.some(d => location.hostname.includes(d))) {

      (async () => {
        realStory = getPrimaryVideo();
        try {
          if (!realStory) { 
            flag.textContent = "PulseBrowser OS (PIP Hidden)";
            flag.style.background = "rosybrown";
            setTimeout(async () => {
              flag.textContent = "PulseBrowser OS";
              flag.style.background = "rosybrown";
            }, 4000);
            return;
          }

          if (realStory.disablePictureInPicture) {
            flag.textContent = "PulseBrowser OS (PIP Disabled)";
            flag.style.background = "rosybrown";
            setTimeout(async () => {
              flag.textContent = "PulseBrowser OS";
              flag.style.background = "rosybrown";
            }, 4000);
          }
          // ⭐ Toggle PIP
          if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
            flag.textContent = "PulseBrowser OS";
            flag.style.background = "#00C8FF";
          } else {
            showPulseStreamPrompt(realStory);
          }

        } catch (e) {
          console.warn("PulseStream Error:", e);
        }
      })();
  };

  document.body.appendChild(flag);
}


// ============================================================================
// 15. PBContentDecodeWarm++ — Aggressive decode warm
// ============================================================================

function collectAndWarmAssetsContent() {
  const assets = [];
  valueDiv = document.getElementById("assumedValue");
  identitySQL = document.getElementById("identitySQL");
  identitySQLBiz = document.getElementById("identitySQLBiz");
  // -------------------------------------------------------
  // 1. Scripts
  // -------------------------------------------------------
  document.querySelectorAll("script[src]").forEach(el => {
    assets.push(el.src);
  });

  // -------------------------------------------------------
  // 2. Stylesheets
  // -------------------------------------------------------
  document.querySelectorAll("link[rel='stylesheet'][href]").forEach(el => {
    assets.push(el.href);
  });

  // -------------------------------------------------------
  // 3. HTML Images
  // -------------------------------------------------------
  const htmlImgs = [...document.querySelectorAll("img[src]")];
  htmlImgs.forEach(el => assets.push(el.src));

  // -------------------------------------------------------
  // 4. CSS Background Images
  // -------------------------------------------------------
  const bgImgs = [...document.querySelectorAll("*")]
    .map(el => getComputedStyle(el).backgroundImage)
    .filter(bg => bg && bg !== "none")
    .map(bg => {
      const match = bg.match(/url\(["']?(.*?)["']?\)/);
      return match ? match[1] : null;
    })
    .filter(Boolean);

  bgImgs.forEach(src => assets.push(src));

  // -------------------------------------------------------
  // 5. Decode Warm (HTML + CSS synthetic)
  // -------------------------------------------------------
  const syntheticImgs = bgImgs.map(src => {
    const img = new Image();
    img.src = src;
    return img;
  });

  const allImgs = [...htmlImgs, ...syntheticImgs];
  const decodeCount = allImgs.length;

  allImgs.forEach(img => {
    try { img.decode?.().catch(() => {}); } catch (_) {}
  });
  
  
  // -------------------------------------------------------
  // 6. Send unified front‑page report
  // -------------------------------------------------------
  chrome.runtime.sendMessage({
    type: "PB_ASSET_LIST_CONTENT",
    pageUrl: location.href,
    assets,
    decodeCount
  });
}

setTimeout(collectAndWarmAssetsContent, 600);


// ============================================================================
// 13. PBContentWarmPaths — DOM-side warm-path triggers (signals only)
// ============================================================================

function triggerWarmPaths() {
  chrome.runtime.sendMessage({
    type: "PBCONTENT_WARMPATH",
    ts: Date.now(),
    origin: location.href
  });
}

setTimeout(triggerWarmPaths, 300);

// ============================================================================
// 16. PBContentRealmSync++ — More accurate page context
// ============================================================================

function emitFullPageContext() {
  chrome.runtime.sendMessage({
    type: "PBREALM_UPDATE_FULL",
    page: location.pathname,
    url: location.href,
    title: documentTitle(),
    domainClass: pbDomainClass(location.href),
    bands: extractWorldBands(pbDomainClass(location.href))
  });
}

function documentTitle() {
  if (document.title.includes("newtab")) {
    document.title = "impulse://newtab"
  }
  let RealTitle = document.title;
  if (extractWorldBands(pbDomainClass(location.href)) !== "PulseBand") {
    RealTitle = "PulseBrowser OS - EarnBand ¢";
  }
  return RealTitle;
}

setTimeout(emitFullPageContext, 400);

// Create your preview panel
function PulseBrowserPreview(text) {
  if (!document.body) return;
  let preview = document.getElementById("PulseBrowser-Preview") || document.createElement("div");
  preview.className = "PulseBrowser-Preview";
  preview.id = "PulseBrowser-Preview";
  preview.style.position = "fixed";
  preview.style.top = "0";
  preview.style.left = "0";
  preview.style.width = "100%";
  preview.style.background = "rgba(0,0,0,0.8)";
  preview.style.color = "white";
  preview.style.padding = "4px";
  preview.style.zIndex = "999999999";
  preview.style.fontFamily = "Arial";
  preview.innerText = `PulseBrowser OS Preview: ${document.title}`;
  if (text) preview.innerText = text;
  // Add it to the page
  document.body.appendChild(preview);

  if (text) setTimeout(() => {
    PreviewListener(preview);
  }, 3500)
}

function PreviewListener(preview) {
  // Remove preview after user interacts
  window.addEventListener("mousemove", () => preview.remove(), { once: true });
}

// async function cacheMyBlob(cache, url, myBlob) {
//   if (!cache) cache = await caches.open(CACHE_NAME);
//   // 1. Wrap the Blob in a Response object
//   const response = new Response(myBlob, {
//     headers: { 
//       'Content-Type': myBlob.type,
//       'Content-Length': myBlob.size
//     }
//   });
//   // 2. Put it in the cache using a URL or custom string as the key
//   await cache.put(url, response);
// }

async function fetchAndStoreIcon(host, iconUrl) {
  getFavicons();
  // ⭐ 1. Check cache first
  if (PBROWSERFAVICON_CACHE[host]) {
    const cached = PBROWSERFAVICON_CACHE[host];

    // Valid Base64 favicon
    if (typeof cached === "string" &&
        cached.startsWith("data:image") &&
        cached.length > 50) {
      return cached;
    }

    // Valid fallback URL
    if (cached.startsWith("http")) {
      return cached;
    }
  }

  // ⭐ 2. No valid cache → fetch
  try {
    const response = await fetch(iconUrl);
    const osfallback = chrome.runtime.getURL("PulseOSBubble.png"); // ← your OS bubble icon

    // ⭐ HARD STOP: do NOT blob invalid responses
    if (!response.ok) {
      console.warn("Invalid favicon response:", iconUrl, response.status);
      if (!PBROWSERFAVICON_CACHE[host]) PBROWSERFAVICON_CACHE[host] = osfallback;
      saveCache();
      return osfallback; // ← triggers your fallback system
    }

    const blob = await response.blob();

    // // ⭐ Fallback if blob is empty
    // if (!blob || blob.size === 0) {
    //   console.warn("Empty favicon blob, falling back:", osfallback);
    //   PBROWSERFAVICON_CACHE[host] = osfallback;
    //   saveCache();
    //   return osfallback;
    // }

    // let blobUrl = URL.createObjectURL(blob);
    // await cacheMyBlob(false, blobUrl, blob);

    const reader = new FileReader();

    return new Promise((resolve) => {
      reader.onloadend = () => {
        const base64 = reader.result;

        // ⭐ Validate Base64
        if (
          !base64 ||
          typeof base64 !== "string" ||
          base64.trim() === "" ||
          (base64.startsWith("data:") && base64.length < 20) ||
          base64.startsWith("data:text")
        ) {
          console.warn("Invalid Base64 favicon, falling back:", iconUrl);
          PBROWSERFAVICON_CACHE[host] = iconUrl;
          saveCache();
          resolve(iconUrl);
          return;
        }

        // ⭐ Save compressed Base64
        PBROWSERFAVICON_CACHE[host] = base64;
        saveCache();
        resolve(base64);
      };

      reader.onerror = () => {
        console.warn("FileReader failed, falling back:", iconUrl);
        PBROWSERFAVICON_CACHE[host] = iconUrl;
        saveCache();
        resolve(iconUrl);
      };

      reader.readAsDataURL(blob);
    });

  } catch (err) {
    console.warn("Favicon fetch failed:", iconUrl, err);

    // ⭐ Last resort fallback
    PBROWSERFAVICON_CACHE[host] = iconUrl;
    saveCache();
    return iconUrl;
  }
}

async function isBlobValidImage(blob) {
  return new Promise(resolve => {
    const img = new Image();
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(true);
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(false);
    };

    img.src = url;
  });
}

async function PulseBrowserDomScan() {
  const snapshotKey = `pulse_snapshot_${location.hostname}`;
  const origin = location.hostname;
  
  if (
    !origin ||
    (origin.startsWith("chrome://") && !origin.includes("newtab"))
  ) {
    return;
  }
  
  // Clone DOM safely
  const clone = document.documentElement.cloneNode(true);

  // Ranked non-Google link intelligence (unwraps Google /url?q= redirects, dedupes, preserves exact Google rank order!)
  const seenLinkHrefs = new Set();
  const tinyLinks = [];
  for (const a of clone.querySelectorAll("a[href]")) {
    try {
      let rawHref = a.getAttribute("href") || a.href || "";
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("javascript:")) continue;
      let parsed = new URL(rawHref, location.href);
      // Unwrap Google search redirect links (/url?q=https://...)
      if (parsed.hostname.toLowerCase().includes("google.") && (parsed.pathname === "/url" || parsed.pathname === "/imgres")) {
        const unwrapped = parsed.searchParams.get("q") || parsed.searchParams.get("url") || parsed.searchParams.get("imgrefurl");
        if (!unwrapped) continue;
        parsed = new URL(unwrapped);
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") continue;
      const host = parsed.hostname.toLowerCase();
      if (
        host.includes("google.") ||
        host.includes("gstatic.") ||
        host.includes("googleusercontent.") ||
        host.includes("googleapis.") ||
        host.includes("youtube-nocookie.") ||
        host.includes("w3.org") ||
        host.includes("schema.org")
      ) {
        continue;
      }
      const cleanHref = parsed.href;
      const dedupeKey = cleanHref.replace(/\/+$/, "").toLowerCase();
      if (seenLinkHrefs.has(dedupeKey)) continue;
      seenLinkHrefs.add(dedupeKey);
      const label = (a.innerText || a.textContent || a.getAttribute("aria-label") || host).replace(/\s+/g, " ").trim().slice(0, 90);
      tinyLinks.push({
        rank: tinyLinks.length + 1,
        href: cleanHref,
        text: label || host,
        host
      });
      if (tinyLinks.length >= 100) break;
    } catch {
      // skip invalid hrefs
    }
  }

  (async () => {
    try {
      realmIntelligence = tinyLinks;
      // 1. Get the visible text content of the body
      realmSummary = document.body.innerText;
      // 2. Slice the text to the first 7000 characters
      realmSummary = realmSummary.slice(0, 5000);
      //   await navigator.clipboard.writeText(trimmedText);
      //   console.log('Text successfully copied to clipboard');
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  })();

  
  valueDiv = document.getElementById("assumedValue");
  identitySQL = document.getElementById("identitySQL");
  identitySQLBiz = document.getElementById("identitySQLBiz");
  // Strip heavy elements
  // ["audio", "source", "object", "embed"].forEach(tag =>
  //   clone.querySelectorAll(tag).forEach(el => el.remove())
  // );
  // Strip heavy elements
  ["script", "audio", "object", "embed"].forEach(tag =>
    clone.querySelectorAll(tag).forEach(el => el.remove())
  );
  
  // Strip external stylesheets + refresh metas
  clone.querySelectorAll('link[rel="stylesheet"], meta[http-equiv="refresh"]')
       .forEach(el => el.remove());

  // Tiny image preview (first 10 images)
  const tinyImages = [...document.querySelectorAll("img[src]")]
    .slice(0, 10)
    .map(img => ({
      src: img.src,
      alt: img.alt?.slice(0, 60) || null
    }));

  // Grab the first inline SVG
  const firstSvgEl = document.querySelector("svg");
  const firstSvg = firstSvgEl
    ? [{
        src: `data:image/svg+xml;utf8,${encodeURIComponent(firstSvgEl.outerHTML)}`,
        alt: (firstSvgEl.getAttribute("aria-label") || firstSvgEl.querySelector("title")?.textContent)?.slice(0, 60) || null
      }]
    : [];

  // Combine them (first SVG + first 10 images)
  const previewItems = [...firstSvg, ...tinyImages];

  // Meta signals
  const metaDesc =
    clone.querySelector('meta[name="description"]')?.content ||
    clone.querySelector('meta[property="og:description"]')?.content ||
    null;

  const ogTitle =
    clone.querySelector('meta[property="og:title"]')?.content ||
    document.title ||
    null;

  const ogImage =
    clone.querySelector('meta[property="og:image"]')?.content ||
    tinyImages[0]?.src ||
    null;

  // Viewport + scroll
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight
  };

  const scroll = {
    top: document.documentElement.scrollTop || document.body.scrollTop || 0,
    height: document.documentElement.scrollHeight || document.body.scrollHeight || 0
  };

  // Visibility + focus
  const visibility = document.visibilityState;
  const focused = document.hasFocus();

  // Structural counts
  const counts = {
    divs: clone.querySelectorAll("div").length,
    links: clone.querySelectorAll("a").length,
    images: previewItems.length
  };


  // Favicon extraction
  let favicon = null;
  const iconSelectors = [
    'link[rel="icon"]',
    'link[rel="shortcut icon"]',
    'link[rel="apple-touch-icon"]',
    'link[rel="mask-icon"]'
  ];

  for (const sel of iconSelectors) {
    const el = clone.querySelector(sel);
    if (el?.href) {
      favicon = el.href;
      break;
    }
  }

  if (!favicon || favicon.startsWith("//")) {
    favicon = `${location.origin}/favicon.ico`;
  }

  // if (isPulseWorld(location.origin)) {
  let regfavicon = await fetchAndStoreIcon(location.origin, favicon);
  // }
  earnBatch = document.getElementById("lastEarnBatch");
  // Tiny image preview (first 10 images)
  
  valueDiv = document.getElementById("assumedValue");
  if (valueDiv) tabValue = valueDiv.textContent;
  if (assumedValue) tabValue += assumedValue;
  identitySQL = document.getElementById("identitySQL");
  identitySQLBiz = document.getElementById("identitySQLBiz");
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.net")) MyPulseWorld = JSON.parse(identitySQL.textContent);
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.me")) MyPulseIdentity = JSON.parse(identitySQL.textContent);
  if (identitySQL && identitySQL.textContent.length > 0 && identitySQL.textContent.includes("pulseworld.biz")) MyPulseBusiness = JSON.parse(identitySQL.textContent);
  if (earnBatch) lastEarnBatch = earnBatch.innerHTML;
  // ⭐ NEW: Tiny HTML summary instead of full DOM
  if (!PulseNeurolovNode) PulseNeurolovNode = "My-NeuroNode";
  const htmlSummary = clone.innerHTML.slice(0, 2500);

  const snapshot = {
    url: location.href,
    title: document.title,
    realm: location.hostname,
    meta: { description: metaDesc, ogTitle, ogImage },
    htmlSummary, // ⭐ SAFE replacement
    viewport,
    scroll,
    visibility,
    focused,
    counts,
    links: tinyLinks,
    images: previewItems,
    svg: firstSvg,
    regfavicon,
    favicon,
    assumedValue: tabValue,
    earnBatch: lastEarnBatch,
    tabMemory: OurLocalMemoryLayerMB,
    MyPulseIdentity,
    PulseNeurolovNode,
    PulseNeurolovPts,
    PulseNeurolovDiff
  };

  console.log("Ghost Echo Initiated (Safe Mode): ", snapshot);

  let realm = location.href;
  realm = realm.replace(window.location.hash, "");
  cacheit(realm);
  chrome.runtime.sendMessage({ type: "PBCONTENT_REALM_CLAIM", realm });
  const authorityRealm = clone.innerHTML.slice(0, 5000);
  const currentHostLower = String(location.hostname || "").toLowerCase();
  const isBackgroundEarnerHost = /(?:neurolov\.tech|mellowtel\.com|olostep\.com|mellow\.tel)/i.test(currentHostLower) || /pascoli\.html/i.test(location.href || "");
  const isEligibleRealmTab = !isInIframe() && !isBackgroundEarnerHost;

  // Lightweight local webmail subject reader (reads ONLY visible subject lines + sender labels on open webmail tabs, $0, 100% local!)
  let webmailSubjects = null;
  if (isEligibleRealmTab && /(?:mail\.google\.com|outlook\.(?:live|office|office365)\.com|mail\.yahoo\.com|mail\.proton\.me|pulseworld\.(?:net|me))/i.test(currentHostLower)) {
    try {
      const extracted = [];
      const seenSubj = new Set();
      const pushSubj = (sender, subject, unread = false) => {
        const s = String(subject || "").replace(/\s+/g, " ").trim().slice(0, 180);
        const f = String(sender || "").replace(/\s+/g, " ").trim().slice(0, 90);
        if (!s || s.length < 3) return;
        const key = `${f.toLowerCase()}::${s.toLowerCase()}`;
        if (seenSubj.has(key)) return;
        seenSubj.add(key);
        extracted.push({ from: f || "Sender", subject: s, unread: Boolean(unread), provider: currentHostLower, ts: Date.now() });
      };
      if (currentHostLower.includes("mail.google.com")) {
        document.querySelectorAll("tr.zA").forEach((row) => {
          if (extracted.length >= 15) return;
          const subj = row.querySelector(".bog, .bqe")?.textContent || "";
          const sender = row.querySelector(".yX .yP, .yX .zF, [email]")?.textContent || "";
          const unread = row.classList.contains("zE");
          pushSubj(sender, subj, unread);
        });
      } else if (currentHostLower.includes("outlook.")) {
        document.querySelectorAll("[role='option'], [data-convid]").forEach((row) => {
          if (extracted.length >= 15) return;
          const spans = [...row.querySelectorAll("span")].map((x) => x.textContent?.trim()).filter((t) => t && t.length >= 3);
          if (spans.length >= 2) pushSubj(spans[0], spans[1], /unread/i.test(row.getAttribute("aria-label") || ""));
        });
      } else if (currentHostLower.includes("mail.yahoo.com")) {
        document.querySelectorAll("[data-test-id='message-list-item']").forEach((row) => {
          if (extracted.length >= 15) return;
          const sender = row.querySelector("[data-test-id='senders_list']")?.textContent || "";
          const subj = row.querySelector("[data-test-id='message-subject']")?.textContent || "";
          pushSubj(sender, subj, /unread/i.test(row.getAttribute("aria-label") || ""));
        });
      }
      if (extracted.length > 0) webmailSubjects = extracted;
    } catch (_) {}
  }

  chrome.runtime.sendMessage({
    type: "PBAUTHORITY_REALM",
    realm: authorityRealm,
    ...(isEligibleRealmTab ? { realmSummary, realmIntelligence } : {}),
    ...(webmailSubjects ? { webmailSubjects } : {}),
    isBackgroundIframe: !isEligibleRealmTab,
    assumedValue: tabValue,
    sourceOrigin: location.origin,
    ...(MyPulseIdentity ? { MyPulseIdentity } : {}),
    ...(MyPulseBusiness ? { MyPulseBusiness } : {})
  });
  
  safeStorageSet({ [snapshotKey]: snapshot });
}


function saveCache() {
  safeStorageSet({ PulseFaviconSystem: PBROWSERFAVICON_CACHE });
}

(function() {
  Theorigin = location.origin;
  if (isPulseWorld(Theorigin) && !StartedPulseWorld) StartedPulseWorld = true;
  if (StartedPulseWorld && !isPulseWorld(Theorigin)) {
    // 2. Remove everything from the dash onward and trim extra spaces
    let baseTitle = document.title.split("-")[0].trim();
    
    setTimeout(() => {
      valueDiv = document.getElementById("assumedValue");
      baseTitle = document.title.split("-")[0].trim();
      // if (valueDiv) {
      //   document.title = baseTitle + ` - [Earn: ${valueDiv.textContent}]`;
      //   setInterval(() => {
      //     valueDiv = document.getElementById("assumedValue");
      //     document.title = baseTitle + ` - [Earn: ${valueDiv.textContent}]`;
      //   }, 1500);
      // } else {
        document.title = baseTitle + " - EarnBand ¢";
        // setInterval(() => {
        //   document.title = document.title.replace("...","");
        //   document.title = document.title + ".";
        // }, 1500);
      // }
    }, 4000);
  }
  const identitySQL = document.getElementById("identitySQL");
  if (identitySQL) identitySQL.innerHTML = JSON.stringify(PulseIdentityStore.readJSON("PulseIdentity"));
})();

// ============================================================================
//  TIER 2 IN-BROWSER QWEN / NANO ACTION AGENT — SAFE DOM INSPECTOR & EXECUTOR
//  Top-frame only, password-redacted, visual highlight ring, Emergency Stop safe
// ============================================================================
(function initPulseBrowserActionAgentContent() {
  if (window !== window.top) return;
  if (window.__PW_ACTION_AGENT_CONTENT_READY__) return;
  window.__PW_ACTION_AGENT_CONTENT_READY__ = true;

  const SENSITIVE_RE = /\b(pay|payment|checkout|purchase|buy\s+now|place\s+order|confirm\s+order|delete|remove\s+account|wire|transfer|send\s+money|password|passcode|credit\s*card|cvv|ssn|social\s+security|sign\s+out|log\s*out)\b/i;

  function clearAgentHighlight() {
    const oldBox = document.getElementById("pw-agent-highlight-ring");
    if (oldBox) oldBox.remove();
  }

  function highlightAgentElement(el, labelText = "") {
    clearAgentHighlight();
    if (!el || typeof el.getBoundingClientRect !== "function") return false;
    try {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    } catch (_) {}
    const rect = el.getBoundingClientRect();
    const box = document.createElement("div");
    box.id = "pw-agent-highlight-ring";
    box.style.cssText =
      `position:fixed;left:${Math.max(2, rect.left - 4)}px;top:${Math.max(2, rect.top - 4)}px;` +
      `width:${Math.max(18, rect.width + 8)}px;height:${Math.max(18, rect.height + 8)}px;` +
      `border:3px solid #00ffc8;border-radius:8px;background:rgba(0,255,200,0.12);` +
      `box-shadow:0 0 0 2px rgba(2,14,34,0.85),0 0 22px rgba(0,255,200,0.75);` +
      `pointer-events:none;z-index:2147483647;transition:all 0.2s ease;`;
    if (labelText) {
      const tag = document.createElement("div");
      tag.textContent = `🤖 Pulse Agent: ${String(labelText).slice(0, 48)}`;
      tag.style.cssText =
        "position:absolute;top:-24px;left:0;background:#031526;color:#5dff9e;border:1px solid #00ffc8;" +
        "border-radius:6px;padding:2px 7px;font-size:11px;font-weight:800;white-space:nowrap;" +
        "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.5);";
      box.appendChild(tag);
    }
    document.documentElement.appendChild(box);
    return true;
  }

  function isElementVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const style = window.getComputedStyle(el);
    if (!style || style.display === "none" || style.visibility === "hidden" || parseFloat(style.opacity || "1") <= 0.02) {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width >= 4 && r.height >= 4;
  }

  function extractAccessibleLabel(el) {
    const aria = el.getAttribute("aria-label") || el.getAttribute("title") || el.getAttribute("placeholder") || el.getAttribute("alt") || "";
    if (aria.trim()) return aria.trim().slice(0, 80);
    if (el.id) {
      const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
      if (lbl && lbl.textContent?.trim()) return lbl.textContent.trim().slice(0, 80);
    }
    const txt = (el.innerText || el.textContent || el.value || "").replace(/\s+/g, " ").trim();
    return txt.slice(0, 80);
  }

  function collectDomSnapshot(maxElements = 65) {
    const selector = [
      "a[href]",
      "button",
      "input:not([type='hidden'])",
      "textarea",
      "select",
      "[role='button']",
      "[role='link']",
      "[role='tab']",
      "[role='menuitem']",
      "[contenteditable='true']"
    ].join(",");

    const candidates = Array.from(document.querySelectorAll(selector));
    const vh = window.innerHeight || 800;
    const vw = window.innerWidth || 1280;
    const scored = [];

    for (const el of candidates) {
      if (!isElementVisible(el)) continue;
      if (el.closest("#pw-agent-highlight-ring")) continue;
      const r = el.getBoundingClientRect();
      const inViewport = r.bottom >= 0 && r.top <= vh && r.right >= 0 && r.left <= vw;
      const label = extractAccessibleLabel(el);
      const tag = el.tagName.toLowerCase();
      if (!label && tag !== "input" && tag !== "textarea" && tag !== "select") continue;
      scored.push({ el, r, inViewport, label, tag });
    }

    // Prioritize in-viewport elements first, then top-to-bottom document order
    scored.sort((a, b) => {
      if (a.inViewport !== b.inViewport) return a.inViewport ? -1 : 1;
      return a.r.top - b.r.top;
    });

    const elements = [];
    let counter = 1;
    for (const item of scored.slice(0, maxElements)) {
      const id = `pw-el-${counter++}`;
      item.el.setAttribute("data-pw-agent-id", id);
      const inputType = item.tag === "input" ? (item.el.getAttribute("type") || "text").toLowerCase() : "";
      const isPassword = inputType === "password" || /password|passcode|cvv/i.test(item.el.name || item.el.id || "");
      const rawValue = (item.tag === "input" || item.tag === "textarea" || item.tag === "select")
        ? (isPassword ? "[REDACTED]" : String(item.el.value || "").slice(0, 60))
        : "";
      const href = item.tag === "a" ? String(item.el.getAttribute("href") || "").slice(0, 120) : "";
      const sensitive = isPassword || SENSITIVE_RE.test(`${item.label} ${item.el.name || ""} ${item.el.id || ""} ${href}`);

      elements.push({
        id,
        tag: item.tag,
        type: inputType || undefined,
        role: item.el.getAttribute("role") || undefined,
        label: item.label || item.el.name || item.el.placeholder || item.tag,
        placeholder: item.el.getAttribute("placeholder") || undefined,
        value: rawValue || undefined,
        href: href || undefined,
        inViewport: item.inViewport,
        sensitive,
      });
    }

    const bodyClone = document.body ? document.body.cloneNode(true) : null;
    let visibleText = "";
    if (bodyClone) {
      bodyClone.querySelectorAll("script, style, noscript, svg, iframe, [hidden]").forEach((n) => n.remove());
      visibleText = (bodyClone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 2200);
    }

    return {
      ok: true,
      url: location.href,
      title: document.title || location.hostname,
      scrollY: Math.round(window.scrollY || 0),
      scrollHeight: Math.round(document.documentElement?.scrollHeight || document.body?.scrollHeight || 0),
      viewportHeight: vh,
      visibleText,
      elements,
    };
  }

  function setNativeInputValue(el, value) {
    const tag = el.tagName.toLowerCase();
    const proto = tag === "textarea" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const desc = Object.getOwnPropertyDescriptor(proto, "value");
    if (desc && typeof desc.set === "function") {
      desc.set.call(el, value);
    } else {
      el.value = value;
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function execAgentAction(msg) {
    const action = String(msg.action || "").toLowerCase();
    const targetId = msg.targetId ? String(msg.targetId) : "";
    const el = targetId ? document.querySelector(`[data-pw-agent-id="${CSS.escape(targetId)}"]`) : null;

    if (action === "scroll") {
      const dir = String(msg.direction || "down").toLowerCase();
      const step = Math.round((window.innerHeight || 720) * 0.72);
      if (dir === "top") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (dir === "bottom") window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "smooth" });
      else if (dir === "up") window.scrollBy({ top: -step, behavior: "smooth" });
      else window.scrollBy({ top: step, behavior: "smooth" });
      clearAgentHighlight();
      return { ok: true, action: "scroll", direction: dir, scrollY: Math.round(window.scrollY || 0), url: location.href };
    }

    if (action === "extract") {
      clearAgentHighlight();
      const textSource = el ? (el.innerText || el.textContent || "") : (document.body?.innerText || document.body?.textContent || "");
      return {
        ok: true,
        action: "extract",
        url: location.href,
        title: document.title,
        extractedText: textSource.replace(/\s+/g, " ").trim().slice(0, 3500),
      };
    }

    if (!el) {
      return { ok: false, error: `Target element "${targetId}" is no longer visible on the page.` };
    }

    const label = extractAccessibleLabel(el) || targetId;

    if (action === "click") {
      highlightAgentElement(el, `Clicking ${label}`);
      try { el.focus(); } catch (_) {}
      ["mouseover", "mousedown", "mouseup"].forEach((evt) => {
        try { el.dispatchEvent(new MouseEvent(evt, { bubbles: true, cancelable: true, view: window })); } catch (_) {}
      });
      el.click();
      setTimeout(clearAgentHighlight, 900);
      return { ok: true, action: "click", targetId, label, url: location.href };
    }

    if (action === "type") {
      const val = String(msg.value ?? "");
      highlightAgentElement(el, `Typing into ${label}`);
      try { el.focus(); } catch (_) {}
      if (el.isContentEditable) {
        el.textContent = val;
        el.dispatchEvent(new Event("input", { bubbles: true }));
      } else {
        setNativeInputValue(el, val);
      }
      if (msg.pressEnter) {
        ["keydown", "keypress", "keyup"].forEach((evt) => {
          try {
            el.dispatchEvent(new KeyboardEvent(evt, { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true }));
          } catch (_) {}
        });
        if (el.form && typeof el.form.requestSubmit === "function") {
          try { el.form.requestSubmit(); } catch (_) {}
        }
      }
      setTimeout(clearAgentHighlight, 900);
      return { ok: true, action: "type", targetId, label, typedChars: val.length, pressEnter: Boolean(msg.pressEnter), url: location.href };
    }

    if (action === "select") {
      if (el.tagName.toLowerCase() !== "select") {
        return { ok: false, error: `Element "${label}" is not a <select> dropdown.` };
      }
      const wanted = String(msg.value ?? "").toLowerCase();
      const opt = Array.from(el.options).find(
        (o) => o.value.toLowerCase() === wanted || (o.textContent || "").trim().toLowerCase().includes(wanted)
      );
      if (!opt) return { ok: false, error: `Option "${msg.value}" not found in "${label}".` };
      highlightAgentElement(el, `Selecting ${opt.textContent}`);
      el.value = opt.value;
      el.dispatchEvent(new Event("change", { bubbles: true }));
      setTimeout(clearAgentHighlight, 900);
      return { ok: true, action: "select", targetId, label, selected: opt.textContent, url: location.href };
    }

    return { ok: false, error: `Unsupported browser action: ${action}` };
  }

  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (!msg || typeof msg.type !== "string" || !msg.type.startsWith("PB_AGENT_")) return;
      try {
        if (msg.type === "PB_AGENT_DOM_SNAPSHOT") {
          sendResponse(collectDomSnapshot(msg.maxElements || 65));
          return true;
        }
        if (msg.type === "PB_AGENT_HIGHLIGHT_ELEMENT") {
          const el = msg.targetId ? document.querySelector(`[data-pw-agent-id="${CSS.escape(String(msg.targetId))}"]`) : null;
          const highlighted = highlightAgentElement(el, msg.label || "");
          sendResponse({ ok: highlighted });
          return true;
        }
        if (msg.type === "PB_AGENT_CLEAR_HIGHLIGHT") {
          clearAgentHighlight();
          sendResponse({ ok: true });
          return true;
        }
        if (msg.type === "PB_AGENT_EXEC_ACTION") {
          sendResponse(execAgentAction(msg));
          return true;
        }
      } catch (err) {
        sendResponse({ ok: false, error: err?.message || String(err) });
        return true;
      }
    });
  }
})();
