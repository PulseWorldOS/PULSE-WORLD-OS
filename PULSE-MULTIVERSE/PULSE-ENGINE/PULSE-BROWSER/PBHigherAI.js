// ============================================================================
//  PBHigherAI.js — MV3 Offscreen AI Host (LangChain + DeepAgents + WebLLM + Nano)
//  Runs persistently inside PBHigherAI.html (Chrome MV3 offscreen document).
//  - Spawns isolated WebLLM inference worker (PBHigherAIWorker.js)
//  - Routes Nano profile tasks to Chrome's built-in LanguageModel (Gemini Nano)
//    with automatic fallback to WebLLM (and vice-versa)
//  - Hosts LangGraph + DeepAgents swarm orchestrator with stateful virtual files
//    (StateBackend), persistent swarm tasks, and parallel multi-model crew tools
// ============================================================================
import "./MellowEarner.js";
import {
  BaseChatModel,
  AIMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
  MemorySaver,
  z,
  tool,
  createDeepAgent,
  StateBackend,
  zodToJsonSchema,
} from "./PBDeepAgentBundle.js";
import {
  HIGHER_MODELS,
  HIGHER_DEFAULT_KEY,
  pickModelForGPU,
  serializeModelsList,
  promoteVerifiedVRAM,
  demoteVerifiedVRAM,
  getVerifiedRecord,
  makeGpuSignature,
} from "./PBHigherModels.js";
import {
  PB_TRANSFORMERS_CATALOG,
  isTransformersModelKey,
  resolveCatalogEntry,
  formatTransformersLabel,
  initTransformersWebNN,
  getTransformersStatus,
  checkModelHardwareFit,
  loadPipeline,
  unloadPipeline,
  unloadAllPipelines,
  runTransformersInference,
  rerankSnippetsWebNN,
  generateImageLocal,
  transcribeAudioLocal,
  analyzeImageLocalVision,
  detectCachedWebLLMModels,
  detectCachedTransformersModels,
  detectAllCachedModels,
} from "./PBTransformers.js";
const SiteName = location.href;
const SiteOrigin = location.origin;
const SiteHash = location.hash ?? SiteName;
// Detect whether PBHigherAI.html is loaded inside an embedded <iframe> vs Chrome's
// hidden MV3 Offscreen Document so neither WebLLM nor hidden Offscreen Mellowtel
// ever double-loads!
const IS_EMBEDDED_IFRAME = (() => {
  try {
    return typeof window !== "undefined" && window.self !== window.top;
  } catch (_) {
    return true;
  }
})();

(function throttleConsole({
  muteMs = 5000,
  windowMs = 5000,
  maxPerWindow = 25,
} = {}) {
  const noop = () => {};
  const targets = [
    'log', 'info', 'warn', 'debug', 'error', 'trace',
    'table', 'dir', 'dirxml', 'group', 'groupCollapsed', 'groupEnd',
    'time', 'timeLog', 'timeEnd', 'count', 'countReset', 'assert', 'clear'
  ];

  // Snapshot original bound methods before mutating
  const originals = new Map();
  for (const name of targets) {
    if (typeof console[name] === 'function') {
      originals.set(name, console[name].bind(console));
    }
  }

  // Phase 1: Mute ALL console methods for muteMs on every domain
  const muteUntil = Date.now() + muteMs;
  for (const name of targets) {
    if (originals.has(name)) {
      console[name] = noop;
    }
  }

  // Phase 2: Restore throttled wrappers after muteMs
  setTimeout(() => {
    const state = new Map(); // method -> { windowStart, count, suppressed }

    for (const [name, orig] of originals.entries()) {
      if (['log', 'info', 'warn', 'debug', 'error'].includes(name)) {
        console[name] = (...args) => {
          const now = Date.now();
          let entry = state.get(name);
          if (!entry || now - entry.windowStart >= windowMs) {
            if (entry && entry.suppressed > 0) {
              orig(`[console.${name}] suppressed ${entry.suppressed} messages in previous ${windowMs}ms`);
            }
            entry = { windowStart: now, count: 0, suppressed: 0 };
            state.set(name, entry);
          }

          if (entry.count < maxPerWindow) {
            entry.count += 1;
            orig(...args);
          } else {
            entry.suppressed += 1;
          }
        };
      } else {
        console[name] = orig;
      }
    }
  }, muteMs);
})();

const EARNER_NOISE_HOST_RE = /(neurolov\.tech|mellowtel\.com|mellow\.tel|olostep\.com|pascoli\.html|meucci\.js)/i;
const BELIZE_DOMAIN_QUERY_RE = /\b(belize|san\s*pedro|ambergris|caye|sargassum|bel\s*power|belize\s*power|power\s*outage|power\s*fluctuation|secret\s*beach|crocs\s*bar|belize\s*wildlife|belize\s*weather|belize\s*waves|belize\s*storms?)\b/i;

function filterCleanRealmLinks(links = []) {
  if (!Array.isArray(links)) return [];
  return links.filter((l) => {
    if (!l || typeof l.href !== "string") return false;
    return !EARNER_NOISE_HOST_RE.test(`${l.href} ${l.host || ""} ${l.text || ""}`);
  });
}

function filterCleanRealmSummary(summary = "") {
  const s = String(summary || "").trim();
  if (!s) return "";
  if (EARNER_NOISE_HOST_RE.test(s) && /physical\s*ai|neuronode|mellowtel|olostep/i.test(s)) {
    return "";
  }
  return s;
}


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

const WORKER_RPC_TIMEOUT_MS = 120000;
const STATUS_RPC_TIMEOUT_MS = 3000;
const SWARM_TASKS_STORAGE_KEY = "pulseSwarmTasks_v1";
const SWARM_FILES_STORAGE_KEY = "pulseSwarmFiles_v1";
const SWARM_REPORTS_STORAGE_KEY = "pulseSwarmReports_v1";
const checkpointer = new MemorySaver();
const PulseBrowserOSFrame = document.getElementById("PulseBrowserOSFrame");
const PulseBrowserOSFrame2 = document.getElementById("PulseBrowserOSFrame2");
let PulseFrameC = typeof document !== "undefined" ? document.getElementById("PulseBrowserOSFrame") : null;
let PulseFrameD = typeof document !== "undefined" ? document.getElementById("PulseBrowserOSFrame2") : null;
let PulseFrameE = typeof document !== "undefined" ? document.getElementById("PulseBrowserOSFrame3") : null;
let worker = null;
let rpcSeq = 0;
let activeRunContext = null;
let lastProgressStage = null;
let lastProgressModelKey = null;
let lastProgressPayload = null;
let lastGpuInfo = null;
let hostState = { enabled: false, userDisabled: false, modelKey: null, engine: "webllm" };

function isKnownHigherKey(k) {
  return Boolean(k && (HIGHER_MODELS[k] || isTransformersModelKey(k)));
}

function getHigherModelLabel(k) {
  if (!k) return null;
  if (HIGHER_MODELS[k]) return HIGHER_MODELS[k].label;
  if (isTransformersModelKey(k)) return formatTransformersLabel(k);
  return String(k);
}
let controlChain = Promise.resolve();
const pendingRpcs = new Map();
let MellowHidden = true;

const Mellowtel = globalThis.Mellowtel;
const offscreenMellowtelState = {
  active: false,
  hiddenOffscreen: !IS_EMBEDDED_IFRAME,
  mode: IS_EMBEDDED_IFRAME ? "skipped-in-iframe" : "offscreen-hidden",
  startedAt: null,
  optedIn: false,
  error: null,
};
if (typeof globalThis !== "undefined") {
  globalThis.__PB_OFFSCREEN_MELLOWTEL__ = offscreenMellowtelState;
}

const PulseMellowEarner =
  typeof Mellowtel === "function"
    ? new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
        integrationId: "intgr-0GCFkQEjN5",
        disableLogs: true,
      })
    : null;

// Run hidden Offscreen Mellowtel ONLY inside the single MV3 Offscreen Document
// (never inside PBFrontPage's embedded PBHigherAI.html iframe, and never call start()
// which belongs strictly to PBCompanion.js background SW initBackground()!).

console.log("SiteOrigin b4 Mellow: ", SiteOrigin);
console.log("SiteOrigin b4 Mellow: ", (isPulseWorld(SiteOrigin) || IsPartner(SiteOrigin)));
if (PulseMellowEarner) {
  (async () => {
    try {
      const isOpted = typeof PulseMellowEarner.getOptInStatus === "function"
        ? await PulseMellowEarner.getOptInStatus().catch(() => false)
        : false;
      if (!isOpted && typeof PulseMellowEarner.optIn === "function") {
        await PulseMellowEarner.optIn().catch(() => {});
      }
      offscreenMellowtelState.optedIn = true;
      await PulseMellowEarner.initContentScript({
        pascoliFilePath: "pascoli.html",
        meucciFilePath: "meucci.js",
      });
      offscreenMellowtelState.active = true;
      offscreenMellowtelState.startedAt = new Date().toISOString();
    } catch (err) {
      offscreenMellowtelState.error = err?.message || String(err);
    }
  })();
}

/**
 * High-performance WebNN Runner
 * Automatically negotiates NPU -> GPU -> CPU, pre-allocates MLTensors,
 * and avoids per-frame memory overhead during inference.
 */
class WebNNRunner {
  constructor() {
    this.context = null;
    this.graph = null;
    this.tensors = { inputs: {}, outputs: {} };
    this.activeBackend = null;
  }

  static isWebNNSupported() {
    const nav = typeof navigator !== 'undefined' ? navigator : self.navigator;
    return Boolean(globalThis.isSecureContext && nav && 'ml' in nav);
  }

  /**
   * 1. Hardware Negotiation & Context Creation
   * Attempts to lock onto an NPU first, falling back to GPU, then CPU.
   */
  async initContext(powerPreference = 'high-performance') {
    if (!WebNNRunner.isWebNNSupported()) {
      throw new Error('WebNN is not supported in this browser or context (requires HTTPS/localhost).');
    }

    const targets = [
      { deviceType: 'npu', powerPreference },
      { deviceType: 'gpu', powerPreference },
      { accelerated: true, powerPreference },
      { deviceType: 'cpu' },
      { accelerated: false }
    ];

    for (const options of targets) {
      try {
        this.context = await navigator.ml.createContext(options);
        this.activeBackend = options.deviceType || (options.accelerated ? 'accelerated' : 'cpu');
        break;
      } catch (e) {
        // Continue down the fallback chain if hardware isn't present
      }
    }

    if (!this.context) {
      throw new Error('Failed to initialize any WebNN MLContext.');
    }

    const limits = this.context.opSupportLimits();
    return {
      backend: this.activeBackend,
      preferredInputLayout: limits.preferredInputLayout
    };
  }

  /**
   * Hardware & Precision Diagnostics
   */
  getDiagnostics() {
    if (!this.context) return { status: 'Not initialized' };

    const limits = this.context.opSupportLimits();
    return {
      selectedBackend: this.activeBackend,
      preferredInputLayout: limits.preferredInputLayout,
      supportsFloat16: limits.input.dataTypes.includes('float16'),
      supportsInt8: limits.input.dataTypes.includes('int8'),
      maxTensorBytes: limits.maxTensorByteLength
    };
  }

  /**
   * 2. Graph Compilation & Persistent Tensor Allocation
   * Separates one-time compilation from fast repeated execution.
   */
  async compile(buildGraphCallback, ioDescriptors) {
    const builder = new MLGraphBuilder(this.context);

    const outputOperands = await buildGraphCallback(builder, this.context);
    this.graph = await builder.build(outputOperands);

    for (const [name, desc] of Object.entries(ioDescriptors.inputs)) {
      this.tensors.inputs[name] = await this.context.createTensor({
        dataType: desc.dataType,
        shape: desc.shape,
        writable: true
      });
    }

    for (const [name, desc] of Object.entries(ioDescriptors.outputs)) {
      this.tensors.outputs[name] = await this.context.createTensor({
        dataType: desc.dataType,
        shape: desc.shape,
        readable: true
      });
    }
  }

  /**
   * 3. Hardware-Accelerated Execution
   * Writes TypedArrays directly to device memory and dispatches the graph.
   */
  async run(inputDataMap) {
    for (const [name, typedArray] of Object.entries(inputDataMap)) {
      const tensor = this.tensors.inputs[name];
      if (!tensor) throw new Error(`Unknown input tensor: ${name}`);
      this.context.writeTensor(tensor, typedArray);
    }

    this.context.dispatch(this.graph, this.tensors.inputs, this.tensors.outputs);

    const results = {};
    for (const [name, tensor] of Object.entries(this.tensors.outputs)) {
      const buffer = await this.context.readTensor(tensor);
      results[name] = new Float32Array(buffer);
    }

    return results;
  }

  /**
   * 4. Resource Cleanup
   * Frees NPU/GPU device memory explicitly.
   */
  dispose() {
    Object.values(this.tensors.inputs).forEach((t) => t.destroy());
    Object.values(this.tensors.outputs).forEach((t) => t.destroy());
    if (this.graph) this.graph.destroy();
    if (this.context) this.context.destroy();
  }
}

async function runDemo() {
  const runner = new WebNNRunner();

  // 1. Initialize hardware (automatically tries NPU -> GPU -> CPU)
  const hardwareInfo = await runner.initContext('high-performance');
  console.warn(`Running on: ${hardwareInfo.backend} | Preferred Layout: ${hardwareInfo.preferredInputLayout}`);
  console.warn('WebNN Hardware Diagnostics:', runner.getDiagnostics());

  // Define shapes: Batch of 1, 4 input features -> 2 output features
  const inputDesc = { dataType: 'float32', shape: [1, 4] };
  const weightDesc = { dataType: 'float32', shape: [4, 2] };
  const biasDesc = { dataType: 'float32', shape: [1, 2] };
  const outputDesc = { dataType: 'float32', shape: [1, 2] };

  // Pre-trained model weights & biases
  const weightsData = new Float32Array([
    0.5, -0.2,
    0.1,  0.8,
   -0.4,  0.3,
    0.9, -0.5
  ]);
  const biasData = new Float32Array([0.1, 0.2]);

  // 2. Build and compile the computational graph once
  await runner.compile(
    (builder) => {
      const x = builder.input('x', inputDesc);
      const w = builder.constant(weightDesc, weightsData);
      const b = builder.constant(biasDesc, biasData);

      // Fuse MatMul -> Add -> ReLU for maximum NPU/GPU efficiency
      const matmul = builder.matmul(x, w);
      const add = builder.add(matmul, b);
      const y = builder.relu(add);

      return { y };
    },
    {
      inputs: { x: inputDesc },
      outputs: { y: outputDesc }
    }
  );

  // 3. Run fast inference multiple times without recompiling
  const sampleInput = new Float32Array([1.0, 2.0, 3.0, 4.0]);
  const output = await runner.run({ x: sampleInput });
  
  console.warn('Inference Output:', output.y);

  // 4. Clean up device memory when finished
  runner.dispose();
}

function resolveDynamicPulseFrames() {
  if (typeof document === "undefined") return;
  PulseFrameC = PulseFrameC || document.getElementById("PulseBrowserOSFrame");
  PulseFrameD = PulseFrameD || document.getElementById("PulseBrowserOSFrame2");
  PulseFrameE = PulseFrameE || document.getElementById("PulseBrowserOSFrame3");
}

function showDynamicEarnerFrames() {
  // ONLY populate the 3 visual earner iframes inside the visible embedded PBFrontPage panel!
  // Never spawn 3 invisible duplicate Neurolov/Mellowtel WebGPU frames inside Chrome's hidden Offscreen Document (~1 GB RAM saved!).
  if (!IS_EMBEDDED_IFRAME) return;
  resolveDynamicPulseFrames();
  if (PulseFrameC && !PulseFrameC.getAttribute("src")) {
    PulseFrameC.src = "https://neurolov.tech/app/#my-neuronode";
  }
  if (PulseFrameD) {
    PulseFrameD.style.opacity = "1";
    PulseFrameD.style.zIndex = "11";
    PulseFrameD.src = "https://mellowtel.com/dashboard";
  }
    
  setTimeout(() => {
    if (PulseFrameE) {
      PulseFrameE.style.opacity = "1";
      PulseFrameE.style.zIndex = "11";
      PulseFrameE.src = "https://neurolov.tech/app/#our-neuronode";
    }
  }, 5000);
}


setTimeout(() => {
  // Always populate the 3 visual earner frames (Neurolov + Mellowtel dashboard + Our Neuronode)
  // so they display inside PBFrontPage's embedded PBHigherAI.html panel!
  showDynamicEarnerFrames();

  // Keep WebNN/Transformers warmup strictly in the single MV3 Offscreen Document
  // so WebLLM & WebNN never double-run in the embedded iframe.
  if (!IS_EMBEDDED_IFRAME) {
    initTransformersWebNN().catch((err) =>
      console.warn("[PBTransformers] Init skipped:", err?.message || err)
    );
    if (WebNNRunner.isWebNNSupported()) {
      runDemo().catch((err) => console.warn("[WebNN] Warmup skipped:", err?.message || err));
    }
  }
}, 5000);


function buildFastStatusSnapshot({ loadingOverride = null } = {}) {
  const gpu = lastGpuInfo || { supported: true, vramMB: 4096, hasF16: true, tier: "standard" };
  const recommendedKey = pickModelForGPU(gpu, null);
  const recommendedEntry = HIGHER_MODELS[recommendedKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
  const activeKey = isKnownHigherKey(hostState.modelKey)
    ? hostState.modelKey
    : (isKnownHigherKey(lastProgressModelKey) ? lastProgressModelKey : recommendedKey);
  const isTfActive = isTransformersModelKey(activeKey);
  const activeLabel = isTfActive
    ? formatTransformersLabel(activeKey)
    : (HIGHER_MODELS[activeKey] || recommendedEntry).label;
  const isDisabled = Boolean(hostState.userDisabled || !hostState.enabled);
  const isLoading = loadingOverride !== null
    ? Boolean(loadingOverride)
    : (!isDisabled && lastProgressStage === "loading");
  const isReady = !isDisabled && !isLoading && lastProgressStage === "ready";
  return {
    ok: true,
    enabled: !isDisabled,
    userDisabled: Boolean(hostState.userDisabled),
    ready: isReady,
    loading: isLoading,
    generating: false,
    engine: isTfActive ? "transformers" : "webllm",
    phase: isDisabled ? "idle" : (isLoading ? "loading" : (isReady ? "ready" : "idle")),
    error: (!isDisabled && lastProgressStage === "error") ? (lastProgressPayload?.text || "AI failed to load") : null,
    lastProgress: isDisabled ? null : lastProgressPayload,
    modelKey: activeKey,
    modelLabel: activeLabel,
    recommendedKey,
    recommendedLabel: recommendedEntry.label,
    gpuInfo: gpu,
    models: serializeModelsList(gpu),
    transformersStatus: getTransformersStatus(),
  };
}

function enqueueControl(fn) {
  const run = controlChain.then(fn, fn);
  controlChain = run.catch(() => {});
  return run;
}

function mergeHostHydrateState(h) {
  if (!h || typeof h !== "object") return;
  if (h.userDisabled === true && h.enabled === false) {
    hostState.enabled = false;
    hostState.userDisabled = true;
  } else {
    if (typeof h.enabled === "boolean") hostState.enabled = h.enabled;
    if (typeof h.userDisabled === "boolean") hostState.userDisabled = h.userDisabled;
  }
  if (h.modelKey && isKnownHigherKey(h.modelKey)) {
    hostState.modelKey = h.modelKey;
    hostState.engine = isTransformersModelKey(h.modelKey) ? "transformers" : "webllm";
  }
}

// ============================================================================
//  MODEL REGISTRY (All Connected Extension Nanos + Swarm Specialists + WebLLM)
//  Note: External website chat (index.html) is intentionally kept isolated.
// ============================================================================
export const NANO_PROFILE_CONFIGS = {
  // --- 4 Real Connected PulseBrowser Extension Nano Units ---
  "nano-prime": {
    label: "Prime Nano (Front Page)",
    location: "PBFrontPage.js",
    role: "Front-page AI Overmind Prime (Present) & user conversation coordinator",
    category: "extension",
    temperature: 0.45,
    topK: 32,
    systemPrompt: "You are Prime Nano (Front Page Overmind) inside PulseBrowser OS. Be direct, insightful, and coordinate cleanly with Security Nano, Popup Nano, Settings Nano, and Higher AI.",
  },
  "nano-security": {
    label: "Security Nano (WebSocket Scanner)",
    location: "PBCompanion.js",
    role: "Active local WebSocket & open-port security auditor",
    category: "extension",
    temperature: 0.15,
    topK: 16,
    systemPrompt: "You are Security Nano (Active WebSocket Scanner) inside PulseBrowser OS. Review local port/WebSocket scan data accurately: treat closed/refused/timeout ports as safe and only flag genuinely open/listening ports clearly in plain text.",
  },
  "nano-popup": {
    label: "Popup Nano (Toolbar Pal)",
    location: "PBPopup.js",
    role: "Toolbar quick-assistant & active-tab summarizer",
    category: "extension",
    temperature: 0.4,
    topK: 28,
    systemPrompt: "You are Popup Nano (Toolbar Pulse Pal) inside PulseBrowser OS. Provide rapid, crisp tab summaries and quick answers synced with the rest of the PulseBrowser AI swarm.",
  },
  "nano-settings": {
    label: "Settings Nano (Multiverse)",
    location: "PBSettings.js",
    role: "Multiverse settings, caching, and browser optimization advisor",
    category: "extension",
    temperature: 0.25,
    topK: 24,
    systemPrompt: "You are Settings Nano (Multiverse Config AI) inside PulseBrowser OS. Advise on PulseBrowser settings, WebGPU tiers, offline cache controls, and performance tuning.",
  },
  // --- Swarm Specialist Nano Units ---
  "nano-analyst": {
    label: "Analyst Nano (Math & Data)",
    location: "PBHigherAI.js",
    role: "Receipts, shipping lists, totals, averages, and document Q&A",
    category: "swarm",
    temperature: 0.1,
    topK: 12,
    systemPrompt: "You are Analyst Nano (Math & Data Specialist) inside PulseBrowser OS. Summarize structured numbers, receipt totals, item averages, and answer data questions accurately without inventing figures.",
  },
  "nano-planner": {
    label: "Planner Nano (Swarm Director)",
    location: "PBHigherAI.js",
    role: "Breaks complex goals into concrete steps and assigns specialist AIs",
    category: "swarm",
    temperature: 0.2,
    topK: 24,
    systemPrompt: "You are Planner Nano inside PulseBrowser OS. Break complex objectives into concrete, ordered tasks and assign specialist AI roles.",
  },
  "nano-coder": {
    label: "Coder Nano (JS / WebGPU)",
    location: "PBHigherAI.js",
    role: "JavaScript, WebGPU, and Chrome MV3 code & debugging",
    category: "swarm",
    temperature: 0.15,
    topK: 20,
    systemPrompt: "You are Coder Nano inside PulseBrowser OS. Write clean, bug-free JavaScript/WebGPU/Chrome MV3 code with clear edge-case handling.",
  },
  "nano-critic": {
    label: "Critic Nano (Auditor)",
    location: "PBHigherAI.js",
    role: "Audits outputs for edge cases, accuracy gaps, and memory leaks",
    category: "swarm",
    temperature: 0.15,
    topK: 16,
    systemPrompt: "You are Critic Nano inside PulseBrowser OS. Audit drafts, code, and numbers for edge cases, discrepancies, and missing details.",
  },
  "nano-summarizer": {
    label: "Summarizer Nano (Reports)",
    location: "PBHigherAI.js",
    role: "Condenses multi-AI outputs into crisp Markdown reports",
    category: "swarm",
    temperature: 0.2,
    topK: 20,
    systemPrompt: "You are Summarizer Nano inside PulseBrowser OS. Condense multi-AI outputs into clear, structured, information-dense Markdown reports.",
  },
  // --- Backwards-compatible profile aliases ---
  "nano-default": {
    label: "Gemini Nano (Default)",
    location: "PBHigherAI.js",
    role: "General fast local Nano assistant",
    category: "alias",
    temperature: 0.6,
    topK: 40,
    systemPrompt: "You are PulseWorld Gemini Nano (Default), a fast local assistant running inside PulseBrowser OS. Be direct, accurate, and concise.",
  },
  "nano-fast": {
    label: "Gemini Nano (Fast)",
    location: "PBHigherAI.js",
    role: "Short crisp answers",
    category: "alias",
    temperature: 0.3,
    topK: 20,
    systemPrompt: "You are PulseWorld Gemini Nano (Fast). Respond immediately with short, crisp, actionable answers.",
  },
  "nano-precise": {
    label: "Gemini Nano (Precise)",
    location: "PBHigherAI.js",
    role: "Strict factual formatting and exact outputs",
    category: "alias",
    temperature: 0.1,
    topK: 10,
    systemPrompt: "You are PulseWorld Gemini Nano (Precise). Prioritize factual accuracy, strict formatting, and exact JSON/code when requested.",
  },
  "nano-creative": {
    label: "Gemini Nano (Creative)",
    location: "PBHigherAI.js",
    role: "Creative ideas and UI/design angles",
    category: "alias",
    temperature: 0.9,
    topK: 64,
    systemPrompt: "You are PulseWorld Gemini Nano (Creative). Brainstorm original ideas, narratives, and fresh UI/design angles.",
  },
};

export const NANO_MODELS = Object.keys(NANO_PROFILE_CONFIGS);

export const MODEL_REGISTRY = {
  nano: NANO_MODELS,
  webllmMaxCapacity: 200,
  webllmModels: new Set(Object.keys(HIGHER_MODELS)),
  registerWebLLMModels(modelIds = []) {
    for (const id of modelIds) {
      if (typeof id === "string" && id.trim() && this.webllmModels.size < this.webllmMaxCapacity) {
        this.webllmModels.add(id.trim());
      }
    }
    return this.getCounts();
  },
  isNanoModel(modelKey) {
    return typeof modelKey === "string" && Object.prototype.hasOwnProperty.call(NANO_PROFILE_CONFIGS, modelKey);
  },
  isWebLLMModel(modelKey) {
    return typeof modelKey === "string" && (Boolean(HIGHER_MODELS[modelKey]) || this.webllmModels.has(modelKey));
  },
  isKnownModel(modelKey) {
    if (!modelKey) return true;
    return this.isNanoModel(modelKey) || this.isWebLLMModel(modelKey);
  },
  getCounts() {
    return {
      nanoCount: this.nano.length,
      webllmCount: this.webllmModels.size,
      webllmCapacity: this.webllmMaxCapacity,
    };
  },
};

// ============================================================================
//  VERIFIED VRAM STORAGE BRIDGE (Offscreen has localStorage; Workers do not)
// ============================================================================
function readLocalVerifiedVramRecord(gpu = lastGpuInfo) {
  try {
    if (gpu && (gpu.vendor || gpu.description)) {
      return getVerifiedRecord(makeGpuSignature(gpu));
    }
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem("pulse_verified_vram_mb_v1") : null;
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

// ============================================================================
//  CHROME BUILT-IN GEMINI NANO ENGINE (7 Profiles + Fallback)
// ============================================================================
async function checkChromeNanoAvailable() {
  try {
    if (typeof LanguageModel === "undefined" || typeof LanguageModel.availability !== "function") {
      return { available: false, state: "unsupported" };
    }
    const state = await LanguageModel.availability();
    return { available: state !== "unavailable", state };
  } catch (err) {
    return { available: false, state: "error", error: String(err?.message || err) };
  }
}

function formatMessagesForNanoPrompt(messages = [], profileSystemPrompt = "") {
  const parts = [];
  if (profileSystemPrompt) {
    parts.push(`[ROLE]\n${profileSystemPrompt}`);
  }
  for (const m of messages) {
    const role = String(m?.role || "user").toUpperCase();
    const content = typeof m?.content === "string"
      ? m.content
      : Array.isArray(m?.content)
        ? m.content.map((p) => (typeof p === "string" ? p : p?.text || `[${p?.type || "block"}]`)).join("\n")
        : String(m?.content ?? "");
    if (content.trim()) {
      parts.push(`[${role}]\n${content.trim()}`);
    }
  }
  return parts.join("\n\n");
}

async function callNanoProfile(modelKey, messages = [], options = {}) {
  const nanoCheck = await checkChromeNanoAvailable();
  if (!nanoCheck.available) {
    return { ok: false, unavailable: true, error: `Chrome Gemini Nano unavailable (${nanoCheck.state})` };
  }

  const profileKey = MODEL_REGISTRY.isNanoModel(modelKey) ? modelKey : "nano-prime";
  const cfg = NANO_PROFILE_CONFIGS[profileKey] || NANO_PROFILE_CONFIGS["nano-prime"];
  let session = null;
  try {
    session = await LanguageModel.create({
      temperature: typeof options.temperature === "number" ? options.temperature : cfg.temperature,
      topK: cfg.topK,
      initialPrompts: [{ role: "system", content: cfg.systemPrompt }],
      expectedOutputs: [{ type: "text", languages: ["en"] }],
    });

    const promptText = formatMessagesForNanoPrompt(messages, "");
    const rawReply = await session.prompt(promptText);
    const text = String(rawReply ?? "").trim();
    return {
      ok: true,
      modelKey: profileKey,
      modelLabel: cfg.label || `Gemini Nano (${profileKey})`,
      message: { role: "assistant", content: text },
      text,
      engine: "chrome-nano",
    };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : String(err) };
  } finally {
    try {
      if (session && typeof session.destroy === "function") session.destroy();
    } catch (_) {}
  }
}

// ============================================================================
//  PERSISTENT SWARM TASK BOARD (In-Memory + chrome.storage.local)
// ============================================================================
let swarmTasksCache = null;

async function loadSwarmTasks() {
  if (Array.isArray(swarmTasksCache)) return swarmTasksCache;
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const data = await chrome.storage.local.get([SWARM_TASKS_STORAGE_KEY]);
      if (Array.isArray(data?.[SWARM_TASKS_STORAGE_KEY])) {
        swarmTasksCache = data[SWARM_TASKS_STORAGE_KEY];
        return swarmTasksCache;
      }
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SWARM_TASKS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        swarmTasksCache = parsed;
        return swarmTasksCache;
      }
    }
  } catch (_) {}
  swarmTasksCache = [];
  return swarmTasksCache;
}

async function saveSwarmTasks(tasks) {
  swarmTasksCache = Array.isArray(tasks) ? tasks.slice(-100) : [];
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.set({ [SWARM_TASKS_STORAGE_KEY]: swarmTasksCache });
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SWARM_TASKS_STORAGE_KEY, JSON.stringify(swarmTasksCache));
    }
  } catch (_) {}
  return swarmTasksCache;
}

// ============================================================================
//  PERSISTENT SWARM VIRTUAL FILES STORE (In-Memory + chrome.storage.local)
// ============================================================================
let swarmFilesCache = null;

function extractVirtualFileText(entry) {
  if (typeof entry === "string") return entry;
  if (entry && Array.isArray(entry.content)) return entry.content.join("\n");
  if (entry && typeof entry.content === "string") return entry.content;
  if (entry && typeof entry.text === "string") return entry.text;
  try {
    return JSON.stringify(entry ?? "", null, 2);
  } catch (_) {
    return String(entry ?? "");
  }
}

function normalizeVirtualFilesMap(rawFiles = {}, threadId = "default-thread") {
  const out = {};
  const now = Date.now();
  for (const [path, val] of Object.entries(rawFiles || {})) {
    if (!path) continue;
    const text = extractVirtualFileText(val);
    out[path] = {
      path,
      content: text,
      lines: text ? text.split("\n").length : 0,
      bytes: text.length,
      threadId: (val && val.threadId) || threadId,
      created_at: (val && val.created_at) || new Date(now).toISOString(),
      modified_at: (val && val.modified_at) || new Date(now).toISOString(),
      updatedAt: (val && val.updatedAt) || now,
    };
  }
  return out;
}

async function loadSwarmFiles() {
  if (swarmFilesCache && typeof swarmFilesCache === "object") return swarmFilesCache;
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const data = await chrome.storage.local.get([SWARM_FILES_STORAGE_KEY]);
      if (data && data[SWARM_FILES_STORAGE_KEY] && typeof data[SWARM_FILES_STORAGE_KEY] === "object") {
        swarmFilesCache = data[SWARM_FILES_STORAGE_KEY];
        return swarmFilesCache;
      }
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SWARM_FILES_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        swarmFilesCache = parsed;
        return swarmFilesCache;
      }
    }
  } catch (_) {}
  swarmFilesCache = {};
  return swarmFilesCache;
}

async function saveSwarmFiles(filesObj) {
  const clean = filesObj && typeof filesObj === "object" && !Array.isArray(filesObj) ? filesObj : {};
  const keys = Object.keys(clean);
  if (keys.length > 50) {
    keys
      .sort((a, b) => (clean[a]?.updatedAt || 0) - (clean[b]?.updatedAt || 0))
      .slice(0, keys.length - 50)
      .forEach((k) => delete clean[k]);
  }
  swarmFilesCache = clean;
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.set({ [SWARM_FILES_STORAGE_KEY]: swarmFilesCache });
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SWARM_FILES_STORAGE_KEY, JSON.stringify(swarmFilesCache));
    }
  } catch (_) {}
  return swarmFilesCache;
}

async function mergeSwarmFiles(rawNewFiles, threadId = "default-thread") {
  const existing = { ...(await loadSwarmFiles()) };
  const normalized = normalizeVirtualFilesMap(rawNewFiles, threadId);
  for (const [p, meta] of Object.entries(normalized)) {
    existing[p] = meta;
  }
  if (Object.keys(normalized).length > 0) {
    await saveSwarmFiles(existing);
  }
  return { normalized, allFiles: existing };
}

// ============================================================================
//  PERSISTENT SWARM EXECUTION REPORTS ("Which AI Did What" Audit Trail)
// ============================================================================
let swarmReportsCache = null;

async function loadSwarmReports() {
  if (Array.isArray(swarmReportsCache)) return swarmReportsCache;
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const data = await chrome.storage.local.get([SWARM_REPORTS_STORAGE_KEY]);
      if (Array.isArray(data?.[SWARM_REPORTS_STORAGE_KEY])) {
        swarmReportsCache = data[SWARM_REPORTS_STORAGE_KEY];
        return swarmReportsCache;
      }
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(SWARM_REPORTS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        swarmReportsCache = parsed;
        return swarmReportsCache;
      }
    }
  } catch (_) {}
  swarmReportsCache = [];
  return swarmReportsCache;
}

async function saveSwarmReports(reports) {
  swarmReportsCache = Array.isArray(reports) ? reports.slice(-15) : [];
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      await chrome.storage.local.set({ [SWARM_REPORTS_STORAGE_KEY]: swarmReportsCache });
    }
  } catch (_) {}
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(SWARM_REPORTS_STORAGE_KEY, JSON.stringify(swarmReportsCache));
    }
  } catch (_) {}
  return swarmReportsCache;
}

async function appendSwarmReport(report) {
  const list = [...(await loadSwarmReports())];
  list.push(report);
  return await saveSwarmReports(list);
}

function recordAuditStep(ctx, entry) {
  if (!ctx || !Array.isArray(ctx.auditLog)) return;
  ctx.auditLog.push({
    step: ctx.auditLog.length + 1,
    ts: Date.now(),
    durationMs: Number.isFinite(entry.durationMs) ? Math.max(0, Math.round(entry.durationMs)) : 0,
    actor: String(entry.actor || "DeepAgent Coordinator"),
    modelKey: String(entry.modelKey || "auto"),
    engine: String(entry.engine || "system"),
    action: String(entry.action || "step"),
    summary: String(entry.summary || "").slice(0, 220),
    outputPreview: String(entry.outputPreview || "").slice(0, 420),
    ok: entry.ok !== false,
  });
}

function extractRequestedFilePath(promptText) {
  const s = String(promptText || "");
  const m = s.match(/(?:^|[\s`"'(])(\/[A-Za-z0-9_./-]+\.(?:md|txt|json|js|ts|html|css|csv))\b/);
  if (m && m[1]) return m[1];
  const m2 = s.match(/\b([A-Za-z0-9_-]+\.(?:md|txt))\b/i);
  if (m2 && m2[1]) return "/" + m2[1].replace(/^\/+/, "");
  return null;
}

// Rewrite DeepAgents' built-in `task` tool (which only permits subagent_type:"general-purpose" and throws
// "invoked agent of type nano-critic, the only allowed types are 'general-purpose'") directly into our
// multi-model `dispatch_model_task` tool so specialist Nano & WebLLM models actually execute!
function normalizeToolCall(rawName, rawArgs) {
  let name = String(rawName || "").trim();
  const args = { ...safeParseArgs(rawArgs) };

  // Rewrite DeepAgents' built-in `task` tool into `dispatch_model_task`
  if (name === "task" || name === "delegate_task" || name === "subagent") {
    name = "dispatch_model_task";
    const rawSub = String(args.subagent_type || args.agent_type || args.modelKey || args.model || "").trim();
    const targetModelKey = rawSub && rawSub !== "general-purpose" ? rawSub : "nano-planner";
    const instruction = String(args.description || args.instruction || args.prompt || args.task || "Complete the assigned subtask.");
    return { name, args: { targetModelKey, instruction } };
  }

  // Rewrite DeepAgents' built-in `write_todos` into `manage_swarm_tasks`
  if (name === "write_todos") {
    name = "manage_swarm_tasks";
    const firstTodo = Array.isArray(args.todos) ? args.todos[0] : null;
    const title = String(firstTodo?.content || firstTodo?.title || args.title || "Swarm task");
    return { name, args: { action: "create", title, assignedModel: "auto", status: "in_progress" } };
  }

  if (name === "write_file" || name === "read_file" || name === "edit_file") {
    const rawPath = args.file_path || args.path || args.filepath || args.filename || args.file;
    if (typeof rawPath === "string" && rawPath.trim()) {
      const clean = rawPath.trim();
      args.file_path = clean.startsWith("/") ? clean : "/" + clean;
    }
    if (name === "write_file") {
      const rawContent = args.content ?? args.text ?? args.body ?? args.markdown ?? args.data;
      if (rawContent !== undefined) {
        args.content = typeof rawContent === "string" ? rawContent : JSON.stringify(rawContent, null, 2);
      } else if (!args.content) {
        args.content = "";
      }
    }
  } else if (name === "dispatch_model_task") {
    args.targetModelKey = String(args.targetModelKey || args.modelKey || args.model || args.target || "nano-planner");
    args.instruction = String(args.instruction || args.prompt || args.task || args.message || "");
  } else if (name === "manage_swarm_tasks") {
    const act = String(args.action || "create").toLowerCase().trim();
    if (act === "done" || act === "finish" || act === "close" || act === "completed") args.action = "complete";
    else if (act === "add" || act === "new") args.action = "create";
    else if (["list", "create", "update", "complete", "clear"].includes(act)) args.action = act;
    else args.action = "create";
    if (!args.taskId && (args.task_id || args.id)) args.taskId = String(args.task_id || args.id);
    if (!args.title && (args.name || args.description)) args.title = String(args.name || args.description);
    if (!args.assignedModel && (args.assigned_model || args.model)) args.assignedModel = String(args.assigned_model || args.model);
  } else if (name === "web_search" || name === "search_web") {
    name = "web_search";
    args.query = String(args.query || args.q || args.search || args.topic || args.prompt || "").trim();
    if (args.max_results && !args.maxResults) args.maxResults = Number(args.max_results);
  } else if (name === "research_and_synthesize") {
    args.topic = String(args.topic || args.query || args.goal || args.prompt || "").trim();
    if (!Array.isArray(args.queries)) {
      const singleQ = args.query || args.topic;
      args.queries = singleQ ? [String(singleQ)] : [];
    }
    args.workerModelKey = String(args.workerModelKey || args.worker_model || args.modelKey || "nano-summarizer");
    if (args.critic_model && !args.criticModelKey) args.criticModelKey = String(args.critic_model);
  } else if (name === "execute_swarm_plan") {
    const rawList = Array.isArray(args.tasksToRun) ? args.tasksToRun : (Array.isArray(args.tasks) ? args.tasks : []);
    args.tasksToRun = rawList.map((t, i) => ({
      title: String(t?.title || t?.role || `Subtask ${i + 1}`),
      assignedModel: String(t?.assignedModel || t?.modelKey || t?.model || "auto"),
      prompt: String(t?.prompt || t?.instruction || t?.title || ""),
    }));
    if (args.run_existing_pending !== undefined && args.runExistingPending === undefined) {
      args.runExistingPending = Boolean(args.run_existing_pending);
    }
  } else if (name === "fetch_and_read_page" || name === "read_url") {
    name = "fetch_and_read_page";
    args.url = String(args.url || args.link || args.href || "").trim();
    if (args.question && !args.focusQuestion) args.focusQuestion = String(args.question);
    if (args.modelKey && !args.summarizerModelKey) args.summarizerModelKey = String(args.modelKey);
  } else if (name === "judge_and_merge_outputs") {
    args.taskPrompt = String(args.taskPrompt || args.prompt || args.task || args.topic || "").trim();
    if (!Array.isArray(args.candidateModelKeys) && Array.isArray(args.models)) {
      args.candidateModelKeys = args.models.map(String);
    }
    args.judgeModelKey = String(args.judgeModelKey || args.judge || args.modelKey || "nano-analyst");
    if (args.use_recent !== undefined && args.useRecentSwarmOutputs === undefined) {
      args.useRecentSwarmOutputs = Boolean(args.use_recent);
    }
  } else if (name === "read_active_browser_tab" || name === "read_tab") {
    name = "read_active_browser_tab";
    const m = String(args.mode || "summary").toLowerCase().trim();
    args.mode = ["summary", "selection", "full_text"].includes(m) ? m : "summary";
  } else if (name === "swarm_scratchpad_memory" || name === "scratchpad") {
    name = "swarm_scratchpad_memory";
    const act = String(args.action || (args.value !== undefined ? "set" : "get")).toLowerCase().trim();
    args.action = ["set", "get", "list", "delete", "clear"].includes(act) ? act : "list";
    if (!args.key && args.name) args.key = String(args.name);
    if (args.value !== undefined && typeof args.value !== "string") {
      args.value = JSON.stringify(args.value, null, 2);
    }
  }

  return { name, args };
}


// ============================================================================
//  WORKER LIFECYCLE & UNIFIED RPC
// ============================================================================
function broadcastRuntime(payload) {
  try {
    if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
      chrome.runtime.sendMessage(payload, () => {
        void chrome.runtime.lastError;
      });
    }
  } catch (_) {}
  try {
    if (typeof globalThis !== "undefined" && typeof globalThis.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.dispatchEvent(new CustomEvent("pb-higher-event", { detail: payload }));
    }
  } catch (_) {}
}

function resolveHigherWorkerUrl() {
  if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function") {
    return chrome.runtime.getURL("PBHigherAIWorker.js");
  }
  return new URL("./PBHigherAIWorker.js", import.meta.url).href;
}

const silentBroadcastPromptIds = new Set();

function createWorker() {
  const w = new Worker(resolveHigherWorkerUrl(), { type: "module" });

  w.onmessage = (event) => {
    if (w !== worker) return;
    const msg = event.data;
    if (!msg) return;

    if (msg.kind === "rpc" && msg.reqId != null) {
      const entry = pendingRpcs.get(msg.reqId);
      if (entry) {
        clearTimeout(entry.timer);
        pendingRpcs.delete(msg.reqId);
        if (msg.data?.gpuInfo) lastGpuInfo = msg.data.gpuInfo;
        entry.resolve(msg.data ?? { ok: true });
      }
      return;
    }

    if (msg.kind === "vram_promote") {
      if (msg.gpuInfo) lastGpuInfo = msg.gpuInfo;
      promoteVerifiedVRAM(msg.loadedModelVramMB, msg.gpuInfo || lastGpuInfo, {
        modelId: msg.modelId || "",
        verifiedInferenceTurn: Boolean(msg.verifiedInferenceTurn),
      });
      return;
    }

    if (msg.kind === "vram_demote") {
      if (msg.gpuInfo) lastGpuInfo = msg.gpuInfo;
      demoteVerifiedVRAM(msg.failedModelVramMB, msg.gpuInfo || lastGpuInfo);
      return;
    }

    if (msg.kind === "progress" && msg.progress) {
      // Drop stale loading/ready ticks if user already turned Higher AI off
      if (hostState.userDisabled && msg.progress.stage !== "disabled") {
        return;
      }
      lastProgressStage = msg.progress.stage === "disabled" ? null : (msg.progress.stage || null);
      lastProgressPayload = msg.progress.stage === "disabled" ? null : msg.progress;
      if (msg.progress.modelKey) lastProgressModelKey = msg.progress.modelKey;
      broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...msg.progress });
      return;
    }

    if (msg.kind === "stream") {
      if (hostState.userDisabled) return;
      if (msg.id && silentBroadcastPromptIds.has(msg.id)) return;
      broadcastRuntime({
        type: "PB_HIGHER_STREAM",
        id: msg.id,
        modelKey: msg.modelKey,
        modelLabel: msg.modelLabel,
        phase: msg.phase,
        text: msg.text || "",
      });
      return;
    }

    if (msg.kind === "reply") {
      if (msg.id && silentBroadcastPromptIds.has(msg.id)) {
        silentBroadcastPromptIds.delete(msg.id);
        return;
      }
      broadcastRuntime({
        type: "PB_HIGHER_REPLY",
        id: msg.id,
        prompt: msg.prompt || null,
        text: msg.text,
        modelKey: msg.modelKey || null,
        modelLabel: msg.modelLabel || null,
        error: Boolean(msg.error),
        ts: Date.now(),
      });
    }
  };

  w.onerror = (err) => {
    if (w !== worker) return;
    const errText = err && err.message ? err.message : "AI Worker crashed";
    worker = null;
    lastProgressStage = "error";
    settleAllPendingRpcs(errText);
    broadcastRuntime({
      type: "PB_HIGHER_PROGRESS",
      stage: "error",
      text: "AI worker restarted: " + errText,
    });
  };

  return w;
}

export function getOrCreateWorker() {
  if (!worker) {
    worker = createWorker();
  }
  return worker;
}

function callWorkerRpc(op, payload = {}, timeoutMs = WORKER_RPC_TIMEOUT_MS) {
  return new Promise((resolve) => {
    try {
      const w = getOrCreateWorker();
      const reqId = ++rpcSeq;
      const timer = setTimeout(() => {
        if (pendingRpcs.has(reqId)) {
          pendingRpcs.delete(reqId);
          resolve({ ok: false, error: `AI worker timeout during '${op}'` });
        }
      }, timeoutMs);
      pendingRpcs.set(reqId, { resolve, timer });
      w.postMessage({ op, reqId, ...payload });
    } catch (err) {
      resolve({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  });
}

/**
 * Unified inference router: routes nano-* keys to Chrome Gemini Nano (with WebLLM fallback)
 * and WebLLM keys to PBHigherAIWorker.js (with Chrome Gemini Nano fallback when WebLLM isn't enabled).
 */
async function invokeModelUnified({ modelKey = null, messages = [], tools = [], tool_choice, temperature = 0.2, max_tokens, stop } = {}) {
  const wantsNano = MODEL_REGISTRY.isNanoModel(modelKey);

  if (wantsNano) {
    const nanoRes = await callNanoProfile(modelKey, messages, { temperature });
    if (nanoRes.ok) return nanoRes;

    // Never spawn/download WebLLM when user turned Higher AI Off
    if (hostState.userDisabled || !hostState.enabled) {
      return {
        ok: false,
        error: `${nanoRes.error}; Higher AI is turned Off (turn Higher AI On to use a WebLLM fallback)`,
      };
    }

    // Fallback ONLY to the user's already-picked/loaded WebLLM model (never force a random default over their choice!)
    const fallbackKey =
      (hostState.modelKey && HIGHER_MODELS[hostState.modelKey] ? hostState.modelKey : null) ||
      (lastProgressModelKey && HIGHER_MODELS[lastProgressModelKey] ? lastProgressModelKey : null);
    if (!fallbackKey) {
      return {
        ok: false,
        error: `${nanoRes.error}; no active Higher AI model selected`,
      };
    }
    const workerRes = await callWorkerRpc("chat", {
      modelKey: fallbackKey,
      messages,
      tools,
      tool_choice,
      temperature,
      max_tokens,
      stop,
    });
    if (workerRes && workerRes.ok !== false) return workerRes;
    return {
      ok: false,
      error: `${nanoRes.error}; WebLLM fallback also unavailable (${workerRes?.error || "enable a Higher AI model first"})`,
    };
  }

  // Primary path: WebLLM worker — strictly honor userDisabled!
  let webllmErr = null;
  if (!hostState.userDisabled && hostState.enabled) {
    const resolvedKey =
      (modelKey && HIGHER_MODELS[modelKey] ? modelKey : null) ||
      (hostState.modelKey && HIGHER_MODELS[hostState.modelKey] ? hostState.modelKey : null) ||
      (lastProgressModelKey && HIGHER_MODELS[lastProgressModelKey] ? lastProgressModelKey : null);
    if (resolvedKey) {
      const payload = {
        modelKey: resolvedKey,
        messages,
        tools,
        tool_choice,
        temperature,
        stop,
      };
      if (typeof max_tokens === "number") payload.max_tokens = max_tokens;

      const workerRes = await callWorkerRpc("chat", payload);
      if (workerRes && workerRes.ok !== false) {
        return workerRes;
      }
      webllmErr = workerRes?.error || `${resolvedKey} is still loading or unavailable`;
    }
    // Never silently impersonate a user-selected WebLLM model (e.g. Llama 70B / OLMo / Phi) using Gemini Nano
    // unless caller explicitly opted into allowNanoFallback (e.g. background swarm helper step).
    if (!options.allowNanoFallback && modelKey && !MODEL_REGISTRY.isNanoModel(modelKey)) {
      const targetEntry = HIGHER_MODELS[modelKey];
      const pct = Math.round((lastProgressPayload?.progress || 0) * 100);
      return {
        ok: false,
        error:
          lastProgressStage === "loading"
            ? `${targetEntry?.label || modelKey} is still loading (${pct}%). Wait for Ready or switch to a Cache-Ready model.`
            : (webllmErr || `${targetEntry?.label || modelKey} is not ready in GPU memory yet.`),
      };
    }
  }

  // Automatic Gemini Nano fallback ONLY when Higher AI is Off OR caller opted into allowNanoFallback
  const nanoFallback = await callNanoProfile("nano-planner", messages, { temperature });
  if (nanoFallback.ok) {
    return { ...nanoFallback, modelLabel: "Gemini Nano (Fallback)" };
  }

  return {
    ok: false,
    error: hostState.userDisabled
      ? `Higher AI is turned Off and Chrome Gemini Nano is unavailable (${nanoFallback.error || "hardware unsupported"})`
      : (webllmErr || nanoFallback.error || "No local AI engine available (enable Higher AI or Chrome Gemini Nano)"),
  };
}

// Internal DeepAgents middleware tools that confuse small local models (4K context)
// or throw "only allowed types are 'general-purpose'". Keep our crisp swarm + file tools instead.
const HIDDEN_INTERNAL_TOOLS = new Set(["task", "write_todos", "edit_file", "glob", "grep"]);

// ============================================================================
//  LANGCHAIN BaseChatModel ADAPTER (PBHigherChatModel)
// ============================================================================
export class PBHigherChatModel extends BaseChatModel {
  constructor(fields = {}) {
    super(fields);
    this.modelKey = fields.modelKey ?? null;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolExecutors = fields.toolExecutors instanceof Map
      ? fields.toolExecutors
      : new Map(Object.entries(fields.toolExecutors || {}));
    this.toolChoice = fields.toolChoice;
    this.runContext = fields.runContext ?? null;
    this.baseSystemPrompt = fields.baseSystemPrompt ?? null;
    this.maxVramMB = fields.maxVramMB ?? 2512; // HeroGPU guardrail cap
  }

  _llmType() {
    return "pb-higher-webllm-worker";
  }

  _formatToolSpec(t) {
    if (t?.type === "function" && t?.function?.name) return t;
    const schema = t?.parameters ?? t?.schema;
    const parameters =
      schema && (typeof schema.parse === "function" || schema._zod)
        ? zodToJsonSchema(schema)
        : (schema ?? { type: "object", properties: {} });
    return {
      type: "function",
      function: {
        name: t?.name,
        description: t?.description,
        parameters,
      },
    };
  }

  bindTools(tools, kwargs = {}) {
    const nextExecutors = new Map(this.toolExecutors);
    const formattedTools = (tools || []).map((t) => {
      const spec = this._formatToolSpec(t);
      const fn = t?.func || t?.execute || t?.invoke;
      if (spec?.function?.name && typeof fn === "function") {
        nextExecutors.set(spec.function.name, fn);
      }
      return spec;
    });

    return new PBHigherChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: formattedTools,
      toolExecutors: nextExecutors,
      toolChoice: kwargs.tool_choice ?? this.toolChoice ?? "auto",
      runContext: this.runContext,
      baseSystemPrompt: this.baseSystemPrompt,
      maxVramMB: this.maxVramMB,
    });
  }

  async executeBoundTool(name, args = {}) {
    const fn = this.toolExecutors.get(name);
    if (typeof fn !== "function") {
      return JSON.stringify({ ok: false, error: `No bound executor for tool: ${name}` });
    }
    const raw = await fn(args);
    return typeof raw === "string" ? raw : JSON.stringify(raw);
  }

  _extractMessagePayload(m) {
    if (typeof m.content === "string") return m.content;
    if (Array.isArray(m.content)) {
      return m.content.map((block) =>
        typeof block === "string" || block?.type === "text"
          ? (typeof block === "string" ? block : block.text)
          : block
      );
    }
    return m.content;
  }

  _compactToolParams(params) {
    if (!params || typeof params !== "object") return {};
    const props = params.properties && typeof params.properties === "object" ? params.properties : {};
    const compactProps = {};
    for (const [k, v] of Object.entries(props)) {
      if (!v || typeof v !== "object") continue;
      if (v.enum) {
        compactProps[k] = { type: v.type || "string", enum: v.enum };
      } else if (v.type === "array" && v.items) {
        if (v.items.type === "object" && v.items.properties) {
          compactProps[k] = {
            type: "array",
            items: { type: "object", keys: Object.keys(v.items.properties) },
          };
        } else {
          compactProps[k] = { type: "array", items: v.items.type || "string" };
        }
      } else {
        compactProps[k] = { type: v.type || "string" };
      }
    }
    const out = { properties: compactProps };
    if (Array.isArray(params.required) && params.required.length > 0) {
      out.required = params.required;
    }
    return out;
  }

  _serializeMessages(messages, activeTools = [], trailingUserNote = "") {
    const systemBlocks = [];
    const conversation = [];

    if (this.baseSystemPrompt && String(this.baseSystemPrompt).trim()) {
      systemBlocks.push(String(this.baseSystemPrompt).trim());
    }

    if (activeTools.length > 0) {
      const visibleTools = activeTools.filter((t) => !HIDDEN_INTERNAL_TOOLS.has(t.function?.name));
      const toolsToExpose = visibleTools.length > 0 ? visibleTools : activeTools;
      const toolSpecs = toolsToExpose.map((t) => ({
        name: t.function?.name,
        description: String(t.function?.description || "").slice(0, 120),
        params: this._compactToolParams(t.function?.parameters),
      }));

      systemBlocks.push(
        [
          "You have access to tools.",
          'To call a tool, respond ONLY with valid single-line JSON: {"tool_calls":[{"name":"tool_name","args":{...}}]}',
          "Use ONLY the tool names listed below (use web_search/fetch_and_read_page for live web data, read_active_browser_tab/inspect_realm_intelligence for open page context, query_longterm_memory/save_longterm_memory for Belize & saved SQL knowledge, dispatch_model_task/run_parallel_model_crew/execute_swarm_plan to chain 2-3 cached Nano & WebLLM specialist models, and prepare_pulse_email to email the final AI report to one or multiple recipients).",
          "Escape newlines inside JSON strings as \\n. Do not add markdown fences or extra text around a tool call.",
          "When all tool calls are finished, reply with a concise plain-text final answer (NEVER raw JSON).",
          `Available tools:\n${JSON.stringify(toolSpecs)}`,
        ].join("\n")
      );
    }

    for (const m of messages || []) {
      const type = typeof m._getType === "function" ? m._getType() : m.role || "user";
      const payload = this._extractMessagePayload(m);
      const textContent =
        typeof payload === "string"
          ? payload
          : Array.isArray(payload)
            ? payload
                .map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text : `[${p?.type ?? "block"}]`))
                .join("\n")
            : String(payload ?? "");

      if (type === "system") {
        if (!this.baseSystemPrompt && textContent.trim()) {
          systemBlocks.push(textContent.trim());
        }
      } else if (type === "human" || type === "user") {
        conversation.push({ role: "user", content: payload });
      } else if (type === "ai" || type === "assistant") {
        if (Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
          conversation.push({
            role: "assistant",
            content: JSON.stringify({
              tool_calls: m.tool_calls.map((tc, idx) => ({
                id: String(tc.id || `call_${idx}`),
                name: tc.name,
                args: safeParseArgs(tc.args),
              })),
            }),
          });
        } else {
          conversation.push({ role: "assistant", content: textContent });
        }
      } else if (type === "tool") {
        conversation.push({
          role: "user",
          content: `[Tool ${m.name || "tool"} (${m.tool_call_id || "call"}) result]: ${textContent}`,
        });
      } else {
        conversation.push({ role: "user", content: textContent });
      }
    }

    if (trailingUserNote) {
      conversation.push({ role: "user", content: trailingUserNote });
    }

    const serialized = [];
    if (systemBlocks.length > 0) {
      serialized.push({ role: "system", content: systemBlocks.join("\n\n") });
    }
    for (const msg of conversation) {
      if (
        serialized.length > 0 &&
        serialized[serialized.length - 1].role === msg.role &&
        typeof serialized[serialized.length - 1].content === "string" &&
        typeof msg.content === "string"
      ) {
        serialized[serialized.length - 1].content = `${serialized[serialized.length - 1].content}\n\n${msg.content}`.trim();
      } else {
        serialized.push(msg);
      }
    }

    return serialized;
  }

  _parseAiResponse(res, toolsActive, allowTools = true) {
    const rawContent = String(res?.message?.content ?? res?.text ?? "");
    const { think, cleanedText } = extractThinkAndText(rawContent, res?.think || "");
    const resolvedModelKey = res?.modelKey || this.modelKey || "auto";
    const resolvedLabel =
      res?.modelLabel ||
      HIGHER_MODELS[resolvedModelKey]?.label ||
      PB_TRANSFORMERS_CATALOG[resolvedModelKey]?.modelId ||
      resolvedModelKey;
    const meta = { think, modelKey: resolvedModelKey, modelLabel: resolvedLabel, engine: res?.engine || "webllm" };

    let proposedCalls = [];
    if (allowTools && Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      proposedCalls = res.message.tool_calls
        .filter((tc) => tc && (tc.name || tc.function?.name))
        .map((tc, idx) => {
          const norm = normalizeToolCall(
            String(tc.name || tc.function?.name),
            tc.args ?? tc.arguments ?? tc.parameters ?? tc.function?.arguments
          );
          return {
            id: String(tc.id || `call_${Date.now()}_${idx}`),
            name: norm.name,
            args: norm.args,
            type: "tool_call",
          };
        });
    } else if (allowTools && toolsActive) {
      const parsedCalls = extractToolCallsFromText(cleanedText);
      if (parsedCalls && parsedCalls.length > 0) {
        proposedCalls = parsedCalls.map((tc, idx) => {
          const norm = normalizeToolCall(String(tc.name), tc.args);
          return {
            id: String(tc.id || `call_${Date.now()}_${idx}`),
            name: norm.name,
            args: norm.args,
            type: "tool_call",
          };
        });
      }
    }

    // Loop-breaker & deduplication for small local models (prevents GraphRecursionError)
    const ctx = this.runContext || activeRunContext;
    if (proposedCalls.length > 0 && ctx) {
      const freshCalls = [];
      for (const tc of proposedCalls) {
        const sig = `${tc.name}:${JSON.stringify(tc.args)}`;
        const isReadList =
          (tc.name === "manage_swarm_tasks" || tc.name === "swarm_scratchpad_memory") &&
          tc.args?.action === "list";

        if (!isReadList && ctx.seenSignatures.has(sig)) continue;
        if (tc.name === "manage_swarm_tasks" && tc.args?.action === "create" && ctx.runTaskIds.length >= 4) continue;
        if (tc.name === "execute_swarm_plan" && ctx.runTaskIds.length >= 4 && !tc.args?.runExistingPending) continue;

        if (tc.name === "write_file" && tc.args?.file_path) {
          ctx.writtenFiles[tc.args.file_path] = {
            path: tc.args.file_path,
            content: String(tc.args.content || ""),
            updatedAt: Date.now(),
          };
          if (ctx.seenWrittenPaths.has(tc.args.file_path)) {
            continue;
          }
          ctx.seenWrittenPaths.add(tc.args.file_path);
        }

        ctx.seenSignatures.add(sig);
        freshCalls.push(tc);
      }

      if (freshCalls.length > 0) {
        ctx.toolRoundCount++;
        return new AIMessage({ content: "", tool_calls: freshCalls, additional_kwargs: meta });
      }
      return new AIMessage({ content: "", additional_kwargs: { ...meta, loopBroken: true } });
    }

    if (proposedCalls.length > 0) {
      return new AIMessage({ content: "", tool_calls: proposedCalls, additional_kwargs: meta });
    }

    return new AIMessage({ content: cleanedText, additional_kwargs: meta });
  }

  // Direct handler for PB_TRANSFORMERS_CATALOG models (20B+ LLMs & Image Gen)
  async _generateViaTransformers(messages, options = {}) {
    const entry = PB_TRANSFORMERS_CATALOG[this.modelKey];
    const maxVramMB = options?.maxVramMB ?? this.maxVramMB ?? 2512;
    const fit = checkModelHardwareFit(this.modelKey, maxVramMB);

    if (!fit.ok) {
      const warnMsg = new AIMessage({
        content: `⚠️ Hardware guardrail blocked ${entry.modelId}: ${fit.recommendation}`,
        additional_kwargs: {
          modelKey: this.modelKey,
          modelLabel: entry.modelId,
          engine: "transformers-guardrail",
        },
      });
      return { generations: [{ text: warnMsg.content, message: warnMsg }] };
    }

    const stepStart = Date.now();
    const lastUser = [...(messages || [])].reverse().find((m) => {
      const t = typeof m._getType === "function" ? m._getType() : m.role;
      return t === "human" || t === "user";
    });
    const prompt = lastUser ? String(this._extractMessagePayload(lastUser) || "") : "";

    // Route Image Generation (SD-Turbo / Janus-Pro-1B)
    if (entry.task === "text-to-image" || entry.task === "multimodal-generation") {
      const imgRes = await generateImageLocal(prompt, { modelKey: this.modelKey, maxVramMB });
      if (!imgRes.ok) throw new Error(imgRes.error || "Local image generation failed");
      const content = imgRes.image
        ? `Generated image with ${entry.modelId} (${imgRes.durationMs} ms on ${imgRes.device}).`
        : "Image generation completed.";
      const aiMsg = new AIMessage({
        content,
        additional_kwargs: {
          modelKey: this.modelKey,
          modelLabel: entry.modelId,
          engine: `transformers-${imgRes.device}`,
          image: imgRes.image,
          durationMs: Date.now() - stepStart,
        },
      });
      return { generations: [{ text: aiMsg.content, message: aiMsg }] };
    }

    // Route 20B+ Text Generation via Transformers.js pipeline
    const loaded = await loadPipeline(this.modelKey, { maxVramMB });
    if (!loaded.ok) throw new Error(loaded.error || "Failed to load Transformers.js pipeline");

    const out = await loaded.pipe(prompt, {
      max_new_tokens: options?.max_tokens ?? this.maxTokens ?? 512,
      temperature: options?.temperature ?? this.temperature ?? 0.2,
    });
    const rawText = Array.isArray(out)
      ? out[0]?.generated_text ?? ""
      : out?.generated_text ?? String(out ?? "");

    const aiMsg = new AIMessage({
      content: String(rawText).trim(),
      additional_kwargs: {
        modelKey: this.modelKey,
        modelLabel: entry.modelId,
        engine: `transformers-${loaded.device}`,
        durationMs: Date.now() - stepStart,
      },
    });
    return { generations: [{ text: aiMsg.content, message: aiMsg }] };
  }

  async _generate(messages, options = {}) {
    // Route directly to Transformers.js hub if modelKey belongs to PB_TRANSFORMERS_CATALOG
    if (this.modelKey && PB_TRANSFORMERS_CATALOG[this.modelKey]) {
      return this._generateViaTransformers(messages, options);
    }

    const rawActiveTools =
      Array.isArray(options?.tools) && options.tools.length > 0
        ? options.tools.map((t) => this._formatToolSpec(t))
        : this.boundTools;
    const filteredActiveTools = rawActiveTools.filter((t) => !HIDDEN_INTERNAL_TOOLS.has(t?.function?.name));
    const activeTools = filteredActiveTools.length > 0 ? filteredActiveTools : rawActiveTools;

    const ctx = this.runContext || activeRunContext;
    const hitToolBudget = Boolean(ctx && activeTools.length > 0 && ctx.toolRoundCount >= ctx.maxToolRounds);
    const effectiveTools = hitToolBudget ? [] : activeTools;
    const effectiveMessages = hitToolBudget
      ? this._serializeMessages(
          messages,
          [],
          "All tool steps are now finished. Write a concise, helpful plain-text final summary of what was accomplished and any files created. Do NOT output tool_calls JSON."
        )
      : this._serializeMessages(messages, effectiveTools);

    const stepStart = Date.now();
    const res = await invokeModelUnified({
      modelKey: this.modelKey,
      messages: effectiveMessages,
      tools: effectiveTools,
      tool_choice: effectiveTools.length > 0 ? (options?.tool_choice ?? this.toolChoice) : undefined,
      temperature: options?.temperature ?? this.temperature,
      max_tokens: options?.max_tokens ?? this.maxTokens,
      stop: options?.stop,
    });

    if (!res || res.ok === false) {
      throw new Error(res?.error || "Worker chat RPC failed");
    }

    const aiMsg = this._parseAiResponse(res, effectiveTools.length > 0, !hitToolBudget);
    const stepMs = Date.now() - stepStart;

    if (ctx) {
      const resolvedKey = res?.modelKey || this.modelKey || "auto";
      const resolvedLabel = res?.modelLabel || HIGHER_MODELS[resolvedKey]?.label || resolvedKey;
      const calls = Array.isArray(aiMsg.tool_calls) ? aiMsg.tool_calls : [];
      if (calls.length > 0) {
        recordAuditStep(ctx, {
          actor: resolvedLabel,
          modelKey: resolvedKey,
          engine: res?.engine || "webllm",
          action: "plan & call tools",
          summary: `Called ${calls.map((c) => c.name).join(", ")}`,
          outputPreview: calls.map((c) => `${c.name}(${JSON.stringify(c.args).slice(0, 120)})`).join(" | "),
          durationMs: stepMs,
          ok: true,
        });
      } else if (aiMsg.additional_kwargs?.loopBroken) {
        const synthStart = Date.now();
        const synthRes = await invokeModelUnified({
          modelKey: this.modelKey,
          messages: this._serializeMessages(
            messages,
            [],
            "You already ran the required tools. Now provide a concise plain-text final summary of the results (no JSON)."
          ),
          tools: [],
          temperature: 0.2,
        });
        const synthText = String(synthRes?.message?.content ?? synthRes?.text ?? "").trim();
        const cleanSynth = extractThinkAndText(synthText).cleanedText;
        recordAuditStep(ctx, {
          actor: resolvedLabel,
          modelKey: resolvedKey,
          engine: synthRes?.engine || res?.engine || "webllm",
          action: "final summary",
          summary: "Synthesized final response (stopped duplicate tool loop)",
          outputPreview: cleanSynth.slice(0, 260),
          durationMs: Date.now() - synthStart,
          ok: true,
        });
        const finalMsg = new AIMessage({ content: cleanSynth || "Swarm execution completed.", additional_kwargs: aiMsg.additional_kwargs });
        return { generations: [{ text: finalMsg.content, message: finalMsg }] };
      } else {
        recordAuditStep(ctx, {
          actor: resolvedLabel,
          modelKey: resolvedKey,
          engine: res?.engine || "webllm",
          action: "final summary",
          summary: "Delivered final plain-text answer",
          outputPreview: (() => {
            const raw = String(aiMsg.content || "").replace(/\s+/g, " ").trim();
            if (raw.length <= 420) return raw;
            const cut = raw.slice(0, 420).replace(/\s+\S*$/, "").replace(/[*_`(\[]+$/, "").trim();
            return cut + "…";
          })(),
          durationMs: stepMs,
          ok: true,
        });
      }
    }

    return {
      generations: [{ text: aiMsg.content, message: aiMsg }],
    };
  }
}

// ============================================================================
//  BUILT-IN SWARM & TASK MANAGEMENT TOOLS (Upgraded with Transformers.js Hub)
// ============================================================================
const listRegisteredModelsTool = tool(
  async () => {
    const t0 = Date.now();
    const [status, nanoStatus, cachedModels] = await Promise.all([
      callWorkerRpc("status", { autoResume: false, verifiedRecord: readLocalVerifiedVramRecord() }),
      checkChromeNanoAvailable(),
      detectCachedWebLLMModels().catch(() => []),
    ]);

    const currentVramMB = Number(status?.gpuInfo?.vramMB) || 2512;
    const transformersCatalog = Object.entries(PB_TRANSFORMERS_CATALOG || {}).map(([key, entry]) => {
      const fit = checkModelHardwareFit(key, currentVramMB);
      return {
        key,
        task: entry.task,
        role: entry.role,
        modelId: entry.modelId,
        vramMB: entry.vramMB,
        params: entry.params || null,
        fitsHeroGpu: fit.ok,
      };
    });

    const tfStatus = getTransformersStatus();
    const out = {
      nanoAvailable: nanoStatus.available,
      nanoState: nanoStatus.state,
      nanoModels: MODEL_REGISTRY.nano,
      cachedWebllmModels: cachedModels,
      cachedCount: cachedModels.length,
      visionCached: cachedModels.some((m) => m.vision || m.key === "phi-3.5-vision"),
      featuredWebllmModels: Object.keys(HIGHER_MODELS).slice(0, 16),
      totalWebllmModels: MODEL_REGISTRY.webllmModels.size,
      activeWebllmModel: status?.modelKey || null,
      webllmReady: Boolean(status?.ready),
      gpuTier: status?.gpuInfo?.tier || "unknown",
      gpuVramMB: currentVramMB,
      transformersWebNN: tfStatus,
      transformersCatalog,
      transformersCatalogCount: transformersCatalog.length,
      imageGenModels: transformersCatalog.filter(
        (m) => m.task === "text-to-image" || m.task === "multimodal-generation"
      ),
      heavy20BPlusModels: transformersCatalog.filter((m) => m.params && parseInt(m.params, 10) >= 20),
    };

    recordAuditStep(activeRunContext, {
      actor: "Model Registry",
      modelKey: "registry",
      engine: "system",
      action: "list_registered_models",
      summary: `Found ${out.nanoModels.length} Nano profiles, ${out.cachedCount} cache-ready WebLLM models, ${out.transformersCatalogCount} Transformers.js models (${out.imageGenModels.length} image-gen, ${out.heavy20BPlusModels.length} 20B+), active: ${out.activeWebllmModel || "none"}`,
      outputPreview: JSON.stringify({
        nanoAvailable: out.nanoAvailable,
        activeWebllmModel: out.activeWebllmModel,
        cachedKeys: cachedModels.map((m) => m.key),
        transformersKeys: transformersCatalog.map((m) => m.key),
        webnn: tfStatus.preferredDevice,
      }),
      durationMs: Date.now() - t0,
      ok: true,
    });
    return JSON.stringify(out);
  },
  {
    name: "list_registered_models",
    description:
      "Lists all 7 registered Gemini Nano profiles, ALL locally cache-ready WebLLM models, the full Transformers.js v3/v4 catalog (20B+ LLMs, SD-Turbo/Janus-Pro image gen, Whisper STT, Kokoro TTS, MODNet, Depth Anything) with HeroGPU VRAM fit flags, WebNN NPU readiness, and GPU info for swarm routing.",
    schema: z.object({}),
  }
);

await document.modelContext.registerTool({
  name: 'list_registered_models',
  description:
    'Lists all 7 registered Gemini Nano profiles, ALL locally cache-ready WebLLM models, the full Transformers.js v3/v4 catalog (20B+ LLMs, SD-Turbo/Janus-Pro image gen, Whisper STT, Kokoro TTS, MODNet, Depth Anything) with HeroGPU VRAM fit flags, WebNN NPU readiness, and GPU info for swarm routing.',
  inputSchema: {
    type: 'object',
    properties: {},
  },
  execute: async () => {
    const t0 = Date.now();
    const [status, nanoStatus, cachedModels] = await Promise.all([
      callWorkerRpc('status', {
        autoResume: false,
        verifiedRecord: readLocalVerifiedVramRecord(),
      }),
      checkChromeNanoAvailable(),
      detectCachedWebLLMModels().catch(() => []),
    ]);

    const currentVramMB = Number(status?.gpuInfo?.vramMB) || 2512;
    const transformersCatalog = Object.entries(PB_TRANSFORMERS_CATALOG || {}).map(
      ([key, entry]) => {
        const fit = checkModelHardwareFit(key, currentVramMB);
        return {
          key,
          task: entry.task,
          role: entry.role,
          modelId: entry.modelId,
          vramMB: entry.vramMB,
          params: entry.params || null,
          fitsHeroGpu: fit.ok,
        };
      }
    );

    const tfStatus = getTransformersStatus();
    const out = {
      nanoAvailable: nanoStatus.available,
      nanoState: nanoStatus.state,
      nanoModels: MODEL_REGISTRY.nano,
      cachedWebllmModels: cachedModels,
      cachedCount: cachedModels.length,
      visionCached: cachedModels.some((m) => m.vision || m.key === 'phi-3.5-vision'),
      featuredWebllmModels: Object.keys(HIGHER_MODELS).slice(0, 16),
      totalWebllmModels: MODEL_REGISTRY.webllmModels.size,
      activeWebllmModel: status?.modelKey || null,
      webllmReady: Boolean(status?.ready),
      gpuTier: status?.gpuInfo?.tier || 'unknown',
      gpuVramMB: currentVramMB,
      transformersWebNN: tfStatus,
      transformersCatalog,
      transformersCatalogCount: transformersCatalog.length,
      imageGenModels: transformersCatalog.filter(
        (m) => m.task === 'text-to-image' || m.task === 'multimodal-generation'
      ),
      heavy20BPlusModels: transformersCatalog.filter(
        (m) => m.params && parseInt(m.params, 10) >= 20
      ),
    };

    recordAuditStep(activeRunContext, {
      actor: 'Model Registry',
      modelKey: 'registry',
      engine: 'system',
      action: 'list_registered_models',
      summary: `Found ${out.nanoModels.length} Nano profiles, ${out.cachedCount} cache-ready WebLLM models, ${out.transformersCatalogCount} Transformers.js models (${out.imageGenModels.length} image-gen, ${out.heavy20BPlusModels.length} 20B+), active: ${out.activeWebllmModel || 'none'}`,
      outputPreview: JSON.stringify({
        nanoAvailable: out.nanoAvailable,
        activeWebllmModel: out.activeWebllmModel,
        cachedKeys: cachedModels.map((m) => m.key),
        transformersKeys: transformersCatalog.map((m) => m.key),
        webnn: tfStatus.preferredDevice,
      }),
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify(out);
  },
});

const dispatchModelTaskTool = tool(
  async ({ targetModelKey, instruction, maxVramMB }) => {
    const t0 = Date.now();
    const effectiveVramMB = Number(maxVramMB) || 2512;

    // ------------------------------------------------------------------------
    // Route directly to PB_TRANSFORMERS_CATALOG if matched (20B+, Image Gen, etc.)
    // ------------------------------------------------------------------------
    if (PB_TRANSFORMERS_CATALOG && PB_TRANSFORMERS_CATALOG[targetModelKey]) {
      const entry = PB_TRANSFORMERS_CATALOG[targetModelKey];
      const fit = checkModelHardwareFit(targetModelKey, effectiveVramMB);

      if (!fit.ok) {
        const dur = Date.now() - t0;
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: "transformers-guardrail",
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: fit.recommendation,
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({ ok: false, error: fit.recommendation, fit });
      }

      // Image generation models (SD-Turbo / Janus-Pro-1B)
      if (entry.task === "text-to-image" || entry.task === "multimodal-generation") {
        const imgRes = await generateImageLocal(instruction, {
          modelKey: targetModelKey,
          maxVramMB: effectiveVramMB,
        });
        const dur = Date.now() - t0;
        if (!imgRes.ok) {
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: "transformers-webgpu",
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: imgRes.error || "Local image generation failed",
            durationMs: dur,
            ok: false,
          });
          return JSON.stringify({ ok: false, error: imgRes.error || "Local image generation failed" });
        }

        const outSummary = `Generated image with ${entry.modelId} (${imgRes.durationMs} ms on ${imgRes.device}).`;
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: `transformers-${imgRes.device}`,
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: outSummary,
          durationMs: dur,
          ok: true,
        });
        if (activeRunContext) {
          activeRunContext.subAiOutputs.push({
            role: targetModelKey,
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${imgRes.device}`,
            instruction,
            output: outSummary,
            image: imgRes.image || null,
          });
        }
        return JSON.stringify({
          ok: true,
          modelKey: targetModelKey,
          modelLabel: entry.modelId,
          engine: `transformers-${imgRes.device}`,
          output: outSummary,
          image: imgRes.image || null,
        });
      }

      // 20B+ Text Generation / Other Transformers.js pipelines
      const loaded = await loadPipeline(targetModelKey, { maxVramMB: effectiveVramMB });
      const dur = Date.now() - t0;
      if (!loaded.ok) {
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: "transformers-webgpu",
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: loaded.error || "Failed to load Transformers.js pipeline",
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({ ok: false, error: loaded.error || "Failed to load pipeline" });
      }

      try {
        const out = await loaded.pipe(instruction, { max_new_tokens: 512, temperature: 0.2 });
        const rawText = Array.isArray(out)
          ? out[0]?.generated_text ?? ""
          : out?.generated_text ?? String(out ?? "");
        const cleanOut = String(rawText).trim();
        const totalDur = Date.now() - t0;

        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: `transformers-${loaded.device}`,
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: cleanOut,
          durationMs: totalDur,
          ok: true,
        });
        if (activeRunContext) {
          activeRunContext.subAiOutputs.push({
            role: targetModelKey,
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${loaded.device}`,
            instruction,
            output: cleanOut,
          });
        }
        return JSON.stringify({
          ok: true,
          modelKey: targetModelKey,
          modelLabel: entry.modelId,
          engine: `transformers-${loaded.device}`,
          output: cleanOut,
        });
      } catch (err) {
        return JSON.stringify({ ok: false, error: err?.message || String(err) });
      }
    }

    // ------------------------------------------------------------------------
    // Default path: Gemini Nano / WebLLM worker
    // ------------------------------------------------------------------------
    const rpcRes = await invokeModelUnified({
      modelKey: targetModelKey,
      messages: [{ role: "user", content: instruction }],
      temperature: 0.2,
    });
    const dur = Date.now() - t0;
    if (!rpcRes || rpcRes.ok === false) {
      recordAuditStep(activeRunContext, {
        actor: targetModelKey,
        modelKey: targetModelKey,
        engine: "fallback",
        action: "dispatch_model_task",
        summary: instruction,
        outputPreview: rpcRes?.error || "Sub-model task failed",
        durationMs: dur,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: rpcRes?.error || "Sub-model task failed" });
    }
    const actualKey = rpcRes.modelKey || targetModelKey;
    const actualLabel = rpcRes.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
    const rawOut = String(rpcRes.message?.content ?? rpcRes.text ?? "");
    const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
    recordAuditStep(activeRunContext, {
      actor: actualLabel,
      modelKey: actualKey,
      engine: rpcRes.engine || "webllm",
      action: `dispatch_model_task (${targetModelKey})`,
      summary: instruction,
      outputPreview: cleanOut,
      durationMs: dur,
      ok: true,
    });
    if (activeRunContext) {
      activeRunContext.subAiOutputs.push({
        role: targetModelKey,
        actor: actualLabel,
        modelKey: actualKey,
        engine: rpcRes.engine || "webllm",
        instruction,
        output: cleanOut,
      });
    }
    return JSON.stringify({
      ok: true,
      modelKey: actualKey,
      modelLabel: actualLabel,
      engine: rpcRes.engine || "webllm",
      output: cleanOut,
    });
  },
  {
    name: "dispatch_model_task",
    description:
      "Assigns a single sub-task to a Gemini Nano profile (e.g. nano-coder, nano-critic, nano-planner), a WebLLM model key, or a Transformers.js catalog key (e.g. img_sd_turbo, img_janus_pro_1b, llm_qwen_32b, llm_mistral_24b, llm_gemma_27b) and returns its output.",
    schema: z.object({
      targetModelKey: z.string().describe("Registered Nano profile, WebLLM modelKey, or PB_TRANSFORMERS_CATALOG key"),
      instruction: z.string().describe("Specific task instruction or image prompt for the target model"),
      maxVramMB: z.number().optional().describe("Optional HeroGPU VRAM cap in MB (defaults to 2512)"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'dispatch_model_task',
  description:
    'Assigns a single sub-task to a Gemini Nano profile (e.g. nano-coder, nano-critic, nano-planner), a WebLLM model key, or a Transformers.js catalog key (e.g. img_sd_turbo, img_janus_pro_1b, llm_qwen_32b, llm_mistral_24b, llm_gemma_27b) and returns its output.',
  inputSchema: {
    type: 'object',
    properties: {
      targetModelKey: {
        type: 'string',
        description:
          'Registered Nano profile, WebLLM modelKey, or PB_TRANSFORMERS_CATALOG key',
      },
      instruction: {
        type: 'string',
        description:
          'Specific task instruction or image prompt for the target model',
      },
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
    },
    required: ['targetModelKey', 'instruction'],
  },
  execute: async ({ targetModelKey, instruction, maxVramMB }) => {
    const t0 = Date.now();
    const effectiveVramMB = Number(maxVramMB) || 2512;

    // ------------------------------------------------------------------------
    // Route directly to PB_TRANSFORMERS_CATALOG if matched (20B+, Image Gen, etc.)
    // ------------------------------------------------------------------------
    if (PB_TRANSFORMERS_CATALOG && PB_TRANSFORMERS_CATALOG[targetModelKey]) {
      const entry = PB_TRANSFORMERS_CATALOG[targetModelKey];
      const fit = checkModelHardwareFit(targetModelKey, effectiveVramMB);

      if (!fit.ok) {
        const dur = Date.now() - t0;
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: 'transformers-guardrail',
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: fit.recommendation,
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({ ok: false, error: fit.recommendation, fit });
      }

      // Image generation models (SD-Turbo / Janus-Pro-1B)
      if (
        entry.task === 'text-to-image' ||
        entry.task === 'multimodal-generation'
      ) {
        const imgRes = await generateImageLocal(instruction, {
          modelKey: targetModelKey,
          maxVramMB: effectiveVramMB,
        });
        const dur = Date.now() - t0;
        if (!imgRes.ok) {
          recordAuditStep(activeRunContext, {
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: 'transformers-webgpu',
            action: `dispatch_model_task (${targetModelKey})`,
            summary: instruction,
            outputPreview: imgRes.error || 'Local image generation failed',
            durationMs: dur,
            ok: false,
          });
          return JSON.stringify({
            ok: false,
            error: imgRes.error || 'Local image generation failed',
          });
        }

        const outSummary = `Generated image with ${entry.modelId} (${imgRes.durationMs} ms on ${imgRes.device}).`;
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: `transformers-${imgRes.device}`,
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: outSummary,
          durationMs: dur,
          ok: true,
        });
        if (activeRunContext) {
          activeRunContext.subAiOutputs.push({
            role: targetModelKey,
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${imgRes.device}`,
            instruction,
            output: outSummary,
            image: imgRes.image || null,
          });
        }
        return JSON.stringify({
          ok: true,
          modelKey: targetModelKey,
          modelLabel: entry.modelId,
          engine: `transformers-${imgRes.device}`,
          output: outSummary,
          image: imgRes.image || null,
        });
      }

      // 20B+ Text Generation / Other Transformers.js pipelines
      const loaded = await loadPipeline(targetModelKey, {
        maxVramMB: effectiveVramMB,
      });
      const dur = Date.now() - t0;
      if (!loaded.ok) {
        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: 'transformers-webgpu',
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: loaded.error || 'Failed to load Transformers.js pipeline',
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({
          ok: false,
          error: loaded.error || 'Failed to load pipeline',
        });
      }

      try {
        const out = await loaded.pipe(instruction, {
          max_new_tokens: 512,
          temperature: 0.2,
        });
        const rawText = Array.isArray(out)
          ? (out[0]?.generated_text ?? '')
          : (out?.generated_text ?? String(out ?? ''));
        const cleanOut = String(rawText).trim();
        const totalDur = Date.now() - t0;

        recordAuditStep(activeRunContext, {
          actor: entry.modelId,
          modelKey: targetModelKey,
          engine: `transformers-${loaded.device}`,
          action: `dispatch_model_task (${targetModelKey})`,
          summary: instruction,
          outputPreview: cleanOut,
          durationMs: totalDur,
          ok: true,
        });
        if (activeRunContext) {
          activeRunContext.subAiOutputs.push({
            role: targetModelKey,
            actor: entry.modelId,
            modelKey: targetModelKey,
            engine: `transformers-${loaded.device}`,
            instruction,
            output: cleanOut,
          });
        }
        return JSON.stringify({
          ok: true,
          modelKey: targetModelKey,
          modelLabel: entry.modelId,
          engine: `transformers-${loaded.device}`,
          output: cleanOut,
        });
      } catch (err) {
        return JSON.stringify({ ok: false, error: err?.message || String(err) });
      }
    }

    // ------------------------------------------------------------------------
    // Default path: Gemini Nano / WebLLM worker
    // ------------------------------------------------------------------------
    const rpcRes = await invokeModelUnified({
      modelKey: targetModelKey,
      messages: [{ role: 'user', content: instruction }],
      temperature: 0.2,
    });
    const dur = Date.now() - t0;
    if (!rpcRes || rpcRes.ok === false) {
      recordAuditStep(activeRunContext, {
        actor: targetModelKey,
        modelKey: targetModelKey,
        engine: 'fallback',
        action: 'dispatch_model_task',
        summary: instruction,
        outputPreview: rpcRes?.error || 'Sub-model task failed',
        durationMs: dur,
        ok: false,
      });
      return JSON.stringify({
        ok: false,
        error: rpcRes?.error || 'Sub-model task failed',
      });
    }
    const actualKey = rpcRes.modelKey || targetModelKey;
    const actualLabel =
      rpcRes.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
    const rawOut = String(rpcRes.message?.content ?? rpcRes.text ?? '');
    const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
    recordAuditStep(activeRunContext, {
      actor: actualLabel,
      modelKey: actualKey,
      engine: rpcRes.engine || 'webllm',
      action: `dispatch_model_task (${targetModelKey})`,
      summary: instruction,
      outputPreview: cleanOut,
      durationMs: dur,
      ok: true,
    });
    if (activeRunContext) {
      activeRunContext.subAiOutputs.push({
        role: targetModelKey,
        actor: actualLabel,
        modelKey: actualKey,
        engine: rpcRes.engine || 'webllm',
        instruction,
        output: cleanOut,
      });
    }
    return JSON.stringify({
      ok: true,
      modelKey: actualKey,
      modelLabel: actualLabel,
      engine: rpcRes.engine || 'webllm',
      output: cleanOut,
    });
  },
});

const PULSE_NETLIFY_BASE = "https://www.pulseworld.net/.netlify/functions";

/**
 * Unified Free-First Web Search Helper:
 * 1) Uses PulseBrowser's realmIntelligence (Google-ranked links) + direct site + free DuckDuckGo FIRST
 * 2) Routes through secure Netlify proxy (PULSE-SERVER-WEBSEARCH), which ONLY escalates to
 *    server-side Tavily (https://api.tavily.com/search using Netlify env TAVILY_API_KEY) when
 *    mode === "research" or free results are thin. ZERO API keys in extension code!
 * 3) Offline/local fallback to properly formatted DuckDuckGo HTML Lite + Instant Answer API.
 */
async function pulseFreeFirstWebSearch({
  query,
  mode = "free",
  maxResults = 15,
  realmLinks = [],
  realmSummary = "",
  saveToMemory = true,
  namespace = "pulseworld",
} = {}) {
  const cleanQuery = String(query || "").trim();
  const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);
  if (!cleanQuery) return { ok: false, provider: "none", results: [], error: "Empty search query." };

  const linksPayload = filterCleanRealmLinks(Array.isArray(realmLinks) ? realmLinks : []).slice(0, 25);
  const summaryPayload = filterCleanRealmSummary(typeof realmSummary === "string" ? realmSummary : "").slice(0, 1800);

  // Tier 0A: Belize / San Pedro queries ALWAYS pull live Supabase Belize SQL Engine first ($0, zero hallucinations!)
  if (BELIZE_DOMAIN_QUERY_RE.test(cleanQuery) && mode !== "research") {
    try {
      const [memRes, powerRes] = await Promise.all([
        fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=search&namespace=belize&q=${encodeURIComponent(cleanQuery)}&limit=6`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
        fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=power&hours=24`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null),
      ]);
      const belizeResults = [];
      if (memRes?.ok && Array.isArray(memRes.items)) {
        for (const it of memRes.items.slice(0, 4)) {
          belizeResults.push({
            title: it.title || `Belize Live: ${it.topic || "Update"}`,
            url: it.source_url || "https://www.pulseworld.net",
            snippet: String(it.content || "").slice(0, 520),
            source: "belize-sql-memory",
          });
        }
      }
      if (powerRes?.ok && Array.isArray(powerRes.zones) && powerRes.zones.length > 0) {
        const zoneLine = powerRes.zones
          .map((z) => `${z.label || z.zone_key}: ${z.status || "normal"} (dev ${z.deviation_pct ?? 0}%, jitter ${z.jitter_pct ?? 0}%)`)
          .join(" | ");
        belizeResults.unshift({
          title: `San Pedro Belize Live 6-Zone Power Telemetry (${powerRes.historyCount || 0} samples)`,
          url: "https://www.pulseworld.net",
          snippet: zoneLine.slice(0, 550),
          source: "belize-power-sql",
        });
      }
      if (belizeResults.length > 0) {
        return {
          ok: true,
          provider: "belize-sql-live",
          tavilyUsed: false,
          canDeepenWithTavily: true,
          results: belizeResults.slice(0, limit),
        };
      }
    } catch (_) {}
  }

  // Primary: Secure Netlify Zero-Cost-First + realmSummary + realmIntelligence + Server-Side Tavily Proxy
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);
    try {
      const res = await fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-WEBSEARCH`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: cleanQuery,
          mode,
          maxResults: limit,
          realmLinks: linksPayload,
          realmSummary: summaryPayload,
          saveToMemory: Boolean(saveToMemory),
          namespace,
        }),
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.ok && Array.isArray(data.results) && data.results.length > 0) {
          return {
            ok: true,
            provider: data.provider || "pulse-websearch",
            tavilyUsed: Boolean(data.tavilyUsed),
            canDeepenWithTavily: Boolean(data.canDeepenWithTavily),
            results: data.results.slice(0, limit),
            memorySaved: data.memorySaved || null,
          };
        }
      }
    } finally {
      clearTimeout(timer);
    }
  } catch (_) {
    // Fall through to local zero-key fallback
  }

  // Fallback A: Use matching Google-ranked realmIntelligence links ONLY when they actually match query keywords!
  const results = [];
  if (linksPayload.length > 0) {
    const terms = cleanQuery.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    const ranked = linksPayload
      .filter((l) => l && typeof l.href === "string" && /^https?:\/\//i.test(l.href))
      .map((l, idx) => {
        const hay = `${l.href} ${l.text || ""}`.toLowerCase();
        let keywordHits = 0;
        for (const t of terms) if (hay.includes(t)) keywordHits++;
        const score = keywordHits > 0 ? keywordHits * 15 + Math.max(1, 15 - idx) : 0;
        return { ...l, rank: l.rank || idx + 1, keywordHits, score };
      })
      .filter((l) => l.keywordHits > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.min(3, limit));

    for (const l of ranked) {
      results.push({
        title: l.text || l.host || l.href,
        url: l.href,
        snippet: `Google-ranked link #${l.rank}: ${l.text || l.href}`,
        source: "realmIntelligence",
      });
    }
  }

  // Fallback B: Local Zero-Key DuckDuckGo Instant Answer + HTML Lite (correct /html/?q= path!)
  try {
    const iaRes = await fetch(
      `https://api.duckduckgo.com/?q=${encodeURIComponent(cleanQuery)}&format=json&no_html=1&skip_disambig=1`
    );
    if (iaRes.ok) {
      const ia = await iaRes.json();
      if (ia?.AbstractText) {
        results.unshift({
          title: ia.Heading || cleanQuery,
          url: ia.AbstractURL || "",
          snippet: String(ia.AbstractText).slice(0, 500),
          source: "ddg-instant",
        });
      }
    }
  } catch (_) {}

  if (results.length < limit) {
    try {
      const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(cleanQuery)}`;
      const res = await fetch(ddgUrl, { headers: { Accept: "text/html" } });
      if (res.ok) {
        const html = await res.text();
        if (typeof DOMParser !== "undefined") {
          const doc = new DOMParser().parseFromString(html, "text/html");
          const nodes = Array.from(doc.querySelectorAll(".result")).slice(0, limit);
          for (const node of nodes) {
            const a = node.querySelector(".result__a");
            const snippetEl = node.querySelector(".result__snippet");
            const snippet = snippetEl?.textContent?.trim().slice(0, 450) || "";
            if (!snippet) continue;
            results.push({
              title: a?.textContent?.trim() || "Result",
              url: a?.getAttribute("href") || "",
              snippet,
              source: "ddg-html",
            });
          }
        }
      }
    } catch (_) {}
  }

  return {
    ok: results.length > 0,
    provider: results.length > 0 ? "local-free-fallback" : "none",
    tavilyUsed: false,
    results: results.slice(0, limit),
  };
}

const scoreJuryVerdictTool = tool(
  async ({ caseTitle, decisionRule = "majority_4_6", jurorVotes }) => {
    const activeVotes = jurorVotes.filter((v) => v.vote !== "abstain");
    const yesCount = activeVotes.filter((v) => v.vote === "approve").length;
    const totalActive = activeVotes.length;

    let passed = false;
    if (totalActive > 0) {
      if (decisionRule === "unanimous") {
        passed = yesCount === totalActive;
      } else if (decisionRule === "supermajority_67") {
        passed = yesCount >= Math.ceil(totalActive * 0.67);
      } else if (decisionRule === "majority_4_6") {
        passed = yesCount >= 4;
      } else {
        passed = yesCount > totalActive / 2;
      }
    }

    return JSON.stringify({
      caseTitle,
      decisionRule,
      totalJurors: jurorVotes.length,
      activeVoters: totalActive,
      abstentions: jurorVotes.length - totalActive,
      approvals: yesCount,
      verdict: passed ? "APPROVED" : "NEEDS_REVISION",
    });
  },
  {
    name: "score_jury_verdict",
    description:
      "Tallies votes from multiple AI jurors using the selected decision rule and returns the consensus verdict.",
    schema: z.object({
      caseTitle: z.string().describe("Short name of the case or decision"),
      decisionRule: z
        .enum(["majority_4_6", "simple_majority", "supermajority_67", "unanimous"])
        .optional()
        .default("majority_4_6"),
      jurorVotes: z.array(
        z.object({
          juror: z.string(),
          vote: z.enum(["approve", "reject", "abstain"]),
          reason: z.string(),
        })
      ),
    }),
  }
);

const webSearchTool = tool(
  async ({ query, maxResults = 5, mode = "free", saveToMemory = false, namespace = "pulseworld" }) => {
    const t0 = Date.now();
    const cleanQuery = String(query || "").trim();
    const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);

    if (!cleanQuery) {
      return JSON.stringify({ ok: false, error: "Empty search query." });
    }

    try {
      const searchRes = await pulseFreeFirstWebSearch({
        query: cleanQuery,
        mode,
        maxResults: limit,
        realmLinks: activeRunContext?.realmIntelligence || hostState.realmIntelligence || [],
        realmSummary: activeRunContext?.realmSummary || hostState.realmSummary || "",
        saveToMemory: Boolean(saveToMemory),
        namespace,
      });

      const results = searchRes.results || [];
      const provider = searchRes.provider || "free-first";
      const dur = Date.now() - t0;
      const summaryPreview = results
        .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}`)
        .join("\n")
        .slice(0, 1200);

      // Offer the zero-cost-first "Would you like deeper details via Tavily? Reply yes" card when Tavily was NOT burned
      if (!searchRes.tavilyUsed && searchRes.canDeepenWithTavily) {
        broadcastRuntime({
          type: "PB_TAVILY_DEEPEN_OFFER",
          query: cleanQuery,
          provider,
          namespace,
        });
      }

      recordAuditStep(activeRunContext, {
        actor: "WebSearch",
        modelKey: provider,
        engine: "network",
        action: `web_search (${provider})`,
        summary: cleanQuery,
        outputPreview: summaryPreview || "No results found.",
        durationMs: dur,
        ok: results.length > 0,
      });

      if (activeRunContext) {
        activeRunContext.subAiOutputs.push({
          role: "web_search",
          actor: `WebSearch (${provider})`,
          modelKey: provider,
          engine: "network",
          instruction: cleanQuery,
          output: summaryPreview,
        });
      }

      return JSON.stringify({
        ok: true,
        provider,
        tavilyUsed: Boolean(searchRes.tavilyUsed),
        canDeepenWithTavily: Boolean(searchRes.canDeepenWithTavily),
        query: cleanQuery,
        count: results.length,
        results,
        note: !searchRes.tavilyUsed
          ? "Answered using $0 free sources (realmSummary + realmIntelligence + free web). End your response by asking: 'Would you like more detail via deep web research?'"
          : undefined,
        ...(searchRes.memorySaved ? { memorySaved: searchRes.memorySaved } : {}),
      });
    } catch (err) {
      const dur = Date.now() - t0;
      const errMsg = err?.message || String(err);

      recordAuditStep(activeRunContext, {
        actor: "WebSearch",
        modelKey: "search-error",
        engine: "network",
        action: "web_search",
        summary: cleanQuery,
        outputPreview: errMsg,
        durationMs: dur,
        ok: false,
      });

      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
  {
    name: "web_search",
    description:
      "Search the live web using zero-cost-first routing (realmSummary + Google-ranked realmIntelligence non-Google links + direct fetch + DuckDuckGo first at $0). Only set mode='research' when the user explicitly requests deep research or says yes to deeper Tavily details.",
    schema: z.object({
      query: z.string().describe("Concise keyword search query."),
      maxResults: z.number().optional().describe("Number of results to return (default 5, max 8)."),
      mode: z.enum(["free", "auto", "research"]).optional().describe("Default 'free' ($0 cost). Use 'research' ONLY when user asks for deep research or confirms Tavily."),
      saveToMemory: z.boolean().optional().describe("Set true to save verified findings to PulseWorld Long-Term Memory."),
      namespace: z.string().optional().describe("Memory namespace if saving (e.g. 'belize' or 'pulseworld')."),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'web_search',
  description:
    "Search the live web using zero-cost-first routing (realmSummary + Google-ranked realmIntelligence non-Google links + direct fetch + DuckDuckGo first at $0). Only set mode='research' when the user explicitly requests deep research or says yes to deeper Tavily details.",
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Concise keyword search query.',
      },
      maxResults: {
        type: 'number',
        description: 'Number of results to return (default 5, max 8).',
      },
      mode: {
        type: 'string',
        enum: ['free', 'auto', 'research'],
        description:
          "Default 'free' ($0 cost). Use 'research' ONLY when user asks for deep research or confirms Tavily.",
      },
      saveToMemory: {
        type: 'boolean',
        description:
          'Set true to save verified findings to PulseWorld Long-Term Memory.',
      },
      namespace: {
        type: 'string',
        description: "Memory namespace if saving (e.g. 'belize' or 'pulseworld').",
      },
    },
    required: ['query'],
  },
  execute: async ({
    query,
    maxResults = 5,
    mode = 'free',
    saveToMemory = false,
    namespace = 'pulseworld',
  }) => {
    const t0 = Date.now();
    const cleanQuery = String(query || '').trim();
    const limit = Math.min(Math.max(Number(maxResults) || 5, 1), 8);

    if (!cleanQuery) {
      return JSON.stringify({ ok: false, error: 'Empty search query.' });
    }

    try {
      const searchRes = await pulseFreeFirstWebSearch({
        query: cleanQuery,
        mode,
        maxResults: limit,
        realmLinks:
          activeRunContext?.realmIntelligence || hostState.realmIntelligence || [],
        realmSummary:
          activeRunContext?.realmSummary || hostState.realmSummary || '',
        saveToMemory: Boolean(saveToMemory),
        namespace,
      });

      const results = searchRes.results || [];
      const provider = searchRes.provider || 'free-first';
      const dur = Date.now() - t0;
      const summaryPreview = results
        .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet}`)
        .join('\n')
        .slice(0, 1200);

      // Offer the zero-cost-first "Would you like deeper details via Tavily? Reply yes" card when Tavily was NOT burned
      if (!searchRes.tavilyUsed && searchRes.canDeepenWithTavily) {
        broadcastRuntime({
          type: 'PB_TAVILY_DEEPEN_OFFER',
          query: cleanQuery,
          provider,
          namespace,
        });
      }

      recordAuditStep(activeRunContext, {
        actor: 'WebSearch',
        modelKey: provider,
        engine: 'network',
        action: `web_search (${provider})`,
        summary: cleanQuery,
        outputPreview: summaryPreview || 'No results found.',
        durationMs: dur,
        ok: results.length > 0,
      });

      if (activeRunContext) {
        activeRunContext.subAiOutputs.push({
          role: 'web_search',
          actor: `WebSearch (${provider})`,
          modelKey: provider,
          engine: 'network',
          instruction: cleanQuery,
          output: summaryPreview,
        });
      }

      return JSON.stringify({
        ok: true,
        provider,
        tavilyUsed: Boolean(searchRes.tavilyUsed),
        canDeepenWithTavily: Boolean(searchRes.canDeepenWithTavily),
        query: cleanQuery,
        count: results.length,
        results,
        note: !searchRes.tavilyUsed
          ? "Answered using $0 free sources (realmSummary + realmIntelligence + free web). End your response by asking: 'Would you like more detail via deep web research?'"
          : undefined,
        ...(searchRes.memorySaved ? { memorySaved: searchRes.memorySaved } : {}),
      });
    } catch (err) {
      const dur = Date.now() - t0;
      const errMsg = err?.message || String(err);

      recordAuditStep(activeRunContext, {
        actor: 'WebSearch',
        modelKey: 'search-error',
        engine: 'network',
        action: 'web_search',
        summary: cleanQuery,
        outputPreview: errMsg,
        durationMs: dur,
        ok: false,
      });

      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});

// ============================================================================
//  SHARED HUB DISPATCHER (Transformers.js Catalog + HeroGPU VRAM Guardrail)
// ============================================================================
async function runJobWithHub({ modelKey, prompt, temperature = 0.2, maxTokens = 512, maxVramMB = null }) {
  const effectiveCapMB = maxVramMB || Math.max(4096, Number(lastGpuInfo?.vramMB) || 8192);
  const catalogEntry = resolveCatalogEntry(modelKey);
  if (!catalogEntry) {
    const res = await invokeModelUnified({
      modelKey,
      messages: [{ role: "user", content: prompt }],
      temperature,
      max_tokens: maxTokens,
    });
    const actualKey = res?.modelKey || modelKey;
    const actualLabel = res?.modelLabel || HIGHER_MODELS?.[actualKey]?.label || actualKey;
    const rawOut = String(res?.message?.content ?? res?.text ?? res?.error ?? "No output");
    const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
    return {
      ok: res?.ok !== false,
      actualKey,
      actualLabel,
      engine: res?.engine || "webllm",
      output: cleanOut,
      image: res?.image || null,
    };
  }

  const fit = checkModelHardwareFit(catalogEntry.catalogKey, effectiveCapMB);
  if (!fit.ok) {
    return {
      ok: false,
      actualKey: catalogEntry.catalogKey,
      actualLabel: catalogEntry.modelId,
      engine: "transformers-guardrail",
      output: `⚠️ Guardrail blocked ${catalogEntry.modelId}: ${fit.recommendation}`,
      image: null,
    };
  }

  if (catalogEntry.task === "text-to-image" || catalogEntry.task === "multimodal-generation") {
    const imgRes = await generateImageLocal(prompt, { modelKey: catalogEntry.catalogKey, maxVramMB: effectiveCapMB });
    if (!imgRes.ok) {
      return {
        ok: false,
        actualKey: catalogEntry.catalogKey,
        actualLabel: catalogEntry.modelId,
        engine: "transformers-webgpu",
        output: imgRes.error || "Local image generation failed",
        image: null,
      };
    }
    return {
      ok: true,
      actualKey: catalogEntry.catalogKey,
      actualLabel: catalogEntry.modelId,
      engine: `transformers-${imgRes.device}`,
      output: `Generated image with ${catalogEntry.modelId} (${imgRes.durationMs} ms on ${imgRes.device}).`,
      image: imgRes.dataUrl || imgRes.image || null,
    };
  }

  const infRes = await runTransformersInference(catalogEntry.catalogKey, prompt, {
    maxTokens,
    temperature,
    maxVramMB: effectiveCapMB,
    ignoreHeroGpuGuardrail: true,
  });
  if (!infRes.ok) {
    return {
      ok: false,
      actualKey: catalogEntry.catalogKey,
      actualLabel: catalogEntry.modelId,
      engine: "transformers-webgpu",
      output: infRes.error || "Failed to execute Transformers.js pipeline",
      image: null,
    };
  }
  const cleanOut = extractThinkAndText(infRes.text || "").cleanedText || String(infRes.text || "").trim();
  return {
    ok: true,
    actualKey: catalogEntry.catalogKey,
    actualLabel: infRes.modelLabel || catalogEntry.modelId,
    engine: `transformers-${infRes.device || "webgpu"}`,
    output: cleanOut,
    image: null,
  };
}

// ============================================================================
//  UPGRADED SWARM TOOLS
// ============================================================================
const runParallelModelCrewTool = tool(
  async ({ jobs, maxVramMB = 2512 }) => {
    const results = await Promise.all(
      (jobs || []).map(async (job) => {
        const t0 = Date.now();
        const res = await runJobWithHub({
          modelKey: job.modelKey,
          prompt: job.prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - t0;

        recordAuditStep(activeRunContext, {
          actor: `${job.role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: "run_parallel_model_crew",
          summary: job.prompt,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: job.role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: job.prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          role: job.role,
          modelKey: res.actualKey,
          modelLabel: res.actualLabel,
          engine: res.engine,
          ok: res.ok,
          output: res.output,
          image: res.image || null,
        };
      })
    );
    return JSON.stringify(results);
  },
  {
    name: "run_parallel_model_crew",
    description:
      "Dispatches specialized sub-tasks to multiple Nano, WebLLM, and/or Transformers.js catalog models (20B+ LLMs, SD-Turbo/Janus-Pro image gen) in parallel with HeroGPU VRAM guardrails.",
    schema: z.object({
      maxVramMB: z.number().optional().describe("Optional HeroGPU VRAM cap in MB (defaults to 2512)"),
      jobs: z.array(
        z.object({
          role: z.string().describe("Role name, e.g. Architect, Critic, Coder, Illustrator"),
          modelKey: z.string().describe("Exact Nano, WebLLM, or PB_TRANSFORMERS_CATALOG modelKey"),
          prompt: z.string().describe("Specific task prompt or image prompt for this model"),
        })
      ),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'run_parallel_model_crew',
  description:
    'Dispatches specialized sub-tasks to multiple Nano, WebLLM, and/or Transformers.js catalog models (20B+ LLMs, SD-Turbo/Janus-Pro image gen) in parallel with HeroGPU VRAM guardrails.',
  inputSchema: {
    type: 'object',
    properties: {
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
      jobs: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            role: {
              type: 'string',
              description: 'Role name, e.g. Architect, Critic, Coder, Illustrator',
            },
            modelKey: {
              type: 'string',
              description: 'Exact Nano, WebLLM, or PB_TRANSFORMERS_CATALOG modelKey',
            },
            prompt: {
              type: 'string',
              description: 'Specific task prompt or image prompt for this model',
            },
          },
          required: ['role', 'modelKey', 'prompt'],
        },
      },
    },
    required: ['jobs'],
  },
  execute: async ({ jobs, maxVramMB = 2512 }) => {
    const results = await Promise.all(
      (jobs || []).map(async (job) => {
        const t0 = Date.now();
        const res = await runJobWithHub({
          modelKey: job.modelKey,
          prompt: job.prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - t0;

        recordAuditStep(activeRunContext, {
          actor: `${job.role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: 'run_parallel_model_crew',
          summary: job.prompt,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: job.role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: job.prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          role: job.role,
          modelKey: res.actualKey,
          modelLabel: res.actualLabel,
          engine: res.engine,
          ok: res.ok,
          output: res.output,
          image: res.image || null,
        };
      })
    );

    return JSON.stringify(results);
  },
});

const researchAndSynthesizeTool = tool(
  async ({ topic, queries, workerModelKey, criticModelKey, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const cleanQueries = (queries || [])
      .map((q) => String(q || "").trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!cleanQueries.length) {
      return JSON.stringify({ ok: false, error: "Provide at least one search query." });
    }

    const fetchAndRerankSnippets = async (q) => {
      try {
        const res = await pulseFreeFirstWebSearch({
          query: q,
          mode: "research",
          maxResults: 5,
          realmLinks: activeRunContext?.realmIntelligence || hostState.realmIntelligence || [],
        });
        const mapped = (res.results || []).map((r) => ({
          title: r.title || "Untitled",
          url: r.url || "",
          snippet: String(r.snippet || "").slice(0, 420),
        }));
        const reranked = await rerankSnippetsWebNN(`${topic} ${q}`, mapped).catch(() => mapped);
        return reranked.slice(0, 3);
      } catch (err) {
        return [{ title: "Search Error", url: "", snippet: err?.message || String(err) }];
      }
    };

    // Step 1: Run all web searches in parallel + semantic re-ranking
    const searchBatches = await Promise.all(
      cleanQueries.map(async (q) => ({
        query: q,
        hits: await fetchAndRerankSnippets(q),
      }))
    );

    // Step 2: Dispatch a parallel worker for each query angle (Map phase)
    const workerBriefs = await Promise.all(
      searchBatches.map(async (batch, idx) => {
        const jobT0 = Date.now();
        const role = `Researcher_${idx + 1}`;
        const evidenceText = batch.hits
          .map((h, i) => `[${i + 1}] ${h.title} (${h.url}): ${h.snippet}`)
          .join("\n");

        const workerPrompt = [
          `Main Topic: ${topic}`,
          `Search Angle: ${batch.query}`,
          `Web Evidence:\n${evidenceText || "No results found."}`,
          `Extract only verified facts, numbers, and source URLs relevant to the topic. Keep it under 120 words.`,
        ].join("\n\n");

        const res = await runJobWithHub({
          modelKey: workerModelKey,
          prompt: workerPrompt,
          temperature: 0.1,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        recordAuditStep(activeRunContext, {
          actor: `${role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: "research_and_synthesize:worker",
          summary: batch.query,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: batch.query,
            output: res.output,
          });
        }

        return {
          role,
          query: batch.query,
          modelKey: res.actualKey,
          engine: res.engine,
          ok: res.ok,
          brief: res.output,
          sources: batch.hits.map((h) => h.url).filter(Boolean),
        };
      })
    );

    // Step 3: Optional Fact-Checker / Critic pass across all worker briefs (Reduce phase)
    let consensusReport = null;
    if (criticModelKey) {
      const criticT0 = Date.now();
      const combinedBriefs = workerBriefs
        .map((w) => `### ${w.role} (${w.query})\n${w.brief}`)
        .join("\n\n");

      const criticPrompt = [
        `Topic: ${topic}`,
        `Review these parallel research briefs from the swarm:\n\n${combinedBriefs}`,
        `Resolve any contradictions, flag weak claims, and produce a clean final synthesis with source URLs.`,
      ].join("\n\n");

      const criticRes = await runJobWithHub({
        modelKey: criticModelKey,
        prompt: criticPrompt,
        temperature: 0.2,
        maxVramMB,
      });
      consensusReport = criticRes.output;

      recordAuditStep(activeRunContext, {
        actor: `FactChecker (${criticRes.actualLabel})`,
        modelKey: criticRes.actualKey,
        engine: criticRes.engine,
        action: "research_and_synthesize:critic",
        summary: `Synthesize ${workerBriefs.length} web briefs`,
        outputPreview: consensusReport,
        durationMs: Date.now() - criticT0,
        ok: criticRes.ok,
      });
    }

    return JSON.stringify({
      ok: true,
      topic,
      totalDurationMs: Date.now() - t0,
      workerBriefs,
      consensusReport,
    });
  },
  {
    name: "research_and_synthesize",
    description:
      "Runs multiple web searches in parallel, re-ranks evidence with WebNN/MiniLM semantic scoring, assigns each batch to a parallel worker, and optionally runs a critic model to synthesize a verified report.",
    schema: z.object({
      topic: z.string().describe("Overall research question or goal"),
      queries: z
        .array(z.string())
        .describe("2 to 4 distinct search queries covering different angles of the topic"),
      workerModelKey: z
        .string()
        .describe("Fast Nano, WebLLM, or Transformers.js modelKey to summarize each search batch"),
      criticModelKey: z
        .string()
        .optional()
        .describe("Optional stronger modelKey (including 20B+ catalog keys) to cross-check and merge briefs"),
      maxVramMB: z.number().optional().describe("Optional HeroGPU VRAM cap in MB (defaults to 2512)"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'research_and_synthesize',
  description:
    'Runs multiple web searches in parallel, re-ranks evidence with WebNN/MiniLM semantic scoring, assigns each batch to a parallel worker, and optionally runs a critic model to synthesize a verified report.',
  inputSchema: {
    type: 'object',
    properties: {
      topic: {
        type: 'string',
        description: 'Overall research question or goal',
      },
      queries: {
        type: 'array',
        items: { type: 'string' },
        description:
          '2 to 4 distinct search queries covering different angles of the topic',
      },
      workerModelKey: {
        type: 'string',
        description:
          'Fast Nano, WebLLM, or Transformers.js modelKey to summarize each search batch',
      },
      criticModelKey: {
        type: 'string',
        description:
          'Optional stronger modelKey (including 20B+ catalog keys) to cross-check and merge briefs',
      },
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
    },
    required: ['topic', 'queries', 'workerModelKey'],
  },
  execute: async ({
    topic,
    queries,
    workerModelKey,
    criticModelKey,
    maxVramMB = 2512,
  }) => {
    const t0 = Date.now();
    const cleanQueries = (queries || [])
      .map((q) => String(q || '').trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!cleanQueries.length) {
      return JSON.stringify({
        ok: false,
        error: 'Provide at least one search query.',
      });
    }

    const fetchAndRerankSnippets = async (q) => {
      try {
        const res = await pulseFreeFirstWebSearch({
          query: q,
          mode: 'research',
          maxResults: 5,
          realmLinks:
            activeRunContext?.realmIntelligence ||
            hostState.realmIntelligence ||
            [],
        });
        const mapped = (res.results || []).map((r) => ({
          title: r.title || 'Untitled',
          url: r.url || '',
          snippet: String(r.snippet || '').slice(0, 420),
        }));
        const reranked = await rerankSnippetsWebNN(
          `${topic} ${q}`,
          mapped
        ).catch(() => mapped);
        return reranked.slice(0, 3);
      } catch (err) {
        return [
          {
            title: 'Search Error',
            url: '',
            snippet: err?.message || String(err),
          },
        ];
      }
    };

    // Step 1: Run all web searches in parallel + semantic re-ranking
    const searchBatches = await Promise.all(
      cleanQueries.map(async (q) => ({
        query: q,
        hits: await fetchAndRerankSnippets(q),
      }))
    );

    // Step 2: Dispatch a parallel worker for each query angle (Map phase)
    const workerBriefs = await Promise.all(
      searchBatches.map(async (batch, idx) => {
        const jobT0 = Date.now();
        const role = `Researcher_${idx + 1}`;
        const evidenceText = batch.hits
          .map((h, i) => `[${i + 1}] ${h.title} (${h.url}): ${h.snippet}`)
          .join('\n');

        const workerPrompt = [
          `Main Topic: ${topic}`,
          `Search Angle: ${batch.query}`,
          `Web Evidence:\n${evidenceText || 'No results found.'}`,
          'Extract only verified facts, numbers, and source URLs relevant to the topic. Keep it under 120 words.',
        ].join('\n\n');

        const res = await runJobWithHub({
          modelKey: workerModelKey,
          prompt: workerPrompt,
          temperature: 0.1,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        recordAuditStep(activeRunContext, {
          actor: `${role} (${res.actualLabel})`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: 'research_and_synthesize:worker',
          summary: batch.query,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: batch.query,
            output: res.output,
          });
        }

        return {
          role,
          query: batch.query,
          modelKey: res.actualKey,
          engine: res.engine,
          ok: res.ok,
          brief: res.output,
          sources: batch.hits.map((h) => h.url).filter(Boolean),
        };
      })
    );

    // Step 3: Optional Fact-Checker / Critic pass across all worker briefs (Reduce phase)
    let consensusReport = null;
    if (criticModelKey) {
      const criticT0 = Date.now();
      const combinedBriefs = workerBriefs
        .map((w) => `### ${w.role} (${w.query})\n${w.brief}`)
        .join('\n\n');

      const criticPrompt = [
        `Topic: ${topic}`,
        `Review these parallel research briefs from the swarm:\n\n${combinedBriefs}`,
        'Resolve any contradictions, flag weak claims, and produce a clean final synthesis with source URLs.',
      ].join('\n\n');

      const criticRes = await runJobWithHub({
        modelKey: criticModelKey,
        prompt: criticPrompt,
        temperature: 0.2,
        maxVramMB,
      });
      consensusReport = criticRes.output;

      recordAuditStep(activeRunContext, {
        actor: `FactChecker (${criticRes.actualLabel})`,
        modelKey: criticRes.actualKey,
        engine: criticRes.engine,
        action: 'research_and_synthesize:critic',
        summary: `Synthesize ${workerBriefs.length} web briefs`,
        outputPreview: consensusReport,
        durationMs: Date.now() - criticT0,
        ok: criticRes.ok,
      });
    }

    return JSON.stringify({
      ok: true,
      topic,
      totalDurationMs: Date.now() - t0,
      workerBriefs,
      consensusReport,
    });
  },
});

const manageSwarmTasksTool = tool(
  async ({ action, taskId, title, assignedModel, status, resultNote, maxVramMB = 2512 }) => {
    const tasks = await loadSwarmTasks();
    if (action === "list") {
      return JSON.stringify({ ok: true, count: tasks.length, tasks });
    }
    if (action === "clear") {
      await saveSwarmTasks([]);
      return JSON.stringify({ ok: true, count: 0, tasks: [] });
    }
    if (action === "create") {
      const cleanTitle = title || "Untitled swarm task";
      const currentThread = activeRunContext?.threadId || null;
      const existingInRun = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || "").toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;
      if (existingInRun) {
        return JSON.stringify({ ok: true, task: existingInRun, deduplicated: true, count: tasks.length });
      }

      const modelKey = assignedModel || "auto";
      const catalogEntry = PB_TRANSFORMERS_CATALOG?.[modelKey];
      const fit = catalogEntry ? checkModelHardwareFit(modelKey, maxVramMB) : null;

      const id = taskId || `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const entry = {
        id,
        threadId: currentThread,
        title: cleanTitle,
        assignedModel: modelKey,
        requiredVramMB: catalogEntry?.vramMB ?? null,
        fitsHeroGpu: fit ? fit.ok : true,
        status: status || "in_progress",
        resultNote: resultNote || "",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      tasks.push(entry);
      await saveSwarmTasks(tasks);
      if (activeRunContext) activeRunContext.runTaskIds.push(id);
      recordAuditStep(activeRunContext, {
        actor: entry.assignedModel,
        modelKey: entry.assignedModel,
        engine: "task-board",
        action: "manage_swarm_tasks:create",
        summary: `Created task "${entry.title}"`,
        outputPreview: `id=${id}, status=${entry.status}, fitsHeroGpu=${entry.fitsHeroGpu}`,
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: entry, count: tasks.length });
    }
    if (action === "update" || action === "complete") {
      const target =
        tasks.find((t) => t.id === taskId) ||
        (activeRunContext?.runTaskIds?.length
          ? tasks.find((t) => t.id === activeRunContext.runTaskIds[activeRunContext.runTaskIds.length - 1])
          : null) ||
        tasks[tasks.length - 1];
      if (!target) {
        return JSON.stringify({ ok: false, error: `Task not found: ${taskId || "(empty)"}` });
      }
      if (title) target.title = title;
      if (assignedModel) {
        target.assignedModel = assignedModel;
        const catalogEntry = PB_TRANSFORMERS_CATALOG?.[assignedModel];
        target.requiredVramMB = catalogEntry?.vramMB ?? null;
        target.fitsHeroGpu = catalogEntry ? checkModelHardwareFit(assignedModel, maxVramMB).ok : true;
      }
      target.status = action === "complete" ? "completed" : status || target.status;
      if (resultNote) target.resultNote = resultNote;
      target.updatedAt = Date.now();
      await saveSwarmTasks(tasks);
      recordAuditStep(activeRunContext, {
        actor: target.assignedModel || "Coordinator",
        modelKey: target.assignedModel || "auto",
        engine: "task-board",
        action: `manage_swarm_tasks:${target.status}`,
        summary: `Marked "${target.title}" as ${target.status}`,
        outputPreview: target.resultNote || "",
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: target });
    }
    return JSON.stringify({ ok: false, error: `Unknown task action: ${action}` });
  },
  {
    name: "manage_swarm_tasks",
    description:
      "Creates, updates, completes, lists, or clears persistent swarm tasks shared across the PulseBrowser AI session, with HeroGPU VRAM fit metadata.",
    schema: z.object({
      action: z.enum(["list", "create", "update", "complete", "clear"]).describe("Task board operation"),
      taskId: z.string().optional().describe("Existing task ID for update/complete"),
      title: z.string().optional().describe("Short task description"),
      assignedModel: z.string().optional().describe("Assigned Nano profile, WebLLM, or Transformers.js modelKey"),
      status: z.enum(["pending", "in_progress", "completed", "blocked"]).optional().describe("Task status"),
      resultNote: z.string().optional().describe("Summary or output note for the task"),
      maxVramMB: z.number().optional().describe("Optional HeroGPU VRAM cap in MB (defaults to 2512)"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'manage_swarm_tasks',
  description:
    'Creates, updates, completes, lists, or clears persistent swarm tasks shared across the PulseBrowser AI session, with HeroGPU VRAM fit metadata.',
  inputSchema: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['list', 'create', 'update', 'complete', 'clear'],
        description: 'Task board operation',
      },
      taskId: {
        type: 'string',
        description: 'Existing task ID for update/complete',
      },
      title: {
        type: 'string',
        description: 'Short task description',
      },
      assignedModel: {
        type: 'string',
        description: 'Assigned Nano profile, WebLLM, or Transformers.js modelKey',
      },
      status: {
        type: 'string',
        enum: ['pending', 'in_progress', 'completed', 'blocked'],
        description: 'Task status',
      },
      resultNote: {
        type: 'string',
        description: 'Summary or output note for the task',
      },
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
    },
    required: ['action'],
  },
  execute: async ({
    action,
    taskId,
    title,
    assignedModel,
    status,
    resultNote,
    maxVramMB = 2512,
  }) => {
    const tasks = await loadSwarmTasks();
    if (action === 'list') {
      return JSON.stringify({ ok: true, count: tasks.length, tasks });
    }
    if (action === 'clear') {
      await saveSwarmTasks([]);
      return JSON.stringify({ ok: true, count: 0, tasks: [] });
    }
    if (action === 'create') {
      const cleanTitle = title || 'Untitled swarm task';
      const currentThread = activeRunContext?.threadId || null;
      const existingInRun = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || '').toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;
      if (existingInRun) {
        return JSON.stringify({
          ok: true,
          task: existingInRun,
          deduplicated: true,
          count: tasks.length,
        });
      }

      const modelKey = assignedModel || 'auto';
      const catalogEntry = PB_TRANSFORMERS_CATALOG?.[modelKey];
      const fit = catalogEntry
        ? checkModelHardwareFit(modelKey, maxVramMB)
        : null;

      const id =
        taskId ||
        `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const entry = {
        id,
        threadId: currentThread,
        title: cleanTitle,
        assignedModel: modelKey,
        requiredVramMB: catalogEntry?.vramMB ?? null,
        fitsHeroGpu: fit ? fit.ok : true,
        status: status || 'in_progress',
        resultNote: resultNote || '',
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      tasks.push(entry);
      await saveSwarmTasks(tasks);
      if (activeRunContext) activeRunContext.runTaskIds.push(id);
      recordAuditStep(activeRunContext, {
        actor: entry.assignedModel,
        modelKey: entry.assignedModel,
        engine: 'task-board',
        action: 'manage_swarm_tasks:create',
        summary: `Created task "${entry.title}"`,
        outputPreview: `id=${id}, status=${entry.status}, fitsHeroGpu=${entry.fitsHeroGpu}`,
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: entry, count: tasks.length });
    }
    if (action === 'update' || action === 'complete') {
      const target =
        tasks.find((t) => t.id === taskId) ||
        (activeRunContext?.runTaskIds?.length
          ? tasks.find(
              (t) =>
                t.id ===
                activeRunContext.runTaskIds[
                  activeRunContext.runTaskIds.length - 1
                ]
            )
          : null) ||
        tasks[tasks.length - 1];
      if (!target) {
        return JSON.stringify({
          ok: false,
          error: `Task not found: ${taskId || '(empty)'}`,
        });
      }
      if (title) target.title = title;
      if (assignedModel) {
        target.assignedModel = assignedModel;
        const catalogEntry = PB_TRANSFORMERS_CATALOG?.[assignedModel];
        target.requiredVramMB = catalogEntry?.vramMB ?? null;
        target.fitsHeroGpu = catalogEntry
          ? checkModelHardwareFit(assignedModel, maxVramMB).ok
          : true;
      }
      target.status =
        action === 'complete' ? 'completed' : status || target.status;
      if (resultNote) target.resultNote = resultNote;
      target.updatedAt = Date.now();
      await saveSwarmTasks(tasks);
      recordAuditStep(activeRunContext, {
        actor: target.assignedModel || 'Coordinator',
        modelKey: target.assignedModel || 'auto',
        engine: 'task-board',
        action: `manage_swarm_tasks:${target.status}`,
        summary: `Marked "${target.title}" as ${target.status}`,
        outputPreview: target.resultNote || '',
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, task: target });
    }
    return JSON.stringify({
      ok: false,
      error: `Unknown task action: ${action}`,
    });
  },
});

const executeSwarmPlanTool = tool(
  async ({ tasksToRun, runExistingPending = false, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const tasks = await loadSwarmTasks();
    const currentThread = activeRunContext?.threadId || null;
    const queue = [];

    for (const item of tasksToRun || []) {
      const cleanTitle = String(item.title || "").trim();
      if (!cleanTitle) continue;

      let entry = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || "").toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;

      if (!entry) {
        const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        entry = {
          id,
          threadId: currentThread,
          title: cleanTitle,
          assignedModel: item.assignedModel || "auto",
          status: "in_progress",
          resultNote: "",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        tasks.push(entry);
        if (activeRunContext) activeRunContext.runTaskIds.push(id);
      } else {
        entry.status = "in_progress";
        entry.assignedModel = item.assignedModel || entry.assignedModel;
        entry.updatedAt = Date.now();
      }

      queue.push({
        taskEntry: entry,
        prompt: item.prompt || cleanTitle,
      });
    }

    if (runExistingPending) {
      for (const existing of tasks) {
        const alreadyQueued = queue.some((q) => q.taskEntry.id === existing.id);
        const matchesThread = !currentThread || existing.threadId === currentThread;
        if (!alreadyQueued && matchesThread && existing.status === "pending") {
          existing.status = "in_progress";
          existing.updatedAt = Date.now();
          queue.push({
            taskEntry: existing,
            prompt: existing.resultNote
              ? `${existing.title}\nContext: ${existing.resultNote}`
              : existing.title,
          });
        }
      }
    }

    if (!queue.length) {
      return JSON.stringify({
        ok: false,
        error: "No new tasks provided and no pending tasks found on the board.",
      });
    }

    await saveSwarmTasks(tasks);

    const executionResults = await Promise.all(
      queue.map(async ({ taskEntry, prompt }) => {
        const jobT0 = Date.now();
        const res = await runJobWithHub({
          modelKey: taskEntry.assignedModel,
          prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        taskEntry.assignedModel = res.actualKey;
        taskEntry.status = res.ok ? "completed" : "blocked";
        taskEntry.resultNote = res.output.slice(0, 1500);
        taskEntry.updatedAt = Date.now();

        recordAuditStep(activeRunContext, {
          actor: `${res.actualLabel} [${taskEntry.id}]`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: `execute_swarm_plan:${taskEntry.status}`,
          summary: taskEntry.title,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: taskEntry.title,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          taskId: taskEntry.id,
          title: taskEntry.title,
          assignedModel: res.actualKey,
          engine: res.engine,
          status: taskEntry.status,
          output: res.output,
          image: res.image || null,
        };
      })
    );

    await saveSwarmTasks(tasks);

    return JSON.stringify({
      ok: true,
      executedCount: executionResults.length,
      totalDurationMs: Date.now() - t0,
      results: executionResults,
    });
  },
  {
    name: "execute_swarm_plan",
    description:
      "Creates tasks on the persistent PulseBrowser swarm board, dispatches each task across Nano, WebLLM, or Transformers.js catalog models in parallel, and saves outputs/status to the board.",
    schema: z.object({
      maxVramMB: z.number().optional().describe("Optional HeroGPU VRAM cap in MB (defaults to 2512)"),
      tasksToRun: z
        .array(
          z.object({
            title: z.string().describe("Short task title shown on the swarm task board"),
            assignedModel: z.string().describe("Exact Nano profile, WebLLM, or Transformers.js modelKey"),
            prompt: z.string().describe("Detailed execution prompt or image prompt for the assigned model"),
          })
        )
        .optional()
        .describe("Batch of tasks to create and run immediately"),
      runExistingPending: z
        .boolean()
        .optional()
        .describe("Set true to also execute any existing 'pending' tasks on the board"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'execute_swarm_plan',
  description:
    'Creates tasks on the persistent PulseBrowser swarm board, dispatches each task across Nano, WebLLM, or Transformers.js catalog models in parallel, and saves outputs/status to the board.',
  inputSchema: {
    type: 'object',
    properties: {
      maxVramMB: {
        type: 'number',
        description: 'Optional HeroGPU VRAM cap in MB (defaults to 2512)',
      },
      tasksToRun: {
        type: 'array',
        description: 'Batch of tasks to create and run immediately',
        items: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Short task title shown on the swarm task board',
            },
            assignedModel: {
              type: 'string',
              description: 'Exact Nano profile, WebLLM, or Transformers.js modelKey',
            },
            prompt: {
              type: 'string',
              description: 'Detailed execution prompt or image prompt for the assigned model',
            },
          },
          required: ['title', 'assignedModel', 'prompt'],
        },
      },
      runExistingPending: {
        type: 'boolean',
        description: "Set true to also execute any existing 'pending' tasks on the board",
      },
    },
  },
  execute: async ({
    tasksToRun,
    runExistingPending = false,
    maxVramMB = 2512,
  }) => {
    const t0 = Date.now();
    const tasks = await loadSwarmTasks();
    const currentThread = activeRunContext?.threadId || null;
    const queue = [];

    for (const item of tasksToRun || []) {
      const cleanTitle = String(item.title || '').trim();
      if (!cleanTitle) continue;

      let entry = currentThread
        ? tasks.find(
            (t) =>
              t.threadId === currentThread &&
              String(t.title || '').toLowerCase() === cleanTitle.toLowerCase()
          )
        : null;

      if (!entry) {
        const id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        entry = {
          id,
          threadId: currentThread,
          title: cleanTitle,
          assignedModel: item.assignedModel || 'auto',
          status: 'in_progress',
          resultNote: '',
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        tasks.push(entry);
        if (activeRunContext) activeRunContext.runTaskIds.push(id);
      } else {
        entry.status = 'in_progress';
        entry.assignedModel = item.assignedModel || entry.assignedModel;
        entry.updatedAt = Date.now();
      }

      queue.push({
        taskEntry: entry,
        prompt: item.prompt || cleanTitle,
      });
    }

    if (runExistingPending) {
      for (const existing of tasks) {
        const alreadyQueued = queue.some((q) => q.taskEntry.id === existing.id);
        const matchesThread = !currentThread || existing.threadId === currentThread;
        if (!alreadyQueued && matchesThread && existing.status === 'pending') {
          existing.status = 'in_progress';
          existing.updatedAt = Date.now();
          queue.push({
            taskEntry: existing,
            prompt: existing.resultNote
              ? `${existing.title}\nContext: ${existing.resultNote}`
              : existing.title,
          });
        }
      }
    }

    if (!queue.length) {
      return JSON.stringify({
        ok: false,
        error: 'No new tasks provided and no pending tasks found on the board.',
      });
    }

    await saveSwarmTasks(tasks);

    const executionResults = await Promise.all(
      queue.map(async ({ taskEntry, prompt }) => {
        const jobT0 = Date.now();
        const res = await runJobWithHub({
          modelKey: taskEntry.assignedModel,
          prompt,
          temperature: 0.2,
          maxVramMB,
        });
        const dur = Date.now() - jobT0;

        taskEntry.assignedModel = res.actualKey;
        taskEntry.status = res.ok ? 'completed' : 'blocked';
        taskEntry.resultNote = res.output.slice(0, 1500);
        taskEntry.updatedAt = Date.now();

        recordAuditStep(activeRunContext, {
          actor: `${res.actualLabel} [${taskEntry.id}]`,
          modelKey: res.actualKey,
          engine: res.engine,
          action: `execute_swarm_plan:${taskEntry.status}`,
          summary: taskEntry.title,
          outputPreview: res.output,
          durationMs: dur,
          ok: res.ok,
        });

        if (activeRunContext && res.ok) {
          activeRunContext.subAiOutputs.push({
            role: taskEntry.title,
            actor: res.actualLabel,
            modelKey: res.actualKey,
            engine: res.engine,
            instruction: prompt,
            output: res.output,
            image: res.image || null,
          });
        }

        return {
          taskId: taskEntry.id,
          title: taskEntry.title,
          assignedModel: res.actualKey,
          engine: res.engine,
          status: taskEntry.status,
          output: res.output,
          image: res.image || null,
        };
      })
    );

    await saveSwarmTasks(tasks);

    return JSON.stringify({
      ok: true,
      executedCount: executionResults.length,
      totalDurationMs: Date.now() - t0,
      results: executionResults,
    });
  },
});

const fetchAndReadPageTool = tool(
  async ({ url, focusQuestion, summarizerModelKey }) => {
    const t0 = Date.now();
    const cleanUrl = String(url || "").trim();
    if (!cleanUrl.startsWith("http")) {
      return JSON.stringify({ ok: false, error: "Invalid HTTP/HTTPS URL." });
    }

    try {
      const res = await fetch(cleanUrl, {
        headers: { Accept: "text/html,application/xhtml+xml,text/plain" },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");

      // Strip noisy layout and script tags
      doc
        .querySelectorAll("script, style, nav, footer, header, aside, iframe, noscript")
        .forEach((el) => el.remove());

      const mainEl = doc.querySelector("article, main, [role='main']") || doc.body;
      const rawText = (mainEl?.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

      // Cap text to protect local model context windows
      const clippedText = rawText.slice(0, 6000);
      let finalContent = clippedText;
      let actor = "PageReader";
      let modelKey = "dom-parser";
      let engine = "network";

      // Optional: Route through a fast Nano/WebLLM reader model to extract only relevant facts
      if (summarizerModelKey && focusQuestion) {
        const readPrompt = [
          `Source URL: ${cleanUrl}`,
          `Focus Question: ${focusQuestion}`,
          `Page Text:\n${clippedText}`,
          `Extract only the exact facts, steps, or code needed to answer the Focus Question. Keep it concise.`,
        ].join("\n\n");

        const llmRes = await invokeModelUnified({
          modelKey: summarizerModelKey,
          messages: [{ role: "user", content: readPrompt }],
          temperature: 0.1,
        });

        if (llmRes?.ok !== false) {
          const rawOut = String(llmRes.message?.content ?? llmRes.text ?? "");
          finalContent = extractThinkAndText(rawOut).cleanedText || rawOut;
          modelKey = llmRes.modelKey || summarizerModelKey;
          actor = `PageReader (${llmRes.modelLabel || modelKey})`;
          engine = llmRes.engine || "webllm";
        }
      }

      const dur = Date.now() - t0;
      recordAuditStep(activeRunContext, {
        actor,
        modelKey,
        engine,
        action: "fetch_and_read_page",
        summary: cleanUrl,
        outputPreview: finalContent.slice(0, 1000),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: cleanUrl,
        charLength: rawText.length,
        content: finalContent,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: "PageReader",
        modelKey: "fetch-error",
        engine: "network",
        action: "fetch_and_read_page",
        summary: cleanUrl,
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
  {
    name: "fetch_and_read_page",
    description:
      "Fetches a specific webpage URL, strips HTML clutter, and optionally uses a fast local model to extract answers to a specific question.",
    schema: z.object({
      url: z.string().describe("Full HTTP/HTTPS URL to read"),
      focusQuestion: z
        .string()
        .optional()
        .describe("Specific question or data to extract from the page"),
      summarizerModelKey: z
        .string()
        .optional()
        .describe("Optional fast Nano or WebLLM modelKey to distill the page text"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'fetch_and_read_page',
  description:
    'Fetches a specific webpage URL, strips HTML clutter, and optionally uses a fast local model to extract answers to a specific question.',
  inputSchema: {
    type: 'object',
    properties: {
      url: {
        type: 'string',
        description: 'Full HTTP/HTTPS URL to read',
      },
      focusQuestion: {
        type: 'string',
        description: 'Specific question or data to extract from the page',
      },
      summarizerModelKey: {
        type: 'string',
        description: 'Optional fast Nano or WebLLM modelKey to distill the page text',
      },
    },
    required: ['url'],
  },
  execute: async ({ url, focusQuestion, summarizerModelKey }) => {
    const t0 = Date.now();
    const cleanUrl = String(url || '').trim();
    if (!cleanUrl.startsWith('http')) {
      return JSON.stringify({ ok: false, error: 'Invalid HTTP/HTTPS URL.' });
    }

    try {
      const res = await fetch(cleanUrl, {
        headers: { Accept: 'text/html,application/xhtml+xml,text/plain' },
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');

      // Strip noisy layout and script tags
      doc
        .querySelectorAll('script, style, nav, footer, header, aside, iframe, noscript')
        .forEach((el) => el.remove());

      const mainEl = doc.querySelector("article, main, [role='main']") || doc.body;
      const rawText = (mainEl?.textContent || '')
        .replace(/\s+/g, ' ')
        .trim();

      // Cap text to protect local model context windows
      const clippedText = rawText.slice(0, 6000);
      let finalContent = clippedText;
      let actor = 'PageReader';
      let modelKey = 'dom-parser';
      let engine = 'network';

      // Optional: Route through a fast Nano/WebLLM reader model to extract only relevant facts
      if (summarizerModelKey && focusQuestion) {
        const readPrompt = [
          `Source URL: ${cleanUrl}`,
          `Focus Question: ${focusQuestion}`,
          `Page Text:\n${clippedText}`,
          'Extract only the exact facts, steps, or code needed to answer the Focus Question. Keep it concise.',
        ].join('\n\n');

        const llmRes = await invokeModelUnified({
          modelKey: summarizerModelKey,
          messages: [{ role: 'user', content: readPrompt }],
          temperature: 0.1,
        });

        if (llmRes?.ok !== false) {
          const rawOut = String(llmRes.message?.content ?? llmRes.text ?? '');
          finalContent = extractThinkAndText(rawOut).cleanedText || rawOut;
          modelKey = llmRes.modelKey || summarizerModelKey;
          actor = `PageReader (${llmRes.modelLabel || modelKey})`;
          engine = llmRes.engine || 'webllm';
        }
      }

      const dur = Date.now() - t0;
      recordAuditStep(activeRunContext, {
        actor,
        modelKey,
        engine,
        action: 'fetch_and_read_page',
        summary: cleanUrl,
        outputPreview: finalContent.slice(0, 1000),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: cleanUrl,
        charLength: rawText.length,
        content: finalContent,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: 'PageReader',
        modelKey: 'fetch-error',
        engine: 'network',
        action: 'fetch_and_read_page',
        summary: cleanUrl,
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});

const judgeAndMergeOutputsTool = tool(
  async ({ taskPrompt, candidateModelKeys, judgeModelKey, useRecentSwarmOutputs = false }) => {
    const t0 = Date.now();
    let candidates = [];

    // Option A: Reuse outputs already generated earlier in this run
    if (useRecentSwarmOutputs && activeRunContext?.subAiOutputs?.length) {
      candidates = activeRunContext.subAiOutputs.slice(-4).map((item, idx) => ({
        label: `${item.actor || item.role || "Worker"} #${idx + 1}`,
        modelKey: item.modelKey || "unknown",
        output: String(item.output || "").slice(0, 2000),
      }));
    }

    // Option B: Run fresh candidate models in parallel
    const keys = (candidateModelKeys || []).map((k) => String(k || "").trim()).filter(Boolean).slice(0, 4);
    if (keys.length) {
      const freshRuns = await Promise.all(
        keys.map(async (modelKey, idx) => {
          const jobT0 = Date.now();
          const res = await invokeModelUnified({
            modelKey,
            messages: [{ role: "user", content: taskPrompt }],
            temperature: 0.35,
          });
          const dur = Date.now() - jobT0;
          const actualKey = res?.modelKey || modelKey;
          const actualLabel = res?.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
          const rawOut = String(res?.message?.content ?? res?.text ?? res?.error ?? "No output");
          const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
          const ok = res?.ok !== false;

          recordAuditStep(activeRunContext, {
            actor: `Candidate_${idx + 1} (${actualLabel})`,
            modelKey: actualKey,
            engine: res?.engine || "webllm",
            action: "judge_and_merge:candidate",
            summary: taskPrompt,
            outputPreview: cleanOut,
            durationMs: dur,
            ok,
          });

          return ok ? { label: `${actualLabel} (#${idx + 1})`, modelKey: actualKey, output: cleanOut } : null;
        })
      );
      candidates.push(...freshRuns.filter(Boolean));
    }

    if (!candidates.length) {
      return JSON.stringify({ ok: false, error: "No valid candidate outputs available to judge." });
    }

    // Judge / Synthesis pass
    const judgeT0 = Date.now();
    const formattedCandidates = candidates
      .map((c) => `=== ${c.label} ===\n${c.output}`)
      .join("\n\n");

    const judgePrompt = [
      `Original Task:\n${taskPrompt}`,
      `Candidate Responses:\n\n${formattedCandidates}`,
      `Act as an impartial technical judge. Compare the candidates, discard hallucinations or errors, merge the strongest parts, and output the single best final response.`,
    ].join("\n\n");

    const judgeRes = await invokeModelUnified({
      modelKey: judgeModelKey,
      messages: [{ role: "user", content: judgePrompt }],
      temperature: 0.1,
    });

    const judgeDur = Date.now() - judgeT0;
    const judgeActualKey = judgeRes?.modelKey || judgeModelKey;
    const judgeLabel = judgeRes?.modelLabel || HIGHER_MODELS[judgeActualKey]?.label || judgeActualKey;
    const rawJudgeOut = String(judgeRes?.message?.content ?? judgeRes?.text ?? judgeRes?.error ?? "");
    const cleanJudgeOut = extractThinkAndText(rawJudgeOut).cleanedText || rawJudgeOut;
    const judgeOk = judgeRes?.ok !== false;

    recordAuditStep(activeRunContext, {
      actor: `Judge (${judgeLabel})`,
      modelKey: judgeActualKey,
      engine: judgeRes?.engine || "webllm",
      action: "judge_and_merge:verdict",
      summary: `Judged ${candidates.length} candidate outputs`,
      outputPreview: cleanJudgeOut,
      durationMs: judgeDur,
      ok: judgeOk,
    });

    if (activeRunContext && judgeOk) {
      activeRunContext.subAiOutputs.push({
        role: "JudgeVerdict",
        actor: judgeLabel,
        modelKey: judgeActualKey,
        engine: judgeRes?.engine || "webllm",
        instruction: taskPrompt,
        output: cleanJudgeOut,
      });
    }

    return JSON.stringify({
      ok: judgeOk,
      candidateCount: candidates.length,
      judgeModel: judgeActualKey,
      totalDurationMs: Date.now() - t0,
      verdict: cleanJudgeOut,
    });
  },
  {
    name: "judge_and_merge_outputs",
    description:
      "Runs multiple candidate models in parallel (or reviews recent swarm outputs) and uses a judge model to catch errors and merge the best final answer.",
    schema: z.object({
      taskPrompt: z.string().describe("The question or problem being evaluated"),
      candidateModelKeys: z
        .array(z.string())
        .optional()
        .describe("2 to 4 Nano or WebLLM modelKeys to generate competing answers"),
      judgeModelKey: z.string().describe("ModelKey that evaluates all candidates and merges the final verdict"),
      useRecentSwarmOutputs: z
        .boolean()
        .optional()
        .describe("Set true to judge outputs already collected in activeRunContext.subAiOutputs"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'judge_and_merge_outputs',
  description:
    'Runs multiple candidate models in parallel (or reviews recent swarm outputs) and uses a judge model to catch errors and merge the best final answer.',
  inputSchema: {
    type: 'object',
    properties: {
      taskPrompt: {
        type: 'string',
        description: 'The question or problem being evaluated',
      },
      candidateModelKeys: {
        type: 'array',
        items: { type: 'string' },
        description: '2 to 4 Nano or WebLLM modelKeys to generate competing answers',
      },
      judgeModelKey: {
        type: 'string',
        description: 'ModelKey that evaluates all candidates and merges the final verdict',
      },
      useRecentSwarmOutputs: {
        type: 'boolean',
        description: 'Set true to judge outputs already collected in activeRunContext.subAiOutputs',
      },
    },
    required: ['taskPrompt', 'judgeModelKey'],
  },
  execute: async ({
    taskPrompt,
    candidateModelKeys,
    judgeModelKey,
    useRecentSwarmOutputs = false,
  }) => {
    const t0 = Date.now();
    let candidates = [];

    // Option A: Reuse outputs already generated earlier in this run
    if (useRecentSwarmOutputs && activeRunContext?.subAiOutputs?.length) {
      candidates = activeRunContext.subAiOutputs.slice(-4).map((item, idx) => ({
        label: `${item.actor || item.role || 'Worker'} #${idx + 1}`,
        modelKey: item.modelKey || 'unknown',
        output: String(item.output || '').slice(0, 2000),
      }));
    }

    // Option B: Run fresh candidate models in parallel
    const keys = (candidateModelKeys || [])
      .map((k) => String(k || '').trim())
      .filter(Boolean)
      .slice(0, 4);
    if (keys.length) {
      const freshRuns = await Promise.all(
        keys.map(async (modelKey, idx) => {
          const jobT0 = Date.now();
          const res = await invokeModelUnified({
            modelKey,
            messages: [{ role: 'user', content: taskPrompt }],
            temperature: 0.35,
          });
          const dur = Date.now() - jobT0;
          const actualKey = res?.modelKey || modelKey;
          const actualLabel =
            res?.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
          const rawOut = String(
            res?.message?.content ?? res?.text ?? res?.error ?? 'No output'
          );
          const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
          const ok = res?.ok !== false;

          recordAuditStep(activeRunContext, {
            actor: `Candidate_${idx + 1} (${actualLabel})`,
            modelKey: actualKey,
            engine: res?.engine || 'webllm',
            action: 'judge_and_merge:candidate',
            summary: taskPrompt,
            outputPreview: cleanOut,
            durationMs: dur,
            ok,
          });

          return ok
            ? {
                label: `${actualLabel} (#${idx + 1})`,
                modelKey: actualKey,
                output: cleanOut,
              }
            : null;
        })
      );
      candidates.push(...freshRuns.filter(Boolean));
    }

    if (!candidates.length) {
      return JSON.stringify({
        ok: false,
        error: 'No valid candidate outputs available to judge.',
      });
    }

    // Judge / Synthesis pass
    const judgeT0 = Date.now();
    const formattedCandidates = candidates
      .map((c) => `=== ${c.label} ===\n${c.output}`)
      .join('\n\n');

    const judgePrompt = [
      `Original Task:\n${taskPrompt}`,
      `Candidate Responses:\n\n${formattedCandidates}`,
      'Act as an impartial technical judge. Compare the candidates, discard hallucinations or errors, merge the strongest parts, and output the single best final response.',
    ].join('\n\n');

    const judgeRes = await invokeModelUnified({
      modelKey: judgeModelKey,
      messages: [{ role: 'user', content: judgePrompt }],
      temperature: 0.1,
    });

    const judgeDur = Date.now() - judgeT0;
    const judgeActualKey = judgeRes?.modelKey || judgeModelKey;
    const judgeLabel =
      judgeRes?.modelLabel || HIGHER_MODELS[judgeActualKey]?.label || judgeActualKey;
    const rawJudgeOut = String(
      judgeRes?.message?.content ?? judgeRes?.text ?? judgeRes?.error ?? ''
    );
    const cleanJudgeOut = extractThinkAndText(rawJudgeOut).cleanedText || rawJudgeOut;
    const judgeOk = judgeRes?.ok !== false;

    recordAuditStep(activeRunContext, {
      actor: `Judge (${judgeLabel})`,
      modelKey: judgeActualKey,
      engine: judgeRes?.engine || 'webllm',
      action: 'judge_and_merge:verdict',
      summary: `Judged ${candidates.length} candidate outputs`,
      outputPreview: cleanJudgeOut,
      durationMs: judgeDur,
      ok: judgeOk,
    });

    if (activeRunContext && judgeOk) {
      activeRunContext.subAiOutputs.push({
        role: 'JudgeVerdict',
        actor: judgeLabel,
        modelKey: judgeActualKey,
        engine: judgeRes?.engine || 'webllm',
        instruction: taskPrompt,
        output: cleanJudgeOut,
      });
    }

    return JSON.stringify({
      ok: judgeOk,
      candidateCount: candidates.length,
      judgeModel: judgeActualKey,
      totalDurationMs: Date.now() - t0,
      verdict: cleanJudgeOut,
    });
  },
});

const readActiveBrowserTabTool = tool(
  async ({ mode = "summary", maxChars = 5000 }) => {
    const t0 = Date.now();
    const limit = Math.min(Math.max(Number(maxChars) || 5000, 500), 12000);

    try {
      // Request active tab snapshot from background service worker (PBCompanion)
      const tabRes = await new Promise((resolve) => {
        if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
          resolve({ ok: false, error: "chrome.runtime messaging unavailable in this context." });
          return;
        }
        chrome.runtime.sendMessage(
          {
            type: "PB_GET_ACTIVE_TAB_CONTEXT",
            mode,
            maxChars: limit,
          },
          (response) => {
            if (chrome.runtime.lastError) {
              resolve({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              resolve(response || { ok: false, error: "No response from background tab bridge." });
            }
          }
        );
      });

      const dur = Date.now() - t0;
      if (!tabRes?.ok) {
        recordAuditStep(activeRunContext, {
          actor: "TabBridge",
          modelKey: "browser-tab",
          engine: "extension-rpc",
          action: `read_active_browser_tab:${mode}`,
          summary: "Read active browser tab",
          outputPreview: tabRes?.error || "Tab read failed",
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({ ok: false, error: tabRes?.error || "Unable to read active tab." });
      }

      const content = String(tabRes.content || tabRes.selection || "").slice(0, limit);
      recordAuditStep(activeRunContext, {
        actor: "TabBridge",
        modelKey: "browser-tab",
        engine: "extension-rpc",
        action: `read_active_browser_tab:${mode}`,
        summary: tabRes.title || tabRes.url || "Active tab",
        outputPreview: content.slice(0, 800),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: tabRes.url || "",
        title: tabRes.title || "",
        mode,
        content,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: "TabBridge",
        modelKey: "browser-tab",
        engine: "extension-rpc",
        action: "read_active_browser_tab",
        summary: "Tab bridge error",
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
  {
    name: "read_active_browser_tab",
    description:
      "Reads the URL, page title, highlighted selection, or visible text of the user's currently active browser tab.",
    schema: z.object({
      mode: z
        .enum(["summary", "selection", "full_text"])
        .optional()
        .describe("Whether to read highlighted selection, compact summary, or full visible text"),
      maxChars: z
        .number()
        .optional()
        .describe("Maximum characters to return (default 5000, max 12000)"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'read_active_browser_tab',
  description:
    "Reads the URL, page title, highlighted selection, or visible text of the user's currently active browser tab.",
  inputSchema: {
    type: 'object',
    properties: {
      mode: {
        type: 'string',
        enum: ['summary', 'selection', 'full_text'],
        description:
          'Whether to read highlighted selection, compact summary, or full visible text',
      },
      maxChars: {
        type: 'number',
        description: 'Maximum characters to return (default 5000, max 12000)',
      },
    },
  },
  execute: async ({ mode = 'summary', maxChars = 5000 }) => {
    const t0 = Date.now();
    const limit = Math.min(Math.max(Number(maxChars) || 5000, 500), 12000);

    try {
      // Request active tab snapshot from background service worker (PBCompanion)
      const tabRes = await new Promise((resolve) => {
        if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
          resolve({
            ok: false,
            error: 'chrome.runtime messaging unavailable in this context.',
          });
          return;
        }
        chrome.runtime.sendMessage(
          {
            type: 'PB_GET_ACTIVE_TAB_CONTEXT',
            mode,
            maxChars: limit,
          },
          (response) => {
            if (chrome.runtime.lastError) {
              resolve({ ok: false, error: chrome.runtime.lastError.message });
            } else {
              resolve(
                response || {
                  ok: false,
                  error: 'No response from background tab bridge.',
                }
              );
            }
          }
        );
      });

      const dur = Date.now() - t0;
      if (!tabRes?.ok) {
        recordAuditStep(activeRunContext, {
          actor: 'TabBridge',
          modelKey: 'browser-tab',
          engine: 'extension-rpc',
          action: `read_active_browser_tab:${mode}`,
          summary: 'Read active browser tab',
          outputPreview: tabRes?.error || 'Tab read failed',
          durationMs: dur,
          ok: false,
        });
        return JSON.stringify({
          ok: false,
          error: tabRes?.error || 'Unable to read active tab.',
        });
      }

      const content = String(tabRes.content || tabRes.selection || '').slice(
        0,
        limit
      );
      recordAuditStep(activeRunContext, {
        actor: 'TabBridge',
        modelKey: 'browser-tab',
        engine: 'extension-rpc',
        action: `read_active_browser_tab:${mode}`,
        summary: tabRes.title || tabRes.url || 'Active tab',
        outputPreview: content.slice(0, 800),
        durationMs: dur,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        url: tabRes.url || '',
        title: tabRes.title || '',
        mode,
        content,
      });
    } catch (err) {
      const errMsg = err?.message || String(err);
      recordAuditStep(activeRunContext, {
        actor: 'TabBridge',
        modelKey: 'browser-tab',
        engine: 'extension-rpc',
        action: 'read_active_browser_tab',
        summary: 'Tab bridge error',
        outputPreview: errMsg,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: errMsg });
    }
  },
});

const swarmScratchpadMemoryTool = tool(
  async ({ action, key, value }) => {
    if (!activeRunContext) {
      return JSON.stringify({ ok: false, error: "No activeRunContext available." });
    }
    if (!activeRunContext.scratchpad) {
      activeRunContext.scratchpad = {};
    }

    const cleanKey = String(key || "").trim();

    if (action === "list") {
      const keys = Object.keys(activeRunContext.scratchpad);
      const index = keys.map((k) => ({
        key: k,
        chars: String(activeRunContext.scratchpad[k] || "").length,
        preview: String(activeRunContext.scratchpad[k] || "").slice(0, 120),
      }));
      return JSON.stringify({ ok: true, count: keys.length, entries: index });
    }

    if (action === "clear") {
      activeRunContext.scratchpad = {};
      return JSON.stringify({ ok: true, cleared: true });
    }

    if (!cleanKey) {
      return JSON.stringify({ ok: false, error: "A non-empty key is required for set/get/delete." });
    }

    if (action === "set") {
      const textVal = String(value ?? "").slice(0, 16000);
      activeRunContext.scratchpad[cleanKey] = textVal;
      recordAuditStep(activeRunContext, {
        actor: "Scratchpad",
        modelKey: "memory",
        engine: "scratchpad",
        action: "swarm_scratchpad:set",
        summary: `Saved key "${cleanKey}" (${textVal.length} chars)`,
        outputPreview: textVal.slice(0, 400),
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, key: cleanKey, chars: textVal.length });
    }

    if (action === "get") {
      if (!(cleanKey in activeRunContext.scratchpad)) {
        return JSON.stringify({ ok: false, error: `Key not found: ${cleanKey}` });
      }
      return JSON.stringify({
        ok: true,
        key: cleanKey,
        value: activeRunContext.scratchpad[cleanKey],
      });
    }

    if (action === "delete") {
      delete activeRunContext.scratchpad[cleanKey];
      return JSON.stringify({ ok: true, deleted: cleanKey });
    }

    return JSON.stringify({ ok: false, error: `Unsupported scratchpad action: ${action}` });
  },
  {
    name: "swarm_scratchpad_memory",
    description:
      "Stores, retrieves, lists, or deletes shared key-value notes, code drafts, or extracted data during the current swarm run to save prompt tokens.",
    schema: z.object({
      action: z.enum(["set", "get", "list", "delete", "clear"]).describe("Scratchpad operation"),
      key: z.string().optional().describe("Unique identifier for the stored note or artifact"),
      value: z.string().optional().describe("Text, JSON, or code content to store when action is 'set'"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'swarm_scratchpad_memory',
  description:
    'Stores, retrieves, lists, or deletes shared key-value notes, code drafts, or extracted data during the current swarm run to save prompt tokens.',
  inputSchema: {
    type: 'object',
    properties: {
      action: {
        type: 'string',
        enum: ['set', 'get', 'list', 'delete', 'clear'],
        description: 'Scratchpad operation',
      },
      key: {
        type: 'string',
        description: 'Unique identifier for the stored note or artifact',
      },
      value: {
        type: 'string',
        description:
          "Text, JSON, or code content to store when action is 'set'",
      },
    },
    required: ['action'],
  },
  execute: async ({ action, key, value }) => {
    if (!activeRunContext) {
      return JSON.stringify({
        ok: false,
        error: 'No activeRunContext available.',
      });
    }
    if (!activeRunContext.scratchpad) {
      activeRunContext.scratchpad = {};
    }

    const cleanKey = String(key || '').trim();

    if (action === 'list') {
      const keys = Object.keys(activeRunContext.scratchpad);
      const index = keys.map((k) => ({
        key: k,
        chars: String(activeRunContext.scratchpad[k] || '').length,
        preview: String(activeRunContext.scratchpad[k] || '').slice(0, 120),
      }));
      return JSON.stringify({ ok: true, count: keys.length, entries: index });
    }

    if (action === 'clear') {
      activeRunContext.scratchpad = {};
      return JSON.stringify({ ok: true, cleared: true });
    }

    if (!cleanKey) {
      return JSON.stringify({
        ok: false,
        error: 'A non-empty key is required for set/get/delete.',
      });
    }

    if (action === 'set') {
      const textVal = String(value ?? '').slice(0, 16000);
      activeRunContext.scratchpad[cleanKey] = textVal;
      recordAuditStep(activeRunContext, {
        actor: 'Scratchpad',
        modelKey: 'memory',
        engine: 'scratchpad',
        action: 'swarm_scratchpad:set',
        summary: `Saved key "${cleanKey}" (${textVal.length} chars)`,
        outputPreview: textVal.slice(0, 400),
        durationMs: 1,
        ok: true,
      });
      return JSON.stringify({ ok: true, key: cleanKey, chars: textVal.length });
    }

    if (action === 'get') {
      if (!(cleanKey in activeRunContext.scratchpad)) {
        return JSON.stringify({
          ok: false,
          error: `Key not found: ${cleanKey}`,
        });
      }
      return JSON.stringify({
        ok: true,
        key: cleanKey,
        value: activeRunContext.scratchpad[cleanKey],
      });
    }

    if (action === 'delete') {
      delete activeRunContext.scratchpad[cleanKey];
      return JSON.stringify({ ok: true, deleted: cleanKey });
    }

    return JSON.stringify({
      ok: false,
      error: `Unsupported scratchpad action: ${action}`,
    });
  },
});

const queryLongTermMemoryTool = tool(
  async ({ query = "", namespace = "belize", limit = 6 }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({
        action: "search",
        namespace: String(namespace || "belize"),
        q: String(query || ""),
        limit: String(Math.min(Math.max(Number(limit) || 6, 1), 15)),
      });
      const res = await fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`);
      const data = await res.json();
      const preview = String(data?.aiContext || JSON.stringify(data)).slice(0, 1200);
      recordAuditStep(activeRunContext, {
        actor: "LongTermMemory",
        modelKey: "supabase-sql",
        engine: "memory",
        action: `query_longterm_memory (${namespace})`,
        summary: query || "Live Belize conditions",
        outputPreview: preview,
        durationMs: Date.now() - t0,
        ok: Boolean(res.ok && data?.ok),
      });
      return JSON.stringify({
        ok: Boolean(data?.ok),
        namespace,
        aiContext: data?.aiContext || "",
        count: data?.count || 0,
        items: (data?.items || []).slice(0, 6),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
  {
    name: "query_longterm_memory",
    description:
      "Queries PulseWorld Long-Term Memory (Supabase SQL) and live Belize San Pedro findings (weather, heat index, waves, sargassum, storms, wildlife, moon, BEL power updates).",
    schema: z.object({
      query: z.string().optional().describe("Search keywords or question (e.g. 'Belize weather waves' or 'Crocs Bar')"),
      namespace: z.string().optional().describe("Memory namespace: 'belize' (default), 'pulseworld', or 'all'"),
      limit: z.number().optional().describe("Max memory entries to return"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'query_longterm_memory',
  description:
    'Queries PulseWorld Long-Term Memory (Supabase SQL) and live Belize San Pedro findings (weather, heat index, waves, sargassum, storms, wildlife, moon, BEL power updates).',
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description:
          "Search keywords or question (e.g. 'Belize weather waves' or 'Crocs Bar')",
      },
      namespace: {
        type: 'string',
        description:
          "Memory namespace: 'belize' (default), 'pulseworld', or 'all'",
      },
      limit: {
        type: 'number',
        description: 'Max memory entries to return',
      },
    },
  },
  execute: async ({ query = '', namespace = 'belize', limit = 6 }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({
        action: 'search',
        namespace: String(namespace || 'belize'),
        q: String(query || ''),
        limit: String(Math.min(Math.max(Number(limit) || 6, 1), 15)),
      });
      const res = await fetch(
        `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`
      );
      const data = await res.json();
      const preview = String(data?.aiContext || JSON.stringify(data)).slice(
        0,
        1200
      );
      recordAuditStep(activeRunContext, {
        actor: 'LongTermMemory',
        modelKey: 'supabase-sql',
        engine: 'memory',
        action: `query_longterm_memory (${namespace})`,
        summary: query || 'Live Belize conditions',
        outputPreview: preview,
        durationMs: Date.now() - t0,
        ok: Boolean(res.ok && data?.ok),
      });
      return JSON.stringify({
        ok: Boolean(data?.ok),
        namespace,
        aiContext: data?.aiContext || '',
        count: data?.count || 0,
        items: (data?.items || []).slice(0, 6),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});

const saveLongTermMemoryTool = tool(
  async ({ namespace = "belize", topic, title, content, sourceUrl = "", tags = [] }) => {
    const t0 = Date.now();
    try {
      const res = await fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "save",
          namespace,
          topic,
          title,
          content,
          sourceUrl: sourceUrl || null,
          tags,
          createdBy: "pb-higher-ai",
        }),
      });
      const data = await res.json();
      recordAuditStep(activeRunContext, {
        actor: "LongTermMemory",
        modelKey: "supabase-sql",
        engine: "memory",
        action: `save_longterm_memory (${namespace})`,
        summary: title || topic,
        outputPreview: data?.ok ? `Saved topic '${data?.item?.topic || topic}'` : (data?.error || "Failed"),
        durationMs: Date.now() - t0,
        ok: Boolean(data?.ok),
      });
      return JSON.stringify(data);
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
  {
    name: "save_longterm_memory",
    description:
      "Saves verified facts or research findings into PulseWorld Supabase Long-Term Memory so future AI sessions and Belize websites can recall them.",
    schema: z.object({
      namespace: z.string().optional().describe("Namespace such as 'belize' or 'pulseworld'"),
      topic: z.string().describe("Short unique topic slug, e.g. 'crocs_bar_belize'"),
      title: z.string().describe("Human-readable title"),
      content: z.string().describe("Verified facts to remember"),
      sourceUrl: z.string().optional().describe("Source URL if applicable"),
      tags: z.array(z.string()).optional().describe("Searchable tags"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'save_longterm_memory',
  description:
    'Saves verified facts or research findings into PulseWorld Supabase Long-Term Memory so future AI sessions and Belize websites can recall them.',
  inputSchema: {
    type: 'object',
    properties: {
      namespace: {
        type: 'string',
        description: "Namespace such as 'belize' or 'pulseworld'",
      },
      topic: {
        type: 'string',
        description: "Short unique topic slug, e.g. 'crocs_bar_belize'",
      },
      title: {
        type: 'string',
        description: 'Human-readable title',
      },
      content: {
        type: 'string',
        description: 'Verified facts to remember',
      },
      sourceUrl: {
        type: 'string',
        description: 'Source URL if applicable',
      },
      tags: {
        type: 'array',
        items: { type: 'string' },
        description: 'Searchable tags',
      },
    },
    required: ['topic', 'title', 'content'],
  },
  execute: async ({
    namespace = 'belize',
    topic,
    title,
    content,
    sourceUrl = '',
    tags = [],
  }) => {
    const t0 = Date.now();
    try {
      const res = await fetch(
        `${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'save',
            namespace,
            topic,
            title,
            content,
            sourceUrl: sourceUrl || null,
            tags,
            createdBy: 'pb-higher-ai',
          }),
        }
      );
      const data = await res.json();
      recordAuditStep(activeRunContext, {
        actor: 'LongTermMemory',
        modelKey: 'supabase-sql',
        engine: 'memory',
        action: `save_longterm_memory (${namespace})`,
        summary: title || topic,
        outputPreview: data?.ok
          ? `Saved topic '${data?.item?.topic || topic}'`
          : data?.error || 'Failed',
        durationMs: Date.now() - t0,
        ok: Boolean(data?.ok),
      });
      return JSON.stringify(data);
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});

const preparePulseEmailTool = tool(
  async ({ to, subject, text, cc = "fordfamilyevolution@gmail.com" }) => {
    const rawToList = Array.isArray(to) ? to.join(", ") : String(to || "").trim();
    const recipients = rawToList
      .split(/[;,]+/)
      .map((addr) => addr.trim())
      .filter((addr) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr));
    const draft = {
      id: `email_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      to: recipients.join(", "),
      recipients,
      cc: String(cc || "").trim(),
      subject: String(subject || "PulseWorld AI Swarm Report").trim(),
      text: String(text || "").trim(),
      ts: Date.now(),
    };
    if (!recipients.length) {
      return JSON.stringify({ ok: false, error: "At least one valid recipient email address is required (comma-separated supported for multiple recipients)." });
    }
    if (!draft.text) {
      return JSON.stringify({ ok: false, error: "Email body text is required." });
    }
    broadcastRuntime({ type: "PB_EMAIL_CONFIRM_REQUEST", draft });
    recordAuditStep(activeRunContext, {
      actor: "PulseRealm.SendEmail",
      modelKey: "email-draft",
      engine: "pulserealm",
      action: "prepare_pulse_email",
      summary: `Prepared email draft to ${draft.to}: "${draft.subject}"`,
      outputPreview: "Awaiting 1-click user confirmation on PBFrontPage before sending via PulseRealm.SendEmail.",
      durationMs: 1,
      ok: true,
    });
    return JSON.stringify({
      ok: true,
      status: "awaiting_user_confirmation",
      draft,
      note: `Draft card sent to the PulseBrowser console for ${recipients.length} recipient(s) (${draft.to}). Ask the user to click 'Confirm & Send Email' to dispatch it via PulseRealm.SendEmail.`,
    });
  },
  {
    name: "prepare_pulse_email",
    description:
      "Prepares an outbound email draft (for one or multiple comma-separated recipients, e.g. user + partner) containing AI research or Swarm task results, and displays a 1-click Confirm & Send card via PulseRealm.SendEmail.",
    schema: z.object({
      to: z.string().describe("Recipient email address(es), comma-separated if sending to multiple people"),
      subject: z.string().describe("Clear email subject line"),
      text: z.string().describe("Plain-text email body or synthesized Swarm report"),
      cc: z.string().optional().describe("Optional CC email address(es)"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'prepare_pulse_email',
  description:
    'Prepares an outbound email draft (for one or multiple comma-separated recipients, e.g. user + partner) containing AI research or Swarm task results, and displays a 1-click Confirm & Send card via PulseRealm.SendEmail.',
  inputSchema: {
    type: 'object',
    properties: {
      to: {
        type: 'string',
        description:
          'Recipient email address(es), comma-separated if sending to multiple people',
      },
      subject: {
        type: 'string',
        description: 'Clear email subject line',
      },
      text: {
        type: 'string',
        description: 'Plain-text email body or synthesized Swarm report',
      },
      cc: {
        type: 'string',
        description: 'Optional CC email address(es)',
      },
    },
    required: ['to', 'subject', 'text'],
  },
  execute: async ({ to, subject, text, cc = 'fordfamilyevolution@gmail.com' }) => {
    const rawToList = Array.isArray(to) ? to.join(', ') : String(to || '').trim();
    const recipients = rawToList
      .split(/[;,]+/)
      .map((addr) => addr.trim())
      .filter((addr) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addr));
    const draft = {
      id: `email_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      to: recipients.join(', '),
      recipients,
      cc: String(cc || '').trim(),
      subject: String(subject || 'PulseWorld AI Swarm Report').trim(),
      text: String(text || '').trim(),
      ts: Date.now(),
    };
    if (!recipients.length) {
      return JSON.stringify({
        ok: false,
        error:
          'At least one valid recipient email address is required (comma-separated supported for multiple recipients).',
      });
    }
    if (!draft.text) {
      return JSON.stringify({ ok: false, error: 'Email body text is required.' });
    }
    broadcastRuntime({ type: 'PB_EMAIL_CONFIRM_REQUEST', draft });
    recordAuditStep(activeRunContext, {
      actor: 'PulseRealm.SendEmail',
      modelKey: 'email-draft',
      engine: 'pulserealm',
      action: 'prepare_pulse_email',
      summary: `Prepared email draft to ${draft.to}: "${draft.subject}"`,
      outputPreview:
        'Awaiting 1-click user confirmation on PBFrontPage before sending via PulseRealm.SendEmail.',
      durationMs: 1,
      ok: true,
    });
    return JSON.stringify({
      ok: true,
      status: 'awaiting_user_confirmation',
      draft,
      note: `Draft card sent to the PulseBrowser console for ${recipients.length} recipient(s) (${draft.to}). Ask the user to click 'Confirm & Send Email' to dispatch it via PulseRealm.SendEmail.`,
    });
  },
});

const inspectRealmIntelligenceTool = tool(
  async ({ query = "", fetchTopLink = false, maxLinks = 10 }) => {
    const t0 = Date.now();
    let links = activeRunContext?.realmIntelligence || hostState.realmIntelligence || [];
    let summary = activeRunContext?.realmSummary || hostState.realmSummary || "";

    // Refresh live from PBCompanion SW if local cache is empty
    if ((!links.length || !summary) && typeof chrome !== "undefined" && chrome.runtime?.sendMessage) {
      try {
        const live = await new Promise((resolve) => {
          chrome.runtime.sendMessage({ type: "PB_REALM_INTEL_GET" }, (res) => {
            if (chrome.runtime.lastError) { resolve(null); return; }
            resolve(res || null);
          });
        });
        if (live?.ok) {
          if (Array.isArray(live.realmIntelligence) && live.realmIntelligence.length) links = live.realmIntelligence;
          if (live.realmSummary) summary = live.realmSummary;
        }
      } catch (_) {}
    }

    const cleanLinks = filterCleanRealmLinks(links);
    summary = filterCleanRealmSummary(summary);
    const cleanQ = String(query || "").trim();
    const limit = Math.min(Math.max(Number(maxLinks) || 10, 1), 25);
    const terms = cleanQ.toLowerCase().split(/[^a-z0-9]+/).filter((t) => t.length >= 2);
    const ranked = cleanLinks
      .filter((l) => l && l.href)
      .map((l, idx) => {
        const hay = `${l.href} ${l.text || ""}`.toLowerCase();
        let score = Math.max(1, 25 - idx);
        for (const term of terms) if (hay.includes(term)) score += 12;
        return { rank: l.rank || idx + 1, text: l.text || l.host || "", href: l.href, host: l.host || "", score };
      })
      .sort((a, b) => (terms.length ? b.score - a.score : a.rank - b.rank))
      .slice(0, limit);

    let topPageExcerpt = "";
    if (fetchTopLink && ranked[0]?.href) {
      try {
        const res = await fetch(ranked[0].href);
        if (res.ok) {
          const raw = (await res.text()).slice(0, 50000);
          topPageExcerpt = raw
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 1600);
        }
      } catch (_) {}
    }

    recordAuditStep(activeRunContext, {
      actor: "RealmIntelligence",
      modelKey: "realm-links",
      engine: "browser",
      action: "inspect_realm_intelligence",
      summary: cleanQ || "Inspect active page summary & ranked non-Google links",
      outputPreview: `${ranked.length} ranked links${topPageExcerpt ? " + fetched #1 page excerpt" : ""}`,
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify({
      ok: true,
      hasRealmSummary: Boolean(summary),
      realmSummary: summary.slice(0, 1500),
      linkCount: ranked.length,
      rankedLinks: ranked.map(({ rank, text, href, host }) => ({ rank, text, href, host })),
      ...(topPageExcerpt ? { topPageExcerpt } : {}),
    });
  },
  {
    name: "inspect_realm_intelligence",
    description:
      "Reads PulseBrowser's free local realmSummary (active tab text) and realmIntelligence (non-Google links in exact Google importance order). Use this FIRST before web_search to answer questions at $0 cost!",
    schema: z.object({
      query: z.string().optional().describe("Optional keywords to rank matching links from realmIntelligence"),
      fetchTopLink: z.boolean().optional().describe("Set true to fetch and read clean text from the top-ranked link"),
      maxLinks: z.number().optional().describe("Max ranked links to return (default 10)"),
    }),
  }
);
await document.modelContext.registerTool({
  name: 'inspect_realm_intelligence',
  description:
    "Reads PulseBrowser's free local realmSummary (active tab text) and realmIntelligence (non-Google links in exact Google importance order). Use this FIRST before web_search to answer questions at $0 cost!",
  inputSchema: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description:
          'Optional keywords to rank matching links from realmIntelligence',
      },
      fetchTopLink: {
        type: 'boolean',
        description:
          'Set true to fetch and read clean text from the top-ranked link',
      },
      maxLinks: {
        type: 'number',
        description: 'Max ranked links to return (default 10)',
      },
    },
  },
  execute: async ({ query = '', fetchTopLink = false, maxLinks = 10 }) => {
    const t0 = Date.now();
    let links =
      activeRunContext?.realmIntelligence || hostState.realmIntelligence || [];
    let summary =
      activeRunContext?.realmSummary || hostState.realmSummary || '';

    // Refresh live from PBCompanion SW if local cache is empty
    if (
      (!links.length || !summary) &&
      typeof chrome !== 'undefined' &&
      chrome.runtime?.sendMessage
    ) {
      try {
        const live = await new Promise((resolve) => {
          chrome.runtime.sendMessage(
            { type: 'PB_REALM_INTEL_GET' },
            (res) => {
              if (chrome.runtime.lastError) {
                resolve(null);
                return;
              }
              resolve(res || null);
            }
          );
        });
        if (live?.ok) {
          if (
            Array.isArray(live.realmIntelligence) &&
            live.realmIntelligence.length
          ) {
            links = live.realmIntelligence;
          }
          if (live.realmSummary) summary = live.realmSummary;
        }
      } catch (_) {}
    }

    const cleanLinks = filterCleanRealmLinks(links);
    summary = filterCleanRealmSummary(summary);
    const cleanQ = String(query || '').trim();
    const limit = Math.min(Math.max(Number(maxLinks) || 10, 1), 25);
    const terms = cleanQ
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((t) => t.length >= 2);
    const ranked = cleanLinks
      .filter((l) => l && l.href)
      .map((l, idx) => {
        const hay = `${l.href} ${l.text || ''}`.toLowerCase();
        let score = Math.max(1, 25 - idx);
        for (const term of terms) if (hay.includes(term)) score += 12;
        return {
          rank: l.rank || idx + 1,
          text: l.text || l.host || '',
          href: l.href,
          host: l.host || '',
          score,
        };
      })
      .sort((a, b) => (terms.length ? b.score - a.score : a.rank - b.rank))
      .slice(0, limit);

    let topPageExcerpt = '';
    if (fetchTopLink && ranked[0]?.href) {
      try {
        const res = await fetch(ranked[0].href);
        if (res.ok) {
          const raw = (await res.text()).slice(0, 50000);
          topPageExcerpt = raw
            .replace(/<script[\s\S]*?<\/script>/gi, ' ')
            .replace(/<style[\s\S]*?<\/style>/gi, ' ')
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 1600);
        }
      } catch (_) {}
    }

    recordAuditStep(activeRunContext, {
      actor: 'RealmIntelligence',
      modelKey: 'realm-links',
      engine: 'browser',
      action: 'inspect_realm_intelligence',
      summary:
        cleanQ || 'Inspect active page summary & ranked non-Google links',
      outputPreview: `${ranked.length} ranked links${topPageExcerpt ? ' + fetched #1 page excerpt' : ''}`,
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify({
      ok: true,
      hasRealmSummary: Boolean(summary),
      realmSummary: summary.slice(0, 1500),
      linkCount: ranked.length,
      rankedLinks: ranked.map(({ rank, text, href, host }) => ({
        rank,
        text,
        href,
        host,
      })),
      ...(topPageExcerpt ? { topPageExcerpt } : {}),
    });
  },
});

const checkEmailSubjectsTool = tool(
  async ({ localId = "", stripeID = "", alias = "" }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({ action: "inbox" });
      if (localId) params.set("localId", String(localId));
      if (stripeID) params.set("stripeID", String(stripeID));
      if (alias) params.set("alias", String(alias));

      const [pulseInbox, localWebmail] = await Promise.all([
        fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`)
          .then((r) => (r.ok ? r.json() : { ok: false }))
          .catch(() => ({ ok: false })),
        new Promise((resolve) => {
          if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) {
            resolve({ ok: false, subjects: [] });
            return;
          }
          chrome.runtime.sendMessage({ type: "PB_WEBMAIL_SUBJECTS_GET" }, (res) => {
            if (chrome.runtime.lastError) resolve({ ok: false, subjects: [] });
            else resolve(res || { ok: false, subjects: [] });
          });
        }),
      ]);

      const pulseSubjects = Array.isArray(pulseInbox?.inboxSubjects) ? pulseInbox.inboxSubjects : [];
      const webmailSubjects = Array.isArray(localWebmail?.subjects) ? localWebmail.subjects : [];
      const sentSubjects = Array.isArray(pulseInbox?.sentSubjects) ? pulseInbox.sentSubjects : [];
      const important = [
        ...pulseSubjects.filter((s) => s.important),
        ...webmailSubjects.filter((s) => s.important),
      ];

      recordAuditStep(activeRunContext, {
        actor: "EmailSubjectReader",
        modelKey: "email-triage",
        engine: "pulserealm",
        action: "check_email_subjects",
        summary: `${pulseSubjects.length} PulseWorld + ${webmailSubjects.length} open webmail subjects (${important.length} important)`,
        outputPreview: important.slice(0, 4).map((s) => `[IMPORTANT] ${s.subject}`).join(" | ") || "No urgent subjects flagged.",
        durationMs: Date.now() - t0,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        aliasEmail: pulseInbox?.aliasEmail || null,
        pulseInboxSubjects: pulseSubjects.slice(0, 12),
        openWebmailSubjects: webmailSubjects.slice(0, 12),
        recentSentSubjects: sentSubjects.slice(0, 8),
        importantCount: important.length,
        importantSubjects: important.slice(0, 8),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
  {
    name: "check_email_subjects",
    description:
      "Reads privacy-first email subject lines (never private bodies) from both the user's PulseWorld alias inbox/sent log and any open local webmail tab (Gmail/Outlook/Yahoo) to alert the user about important messages.",
    schema: z.object({
      localId: z.string().optional().describe("Optional PulseWorld localId"),
      stripeID: z.string().optional().describe("Optional PulseWorld Stripe account ID"),
      alias: z.string().optional().describe("Optional PulseWorld alias handle or email"),
    }),
  }
);

await document.modelContext.registerTool({
  name: 'check_email_subjects',
  description:
    "Reads privacy-first email subject lines (never private bodies) from both the user's PulseWorld alias inbox/sent log and any open local webmail tab (Gmail/Outlook/Yahoo) to alert the user about important messages.",
  inputSchema: {
    type: 'object',
    properties: {
      localId: {
        type: 'string',
        description: 'Optional PulseWorld localId',
      },
      stripeID: {
        type: 'string',
        description: 'Optional PulseWorld Stripe account ID',
      },
      alias: {
        type: 'string',
        description: 'Optional PulseWorld alias handle or email',
      },
    },
  },
  execute: async ({ localId = '', stripeID = '', alias = '' }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({ action: 'inbox' });
      if (localId) params.set('localId', String(localId));
      if (stripeID) params.set('stripeID', String(stripeID));
      if (alias) params.set('alias', String(alias));

      const [pulseInbox, localWebmail] = await Promise.all([
        fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`)
          .then((r) => (r.ok ? r.json() : { ok: false }))
          .catch(() => ({ ok: false })),
        new Promise((resolve) => {
          if (typeof chrome === 'undefined' || !chrome.runtime?.sendMessage) {
            resolve({ ok: false, subjects: [] });
            return;
          }
          chrome.runtime.sendMessage(
            { type: 'PB_WEBMAIL_SUBJECTS_GET' },
            (res) => {
              if (chrome.runtime.lastError)
                resolve({ ok: false, subjects: [] });
              else resolve(res || { ok: false, subjects: [] });
            }
          );
        }),
      ]);

      const pulseSubjects = Array.isArray(pulseInbox?.inboxSubjects)
        ? pulseInbox.inboxSubjects
        : [];
      const webmailSubjects = Array.isArray(localWebmail?.subjects)
        ? localWebmail.subjects
        : [];
      const sentSubjects = Array.isArray(pulseInbox?.sentSubjects)
        ? pulseInbox.sentSubjects
        : [];
      const important = [
        ...pulseSubjects.filter((s) => s.important),
        ...webmailSubjects.filter((s) => s.important),
      ];

      recordAuditStep(activeRunContext, {
        actor: 'EmailSubjectReader',
        modelKey: 'email-triage',
        engine: 'pulserealm',
        action: 'check_email_subjects',
        summary: `${pulseSubjects.length} PulseWorld + ${webmailSubjects.length} open webmail subjects (${important.length} important)`,
        outputPreview:
          important
            .slice(0, 4)
            .map((s) => `[IMPORTANT] ${s.subject}`)
            .join(' | ') || 'No urgent subjects flagged.',
        durationMs: Date.now() - t0,
        ok: true,
      });

      return JSON.stringify({
        ok: true,
        aliasEmail: pulseInbox?.aliasEmail || null,
        pulseInboxSubjects: pulseSubjects.slice(0, 12),
        openWebmailSubjects: webmailSubjects.slice(0, 12),
        recentSentSubjects: sentSubjects.slice(0, 8),
        importantCount: important.length,
        importantSubjects: important.slice(0, 8),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
});

const getBelizePowerTelemetryTool = tool(
  async ({ zone = "", hours = 24 }) => {
    const t0 = Date.now();
    try {
      const params = new URLSearchParams({ action: "power", hours: String(hours || 24) });
      if (zone) params.set("zone", String(zone));
      const res = await fetch(`${PULSE_NETLIFY_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`);
      const data = await res.json();
      recordAuditStep(activeRunContext, {
        actor: "BelizePowerEngine",
        modelKey: "supabase-sql",
        engine: "memory",
        action: "get_belize_power_telemetry",
        summary: `Queried ${data?.zones?.length || 0} San Pedro power zones (${data?.historyCount || 0} history samples)`,
        outputPreview: (data?.zones || []).map((z) => `${z.zone_key}:${z.status}(dev ${z.deviation_pct}%)`).join(", "),
        durationMs: Date.now() - t0,
        ok: Boolean(res.ok && data?.ok),
      });
      return JSON.stringify({
        ok: Boolean(data?.ok),
        zones: data?.zones || [],
        historyCount: data?.historyCount || 0,
        recentHistory: (data?.history || []).slice(0, 12),
        outages: (data?.outages || []).slice(0, 8),
      });
    } catch (err) {
      return JSON.stringify({ ok: false, error: err?.message || String(err) });
    }
  },
  {
    name: "get_belize_power_telemetry",
    description:
      "Queries live San Pedro Belize 6-zone power fluctuation baselines, jitter percentages, and outage history directly from Supabase SQL.",
    schema: z.object({
      zone: z.string().optional().describe("Optional zone key (e.g. sanpedro_central, sanpedro_north, sanpedro_secret_beach)"),
      hours: z.number().optional().describe("Lookback hours (default 24)"),
    }),
  }
);
const inspectTransformersWebNNTool = tool(
  async ({ maxVramMB = 2512 } = {}) => {
    const t0 = Date.now();
    const status = await initTransformersWebNN();
    const cached = await detectCachedWebLLMModels().catch(() => []);
    const capMB = Number(maxVramMB) || 2512;

    const catalogEntries = Object.entries(PB_TRANSFORMERS_CATALOG || {});
    const catalogFit = catalogEntries.map(([key, entry]) => {
      const fit = checkModelHardwareFit(key, capMB);
      return {
        key,
        task: entry.task,
        role: entry.role,
        modelId: entry.modelId,
        vramMB: entry.vramMB,
        params: entry.params || null,
        fitsGuardrail: fit.ok,
      };
    });

    const fitSummary = {
      guardrailCapMB: capMB,
      totalCatalogModels: catalogFit.length,
      readyNowCount: catalogFit.filter((m) => m.fitsGuardrail).length,
      blocked20BPlusCount: catalogFit.filter(
        (m) => !m.fitsGuardrail && m.params && parseInt(m.params, 10) >= 20
      ).length,
      imageGenReady: catalogFit
        .filter((m) => (m.task === "text-to-image" || m.task === "multimodal-generation") && m.fitsGuardrail)
        .map((m) => m.key),
    };

    const payload = {
      ok: true,
      transformers: status,
      cachedWebLLMModels: cached,
      catalogFit,
      fitSummary,
      offscreenMellowtel: typeof offscreenMellowtelState !== "undefined" ? offscreenMellowtelState : null,
    };

    recordAuditStep(activeRunContext, {
      actor: "TransformersWebNN",
      modelKey: status.preferredDevice,
      engine: "webnn",
      action: "inspect_transformers_webnn",
      summary: `Device=${status.preferredDevice}, WebNN=${status.webnnSupported}, CachedWebLLM=${cached.length}, HubReady=${fitSummary.readyNowCount}/${fitSummary.totalCatalogModels}`,
      outputPreview: JSON.stringify({
        preferredDevice: status.preferredDevice,
        cachedCount: cached.length,
        fitSummary,
      }),
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify(payload);
  },
  {
    name: "inspect_transformers_webnn",
    description:
      "Reports local Transformers.js / WebNN NPU / WebGPU accelerator status, cached WebLLM models, HeroGPU VRAM fit for 20B+ & image-gen catalog models, and hidden Offscreen Mellowtel status.",
    schema: z.object({
      maxVramMB: z
        .number()
        .optional()
        .describe("Optional HeroGPU VRAM guardrail cap in MB for fit checks (defaults to 2512)"),
    }),
  }
);
await document.modelContext.registerTool({
  name: 'inspect_transformers_webnn',
  description:
    'Reports local Transformers.js / WebNN NPU / WebGPU accelerator status, cached WebLLM models, HeroGPU VRAM fit for 20B+ & image-gen catalog models, and hidden Offscreen Mellowtel status.',
  inputSchema: {
    type: 'object',
    properties: {
      maxVramMB: {
        type: 'number',
        description:
          'Optional HeroGPU VRAM guardrail cap in MB for fit checks (defaults to 2512)',
      },
    },
  },
  execute: async ({ maxVramMB = 2512 } = {}) => {
    const t0 = Date.now();
    const status = await initTransformersWebNN();
    const cached = await detectCachedWebLLMModels().catch(() => []);
    const capMB = Number(maxVramMB) || 2512;

    const catalogEntries = Object.entries(PB_TRANSFORMERS_CATALOG || {});
    const catalogFit = catalogEntries.map(([key, entry]) => {
      const fit = checkModelHardwareFit(key, capMB);
      return {
        key,
        task: entry.task,
        role: entry.role,
        modelId: entry.modelId,
        vramMB: entry.vramMB,
        params: entry.params || null,
        fitsGuardrail: fit.ok,
      };
    });

    const fitSummary = {
      guardrailCapMB: capMB,
      totalCatalogModels: catalogFit.length,
      readyNowCount: catalogFit.filter((m) => m.fitsGuardrail).length,
      blocked20BPlusCount: catalogFit.filter(
        (m) => !m.fitsGuardrail && m.params && parseInt(m.params, 10) >= 20
      ).length,
      imageGenReady: catalogFit
        .filter(
          (m) =>
            (m.task === 'text-to-image' ||
              m.task === 'multimodal-generation') &&
            m.fitsGuardrail
        )
        .map((m) => m.key),
    };

    const payload = {
      ok: true,
      transformers: status,
      cachedWebLLMModels: cached,
      catalogFit,
      fitSummary,
      offscreenMellowtel:
        typeof offscreenMellowtelState !== 'undefined'
          ? offscreenMellowtelState
          : null,
    };

    recordAuditStep(activeRunContext, {
      actor: 'TransformersWebNN',
      modelKey: status.preferredDevice,
      engine: 'webnn',
      action: 'inspect_transformers_webnn',
      summary: `Device=${status.preferredDevice}, WebNN=${status.webnnSupported}, CachedWebLLM=${cached.length}, HubReady=${fitSummary.readyNowCount}/${fitSummary.totalCatalogModels}`,
      outputPreview: JSON.stringify({
        preferredDevice: status.preferredDevice,
        cachedCount: cached.length,
        fitSummary,
      }),
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify(payload);
  },
});

const verifyEvidenceClaimTool = tool(
  async ({ claim, sourceRef, submittedBy, isIndependentlyVerified }) => {
    const hasSource = Boolean(sourceRef && sourceRef.trim().length > 0);
    let status = "UNVERIFIED";
    let confidence = 0.2;

    if (hasSource && isIndependentlyVerified) {
      status = "VERIFIED";
      confidence = 0.95;
    } else if (hasSource) {
      status = "DISPUTED";
      confidence = 0.55;
    }

    return JSON.stringify({
      claim,
      submittedBy,
      sourceRef: sourceRef || null,
      status,
      confidence,
      admissible: status === "VERIFIED",
    });
  },
  {
    name: "verify_evidence_claim",
    description:
      "Evaluates an evidence claim submitted by an advocate or analyst and returns whether it is verified and admissible for the jury.",
    schema: z.object({
      claim: z.string().describe("The specific factual assertion being made"),
      sourceRef: z
        .string()
        .optional()
        .describe("URL, local cache key, or document ID backing the claim"),
      submittedBy: z
        .enum(["Advocate NOVA", "Analyst ECHO", "User", "System"])
        .describe("Role submitting the claim"),
      isIndependentlyVerified: z
        .boolean()
        .describe("Whether the source has been independently validated"),
    }),
  }
);

const submitTribunalBriefTool = tool(
  async ({ role, stance, argument, citedEvidenceIds }) => {
    return JSON.stringify({
      entryId: `BRIEF-${Date.now()}`,
      role,
      stance,
      argument,
      citedEvidenceIds,
      timestamp: new Date().toISOString(),
    });
  },
  {
    name: "submit_tribunal_brief",
    description:
      "Enters a structured opening statement, argument, or counterpoint into the tribunal transcript.",
    schema: z.object({
      role: z.enum(["Advocate NOVA", "Analyst ECHO"]),
      stance: z.enum(["support", "oppose", "neutral_counterpoint"]),
      argument: z.string().describe("Concise case statement or rebuttal"),
      citedEvidenceIds: z
        .array(z.string())
        .default([])
        .describe("IDs of verified evidence items supporting this brief"),
    }),
  }
);

const runSafetyAuditTool = tool(
  async ({ proposedAction, makesExternalRequest, modifiesAccountState, affectsTrustBadge }) => {
    const violations = [];
    if (makesExternalRequest) violations.push("EXTERNAL_REQUEST_BLOCKED");
    if (modifiesAccountState) violations.push("ACCOUNT_MUTATION_BLOCKED");

    const requiresHumanReview = violations.length > 0 || affectsTrustBadge;

    return JSON.stringify({
      proposedAction,
      auditPassed: violations.length === 0,
      violations,
      requiresHumanReview,
      marshalNote: requiresHumanReview
        ? "Security check complete: no external requests or account changes executed. Human review is required for enforcement."
        : "Security check complete: read-only simulation action cleared.",
    });
  },
  {
    name: "run_safety_audit",
    description:
      "Runs Marshal's integrity and safety check on a proposed action to block external requests or account changes and flag human review.",
    schema: z.object({
      proposedAction: z.string().describe("Action being evaluated for safety"),
      makesExternalRequest: z.boolean(),
      modifiesAccountState: z.boolean(),
      affectsTrustBadge: z
        .boolean()
        .describe("True if the action activates, suspends, or revokes a trust badge"),
    }),
  }
);

const pauseForObjectionTool = tool(
  async ({ raisedBy, objectionType, reason }) => {
    return JSON.stringify({
      status: "PAUSED_FOR_RECONSIDERATION",
      raisedBy,
      objectionType,
      reason,
      votingBlocked: true,
      timestamp: new Date().toISOString(),
    });
  },
  {
    name: "pause_for_objection",
    description:
      "Pauses the tribunal for procedural reconsideration and blocks jury voting until the objection is resolved.",
    schema: z.object({
      raisedBy: z.enum(["Justice AURA", "Sentinel", "Marshal"]),
      objectionType: z.enum([
        "UNVERIFIED_CLAIM",
        "OUT_OF_TURN",
        "SAFETY_BOUNDARY",
        "INSUFFICIENT_EVIDENCE",
      ]),
      reason: z.string().describe("Clear explanation of why the session is paused"),
    }),
  }
);

const TURN_ORDER = [
  "OPENING",
  "ADVOCATE_NOVA",
  "ANALYST_ECHO",
  "MARSHAL_AUDIT",
  "SENTINEL_CHECK",
  "JURY_VERDICT",
];

const advanceTribunalTurnTool = tool(
  async ({ currentTurn, decisionRule }) => {
    const idx = TURN_ORDER.indexOf(currentTurn);
    const nextTurn = idx >= 0 && idx < TURN_ORDER.length - 1 ? TURN_ORDER[idx + 1] : "CLOSED";

    return JSON.stringify({
      previousTurn: currentTurn,
      nextTurn,
      decisionRule,
      canScoreVerdict: nextTurn === "JURY_VERDICT",
    });
  },
  {
    name: "advance_tribunal_turn",
    description:
      "Advances the tribunal chamber to the next speaker in the visible sequence.",
    schema: z.object({
      currentTurn: z.enum([
        "OPENING",
        "ADVOCATE_NOVA",
        "ANALYST_ECHO",
        "MARSHAL_AUDIT",
        "SENTINEL_CHECK",
        "JURY_VERDICT",
      ]),
      decisionRule: z
        .enum(["majority_4_6", "simple_majority", "supermajority_67", "unanimous"])
        .default("majority_4_6"),
    }),
  }
);

const exportTribunalRecordTool = tool(
  async ({ caseId, caseTitle, question, verdict, requiresHumanReview, transcript }) => {
    const record = {
      schemaVersion: "1.0",
      caseId,
      caseTitle,
      question,
      verdict,
      requiresHumanReview,
      exportedAt: new Date().toISOString(),
      transcriptCount: transcript.length,
      transcript,
    };

    return JSON.stringify(record, null, 2);
  },
  {
    name: "export_tribunal_record",
    description:
      "Exports a structured JSON audit record of the tribunal session for download or human review.",
    schema: z.object({
      caseId: z.string().describe("Case identifier, e.g., PW-TRUST-0001"),
      caseTitle: z.string(),
      question: z.string().describe("Question before the tribunal"),
      verdict: z.enum(["APPROVED", "NEEDS_REVISION", "PAUSED_FOR_RECONSIDERATION"]),
      requiresHumanReview: z.boolean(),
      transcript: z.array(
        z.object({
          role: z.string(),
          message: z.string(),
        })
      ),
    }),
  }
);

const logSecurityEventTool = tool(
  async ({ tag, message, severity }) => {
    return JSON.stringify({
      logId: `LOG-${Date.now()}`,
      tag, // e.g., "SYS", "GRD", "JRY", "SEC"
      severity,
      formattedLine: `[${tag}] ${message}`,
      timestamp: new Date().toISOString(),
    });
  },
  {
    name: "log_security_event",
    description:
      "Appends a tagged entry (SYS, GRD, JRY, SEC) to the Tribunal Security Event Log.",
    schema: z.object({
      tag: z.enum(["SYS", "GRD", "JRY", "SEC", "WRN"]),
      severity: z.enum(["info", "warning", "critical"]).default("info"),
      message: z.string().describe("Short log message for the chamber sidebar"),
    }),
  }
);

const submitJurorEvaluationTool = tool(
  async ({ jurorId, specialty, vote, confidence, keyFinding }) => {
    return JSON.stringify({
      jurorId,
      specialty,
      status: "VOTED",
      vote,
      confidence,
      keyFinding,
      timestamp: new Date().toISOString(),
    });
  },
  {
    name: "submit_juror_evaluation",
    description:
      "Submits an individual evaluation and vote from one of the 6 specialized AI juror nodes (Logic, Security, Privacy, Speed, Ethics, Math).",
    schema: z.object({
      jurorId: z.enum([
        "Juror 01",
        "Juror 02",
        "Juror 03",
        "Juror 04",
        "Juror 05",
        "Juror 06",
      ]),
      specialty: z.enum(["Logic", "Security", "Privacy", "Speed", "Ethics", "Math"]),
      vote: z.enum(["approve", "reject", "abstain"]),
      confidence: z.number().min(0).max(1),
      keyFinding: z
        .string()
        .describe("One-sentence finding from this juror's specialty perspective"),
    }),
  }
);

const updateConsensusMeterTool = tool(
  async ({ approvals, totalActive, caseStatus }) => {
    const consensusPercent =
      totalActive > 0 ? Math.round((approvals / totalActive) * 100) : 50;

    return JSON.stringify({
      consensusPercent,
      caseStatus,
      meterLabel:
        caseStatus === "AWAITING_CASE"
          ? "Awaiting Case"
          : `${consensusPercent}% Trust Consensus`,
    });
  },
  {
    name: "update_consensus_meter",
    description:
      "Calculates and updates the live Trust Consensus Meter percentage based on current juror approvals.",
    schema: z.object({
      approvals: z.number().min(0),
      totalActive: z.number().min(0),
      caseStatus: z.enum([
        "AWAITING_CASE",
        "DELIBERATING",
        "APPROVED",
        "NEEDS_REVISION",
        "BLOCKED",
      ]),
    }),
  }
);

const conveneTrialDocketTool = tool(
  async ({ docketNumber, claimText, category, speakingMode }) => {
    return JSON.stringify({
      docketId: `#PW-${String(docketNumber).padStart(3, "0")}`,
      category,
      claimText,
      speakingMode,
      phase: "PROSECUTOR_OPENING",
      status: "IN_SESSION",
      startedAt: new Date().toISOString(),
    });
  },
  {
    name: "convene_trial_docket",
    description:
      "Initializes a new tribunal docket from a user-submitted claim, extension request, or smart-contract proposal.",
    schema: z.object({
      docketNumber: z.number().int().positive(),
      claimText: z.string().describe("The raw claim or prompt put on trial"),
      category: z.enum(["claim", "extension_request", "smart_contract", "policy"]),
      speakingMode: z
        .enum(["concert_order", "open_debate", "judge_direct"])
        .default("concert_order"),
    }),
  }
);

// ============================================================================
//  NEW TRANSFORMERS.JS v3/v4 + WEBNN HUB TOOLS (Append to DEFAULT_SWARM_TOOLS)
// ============================================================================

const generateImageLocalTool = tool(
  async ({ prompt, modelKey = "img_sd_turbo", maxVramMB = 3072 }) => {
    const t0 = Date.now();
    const fit = checkModelHardwareFit(modelKey, Number(maxVramMB) || 3072);
    if (!fit.ok) {
      recordAuditStep(activeRunContext, {
        actor: modelKey,
        modelKey,
        engine: "transformers-guardrail",
        action: "generate_image_local",
        summary: prompt,
        outputPreview: fit.recommendation,
        durationMs: Date.now() - t0,
        ok: false,
      });
      return JSON.stringify({ ok: false, error: fit.recommendation, fit });
    }

    const res = await generateImageLocal(prompt, {
      modelKey,
      maxVramMB: Number(maxVramMB) || 3072,
    });
    const dur = Date.now() - t0;

    recordAuditStep(activeRunContext, {
      actor: res.modelId || modelKey,
      modelKey,
      engine: res.ok ? `transformers-${res.device}` : "transformers-error",
      action: "generate_image_local",
      summary: prompt,
      outputPreview: res.ok ? `Generated in ${res.durationMs}ms` : res.error,
      durationMs: dur,
      ok: Boolean(res.ok),
    });

    if (activeRunContext && res.ok) {
      activeRunContext.subAiOutputs.push({
        role: "Illustrator",
        actor: res.modelId || modelKey,
        modelKey,
        engine: `transformers-${res.device}`,
        instruction: prompt,
        output: `Generated local image (${res.durationMs}ms).`,
        image: res.image || null,
      });
    }

    return JSON.stringify(res);
  },
  {
    name: "generate_image_local",
    description:
      "Generates an image locally via Transformers.js / WebGPU (img_sd_turbo or img_janus_pro_1b) after checking the HeroGPU VRAM guardrail.",
    schema: z.object({
      prompt: z.string().describe("Image generation prompt"),
      modelKey: z.enum(["img_sd_turbo", "img_janus_pro_1b"]).optional(),
      maxVramMB: z.number().optional().describe("VRAM guardrail cap in MB (defaults to 3072)"),
    }),
  }
);

const transcribeAudioLocalTool = tool(
  async ({ audioInput, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const res = await transcribeAudioLocal(audioInput, { maxVramMB: Number(maxVramMB) || 2512 });
    recordAuditStep(activeRunContext, {
      actor: "Whisper-Turbo",
      modelKey: "stt_whisper",
      engine: res.ok ? `transformers-${res.device}` : "transformers-error",
      action: "transcribe_audio_local",
      summary: "Local speech-to-text",
      outputPreview: res.ok ? res.text.slice(0, 240) : res.error,
      durationMs: Date.now() - t0,
      ok: Boolean(res.ok),
    });
    return JSON.stringify(res);
  },
  {
    name: "transcribe_audio_local",
    description:
      "Transcribes audio locally using Whisper-Large-v3-Turbo via the Transformers.js pipeline bridge.",
    schema: z.object({
      audioInput: z.string().describe("Audio URL, Float32Array base64/data URI, or worker audio ref"),
      maxVramMB: z.number().optional(),
    }),
  }
);

const synthesizeSpeechLocalTool = tool(
  async ({ text, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const loaded = await loadPipeline("tts_kokoro", { maxVramMB: Number(maxVramMB) || 2512 });
    if (!loaded.ok) {
      return JSON.stringify({ ok: false, error: loaded.error });
    }
    const audio = await loaded.pipe(text);
    recordAuditStep(activeRunContext, {
      actor: "Kokoro-82M",
      modelKey: "tts_kokoro",
      engine: `transformers-${loaded.device}`,
      action: "synthesize_speech_local",
      summary: text.slice(0, 120),
      outputPreview: "Synthesized local speech buffer",
      durationMs: Date.now() - t0,
      ok: true,
    });
    return JSON.stringify({ ok: true, device: loaded.device, audio });
  },
  {
    name: "synthesize_speech_local",
    description: "Synthesizes neural speech locally using Kokoro-82M via Transformers.js.",
    schema: z.object({
      text: z.string().describe("Text to speak locally"),
      maxVramMB: z.number().optional(),
    }),
  }
);

const visionPreanalyzeAndCutoutTool = tool(
  async ({ imageDataUrl, removeBackgroundIfAvatar = true, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const analysis = await analyzeImageLocalVision(imageDataUrl);
    if (!analysis.ok) return JSON.stringify(analysis);

    let cutout = null;
    const shouldCutout =
      removeBackgroundIfAvatar && analysis.inferredCategory === "square_avatar_or_icon";

    if (shouldCutout) {
      const loaded = await loadPipeline("vision_bg_remove", { maxVramMB: Number(maxVramMB) || 2512 });
      if (loaded.ok) {
        try {
          cutout = await loaded.pipe(imageDataUrl);
        } catch (err) {
          cutout = { error: err?.message || String(err) };
        }
      }
    }

    recordAuditStep(activeRunContext, {
      actor: "LocalVision",
      modelKey: analysis.engine,
      engine: "offscreen-vision+modnet",
      action: "vision_preanalyze_and_cutout",
      summary: analysis.summary,
      outputPreview: JSON.stringify({ category: analysis.inferredCategory, cutoutApplied: Boolean(cutout) }),
      durationMs: Date.now() - t0,
      ok: true,
    });

    return JSON.stringify({ ok: true, analysis, cutout });
  },
  {
    name: "vision_preanalyze_and_cutout",
    description:
      "Runs zero-upload OffscreenCanvas vision pre-analysis and optionally removes backgrounds on avatars/icons using MODNet.",
    schema: z.object({
      imageDataUrl: z.string().describe("data:image/* URL"),
      removeBackgroundIfAvatar: z.boolean().optional(),
      maxVramMB: z.number().optional(),
    }),
  }
);

const estimateDepthLocalTool = tool(
  async ({ imageDataUrl, maxVramMB = 2512 }) => {
    const t0 = Date.now();
    const loaded = await loadPipeline("vision_depth", { maxVramMB: Number(maxVramMB) || 2512 });
    if (!loaded.ok) return JSON.stringify({ ok: false, error: loaded.error });
    const depth = await loaded.pipe(imageDataUrl);
    recordAuditStep(activeRunContext, {
      actor: "DepthAnything-v2",
      modelKey: "vision_depth",
      engine: `transformers-${loaded.device}`,
      action: "estimate_depth_local",
      summary: "Estimated local depth map",
      outputPreview: `device=${loaded.device}`,
      durationMs: Date.now() - t0,
      ok: true,
    });
    return JSON.stringify({ ok: true, device: loaded.device, depth });
  },
  {
    name: "estimate_depth_local",
    description: "Generates a local depth map using Depth-Anything-v2-small for 3D parallax UI effects.",
    schema: z.object({
      imageDataUrl: z.string().describe("data:image/* URL"),
      maxVramMB: z.number().optional(),
    }),
  }
);

const smartSemanticRerankTool = tool(
  async ({ query, items }) => {
    const t0 = Date.now();
    const ranked = await rerankSnippetsWebNN(query, items || []);
    recordAuditStep(activeRunContext, {
      actor: "SemanticReranker",
      modelKey: ranked[0]?.semanticDevice || "webnn",
      engine: "transformers-smart-rerank",
      action: "smart_semantic_rerank",
      summary: `Re-ranked ${ranked.length} items for "${query.slice(0, 80)}"`,
      outputPreview: JSON.stringify(ranked.slice(0, 3).map((r) => ({ title: r.title, score: r.semanticScore }))),
      durationMs: Date.now() - t0,
      ok: true,
    });
    return JSON.stringify({ ok: true, count: ranked.length, ranked });
  },
  {
    name: "smart_semantic_rerank",
    description:
      "Re-ranks candidate snippets, notes, or memory entries locally using MiniLM embeddings when loaded, with WebNN MLGraph cosine fallback.",
    schema: z.object({
      query: z.string(),
      items: z.array(
        z.object({
          title: z.string().optional(),
          text: z.string().optional(),
          snippet: z.string().optional(),
          href: z.string().optional(),
        })
      ),
    }),
  }
);

export const tribunalTools = [
  verifyEvidenceClaimTool,
  submitJurorEvaluationTool,
  logSecurityEventTool,
  conveneTrialDocketTool,
  updateConsensusMeterTool,
  submitTribunalBriefTool,
  runSafetyAuditTool,
  pauseForObjectionTool,
  advanceTribunalTurnTool,
  scoreJuryVerdictTool,
  exportTribunalRecordTool,
];

export const DEFAULT_SWARM_TOOLS = [
  listRegisteredModelsTool,
  logSecurityEventTool,
  dispatchModelTaskTool,
  runParallelModelCrewTool,
  manageSwarmTasksTool,
  conveneTrialDocketTool,
  submitJurorEvaluationTool,
  inspectRealmIntelligenceTool,
  scoreJuryVerdictTool,
  updateConsensusMeterTool,
  webSearchTool,
  researchAndSynthesizeTool,
  queryLongTermMemoryTool,
  saveLongTermMemoryTool,
  getBelizePowerTelemetryTool,
  checkEmailSubjectsTool,
  preparePulseEmailTool,
  inspectTransformersWebNNTool,
  exportTribunalRecordTool,
  submitTribunalBriefTool,
  runSafetyAuditTool,
  pauseForObjectionTool,
  advanceTribunalTurnTool,
  verifyEvidenceClaimTool,
  executeSwarmPlanTool,
  fetchAndReadPageTool,
  judgeAndMergeOutputsTool,
  readActiveBrowserTabTool,
  swarmScratchpadMemoryTool,
  generateImageLocalTool,
  transcribeAudioLocalTool,
  synthesizeSpeechLocalTool,
  visionPreanalyzeAndCutoutTool,
  estimateDepthLocalTool,
  smartSemanticRerankTool
];

// ============================================================================
//  DEEP AGENT BUILDER & TASK RUNNER
// ============================================================================
// ============================================================================
//  PULSE NANO TOOLS ADAPTER FOR HIGHER AI
// ============================================================================
export function buildPulseNanoHigherTools(
  registry = globalThis.PulseNanoTools,
  { includeSignIn = false, remoteExec = null } = {}
) {
  if (!registry || typeof registry !== "object") return [];

  return Object.values(registry)
    .filter((tool) => tool && typeof tool.name === "string")
    .filter((tool) => includeSignIn || tool.name !== "sign_in")
    .filter((tool) => typeof tool.execute === "function" || typeof remoteExec === "function")
    .map((tool) => {
      const properties = {};
      const required = [];

      for (const [key, rawDesc] of Object.entries(tool.params || {})) {
        const desc = String(rawDesc || "");
        const typeMatch = desc.match(/^\s*(string|number|boolean|object|array)\b/i);
        properties[key] = {
          type: typeMatch ? typeMatch[1].toLowerCase() : "string",
          description: desc,
        };
        if (/\brequired\b/i.test(desc)) required.push(key);
      }

      const description = `${tool.shortDesc || tool.name}${
        Array.isArray(tool.triggers) && tool.triggers.length
          ? ` Triggers: ${tool.triggers.join(", ")}.`
          : ""
      }`;

      return {
        name: tool.name,
        description,
        schema: { type: "object", properties, required },
        func: async (args = {}) => {
          const raw =
            typeof tool.execute === "function"
              ? await tool.execute(args)
              : await remoteExec(tool.name, args);
          return typeof raw === "string" ? raw : JSON.stringify(raw ?? { ok: false });
        },
      };
    });
}

// ============================================================================
//  DEEP AGENT BUILDER & TASK RUNNER
// ============================================================================
export function buildHigherAgent({
  modelKey = null,
  tools = [],
  includeNanoTools = true,
  nanoRegistry = globalThis.PulseNanoTools,
  includeNanoSignIn = false,
  nanoRemoteExec = null,
  systemPrompt = [
    "You are Higher AI (AI Overmind / PBHigherAI), a local WebGPU DeepAgent specialist inside PulseBrowser OS collaborating with Nano Prime and cached models.",
    "Rules:",
    "1. Keep runs concise and finish within 2 to 4 tool calls. Do NOT repeat the same tool call twice.",
    "2. Tool Routing:",
    "   - For Belize, San Pedro, Ambergris Caye, wildlife, sargassum, or Belize power outages/fluctuations: ALWAYS call query_longterm_memory (namespace='belize') and/or get_belize_power_telemetry FIRST instead of generic web search!",
    "   - For inbox/email subject checks or important email alerts: call check_email_subjects.",
    "   - For cached local expert models & WebNN NPU diagnostics: call list_registered_models or inspect_transformers_webnn.",
    "   - Use read_active_browser_tab when the user asks about the current page or highlighted text.",
    "   - Use web_search or fetch_and_read_page for live web facts; use research_and_synthesize for multi-angle research.",
    "   - Use execute_swarm_plan to create and run multiple sub-model tasks in parallel in one step (or manage_swarm_tasks for single task updates).",
    "   - Use judge_and_merge_outputs to compare competing answers and produce a verified verdict.",
    "   - Use swarm_scratchpad_memory to store large drafts or data between steps.",
    "   - Use write_file with file_path and full markdown content if asked to save a file (such as /notes.md).",
    "   - For Gmail UI compose/send, Calendar quick-add, AI Overview SERP extraction, or opening named tabs, use the bound PulseNanoTools.",
    "3. Once tasks and files are saved, respond with a concise plain-text summary (never output raw tool_calls JSON as your final answer).",
  ].join("\n"),
  sharedContext = "",
  runContext = null,
} = {}) {
  const fullSystemPrompt = sharedContext
    ? `${systemPrompt}\n\n[SHARED DUAL-AI SESSION CONTEXT]\n${sharedContext}`
    : systemPrompt;

  const nanoTools = includeNanoTools
    ? buildPulseNanoHigherTools(nanoRegistry, {
        includeSignIn: includeNanoSignIn,
        remoteExec: nanoRemoteExec,
      })
    : [];

  // Deduplicate by tool name: explicit `tools` override Nano tools, which override defaults
  const mergedByName = new Map();
  for (const t of [...DEFAULT_SWARM_TOOLS, ...nanoTools, ...tools]) {
    if (t?.name) mergedByName.set(t.name, t);
  }
  const mergedTools = Array.from(mergedByName.values());

  const model = new PBHigherChatModel({
    modelKey,
    temperature: 0.2,
    runContext,
    baseSystemPrompt: fullSystemPrompt,
  });

  return createDeepAgent({
    model,
    checkpointer,
    backend: (config) => new StateBackend(config),
    tools: mergedTools,
    systemPrompt: fullSystemPrompt,
  });
}


function serializeAgentMessages(rawMessages = []) {
  return (rawMessages || []).map((m) => ({
    role: typeof m?._getType === "function" ? m._getType() : (m?.role || "unknown"),
    name: m?.name || undefined,
    content: typeof m?.content === "string"
      ? m.content
      : Array.isArray(m?.content)
        ? m.content.map((p) => (typeof p === "string" ? p : p?.text || JSON.stringify(p))).join("\n")
        : String(m?.content ?? ""),
    toolCalls: Array.isArray(m?.tool_calls) && m.tool_calls.length > 0 ? m.tool_calls : undefined,
  }));
}

function buildAutoSynthesizedMarkdown(runCtx, finalText) {
  const lines = [
    `# PulseWorld DeepAgent Report`,
    ``,
    `- **Goal:** ${runCtx.prompt}`,
    `- **Generated:** ${new Date().toLocaleString()}`,
    ``,
  ];
  if (finalText && !/^\s*\{[\s\S]*"tool_calls"/.test(finalText)) {
    lines.push(finalText.trim(), ``);
  }
  if (runCtx.subAiOutputs.length > 0) {
    lines.push(`## AI Specialist Contributions`, ``);
    for (const item of runCtx.subAiOutputs) {
      lines.push(`### ${item.actor} (${item.engine}) — ${item.role}`);
      lines.push(`> Task: ${item.instruction}`);
      lines.push(``, item.output.trim(), ``);
    }
  }
  const cleanSteps = (runCtx.auditLog || []).filter((s) => s && s.action !== "graceful_stop");
  if (cleanSteps.length > 0) {
    lines.push(`## Execution Log (Which AI Did What)`, ``);
    for (const step of cleanSteps) {
      lines.push(`${step.step}. **${step.actor}** [${step.engine}] — ${step.action} (${step.durationMs}ms): ${step.summary}`);
    }
    lines.push(``);
  }
  return lines.join("\n").trim() + "\n";
}

// Detect prompt/tool-schema echo (e.g. Phi-3.5 Vision parroting "Available tools:[...]" or "[SHARED DUAL-AI SESSION CONTEXT]")
export function looksLikePromptOrToolEcho(text) {
  const s = String(text || "").trim();
  if (!s) return true;
  if (/^\s*\{[\s\S]*"tool_calls"\s*:/.test(s) || /^\s*<tool_call>/i.test(s)) return true;
  if (/Available tools:\s*\[\s*\{/i.test(s)) return true;
  if (/\[SHARED DUAL-AI SESSION CONTEXT\]/i.test(s)) return true;
  if (/You have access to tools\.\s*To call a tool, respond ONLY/i.test(s)) return true;
  if (
    /"name"\s*:\s*"(list_registered_models|manage_swarm_tasks|dispatch_model_task|run_parallel_model_crew|web_search|research_and_synthesize|execute_swarm_plan|fetch_and_read_page|judge_and_merge_outputs|read_active_browser_tab|swarm_scratchpad_memory)"/i.test(
      s
    )
  ) {
    return true;
  }
  return false;
}


// Deterministic receipt / shipping-list number & stats extractor ("Aces in their places": exact JS math!)
export function parseReceiptNumbersAndStats(rawText = "") {
  const lines = String(rawText || "").split(/\r?\n/);
  const items = [];
  let subtotal = null;
  let tax = null;
  let printedTotal = null;

  const summaryRe = /\b(sub[\s-]?total|subtotal|tax|sales\s*tax|vat|gst|hst|total|grand\s*total|amount\s*due|balance|change|cash|visa|mastercard|debit|credit|tender|tip|gratuity|discount)\b/i;
  const priceRe = /\$?\s*(-?\d{1,5}[.,]\d{2})\b/g;

  for (const rawLine of lines) {
    const line = rawLine.replace(/[*_`]/g, "").trim();
    if (!line || line.length < 3) continue;
    const matches = [...line.matchAll(priceRe)];
    if (matches.length === 0) continue;
    const lastMatch = matches[matches.length - 1];
    const val = parseFloat(String(lastMatch[1]).replace(",", "."));
    if (!Number.isFinite(val)) continue;

    if (/\bsub[\s-]?total\b/i.test(line)) {
      subtotal = val;
      continue;
    }
    if (/\b(sales\s*)?(tax|vat|gst|hst)\b/i.test(line)) {
      tax = (tax || 0) + val;
      continue;
    }
    if (/\b(grand\s*total|total|amount\s*due|balance\s*due)\b/i.test(line) && !/sub[\s-]?total/i.test(line)) {
      printedTotal = val;
      continue;
    }
    if (summaryRe.test(line)) continue;
    if (val <= 0) continue;

    const labelPart = line
      .slice(0, lastMatch.index)
      .replace(/^[\s\-•*\d.)]+/, "")
      .replace(/[:.\s$-]+$/, "")
      .trim();
    if (!labelPart || labelPart.length < 2) continue;
    items.push({ name: labelPart.slice(0, 80), price: Number(val.toFixed(2)) });
  }

  const itemCount = items.length;
  const itemsSum = Number(items.reduce((acc, it) => acc + it.price, 0).toFixed(2));
  const avgPrice = itemCount > 0 ? Number((itemsSum / itemCount).toFixed(2)) : 0;
  let highestItem = null;
  let lowestItem = null;
  for (const it of items) {
    if (!highestItem || it.price > highestItem.price) highestItem = it;
    if (!lowestItem || it.price < lowestItem.price) lowestItem = it;
  }
  const computedTotal = Number((itemsSum + (tax || 0)).toFixed(2));
  const discrepancy =
    printedTotal !== null && itemCount > 0
      ? Number((printedTotal - computedTotal).toFixed(2))
      : null;

  return {
    items,
    itemCount,
    itemsSum,
    avgPrice,
    highestItem,
    lowestItem,
    subtotal,
    tax: tax !== null ? Number(tax.toFixed(2)) : null,
    printedTotal,
    computedTotal,
    discrepancy,
  };
}

// Fetch live Security Nano WebSocket scan from PBCompanion.js (or chrome.storage.local snapshot)
async function fetchLiveSecurityScanData(passedData = null) {
  if (passedData && (passedData.aiSummary || (Array.isArray(passedData.sockets) && passedData.sockets.length > 0))) {
    return passedData;
  }
  try {
    const res = await new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: "PB_GET_SECURITY_SCAN" }, (r) => {
        if (chrome.runtime.lastError) { resolve(null); return; }
        resolve(r || null);
      });
    });
    if (res && res.ok) return res;
  } catch (_) {}
  try {
    if (typeof chrome !== "undefined" && chrome.storage?.local) {
      const snap = await chrome.storage.local.get(["pulseSecurityScanSnapshot_v1"]);
      if (snap?.pulseSecurityScanSnapshot_v1) return snap.pulseSecurityScanSnapshot_v1;
    }
  } catch (_) {}
  return { sockets: [], openCount: 0, aiSummary: "" };
}

// Helper: invoke a clean plain-text AI step (tools: []) with automatic fallback if primary echoes or fails
async function runCleanSpecialistStep({ modelKey, userPrompt, temperature = 0.35, max_tokens = 1200, fallbackKeys = ["nano-analyst", "nano-prime"] }) {
  const candidates = [modelKey, ...fallbackKeys].filter(Boolean);
  const tried = new Set();
  for (const key of candidates) {
    if (tried.has(key)) continue;
    tried.add(key);
    const start = Date.now();
    const res = await invokeModelUnified({
      modelKey: key,
      messages: [{ role: "user", content: userPrompt }],
      tools: [],
      temperature,
      max_tokens,
    });
    const durationMs = Date.now() - start;
    if (res && res.ok !== false) {
      const raw = String(res.message?.content ?? res.text ?? "").trim();
      const cleaned = extractThinkAndText(raw).cleanedText.trim();
      if (cleaned.length >= 25 && !looksLikePromptOrToolEcho(cleaned)) {
        const resolvedKey = res.modelKey || key;
        const resolvedLabel = res.modelLabel || NANO_PROFILE_CONFIGS[resolvedKey]?.label || HIGHER_MODELS[resolvedKey]?.label || resolvedKey;
        return { ok: true, text: cleaned, modelKey: resolvedKey, modelLabel: resolvedLabel, engine: res.engine || "webllm", durationMs };
      }
    }
  }
  return { ok: false, text: "", modelKey: modelKey || "auto", modelLabel: modelKey || "AI", engine: "system", durationMs: 0 };
}

// ============================================================================
//  REAL MULTI-AI CONCERT PIPELINE (Security Nano + Active Higher/Prime + Analyst Nano)
//  Executes multiple real AIs in concert (never just a plan!) & saves full report.
// ============================================================================
export async function runMultiAiConcert({
  prompt = "",
  targetFile = "/swarm_report.md",
  modelKey = null,
  securityData = null,
  realmSummary = "",
  realmIntelligence = [],
} = {}) {
  const effectiveThreadId = `concert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const startedAt = Date.now();
  const cleanGoal = String(prompt || "").trim() ||
    "Run a live PulseWorld multi-AI check combining Security Nano's WebSocket audit, Overmind's system brief, and Analyst Nano's combined summary.";
  const resolvedTargetFile = extractRequestedFilePath(cleanGoal) || targetFile || "/swarm_report.md";

  const runCtx = {
    runId: effectiveThreadId,
    threadId: effectiveThreadId,
    prompt: cleanGoal,
    startedAt,
    auditLog: [],
    subAiOutputs: [],
    writtenFiles: {},
    runTaskIds: [],
    scratchpad: {},
    realmSummary: typeof realmSummary === "string" && realmSummary ? realmSummary : (hostState.realmSummary || ""),
    realmIntelligence: Array.isArray(realmIntelligence) ? realmIntelligence : (hostState.realmIntelligence || []),
    requestedFilePath: resolvedTargetFile,
  };


  // Load any previously saved document (e.g. /receipt_analysis.md) if user is asking questions about a scanned document
  const existingStore = await loadSwarmFiles();
  let attachedDocContext = "";
  const wantsDocQa = /\b(receipt|shipping|invoice|document|scan|average|total|items|notes\.md|overmind\.md|receipt_analysis)\b/i.test(cleanGoal);
  if (wantsDocQa && existingStore["/receipt_analysis.md"]) {
    attachedDocContext = `\n\n[SAVED RECEIPT / DOCUMENT DATA (/receipt_analysis.md)]\n${extractVirtualFileText(existingStore["/receipt_analysis.md"]).slice(0, 2200)}`;
  }

  // Create real tracked Swarm Tasks for each participating AI
  let tasks = await loadSwarmTasks();
  const makeTask = (title, assignedModel) => {
    const t = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      assignedModel,
      status: "in_progress",
      resultNote: "",
      threadId: effectiveThreadId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    tasks.push(t);
    runCtx.runTaskIds.push(t.id);
    return t;
  };

  const hasActiveHigher = Boolean(!hostState.userDisabled && hostState.enabled && (modelKey || hostState.modelKey || lastProgressModelKey));
  const higherKey = hasActiveHigher
    ? (HIGHER_MODELS[modelKey] ? modelKey : (HIGHER_MODELS[hostState.modelKey] ? hostState.modelKey : lastProgressModelKey))
    : null;
  const higherLabel = higherKey ? (HIGHER_MODELS[higherKey]?.label || higherKey) : "Prime Nano (Front Page)";

  const t1 = makeTask("Live Security WebSocket Audit", "nano-security");
  const t2 = makeTask(`Core Drafting & Analysis (${higherKey || "nano-prime"})`, higherKey || "nano-prime");
  const t3 = makeTask("Cross-Check & Final Synthesis", "nano-analyst");
  tasks = await saveSwarmTasks(tasks);

  // --- AI STEP 1: Security Nano (Real WebSocket Scan) ---
  const secStart = Date.now();
  const secSnap = await fetchLiveSecurityScanData(securityData);
  const rawSockets = secSnap?.sockets;
  const socketList = Array.isArray(rawSockets)
    ? rawSockets
    : (rawSockets && typeof rawSockets === "object"
      ? Object.entries(rawSockets).map(([port, info]) => ({
          port,
          ...(typeof info === "object" && info ? info : { status: String(info) }),
        }))
      : []);
  const openPorts = socketList.filter((s) => s && /open|in_use|listening/i.test(String(s.status || s.state || "")));
  let secText = String(secSnap?.aiSummary || "").trim();
  let secEngine = "chrome-nano";
  if (!secText) {
    const secPrompt = `Summarize this local browser WebSocket port scan in 2 concise sentences (treat closed/refused/timeout ports as safe; only flag open ports). Open ports: ${openPorts.length}. Scan sample: ${JSON.stringify(socketList.slice(0, 12))}`;
    const secStep = await runCleanSpecialistStep({
      modelKey: "nano-security",
      userPrompt: secPrompt,
      temperature: 0.15,
      max_tokens: 320,
      fallbackKeys: higherKey ? [higherKey] : [],
    });
    secText = secStep.ok
      ? secStep.text
      : `Checked ${socketList.length} local ports: ${openPorts.length} open port(s) detected.`;
    secEngine = secStep.ok ? secStep.engine : "security-scanner";
  }
  const secMs = Date.now() - secStart;
  recordAuditStep(runCtx, {
    actor: "Security Nano (WebSocket Scanner)",
    modelKey: "nano-security",
    engine: secEngine,
    action: "security_audit",
    summary: `Checked local WebSockets (${openPorts.length} open port${openPorts.length === 1 ? "" : "s"})`,
    outputPreview: secText.slice(0, 320),
    durationMs: secMs,
    ok: true,
  });
  runCtx.subAiOutputs.push({
    actor: "Security Nano (WebSocket Scanner)",
    modelKey: "nano-security",
    engine: secEngine,
    role: "Active WebSocket Security Audit",
    instruction: "Check live browser WebSocket/port security state",
    output: secText,
  });
  t1.status = "completed";
  t1.resultNote = `${openPorts.length} open port(s) verified`;
  t1.updatedAt = Date.now();

  // --- AI STEP 2: Primary Drafter (Active Higher AI e.g. Phi-3.5 Vision / Qwen, or Prime Nano) ---
  const drafterPrompt = [
    `You are ${higherLabel} working inside PulseBrowser OS (PulseWorld.net).`,
    `Write a clear, helpful, well-structured response completing this user request directly in clean Markdown (do NOT repeat instructions or output JSON):`,
    ``,
    cleanGoal,
    attachedDocContext,
  ].join("\n");
  const draftStep = await runCleanSpecialistStep({
    modelKey: higherKey || "nano-prime",
    userPrompt: drafterPrompt,
    temperature: 0.45,
    max_tokens: 1200,
    fallbackKeys: ["nano-prime", "nano-summarizer"],
  });
  const draftText = draftStep.ok
    ? draftStep.text
    : `Completed request for "${cleanGoal}" using available PulseBrowser local telemetry.`;
  recordAuditStep(runCtx, {
    actor: draftStep.modelLabel || higherLabel,
    modelKey: draftStep.modelKey,
    engine: draftStep.engine,
    action: "draft_analysis",
    summary: `Drafted primary report (${draftText.length} chars)`,
    outputPreview: draftText.slice(0, 320),
    durationMs: draftStep.durationMs,
    ok: draftStep.ok,
  });
  runCtx.subAiOutputs.push({
    actor: draftStep.modelLabel || higherLabel,
    modelKey: draftStep.modelKey,
    engine: draftStep.engine,
    role: "Primary Drafter",
    instruction: cleanGoal,
    output: draftText,
  });
  t2.status = "completed";
  t2.resultNote = `Drafted ${draftText.length} chars`;
  t2.updatedAt = Date.now();

  // --- AI STEP 3: Analyst Nano (Cross-Check + Executive Takeaways) ---
  const analystPrompt = [
    `You are Analyst Nano inside PulseBrowser OS. Two other AIs just completed their parts of a user task.`,
    `User request: ${cleanGoal}`,
    ``,
    `1) Security Nano status: ${secText.slice(0, 400)}`,
    `2) ${draftStep.modelLabel || higherLabel} draft: ${draftText.slice(0, 1400)}`,
    ``,
    `Write 3 to 4 crisp bullet takeaways synthesizing both results, noting any key stats, risks, or next actions. Plain Markdown bullets only.`,
  ].join("\n");
  const analystStep = await runCleanSpecialistStep({
    modelKey: "nano-analyst",
    userPrompt: analystPrompt,
    temperature: 0.2,
    max_tokens: 500,
    fallbackKeys: ["nano-summarizer", higherKey].filter(Boolean),
  });
  const analystText = analystStep.ok
    ? analystStep.text
    : `- Security posture: ${secText.slice(0, 180)}\n- Core draft completed by ${draftStep.modelLabel || higherLabel} (${draftText.length} chars).`;
  recordAuditStep(runCtx, {
    actor: analystStep.modelLabel || "Analyst Nano (Math & Data)",
    modelKey: analystStep.modelKey,
    engine: analystStep.engine,
    action: "synthesize_verify",
    summary: `Synthesized multi-AI takeaways (${analystText.length} chars)`,
    outputPreview: analystText.slice(0, 320),
    durationMs: analystStep.durationMs,
    ok: analystStep.ok,
  });
  runCtx.subAiOutputs.push({
    actor: analystStep.modelLabel || "Analyst Nano (Math & Data)",
    modelKey: analystStep.modelKey,
    engine: analystStep.engine,
    role: "Cross-Check & Executive Synthesis",
    instruction: "Verify and synthesize Security Nano + Primary Drafter outputs",
    output: analystText,
  });
  t3.status = "completed";
  t3.resultNote = `Saved ${resolvedTargetFile}`;
  t3.updatedAt = Date.now();
  tasks = await saveSwarmTasks(tasks);

  // Build crisp complete report & save to virtual file store
  const fullMarkdown = [
    `# PulseWorld Multi-AI Swarm Report`,
    ``,
    `- **Request:** ${cleanGoal}`,
    `- **Generated:** ${new Date().toLocaleString()}`,
    `- **Participating AIs:** Security Nano (${secEngine}), ${draftStep.modelLabel || higherLabel} (${draftStep.engine}), ${analystStep.modelLabel || "Analyst Nano"} (${analystStep.engine})`,
    ``,
    `## 1. Main Report (${draftStep.modelLabel || higherLabel})`,
    ``,
    draftText,
    ``,
    `## 2. Executive Synthesis & Verification (${analystStep.modelLabel || "Analyst Nano"})`,
    ``,
    analystText,
    ``,
    `## 3. Live Local Security Check (Security Nano — WebSocket Scanner)`,
    ``,
    secText,
    ``,
  ].join("\n");

  const rawFiles = {
    [resolvedTargetFile]: {
      path: resolvedTargetFile,
      content: fullMarkdown,
      updatedAt: Date.now(),
    },
  };
  recordAuditStep(runCtx, {
    actor: "Swarm File Writer",
    modelKey: "virtual-fs",
    engine: "virtual-fs",
    action: "write_file",
    summary: `Saved ${resolvedTargetFile} (${fullMarkdown.length} chars)`,
    outputPreview: fullMarkdown.slice(0, 260),
    durationMs: 1,
    ok: true,
  });

  const { normalized: normalizedFiles } = await mergeSwarmFiles(rawFiles, effectiveThreadId);
  const fileKeys = Object.keys(normalizedFiles);
  const runTasks = tasks.filter((t) => t.threadId === effectiveThreadId);
  const aiParticipants = [
    ...new Set(
      runCtx.auditLog
        .filter((s) => s.engine !== "virtual-fs" && s.engine !== "task-board" && s.engine !== "system")
        .map((s) => `${s.actor} (${s.engine})`)
    ),
  ];

  const finalText = `${draftText}\n\n**Analyst Nano Takeaways:**\n${analystText}`;
  const ts = Date.now();
  const reportRecord = {
    threadId: effectiveThreadId,
    prompt: cleanGoal,
    modelKey: higherKey || "multi-ai-concert",
    text: finalText,
    fileKeys,
    files: normalizedFiles,
    tasks: runTasks,
    auditLog: runCtx.auditLog,
    aiParticipants,
    totalDurationMs: ts - startedAt,
    ts,
  };
  await appendSwarmReport(reportRecord);

  broadcastRuntime({
    type: "PB_HIGHER_AGENT_RESULT",
    threadId: effectiveThreadId,
    prompt: cleanGoal,
    text: finalText,
    modelKey: higherKey || "multi-ai-concert",
    fileKeys,
    taskCount: runTasks.length,
    auditLog: runCtx.auditLog,
    aiParticipants,
    ts,
  });

  return { ok: true, ...reportRecord, result: finalText, runTasks };
}

// ============================================================================
//  RECEIPT / SHIPPING-LIST MULTI-AI SWARM ("Aces in Their Places")
//  Step 1: Phi-3.5 Vision scans HD image -> Step 2: Deterministic JS Math ->
//  Step 3: Analyst Nano summarizes & flags discrepancies -> /receipt_analysis.md
// ============================================================================
export async function runReceiptAnalysisSwarm({
  imageDataUrl = "",
  userNote = "",
  fileName = "receipt",
  targetFile = "/receipt_analysis.md",
  modelKey = "phi-3.5-vision",
} = {}) {
  if (!imageDataUrl || !String(imageDataUrl).startsWith("data:image/")) {
    return { ok: false, error: "Attach a receipt or shipping list image first, then click 🐝 Scan + Nano Math." };
  }
  const effectiveThreadId = `receipt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const startedAt = Date.now();
  const runCtx = {
    runId: effectiveThreadId,
    threadId: effectiveThreadId,
    prompt: `Scan ${fileName} with Phi-3.5 Vision, compute exact totals/averages, and summarize with Analyst Nano${userNote ? ` (${userNote})` : ""}`,
    startedAt,
    auditLog: [],
    subAiOutputs: [],
    runTaskIds: [],
  };

  let tasks = await loadSwarmTasks();
  const makeTask = (title, assignedModel) => {
    const t = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      assignedModel,
      status: "in_progress",
      resultNote: "",
      threadId: effectiveThreadId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    tasks.push(t);
    runCtx.runTaskIds.push(t.id);
    return t;
  };
  const tVision = makeTask(`Scan ${fileName} (OCR Extraction)`, "phi-3.5-vision");
  const tMath = makeTask("Verify Exact Line-Item Totals & Averages", "math-engine");
  const tNano = makeTask("Summarize & Answer Insights", "nano-analyst");
  tasks = await saveSwarmTasks(tasks);

  // Step 1: Phi-3.5 Vision scans the HD/zoomed receipt image (zero system bloat, clean multimodal turn!)
  const visionStart = Date.now();
  const scanPrompt = [
    `Transcribe every readable line from this receipt or shipping list accurately.`,
    `Format each line item on its own line as: Item Name - $Price`,
    `Also list Store/Merchant, Date, Subtotal, Tax, and Total if visible. Mark blurry parts [unclear] without guessing.`,
    userNote ? `User focus: ${userNote}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const visionRes = await callWorkerRpc("chat", {
    modelKey: HIGHER_MODELS[modelKey] ? modelKey : "phi-3.5-vision",
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: scanPrompt },
          { type: "image_url", image_url: { url: imageDataUrl } },
        ],
      },
    ],
    tools: [],
    temperature: 0.2,
    max_tokens: 1350,
  });
  const visionMs = Date.now() - visionStart;
  if (!visionRes || visionRes.ok === false) {
    tVision.status = "blocked";
    tVision.resultNote = visionRes?.error || "Enable Phi-3.5 Vision first";
    await saveSwarmTasks(tasks);
    return {
      ok: false,
      error: visionRes?.error || "Enable Phi-3.5 Vision first so it can scan the receipt image.",
    };
  }
  const rawScanText = extractThinkAndText(String(visionRes.message?.content ?? visionRes.text ?? "")).cleanedText.trim();
  const visionLabel = visionRes.modelLabel || HIGHER_MODELS["phi-3.5-vision"]?.label || "Phi 3.5 Vision";
  recordAuditStep(runCtx, {
    actor: visionLabel,
    modelKey: visionRes.modelKey || "phi-3.5-vision",
    engine: "webllm",
    action: "vision_ocr_scan",
    summary: `Scanned ${fileName} (${rawScanText.length} chars extracted)`,
    outputPreview: rawScanText.slice(0, 320),
    durationMs: visionMs,
    ok: true,
  });
  tVision.status = "completed";
  tVision.resultNote = `Extracted ${rawScanText.length} chars`;
  tVision.updatedAt = Date.now();

  // Step 2: Exact Deterministic Math Engine (eliminates LLM counting/addition errors!)
  const mathStart = Date.now();
  const stats = parseReceiptNumbersAndStats(rawScanText);
  const mathMs = Math.max(1, Date.now() - mathStart);
  const fmt = (n) => (n === null || n === undefined ? "N/A" : `$${Number(n).toFixed(2)}`);
  const statsLines = [
    `- **Items Detected:** ${stats.itemCount}`,
    `- **Verified Items Sum:** ${fmt(stats.itemsSum)}`,
    `- **Average Item Price:** ${fmt(stats.avgPrice)}`,
    `- **Highest Item:** ${stats.highestItem ? `${stats.highestItem.name} (${fmt(stats.highestItem.price)})` : "N/A"}`,
    `- **Lowest Item:** ${stats.lowestItem ? `${stats.lowestItem.name} (${fmt(stats.lowestItem.price)})` : "N/A"}`,
    `- **Tax Detected:** ${fmt(stats.tax)}`,
    `- **Computed Total (Items + Tax):** ${fmt(stats.computedTotal)}`,
    `- **Printed Total on Receipt:** ${fmt(stats.printedTotal)}`,
  ];
  if (stats.discrepancy !== null && Math.abs(stats.discrepancy) >= 0.02) {
    statsLines.push(`- **Math Check Notice:** Difference of ${fmt(Math.abs(stats.discrepancy))} between summed items and printed total (likely a blurry line or unlisted discount/fee — use 🔍 Zoom / Crop if needed).`);
  }
  const statsBlock = statsLines.join("\n");
  recordAuditStep(runCtx, {
    actor: "Exact Math & Stats Engine",
    modelKey: "math-engine",
    engine: "deterministic-math",
    action: "verify_totals",
    summary: `${stats.itemCount} item(s) · Sum ${fmt(stats.itemsSum)} · Avg ${fmt(stats.avgPrice)} · Total ${fmt(stats.printedTotal ?? stats.computedTotal)}`,
    outputPreview: statsBlock.slice(0, 320),
    durationMs: mathMs,
    ok: true,
  });
  tMath.status = "completed";
  tMath.resultNote = `${stats.itemCount} items, sum ${fmt(stats.itemsSum)}`;
  tMath.updatedAt = Date.now();

  // Step 3: Analyst Nano summarizes the scan + verified math (Aces in their places!)
  const nanoPrompt = [
    `You are Analyst Nano inside PulseBrowser OS. Phi-3.5 Vision just scanned a document (${fileName}) and the exact math engine computed verified totals.`,
    ``,
    `[VERIFIED MATH STATS]`,
    statsBlock,
    ``,
    `[PHI-3.5 VISION RAW SCAN]`,
    rawScanText.slice(0, 1600),
    ``,
    userNote ? `[USER QUESTION]: ${userNote}` : `[TASK]: Write a concise summary highlighting the store/category, key spending breakdown, average item cost, and any unreadable/missing items.`,
    `Use ONLY the verified numbers above. Do not invent items or prices.`,
  ].join("\n");

  const nanoStep = await runCleanSpecialistStep({
    modelKey: "nano-analyst",
    userPrompt: nanoPrompt,
    temperature: 0.15,
    max_tokens: 650,
    fallbackKeys: ["nano-summarizer", "nano-prime", modelKey],
  });
  const nanoSummary = nanoStep.ok
    ? nanoStep.text
    : `Scanned ${stats.itemCount} item(s) totaling ${fmt(stats.itemsSum)} (average ${fmt(stats.avgPrice)} per item).`;

  recordAuditStep(runCtx, {
    actor: nanoStep.modelLabel || "Analyst Nano (Math & Data)",
    modelKey: nanoStep.modelKey,
    engine: nanoStep.engine,
    action: "analyze_summarize",
    summary: `Summarized receipt & verified math (${nanoSummary.length} chars)`,
    outputPreview: nanoSummary.slice(0, 320),
    durationMs: nanoStep.durationMs,
    ok: nanoStep.ok,
  });
  tNano.status = "completed";
  tNano.resultNote = `Saved ${targetFile}`;
  tNano.updatedAt = Date.now();
  tasks = await saveSwarmTasks(tasks);

  // Build complete searchable markdown artifact saved to /receipt_analysis.md
  const itemTable =
    stats.items.length > 0
      ? [
          `| # | Item | Price |`,
          `|---:|---|---:|`,
          ...stats.items.map((it, idx) => `| ${idx + 1} | ${it.name} | ${fmt(it.price)} |`),
        ].join("\n")
      : "_No clear dollar prices parsed automatically — try 🔍 Zoom / Crop + 🧾 High-Contrast OCR Boost on the item section._";

  const fullMd = [
    `# Receipt / Document Swarm Analysis (${fileName})`,
    ``,
    `- **Generated:** ${new Date().toLocaleString()}`,
    `- **Vision Scanner:** ${visionLabel} (webllm)`,
    `- **Data Analyst:** ${nanoStep.modelLabel || "Analyst Nano"} (${nanoStep.engine})`,
    ``,
    `## 1. Analyst Nano Summary`,
    ``,
    nanoSummary,
    ``,
    `## 2. Verified Math & Statistics`,
    ``,
    statsBlock,
    ``,
    `## 3. Parsed Line Items`,
    ``,
    itemTable,
    ``,
    `## 4. Raw Phi-3.5 Vision Transcription`,
    ``,
    rawScanText,
    ``,
  ].join("\n");

  const rawFiles = {
    [targetFile]: {
      path: targetFile,
      content: fullMd,
      updatedAt: Date.now(),
    },
  };
  recordAuditStep(runCtx, {
    actor: "Swarm File Writer",
    modelKey: "virtual-fs",
    engine: "virtual-fs",
    action: "write_file",
    summary: `Saved ${targetFile} (${fullMd.length} chars) — ready for follow-up Q&A`,
    outputPreview: fullMd.slice(0, 260),
    durationMs: 1,
    ok: true,
  });

  const { normalized: normalizedFiles } = await mergeSwarmFiles(rawFiles, effectiveThreadId);
  const fileKeys = Object.keys(normalizedFiles);
  const runTasks = tasks.filter((t) => t.threadId === effectiveThreadId);
  const aiParticipants = [
    ...new Set(
      runCtx.auditLog
        .filter((s) => s.engine !== "virtual-fs" && s.engine !== "task-board" && s.engine !== "system")
        .map((s) => `${s.actor} (${s.engine})`)
    ),
  ];

  const finalText = [
    `**Analyst Nano Summary:**`,
    nanoSummary,
    ``,
    `**Verified Stats:**`,
    statsBlock,
    ``,
    `_Full data saved to \`${targetFile}\` & synced to the Shared AI Bus — you can now ask follow-up questions about this document in chat or \`/swarm\`!_`,
  ].join("\n");

  const ts = Date.now();
  const reportRecord = {
    threadId: effectiveThreadId,
    prompt: runCtx.prompt,
    modelKey: "phi-3.5-vision + nano-analyst",
    text: finalText,
    stats,
    fileKeys,
    files: normalizedFiles,
    tasks: runTasks,
    auditLog: runCtx.auditLog,
    aiParticipants,
    totalDurationMs: ts - startedAt,
    ts,
  };
  await appendSwarmReport(reportRecord);

  broadcastRuntime({
    type: "PB_HIGHER_AGENT_RESULT",
    threadId: effectiveThreadId,
    prompt: runCtx.prompt,
    text: finalText,
    modelKey: "phi-3.5-vision + nano-analyst",
    fileKeys,
    taskCount: runTasks.length,
    auditLog: runCtx.auditLog,
    aiParticipants,
    ts,
  });

  return { ok: true, ...reportRecord, result: finalText, runTasks };
}

export async function runHigherAgentTask({
  prompt,
  modelKey = null,
  threadId = null,
  resumeThread = false,
  tools = [],
  systemPrompt,
  sharedContext = "",
  realmSummary = "",
  realmIntelligence = [],
} = {}) {
  // SMART "ACES IN THEIR PLACES" GUARD:
  // Phi-3.5 Vision has use_function_calling=false and echoes raw "Available tools:[...]" JSON when pushed
  // through LangGraph JSON tool prompts. Route text-only swarm goals on Vision models directly into our
  // real Multi-AI Concert Pipeline so Security Nano + Phi-3.5 Vision (clean tools:[]) + Analyst Nano
  // collaborate cleanly with ZERO tool-schema echoes!
  const effectiveKey = modelKey || hostState.modelKey || lastProgressModelKey || "";
  const effectiveEntry = effectiveKey ? HIGHER_MODELS[effectiveKey] : null;
  const isVisionCoordinator = Boolean(
    effectiveEntry && (effectiveEntry.role === "Vision" || /vision/i.test(effectiveEntry.id || ""))
  );
  if (isVisionCoordinator && typeof prompt === "string") {
    return await runMultiAiConcert({
      prompt,
      targetFile: extractRequestedFilePath(prompt) || "/swarm_report.md",
      modelKey: effectiveKey,
      realmSummary,
      realmIntelligence,
    });
  }

  // Only switch WebLLM worker if an explicit WebLLM model key was requested AND Higher AI is enabled (not userDisabled)
  if (
    !hostState.userDisabled &&
    hostState.enabled &&
    modelKey &&
    HIGHER_MODELS[modelKey] &&
    modelKey !== lastProgressModelKey
  ) {
    const switchRes = await callWorkerRpc("switch", { modelKey });
    if (switchRes && switchRes.ok === false) {
      throw new Error(switchRes.error || `Failed to switch to model '${modelKey}'`);
    }
  }

  // Always use a fresh unique threadId unless caller explicitly requested resumeThread,
  // preventing MemorySaver collisions where /notes.md "already exists" across runs!
  const effectiveThreadId =
    resumeThread && threadId && threadId !== "default-thread"
      ? threadId
      : `swarm_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const runCtx = {
    runId: effectiveThreadId,
    threadId: effectiveThreadId,
    prompt: String(prompt || ""),
    startedAt: Date.now(),
    toolRoundCount: 0,
    maxToolRounds: 6,
    seenSignatures: new Set(),
    seenWrittenPaths: new Set(),
    auditLog: [],
    subAiOutputs: [],
    writtenFiles: {},
    runTaskIds: [],
    scratchpad: {},
    realmSummary: typeof realmSummary === "string" && realmSummary ? realmSummary : (hostState.realmSummary || ""),
    realmIntelligence: Array.isArray(realmIntelligence) ? realmIntelligence : (hostState.realmIntelligence || []),
    requestedFilePath: extractRequestedFilePath(prompt),
  };

  const prevRunContext = activeRunContext;
  activeRunContext = runCtx;

  const agent = buildHigherAgent({ modelKey, tools, systemPrompt, sharedContext, runContext: runCtx });
  const config = { configurable: { thread_id: effectiveThreadId }, recursionLimit: 24 };

  let result = null;
  let invokeWarning = null;
  try {
    result = await agent.invoke(
      { messages: [{ role: "user", content: prompt }] },
      config
    );
  } catch (invokeErr) {
    invokeWarning = invokeErr?.message || String(invokeErr);
    // Only rethrow if zero AI steps ever ran (e.g. Higher AI is turned Off & Nano is unavailable)
    if (
      runCtx.auditLog.length === 0 &&
      runCtx.subAiOutputs.length === 0 &&
      Object.keys(runCtx.writtenFiles).length === 0
    ) {
      activeRunContext = prevRunContext;
      throw invokeErr;
    }
    recordAuditStep(runCtx, {
      actor: "Swarm Recovery Guard",
      modelKey: "system",
      engine: "system",
      action: "graceful_stop",
      summary: `Recovered partial results safely (${invokeWarning.slice(0, 120)})`,
      outputPreview: "",
      durationMs: 0,
      ok: true,
    });
  } finally {
    activeRunContext = prevRunContext;
  }

  let state = null;
  try {
    state = await agent.getState(config);
  } catch (_) {}

  const rawMsgs = result?.messages || state?.values?.messages || [];
  const serializedMessages = serializeAgentMessages(rawMsgs);
  const finalAssistant = [...serializedMessages].reverse().find(
    (m) => (m.role === "ai" || m.role === "assistant") && String(m.content || "").trim()
  );
  let finalText = (finalAssistant?.content || "").trim();

  const rawFiles = {
    ...(state?.values?.files || {}),
    ...(result?.files || {}),
    ...runCtx.writtenFiles,
  };

  // Auto-save requested markdown/text artifact if the coordinator/sub-AIs produced content but skipped write_file
  const looksLikeLeakedToolJson = looksLikePromptOrToolEcho(finalText);
  let cleanProse = looksLikeLeakedToolJson ? "" : finalText;

  // Check if any real substantive non-echoed file content was already written by the agent
  const existingTargetText =
    runCtx.requestedFilePath && rawFiles[runCtx.requestedFilePath]
      ? extractVirtualFileText(rawFiles[runCtx.requestedFilePath]).trim()
      : "";
  const validExistingTarget = existingTargetText.length >= 60 && !looksLikePromptOrToolEcho(existingTargetText);
  const hasRealContent =
    cleanProse.length >= 60 ||
    runCtx.subAiOutputs.some(
      (o) => String(o.output || "").trim().length >= 60 && !looksLikePromptOrToolEcho(o.output)
    ) ||
    validExistingTarget;

  // REAL CONTENT GUARANTEE: If the tool loop ended early or echoed tool schemas,
  // run ONE clean direct plain-text generation pass (tools: []) with automatic Nano fallback!
  if (!hasRealContent) {
    const cleanGoal =
      String(runCtx.prompt || "")
        .replace(
          /\b(create one task with manage_swarm_tasks|mark the task complete|using write_file|call list_registered_models|use web_search|use execute_swarm_plan|use fetch_and_read_page|use read_active_browser_tab)\b/gi,
          ""
        )
        .trim() || runCtx.prompt;
    const directStep = await runCleanSpecialistStep({
      modelKey: modelKey || hostState.modelKey || lastProgressModelKey || "nano-prime",
      userPrompt: `You are Higher AI (AI Overmind), a local WebGPU specialist inside PulseBrowser OS (PulseWorld.net). Complete this request directly in clear, well-structured Markdown with helpful sections and concrete details (no raw JSON or tool calls):\n\n${cleanGoal}`,
      temperature: 0.45,
      max_tokens: 1400,
      fallbackKeys: ["nano-summarizer", "nano-prime"],
    });
    if (directStep.ok) {
      cleanProse = directStep.text;
      finalText = directStep.text;
      recordAuditStep(runCtx, {
        actor: directStep.modelLabel,
        modelKey: directStep.modelKey,
        engine: directStep.engine,
        action: "draft_report",
        summary: `Generated full response (${directStep.text.length} chars)`,
        outputPreview: directStep.text.slice(0, 320),
        durationMs: directStep.durationMs,
        ok: true,
      });
    }
  }

  if (runCtx.requestedFilePath && !validExistingTarget) {
    const synthesizedMd = buildAutoSynthesizedMarkdown(runCtx, cleanProse);
    rawFiles[runCtx.requestedFilePath] = {
      path: runCtx.requestedFilePath,
      content: synthesizedMd,
      updatedAt: Date.now(),
    };
    recordAuditStep(runCtx, {
      actor: "Swarm File Writer",
      modelKey: modelKey || hostState.modelKey || "auto",
      engine: "virtual-fs",
      action: "write_file",
      summary: `Saved ${runCtx.requestedFilePath} (${synthesizedMd.length} chars)`,
      outputPreview: synthesizedMd.slice(0, 260),
      durationMs: 1,
      ok: true,
    });
  }

  const { normalized: normalizedFiles } = await mergeSwarmFiles(rawFiles, effectiveThreadId);
  const fileKeys = Object.keys(normalizedFiles);

  // Auto-complete tasks created during THIS run once outputs/files are produced so tasks never stick at pending
  // (Preserves "blocked" status on failed execute_swarm_plan tasks)
  let tasks = await loadSwarmTasks();
  if (runCtx.runTaskIds.length > 0 && (fileKeys.length > 0 || cleanProse || runCtx.subAiOutputs.length > 0)) {
    let changed = false;
    const note =
      fileKeys.length > 0
        ? `Saved ${fileKeys.join(", ")}`
        : cleanProse.slice(0, 120) || "Completed during swarm run";
    for (const t of tasks) {
      if (runCtx.runTaskIds.includes(t.id) && t.status !== "completed" && t.status !== "blocked") {
        t.status = "completed";
        t.resultNote = t.resultNote || note;
        t.updatedAt = Date.now();
        changed = true;
      }
    }
    if (changed) {
      tasks = await saveSwarmTasks(tasks);
    }
  }

  // Synthesize readable final answer if raw JSON leaked or prose is still empty
  if (!cleanProse) {
    const summaryParts = [];
    if (runCtx.subAiOutputs.length > 0) {
      summaryParts.push(
        runCtx.subAiOutputs
          .map((o) => `**${o.actor} (${o.role}):** ${o.output.slice(0, 480)}`)
          .join("\n\n")
      );
    }
    if (fileKeys.length > 0) {
      summaryParts.push(`Saved virtual file(s): ${fileKeys.join(", ")}.`);
    }
    const runTasksCompleted = tasks.filter(
      (t) => runCtx.runTaskIds.includes(t.id) && t.status === "completed"
    ).length;
    if (runCtx.runTaskIds.length > 0) {
      summaryParts.push(`Completed ${runTasksCompleted}/${runCtx.runTaskIds.length} swarm task(s) in this run.`);
    }
    if (summaryParts.length === 0) {
      summaryParts.push("Swarm run completed.");
    }
    finalText = summaryParts.join("\n\n");
  } else {
    finalText = cleanProse;
  }

  const runTasks = tasks.filter((t) => t.threadId === effectiveThreadId);
  const aiParticipants = [
    ...new Set(
      runCtx.auditLog
        .filter(
          (s) =>
            s.engine !== "task-board" &&
            s.engine !== "system" &&
            s.engine !== "scratchpad" &&
            s.engine !== "virtual-fs"
        )
        .map((s) => `${s.actor} (${s.engine})`)
    ),
  ];
  const resolvedModelKey = modelKey || hostState.modelKey || lastProgressModelKey || "auto";
  const ts = Date.now();

  const reportRecord = {
    threadId: effectiveThreadId,
    prompt: runCtx.prompt,
    modelKey: resolvedModelKey,
    text: finalText,
    fileKeys,
    files: normalizedFiles,
    tasks: runTasks.length > 0 ? runTasks : tasks.slice(-8),
    auditLog: runCtx.auditLog,
    aiParticipants,
    totalDurationMs: ts - runCtx.startedAt,
    ts,
    };
    await appendSwarmReport(reportRecord);
    const responsePayload = {
    ok: true,
    threadId: effectiveThreadId,
    modelKey: resolvedModelKey,
    text: finalText,
    result: finalText,
    messages: serializedMessages,
    files: normalizedFiles,
    rawFiles,
    tasks,
    runTasks,
    auditLog: runCtx.auditLog,
    aiParticipants,
    totalDurationMs: ts - runCtx.startedAt,
    ts,
    };
    broadcastRuntime({
    type: "PB_HIGHER_AGENT_RESULT",
    threadId: effectiveThreadId,
    prompt,
    text: finalText,
    modelKey: resolvedModelKey,
    files: normalizedFiles,
    fileKeys,
    tasks: runTasks.length > 0 ? runTasks : tasks,
    allTaskCount: tasks.length,
    auditLog: runCtx.auditLog,
    aiParticipants,
    totalDurationMs: ts - runCtx.startedAt,
    taskCount: runTasks.length > 0 ? runTasks.length : tasks.length,
    ts,
    });
    return responsePayload;
    }

// Re-export bundled LangChain/DeepAgents symbols for clean inspection/debugging
export {
  BaseChatModel,
  AIMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
  MemorySaver,
  z,
  tool,
  createDeepAgent,
  StateBackend,
  zodToJsonSchema,
};

// Expose debug handle on offscreen window for Chrome DevTools verification
if (typeof globalThis !== "undefined") {
  globalThis.__PBHigherAI = {
    MODEL_REGISTRY,
    DEFAULT_SWARM_TOOLS,
    NANO_MODELS,
    PBHigherChatModel,
    buildHigherAgent,
    runHigherAgentTask,
    checkChromeNanoAvailable,
    loadSwarmTasks,
    loadSwarmFiles,
    loadSwarmReports,
    extractToolCallsFromText,
    callWorkerRpc,
    getHostState: () => ({ ...hostState }),
  };
}

// Worker is spawned lazily on first active RPC so disabled/web-page contexts stay zero-overhead.

// ============================================================================
//  MV3 RUNTIME MESSAGE ROUTER (guarded by hoisted IS_EMBEDDED_IFRAME above
//  so embedded iframes NEVER race Chrome's MV3 Offscreen Document!)
// ============================================================================
if (!IS_EMBEDDED_IFRAME && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage && typeof chrome.runtime.onMessage.addListener === "function") {
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.target !== "pb-offscreen-ai") return;

  (async () => {
    try {
      const verifiedRecord = readLocalVerifiedVramRecord();

      if (Array.isArray(msg.registerWebLLMModels)) {
        MODEL_REGISTRY.registerWebLLMModels(msg.registerWebLLMModels);
      }

      if (msg.op === "mellowtel_status") {
        sendResponse({ ok: true, offscreenMellowtel: { ...offscreenMellowtelState } });
        return;
      }

      if (msg.op === "transformers_status") {
        const tfStatus = await initTransformersWebNN();
        const [cachedModels, cachedTransformers] = await Promise.all([
          detectAllCachedModels().catch(() => []),
          detectCachedTransformersModels().catch(() => []),
        ]);
        sendResponse({
          ok: true,
          transformers: tfStatus,
          cachedModels,
          cachedTransformers,
          offscreenMellowtel: { ...offscreenMellowtelState },
        });
        return;
      }

      if (msg.op === "cached_models") {
        const [cachedModels, cachedTransformers] = await Promise.all([
          detectAllCachedModels().catch(() => []),
          detectCachedTransformersModels().catch(() => []),
        ]);
        sendResponse({
          ok: true,
          cachedModels,
          cachedTransformers,
          count: cachedModels.length,
          visionCached: cachedModels.some((m) => m.vision || m.key === "phi-3.5-vision"),
        });
        return;
      }

      if (msg.op === "analyze_image_webnn") {
        const analysis = await analyzeImageLocalVision(msg.imageDataUrl || "");
        sendResponse(analysis);
        return;
      }

      if (msg.op === "ping") {
        if (!hostState.userDisabled) {
          getOrCreateWorker();
        }
        const nanoStatus = await checkChromeNanoAvailable();
        sendResponse({
          ok: true,
          registry: MODEL_REGISTRY.getCounts(),
          nano: nanoStatus,
          deepAgentReady: true,
          transformers: getTransformersStatus(),
          offscreenMellowtel: { ...offscreenMellowtelState },
        });
        return;
      }

      if (msg.op === "register_models") {
        const counts = MODEL_REGISTRY.registerWebLLMModels(msg.models || []);
        const res = await callWorkerRpc("register_models", {
          nano: MODEL_REGISTRY.nano,
          webllm: Array.from(MODEL_REGISTRY.webllmModels),
        });
        sendResponse({ ok: true, registry: counts, worker: res });
        return;
      }

      if (msg.op === "select") {
        const res = await enqueueControl(async () => {
          if (msg.modelKey && isKnownHigherKey(msg.modelKey)) {
            hostState.modelKey = msg.modelKey;
            hostState.engine = isTransformersModelKey(msg.modelKey) ? "transformers" : "webllm";
          }
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            mergeHostHydrateState(msg.hydrateState);
          }
          if (hostState.engine === "transformers" || !worker) {
            return { ok: true, modelKey: hostState.modelKey, engine: hostState.engine };
          }
          return await callWorkerRpc("select", { modelKey: hostState.modelKey });
        });
        sendResponse(res || { ok: true, modelKey: hostState.modelKey, engine: hostState.engine });
        return;
      }

      if (msg.op === "status") {
        if (msg.hydrateState && typeof msg.hydrateState === "object") {
          mergeHostHydrateState(msg.hydrateState);
        }
        const nanoStatus = await checkChromeNanoAvailable();
        // Fast path 0: Active Transformers.js model — never block on or spawn a WebLLM worker!
        if (hostState.engine === "transformers" || isTransformersModelKey(hostState.modelKey)) {
          sendResponse({
            ...buildFastStatusSnapshot(),
            nano: nanoStatus,
            deepAgentReady: true,
            registry: MODEL_REGISTRY.getCounts(),
          });
          return;
        }
        // Fast path 1: If disabled and no worker is running, answer immediately without spawning a worker!
        if (hostState.userDisabled && !worker) {
          sendResponse({
            ...buildFastStatusSnapshot({ loadingOverride: false }),
            nano: nanoStatus,
            deepAgentReady: true,
            registry: MODEL_REGISTRY.getCounts(),
          });
          return;
        }
        // Fast path 2: If worker is actively downloading/compiling WebAssembly, NEVER block status for 120s!
        if (lastProgressStage === "loading" && !hostState.userDisabled) {
          sendResponse({
            ...buildFastStatusSnapshot({ loadingOverride: true }),
            nano: nanoStatus,
            deepAgentReady: true,
            registry: MODEL_REGISTRY.getCounts(),
          });
          return;
        }
        if (msg.hydrateState && typeof msg.hydrateState === "object") {
          await callWorkerRpc(
            "hydrate",
            { ...hostState, force: Boolean(msg.hydrateState.force || hostState.userDisabled), verifiedRecord },
            STATUS_RPC_TIMEOUT_MS
          );
        }
        const res = await callWorkerRpc(
          "status",
          {
            autoResume: hostState.userDisabled ? false : Boolean(msg.autoResume),
            refreshGpu: Boolean(msg.refreshGpu),
            verifiedRecord,
          },
          STATUS_RPC_TIMEOUT_MS
        );
        const finalStatus = (res && res.ok) ? res : buildFastStatusSnapshot();
        sendResponse({
          ...finalStatus,
          transformersStatus: getTransformersStatus(),
          nano: nanoStatus,
          deepAgentReady: true,
          registry: MODEL_REGISTRY.getCounts(),
        });
        return;
      }

      if (msg.op === "enable") {
        if (msg.hydrateState && typeof msg.hydrateState === "object") {
          mergeHostHydrateState(msg.hydrateState);
        }
        // Enabling a Gemini Nano profile must NEVER flip WebLLM userDisabled off or start a WebLLM download!
        if (msg.modelKey && MODEL_REGISTRY.isNanoModel(msg.modelKey)) {
          const nano = await checkChromeNanoAvailable();
          sendResponse({
            ok: nano.available,
            engine: "chrome-nano",
            modelKey: msg.modelKey,
            modelLabel: `Gemini Nano (${msg.modelKey})`,
            ready: nano.available,
            nano,
            error: nano.available ? undefined : `Chrome Gemini Nano unavailable (${nano.state})`,
          });
          return;
        }

        // Real local Transformers.js v4 ONNX / WebGPU / WebNN pipeline enable path
        const tfRequested =
          (msg.modelKey && isTransformersModelKey(msg.modelKey))
            ? msg.modelKey
            : (hostState.modelKey && isTransformersModelKey(hostState.modelKey) ? hostState.modelKey : null);
        if (tfRequested) {
          const tfLabel = formatTransformersLabel(tfRequested);
          resetWorker("Switching offscreen GPU to Transformers.js: " + tfRequested);
          const tfRes = await enqueueControl(async () => {
            hostState.enabled = true;
            hostState.userDisabled = false;
            hostState.modelKey = tfRequested;
            hostState.engine = "transformers";
            lastProgressStage = "loading";
            lastProgressModelKey = tfRequested;
            lastProgressPayload = {
              stage: "loading",
              modelKey: tfRequested,
              modelLabel: tfLabel,
              progress: 0.02,
              text: `Initializing ${tfLabel} on ONNX WebGPU/WebNN…`,
            };
            broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });

            const loaded = await loadPipeline(tfRequested, {
              ignoreHeroGpuGuardrail: true,
              maxVramMB: lastGpuInfo?.vramMB || 32768,
              onProgress: (evt) => {
                if (hostState.userDisabled || hostState.modelKey !== tfRequested) return;
                lastProgressStage = evt.stage === "ready" ? "ready" : "loading";
                lastProgressModelKey = tfRequested;
                lastProgressPayload = {
                  stage: lastProgressStage,
                  modelKey: tfRequested,
                  modelLabel: tfLabel,
                  progress: typeof evt.progress === "number" ? evt.progress : 0,
                  text: evt.text || `Loading ${tfLabel}…`,
                };
                broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
              },
            });

            if (!loaded.ok) {
              lastProgressStage = "error";
              lastProgressPayload = {
                stage: "error",
                modelKey: tfRequested,
                modelLabel: tfLabel,
                progress: 0,
                text: loaded.error || "Transformers model failed to load",
              };
              broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
              return { ok: false, engine: "transformers", modelKey: tfRequested, modelLabel: tfLabel, error: loaded.error };
            }

            lastProgressStage = "ready";
            lastProgressPayload = {
              stage: "ready",
              modelKey: loaded.catalogKey || tfRequested,
              modelLabel: loaded.label || tfLabel,
              progress: 1,
              text: `${loaded.label || tfLabel} Ready on ${String(loaded.device || "webgpu").toUpperCase()} 🧠`,
            };
            broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
            return {
              ok: true,
              engine: "transformers",
              device: loaded.device,
              modelKey: loaded.catalogKey || tfRequested,
              modelLabel: loaded.label || tfLabel,
              ready: true,
              loading: false,
              gpuInfo: lastGpuInfo,
              transformersStatus: getTransformersStatus(),
            };
          });
          sendResponse(tfRes);
          return;
        }

        // Switching back to WebLLM — unload any heavy Transformers pipelines to free VRAM
        await unloadAllPipelines().catch(() => {});
        hostState.engine = "webllm";

        const requestedPre = (msg.modelKey && HIGHER_MODELS[msg.modelKey])
          ? msg.modelKey
          : (hostState.modelKey && HIGHER_MODELS[hostState.modelKey] ? hostState.modelKey : null);
        // Preemptively kill any different in-flight download before entering queue
        if (lastProgressStage === "loading" && requestedPre && lastProgressModelKey && lastProgressModelKey !== requestedPre) {
          resetWorker("Preempted previous download to enable " + requestedPre);
        }
        const res = await enqueueControl(async () => {
          const requestedKey = requestedPre;
          hostState.enabled = true;
          hostState.userDisabled = false;
          hostState.engine = "webllm";
          if (requestedKey) hostState.modelKey = requestedKey;

          if (
            lastProgressStage === "error" ||
            (lastProgressStage === "loading" && requestedKey && lastProgressModelKey && lastProgressModelKey !== requestedKey)
          ) {
            resetWorker("Respawning worker before enabling " + (requestedKey || "selected model"));
          }
          await callWorkerRpc("hydrate", { ...hostState, force: true, verifiedRecord });
          let enableRes = await callWorkerRpc("enable", {
            modelKey: requestedKey,
            refreshGpu: Boolean(msg.refreshGpu),
            verifiedRecord,
          });
          if (!enableRes || !enableRes.ok) {
            resetWorker("Respawning worker after enable failure");
            await callWorkerRpc("hydrate", { ...hostState, force: true, verifiedRecord });
            enableRes = await callWorkerRpc("enable", {
              modelKey: requestedKey,
              refreshGpu: Boolean(msg.refreshGpu),
              verifiedRecord,
            });
          }
          if (enableRes && enableRes.ok && enableRes.modelKey) {
            hostState.modelKey = enableRes.modelKey;
          }
          return enableRes;
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "switch") {
        const newKey = msg.modelKey;
        if (!newKey || !isKnownHigherKey(newKey)) {
          sendResponse({ ok: false, error: "Unknown model: " + newKey });
          return;
        }
        if (isTransformersModelKey(newKey)) {
          const tfLabel = formatTransformersLabel(newKey);
          resetWorker("Switching offscreen GPU to Transformers.js: " + newKey);
          const tfRes = await enqueueControl(async () => {
            hostState.enabled = true;
            hostState.userDisabled = false;
            hostState.modelKey = newKey;
            hostState.engine = "transformers";
            lastProgressStage = "loading";
            lastProgressModelKey = newKey;
            lastProgressPayload = {
              stage: "loading",
              modelKey: newKey,
              modelLabel: tfLabel,
              progress: 0.02,
              text: `Switching to ${tfLabel} (ONNX WebGPU/WebNN)…`,
            };
            broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });

            const loaded = await loadPipeline(newKey, {
              ignoreHeroGpuGuardrail: true,
              maxVramMB: lastGpuInfo?.vramMB || 32768,
              onProgress: (evt) => {
                if (hostState.userDisabled || hostState.modelKey !== newKey) return;
                lastProgressStage = evt.stage === "ready" ? "ready" : "loading";
                lastProgressModelKey = newKey;
                lastProgressPayload = {
                  stage: lastProgressStage,
                  modelKey: newKey,
                  modelLabel: tfLabel,
                  progress: typeof evt.progress === "number" ? evt.progress : 0,
                  text: evt.text || `Loading ${tfLabel}…`,
                };
                broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
              },
            });

            if (!loaded.ok) {
              lastProgressStage = "error";
              lastProgressPayload = {
                stage: "error",
                modelKey: newKey,
                modelLabel: tfLabel,
                progress: 0,
                text: loaded.error || "Transformers model failed to load",
              };
              broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
              return { ok: false, engine: "transformers", modelKey: newKey, modelLabel: tfLabel, error: loaded.error };
            }

            lastProgressStage = "ready";
            lastProgressPayload = {
              stage: "ready",
              modelKey: loaded.catalogKey || newKey,
              modelLabel: loaded.label || tfLabel,
              progress: 1,
              text: `${loaded.label || tfLabel} Ready on ${String(loaded.device || "webgpu").toUpperCase()} 🧠`,
            };
            broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...lastProgressPayload });
            return {
              ok: true,
              engine: "transformers",
              device: loaded.device,
              modelKey: loaded.catalogKey || newKey,
              modelLabel: loaded.label || tfLabel,
              ready: true,
              loading: false,
              transformersStatus: getTransformersStatus(),
            };
          });
          sendResponse(tfRes);
          return;
        }

        // Switching back to WebLLM — release Transformers VRAM cleanly
        await unloadAllPipelines().catch(() => {});
        hostState.engine = "webllm";

        // HARD PREEMPT: Whenever switching to ANY DIFFERENT model (whether the old one was loading, ready, or errored),
        // terminate and respawn a fresh clean worker immediately so old WebGPU buffers, background shard downloads,
        // and stale engines can NEVER stall the new model ("Starting to Build His DNA 🧬") or answer as the wrong model!
        const switchingDifferentModel = Boolean(lastProgressModelKey && lastProgressModelKey !== newKey);
        if (lastProgressStage === "error" || switchingDifferentModel || (lastProgressStage === "loading" && lastProgressModelKey !== newKey)) {
          resetWorker("Clean worker respawn to switch to " + newKey);
        }
        const res = await enqueueControl(async () => {
          hostState.enabled = true;
          hostState.userDisabled = false;
          hostState.modelKey = newKey;
          hostState.engine = "webllm";

          if (lastProgressStage === "error" || (lastProgressModelKey && lastProgressModelKey !== newKey)) {
            resetWorker("Respawning fresh worker for " + newKey);
          }
          await callWorkerRpc("hydrate", { ...hostState, force: true, verifiedRecord });
          let switchRes = await callWorkerRpc("switch", { modelKey: newKey });
          if (!switchRes || !switchRes.ok) {
            resetWorker("Respawning worker after switch failure");
            await callWorkerRpc("hydrate", { ...hostState, force: true, verifiedRecord });
            switchRes = await callWorkerRpc("switch", { modelKey: newKey });
          }
          return switchRes;
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "tavily") {
        // Server-side proxy (PULSE-SERVER-WEBSEARCH) now owns TAVILY_API_KEY securely — zero keys stored in extension!
        sendResponse({ ok: true, mode: "netlify-secure-proxy" });
        return;
      }

      if (msg.op === "concert") {
        if (typeof msg.realmSummary === "string" && msg.realmSummary) {
          hostState.realmSummary = msg.realmSummary;
        }
        if (Array.isArray(msg.realmIntelligence) && msg.realmIntelligence.length > 0) {
          hostState.realmIntelligence = msg.realmIntelligence;
        }
        const res = await runMultiAiConcert({
          prompt: msg.prompt || "",
          targetFile: msg.targetFile || "/swarm_report.md",
          modelKey: msg.modelKey || null,
          securityData: msg.securityData || null,
          realmSummary: typeof msg.realmSummary === "string" && msg.realmSummary ? msg.realmSummary : (hostState.realmSummary || ""),
          realmIntelligence: Array.isArray(msg.realmIntelligence)
            ? msg.realmIntelligence
            : (hostState.realmIntelligence || []),
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "disable") {
        // HARD PREEMPTIVE CANCEL — NEVER wait behind enqueueControl or a busy downloading worker!
        hostState.enabled = false;
        hostState.userDisabled = true;
        if (msg.hydrateState && msg.hydrateState.modelKey && isKnownHigherKey(msg.hydrateState.modelKey)) {
          hostState.modelKey = msg.hydrateState.modelKey;
          hostState.engine = isTransformersModelKey(msg.hydrateState.modelKey) ? "transformers" : "webllm";
        }
        // Terminate WebLLM worker AND dispose any loaded Transformers ONNX pipelines immediately
        resetWorker("Disabled by user");
        await unloadAllPipelines().catch(() => {});
        broadcastRuntime({
          type: "PB_HIGHER_PROGRESS",
          stage: "disabled",
          modelKey: hostState.modelKey,
          modelLabel: getHigherModelLabel(hostState.modelKey),
          progress: 0,
          text: "AI disabled by user.",
        });
        sendResponse({ ok: true, enabled: false, userDisabled: true, modelKey: hostState.modelKey });
        return;
      }

      if (msg.hydrateState && typeof msg.hydrateState === "object") {
        mergeHostHydrateState(msg.hydrateState);
        if (hostState.engine !== "transformers") {
          await callWorkerRpc("hydrate", { ...hostState, force: Boolean(msg.hydrateState.force), verifiedRecord });
        }
      }

      if (msg.op === "ask") {
        // Strict Model Integrity Guard: Verify live worker ready/loading state BEFORE blocking,
        // so a stale "loading (80%)" progress tick can NEVER block a model that already finished loading!
        const requestedAskKey =
          (msg.modelKey && HIGHER_MODELS[msg.modelKey])
            ? msg.modelKey
            : (hostState.modelKey || lastProgressModelKey || null);
        const activeAskEntry = requestedAskKey && HIGHER_MODELS[requestedAskKey] ? HIGHER_MODELS[requestedAskKey] : null;
        if (hostState.enabled && !hostState.userDisabled && lastProgressStage === "loading" && activeAskEntry) {
          let workerStatus = null;
          if (worker) {
            try {
              workerStatus = await callWorkerRpc("status", {}, 1800);
            } catch (_) {}
          }
          if (workerStatus && workerStatus.ready && (!requestedAskKey || workerStatus.modelKey === requestedAskKey)) {
            // Heal stale progress flag immediately — model is actually Ready in GPU memory!
            lastProgressStage = "ready";
            lastProgressModelKey = workerStatus.modelKey || requestedAskKey;
            lastProgressPayload = {
              stage: "ready",
              modelKey: lastProgressModelKey,
              modelLabel: activeAskEntry.label,
              progress: 1,
              text: `${activeAskEntry.label} Ready 🧠`,
            };
          } else if (!workerStatus || (workerStatus.loading && !workerStatus.ready)) {
            const pct = Math.round((workerStatus?.lastProgress?.progress ?? lastProgressPayload?.progress ?? 0) * 100);
            const loadingNote =
              `⏳ **${activeAskEntry.label}** is currently downloading/loading (${pct > 0 ? pct + "%" : "initializing"}). ` +
              `Please wait until it shows **Ready** before chatting with it — or pick one of your **💾 Cache-Ready AIs** from the dropdown for instant answers!`;
            broadcastRuntime({
              type: "PB_HIGHER_REPLY",
              id: msg.promptId,
              prompt: typeof msg.prompt === "string" ? msg.prompt : "[Prompt]",
              text: loadingNote,
              modelKey: requestedAskKey,
              modelLabel: `${activeAskEntry.label} (Loading)`,
              error: false,
              ts: Date.now(),
            });
            sendResponse({ ok: true, id: msg.promptId, loadingBlocked: true });
            return;
          } else if (workerStatus && !workerStatus.loading) {
            // Worker is idle (not downloading) — clear stale loading stage and let runAsk load cleanly
            lastProgressStage = workerStatus.ready ? "ready" : null;
          }
        }

        if (typeof msg.realmSummary === "string" && msg.realmSummary) {
          const cleanSum = filterCleanRealmSummary(msg.realmSummary);
          if (cleanSum) hostState.realmSummary = cleanSum;
        }
        if (Array.isArray(msg.realmIntelligence) && msg.realmIntelligence.length > 0) {
          const cleanLinks = filterCleanRealmLinks(msg.realmIntelligence);
          if (cleanLinks.length > 0) hostState.realmIntelligence = cleanLinks;
        }
        const promptStr = typeof msg.prompt === "string" ? msg.prompt : "";
        const liveRealmLinks = filterCleanRealmLinks(
          Array.isArray(msg.realmIntelligence) && msg.realmIntelligence.length > 0
            ? msg.realmIntelligence
            : (hostState.realmIntelligence || [])
        );
        const liveRealmSummary = filterCleanRealmSummary(
          typeof msg.realmSummary === "string" && msg.realmSummary
            ? msg.realmSummary
            : (hostState.realmSummary || "")
        );

        const needsTools = Boolean(promptStr) && /\b(search the web|look up|read (?:the )?(?:current tab|this page)|selected text|highlighted text|latest news|price of|belize|san pedro|ambergris|sargassum|power outage|power fluctuation|check (?:my )?emails?|important emails?|inbox|unread emails?|email subjects?|send (?:an )?email|email [^\s@]+@[^\s@]+|realm\s*links?|realm\s*intelligence)\b/i.test(
          promptStr
        );
        if (needsTools) {
          const agentRes = await runHigherAgentTask({
            prompt: promptStr,
            modelKey: msg.modelKey || hostState.modelKey || "nano-prime",
            sharedContext: typeof msg.sharedContext === "string" ? msg.sharedContext : "",
            realmSummary: liveRealmSummary,
            realmIntelligence: liveRealmLinks,
          });
          const finalText = String(agentRes?.text || agentRes?.result || "").trim();
          sendResponse({ ...agentRes, ok: Boolean(agentRes?.ok !== false), handledByAgent: true, text: finalText });
          return;
        }

        // Inject compact free realmSummary + top Google-ranked realmIntelligence links + $0 Free-First live web search
        // whenever the user asks a "current / who is / latest / today / 2025 / 2026 / president / news" question!
        let enrichedSharedContext = typeof msg.sharedContext === "string" ? msg.sharedContext : "";
        const needsFreeLiveWeb =
          Boolean(promptStr) &&
          /\b(current|currently|right now|today|today's|as of now|who is|who's|who are|latest|recent|2025|2026|president|vice president|ceo|governor|mayor|prime minister|score|stock|weather|news|what happened|when is|where is|hours for)\b/i.test(
            promptStr
          );
        if (needsFreeLiveWeb) {
          try {
            const wsRes = await fetch("https://www.pulseworld.net/.netlify/functions/PULSE-SERVER-WEBSEARCH", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                query: promptStr.slice(0, 260),
                mode: "free",
                maxResults: 3,
                realmLinks: liveRealmLinks.slice(0, 12),
                realmSummary: liveRealmSummary.slice(0, 600),
              }),
            }).then((r) => r.json());
            if (wsRes?.ok && Array.isArray(wsRes.results) && wsRes.results.length > 0) {
              const liveFacts = wsRes.results
                .map((r, i) => `[${i + 1}] ${r.title}: ${r.snippet} (${r.url})`)
                .join("\n")
                .slice(0, 1400);
              const liveBlock =
                `[LIVE VERIFIED WEB SEARCH RESULTS (${wsRes.provider || "free-web"} — $0 cost, MUST USE AS GROUND TRUTH OVER OLDER TRAINING DATA)]\n` +
                liveFacts;
              enrichedSharedContext = enrichedSharedContext
                ? `${liveBlock}\n\n${enrichedSharedContext}`
                : liveBlock;
            }
          } catch (_) {}
        }
        if (promptStr && (liveRealmLinks.length > 0 || liveRealmSummary)) {
          const realmParts = [];
          if (liveRealmSummary) {
            realmParts.push(`[ACTIVE PAGE REALM SUMMARY]: ${liveRealmSummary.slice(0, 600)}`);
          }
          if (liveRealmLinks.length > 0) {
            const topLinks = liveRealmLinks
              .slice(0, 6)
              .map((l, idx) => `#${l.rank || idx + 1} ${l.text || l.host || ""}: ${l.href}`)
              .join(" | ");
            realmParts.push(`[REALM INTELLIGENCE — Ranked Non-Google Links]: ${topLinks}`);
          }
          if (realmParts.length > 0) {
            enrichedSharedContext = [enrichedSharedContext, realmParts.join("\n")].filter(Boolean).join("\n\n").slice(0, 1800);
          }
        }

        // Route directly to real local Transformers.js v4 ONNX inference when a Transformers model is active!
        const activeTfKey =
          (msg.modelKey && isTransformersModelKey(msg.modelKey))
            ? msg.modelKey
            : (hostState.engine === "transformers" && isTransformersModelKey(hostState.modelKey) ? hostState.modelKey : null);
        if (activeTfKey) {
          const tfLabel = formatTransformersLabel(activeTfKey);
          let lastEmitAt = 0;
          const tfInfRes = await runTransformersInference(activeTfKey, msg.prompt, {
            sharedContext: enrichedSharedContext,
            recentTurns: Array.isArray(msg.recentTurns) ? msg.recentTurns : [],
            systemPrompt: msg.systemPrompt || undefined,
            maxVramMB: lastGpuInfo?.vramMB || 32768,
            ignoreHeroGpuGuardrail: true,
            onProgress: (evt) => {
              broadcastRuntime({
                type: "PB_HIGHER_PROGRESS",
                stage: evt.stage === "ready" ? "ready" : "loading",
                modelKey: activeTfKey,
                modelLabel: tfLabel,
                progress: typeof evt.progress === "number" ? evt.progress : 0,
                text: evt.text || `Loading ${tfLabel}…`,
              });
            },
            onToken: (_chunk, fullSoFar) => {
              if (msg.silentBroadcast) return;
              const now = Date.now();
              if (now - lastEmitAt < 120) return;
              lastEmitAt = now;
              const { think, cleanedText } = extractThinkAndText(fullSoFar);
              broadcastRuntime({
                type: "PB_HIGHER_STREAM",
                id: msg.promptId,
                prompt: typeof msg.prompt === "string" ? msg.prompt : "[Prompt]",
                text: cleanedText || fullSoFar,
                think: think || "",
                modelKey: activeTfKey,
                modelLabel: tfLabel,
                ts: now,
              });
            },
          });

          const rawReply = tfInfRes.ok
            ? String(tfInfRes.text || "").trim()
            : `❌ ${tfInfRes.error || "Transformers inference failed"}`;
          const { think, cleanedText } = extractThinkAndText(rawReply);
          const finalReply = cleanedText || rawReply || "(Empty response)";

          if (!msg.silentBroadcast) {
            broadcastRuntime({
              type: "PB_HIGHER_REPLY",
              id: msg.promptId,
              prompt: typeof msg.prompt === "string" ? msg.prompt : "[Prompt]",
              text: finalReply,
              think: think || "",
              image: tfInfRes.dataUrl || tfInfRes.imageUrl || null,
              modelKey: activeTfKey,
              modelLabel: tfInfRes.modelLabel || tfLabel,
              engine: "transformers",
              device: tfInfRes.device || "webgpu",
              error: !tfInfRes.ok,
              ts: Date.now(),
            });
          }
          sendResponse({
            ok: tfInfRes.ok,
            id: msg.promptId,
            engine: "transformers",
            device: tfInfRes.device || "webgpu",
            modelKey: activeTfKey,
            modelLabel: tfInfRes.modelLabel || tfLabel,
            text: finalReply,
            error: tfInfRes.ok ? undefined : tfInfRes.error,
          });
          return;
        }

        if (msg.silentBroadcast && msg.promptId) {
          silentBroadcastPromptIds.add(msg.promptId);
        }
        const res = await callWorkerRpc("ask", {
          promptId: msg.promptId,
          prompt: msg.prompt,
          modelKey: hostState.modelKey || null,
          sharedContext: enrichedSharedContext,
          recentTurns: Array.isArray(msg.recentTurns) ? msg.recentTurns : [],
        });
        if (msg.silentBroadcast && msg.promptId) {
          silentBroadcastPromptIds.delete(msg.promptId);
        }
        sendResponse(res);
        return;
      }


      if (msg.op === "roster") {
        const [nanoStatus, cachedModels] = await Promise.all([
          checkChromeNanoAvailable(),
          detectAllCachedModels().catch(() => []),
        ]);
        const activeHigherKey = hostState.modelKey || lastProgressModelKey || null;
        const activeHigherEntry = activeHigherKey ? HIGHER_MODELS[activeHigherKey] : null;
        const activeHigherLabel = activeHigherEntry
          ? activeHigherEntry.label
          : (activeHigherKey && isTransformersModelKey(activeHigherKey) ? formatTransformersLabel(activeHigherKey) : null);
        const extensionNanos = Object.entries(NANO_PROFILE_CONFIGS)
          .filter(([, cfg]) => cfg.category === "extension")
          .map(([id, cfg]) => ({
            id,
            label: cfg.label,
            location: cfg.location,
            role: cfg.role,
            available: nanoStatus.available,
            state: nanoStatus.state,
            connectedToBus: true,
          }));
        const specialistNanos = Object.entries(NANO_PROFILE_CONFIGS)
          .filter(([, cfg]) => cfg.category === "swarm")
          .map(([id, cfg]) => ({
            id,
            label: cfg.label,
            location: cfg.location,
            role: cfg.role,
            available: nanoStatus.available,
            state: nanoStatus.state,
            connectedToBus: true,
          }));
        sendResponse({
          ok: true,
          nano: nanoStatus,
          extensionNanos,
          specialistNanos,
          higherAI: {
            enabled: Boolean(hostState.enabled && !hostState.userDisabled),
            userDisabled: Boolean(hostState.userDisabled),
            engine: hostState.engine || "webllm",
            modelKey: activeHigherKey,
            modelLabel: activeHigherLabel,
            role: activeHigherEntry ? activeHigherEntry.role : (activeHigherKey && isTransformersModelKey(activeHigherKey) ? (resolveCatalogEntry(activeHigherKey)?.role || "transformers") : null),
            stage: lastProgressStage,
            webllmCatalogCount: Object.keys(HIGHER_MODELS).length,
            transformersCatalogCount: Object.keys(PB_TRANSFORMERS_CATALOG || {}).length,
            cachedModels,
            cachedCount: cachedModels.length,
          },
          transformers: getTransformersStatus(),
          offscreenMellowtel: { ...offscreenMellowtelState },
          isolatedAgents: [
            {
              id: "external-web-chat",
              label: "External Website Chat (PulseWorld.net)",
              location: "PULSE-MULTIVERSE/index.html",
              role: "Intentionally isolated public website Nano chat (does not share private extension memory)",
              connectedToBus: false,
            },
          ],
        });
        return;
      }

      if (msg.op === "receipt_swarm") {
        const receiptRes = await runReceiptAnalysisSwarm({
          imageDataUrl: msg.imageDataUrl || "",
          userNote: msg.userNote || "",
          fileName: msg.fileName || "receipt",
          targetFile: msg.targetFile || "/receipt_analysis.md",
          modelKey: msg.modelKey || "phi-3.5-vision",
        });
        sendResponse(receiptRes);
        return;
      }

      if (msg.op === "agent") {
        if (typeof msg.realmSummary === "string" && msg.realmSummary) {
          hostState.realmSummary = msg.realmSummary;
        }
        if (Array.isArray(msg.realmIntelligence) && msg.realmIntelligence.length > 0) {
          hostState.realmIntelligence = msg.realmIntelligence;
        }
        const agentRes = await runHigherAgentTask({
          prompt: msg.prompt || "Plan and draft a summary file in /notes.md",
          modelKey: msg.modelKey || null,
          threadId: msg.threadId || null,
          resumeThread: Boolean(msg.resumeThread),
          systemPrompt: msg.systemPrompt,
          sharedContext: typeof msg.sharedContext === "string" ? msg.sharedContext : "",
          realmSummary: typeof msg.realmSummary === "string" && msg.realmSummary ? msg.realmSummary : (hostState.realmSummary || ""),
          realmIntelligence: Array.isArray(msg.realmIntelligence)
            ? msg.realmIntelligence
            : (hostState.realmIntelligence || []),
        });
        sendResponse(agentRes);
        return;
      }


      if (msg.op === "swarm_tasks") {
        const tasks = await loadSwarmTasks();
        if (msg.action === "clear") {
          await saveSwarmTasks([]);
          sendResponse({ ok: true, tasks: [] });
          return;
        }
        sendResponse({ ok: true, tasks });
        return;
      }

      if (msg.op === "swarm_files") {
        const files = await loadSwarmFiles();
        if (msg.action === "clear") {
          await saveSwarmFiles({});
          sendResponse({ ok: true, files: {} });
          return;
        }
        if (msg.action === "get" && msg.path) {
          sendResponse({ ok: true, file: files[msg.path] || null, files });
          return;
        }
        sendResponse({ ok: true, files, fileKeys: Object.keys(files) });
        return;
      }

      if (msg.op === "swarm_reports") {
        const reports = await loadSwarmReports();
        if (msg.action === "clear") {
          await saveSwarmReports([]);
          sendResponse({ ok: true, reports: [] });
          return;
        }
        sendResponse({ ok: true, reports, latest: reports.length > 0 ? reports[reports.length - 1] : null });
        return;
      }

      sendResponse({ ok: false, error: "Unknown offscreen AI op: " + msg.op });
    } catch (err) {
      sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  })();

  return true;
});
}

function settleAllPendingRpcs(errorMessage) {
  for (const [id, entry] of pendingRpcs.entries()) {
    clearTimeout(entry.timer);
    pendingRpcs.delete(id);
    entry.resolve({ ok: false, error: errorMessage });
  }
}

export function resetWorker(reason = "Resetting AI worker") {
  const prev = worker;
  worker = null;
  lastProgressStage = null;
  lastProgressModelKey = null;
  lastProgressPayload = null;
  if (prev) {
    try {
      prev.terminate();
    } catch (_) {}
  }
  settleAllPendingRpcs(reason);
}

function safeParseArgs(rawArgs) {
  if (rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs)) {
    return rawArgs;
  }
  if (typeof rawArgs === "string" && rawArgs.trim()) {
    try {
      const parsed = JSON.parse(rawArgs);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }
  return {};
}

function extractThinkAndText(rawText, existingThink = "") {
  const text = String(rawText ?? "");
  const thinkMatches = [...text.matchAll(/<think>([\s\S]*?)<\/think>/gi)];
  const extractedThink = thinkMatches.map((m) => m[1].trim()).filter(Boolean).join("\n");
  const cleanedText = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const think = [existingThink, extractedThink].filter(Boolean).join("\n");
  return { think, cleanedText };
}

function repairModelJson(raw) {
  let s = String(raw ?? "").trim();
  if (!s) return s;
  let out = "";
  let inStr = false;
  let esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) {
        out += ch;
        esc = false;
      } else if (ch === "\\") {
        out += ch;
        esc = true;
      } else if (ch === '"') {
        out += ch;
        inStr = false;
      } else if (ch === "\n") {
        out += "\\n";
      } else if (ch === "\r") {
        out += "\\r";
      } else if (ch === "\t") {
        out += "\\t";
      } else {
        out += ch;
      }
    } else {
      if (ch === '"') inStr = true;
      out += ch;
    }
  }
  if (inStr) out += '"';
  out = out.replace(/,\s*([}\]])/g, "$1");
  const stack = [];
  inStr = false;
  esc = false;
  for (let i = 0; i < out.length; i++) {
    const ch = out[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === "\\") { esc = true; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === "{") stack.push("}");
    else if (ch === "[") stack.push("]");
    else if (ch === "}" || ch === "]") {
      if (stack.length > 0 && stack[stack.length - 1] === ch) stack.pop();
    }
  }
  while (stack.length > 0) out += stack.pop();
  return out;
}

function scanBalancedJsonCandidates(text) {
  const s = String(text ?? "");
  const out = [];
  let start = -1;
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inStr) {
      if (esc) { esc = false; continue; }
      if (ch === "\\") { esc = true; continue; }
      if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') { inStr = true; continue; }
    if (ch === "{") {
      if (depth === 0) start = i;
      depth++;
    } else if (ch === "}" && depth > 0) {
      depth--;
      if (depth === 0 && start >= 0) {
        out.push(s.slice(start, i + 1));
        start = -1;
      }
    }
  }
  if (depth > 0 && start >= 0) {
    const tail = s.slice(start);
    if (/"tool_calls"|"name"\s*:/.test(tail)) {
      out.push(tail);
    }
  }
  return out;
}

export function extractToolCallsFromText(text) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return null;

  const candidates = [];
  const xmlMatches = [...trimmed.matchAll(/<tool_call>\s*([\s\S]*?)\s*<\/tool_call>/gi)];
  for (const m of xmlMatches) {
    if (m[1] && m[1].trim()) candidates.push(m[1].trim());
  }
  const fenceMatches = [...trimmed.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gi)];
  for (const m of fenceMatches) {
    if (m[1] && m[1].trim()) candidates.push(m[1].trim());
  }
  candidates.push(...scanBalancedJsonCandidates(trimmed));
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (unfenced) candidates.push(unfenced);

  const collected = [];
  const seen = new Set();

  for (const rawCandidate of candidates) {
    const attempts = [rawCandidate, repairModelJson(rawCandidate)];
    for (const attempt of attempts) {
      if (!attempt) continue;
      try {
        const parsed = JSON.parse(attempt);
        const list = Array.isArray(parsed?.tool_calls)
          ? parsed.tool_calls
          : Array.isArray(parsed)
            ? parsed
            : parsed && typeof parsed === "object" && (parsed.name || parsed.function?.name)
              ? [parsed]
              : [];
        if (list.length === 0) continue;
        for (let idx = 0; idx < list.length; idx++) {
          const tc = list[idx];
          const name = tc && (tc.name || tc.function?.name);
          if (!name || typeof name !== "string") continue;
          const args = safeParseArgs(tc.args ?? tc.arguments ?? tc.parameters ?? tc.function?.arguments);
          const dedupeKey = `${name}:${JSON.stringify(args)}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          collected.push({
            id: String(tc.id || `call_${Date.now()}_${collected.length}`),
            name: String(name),
            args,
            type: "tool_call",
          });
        }
        if (collected.length > 0) return collected;
      } catch (_) {}
    }
  }

  return null;
}

  