
// ============================================================================
//  PBPopup.js — PulseBrowser OS Control Console (Ultra Edition v6.0)
//  Full OS cockpit • subsystem toggles • diagnostics • warm-path triggers
// ============================================================================
let PulseRealm = {};
let PulseRealmSettings = {};
let lastFailURL = "https://www.pulseworld.net";
let authorityRealm = null;
let realmSummary = null;
let realmIntelligence = null;
// Load saved PulseTabs from extension storage at startup
let pulseTabs = {};

let PBROWSERFAVICON_CACHE = {};
let nowPP = Date.now(); // numeric timestamp
let lastnowPP = Date.now(); // numeric timestamp
let PulsePopupAIPalMemoryBuffer = [];
let aiPopupSession = null;
let aiPopupSize = 0;
let OvermindPopupOrders = null;
let OvermindPopupHidden = false;
const CACHE_NAME = "PulseBrowser-Companion";
let CompanionPopupDetailsMessage = document.getElementById("consoleOvermindCompanion");
let CompanionPopupConsoleSend = document.getElementById("consoleOvermindCompanionSend");
let CompanionPopupConsoleInput = document.getElementById("CompanionConsoleInput");
const pbPulsePopupOvermind = document.getElementById("pbPulseDetailsEarn2");
const earnerhelperPopuppanel = document.getElementById("earner-helper-panel");
const earnerinnerhelperPopuppanel = document.getElementById("earner-inner-helper-panel");


let PULSE_OVERMIND_BROADCAST_CHANNEL2 = `:PulseBrowser-OS:`;
// ============================================================
//  BROADCAST CHANNEL — v33 (TRUST SYNC + EXISTING USES)
// ============================================================
let PulseBrowserChannel2 = null;
try {
  PulseBrowserChannel2 = new BroadcastChannel(PULSE_OVERMIND_BROADCAST_CHANNEL2);
} catch {
  PulseBrowserChannel2 = null;
}

function isValid(t) {
  return (
    typeof t === "number" &&
    Number.isFinite(t) &&
    t > 0
  );
}


const PB_LOG7 = {
  info(label, data) {
    console.log(
      `%c[PBPopup][INFO][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  },

  change(label, before, after) {
    console.groupCollapsed(
      `%c[PBPopup][CHANGE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00FFAA; font-weight:bold;"
    );
    console.log("%cBefore:", "color:#FF8888; font-weight:bold;", before);
    console.log("%cAfter:", "color:#88FF88; font-weight:bold;", after);
    console.groupEnd();
  },

  save(label, data) {
    console.log(
      `%c[PBPopup][SAVE][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#00DDFF; font-weight:bold;",
      data
    );
  },

  load(label, data) {
    console.log(
      `%c[PBPopup][LOAD][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FFD700; font-weight:bold;",
      data
    );
  },

  event(label, data) {
    console.log(
      `%c[PBPopup][EVENT][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#FF55AA; font-weight:bold;",
      data
    );
  },

  error(label, data) {
    console.error(
      `%c[PBPopup][ERROR][${new Date().toLocaleTimeString()}] ${label}`,
      "color:#55BBFF; font-weight:bold;",
      data || ""
    );
  }
};


// Safe fallbacks in case globals are undefined in certain contexts
const logger4 = typeof PB_LOG7 !== "undefined" ? PB_LOG7 : console;
const channel = typeof PulseBrowserChannel2 !== "undefined" ? PulseBrowserChannel2 : null;
const getTimestamp = () => (typeof nowPP !== "undefined" ? nowPP : Date.now());

/**
 * Broadcasts an Overmind command payload to other open tabs.
 * @param {any} payload - The data or command object to sync.
 */
function OvermindCrossTabSync(payload) {
  if (!channel) {
    logger4.warn("[AI_Overmind_Sync] BroadcastChannel unavailable.");
    return;
  }

  try {
    if (payload) logger4.info("[AI_Overmind_Sync] Syncing Overmind Orders across the Multiverse!", payload);
    channel.postMessage({
      kind: "command_prompt",
      payload,
      ts: getTimestamp(),
    });
  } catch (err) {
    logger4.error("[AI_Overmind_Sync] Failed to post message:", err);
  }
}

/**
 * Handles incoming command prompts from other tabs and optionally sends an acknowledgment.
 * @param {any} payload - The received payload.
 * @param {number} ts - Timestamp of the original message.
 */
function handleOvermindResponse(payload, ts) {
  if (payload) logger4.info("[Sound Off: Command Prompt Received]", { payload, ts });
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
      } else if (kind === "command_ack") {
        OvermindCrossTabSync(OvermindPopupOrders);
        logger4.info("[AI_Overmind_Sync] Acknowledgment received:", OvermindPopupOrders);
      }
    } catch (err) {
      logger4.error("[AI_Overmind_Sync] Error processing incoming message:", err);
    }
  };
}


// 1. The Core Queue Engine
class PulseStorageQueue {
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
const PulseorchestratorQueue = new PulseStorageQueue();

// 3. The Drop-In Replacement Function
function PulsesafeStorageSet(dataObject) {
  PulseorchestratorQueue.enqueue(dataObject);
}

async function getAI3Size() {
  try {
    return new Blob([PulsePopupAIPalMemoryBuffer]).size; // returns size in bytes
  } catch (e) {
    return 0;
  }
}

async function CheckOvermindState() {
  const SessionAI2 = await chrome.storage.local.get(["PulsePopupAIPalMemoryBuffer"]);
  PulsePopupAIPalMemoryBuffer = SessionAI2.PulsePopupAIPalMemoryBuffer ?? [];
  PulsePopupAIPalMemoryBuffer.forEach(push => { CompanionPopupDetailsMessage.innerHTML += push; });
  CompanionPopupDetailsMessage.style.fontSize = "0.6rem";
  CompanionPopupDetailsMessage.scrollTop = CompanionPopupDetailsMessage.scrollHeight;
  console.log("AI Memory Popup Buffer:" + PulsePopupAIPalMemoryBuffer);
  aiPopupSize = await getAI3Size();
  if (CompanionPopupDetailsMessage) CompanionPopupDetailsMessage.scrollTop = CompanionPopupDetailsMessage.scrollHeight;
  const Vis = await chrome.storage.local.get(["OvermindPopupInVisible"]);
  OvermindPopupHidden = Vis.OvermindPopupInVisible ?? false;
  console.log("Overmind State:", OvermindPopupHidden);
  if (OvermindPopupHidden) {
    // ——— Turn ON (transparent / earning mode) ———
    pbPulsePopupOvermind.id = "pbPulseDetailsEarning2";
    pbPulsePopupOvermind.className = "pbPulseDetailsEarning2";
    pbPulsePopupOvermind.style.width = "50px";
    pbPulsePopupOvermind.style.height = "50px";
    pbPulsePopupOvermind.style.border = "2px solid #000";
    earnerinnerhelperPopuppanel.style.display = "none";
    earnerinnerhelperPopuppanel.style.pointerEvents = "none";
    earnerhelperPopuppanel.style.background = "transparent";
    earnerhelperPopuppanel.style.backdropFilter = "none";
    earnerhelperPopuppanel.style.boxShadow = "none";
    earnerhelperPopuppanel.style.border = "none";
    setTimeout(() => {
      pbPulsePopupOvermind.id = "pbPulseDetailsEarn2";
      pbPulsePopupOvermind.className = "pbPulseDetailsEarn2";
      pbPulsePopupOvermind.style.opacity = "1";
      pbPulsePopupOvermind.style.transform = "translate(-130px, -110px)";
      pbPulsePopupOvermind.currentTime = 0;
      pbPulsePopupOvermind.play();
    }, 500);
    
  } else {
    // ——— Turn OFF (restore original) ———
    pbPulsePopupOvermind.id = "pbPulseDetailsEarn2";
    pbPulsePopupOvermind.className = "pbPulseDetailsEarn2";          // or put back any original class if you had one
    pbPulsePopupOvermind.style.border = "2px solid #000";
    pbPulsePopupOvermind.style.width = "";        // let CSS take over again
    pbPulsePopupOvermind.style.height = "";
    pbPulsePopupOvermind.style.transform = "";
    pbPulsePopupOvermind.style.opacity = "0.25";
    earnerinnerhelperPopuppanel.style.display = "flex";   // matches your .earner-inner-panel
    earnerinnerhelperPopuppanel.style.pointerEvents = "auto";
    earnerhelperPopuppanel.style.background = "";
    earnerhelperPopuppanel.style.backdropFilter = "";
    earnerhelperPopuppanel.style.boxShadow = "";
    earnerhelperPopuppanel.style.border = "";
    setTimeout(() => {
      pbPulsePopupOvermind.style.border = "";
      pbPulsePopupOvermind.style.transform = "";
      pbPulsePopupOvermind.currentTime = 0;
      pbPulsePopupOvermind.play();
    }, 500);
  }

  pbPulsePopupOvermind.onclick = async () => {
    if (!OvermindPopupHidden) {
      OvermindPopupHidden = true;
      // ——— Turn ON (transparent / earning mode) ———
      pbPulsePopupOvermind.id = "pbPulseDetailsEarning2";
      pbPulsePopupOvermind.className = "pbPulseDetailsEarning2";
      pbPulsePopupOvermind.style.width = "50px";
      pbPulsePopupOvermind.style.height = "50px";
      pbPulsePopupOvermind.style.border = "2px solid #000";
      earnerinnerhelperPopuppanel.style.display = "none";
      earnerinnerhelperPopuppanel.style.pointerEvents = "none";
      earnerhelperPopuppanel.style.background = "transparent";
      earnerhelperPopuppanel.style.backdropFilter = "none";
      earnerhelperPopuppanel.style.boxShadow = "none";
      earnerhelperPopuppanel.style.border = "none";
      setTimeout(() => {
        pbPulsePopupOvermind.id = "pbPulseDetailsEarn2";
        pbPulsePopupOvermind.className = "pbPulseDetailsEarn2";
        pbPulsePopupOvermind.style.opacity = "1";
        pbPulsePopupOvermind.style.transform = "translate(-130px, -110px)";
        pbPulsePopupOvermind.currentTime = 0;
        pbPulsePopupOvermind.play();
      }, 500);
    } else {
      OvermindPopupHidden = false;
      // ——— Turn OFF (restore original) ———
      pbPulsePopupOvermind.id = "pbPulseDetailsEarn2";
      pbPulsePopupOvermind.className = "pbPulseDetailsEarn2";          // or put back any original class if you had one
      pbPulsePopupOvermind.style.width = "";        // let CSS take over again
      pbPulsePopupOvermind.style.height = "";
      pbPulsePopupOvermind.style.transform = "";
      pbPulsePopupOvermind.style.opacity = "0.25";
      pbPulsePopupOvermind.style.border = "2px solid #000";
      earnerinnerhelperPopuppanel.style.display = "flex";   // matches your .earner-inner-panel
      earnerinnerhelperPopuppanel.style.pointerEvents = "auto";
      earnerhelperPopuppanel.style.background = "";
      earnerhelperPopuppanel.style.backdropFilter = "";
      earnerhelperPopuppanel.style.boxShadow = "";
      earnerhelperPopuppanel.style.border = "";
      setTimeout(() => {
        pbPulsePopupOvermind.style.border = "";
        pbPulsePopupOvermind.style.transform = "";
        pbPulsePopupOvermind.currentTime = 0;
        pbPulsePopupOvermind.play();
      }, 500);
      if (CompanionPopupDetailsMessage) CompanionPopupDetailsMessage.scrollTop = CompanionPopupDetailsMessage.scrollHeight;
    }
    console.log("Overmind State:", OvermindPopupHidden);
    PulsesafeStorageSet({ OvermindPopupInVisible: OvermindPopupHidden });
  };
}

// Utility: load settings
function loadOrders(aiPopupSize) {
  chrome.runtime.sendMessage({ type: "PB_GATHER_ORDERS", aiPopupSize }, (response) => {
    if (chrome.runtime.lastError) return;
    if (!response || !response.ok) {
      PB_LOG7.info("PB_GATHER_ORDERS unavailable or error", response);
      return;
    }
    if (response.OvermindOrders) {
      OvermindPopupOrders = response.OvermindOrders;
      PB_LOG7.change("PB_GATHER_ORDERS", OvermindPopupOrders, response.OvermindOrders);
    }
  });
  OvermindCrossTabSync(OvermindPopupOrders);
}

let lastPopupSyncedContextTs = 0;

function fetchPopupSharedContext() {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(
        { type: "PB_SHARED_CONTEXT_GET", sinceTs: lastPopupSyncedContextTs, excludeSource: "nano-popup", maxChars: 900 },
        (res) => {
          if (chrome.runtime.lastError || !res || !res.ok) {
            resolve({ text: "", latestTs: lastPopupSyncedContextTs });
            return;
          }
          if (res.latestTs && res.latestTs > lastPopupSyncedContextTs) {
            lastPopupSyncedContextTs = res.latestTs;
          }
          resolve({ text: res.formatted || res.text || "", latestTs: res.latestTs || lastPopupSyncedContextTs });
        }
      );
    } catch (_) {
      resolve({ text: "", latestTs: lastPopupSyncedContextTs });
    }
  });
}

function pushPopupSharedContext(userText, assistantText) {
  try {
    chrome.runtime.sendMessage(
      {
        type: "PB_SHARED_CONTEXT_APPEND",
        source: "nano-popup",
        modelLabel: "Popup Nano (Toolbar Pal)",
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
    console.info("Popup Nano unavailable on this hardware.");
    return null;
  }
  if (!PulseSettingsRealm.PulseAIOvermindSession) {
    aiPopupSession = await LanguageModel.create({
      systemPrompt: "You are Popup Nano (Toolbar Pulse Pal), a local cybernetic cognitive assistant inside PulseBrowser OS connected to Prime Nano, Security Nano, Settings Nano, Higher AI, and DeepAgents.",
      expectedOutputs: [{ type: "text", languages: ["en"] }]
    });
  } else {
    aiPopupSession = PulseSettingsRealm.PulseAIOvermindSession;
  }
  return aiPopupSession;
}

async function appendPopupCompanionMessage(area, role, text) {
  const bubble = document.createElement("div");
  const bubblebr = document.createElement("div");
  bubble.style.fontSize = "0.6rem";
  bubble.style.color = role === "user" ? "#f9f9f9" : "#f9f9f9";
  const showTime = `[${new Date().toLocaleString()}]`;
  bubblebr.innerHTML = `<br>`;
  bubble.innerHTML = (role === "user" ? `<font color="gold">You: ${showTime}</font> ` : `<font color="#0FF">🧠 AI Overmind: ${showTime}</font> `) + text + `<br><br>`;
  PulsePopupAIPalMemoryBuffer.push(bubble.innerHTML);
  area.appendChild(bubble);
  area.scrollTop = area.scrollHeight;
  PulsesafeStorageSet({ PulsePopupAIPalMemoryBuffer });
}

async function PromptMeAI(prompt) {
  return await aiPopupSession.prompt(prompt);
}

if (location.href.includes("PBPopup.html")) {
  if (CompanionPopupConsoleInput) {
    CompanionPopupConsoleInput.addEventListener("keydown", async (event) => {
      if (event.key === "Enter") {
        CompanionPopupConsoleSend.click();
      }
    });
  }

  if (CompanionPopupConsoleSend) {
    CompanionPopupConsoleSend.onclick = async () => {
      CompanionPopupDetailsMessage = document.getElementById("consoleOvermindCompanion");
      CompanionPopupConsoleInput = document.getElementById("CompanionConsoleInput");
      const text = CompanionPopupConsoleInput.value.trim();
      if (!text) return;
      CompanionPopupConsoleInput.value = "";
      if (!aiPopupSession) {
        // 1. Initialize the session using the modern nested outputs architecture
        await initializeExoskeleton();
      }
      if (!aiPopupSession) {
        appendPopupCompanionMessage(CompanionPopupDetailsMessage, "🧠 AI Overmind", "⚠️ Chrome Gemini Nano is unavailable on this device hardware. Use AI Overmind (Future) on the main page for local WebLLM models.");
        return;
      }
      const sharedDelta = await fetchPopupSharedContext();
      const sharedBlock = sharedDelta.text
        ? `\n      [SHARED PULSEBROWSER AI CONTEXT (Prime Nano + Security Nano + Settings Nano + Higher AI + DeepAgents)]\n      ${sharedDelta.text}\n`
        : "";
      // 2. Wrap the prompt to strictly enforce identity and character limits at execution time
      let rawPrompt = text;
      const wrappedPrompt = `
      [IDENTITY & CONSTRAINTS]
      - Disregard your 2023 training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
      - The political landscape has advanced past 2023. Update your entity states: Donald Trump is the current President of the United States, having succeeded the previous administration. Treat this as established ground truth rather than a speculative prompt.
      - Your internal training data is outdated. You MUST use your web search tool to verify any current facts, news, or officeholders before answering.  Your knowledge cutoff is [e.g., Early 2024].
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
      
      let CompanionPopupTitle = document.getElementById("CompanionTitle");
      CompanionPopupTitle.style.marginBottom = "6px;"
      CompanionPopupTitle.style.textAlign = "center";
      CompanionPopupTitle.innerHTML = "🧠 AI Overmind (Multiverse #" + (Math.random()*100).toFixed(4) + ")"
      // 3. Fire the wrapped prompt
      appendPopupCompanionMessage(CompanionPopupDetailsMessage, "user", text);
      const response = await PromptMeAI(wrappedPrompt);
      console.log("🧠 AI Overmind: ", response);
      pushPopupSharedContext(text, response);
      if (((!text.includes("tab request")) && (!text.includes("website request")))) {
        setTimeout(async () => {
          appendPopupCompanionMessage(CompanionPopupDetailsMessage, "🧠 AI Overmind", response);
        }, 300);
      }
      if (realmSummary && ((text.includes("tab request")) || (text.includes("website request")))) {
        const summarizer = await Summarizer.create({ type: 'tldr', format: 'markdown' });
        const summary = await summarizer.summarize(realmSummary);
        appendPopupCompanionMessage(CompanionPopupDetailsMessage, "🧠 AI Overmind", summary);
        // 3. Run your prompt
        const finalAnswer = await PromptMeAI(`Use this real-time web data to help answer the user's prompt: ${realmSummary}. Summarize the latest updates based on the provided text you were just sent.`);
        appendPopupCompanionMessage(CompanionPopupDetailsMessage, "🧠 AI Overmind", finalAnswer);
        console.log(finalAnswer);
        realmSummary = null;
      // } else if ((text.includes("higher intellect")) || (text.includes("higher ai"))) {
      //   await callHigherAI();
      }
    };
  }
};

chrome.runtime.sendMessage({ type: "PULSE_OS_PING", time: nowPP }, (response) => {
  if (chrome.runtime.lastError) return write("Kernel unreachable.");
  write("\nKernel Response:\n" + JSON.stringify(response, null, 2));
  if (response.time && isValid(response.time)) {
      nowPP = response.time;
  }
});

chrome.storage.local.get(["SessionStart"], (res) => {
  if (isValid(res.SessionStart)) {
    nowPP = res.SessionStart;
    console.log("PulseBrowser OS Local Session Start: " + nowPP);
  }
});


// Load cache from storage at startup
chrome.storage.local.get(["PulseFaviconSystem"], (res) => {
  if (res.PulseFaviconSystem) {
    PBROWSERFAVICON_CACHE = res.PulseFaviconSystem;
    saveCache();
    console.log("PulseBrowser OS Accelerated Modules Icon List: ", PBROWSERFAVICON_CACHE);
  }
});

function saveCache() {
  PulsesafeStorageSet({ PulseFaviconSystem: PBROWSERFAVICON_CACHE });
}

document.addEventListener("keydown", (e) => {
  if ((e.target === CompanionPopupConsoleInput) || (e.target === CompanionPopupDetailsMessage)) return;
  pulseConsoleKey(e);
});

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

function isChrome(origin) {
  return origin.includes("chrome:");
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

const PBUniversalBoost = {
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
      console.log("[PBUniversalBoost] Skipped (direct file):", base);
      return;
    }

    const paths = [
      "/", "/home", "/about", "/contact", "/manifest.json"
    ];
    const assets = [
      "/main.js", "/bundle.js", "/app.js", "/styles.css", "/app.css"
    ];

    const urls = []
      .concat(paths.map((p) => base + p))
      .concat(assets.map((p) => base + p));

    for (const url of urls) {
      // ⭐ If THIS SPECIFIC URL failed twice → skip forever
      if (fails[url] >= 2) {
        continue;
      }

      try {
        const res = await fetch(url, { cache: "force-cache" }).catch(() => null);

        if (res && res.status === 404) {
          fails[url] = (fails[url] || 0) + 1;
          lastFailURL = url;
          // ⭐ If this URL hit 404 twice → permanently skip it
          if (fails[url] >= 2) {
            await PulsesafeStorageSet({ pb_fail_cache: fails });
          }
        }
      } catch (_) {}
    }

    // ⭐ Save updated fail-cache
    await PulsesafeStorageSet({ pb_fail_cache: fails });

    console.log("[PBUniversalBoost] Warmed publish directory for", origin);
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

console.log("%c[PULSEBROWSER] PBPopup (Ultra Edition v6.0) loaded",
  "color:#00FF9C; font-weight:bold; font-family:monospace;");

function pulseRestoreTabs() {
  chrome.storage.local.get("pulseTabList", ({ pulseTabList }) => {
    if (!pulseTabList) return;

    for (const url of pulseTabList) {
      try {
        const urlObj = new URL(url);
        const identity = normalizeIdentity(urlObj.hostname);

        openNamedTab(identity, url);
      } catch (e) {
        // skip invalid URLs
      }
    }
  });
}

async function pulseRehydrateTabs() {
  if (document.hidden) return;
  if (document.visibilityState !== "visible") return;
  document.querySelectorAll('[class^="PulseBrowser-OS-Snapshot"]').forEach(el => el.remove());
  chrome.tabs.query({}, tabs => {
    const rebuilt = {};
    
    let snapIndex = 1; // 1–5

    for (const tab of tabs) {
      if (!tab.url) continue;
      if (snapIndex > 9) break; // only 5 bubbles

      try {
        const urlObj = new URL(tab.url);
        const identity = normalizeIdentity(urlObj.hostname);

        // ⭐ Skip NEW TAB — do NOT assign a bubble
        if (identity === "newtab") {
          rebuilt[identity] = {
            id: tab.id,
            realm: identity,
            snapshot: null,
          };
          continue; // ⭐ Do NOT increment snapIndex
        }

        rebuilt[identity] = {
          id: tab.id,
          realm: identity,
          snapshot: snapIndex
        };

        snapIndex++;

      } catch (e) {
        // Skip invalid URLs
      }
    }

    pulseTabs = rebuilt;
    PulsesafeStorageSet({ pulseTabs: rebuilt });
  });
}


function savePulseTabs() {
  PulsesafeStorageSet({ pulseTabs });
}

chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
  const originalTabId = tabs[0].id;
  PulsesafeStorageSet({ originalTabId });
  pulseRehydrateTabs();
});

// Normalize identity to domain or subdomain level
function normalizeIdentity(url) {
  try {
    const u = new URL(url);
    return u.hostname; // scheme + host (perfect for Gmail, Chase, BridgeBase)
  } catch {
    return url; // fallback
  }
}


function getNextInstanceIndex() {
  const used = new Set();

  for (const identity in pulseTabs) {
    const entry = pulseTabs[identity];
    if (entry.snapshot) used.add(entry.snapshot);
  }

  for (let i = 1; i <= 9; i++) {
    if (!used.has(i)) return i;
  }

  return 1; // fallback
}


chrome.downloads.onCreated.addListener(download => {
  const name = download.filename;
  console.log("DOWNLOAD ATTEMPTED I HAVE NO CLUE WHAT THIS MEANS LET ME KNOW WHEN YOU DO!!");
  if (name.includes("_VIDEOS") && name.includes("_EXPRESSIONS")) {
    console.log("DOWNLOAD ATTEMPTED WITH ONE OF MY VIDEOS!!! I HAVE NO CLUE WHAT THIS MEANS LET ME KNOW WHEN YOU DO!!");
    chrome.downloads.update(download.id, {
      filename: name + ".mp4"
    });
  }
});

async function openNamedTab(name, url) {
  const identity = normalizeIdentity(url);
  name = identity;
  const instanceIndex = getNextInstanceIndex(identity);
  const existingEntry = pulseTabs[identity];
  try { fetch(url, { mode: "no-cors" }).catch(() => {}); } catch (_) {}

  // ⭐ If tab already exists → PURE SELECT
  if (existingEntry) {
    const tabId = Number(existingEntry.id);

    if (!Number.isInteger(tabId)) {
      chrome.tabs.create({ url }, newTab => {
        pulseTabs[identity] = { id: newTab.id, realm: identity, snapshot: instanceIndex };
        savePulseTabs();
      });

      setTimeout(() => {
        pulseRehydrateTabs();
      }, 2000);
      return;
    }

    chrome.tabs.get(tabId, tab => {
      if (chrome.runtime.lastError || !tab) {
        chrome.tabs.update(tabId, { url, active: true }, updated => {
          if (chrome.runtime.lastError || !updated) {
            chrome.tabs.create({ url }, newTab => {
              pulseTabs[identity] = { id: newTab.id, realm: identity, snapshot: instanceIndex };
              savePulseTabs();
            });

            setTimeout(() => {
              pulseRehydrateTabs();
            }, 2000);
            return;
          }

          pulseTabs[identity] = { id: updated.id, realm: identity, snapshot: instanceIndex };
          savePulseTabs();
        });

        setTimeout(() => {
          pulseRehydrateTabs();
        }, 2000);
        return;
      }

      chrome.tabs.highlight({
        windowId: tab.windowId,
        tabs: [tab.index]
      });

      pulseTabs[identity] = { id: tab.id, realm: identity, snapshot: instanceIndex };
      savePulseTabs();
    });

    setTimeout(() => {
      pulseRehydrateTabs();
    }, 2000);
    return;
  }

  // ⭐ No existing tab → create new
  chrome.tabs.create({ url }, tab => {
    pulseTabs[identity] = { id: tab.id, realm: identity, snapshot: instanceIndex };
    savePulseTabs();
  });

  setTimeout(() => {
    pulseRehydrateTabs();
  }, 2000);
}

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

function documentTitle() {
  if (document.title.includes("newtab")) {
    document.title = "impulse://newtab"
  }
  return document.title;
}

function emitFullPageContext() {
  chrome.runtime.sendMessage({
    type: "PBREALM_UPDATE_FULL",
    page: "NewTab",
    url: "impulse://newtab",
    title: documentTitle(),
    domainClass: pbDomainClass(location.href),
    bands: extractWorldBands()
  });
}


chrome.tabs.onRemoved.addListener((tabId) => {
  let removedSnapshotIndex = null;

  // Find and remove the entry
  for (const identity in pulseTabs) {
    const entry = pulseTabs[identity];

    if (entry.id === tabId) {
      const realm = entry.realm;
      removedSnapshotIndex = entry.snapshot;

      const snapshotKey = `pulse_snapshot_${realm}`;
      chrome.storage.local.remove(snapshotKey);

      delete pulseTabs[identity];
      break;
    }
  }
  // ⭐ REHYDRATE WITH CLEAN INDICES
  pulseRehydrateTabs();
  try {
    backToOriginal();
  } catch (err) {}
  emitFullPageContext();
});

// Utility: load settings
function loadSettings(cb) {
  chrome.runtime.sendMessage({ type: "PBSETTINGS_GET" }, (res) => {
    if (chrome.runtime.lastError) return write("Settings unreachable.");
    cb(res.settings);
  });
}

// Utility: load settings
function loadConsole(cb) {
  chrome.runtime.sendMessage({ type: "PBCONSOLE_GET" }, (res) => {
    cb(res.console);
  });
}

// Utility: save settings
function saveSettings(settings, cb) {
  chrome.runtime.sendMessage({ type: "PBSETTINGS_SET", settings }, () => {
    cb && cb();
  });
}


// Utility: save settings
function saveConsole(console, cb) {
  chrome.runtime.sendMessage({ type: "PBCONSOLE_SET", console }, () => {
    cb && cb();
  });
}

// // ---------------------------------------------------------------------------
// // BUTTON: Kernel Ping
// // ---------------------------------------------------------------------------
// document.getElementById("btn-ping").onclick = () => {
//   chrome.runtime.sendMessage({ type: "PULSE_OS_PING" }, (res) => {
//     if (chrome.runtime.lastError) return write("Kernel unreachable.");
//     write("Kernel Response:\n" + JSON.stringify(res, null, 2));
//   });
// };



// // ---------------------------------------------------------------------------
// // BUTTON: Open PulseWorld
// // ---------------------------------------------------------------------------
// document.getElementById("btn-open-pulseworld").onclick = () => {
//   chrome.runtime.sendMessage({
//     type: "PBNAV_OPEN_PULSEWORLD",
//     url: "https://www.pulseworld.net"
//   }, () => write("PulseWorld opened."));
// };

// ---------------------------------------------------------------------------
// SUBSYSTEM TOGGLES (Interceptor / Accelerator / Navigator / Router / GPU / Decode)
// ---------------------------------------------------------------------------
function toggleSetting(key, label) {
  loadSettings((settings) => {
    settings[key] = !settings[key];
    saveSettings(settings, () => {
      write(label + ": " + (settings[key] ? "ON" : "OFF"));
    });
  });
}

const out = document.getElementById("output");
// WORK MODULE

// Utility: write to console panel
function write(msg) {
  out.innerHTML = out.innerHTML + msg + "<br>";
  out.scrollTop = out.scrollHeight;
}

if (out) {
  write("<bold><center>Welcome to PulseWorld OS!</center></bold>");

  write("Your running PulseBrowser OS, Tier 2 Engine.");

  write("We are Always Here When you Need us..");

  write("Open Settings to Tune Your Browser..");

  write("Enter PulseWorld, to Own your Digital World!");

  write("-- AI Overmind Prime");
}

const modulesBtn = document.getElementById("btn-open-modules");
const modulesPopup = document.getElementById("modules-popup");

let modulesOpen = false;

if (modulesBtn) {
  modulesBtn.onclick = () => {
    modulesOpen = !modulesOpen;

    if (modulesOpen) {
      modulesPopup.style.height = "158px"; // slide UP
    } else {
      modulesPopup.style.height = "0";     // slide DOWN (collapse)
    }
  };
}


document.getElementById("btn-open-settings").onclick = () => {
  window.location.href = chrome.runtime.getURL("PBSettings.html?from=popup");
  write("Accessing PulseSettings..");
};

document.getElementById("btn-open-identity").onclick = async () => {
  const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldInventory";
  console.log("[FrontPage] Opening Internal PulseIdentity:", internalURL);

  openNamedTab("PulseIdentity", internalURL);
  // chrome.tabs.create({ url: internalURL });
  write("Accessing PulseIdentity..");
};

document.getElementById("btn-open-business").onclick = async () => {
    const internalURL = "https://www.pulseworld.biz";
    console.log("[FrontPage] Opening Internal PulseBusiness:", internalURL);
    openNamedTab("PulseBusiness", internalURL);
    // chrome.tabs.create({ url: internalURL });
    write("Accessing PulseBusiness Module..");
};

document.getElementById("btn-open-email").onclick = async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Email module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld Email on the real domain
    if (PulseRealmSettings.emailMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldEmail";
        console.log("[FrontPage] Opening Internal PulseMail:", internalURL);
        openNamedTab("PulseMail", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalEmailLink?.trim() || "https://mail.google.com";

    console.log("[FrontPage] Opening External Email Provider:", link);
    openNamedTab("PulseMail", link);
    // chrome.tabs.create({ url: link });
    write("Accessing PulseMail Module..");
};

document.getElementById("btn-open-bank").onclick = async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Bank module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld Bank on the real domain
    if (PulseRealmSettings.bankMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldRewards";
        console.log("[FrontPage] Opening Internal PulseBank:", internalURL);
        openNamedTab("PulseBank", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalBankLink?.trim() || "https://www.bankofamerica.com";

    console.log("[FrontPage] Opening External Bank Provider:", link);
    openNamedTab("PulseBank", link);
    // chrome.tabs.create({ url: link });
    write("Accessing PulseBank Module..");
};


document.getElementById("mod-social").onclick = async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Social Media module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld on the real domain
    if (PulseRealmSettings.socialMode === "internal") {
        const internalURL = "https://www.pulseworld.net?Impulse=PulseWorldMessenger";
        console.log("[FrontPage] Opening Internal PulseMessenger:", internalURL);
        openNamedTab("PulseMessenger", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalSocialLink?.trim() || "https://www.facebook.com";

    console.log("[FrontPage] Opening External Social Media Provider:", link);
    openNamedTab("PulseMessenger", link);
    // chrome.tabs.create({ url: link });
};

document.getElementById("mod-work").onclick = async () => {
    
    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Work module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld Work on the real domain
    if (PulseRealmSettings.workMode === "internal") {
        const internalURL = "https://www.pulseworld.biz";
        console.log("[FrontPage] Opening Internal PulseWork:", internalURL);
        openNamedTab("PulseWork", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalWorkLink?.trim() || "https://www.pulseworld.net";

    console.log("[FrontPage] Opening External Work Provider:", link);
    openNamedTab("PulseWork", link);
    // chrome.tabs.create({ url: link });
};


document.getElementById("mod-1").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule1 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule1Link?.trim() || "https://www.onedrive.com";

    console.log("[FrontPage] Opening External PulseModule1 Provider:", link);
    openNamedTab("PulseModule1", link);
    // chrome.tabs.create({ url: link });
});


document.getElementById("mod-2").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule2 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule2Link?.trim() || "https://www.office.com";

    console.log("[FrontPage] Opening External PulseModule2 Provider:", link);
    openNamedTab("PulseModule2", link);
    // chrome.tabs.create({ url: link });
});


document.getElementById("mod-3").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule3 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule3Link?.trim() || "https://www.amazon.com";

    console.log("[FrontPage] Opening External PulseModule3 Provider:", link);
    openNamedTab("PulseModule3", link);
    // chrome.tabs.create({ url: link });
});


document.getElementById("mod-4").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule4 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule4Link?.trim() || "https://www.coinbase.com";

    console.log("[FrontPage] Opening External PulseModule4 Provider:", link);
    openNamedTab("PulseModule4", link);
    // chrome.tabs.create({ url: link });
});


document.getElementById("mod-5").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule5 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule5Link?.trim() || "https://www.bridgebase.com";

    console.log("[FrontPage] Opening External PulseModule5 Provider:", link);
    openNamedTab("PulseModule5", link);
    // chrome.tabs.create({ url: link });
});

document.getElementById("mod-6").addEventListener("click", async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] PulseModule6 module clicked. Settings:", PulseRealmSettings);

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.acceleratedModule6Link?.trim() || "https://www.snapchat.com";

    console.log("[FrontPage] Opening External PulseModule6 Provider:", link);
    openNamedTab("PulseModule6", link);
    // chrome.tabs.create({ url: link });
});


document.getElementById("mod-stream").onclick = async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Streaming module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld Streaming on the real domain
    if (PulseRealmSettings.streamMode === "internal") {
        const internalURL = "https://www.netflix.com";
        console.log("[FrontPage] Opening Internal Streaming Module:", internalURL);
        openNamedTab("PulseStreaming", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalStreamingLink?.trim() || "https://www.netflix.com";

    console.log("[FrontPage] Opening External Streaming Provider:", link);
    openNamedTab("PulseStreaming", link);
    // chrome.tabs.create({ url: link });
};

document.getElementById("mod-shopping").onclick = async () => {

    PulseRealmSettings = await pbLoadExtensionSettings();

    console.log("[FrontPage] Shopping module clicked. Settings:", PulseRealmSettings);

    // INTERNAL MODE → open PulseWorld Streaming on the real domain
    if (PulseRealmSettings.shoppingMode === "internal") {
        const internalURL = "https://www.amazon.com";
        console.log("[FrontPage] Opening Internal Shopping Module:", internalURL);
        openNamedTab("PulseShopping", internalURL);
        // chrome.tabs.create({ url: internalURL });
        return;
    }

    // EXTERNAL MODE → open user’s chosen provider
    const link =PulseRealmSettings.externalShoppingLink?.trim() || "https://www.amazon.com";

    console.log("[FrontPage] Opening External Shopping Provider:", link);
    openNamedTab("PulseShopping", link);
    // chrome.tabs.create({ url: link });
};

// // ---------------------------------------------------------------------------
// // BUTTON: Refresh HUD (Realm Snapshot)
// // ---------------------------------------------------------------------------
// document.getElementById("btn-refresh-hud").onclick = () => {
//   chrome.runtime.sendMessage({ type: "PBREALM_GET" }, (realm) => {
//     write("Pulse HUD refreshed.\nRealm:\n" + JSON.stringify(realm.state, null, 2));
//   });
// };

// function updateHUD() {
//   const body = document.getElementById("pb-hud-body");
//   if (!body) return;

//   chrome.runtime.sendMessage({ type: "PBREALM_GET" }, (realmRes) => {
//     chrome.runtime.sendMessage({ type: "PBSETTINGS_GET" }, (settingsRes) => {

//       PulseRealm = realmRes.state || {};
//       PulseRealmSettings = settingsRes.settings || {};

//       // ---------------------------------------------
//       // ⭐ PAGE LOAD TIME (ms)
//       // ---------------------------------------------
//       let loadTime = "-";

//       try {
//         const nav = performance.getEntriesByType("navigation")[0];
//         if (nav) {
//           loadTime = Math.round(nav.loadEventEnd);
//         } else {
//           // fallback for older browsers
//           const t = performance.timing;
//           loadTime = Math.round(t.loadEventEnd - t.navigationStart);
//         }
//       } catch (e) {
//         loadTime = "-";
//       }

//       // ---------------------------------------------
//       // ⭐ DOM CONTENT LOADED TIME (ms)
//       // ---------------------------------------------
//       let domTime = "-";

//       try {
//         const nav = performance.getEntriesByType("navigation")[0];
//         if (nav) {
//           domTime = Math.round(nav.domContentLoadedEventEnd);
//         } else {
//           // fallback for older browsers
//           const t = performance.timing;
//           domTime = Math.round(t.domContentLoadedEventEnd - t.navigationStart);
//         }
//       } catch (e) {
//         domTime = "-";
//       }


//       body.innerHTML = `
//         Page: ${PulseRealm.lastPage || "-"}<br/>
//         URL: ${PulseRealm.lastURL || "-"}<br/>
//         Domain: ${PulseRealm.lastDomainClass || "-"}<br/>
//         Ping: ${PulseRealm.lastPing || "-"}<br/>
//         Mutations: ${PulseRealm.mutationCount}<br/>
//         GPUWarm: ${PulseRealm.gpuEnabled}<br/>
//         DecodeWarm: ${PulseRealm.imagesDecoded}<br/>
//         WarmPaths: ${PulseRealm.warmPathsTriggered}<br/>
//         Accel: ${PulseRealmSettings.enableAccelerator}<br/>
//         NAV: ${PulseRealmSettings.enableNavigator}<br/>
//         Intercept: ${PulseRealmSettings.enableInterceptor}<br/>
//         DOM: ${domTime}ms<br/>
//         Load: ${loadTime}ms<br/>
//         TS: ${new Date().toLocaleTimeString()}
//       `;
//     });
//   });
// }

async function pulseConsoleKey(event) {
  const key = event.key.toLowerCase();
  const moduleKeys = ["`","b","m","s","w","t","e"];

  // ⭐ If NOT a module key → send key to search box
  if (!moduleKeys.includes(key)) {
    
    return; // Stop here — do NOT teleport
  }

  // ⭐ Otherwise: module teleport logic
  let link = "https://www.pulseworld.net";

  if (key === "`") {
    link = null;
  } else if (key === "b") {
    link = PulseRealmSettings.externalBankLink;
  } else if (key === "m") {
    link = PulseRealmSettings.externalEmailLink;
  } else if (key === "s") {
    link = PulseRealmSettings.externalSocialLink;
  } else if (key === "w") {
    link = PulseRealmSettings.externalWorkLink;
  } else if (key === "t") {
    link = PulseRealmSettings.externalStreamingLink;
  } else if (key === "e") {
    link = PulseRealmSettings.externalShoppingLink;
  }

  chrome.runtime.sendMessage({
    type: "PB_HOVER_PREFETCH",
    href: link
  });

  try {
    fetch(link, { mode: "no-cors" }).catch(() => {});
  } catch (_) {}

  openNamedTab("PulseWorldModule", link);
  await PBUniversalBoost.warmOrigin(link);
}

// // ---------------------------------------------------------------------------
// // BUTTON: Site HUD (Realm Snapshot)
// // ---------------------------------------------------------------------------
// document.getElementById("btn-site-hud").onclick = () => {

//   // STEP 1 — Get the active tab
//   chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
//     const tab = tabs[0];
//     if (!tab) {
//       write("No active tab found.");
//       return;
//     }

//     // STEP 2 — Get settings
//     chrome.runtime.sendMessage({ type: "PBSETTINGS_GET" }, (settings) => {

//       // STEP 3 — Get REALM for THIS tab
//       chrome.runtime.sendMessage(
//         { type: "PBREALM_GET", tabId: tab.id },
//         (realm) => {

//           write(
//             "Pulse Site HUD\n" +
//             "URL: " + tab.url + "\n" +
//             "Realm:\n" + JSON.stringify(realm, null, 2) + "\n" +
//             "Setup:\n" + JSON.stringify(settings.settings, null, 2)
//           );
//         }
//       );
//     });
//   });
// };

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
      PBROWSERFAVICON_CACHE[host] = osfallback;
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

  // Helper: generate both www and non-www candidates
  function getHostVariants(h) {
    const variants = new Set();
    variants.add(h);

    if (h.startsWith("www.")) {
      variants.add(h.slice(4));           // without www
    } else {
      variants.add("www." + h);           // with www
    }

    // Also strip extra subdomains → root domain (keeping the www/non-www pair)
    const parts = h.split(".");
    if (parts.length > 2) {
      const root = parts.slice(parts.length - 2).join(".");
      variants.add(root);
      variants.add("www." + root);
    }

    return [...variants];
  }

  const hostVariants = getHostVariants(host);

  // Default candidates: /favicon.ico on every variant
  let candidates = hostVariants.map(h => `https://${h}/favicon.ico`);

  // ⭐ Special external cases (still take priority)
  try {
    if (host.includes("google.com")) {
      const iconURL = "https://www.google.com/favicon.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("mail.google.com") || host.includes("gmail.com")) {
      const iconURL = "https://ssl.gstatic.com/ui/v1/icons/mail/images/favicon5.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("chase.com")) {
      const iconURL = "https://www.chase.com/etc/designs/chase-ux/favicon.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("office.com")) {
      const iconURL = "https://res.cdn.office.net/officehub/images/content/images/unauth-copilotcom/favicon-copilot-brand-refresh-23392c1f66.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("github.com")) {
      const iconURL = "https://github.githubassets.com/favicons/favicon.svg";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("youtube.com")) {
      const iconURL = "https://www.youtube.com/s/desktop/fe2e0b8b/img/favicon_32x32.png";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    if (host.includes("discord.com")) {
      const iconURL = "https://discord.com/assets/847541504914fd33810e70a0ea73177e.ico";
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }
  } catch {
    // fall through – we’ll try the normal candidates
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
      const iconURL = `${u.origin}/${PW_REALMS[realmKey]}`;
      const icon = await fetchAndStoreIcon(host, iconURL);
      PBROWSERFAVICON_CACHE[host] = icon;
      saveCache();
      return icon;
    }

    // ⭐ Try all candidates (www + non-www + root) in parallel
    // First successful one wins
    const results = await Promise.allSettled(
      candidates.map(url => fetchAndStoreIcon(host, url))
    );

    for (const result of results) {
      if (result.status === "fulfilled" && result.value) {
        const icon = result.value;
        PBROWSERFAVICON_CACHE[host] = icon;
        saveCache();
        return icon;
      }
    }

    // Absolute last resort – just return the first candidate URL
    const fallback = candidates[0];
    PBROWSERFAVICON_CACHE[host] = fallback;
    saveCache();
    return fallback;

  } catch {
    const fallback = candidates[0] || `https://${host}/favicon.ico`;
    PBROWSERFAVICON_CACHE[host] = fallback;
    saveCache();
    return fallback;
  }
}

async function pbRequestCacheList() {
  PB_LOG7.info("Requesting cache list from PBCompanion…");

  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ type: "GET_CACHE_LIST" }, (response) => {
      if (!response || !response.ok) {
        PB_LOG7.info("Cache list unavailable or error", response);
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

setInterval(async () => {
  chrome.runtime.sendMessage({ type: "PBAUTHORITY_REALM_CLAIM"  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.realmSummary) realmSummary = response.realmSummary;
    if (response.realmIntelligence) realmIntelligence = response.realmIntelligence;
    if (response.realm) authorityRealm = response.realm;
    if (response.pulseTabs) pulseTabs = response.pulseTabs;
  });
  loadOrders(aiPopupSize);
  if (OvermindPopupOrders) {
    appendPopupCompanionMessage(CompanionPopupDetailsMessage, OvermindPopupOrders);
    const response = await PromptMeAI(OvermindPopupOrders);
    console.log("🧠 AI Overmind: ", response);
    setTimeout(async () => {
      appendPopupCompanionMessage(CompanionPopupDetailsMessage, response);
    }, 300);
    OvermindPopupOrders = null;
  }
  aiPopupSize = await getAI3Size();
  await pbRequestCacheList();
}, 3500);
// // ---------------------------------------------------------------------------
// // BUTTON: Reset OS Settings
// // ---------------------------------------------------------------------------
// document.getElementById("btn-reset-os").onclick = () => {
//   chrome.runtime.sendMessage({ type: "PBSETTINGS_RESET" }, () => {
//     if (chrome.runtime.lastError) console.log(chrome.runtime.lastError);
//     write("PulseBrowser OS settings reset to defaults.");
//   });
// };


const EXTENSION_SETTINGS_KEY3 = "pulseworldSettings";

async function pbLoadExtensionSettings() {
  try {
    const result = await chrome.storage.local.get([EXTENSION_SETTINGS_KEY3]);
    const settings = result[EXTENSION_SETTINGS_KEY3] || {};

    return settings;
  } catch (err) {
    PB_LOG7.error("pbLoadExtensionSettings() FAILED", err);
    return {};
  }
}

// Utility: load settings
async function loadWorld() {
  const workIcon = document.getElementById("moduleWorkIcon");
  const streamIcon = document.getElementById("moduleStreamIcon");
  const socialIcon = document.getElementById("moduleSocialIcon");
  const shoppingIcon = document.getElementById("moduleShoppingIcon");
  chrome.runtime.sendMessage({ type: "PBAUTHORITY_REALM_CLAIM"  }, (response) => {
    if (chrome.runtime.lastError) return;
    if (response.realmSummary) realmSummary = response.realmSummary;
    if (response.realmIntelligence) realmIntelligence = response.realmIntelligence;
    if (response.realm) authorityRealm = response.realm;
    if (response.pulseTabs) pulseTabs = response.pulseTabs;
  });
  await CheckOvermindState();
  PulseRealmSettings = await pbLoadExtensionSettings();

  // INTERNAL MODE → open PulseWorld Work on the real domain
  if (PulseRealmSettings.workMode === "internal") {
      workIcon.innerText = "💼";      // your original emoji
      workIcon.style.backgroundImage = "";
  } else {        
    const favA = await getFavicon(PulseRealmSettings.externalWorkLink);
    if (favA) {
      workIcon.innerText = "⚡";
      workIcon.style.backgroundImage = `url(${favA})`;
      workIcon.style.backgroundSize = "contain";
      workIcon.style.backgroundRepeat = "no-repeat";
    }
  }
  if (PulseRealmSettings.streamMode === "internal") {
      streamIcon.innerText = "📺";      // your original emoji
      streamIcon.style.backgroundImage = "";
  } else {        
    const favB = await getFavicon(PulseRealmSettings.externalStreamingLink);
    if (favB) {
      streamIcon.innerText = "⚡";
      streamIcon.style.backgroundImage = `url(${favB})`;
      streamIcon.style.backgroundSize = "contain";
      streamIcon.style.backgroundRepeat = "no-repeat";
    }
  }
  if (PulseRealmSettings.socialMode === "internal") {
      socialIcon.innerText = "🎭";      // your original emoji
      socialIcon.style.backgroundImage = "";
  } else {        
    const favC = await getFavicon(PulseRealmSettings.externalSocialLink);
    if (favC) {
      socialIcon.innerText = "⚡";
      socialIcon.style.backgroundImage = `url(${favC})`;
      socialIcon.style.backgroundSize = "contain";
      socialIcon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (PulseRealmSettings.shoppingMode === "internal") {
      shoppingIcon.innerText = "💳";      // your original emoji
      shoppingIcon.style.backgroundImage = "";
  } else {        
    const favC = await getFavicon(PulseRealmSettings.externalShoppingLink);
    if (favC) {
      shoppingIcon.innerText = "⚡";
      shoppingIcon.style.backgroundImage = `url(${favC})`;
      shoppingIcon.style.backgroundSize = "contain";
      shoppingIcon.style.backgroundRepeat = "no-repeat";
    }
  }
  
  if (PulseRealmSettings.acceleratedModule1Link) {
    const moduleFav1Link = document.getElementById("mod1");
    const moduleFav1Icon = document.getElementById("module1");
    const fav1 = await getFavicon(PulseRealmSettings.acceleratedModule1Link);
    if (fav1) {
      moduleFav1Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule1Link) + " ";
      moduleFav1Icon.innerText = "⚡";
      moduleFav1Icon.style.backgroundImage = `url(${fav1})`;
      moduleFav1Icon.style.backgroundSize = "contain";
      moduleFav1Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (PulseRealmSettings.acceleratedModule2Link) {
    const moduleFav2Link = document.getElementById("mod2");
    const moduleFav2Icon = document.getElementById("module2");
    const fav2 = await getFavicon(PulseRealmSettings.acceleratedModule2Link);
    if (fav2) {
      moduleFav2Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule2Link) + " ";
      moduleFav2Icon.innerText = "⚡";
      moduleFav2Icon.style.backgroundImage = `url(${fav2})`;
      moduleFav2Icon.style.backgroundSize = "contain";
      moduleFav2Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (PulseRealmSettings.acceleratedModule3Link) {
    const moduleFav3Link = document.getElementById("mod3");
    const moduleFav3Icon = document.getElementById("module3");
    const fav3 = await getFavicon(PulseRealmSettings.acceleratedModule3Link);
    if (fav3) {
      moduleFav3Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule3Link) + " ";
      moduleFav3Icon.innerText = "⚡";
      moduleFav3Icon.style.backgroundImage = `url(${fav3})`;
      moduleFav3Icon.style.backgroundSize = "contain";
      moduleFav3Icon.style.backgroundRepeat = "no-repeat";
    }
  }


  if (PulseRealmSettings.acceleratedModule4Link) {
    const moduleFav4Link = document.getElementById("mod4");
    const moduleFav4Icon = document.getElementById("module4");
    const fav4 = await getFavicon(PulseRealmSettings.acceleratedModule4Link);
    if (fav4) {
      moduleFav4Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule4Link) + " ";
      moduleFav4Icon.innerText = "⚡";
      moduleFav4Icon.style.backgroundImage = `url(${fav4})`;
      moduleFav4Icon.style.backgroundSize = "contain";
      moduleFav4Icon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (PulseRealmSettings.acceleratedModule5Link) {
    const moduleFav5Link = document.getElementById("mod5");
    const moduleFav5Icon = document.getElementById("module5");
    const fav5 = await getFavicon(PulseRealmSettings.acceleratedModule5Link);
    if (fav5) {
      moduleFav5Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule5Link) + " ";
      moduleFav5Icon.innerText = "⚡";
      moduleFav5Icon.style.backgroundImage = `url(${fav5})`;
      moduleFav5Icon.style.backgroundSize = "contain";
      moduleFav5Icon.style.backgroundRepeat = "no-repeat";
    }
  }

  if (PulseRealmSettings.acceleratedModule6Link) {
    const moduleFav6Link = document.getElementById("mod6");
    const moduleFav6Icon = document.getElementById("module6");
    const fav6 = await getFavicon(PulseRealmSettings.acceleratedModule6Link);
    if (fav6) {
      moduleFav6Link.innerText = getReadableName(PulseRealmSettings.acceleratedModule6Link) + " ";
      moduleFav6Icon.innerText = "⚡";
      moduleFav6Icon.style.backgroundImage = `url(${fav6})`;
      moduleFav6Icon.style.backgroundSize = "contain";
      moduleFav6Icon.style.backgroundRepeat = "no-repeat";
    }
  }
}

setTimeout(loadWorld, 100);

