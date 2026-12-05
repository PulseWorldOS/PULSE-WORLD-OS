// ============================================================================
//  PBHigherAI.js — MV3 Offscreen AI Host (LangChain + DeepAgents + WebLLM + Nano)
//  Runs persistently inside PBHigherAI.html (Chrome MV3 offscreen document).
//  - Spawns isolated WebLLM inference worker (PBHigherAIWorker.js)
//  - Routes Nano profile tasks to Chrome's built-in LanguageModel (Gemini Nano)
//    with automatic fallback to WebLLM (and vice-versa)
//  - Hosts LangGraph + DeepAgents swarm orchestrator with stateful virtual files
//    (StateBackend), persistent swarm tasks, and parallel multi-model crew tools
// ============================================================================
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

const WORKER_RPC_TIMEOUT_MS = 120000;
const STATUS_RPC_TIMEOUT_MS = 3000;
const SWARM_TASKS_STORAGE_KEY = "pulseSwarmTasks_v1";
const SWARM_FILES_STORAGE_KEY = "pulseSwarmFiles_v1";
const SWARM_REPORTS_STORAGE_KEY = "pulseSwarmReports_v1";
const checkpointer = new MemorySaver();

let activeRunContext = null;

let worker = null;
let rpcSeq = 0;
let lastProgressStage = null;
let lastProgressModelKey = null;
let lastProgressPayload = null;
let lastGpuInfo = null;
let hostState = { enabled: false, userDisabled: false, modelKey: null };
let controlChain = Promise.resolve();
const pendingRpcs = new Map();

function buildFastStatusSnapshot({ loadingOverride = null } = {}) {
  const gpu = lastGpuInfo || { supported: true, vramMB: 4096, hasF16: true, tier: "standard" };
  const recommendedKey = pickModelForGPU(gpu, null);
  const recommendedEntry = HIGHER_MODELS[recommendedKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
  const activeKey = (hostState.modelKey && HIGHER_MODELS[hostState.modelKey])
    ? hostState.modelKey
    : (lastProgressModelKey && HIGHER_MODELS[lastProgressModelKey] ? lastProgressModelKey : recommendedKey);
  const activeEntry = HIGHER_MODELS[activeKey] || recommendedEntry;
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
    phase: isDisabled ? "idle" : (isLoading ? "loading" : (isReady ? "ready" : "idle")),
    error: (!isDisabled && lastProgressStage === "error") ? (lastProgressPayload?.text || "AI failed to load") : null,
    lastProgress: isDisabled ? null : lastProgressPayload,
    modelKey: activeKey,
    modelLabel: activeEntry.label,
    recommendedKey,
    recommendedLabel: recommendedEntry.label,
    gpuInfo: gpu,
    models: serializeModelsList(gpu),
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
  if (h.modelKey && HIGHER_MODELS[h.modelKey]) {
    hostState.modelKey = h.modelKey;
  }
}

// ============================================================================
//  MODEL REGISTRY (7 Gemini Nano Profiles + Full WebLLM Model Registry)
// ============================================================================
export const NANO_PROFILE_CONFIGS = {
  "nano-default": {
    temperature: 0.6,
    topK: 40,
    systemPrompt: "You are PulseWorld Gemini Nano (Default), a fast local assistant running inside PulseBrowser OS. Be direct, accurate, and concise.",
  },
  "nano-fast": {
    temperature: 0.3,
    topK: 20,
    systemPrompt: "You are PulseWorld Gemini Nano (Fast). Respond immediately with short, crisp, actionable answers.",
  },
  "nano-precise": {
    temperature: 0.1,
    topK: 10,
    systemPrompt: "You are PulseWorld Gemini Nano (Precise). Prioritize factual accuracy, strict formatting, and exact JSON/code when requested.",
  },
  "nano-creative": {
    temperature: 0.9,
    topK: 64,
    systemPrompt: "You are PulseWorld Gemini Nano (Creative). Brainstorm original ideas, narratives, and fresh UI/design angles.",
  },
  "nano-coder": {
    temperature: 0.15,
    topK: 20,
    systemPrompt: "You are PulseWorld Gemini Nano (Coder). Write clean, bug-free JavaScript/WebGPU/Chrome MV3 code with clear edge-case handling.",
  },
  "nano-planner": {
    temperature: 0.2,
    topK: 24,
    systemPrompt: "You are PulseWorld Gemini Nano (Planner). Break complex objectives into concrete, ordered tasks and assign specialist roles.",
  },
  "nano-summarizer": {
    temperature: 0.2,
    topK: 20,
    systemPrompt: "You are PulseWorld Gemini Nano (Summarizer). Condense long discussions and tool results into crisp, information-dense summaries.",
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

  const profileKey = MODEL_REGISTRY.isNanoModel(modelKey) ? modelKey : "nano-default";
  const cfg = NANO_PROFILE_CONFIGS[profileKey] || NANO_PROFILE_CONFIGS["nano-default"];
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
      modelLabel: `Gemini Nano (${profileKey})`,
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

function normalizeToolCall(rawName, rawArgs) {
  let name = String(rawName || "").trim();
  const args = { ...safeParseArgs(rawArgs) };

  // Rewrite DeepAgents' built-in `task` tool (which only permits subagent_type:"general-purpose" and throws
  // "invoked agent of type nano-critic, the only allowed types are 'general-purpose'") directly into our
  // multi-model `dispatch_model_task` tool so specialist Nano & WebLLM models actually execute!
  if (name === "task" || name === "delegate_task" || name === "subagent") {
    name = "dispatch_model_task";
    const rawSub = String(args.subagent_type || args.agent_type || args.modelKey || args.model || "").trim();
    const targetModelKey =
      rawSub && rawSub !== "general-purpose"
        ? rawSub
        : "nano-planner";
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
    }
  }

  // Automatic Gemini Nano fallback if WebLLM is turned Off or not loaded yet
  const nanoFallback = await callNanoProfile("nano-planner", messages, { temperature });
  if (nanoFallback.ok) {
    return nanoFallback;
  }

  return {
    ok: false,
    error: hostState.userDisabled
      ? `Higher AI is turned Off and Chrome Gemini Nano is unavailable (${nanoFallback.error || "hardware unsupported"})`
      : (nanoFallback.error || "No local AI engine available (enable Higher AI or Chrome Gemini Nano)"),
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
    this.toolChoice = fields.toolChoice;
    this.runContext = fields.runContext ?? null;
    this.baseSystemPrompt = fields.baseSystemPrompt ?? null;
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
    const formattedTools = (tools || []).map((t) => this._formatToolSpec(t));
    return new PBHigherChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: formattedTools,
      toolChoice: kwargs.tool_choice ?? this.toolChoice ?? "auto",
      runContext: this.runContext,
      baseSystemPrompt: this.baseSystemPrompt,
    });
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
      compactProps[k] = v.enum
        ? { type: v.type || "string", enum: v.enum }
        : { type: v.type || "string" };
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
          "Use ONLY the tool names listed below (use dispatch_model_task or run_parallel_model_crew to delegate to Nano or WebLLM models; use write_file to save files like /notes.md).",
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
        // When baseSystemPrompt is explicitly supplied by buildHigherAgent, skip DeepAgents' 12K-char
        // middleware prompt (which references task/write_todos and overflows 4K local models!).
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

    // Merge all system blocks into ONE leading { role: "system" } at index 0
    // (WebLLM throws SystemMessageOrderError if a second system message appears at index > 0!)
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
    const resolvedLabel = res?.modelLabel || HIGHER_MODELS[resolvedModelKey]?.label || resolvedModelKey;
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
        // Prevent repeating identical tool call OR creating >2 tasks on a simple run
        if (ctx.seenSignatures.has(sig)) continue;
        if (tc.name === "manage_swarm_tasks" && tc.args?.action === "create" && ctx.runTaskIds.length >= 3) continue;
        // Prevent write_file overwrite error on same path in same thread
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
      // All proposed calls were duplicates -> break the loop immediately!
      return new AIMessage({ content: "", additional_kwargs: { ...meta, loopBroken: true } });
    }

    if (proposedCalls.length > 0) {
      return new AIMessage({ content: "", tool_calls: proposedCalls, additional_kwargs: meta });
    }

    return new AIMessage({ content: cleanedText, additional_kwargs: meta });
  }

  async _generate(messages, options = {}) {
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
        // Run one quick clean synthesis turn with tools disabled so user gets real prose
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
          outputPreview: String(aiMsg.content || "").slice(0, 260),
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
//  BUILT-IN SWARM & TASK MANAGEMENT TOOLS
// ============================================================================
const listRegisteredModelsTool = tool(
  async () => {
    const t0 = Date.now();
    const [status, nanoStatus] = await Promise.all([
      callWorkerRpc("status", { autoResume: false, verifiedRecord: readLocalVerifiedVramRecord() }),
      checkChromeNanoAvailable(),
    ]);
    const out = {
      nanoAvailable: nanoStatus.available,
      nanoState: nanoStatus.state,
      nanoModels: MODEL_REGISTRY.nano,
      featuredWebllmModels: Object.keys(HIGHER_MODELS).slice(0, 16),
      totalWebllmModels: MODEL_REGISTRY.webllmModels.size,
      activeWebllmModel: status?.modelKey || null,
      webllmReady: Boolean(status?.ready),
      gpuTier: status?.gpuInfo?.tier || "unknown",
      gpuVramMB: status?.gpuInfo?.vramMB || 0,
    };
    recordAuditStep(activeRunContext, {
      actor: "Model Registry",
      modelKey: "registry",
      engine: "system",
      action: "list_registered_models",
      summary: `Found ${out.nanoModels.length} Nano profiles & ${out.totalWebllmModels} WebLLM models (active: ${out.activeWebllmModel || "none"})`,
      outputPreview: JSON.stringify({ nanoAvailable: out.nanoAvailable, activeWebllmModel: out.activeWebllmModel, gpuVramMB: out.gpuVramMB }),
      durationMs: Date.now() - t0,
      ok: true,
    });
    return JSON.stringify(out);
  },
  {
    name: "list_registered_models",
    description:
      "Lists all 7 registered Gemini Nano profiles, active WebLLM models, and GPU readiness for swarm routing.",
    schema: z.object({}),
  }
);

const dispatchModelTaskTool = tool(
  async ({ targetModelKey, instruction }) => {
    const t0 = Date.now();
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
      "Assigns a single sub-task to a specific Gemini Nano profile (e.g. nano-coder, nano-critic, nano-planner) or WebLLM model key and returns its output.",
    schema: z.object({
      targetModelKey: z.string().describe("Registered Nano profile or WebLLM modelKey"),
      instruction: z.string().describe("Specific task instruction for the target model"),
    }),
  }
);

const runParallelModelCrewTool = tool(
  async ({ jobs }) => {
    const results = await Promise.all(
      (jobs || []).map(async (job) => {
        const t0 = Date.now();
        const res = await invokeModelUnified({
          modelKey: job.modelKey,
          messages: [{ role: "user", content: job.prompt }],
          temperature: 0.2,
        });
        const dur = Date.now() - t0;
        const actualKey = res?.modelKey || job.modelKey;
        const actualLabel = res?.modelLabel || HIGHER_MODELS[actualKey]?.label || actualKey;
        const rawOut = String(res?.message?.content ?? res?.text ?? res?.error ?? "No output");
        const cleanOut = extractThinkAndText(rawOut).cleanedText || rawOut;
        const ok = res?.ok !== false;
        recordAuditStep(activeRunContext, {
          actor: `${job.role} (${actualLabel})`,
          modelKey: actualKey,
          engine: res?.engine || "webllm",
          action: "run_parallel_model_crew",
          summary: job.prompt,
          outputPreview: cleanOut,
          durationMs: dur,
          ok,
        });
        if (activeRunContext && ok) {
          activeRunContext.subAiOutputs.push({
            role: job.role,
            actor: actualLabel,
            modelKey: actualKey,
            engine: res?.engine || "webllm",
            instruction: job.prompt,
            output: cleanOut,
          });
        }
        return {
          role: job.role,
          modelKey: actualKey,
          modelLabel: actualLabel,
          engine: res?.engine || "webllm",
          ok,
          output: cleanOut,
        };
      })
    );
    return JSON.stringify(results);
  },
  {
    name: "run_parallel_model_crew",
    description:
      "Dispatches specialized sub-tasks to multiple Nano and/or WebLLM models in parallel so the swarm can collaborate and compare outputs.",
    schema: z.object({
      jobs: z.array(
        z.object({
          role: z.string().describe("Role name, e.g. Architect, Critic, Coder"),
          modelKey: z.string().describe("Exact Nano or WebLLM modelKey to run this job"),
          prompt: z.string().describe("Specific task prompt for this model"),
        })
      ),
    }),
  }
);

const manageSwarmTasksTool = tool(
  async ({ action, taskId, title, assignedModel, status, resultNote }) => {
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
      // Avoid creating duplicate tasks with the same title inside the same swarm run
      const existingInRun = currentThread
        ? tasks.find((t) => t.threadId === currentThread && String(t.title || "").toLowerCase() === cleanTitle.toLowerCase())
        : null;
      if (existingInRun) {
        return JSON.stringify({ ok: true, task: existingInRun, deduplicated: true, count: tasks.length });
      }
      const id = taskId || `task_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const entry = {
        id,
        threadId: currentThread,
        title: cleanTitle,
        assignedModel: assignedModel || "auto",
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
        outputPreview: `id=${id}, status=${entry.status}`,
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
      if (assignedModel) target.assignedModel = assignedModel;
      target.status = action === "complete" ? "completed" : (status || target.status);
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
      "Creates, updates, completes, lists, or clears persistent swarm tasks shared across the PulseBrowser AI session.",
    schema: z.object({
      action: z.enum(["list", "create", "update", "complete", "clear"]).describe("Task board operation"),
      taskId: z.string().optional().describe("Existing task ID for update/complete"),
      title: z.string().optional().describe("Short task description"),
      assignedModel: z.string().optional().describe("Assigned Nano profile or WebLLM modelKey"),
      status: z.enum(["pending", "in_progress", "completed", "blocked"]).optional().describe("Task status"),
      resultNote: z.string().optional().describe("Summary or output note for the task"),
    }),
  }
);

export const DEFAULT_SWARM_TOOLS = [
  listRegisteredModelsTool,
  dispatchModelTaskTool,
  runParallelModelCrewTool,
  manageSwarmTasksTool,
];

// ============================================================================
//  DEEP AGENT BUILDER & TASK RUNNER
// ============================================================================
export function buildHigherAgent({
  modelKey = null,
  tools = [],
  systemPrompt = [
    "You are PBHigherAI, the PulseWorld DeepAgent Swarm Director.",
    "Rules:",
    "1. Keep runs concise and finish within 2 to 4 tool calls. Do NOT repeat the same tool call twice.",
    "2. If the user asks to draft or save a file (such as /notes.md), call write_file with file_path and full markdown content.",
    "3. If you create a task with manage_swarm_tasks, complete it with action:'complete' after finishing the work.",
    "4. Once tasks and files are saved, respond with a concise plain-text summary (never output raw tool_calls JSON as your final answer).",
  ].join("\n"),
  sharedContext = "",
  runContext = null,
} = {}) {
  const fullSystemPrompt = sharedContext
    ? `${systemPrompt}\n\n[SHARED DUAL-AI SESSION CONTEXT]\n${sharedContext}`
    : systemPrompt;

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
    tools: [...DEFAULT_SWARM_TOOLS, ...tools],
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

export async function runHigherAgentTask({
  prompt,
  modelKey = null,
  threadId = null,
  resumeThread = false,
  tools = [],
  systemPrompt,
  sharedContext = "",
}) {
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
    if (runCtx.auditLog.length === 0 && runCtx.subAiOutputs.length === 0 && Object.keys(runCtx.writtenFiles).length === 0) {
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
  const looksLikeLeakedToolJson =
    !finalText ||
    /^\s*\{[\s\S]*"tool_calls"\s*:/.test(finalText) ||
    /^\s*<tool_call>/i.test(finalText);
  let cleanProse = looksLikeLeakedToolJson ? "" : finalText;

  // Check if any real substantive file content was already written by the agent
  const existingTargetText = runCtx.requestedFilePath && rawFiles[runCtx.requestedFilePath]
    ? extractVirtualFileText(rawFiles[runCtx.requestedFilePath]).trim()
    : "";
  const hasRealContent =
    cleanProse.length >= 60 ||
    runCtx.subAiOutputs.some((o) => String(o.output || "").trim().length >= 60) ||
    existingTargetText.length >= 60;

  // REAL CONTENT GUARANTEE: If the tool loop ended early or produced no real draft text yet,
  // run ONE clean direct plain-text generation pass (tools: []) so the user ALWAYS receives
  // actual completed content + a real useful /notes.md (never just "Swarm run completed." or an error log!).
  if (!hasRealContent) {
    const synthStart = Date.now();
    const cleanGoal = String(runCtx.prompt || "")
      .replace(/\b(create one task with manage_swarm_tasks|mark the task complete|using write_file|call list_registered_models)\b/gi, "")
      .trim() || runCtx.prompt;
    const directRes = await invokeModelUnified({
      modelKey: modelKey || hostState.modelKey || lastProgressModelKey || "nano-planner",
      messages: [
        {
          role: "user",
          content:
            `You are AI Overmind Prime inside PulseBrowser OS (PulseWorld.net). Complete this request directly in clear, well-structured Markdown with helpful sections and concrete details (no raw JSON or tool calls):\n\n${cleanGoal}`,
        },
      ],
      tools: [],
      temperature: 0.45,
      max_tokens: 1400,
    });
    const synthMs = Date.now() - synthStart;
    if (directRes && directRes.ok !== false) {
      const rawDraft = String(directRes.message?.content ?? directRes.text ?? "").trim();
      const cleanedDraft = extractThinkAndText(rawDraft).cleanedText.trim();
      if (cleanedDraft.length > 20) {
        cleanProse = cleanedDraft;
        finalText = cleanedDraft;
        const dKey = directRes.modelKey || modelKey || "auto";
        const dLabel = directRes.modelLabel || HIGHER_MODELS[dKey]?.label || dKey;
        recordAuditStep(runCtx, {
          actor: dLabel,
          modelKey: dKey,
          engine: directRes.engine || "webllm",
          action: "draft_report",
          summary: `Generated full response (${cleanedDraft.length} chars)`,
          outputPreview: cleanedDraft.slice(0, 320),
          durationMs: synthMs,
          ok: true,
        });
      }
    }
  }

  if (runCtx.requestedFilePath && (!rawFiles[runCtx.requestedFilePath] || existingTargetText.length < 60)) {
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
  let tasks = await loadSwarmTasks();
  if (runCtx.runTaskIds.length > 0 && (fileKeys.length > 0 || cleanProse || runCtx.subAiOutputs.length > 0)) {
    let changed = false;
    const note = fileKeys.length > 0
      ? `Saved ${fileKeys.join(", ")}`
      : (cleanProse.slice(0, 120) || "Completed during swarm run");
    for (const t of tasks) {
      if (runCtx.runTaskIds.includes(t.id) && t.status !== "completed") {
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
    const runTasksCompleted = tasks.filter((t) => runCtx.runTaskIds.includes(t.id) && t.status === "completed").length;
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
  const aiParticipants = [...new Set(runCtx.auditLog.filter((s) => s.engine !== "task-board" && s.engine !== "system").map((s) => `${s.actor} (${s.engine})`))];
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
//  MV3 RUNTIME MESSAGE ROUTER (guarded for both Chrome Extension & Web Page use)
// ============================================================================
if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.onMessage && typeof chrome.runtime.onMessage.addListener === "function") {
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.target !== "pb-offscreen-ai") return;

  (async () => {
    try {
      const verifiedRecord = readLocalVerifiedVramRecord();

      if (Array.isArray(msg.registerWebLLMModels)) {
        MODEL_REGISTRY.registerWebLLMModels(msg.registerWebLLMModels);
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
          if (msg.modelKey && HIGHER_MODELS[msg.modelKey]) {
            hostState.modelKey = msg.modelKey;
          }
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            mergeHostHydrateState(msg.hydrateState);
          }
          if (!worker) {
            return { ok: true, modelKey: hostState.modelKey };
          }
          return await callWorkerRpc("select", { modelKey: hostState.modelKey });
        });
        sendResponse(res || { ok: true, modelKey: hostState.modelKey });
        return;
      }

      if (msg.op === "status") {
        if (msg.hydrateState && typeof msg.hydrateState === "object") {
          mergeHostHydrateState(msg.hydrateState);
        }
        const nanoStatus = await checkChromeNanoAvailable();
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
        if (!newKey || !HIGHER_MODELS[newKey]) {
          sendResponse({ ok: false, error: "Unknown model: " + newKey });
          return;
        }
        // HARD PREEMPT: If another model is currently downloading/compiling, terminate worker immediately
        // so switching models takes <2s instead of waiting behind a busy WebLLM download!
        if (
          lastProgressStage === "error" ||
          (lastProgressStage === "loading" && lastProgressModelKey && lastProgressModelKey !== newKey)
        ) {
          resetWorker("Preempted previous download to switch to " + newKey);
        }
        const res = await enqueueControl(async () => {
          hostState.enabled = true;
          hostState.userDisabled = false;
          hostState.modelKey = newKey;

          if (
            lastProgressStage === "error" ||
            (lastProgressStage === "loading" && lastProgressModelKey && lastProgressModelKey !== newKey)
          ) {
            resetWorker("Aborted previous download to switch to " + newKey);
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

      if (msg.op === "disable") {
        // HARD PREEMPTIVE CANCEL — NEVER wait behind enqueueControl or a busy downloading worker!
        hostState.enabled = false;
        hostState.userDisabled = true;
        if (msg.hydrateState && msg.hydrateState.modelKey && HIGHER_MODELS[msg.hydrateState.modelKey]) {
          hostState.modelKey = msg.hydrateState.modelKey;
        }
        // Terminate worker immediately (stops any download & settles any blocked RPC in <1ms)
        resetWorker("Disabled by user");
        broadcastRuntime({
          type: "PB_HIGHER_PROGRESS",
          stage: "disabled",
          modelKey: hostState.modelKey,
          modelLabel: hostState.modelKey && HIGHER_MODELS[hostState.modelKey] ? HIGHER_MODELS[hostState.modelKey].label : null,
          progress: 0,
          text: "AI disabled by user.",
        });
        sendResponse({ ok: true, enabled: false, userDisabled: true, modelKey: hostState.modelKey });
        return;
      }

      if (msg.hydrateState && typeof msg.hydrateState === "object") {
        mergeHostHydrateState(msg.hydrateState);
        await callWorkerRpc("hydrate", { ...hostState, force: Boolean(msg.hydrateState.force), verifiedRecord });
      }

      if (msg.op === "ask") {
        const res = await callWorkerRpc("ask", {
          promptId: msg.promptId,
          prompt: msg.prompt,
          sharedContext: typeof msg.sharedContext === "string" ? msg.sharedContext : "",
          recentTurns: Array.isArray(msg.recentTurns) ? msg.recentTurns : [],
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "agent") {
        const agentRes = await runHigherAgentTask({
          prompt: msg.prompt || "Plan and draft a summary file in /notes.md",
          modelKey: msg.modelKey || null,
          threadId: msg.threadId || null,
          resumeThread: Boolean(msg.resumeThread),
          systemPrompt: msg.systemPrompt,
          sharedContext: typeof msg.sharedContext === "string" ? msg.sharedContext : "",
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
