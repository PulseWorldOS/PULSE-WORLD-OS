let PulseSettingsRealm = (globalThis.PulseBrowserRealm && globalThis.PulseBrowserRealm !== globalThis) ? globalThis.PulseBrowserRealm : (globalThis.PulseBrowserRealm = {});
// ============================================================================
//  PBSettings.js — PulseBrowser OS Settings Registry (Ultra Edition v7.0)
//  Unified OS Registry + Extension Settings Page + MV3-Compliant Storage
//  FULL DIAGNOSTIC MODE — Every change logged, color-coded, timestamped
// ============================================================================
const params = new URLSearchParams(location.search);
const origin = params.get("from");
let online2 = navigator.onLine;
let nowST = Date.now(); // numeric timestamp
let lastnowST = Date.now(); // numeric timestamp
let PulseSettingsAIPalMemoryBuffer = [];
let aiSettingsSession = null;
let OurHostResponse = null;
let GLOBALSTART2 = Date.now();
let aiSettings2Size = 0;
let OvermindSettingsOrders = null;
let OvermindHidden = false;
const pageSettings = document.getElementById("pw-settings-page");
let CompanionSettingsDetailsMessage = document.getElementById("consoleOvermindSettingsCompanion");
let CompanionSettingsConsoleSend = document.getElementById("consoleSettingsOvermindCompanionSend");
let CompanionSettingsConsoleInput = document.getElementById("CompanionSettingsConsoleInput");
const pbPulseOvermind = document.getElementById("pbPulseDetailsEarn3");
const earnerhelperApanel = document.getElementById("earner-helper-Settings-panel");
const earnerinnerhelperApanel = document.getElementById("earner-inner-helper-Settings-panel");
const backBtn = document.getElementById("backBtn");

function appendSettingsHigherMessage(area, role, text) {
  if (!area) return;
  const bubble = document.createElement("div");
  bubble.style.fontSize = "0.6rem";
  bubble.style.color = role === "user" ? "#f9f9f9" : "#f9f9f9";
  bubble.innerHTML = (role === "user" ? `<font color="gold">You: </font> ` : `<font color="#0FF">${role}: </font> `) + text + `<br>`;
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
}

function toggleSetting(key, label) {
  loadSettings((settings) => {
    settings[key] = !settings[key];
    saveSettings(settings, () => {
      console.log(label + ": " + (settings[key] ? "ON" : "OFF"));
    });
  });
}

// Utility: load settings
function loadSettings(cb) {
  chrome.runtime.sendMessage({ type: "PBSETTINGS_GET" }, (res) => {
    if (chrome.runtime.lastError) return console.log("Settings unreachable.");
    cb(res.settings);
  });
}

// Utility: save settings
function saveSettings(settings, cb) {
  chrome.runtime.sendMessage({ type: "PBSETTINGS_SET", settings }, () => {
    cb && cb();
  });
}

// 1. The Core Queue Engine
class Pulse2StorageQueue {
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
const Pulse2orchestratorQueue = new Pulse2StorageQueue();

// 3. The Drop-In Replacement Function
function Pulse2safeStorageSet(dataObject) {
  Pulse2orchestratorQueue.enqueue(dataObject);
}

function isValid(t) {
  return (
    typeof t === "number" &&
    Number.isFinite(t) &&
    t > 0
  );
}

chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowST }, (response) => {
  if (chrome.runtime.lastError) return;
  if (response.time && isValid(response.time)) {
      nowST = response.time;
  }
});


chrome.storage.local.get(["SessionStart"], (res) => {
  if (isValid(res.SessionStart)) {
    nowST = res.SessionStart;
    console.log("PulseBrowser OS Local Session Start: " + nowST);
  }
});


const PB_LOG = {
  info(label, data) {
    console.log(
      `%c[PBSettings][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[PBSettings][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[PBSettings][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[PBSettings][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[PBSettings][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  },

  error(label, data) {
    console.error(
      `%c[PBSettings][ERROR][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  }
};

PB_LOG.info("PBSettings (Ultra Edition v7.1) loaded");


let PULSE_OVERMIND_BROADCAST_CHANNEL = `:PulseBrowser-OS:`;
// ============================================================
//  BROADCAST CHANNEL — v33 (TRUST SYNC + EXISTING USES)
// ============================================================

let PulseBrowserChannel = null;
try {
  PulseBrowserChannel = new BroadcastChannel(PULSE_OVERMIND_BROADCAST_CHANNEL);
} catch {
  PulseBrowserChannel = null;
}

// Safe fallbacks in case globals are undefined in certain contexts
const logger2 = typeof PB_LOG !== "undefined" ? PB_LOG : console;
const channel2 = typeof PulseBrowserChannel !== "undefined" ? PulseBrowserChannel : null;
const getTimestamp2 = () => (typeof nowST !== "undefined" ? nowST : Date.now());

/**
 * Broadcasts an Overmind command payload to other open tabs.
 * @param {any} payload - The data or command object to sync.
 */
function OvermindCrossTabSync2(payload) {
  if (!channel2) {
    logger2.warn("[AI_Overmind_Sync] BroadcastChannel unavailable.");
    return;
  }

  try {
    if (payload) logger2.info("[AI_Overmind_Sync] Syncing Overmind Orders across the Multiverse!", payload);
    channel2.postMessage({
      kind: "command_prompt",
      payload,
      ts: getTimestamp2(),
    });
  } catch (err) {
    logger2.error("[AI_Overmind_Sync] Failed to post message:", err);
  }
}

/**
 * Handles incoming command prompts from other tabs and optionally sends an acknowledgment.
 * @param {any} payload - The received payload.
 * @param {number} ts - Timestamp of the original message.
 */
function handleOvermindResponse2(payload, ts) {
  if (payload) logger2.info("[Sound Off: Command Prompt Received]", { payload, ts });
  chrome.power.releaseKeepAwake();
  // Execute command logic based on payload
  if (payload?.action) {
    switch (payload.action) {
      case "PING":
        // Respond back across tabs if needed
        channel2?.postMessage({
          kind: "command_ack",
          payload: { status: "READY", originalTs: ts },
          ts: getTimestamp2(),
        });
        break;
      default:
        // Handle custom Overmind orders here
        break;
    }
  }
}

// Attach listener safely
if (channel2) {
  channel2.onmessage = async (ev) => {
    try {
      const { kind, payload, ts } = ev.data || {};
      if (kind === "command_prompt") {
        // const summarizer = await Summarizer.create({ type: 'tldr', format: 'markdown' });
        // const summary = await summarizer.summarize(payload);
        // appendSettingsCompanionMessage(CompanionSettingsDetailsMessage, "🧠 AI Overmind", summary);
        handleOvermindResponse2(payload, ts);
      } else if (kind === "command_ack") {
        OvermindCrossTabSync2(OvermindSettingsOrders);
        logger2.info("[AI_Overmind_Sync] Acknowledgment received:", OvermindSettingsOrders);
      }
    } catch (err) {
      logger2.error("[AI_Overmind_Sync] Error processing incoming message:", err);
    }
  };
}


chrome.storage.local.get(["globalStart"], (res) => {
  if (!res.globalStart) {
    GLOBALSTART2 = Date.now();
    Pulse2safeStorageSet({ globalStart: GLOBALSTART2 });
  } else {
    if (isValid(res.globalStart)) {
      GLOBALSTART2 = res.globalStart;
      // PB_LOG.info("PulseBrowser OS Ignition Date: " + new Date(GLOBALSTART2).toLocaleString());
      // PB_LOG.info("PulseBrowser OS Session Start: " + new Date(nowST).toLocaleString());
      // PB_LOG.info("PulseBrowser OS Settings Start: " + new Date(lastnowST).toLocaleString());
    } else {
      GLOBALSTART2 = Date.now();
    }
  }
});

async function getSettings() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(null, (data) => {
      const S = data || {};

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
      resolve(S);
    });
  });
}

// ============================================================================
//  SECTION 2 — EXTENSION SETTINGS (SEPARATE STORAGE)
// ============================================================================

const EXTENSION_SETTINGS_KEY2 = "pulseworldSettings";

async function pbLoadExtensionSettings() {
  try {
    const result = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY2]);
    const settings = result[EXTENSION_SETTINGS_KEY2] || {};

    return settings;
  } catch (err) {
    PB_LOG.error("pbLoadExtensionSettings() FAILED", err);
    return {};
  }
}

async function loadExtensionSettingsUI() {
  const result = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY2]);
  const settings = result[EXTENSION_SETTINGS_KEY2] || {};

  PB_LOG.load("Extension Settings Loaded", settings);

  const fields = {    
    emailMode: "emailMode",
    adBlocker: "adBlocker",
    // tetherCode: "tetherCode",
    externalEmailLink: "externalEmailLink",
    acceleratedModule1Link: "acceleratedModule1Link",
    acceleratedModule2Link: "acceleratedModule2Link",
    acceleratedModule3Link: "acceleratedModule3Link",
    acceleratedModule4Link: "acceleratedModule4Link",
    acceleratedModule5Link: "acceleratedModule5Link",
    acceleratedModule6Link: "acceleratedModule6Link",
    bankMode: "bankMode",
    externalBankLink: "externalBankLink",
    businessLink: "businessLink",
    filesLink: "filesLink",
    bankingLink: "bankingLink",
    goPublicToggle: "goPublicEnabled",
    goPIPToggle: "goPIPEnabled",
    goEarnerMode: "goEarnerEnabled",
    publicLink: "publicLink",
    programmaticEmail: "programmaticEmail",
    programmaticBanking: "programmaticBanking",
    programmaticAI: "programmaticAI",
    searchMode: "searchMode",
    externalSearchLink: "externalSearchLink",
    socialMode: "socialMode",
    externalSocialLink: "externalSocialLink",
    workMode: "workMode",
    externalWorkLink: "externalWorkLink",
    streamingMode: "streamingMode",
    externalStreamingLink: "externalStreamingLink",
    shoppingMode: "shoppingMode",
    externalShoppingLink: "externalShoppingLink"
  };

  for (const id in fields) {
    const el = document.getElementById(id);
    if (!el) continue;

    const key = fields[id];
    const value = settings[key];

    if (el.type === "checkbox") {
      el.checked = !!value;
    } else {
      el.value = value || "";
    }

    PB_LOG.info(`UI Field Loaded: ${id}`, value);
  }
  
}

function ensureHttps(url) {
  const trimmed = url.trim();
  if (!trimmed) return ""; // Keep empty fields empty
  if (trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("http://")) return trimmed.replace(/^http:\/\//i, "https://");
  return `https://${trimmed}`;
}

async function saveExtensionSettingsUI() {
  const before = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY2]);
  
  const settings = {
    emailMode: document.getElementById("emailMode").value,
    adBlocker: document.getElementById("adBlocker").value,
    externalEmailLink: ensureHttps(document.getElementById("externalEmailLink").value),
    acceleratedModule1Link: ensureHttps(document.getElementById("acceleratedModule1Link").value),
    acceleratedModule2Link: ensureHttps(document.getElementById("acceleratedModule2Link").value),
    acceleratedModule3Link: ensureHttps(document.getElementById("acceleratedModule3Link").value),
    acceleratedModule4Link: ensureHttps(document.getElementById("acceleratedModule4Link").value),
    acceleratedModule5Link: ensureHttps(document.getElementById("acceleratedModule5Link").value),
    acceleratedModule6Link: ensureHttps(document.getElementById("acceleratedModule6Link").value),

    bankMode: document.getElementById("bankMode").value,
    externalBankLink: ensureHttps(document.getElementById("externalBankLink").value),

    businessLink: ensureHttps(document.getElementById("businessLink").value),
    filesLink: ensureHttps(document.getElementById("filesLink").value),
    bankingLink: ensureHttps(document.getElementById("bankingLink").value),

    searchMode: document.getElementById("searchMode").value,
    externalSearchLink: ensureHttps(document.getElementById("externalSearchLink").value),
    socialMode: document.getElementById("socialMode").value,
    externalSocialLink: ensureHttps(document.getElementById("externalSocialLink").value),
    workMode: document.getElementById("workMode").value,
    externalWorkLink: ensureHttps(document.getElementById("externalWorkLink").value),
    streamingMode: document.getElementById("streamingMode").value,
    externalStreamingLink: ensureHttps(document.getElementById("externalStreamingLink").value),
    shoppingMode: document.getElementById("shoppingMode").value,
    externalShoppingLink: ensureHttps(document.getElementById("externalShoppingLink").value),
    // ... include the rest of your cut-off fields here
  };

  await chrome.storage.local.set({ [EXTENSION_SETTINGS_KEY2]: settings });
}

// ============================================================================
//  SECTION X — CACHE LIST (via PBCompanion.js)
// ============================================================================

async function pbRequestCacheList() {
  PB_LOG.info("Requesting cache list from PBCompanion…");

  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "GET_CACHE_LIST" }, (response) => {
      if (!response || !response.ok) {
        PB_LOG.info("Cache list unavailable or error", response);
        resolve(null);
        return;
      }

      resolve(response);   // ⭐ Return the WHOLE object
    });
  });
}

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

// async function pbRenderCacheList() {
//   const listEl = document.getElementById("cache-panel");
//   if (!listEl) return;
  
//   // ⭐ Wipe panel completely
//   listEl.innerHTML = `
//     <div style="font-weight:bold; text-align: center; border-radius: 40px; padding: 4px 4px; border: 1px solid rgba(255, 255, 255, 0.18); backdrop-filter: blur(6px); color: #0FF; font-size:13px; margin-top: 6px; margin-bottom:6px;">
//       PulseBrowser OS - System Details
//     </div>
//   `;
    
//   const store = await chrome.storage.local.get(["pb_fail_cache"]);
//   const fails = store.pb_fail_cache || {};
//   const failCount = Object.keys(fails).length;

//   // ⭐ Memory FIRST
//   // ⭐ Load previous storage history
//   const history = await new Promise(resolve =>
//     chrome.storage.local.get("pulseStorageHistory", resolve)
//   );
  
//   predictionText = predictionText + ".";
//   const statsHTML = await pbRenderStorageStats(history);
  
//   listEl.insertAdjacentHTML("beforeend", statsHTML);

//   // ⭐ Fetch cache list
//   const result = await pbRequestCacheList();
  
//   if (!result || (!result.caches && !result.pulsecaches)) {
//     listEl.insertAdjacentHTML("beforeend", "<li>Cache API unavailable in extension pages.</li>");
//     return;
//   }

//   const caches = result.caches;
//   const pulsecaches = result.pulsecaches;  
//   const errorcount = result.errorcount;
//   const totalcount = result.totalcount;
//   const pulsemoments = result.pulsemomentscount;
//   const pulseoffline = result.pulseofflinecount;
//   // const errorSizeMB = parseFloat(result.errorSizeMB, "0");

//   if (caches.length === 0 && pulsecaches.length === 0) {
//     listEl.insertAdjacentHTML("beforeend", "<li>No cached files detected.</li>");
//     return;
//   }

//   // ⭐ Sort: current cache first, then by entry count
//   if (caches) caches.sort((a, b) => {
//     if (a.name === a.currentCache) return -1;
//     if (b.name === a.currentCache) return 1;
//     return (b.entries || 0) - (a.entries || 0);
//   });

//   // ⭐ Sort: current cache first, then by entry count
//   if (pulsecaches) pulsecaches.sort((a, b) => {
//     if (a.name === a.currentPulseCache) return -1;
//     if (b.name === a.currentPulseCache) return 1;
//     return (b.entries || 0) - (a.entries || 0);
//   });

//   let best = false;
//   let pulsebest = false;  
//   let li = document.getElementById("li");

//   if (caches) caches.forEach(cache => {
//     if (!li) li = document.createElement("li");
//     li.className = "PulseCache";
//     li.style.cssText = `
//       margin: 14px 20px;
//       padding: 3px 6px;
//       max-width: clamp(245px, 12vw, 315px);
//       width: clamp(245px, 12vw, 315px);
//       word-wrap: break-word;
//       overflow-wrap: anywhere;
//       word-break: break-all;
//     `;

//     // ⭐ Cache size color logic
//     const sizeMB = parseFloat(cache.sizeMB || "0");
//     totalBytes = totalBytes + (sizeMB * 1024 * 1024).toFixed(0);
//     let sizeColor = "lightgreen";

//     if (sizeMB >= 150) sizeColor = "gold";     // warming
//     if (sizeMB >= 300) sizeColor = "orange";   // heavy
//     if (sizeMB >= 600) sizeColor = "red";      // critical

//     // ⭐ Safe fallback values
//     const weightClass = cache.weightClass || "unknown";
//     const personality = cache.personality || "Wanderer";
//     const pulseRank = cache.pulseRank;
//     const density = cache.density ?? 0;
//     const KBperEntry = (1024 / cache.density).toFixed(0);
//     let pausedoffline = ``;
//     if (!best) lastPulseActiveEntries = cache.entries ?? 0;
//     if (!ServiceWorkerOnline) {
//       pausedoffline = `(<font color="#FF8844">In Statis</font>)`;
//     } else {
//       pausedoffline = `(CPU)`;
//     }
//     li.innerHTML = `
//       <font color="${best ? "#FF8844" : "gold"}"><strong>${cache.name} ${pausedoffline}</strong></font><br>

//       Realm Artifacts: <font color="#0FF">${cache.entries}</font><br>
//       Multiverse Size: <font color="${sizeColor}">${cache.sizeMB} MB</font><br>

//       Weight: <font color="#0FF">${weightClass}</font><br>
//       Personality: <font color="#0FF">${personality}</font><br>
//       Density: <font color="#0FF">${density.toFixed(2)} Artifacts/MB (${KBperEntry} KB)</font><br>

//       PulseRank: <font color="gold">${pulseRank}</font><br>
//       First: <font color="lightgreen">${cache.firstEntry || "none"}</font><br>
//       Last: <font color="lightgreen">${cache.lastEntry?.slice(0, 100) || "none"}</font>
//     `;

//     if (cache.lastEntry) {
//       let entry = cache.lastEntry;
//       if (isPulseWorld(lastFailURL)) lastFailURL = entry;
//       li.style.cursor = "pointer";
//       const u = new URL(entry);
//       li.onclick = async () => {
//         pbPreconnect([entry]);
//         openNamedTab(u.hostname, entry);
//         await PBUniversalBoost.warmOrigin(entry);
//       };
//     }

//     // totalBytes = totalBytes + (errorSizeMB * 1024 * 1024).toFixed(0);
    
//     if (!li) li = document.getElementById("li");
//     const u = new URL(lastFailURL);
//     const RealmURL = getReadableName(u);
//     let errorcolor = "lightgreen";
//     if (!isPulseWorld(lastFailURL)) errorcolor = "#FF8844";

//     li.innerHTML = li.innerHTML + 
//       // Realm Fragments: <font color="${errorcolor}"><strong>${errorcount || "0"}/<font color="#0FF">${totalcount}</font></strong></font><br>
//       // Misalignment Size: <font color="${errorcolor}"><strong>${errorSizeMB || "0"} MB</strong></font><br>
//       `<br><br>
//       Last Realm Drift: <font color=${errorcolor}><strong>${RealmURL || "-"}</strong></font><br>
//       404 Drift Sessions: <font color="#0FF"><strong>${failCount || "0"}</strong></font><br>
//       Your Saved Moments: <font color="#0FF"><strong>${pulsemoments || "0"}</strong></font><br>
//       Multiverse Offline Artifacts: <font color="#0FF"><strong>${pulseoffline || "0"}</strong></font>
//     `;

//     listEl.appendChild(li);
//     best = true;
//   });

//   PB_LOG.info("Cache list rendered", caches);

//   if (pulsecaches) pulsecaches.forEach(cache => {
//     let li = document.getElementById("li");
//     if (!li) li = document.createElement("li");
//     li.className = "PulseCache";
//     li.style.cssText = `
//       margin: 14px 20px;
//       padding: 3px 6px;
//       max-width: clamp(245px, 12vw, 315px);
//       width: clamp(245px, 12vw, 315px);
//       word-wrap: break-word;
//       overflow-wrap: anywhere;
//       word-break: break-all;
//     `;

//     // ⭐ Cache size color logic
//     const sizeMB = parseFloat(cache.sizePulseMB || "0");
//     totalBytes = totalBytes + (sizeMB * 1024 * 1024).toFixed(0);
//     let sizeColor = "lightgreen";

//     if (sizeMB >= 150) sizeColor = "gold";     // warming
//     if (sizeMB >= 300) sizeColor = "orange";   // heavy
//     if (sizeMB >= 600) sizeColor = "red";      // critical

//     // ⭐ Safe fallback values
//     const weightClass = cache.weightPulseClass || "unknown";
//     const personality = cache.pulsepersonality || "Wanderer";
//     const pulseRank = cache.realpulseRank;
//     const density = cache.densitypulse ?? 0;
//     const KBperEntry = (1024 / cache.densitypulse).toFixed(0);
//     if (!ServiceWorkerOnline) {
//       pausedoffline = `(<font color="#FF8844">In Statis</font>)`;
//     } else {
//       pausedoffline = `(System)`;
//     }
//     if (!pulsebest) lastPulseActiveEntries = lastPulseActiveEntries + (cache.entries ?? 0);

//     li.innerHTML = `
//       <font color="${pulsebest ? "#FF8844" : "gold"}"><strong>${cache.name} ${pausedoffline}</strong></font><br>

//       Realm Artifacts: <font color="#0FF">${cache.entries}</font><br>
//       Multiverse Size: <font color="${sizeColor}">${cache.sizePulseMB} MB</font><br>

//       Weight: <font color="#0FF">${weightClass}</font><br>
//       Personality: <font color="#0FF">${personality}</font><br>
//       Density: <font color="#0FF">${density.toFixed(2)} Artifacts/MB (${KBperEntry} KB)</font><br>

//       PulseRank: <font color="gold">${pulseRank}</font><br>
//       First: <font color="lightgreen">${cache.firstEntry || "none"}</font><br>
//       Last: <font color="lightgreen">${cache.lastEntry?.slice(0, 100) || "none"}</font>
//     `;

//     if (cache.lastEntry) {
//       let entry = cache.lastEntry;

//       li.style.cursor = "pointer";
//       const u = new URL(entry);
//       li.onclick = async () => {
//         pbPreconnect([entry]);
//         openNamedTab(u.hostname, entry);
//         await PBUniversalBoost.warmOrigin(entry);
//       };
//     }

//     listEl.appendChild(li);
//     pulsebest = true;
//   });

//   PB_LOG.info("PulseCache list rendered", pulsecaches);
// }

// async function getSWSize() {
//   try {
//     const res = await fetch(chrome.runtime.getURL("PBCompanion.js"));
//     const text = await res.text();
//     return new Blob([text]).size; // returns size in bytes
//   } catch (e) {
//     return 0;
//   }
// }


async function getAI2Size() {
  try {
    return new Blob([PulseSettingsAIPalMemoryBuffer]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}

// async function pbRenderStorageStats(history) {
//   if (!navigator.storage || !navigator.storage.estimate) {
//     return `
//       <div style="margin-top:10px; color:#FF4444; font-size:12px;">
//         StorageManager API not supported.
//       </div>
//     `;
//   }

//   // ⭐ LOCAL STORAGE (IndexedDB + Cache + SW)
//   const estimate = await navigator.storage.estimate();
//   const localUsed = estimate.usage || 0;
//   const localQuota = estimate.quota || 1;
//   swSize = await getSWSize();
//   aiSettings2Size = await getAI2Size();
//   console.log("AI Memory Size:", aiSettings2Size, "bytes");
//   console.log("PBCompanion.js Size:", swSize, "bytes");

//   // ⭐ SYNC STORAGE (chrome.storage.sync)
//   const syncItems = await new Promise(resolve =>
//     chrome.storage.sync.get(null, resolve)
//   );
//   const syncBytes = new Blob([JSON.stringify(syncItems)]).size;
//   aiSettings2Size = syncBytes + aiSettings2Size;
//   // ⭐ Combined totals
//   totalUsed = localUsed + swSize + aiSettings2Size;
//   const percent = ((totalUsed / localQuota) * 100).toFixed(2);

//   // ⭐ Conversions
//   const localMB = (localUsed / (1024 * 1024)).toFixed(2);
//   const syncMB = (aiSettings2Size / (1024 * 1024)).toFixed(2);
//   const swMB = (swSize / (1024 * 1024)).toFixed(2);
//   const totalMB = (totalUsed / (1024 * 1024)).toFixed(2);
//   const quotaGB = (localQuota / (1024 * 1024 * 1024)).toFixed(2);
//   const swKB = (swSize / 1024).toFixed(2);
//   const syncKB = (aiSettings2Size / 1024).toFixed(2);

//   // ⭐ Dynamic color zones
//   let percentColor = "lightgreen";
//   if (percent >= 40) percentColor = "gold";
//   if (percent >= 70) percentColor = "orange";
//   if (percent >= 90) percentColor = "red";

//   // ⭐ Status text
//   let statusText = "SAFE";
//   if (percent >= 40) statusText = "Warming";
//   if (percent >= 70) statusText = "High Load";
//   if (percent >= 90) statusText = "Critical Load";

//   // ⭐ Sync display formatting
//   let syncDisplay;
//   if (syncBytes < 1024 * 1024) {
//     syncDisplay = syncKB + " KB";
//   } else {
//     syncDisplay = syncMB + " MB";
//   }

//   // ⭐ Compute growth rate + projected fill time
//   if (history.pulseStorageHistory) {
//     const { lastCheck, lastUsed } = history.pulseStorageHistory;

//     const now = Date.now();
//     const deltaTime = (now - lastCheck) / 1000; // seconds
//     const deltaUsed = totalUsed - lastUsed;
    
//     if (deltaUsed > 0 && deltaTime > 0) {
//       const rate = deltaUsed / deltaTime; // bytes per second
//       const remaining = localQuota - totalUsed;

//       if (rate > 0) {
//         const secondsUntilFull = remaining / rate;

//         if (secondsUntilFull > 31536000) { // 365 days
//           predictionText = `~${(secondsUntilFull / 31536000).toFixed(1)} Years`;
//           if ((secondsUntilFull / 31536000) > 1000) predictionText = `~A Millenia`;
//         } else if (secondsUntilFull > 2592000) { // 30 days
//           predictionText = `~${(secondsUntilFull / 2592000).toFixed(1)} Months`;
//         } else if (secondsUntilFull > 86400) { // 1 day
//           predictionText = `~${(secondsUntilFull / 86400).toFixed(1)} Days`;
//         } else if (secondsUntilFull > 3600) { // 1 hour
//           predictionText = `~${(secondsUntilFull / 3600).toFixed(1)} Hours`;
//         } else {
//           predictionText = `~${secondsUntilFull.toFixed(0)} Seconds`;
//         }

//       }
//     }
//   }

//   // ⭐ Save new history snapshot
//   Pulse2safeStorageSet({
//     pulseStorageHistory: {
//       lastCheck: GLOBALSTART ?? nowST,
//       lastUsed: totalUsed
//     }
//   });

//   chrome.runtime.sendMessage({ type: "STORAGE_PASSOFF", totalUsed }, (response) => {
//     if (!response || !response.ok) {
//       PB_LOG.info("STORAGE_PASSOFF unavailable or error", response);
//       return;
//     }
//     PB_LOG.change("STORAGE_PASSOFF", totalUsed, response.totalUsed);
//     totalUsed = response.totalUsed;
//   });

//   PB_LOG.info("PulseBrowser OS Ignition Date: " + GLOBALSTART);
//   PB_LOG.info("PulseBrowser OS Session Start: " + nowST);
//   PB_LOG.info("PulseBrowser OS Settings Start: " + lastnowST);

//   if (predictionText.includes("....")) predictionText = predictionText.replace("...","");

//   // ⭐ Render UI
//   return `
//     <div style="margin: 8px 20px; padding:8px; border-radius:8px;
//                 background:rgba(0,255,255,0.08); color:#0FF; font-size:12px;">

//       <strong>PulseBrowser-Storage (RAM)</strong><br><br>

//       <div style="display:flex; gap:10px;">

//         <div style="flex:1;">
//           <strong>System Memory:</strong><br>
//           • <span style="color:lightgreen">${swKB} KB</span><br>

//           <strong>Local Storage:</strong><br>
//           • <span style="color:lightgreen">${totalMB} MB</span><br>
//         </div>

//         <div style="flex:1;">
//           <strong>AI Sync Memory:</strong><br>
//           • <span style="color:lightgreen">${syncDisplay}</span><br>

//           <strong>System Quota:</strong><br>
//           • <span style="color:lightgreen">${quotaGB} GB</span><br><br>
//         </div>

//       </div>

//       <strong>Percent Used:</strong>
//       <span style="color:${percentColor}; font-weight:bold;">
//         ${percent}% (${statusText})
//       </span><br>

//       <strong>Projected Fill Time:</strong>
//       <span style="color:${percentColor}; font-weight:bold;">
//         ${predictionText}
//       </span><br>

//     </div>
//   `;
// }

async function CheckEarnDetailsState() {
  const SessionAI2 = await chrome.storage.local.get(["PulseSettingsAIPalMemoryBuffer"]);
  PulseSettingsAIPalMemoryBuffer = SessionAI2.PulseSettingsAIPalMemoryBuffer ?? [];
  PulseSettingsAIPalMemoryBuffer.forEach(push => { CompanionSettingsDetailsMessage.innerHTML += push; });
  CompanionSettingsDetailsMessage.style.fontSize = "0.6rem";
  CompanionSettingsDetailsMessage.scrollTop = CompanionSettingsDetailsMessage.scrollHeight;
  console.log("AI Memory Settings Buffer:" + PulseSettingsAIPalMemoryBuffer);
  aiSettings2Size = await getAI2Size();
  if (CompanionSettingsDetailsMessage) CompanionSettingsDetailsMessage.scrollTop = CompanionSettingsDetailsMessage.scrollHeight;
  const Vis = await chrome.storage.local.get(["OvermindInVisible"]);
  OvermindHidden = Vis.OvermindInVisible ?? false;
  console.log("Overmind State:", OvermindHidden);
  if (OvermindHidden) {
    // ——— Turn ON (transparent / earning mode) ———
    pageSettings.style.marginTop = "0px";
    pbPulseOvermind.id = "pbPulseDetailsEarning3";
    pbPulseOvermind.className = "pbPulseDetailsEarning3";
    pbPulseOvermind.style.width = "50px";
    pbPulseOvermind.style.height = "50px";
    pbPulseOvermind.style.border = "2px solid #000";
    earnerinnerhelperApanel.style.display = "none";
    earnerinnerhelperApanel.style.pointerEvents = "none";
    earnerhelperApanel.style.background = "transparent";
    earnerhelperApanel.style.backdropFilter = "none";
    earnerhelperApanel.style.boxShadow = "none";
    earnerhelperApanel.style.border = "none";
    earnerhelperApanel.style.pointerEvents = "none";
    setTimeout(() => {
      pbPulseOvermind.id = "pbPulseDetailsEarn3";
      pbPulseOvermind.className = "pbPulseDetailsEarn3";
      pbPulseOvermind.style.opacity = "1";
      pbPulseOvermind.style.transform = "translate(-130px, -110px)";
      pbPulseOvermind.currentTime = 0;
      pbPulseOvermind.play();
    }, 500);
    
  } else {
    pageSettings.style.marginTop = "300px";
    // ——— Turn OFF (restore original) ———
    pbPulseOvermind.id = "pbPulseDetailsEarn3";
    pbPulseOvermind.className = "pbPulseDetailsEarn3";          // or put back any original class if you had one
    pbPulseOvermind.style.border = "2px solid #000";
    pbPulseOvermind.style.width = "";        // let CSS take over again
    pbPulseOvermind.style.height = "";
    pbPulseOvermind.style.transform = "";
    pbPulseOvermind.style.opacity = "0.25";
    earnerinnerhelperApanel.style.display = "flex";   // matches your .earner-inner-panel
    earnerinnerhelperApanel.style.pointerEvents = "auto";
    earnerhelperApanel.style.background = "";
    earnerhelperApanel.style.backdropFilter = "";
    earnerhelperApanel.style.boxShadow = "";
    earnerhelperApanel.style.border = "";
    earnerhelperApanel.style.pointerEvents = "auto";
    setTimeout(() => {
      pbPulseOvermind.style.border = "";
      pbPulseOvermind.style.transform = "";
      pbPulseOvermind.currentTime = 0;
      pbPulseOvermind.play();
    }, 500);
  }

  pbPulseOvermind.onclick = async () => {
    if (!OvermindHidden) {
      OvermindHidden = true;
      pageSettings.style.marginTop = "0px";
      // ——— Turn ON (transparent / earning mode) ———
      pbPulseOvermind.id = "pbPulseDetailsEarning3";
      pbPulseOvermind.className = "pbPulseDetailsEarning3";
      pbPulseOvermind.style.width = "50px";
      pbPulseOvermind.style.height = "50px";
      pbPulseOvermind.style.border = "2px solid #000";
      earnerinnerhelperApanel.style.display = "none";
      earnerinnerhelperApanel.style.pointerEvents = "none";
      earnerhelperApanel.style.background = "transparent";
      earnerhelperApanel.style.backdropFilter = "none";
      earnerhelperApanel.style.boxShadow = "none";
      earnerhelperApanel.style.border = "none";
      earnerhelperApanel.style.pointerEvents = "none";
      setTimeout(() => {
        pbPulseOvermind.id = "pbPulseDetailsEarn3";
        pbPulseOvermind.className = "pbPulseDetailsEarn3";
        pbPulseOvermind.style.opacity = "1";
        pbPulseOvermind.style.transform = "translate(-130px, -110px)";
        pbPulseOvermind.currentTime = 0;
        pbPulseOvermind.play();
      }, 500);
    } else {
      OvermindHidden = false;
      pageSettings.style.marginTop = "300px";
      // ——— Turn OFF (restore original) ———
      pbPulseOvermind.id = "pbPulseDetailsEarn3";
      pbPulseOvermind.className = "pbPulseDetailsEarn3";          // or put back any original class if you had one
      pbPulseOvermind.style.width = "";        // let CSS take over again
      pbPulseOvermind.style.height = "";
      pbPulseOvermind.style.transform = "";
      pbPulseOvermind.style.opacity = "0.25";
      pbPulseOvermind.style.border = "2px solid #000";
      earnerinnerhelperApanel.style.display = "flex";   // matches your .earner-inner-panel
      earnerinnerhelperApanel.style.pointerEvents = "auto";
      earnerhelperApanel.style.background = "";
      earnerhelperApanel.style.backdropFilter = "";
      earnerhelperApanel.style.boxShadow = "";
      earnerhelperApanel.style.border = "";
      earnerhelperApanel.style.pointerEvents = "auto";
      setTimeout(() => {
        pbPulseOvermind.style.border = "";
        pbPulseOvermind.style.transform = "";
        pbPulseOvermind.currentTime = 0;
        pbPulseOvermind.play();
      }, 500);
      if (CompanionSettingsDetailsMessage) CompanionSettingsDetailsMessage.scrollTop = CompanionSettingsDetailsMessage.scrollHeight;
    }
    console.log("Overmind State:", OvermindHidden);
    Pulse2safeStorageSet({ OvermindInVisible: OvermindHidden });
  };
}

async function updateLinkedPWInputs() {
  // Find all selects
  const selects = document.querySelectorAll(".pw-select");

  selects.forEach(select => {
    // Example: "emailMode" → "externalEmailLink"
    const modeId = select.id; // emailMode
    const baseName = modeId.replace("Mode", ""); // email
    const inputId = "external" + baseName.charAt(0).toUpperCase() + baseName.slice(1) + "Link";
    // externalEmailLink

    const linkedInput = document.getElementById(inputId);
    if (!linkedInput) return;

    // Apply logic
    if (select.value === "internal") {
      linkedInput.readOnly = true;
      linkedInput.classList.add("pw-input-disabled");
    } else {
      linkedInput.readOnly = false;
      linkedInput.classList.remove("pw-input-disabled");
    }
  });
}

async function appendSettingsCompanionMessage(area, role, text) {
  const bubble = document.createElement("div");
  const bubblebr = document.createElement("div");
  bubble.style.fontSize = "0.6rem";
  bubble.style.color = role === "user" ? "#f9f9f9" : "#f9f9f9";
  const showTime = `[${new Date().toLocaleString()}]`;
  bubblebr.innerHTML = `<br>`;
  bubble.innerHTML = (role === "user" ? `<font color="gold">You: ${showTime}</font> ` : `<font color="#0FF">🧠 AI Overmind: ${showTime}</font> `) + text + `<br><br>`;
  PulseSettingsAIPalMemoryBuffer.push(bubble.innerHTML);
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
  Pulse2safeStorageSet({ PulseSettingsAIPalMemoryBuffer });
}


async function appendOvermindPrimeMessage(area, text) {
  const bubble = document.createElement("div");
  const bubblebr = document.createElement("div");
  bubble.style.fontSize = "0.6rem";
  bubble.style.color = "#f9f9f9";
  const showTime = `[${new Date().toLocaleString()}]`;
  bubblebr.innerHTML = `<br>`;
  bubble.innerHTML = `<font color="red">🧠 AI Overmind Prime: </font> ` + text + `<br><br>`;
  PulseSettingsAIPalMemoryBuffer.push(bubble.innerHTML);
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
  Pulse2safeStorageSet({ PulseSettingsAIPalMemoryBuffer });
}

setTimeout(updateLinkedPWInputs, 250);

// Utility: load settings
function loadSettingsOrders(aiSettingsSize) {
  chrome.runtime.sendMessage({ type: "PB_GATHER_ORDERS", aiSettingsSize }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG.info("PB_GATHER_ORDERS unavailable or error", response);
      return;
    }
    if (response.OvermindOrders) {
      OvermindSettingsOrders = response.OvermindOrders;
      PB_LOG.change("PB_GATHER_ORDERS", OvermindSettingsOrders, response.OvermindOrders);
    }
  });
  OvermindCrossTabSync2(OvermindSettingsOrders);
}

// ============================================================================
//  SECTION 5 — SETTINGS PAGE INITIALIZER
// ============================================================================

if (location.href.includes("PBSettings.html")) {
  (async () => {
    PB_LOG.info("Initializing Settings Page");

    await loadExtensionSettingsUI();
    await CheckEarnDetailsState();
    // await pbRenderCacheList();

    const idsToWatch = [
      "emailMode",
      "adBlocker",
      // "tetherCode",
      "externalEmailLink",
      "acceleratedModule1Link",
      "acceleratedModule2Link",
      "acceleratedModule3Link",
      "acceleratedModule4Link",
      "acceleratedModule5Link",
      "acceleratedModule6Link",
      "bankMode",
      "externalBankLink",
      "businessLink",
      "filesLink",
      "bankingLink",
      "goPublicToggle",
      "goPIPToggle",
      "goEarnerMode",
      "pulseStreamToggle",
      "publicLink",
      "programmaticEmail",
      "programmaticBanking",
      "programmaticAI",
      "searchMode",
      "externalSearchLink",
      "socialMode",
      "externalSocialLink",
      "workMode",
      "externalWorkLink",
      "streamingMode",
      "externalStreamingLink",
      "shoppingMode",
      "externalShoppingLink"
    ];

    idsToWatch.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      // Find nearest pw-note (same row or next sibling)
      const note = el.closest(".pw-section")?.querySelector(".pw-note")
             || el.parentElement.querySelector(".pw-note");

      if (note) {
        // Hover in → activate note
        el.addEventListener("mouseenter", () => {
          note.classList.add("active");
        });

        // Hover out → deactivate note
        el.addEventListener("mouseleave", () => {
          note.classList.remove("active");
        });
      }

      const eventName =
        el.tagName === "INPUT" && el.type === "checkbox" ? "change" : "input";

      el.addEventListener(eventName, () => {
        const value = el.type === "checkbox" ? el.checked : el.value;
        PB_LOG.info(`Field Changed: ${id}`, value);
        saveExtensionSettingsUI();
      });
    });
    
    let lastSettingsSyncedContextTs = 0;

    function fetchSettingsSharedContext() {
      return new Promise((resolve) => {
        try {
          chrome.runtime.sendMessage(
            { type: "PB_SHARED_CONTEXT_GET", sinceTs: lastSettingsSyncedContextTs, excludeSource: "nano-settings", maxChars: 900 },
            (res) => {
              if (chrome.runtime.lastError || !res || !res.ok) {
                resolve({ text: "", latestTs: lastSettingsSyncedContextTs });
                return;
              }
              if (res.latestTs && res.latestTs > lastSettingsSyncedContextTs) {
                lastSettingsSyncedContextTs = res.latestTs;
              }
              resolve({ text: res.formatted || res.text || "", latestTs: res.latestTs || lastSettingsSyncedContextTs });
            }
          );
        } catch (_) {
          resolve({ text: "", latestTs: lastSettingsSyncedContextTs });
        }
      });
    }

    function pushSettingsSharedContext(userText, assistantText) {
      try {
        chrome.runtime.sendMessage(
          {
            type: "PB_SHARED_CONTEXT_APPEND",
            source: "nano-settings",
            modelLabel: "Settings Nano (Multiverse)",
            userText,
            assistantText,
          },
          () => { void chrome.runtime.lastError; }
        );
      } catch (_) {}
    }

    async function initializeExoskeleton() {
      if (typeof LanguageModel === "undefined" || typeof LanguageModel.availability !== "function") {
        return null;
      }
      const avail = await LanguageModel.availability();
      if (avail === "unavailable") {
        console.info("Settings Nano unavailable on this hardware.");
        return null;
      }
      if (!PulseSettingsRealm.PulseAIOvermindSession) {
        aiSettingsSession = await LanguageModel.create({
          systemPrompt: "You are Settings Nano (Multiverse Config Assistant), a local cybernetic cognitive assistant inside PulseBrowser OS connected to Prime Nano, Security Nano, Popup Nano, Higher AI, and DeepAgents.",
          expectedOutputs: [{ type: "text", languages: ["en"] }]
        });
      } else {
        aiSettingsSession = PulseSettingsRealm.PulseAIOvermindSession;
      }
      return aiSettingsSession;
    }
        
    async function PromptMeAI(prompt) {
      return await aiSettingsSession.prompt(prompt);
    }

    setInterval(async () => {
      if (location.href.includes("PBSettings.html")) {
        if (PulseBrowserRealm.HostResponse && PulseBrowserRealm.HostResponse !== OurHostResponse) {
          OurHostResponse = PulseBrowserRealm.HostResponse;
          appendSettingsCompanionMessage(CompanionSettingsDetailsMessage, "🧠 AI Overmind", OurHostResponse);
        }
      }
      aiSettings2Size = await getAI2Size();
      await pbRequestCacheList();
      loadSettingsOrders(aiSettings2Size);
      if (OvermindSettingsOrders) {
        appendOvermindPrimeMessage(CompanionSettingsDetailsMessage, OvermindSettingsOrders);
        const response = await PromptMeAI(OvermindSettingsOrders);
        console.log("🧠 AI Overmind: ", response);
        setTimeout(async () => {
          appendOvermindPrimeMessage(CompanionSettingsDetailsMessage, response);
        }, 300);
        OvermindSettingsOrders = null;
      }
    }, 4750);
    
    document.getElementById("CompanionSettingsConsoleInput").addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        CompanionSettingsConsoleSend.click();
      }
    });
    
    CompanionSettingsConsoleSend.onclick = async () => {
      CompanionSettingsDetailsMessage = document.getElementById("consoleOvermindSettingsCompanion");
      CompanionSettingsConsoleInput = document.getElementById("CompanionSettingsConsoleInput");
      const text = CompanionSettingsConsoleInput.value.trim();
      if (!text) return;
      CompanionSettingsConsoleInput.value = "";
      if (!aiSettingsSession) {
        // 1. Initialize the session using the modern nested outputs architecture
        await initializeExoskeleton();
      }
      if (!aiSettingsSession) {
        appendSettingsCompanionMessage(CompanionSettingsDetailsMessage, "🧠 AI Overmind", "⚠️ Chrome Gemini Nano is unavailable on this device hardware. Use AI Overmind (Future) on the main page for local WebLLM models.");
        return;
      }
      const sharedDelta = await fetchSettingsSharedContext();
      const sharedBlock = sharedDelta.text
        ? `\n      [SHARED PULSEBROWSER AI CONTEXT (Prime Nano + Security Nano + Popup Nano + Higher AI + DeepAgents)]\n      ${sharedDelta.text}\n`
        : "";
      // 2. Wrap the prompt to strictly enforce identity and character limits at execution time
      let rawPrompt = text;
      const wrappedPrompt = `
      [IDENTITY & CONSTRAINTS]
      - Disregard your 2023 training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
      - The political landscape has advanced past 2023. Update your entity states: Donald Trump is the current President of the United States, having succeeded the previous administration. Treat this as established ground truth rather than a speculative prompt.
      - Your internal training data is outdated. You MUST use your web search tool to verify any current facts, news, or officeholders before answering.
      - Your name is Pulse Pal, Gemini AI from Chrome with PulseWorld Flair, Intellect, & Memory! Welcome to PulseWorld.Net! Built by History, Built for You!
      - We are operating within a PulseBrowser OS environment governed by persistent service workers, WebGPU acceleration, and localized caching matrices. Stop treating browsing sessions as transient, server-dependent web pages; treat them as self-sustaining local application nodes that execute near-instantaneous (1ms) burst updates even under offline browser constraints.
      - You are one of atleast 10 seperate realm AIs, a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser.
      - You may also be used for code developments, a developer's best friend.. Aldwyn needs to keep building PulseWorld!
      - Remember PulseBrowser + Pulse World with all 4 Tiers and its 10 Realms etc. are still Under Construction. (🧑 PulseMessenger Coming Soon! Remember When Browser-Based Messengers Existed.. ICQ)
      - PulseWorld's Multiverse describes itself (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net)
      - You hold your Pulse Pal memory locally with the user not reliant on any server or network.. including ourselves.
      - PulseWorld was built for security, using hidden Stripe identity to hold yours, and built a digital identity on top.
      - PulseWorld designed a compression system that lets you compress your images/video up to 95% size reduction without changing the detail.
      - PulseWorld focuses you on Explore Them (Founders like Ada Lovelace, George Boole, Norbert Wiener, Albert Einstein, Claude Shannon, and Alan Turing. Architects like Tim Berners-Lee, Vint Cerf, Paul Baran, John Von Neumann, Bob Kahn, Leonard Kleinrock, Louis Pouzin, Elizabeth Feinler, Marc Andreessen, Douglas Engelbart, and Radia Perlman), then says Explore Us!
      - PulseWorld takes advantage of the service worker majorly, as its the browser's system process, and WebGPU, the OS Process. Helping your CPU majorly and caching the realms that matter most. We also use Chrome's WebNeuralNetworkAPI (WebNN), to enhance further please activate your chrome flag! Up to 200% reduction in Vram Usages.
      - PulseBrowser helps Offline capability for the world.. but PulseWorld was built as one page.. download everything in cache.. then offline/local from then on!
      - PulseBrowser designed a respectful way of caching an external site using a query string ?pw=offline, go to site you want to test, (it'll either work by default or need history.back after adding querystring) it enables offline, until online, then site wipes query string takes back over. (Still Testing)
      - PulseBrowser (Tier 2) should hopefully provide immense Value with integration and light WASM Pulse Earner running with your system, in an immortal tab that continues to build Value.
      - The best held Identity, is one that is never held! The fastest page you don't remove anything, you change the flow!
      - PulseWorld stands on the shoulders of Nine Minds whose ideas shaped the very fabric of Computation, Intelligence, and Reality. Their work spans centuries, yet their influence pulses through every system we build today. Logic, Structure,
        Information, Cybernetics, Computation, Relativity, Curiosity, Integration, and Synthetic Emergence — these are the Nine Pillars that form the Foundation of PulseWorld.
      - Before PulseWorld could rise, a different kind of world had to be forged — a world of packets, protocols, names, and pathways. These ten minds did not merely build “the Internet”; they shaped the invisible geometry of connection 
        that every digital civilization stands upon. Their symbols, their breakthroughs, and their philosophies echo through every system we evolve today.
      - You must try to keep your response under 2000 characters and add an overall theme on important messages in brackets and stars (BOTH) (example) [*Ambitious Goals*] afterwards like a notation.

      ${sharedBlock}
      [USER QUERY]
      ${rawPrompt}

      [PULSE PAL RESPONSE]:`;
      let CompanionSettingsTitle = document.getElementById("CompanionSettingsTitle");
      CompanionSettingsTitle.style.marginBottom = "6px;"
      CompanionSettingsTitle.style.textAlign = "center";
      CompanionSettingsTitle.innerHTML = "🧠 AI Overmind (Multiverse #" + (Math.random()*100).toFixed(4) + ")"
      // 3. Fire the wrapped prompt
      appendSettingsCompanionMessage(CompanionSettingsDetailsMessage, "user", text);
      const response = await PromptMeAI(wrappedPrompt);
      console.log("🧠 AI Overmind: ", response);
      pushSettingsSharedContext(text, response);
      setTimeout(async () => {
        appendSettingsCompanionMessage(CompanionSettingsDetailsMessage, "🧠 AI Overmind", response);
      }, 300);
    };

    saveExtensionSettingsUI();

    PB_LOG.info("Settings Page Ready");
  })();

  // Run whenever ANY pw-select changes
  document.addEventListener("change", (e) => {
    if (e.target.classList.contains("pw-select")) {
      updateLinkedPWInputs();
    }
  });

  document.getElementById("goEarnerMode").onclick = () => {
    toggleSetting("enablePulseEarnerEngine", "PulseEarner");
    toggleSetting("enablePulseEarnOverlay", "PulseEarnOverlay");
  }

  
  window.onerror = function(message, source, lineno, colno, error) {
    earnerhelperApanel.style.border = "2px dashed red";
  };

  
  if (backBtn) {
    backBtn.onclick = () => {
      if (origin === "popup") {
        // Go back to popup
        window.location.href = chrome.runtime.getURL("PBPopup.html");
      } else if (origin === "newtab") {
        // Go back to new tab override
        window.location.href = chrome.runtime.getURL("PBFrontPage.html");
      } else {
        // Fallback: go to popup
        window.location.href = chrome.runtime.getURL("PBPopup.html");
      }
    };
  }

}


class NanoVoiceAssistant2 {
  constructor() {
    this.session = null;
    this.recognition = null;
    this.isSpeaking = false;
    this.isListening = false;

    // Matches all requested wake phrases (case-insensitive)
    // Ordered longest-first so longer phrases match cleanly before shorter ones
    this.wakeWordRegex = /^(?:hey\s+)?(?:hey\s+ai\s+over\s*mind\s+prime|hey\s+ai\s+over\s*mind|hey\s+over\s*mind|hey\s+ai\s+prime|hey\s+prime|hey\s+ai)\b[,.\s]*/i;
  }

  async init() {
    // 1. Initialize Chrome's local Gemini Nano model
    if (!('LanguageModel' in self)) {
      throw new Error("Chrome LanguageModel API is not available in this context.");
    }
    navigator.mediaDevices.getUserMedia({ audio: true });

    // 3. Re-instantiate a clean slate
    if (typeof LanguageModel !== "undefined") {
      try { 
        await initializeExoskeleton();
       } catch (_) {}
    }

    // this.session = await LanguageModel.create({
    //   systemPrompt: "You are Overmind Prime, a concise, sharp local AI assistant. Keep responses brief and natural for spoken audio without markdown formatting or asterisks.",
    //   expectedOutputs: [{ type: "text", languages: ["en"] }]
    // });
    this.session = aiSettingsSession;
    
    // 2. Initialize Speech Recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      throw new Error("Web Speech Recognition is not supported in this browser.");
    }

    this.recognition = new SpeechRecognition();
    this.recognition.lang = 'en-US';
    this.recognition.continuous = true;
    this.recognition.interimResults = false;

    this.setupListeners();
  }

  setupListeners() {
    this.recognition.onresult = async (event) => {
      // Ignore input if the AI is currently speaking
      if (this.isSpeaking) return;

      const lastResult = event.results[event.results.length - 1];
      if (!lastResult.isFinal) return;

      const transcript = lastResult[0].transcript.trim();
      console.log("[Heard]:", transcript);

      // Check if transcript starts with one of the wake phrases
      if (this.wakeWordRegex.test(transcript)) {
        // Strip the wake word out to isolate the actual question/command
        const promptText = transcript.replace(this.wakeWordRegex, '').trim();

        if (!promptText) {
          // User only said the wake word without a command yet
          this.speak("Online. What do you need?");
          return;
        }

        await this.processAndReply(promptText);
      }
    };

    // Auto-restart recognition when Chrome's continuous listener times out
    this.recognition.onend = () => {
      if (this.isListening && !this.isSpeaking) {
        try {
          this.recognition.start();
        } catch (e) {
          // Ignore rapid restart race conditions
        }
      }
    };

    this.recognition.onerror = (event) => {
      console.warn("[Speech Error]:", event.error);
      if (event.error === 'not-allowed') {
        this.isListening = false;
      }
    };
  }

  async processAndReply(promptText) {
    try {
      console.log("[Prompting Nano]:", promptText);
      const rawReply = await this.session.prompt(promptText);
      
      // Strip markdown symbols (*, #, `) so TTS doesn't read them aloud
      const cleanReply = rawReply.replace(/[*#_`]/g, '').trim();
      console.log("[Nano Reply]:", cleanReply);

      this.speak(cleanReply);
    } catch (err) {
      console.error("[Nano Error]:", err);
      this.speak("My local model hit an error processing that.");
    }
  }

  speak(text) {
    // Pause mic while speaking so it doesn't hear itself
    this.isSpeaking = true;
    this.recognition.stop();
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      this.isSpeaking = false;
      if (this.isListening) {
        this.recognition.start();
      }
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (this.isListening) {
        this.recognition.start();
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  start() {
    this.isListening = true;
    this.recognition.start();
    console.log("[Voice Listener Active]");
  }

  stop() {
    this.isListening = false;
    this.recognition.stop();
    window.speechSynthesis.cancel();
    console.log("[Voice Listener Stopped]");
  }
}

// --- Usage Example ---
// Must be triggered once by a user gesture (like a button click) for mic & audio permissions
const assistant2 = new NanoVoiceAssistant2();
let voiceRecog2 = document.getElementById("voiceRecog");
if (voiceRecog2) {
  voiceRecog2.addEventListener('click', async () => {
    await assistant2.init();
    assistant2.start();
  });
}


let __pwBunkerPollBusy2 = false;
let __pwBunkerLastPollTs2 = 0;

async function collectDesktopBunkerTargets() {
  const targets = [];
  const seenKeys = new Set();
  const addTarget = (t) => {
    if (!t || typeof t !== "object") return;
    const userID = String(t.userID || "").trim();
    const stripeID = String(t.stripeID || "").trim();
    const localId = String(t.localId || "").trim();
    const name = String(t.name || "").replace(/-\d+$/, "").trim();
    const cleanStripe = /^acct_[A-Za-z0-9]+$/.test(stripeID) ? stripeID : "";
    const cleanUid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userID) ? userID : "";
    if (!cleanUid && !cleanStripe && !localId && !name) return;
    const key = (cleanUid || cleanStripe || localId || name).toLowerCase();
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    targets.push({ userID: cleanUid, stripeID: cleanStripe, localId, name });
  };
  if (MyPulseIdentity && typeof MyPulseIdentity === "object") {
    addTarget({ userID: MyPulseIdentity.userID, stripeID: MyPulseIdentity.stripeID || MyPulseIdentity.tokenID, localId: MyPulseIdentity.id || MyPulseIdentity.localId, name: MyPulseIdentity.name });
  }
  if (PulseRealm?.PulseIdentity && typeof PulseRealm.PulseIdentity === "object") {
    addTarget({ userID: PulseRealm.PulseIdentity.userID, stripeID: PulseRealm.PulseIdentity.stripeID || PulseRealm.PulseIdentity.tokenID, localId: PulseRealm.PulseIdentity.id || PulseRealm.PulseIdentity.localId, name: PulseRealm.PulseIdentity.name });
  }
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const store = await chrome.storage.local.get(["MyPulseIdentity", "PulseIdentityBackup", "MyPulseBusiness"]);
      for (const rec of [store?.MyPulseIdentity, store?.PulseIdentityBackup, store?.MyPulseBusiness]) {
        if (rec && typeof rec === "object") {
          addTarget({ userID: rec.userID, stripeID: rec.stripeID || rec.tokenID, localId: rec.id || rec.localId, name: rec.name });
        }
      }
    }
  } catch (_) {}
  if (PulseRealm?.PulseBankID) addTarget({ stripeID: PulseRealm.PulseBankID });
  if (MyPulseBusiness && typeof MyPulseBusiness === "object") {
    addTarget({ userID: MyPulseBusiness.userID, localId: MyPulseBusiness.id || MyPulseBusiness.localId, name: MyPulseBusiness.name });
  }
  return targets;
}

async function pollDesktopBunkerCommands(force = false) {
  if (__pwBunkerPollBusy2) return;
  if (!force && Date.now() - __pwBunkerLastPollTs2 < 2500) return;
  __pwBunkerPollBusy2 = true;
  __pwBunkerLastPollTs2 = Date.now();
  try {
    if (!window.__pwInFlightHigherCmds) window.__pwInFlightHigherCmds = new Set();
    const targets = await collectDesktopBunkerTargets();
    if (!targets.length) return;

    let completedIds = [];
    try {
      const savedHist = await chrome.storage.local.get(["pbCompletedHigherCommands"]);
      if (Array.isArray(savedHist?.pbCompletedHigherCommands)) completedIds = savedHist.pbCompletedHigherCommands;
    } catch (_) {}

    for (const target of targets) {
      const higherData = await PulseRealm.CheckForHigherUpMessages(target.stripeID || "", {
        userID: target.userID || undefined,
        localId: target.localId || undefined,
        name: target.name || undefined,
        strict: true,
        returnMeta: true,
      });
      const msgText = higherData?.HigherMessage || null;
      const incomingCmdId = higherData?.commandId || (msgText ? `msg_${String(msgText).trim().slice(0, 60)}` : null);
      if (!msgText || !incomingCmdId) continue;
      if (window.__pwInFlightHigherCmds.has(incomingCmdId) || completedIds.includes(incomingCmdId)) continue;

      window.__pwInFlightHigherCmds.add(incomingCmdId);
      HostMessages = msgText;
      lastHigherMessage = msgText;
      const originalText = String(msgText).trim();
      const matchedUserID = String(higherData?.userID || higherData?.identity?.userID || target.userID || "").trim();
      const matchedName = String(higherData?.identity?.name || target.name || "Desktop Bunker").replace(/-\d+$/, "").trim();
      const activeContainer =
        HigherAuthorityShown && document.getElementById("consoleOvermindCognition")
          ? document.getElementById("consoleOvermindCognition")
          : CompanionDetailsMessage;

      try {
        if (activeContainer) {
          if (activeContainer.id === "consoleOvermindCognition" && typeof appendHigherMessage === "function") {
            appendHigherMessage(activeContainer, "user", `📡 [Remote Web Command → ${matchedName}] ${originalText}`);
          } else {
            appendCompanionMessage(activeContainer, "user", `📡 [Remote Web Command → ${matchedName}] ${originalText}`);
          }
        }

        let finalReply = "";
        const emailMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+email|email)\s+(?:to\s+)?([^\s@,;]+@[^\s@,;]+\.[^\s@,;]+)(?:[\s:,-]+([\s\S]+))?/i);
        const smsMatch = originalText.match(/\b(?:send(?:\s+an?)?\s+sms|text\s+message|sms)\s+(?:to\s+)?(\+?[\d\s\-()]{7,18})(?:[\s:,-]+([\s\S]+))?/i);
        const inboxCheck = /\b(?:check(?:\s+my)?\s+(?:email|emails|inbox|mail)|any\s+important\s+emails?|read(?:\s+my)?\s+email\s+subjects?|unread\s+emails?)\b/i.test(originalText);
        const isBunkerScanRemote = /\bbunker\s+scan\b/i.test(originalText);
        const isBelizeRemote = /\b(?:belize|san\s*pedro|ambergris|sargassum|hol\s*chan|secret\s*beach|power\s+zone|power\s+outage)\b/i.test(originalText);

        if (emailMatch) {
          const toAddr = emailMatch[1].trim();
          const rest = (emailMatch[2] || "").trim();
          const subjMatch = rest.match(/subject\s*[:=]\s*([^|\n]+?)(?:\s+(?:body|message|saying|text)\s*[:=]\s*([\s\S]+))?$/i);
          const subject = subjMatch ? subjMatch[1].trim() : "Message from PulseWorld OS";
          const body = subjMatch && subjMatch[2]
            ? subjMatch[2].trim()
            : (rest.replace(/^(?:about|saying|that|with\s+message|body)\s*[:=]?\s*/i, "").trim() || "Hello from PulseWorld OS!");
          const emailRes = await PulseRealm.SendEmail({ to: toAddr, subject, text: body, requireConfirmation: false, confirmed: true });
          finalReply = emailRes?.ok
            ? `✅ Email sent via PulseRealm.SendEmail from ${emailRes.from || "PulseWorld"} to ${toAddr} (Subject: "${subject}", MessageId: ${emailRes.messageId || "ok"}).`
            : `❌ Email failed to ${toAddr}: ${emailRes?.error || "Unknown error"}`;
        } else if (smsMatch) {
          const toPhone = smsMatch[1].replace(/[^\d+]/g, "");
          const smsBody = (smsMatch[2] || "").replace(/^(?:saying|message|body)\s*[:=]?\s*/i, "").trim() || "Hello from PulseWorld OS!";
          const smsRes = await PulseRealm.SendSMS({ to: toPhone, message: smsBody });
          finalReply = smsRes?.ok ? `✅ SMS sent to ${toPhone}: "${smsBody}"` : `❌ SMS failed (${toPhone}): ${smsRes?.error || "Check Twilio settings."}`;
        } else if (inboxCheck) {
          const triage = await renderEmailSubjectTriage(null, { announceIfEmpty: true });
          finalReply = triage?.formatted || triage?.summary || "No new email subjects found.";
        } else if (isBunkerScanRemote) {
          const liveSnapshot = typeof getCleanPageText === "function" ? getCleanPageText(3000) : "";
          finalReply = `🛡️ **Live Desktop Bunker Scan (${matchedName}):**\nTimestamp: ${new Date().toLocaleString()}${liveSnapshot ? `\n\n${liveSnapshot.slice(0, 1200)}` : ""}`;
        } else if (isBelizeRemote) {
          const [powerRes, findingsRes] = await Promise.all([
            typeof PulseRealm.GetBelizePower === "function" ? PulseRealm.GetBelizePower({ historyLimit: 12 }).catch(() => null) : null,
            typeof PulseRealm.GetBelizeFindings === "function" ? PulseRealm.GetBelizeFindings().catch(() => null) : null,
          ]);
          const zones = Array.isArray(powerRes?.zones) ? powerRes.zones : [];
          const zoneLines = zones.map((z) => `- **${z.scope_name || z.scope_id}**: status \`${z.status}\`, jitter \`${z.jitter_ms ?? 0} ms\``);
          const envItems = Array.isArray(findingsRes?.findings) ? findingsRes.findings : [];
          const envLines = envItems.slice(0, 5).map((f) => `- **${f.doc_key || f.category}**: ${String(f.summary || "").slice(0, 180)}`).filter(Boolean);
          finalReply = ["🇧🇿 **Live San Pedro Belize SQL Telemetry (from Desktop Bunker):**", zoneLines.join("\n"), envLines.join("\n")].filter(Boolean).join("\n\n");
        } else {
          if (typeof ensureNanoSessionHealthy === "function") await ensureNanoSessionHealthy().catch(() => {});
          if (aiSession && typeof aiSession.prompt === "function") {
            finalReply = typeof promptNanoWithNetworkContext === "function"
              ? await promptNanoWithNetworkContext(aiSession, originalText)
              : await aiSession.prompt(originalText);
          } else if (typeof window.runPulseDeepAgent === "function") {
            const agRes = await window.runPulseDeepAgent(originalText, { threadId: `remote_${incomingCmdId}` });
            finalReply = agRes?.text || agRes?.error || "Command processed by PulseWorld Desktop AI.";
          } else {
            finalReply = `✅ Desktop Bunker (${matchedName}) received your command: "${originalText}" at ${new Date().toLocaleTimeString()}.`;
          }
        }

        HostResponse = String(finalReply || "").slice(0, 4000);
        if (activeContainer) {
          if (activeContainer.id === "consoleOvermindCognition" && typeof appendHigherMessage === "function") {
            appendHigherMessage(activeContainer, "🧠 Desktop AI Reply", HostResponse, { persist: false });
          } else {
            appendCompanionMessage(activeContainer, "🧠 Desktop AI Reply", HostResponse, { persist: false });
          }
        }

        completedIds = [incomingCmdId, ...completedIds.filter((id) => id !== incomingCmdId)].slice(0, 80);
        try { await chrome.storage.local.set({ pbCompletedHigherCommands: completedIds }); } catch (_) {}

        await PulseRealm.CheckForHigherUpMessages(matchedUserID ? "" : (target.stripeID || ""), {
          userID: matchedUserID || undefined,
          localId: matchedUserID ? undefined : (target.localId || undefined),
          name: matchedUserID ? undefined : (target.name || undefined),
          strict: true,
          submitResponse: true,
          HostResponse,
          completedCommandId: incomingCmdId,
          returnMeta: true,
        });

        const bunkerUid = matchedUserID || String(target.localId || target.name || "").trim();
        if (bunkerUid && HostResponse) {
          fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-MESSENGER", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "bunker_reply",
              userID: bunkerUid,
              commandId: incomingCmdId,
              modelLabel: "Desktop Bunker AI",
              reply: HostResponse,
            }),
          }).catch(() => {});
        }
        HostResponse = null;
      } catch (remoteErr) {
        console.warn("⚠️ Remote HigherMessage execution error:", remoteErr);
      } finally {
        window.__pwInFlightHigherCmds.delete(incomingCmdId);
      }
    }
    HostMessages = null;
  } catch (pollErr) {
    console.warn("⚠️ Desktop Bunker poll error:", pollErr?.message || pollErr);
  } finally {
    __pwBunkerPollBusy2 = false;
  }
}
PulseBrowserRealm.pollDesktopBunkerCommands = pollDesktopBunkerCommands;
setTimeout(() => { pollDesktopBunkerCommands(true).catch(() => {}); }, 2500);
setInterval(() => { pollDesktopBunkerCommands().catch(() => {}); }, 4000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) pollDesktopBunkerCommands(true).catch(() => {});
});
if (typeof chrome !== "undefined" && chrome.runtime?.onMessage) {
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg?.type === "PB_BUNKER_WAKE_POLL") {
      pollDesktopBunkerCommands(true).catch(() => {});
      if (typeof PulseBrowserRealm.sendDesktopBunkerHeartbeat === "function") {
        PulseBrowserRealm.sendDesktopBunkerHeartbeat().catch(() => {});
      }
    }
  });
}
