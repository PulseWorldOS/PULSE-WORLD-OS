// ============================================================================
//  PBHigherAI.js — MV3 Offscreen AI Host
//  Hosts PBHigherAIWorker.js (isolated from PBCompanion SW & UI tabs) and
//  broadcasts live load progress, streamed tokens, and answers via runtime.
//  NOTE: MV3 offscreen documents only expose chrome.runtime (not chrome.storage),
//  so PBCompanion.js passes persisted state into status/hydrate ops.
// ============================================================================
import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { AIMessage } from "@langchain/core/messages";
import { convertToOpenAITool } from "@langchain/core/utils/function_calling";

import { createDeepAgent, StateBackend } from "deepagents/browser";

const WORKER_RPC_TIMEOUT_MS = 120000
const checkpointer = new MemorySaver();
let rpcSeq = 0;
let lastProgressStage = null;
let lastProgressModelKey = null;
const pendingRpcs = new Map();

let worker = new Worker(new URL("./PBHigherAIWorker.js", import.meta.url), { type: "module" });
const model = new PBHigherChatModel({ worker });

const agent = createDeepAgent({
  model,
  backend: new StateBackend(),
  tools: [/* your custom LangChain DynamicStructuredTools */],
});

const result = await agent.invoke({
  messages: [{ role: "user", content: "Plan and draft a summary file in /notes.md" }],
});

console.log("Higher AI: ", result);

export class PBHigherChatModel extends BaseChatModel {
  constructor(fields) {
    super(fields ?? {});
    this.worker = fields.worker;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolChoice = fields.toolChoice;
    this._pendingRpc = new Map();

    // Hook into worker RPC replies without clobbering existing UI listeners
    this.worker.addEventListener("message", (event) => {
      const msg = event.data;
      if (msg?.kind === "rpc" && msg.reqId && this._pendingRpc.has(msg.reqId)) {
        const { resolve, reject } = this._pendingRpc.get(msg.reqId);
        this._pendingRpc.delete(msg.reqId);
        if (msg.data?.ok === false) {
          reject(new Error(msg.data.error || "Worker RPC error"));
        } else {
          resolve(msg.data);
        }
      }
    });
  }

  _llmType() {
    return "pb-higher-webllm-worker";
  }

  // Required by LangChain DeepAgents & ToolNode
  bindTools(tools, kwargs = {}) {
    const formattedTools = tools.map((t) => convertToOpenAITool(t));
    return new PBHigherChatModel({
      worker: this.worker,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: formattedTools,
      toolChoice: kwargs.tool_choice ?? "auto",
    });
  }

  _callWorkerRpc(op, payload = {}) {
    const reqId = `lc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    return new Promise((resolve, reject) => {
      this._pendingRpc.set(reqId, { resolve, reject });
      this.worker.postMessage({ op, reqId, ...payload });
    });
  }

  _serializeMessages(messages) {
    return messages.map((m) => {
      const type = m._getType();
      if (type === "system") {
        return { role: "system", content: String(m.content) };
      }
      if (type === "human") {
        return { role: "human", content: String(m.content) };
      }
      if (type === "ai") {
        return {
          role: "assistant",
          content: typeof m.content === "string" ? m.content : JSON.stringify(m.content),
          tool_calls: m.tool_calls?.map((tc) => ({
            id: tc.id,
            type: "function",
            function: {
              name: tc.name,
              arguments: typeof tc.args === "string" ? tc.args : JSON.stringify(tc.args ?? {}),
            },
          })),
        };
      }
      if (type === "tool") {
        return {
          role: "tool",
          tool_call_id: m.tool_call_id,
          name: m.name || "tool",
          content: typeof m.content === "string" ? m.content : JSON.stringify(m.content),
        };
      }
      return { role: "user", content: String(m.content) };
    });
  }

  async _generate(messages, options) {
    const tools = options?.tools
      ? options.tools.map((t) => convertToOpenAITool(t))
      : this.boundTools;

    const res = await this._callWorkerRpc("chat", {
      messages: this._serializeMessages(messages),
      tools,
      tool_choice: options?.tool_choice ?? this.toolChoice,
      temperature: this.temperature,
      max_tokens: this.maxTokens,
      stop: options?.stop,
    });

    const aiMsg = new AIMessage({
      content: res.message?.content || "",
      tool_calls: (res.message?.tool_calls || []).map((tc) => ({
        id: tc.id,
        name: tc.name || tc.function?.name,
        args: tc.args ?? JSON.parse(tc.function?.arguments || "{}"),
        type: "tool_call",
      })),
      additional_kwargs: {
        think: res.think || "",
        modelKey: res.modelKey,
      },
    });

    return {
      generations: [{ text: aiMsg.content, message: aiMsg }],
    };
  }
}

function broadcastRuntime(payload) {
  try {
    chrome.runtime.sendMessage(payload, () => {
      void chrome.runtime.lastError;
    });
  } catch (_) {}
}

function resetWorker(reason = "Resetting AI worker") {
  const prev = worker;
  worker = null;
  lastProgressStage = null;
  lastProgressModelKey = null;
  if (prev) {
    try { prev.terminate(); } catch (_) {}
  }
  for (const [id, entry] of pendingRpcs.entries()) {
    clearTimeout(entry.timer);
    pendingRpcs.delete(id);
    entry.resolve({ ok: false, error: reason });
  }
}

function createWorker() {
  const w = new Worker(chrome.runtime.getURL("PBHigherAIWorker.js"), { type: "module" });

  w.onmessage = (event) => {
    const msg = event.data;
    if (!msg) return;

    if (msg.kind === "rpc" && msg.reqId != null) {
      const entry = pendingRpcs.get(msg.reqId);
      if (entry) {
        clearTimeout(entry.timer);
        pendingRpcs.delete(msg.reqId);
        entry.resolve(msg.data);
      }
      return;
    }

    if (msg.kind === "progress" && msg.progress) {
      lastProgressStage = msg.progress.stage || null;
      lastProgressModelKey = msg.progress.modelKey || lastProgressModelKey;
      broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...msg.progress });
      return;
    }

    if (msg.kind === "stream") {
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
    const errText = err && err.message ? err.message : "AI Worker crashed";
    for (const [id, entry] of pendingRpcs.entries()) {
      clearTimeout(entry.timer);
      pendingRpcs.delete(id);
      entry.resolve({ ok: false, error: errText });
    }
    worker = null;
    broadcastRuntime({
      type: "PB_HIGHER_PROGRESS",
      stage: "error",
      text: "AI worker restarted: " + errText,
    });
  };

  return w;
}

function getOrCreateWorker() {
  if (!worker) {
    worker = createWorker();
  }
  return worker;
}

function callWorkerRpc(op, payload = {}) {
  return new Promise((resolve) => {
    try {
      const w = getOrCreateWorker();
      const reqId = ++rpcSeq;
      const timer = setTimeout(() => {
        if (pendingRpcs.has(reqId)) {
          pendingRpcs.delete(reqId);
          resolve({ ok: false, error: `AI worker timeout during '${op}'` });
        }
      }, WORKER_RPC_TIMEOUT_MS);
      pendingRpcs.set(reqId, { resolve, timer });
      w.postMessage({ op, reqId, ...payload });
    } catch (err) {
      resolve({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  });
}

// Pre-warm Worker immediately
getOrCreateWorker();

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.target !== "pb-offscreen-ai") return;

  (async () => {
    try {
      if (msg.hydrateState && typeof msg.hydrateState === "object") {
        await callWorkerRpc("hydrate", msg.hydrateState);
      }

      if (msg.op === "ping") {
        getOrCreateWorker();
        sendResponse({ ok: true });
        return;
      }
      if (msg.op === "status") {
        const res = await callWorkerRpc("status", {
          autoResume: Boolean(msg.autoResume),
          refreshGpu: Boolean(msg.refreshGpu),
        });
        sendResponse(res);
        return;
      }
      if (msg.op === "enable") {
        if (lastProgressStage === "error") {
          resetWorker("Respawning worker after previous load error");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
        }
        let res = await callWorkerRpc("enable", { modelKey: msg.modelKey || null });
        if (!res || !res.ok) {
          resetWorker("Respawning worker after enable failure");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
          res = await callWorkerRpc("enable", { modelKey: msg.modelKey || null });
        }
        sendResponse(res);
        return;
      }
      if (msg.op === "switch") {
        // If a previous model download is in-flight/stalled (e.g. network drop mid-fetch),
        // terminate & respawn the Worker so stuck fetches/locks are aborted immediately.
        if (lastProgressStage === "loading" || lastProgressStage === "error") {
          resetWorker("Aborted stalled download to switch model");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
        }
        let res = await callWorkerRpc("switch", { modelKey: msg.modelKey });
        if (!res || !res.ok) {
          resetWorker("Respawning worker after switch failure");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
          res = await callWorkerRpc("switch", { modelKey: msg.modelKey });
        }
        sendResponse(res);
        return;
      }
      if (msg.op === "disable") {
        if (lastProgressStage === "loading") {
          resetWorker("Download cancelled by user");
          sendResponse({ ok: true });
          return;
        }
        const res = await callWorkerRpc("disable");
        sendResponse(res);
        return;
      }
      if (msg.op === "ask") {
        const res = await callWorkerRpc("ask", {
          promptId: msg.promptId,
          prompt: msg.prompt,
        });
        sendResponse(res);
        return;
      }
      sendResponse({ ok: false, error: "Unknown offscreen AI op: " + msg.op });
    } catch (err) {
      sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  })();

  return true;
});
// ============================================================================
//  PBHigherAI.js — MV3 Offscreen AI Host + Deep Agent Orchestrator
//  Hosts PBHigherAIWorker.js (isolated from PBCompanion SW & UI tabs) and
//  broadcasts live load progress, streamed tokens, and answers via runtime.
//  NOTE: MV3 offscreen documents only expose chrome.runtime (not chrome.storage),
//  so PBCompanion.js passes persisted state into status/hydrate ops.
// ============================================================================

import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { AIMessage } from "@langchain/core/messages";
import { convertToOpenAITool } from "@langchain/core/utils/function_calling";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { z } from "zod";

import { createDeepAgent, StateBackend } from "deepagents/browser";
import { MemorySaver } from "@langchain/langgraph/web";

// ============================================================================
//  MODEL REGISTRY (7 Gemini Nano Profiles + 162 WebLLM Model Capacity)
// ============================================================================
export const NANO_MODELS = [
  "nano-default",
  "nano-fast",
  "nano-precise",
  "nano-creative",
  "nano-coder",
  "nano-planner",
  "nano-summarizer",
];

export const MODEL_REGISTRY = {
  nano: NANO_MODELS,
  webllmMaxCapacity: 162,
  webllmModels: new Set(),
  registerWebLLMModels(modelIds = []) {
    for (const id of modelIds) {
      if (typeof id === "string" && id.trim() && this.webllmModels.size < this.webllmMaxCapacity) {
        this.webllmModels.add(id.trim());
      }
    }
    return this.getCounts();
  },
  isKnownModel(modelKey) {
    if (!modelKey) return true;
    return this.nano.includes(modelKey) || this.webllmModels.has(modelKey);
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
//  WORKER LIFECYCLE & RPC
// ============================================================================
function broadcastRuntime(payload) {
  try {
    chrome.runtime.sendMessage(payload, () => {
      void chrome.runtime.lastError;
    });
  } catch (_) {}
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
  if (prev) {
    try {
      prev.terminate();
    } catch (_) {}
  }
  settleAllPendingRpcs(reason);
}

function createWorker() {
  const w = new Worker(chrome.runtime.getURL("PBHigherAIWorker.js"), { type: "module" });

  w.onmessage = (event) => {
    const msg = event.data;
    if (!msg) return;

    if (msg.kind === "rpc" && msg.reqId != null) {
      const entry = pendingRpcs.get(msg.reqId);
      if (entry) {
        clearTimeout(entry.timer);
        pendingRpcs.delete(msg.reqId);
        entry.resolve(msg.data ?? { ok: true });
      }
      return;
    }

    if (msg.kind === "progress" && msg.progress) {
      lastProgressStage = msg.progress.stage || null;
      lastProgressModelKey = msg.progress.modelKey || lastProgressModelKey;
      broadcastRuntime({ type: "PB_HIGHER_PROGRESS", ...msg.progress });
      return;
    }

    if (msg.kind === "stream") {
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

export function callWorkerRpc(op, payload = {}, timeoutMs = WORKER_RPC_TIMEOUT_MS) {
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

// ============================================================================
//  LANGCHAIN CHAT MODEL WRAPPER (WebLLM + Gemini Nano via Worker RPC)
// ============================================================================
function safeParseArgs(rawArgs) {
  if (rawArgs && typeof rawArgs === "object") return rawArgs;
  if (typeof rawArgs === "string" && rawArgs.trim()) {
    try {
      return JSON.parse(rawArgs);
    } catch (_) {
      return {};
    }
  }
  return {};
}

export class PBHigherChatModel extends BaseChatModel {
  constructor(fields = {}) {
    super(fields);
    this.modelKey = fields.modelKey ?? null;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolChoice = fields.toolChoice;
  }

  _llmType() {
    return "pb-higher-webllm-worker";
  }

  bindTools(tools, kwargs = {}) {
    const formattedTools = tools.map((t) => convertToOpenAITool(t));
    return new PBHigherChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: formattedTools,
      toolChoice: kwargs.tool_choice ?? "auto",
    });
  }

  _serializeMessages(messages, activeTools = []) {
    const serialized = [];

    if (activeTools.length > 0) {
      const toolSpecs = activeTools.map((t) => ({
        name: t.function?.name,
        description: t.function?.description,
        parameters: t.function?.parameters,
      }));
      serialized.push({
        role: "system",
        content: [
          "You have access to tools.",
          'When calling a tool, output ONLY valid JSON: {"tool_calls":[{"name":"tool_name","args":{...}}]}',
          "Do not wrap JSON in markdown code fences or add extra commentary when calling a tool.",
          "When finished or when no tool is needed, respond with plain text.",
          `Tools:\n${JSON.stringify(toolSpecs)}`,
        ].join("\n"),
      });
    }

    for (const m of messages) {
      const type = m._getType();
      const textContent =
        typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? "");

      if (type === "system") {
        serialized.push({ role: "system", content: textContent });
      } else if (type === "human") {
        serialized.push({ role: "user", content: textContent });
      } else if (type === "ai") {
        if (Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
          serialized.push({
            role: "assistant",
            content: JSON.stringify({
              tool_calls: m.tool_calls.map((tc) => ({
                id: tc.id,
                name: tc.name,
                args: tc.args ?? {},
              })),
            }),
          });
        } else {
          serialized.push({ role: "assistant", content: textContent });
        }
      } else if (type === "tool") {
        serialized.push({
          role: "user",
          content: `[Tool ${m.name || "tool"} (${m.tool_call_id || "call"}) result]: ${textContent}`,
        });
      } else {
        serialized.push({ role: "user", content: textContent });
      }
    }

    return serialized;
  }

  _parseAiResponse(res) {
    const meta = {
      think: res?.think || "",
      modelKey: res?.modelKey || this.modelKey,
    };

    // 1. Native OpenAI/WebLLM tool_calls array returned by worker
    if (Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      return new AIMessage({
        content: res.message.content || "",
        tool_calls: res.message.tool_calls.map((tc, idx) => ({
          id: tc.id || `call_${Date.now()}_${idx}`,
          name: tc.name || tc.function?.name,
          args: safeParseArgs(tc.args ?? tc.function?.arguments),
          type: "tool_call",
        })),
        additional_kwargs: meta,
      });
    }

    // 2. Fallback JSON tool_calls payload emitted in plain text (Gemini Nano / non-native WebLLM)
    const rawText = String(res?.message?.content ?? res?.text ?? "");
    const stripped = rawText
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    if (stripped.startsWith("{") && stripped.includes('"tool_calls"')) {
      try {
        const parsed = JSON.parse(stripped);
        if (Array.isArray(parsed.tool_calls) && parsed.tool_calls.length > 0) {
          return new AIMessage({
            content: "",
            tool_calls: parsed.tool_calls.map((tc, idx) => ({
              id: tc.id || `call_${Date.now()}_${idx}`,
              name: tc.name,
              args: safeParseArgs(tc.args),
              type: "tool_call",
            })),
            additional_kwargs: meta,
          });
        }
      } catch (_) {}
    }

    // 3. Standard final text response
    return new AIMessage({
      content: rawText,
      additional_kwargs: meta,
    });
  }

  async _generate(messages, options) {
    const activeTools = options?.tools
      ? options.tools.map((t) => convertToOpenAITool(t))
      : this.boundTools;

    const res = await callWorkerRpc("chat", {
      modelKey: this.modelKey,
      messages: this._serializeMessages(messages, activeTools),
      tools: activeTools,
      tool_choice: options?.tool_choice ?? this.toolChoice,
      temperature: this.temperature,
      max_tokens: this.maxTokens,
      stop: options?.stop,
    });

    if (!res || res.ok === false) {
      throw new Error(res?.error || "Worker chat RPC failed");
    }

    const aiMsg = this._parseAiResponse(res);
    return {
      generations: [{ text: aiMsg.content, message: aiMsg }],
    };
  }
}


// ============================================================================
//  DEEP AGENT BUILDER & EXECUTION
// ============================================================================
const dispatchModelTaskTool = new DynamicStructuredTool({
  name: "dispatch_model_task",
  description:
    "Assigns a sub-task to a registered Gemini Nano profile or WebLLM model and returns its output.",
  schema: z.object({
    targetModelKey: z.string().describe("Registered Nano or WebLLM model key"),
    instruction: z.string().describe("Specific instruction for the target model"),
  }),
  func: async ({ targetModelKey, instruction }) => {
    const rpcRes = await callWorkerRpc("chat", {
      modelKey: targetModelKey,
      messages: [{ role: "user", content: instruction }],
      temperature: 0.2,
    });
    if (!rpcRes || rpcRes.ok === false) {
      return JSON.stringify({ ok: false, error: rpcRes?.error || "Sub-model task failed" });
    }
    return JSON.stringify({
      ok: true,
      modelKey: rpcRes.modelKey || targetModelKey,
      output: rpcRes.message?.content ?? rpcRes.text ?? "",
    });
  },
});

export function buildHigherAgent({
  modelKey = null,
  tools = [],
  systemPrompt = "You are PBHigherAI. Plan multi-step tasks, use tools when helpful, and write clear drafts to virtual files like /notes.md.",
} = {}) {
  const model = new PBHigherChatModel({
    modelKey,
    temperature: 0.2,
  });

  return createDeepAgent({
    model,
    checkpointer,
    backend: (config) => new StateBackend(config),
    tools: [dispatchModelTaskTool, ...tools],
    systemPrompt,
  });
}

export async function runHigherAgentTask({
  prompt,
  modelKey = null,
  threadId = "default-thread",
  tools = [],
  systemPrompt,
}) {
  if (modelKey) {
    await callWorkerRpc("switch", { modelKey });
  }

  const agent = buildHigherAgent({ modelKey, tools, systemPrompt });
  const config = { configurable: { thread_id: threadId } };

  const result = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    config
  );

  const state = await agent.getState(config);
  return {
    ok: true,
    threadId,
    result,
    files: state?.values?.files ?? {},
  };
}

// Pre-warm Worker immediately
getOrCreateWorker();

// ============================================================================
//  MV3 RUNTIME MESSAGE ROUTER
// ============================================================================
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || msg.target !== "pb-offscreen-ai") return;

  (async () => {
    try {
      if (Array.isArray(msg.registerWebLLMModels)) {
        MODEL_REGISTRY.registerWebLLMModels(msg.registerWebLLMModels);
      }

      if (msg.hydrateState && typeof msg.hydrateState === "object") {
        await callWorkerRpc("hydrate", msg.hydrateState);
      }

      if (msg.op === "ping") {
        getOrCreateWorker();
        sendResponse({ ok: true, registry: MODEL_REGISTRY.getCounts() });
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

      if (msg.op === "status") {
        const res = await callWorkerRpc("status", {
          autoResume: Boolean(msg.autoResume),
          refreshGpu: Boolean(msg.refreshGpu),
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "enable") {
        if (lastProgressStage === "error") {
          resetWorker("Respawning worker after previous load error");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
        }
        let res = await callWorkerRpc("enable", { modelKey: msg.modelKey || null });
        if (!res || !res.ok) {
          resetWorker("Respawning worker after enable failure");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
          res = await callWorkerRpc("enable", { modelKey: msg.modelKey || null });
        }
        sendResponse(res);
        return;
      }

      if (msg.op === "switch") {
        if (lastProgressStage === "loading" || lastProgressStage === "error") {
          resetWorker("Aborted stalled download to switch model");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
        }
        let res = await callWorkerRpc("switch", { modelKey: msg.modelKey });
        if (!res || !res.ok) {
          resetWorker("Respawning worker after switch failure");
          if (msg.hydrateState && typeof msg.hydrateState === "object") {
            await callWorkerRpc("hydrate", msg.hydrateState);
          }
          res = await callWorkerRpc("switch", { modelKey: msg.modelKey });
        }
        sendResponse(res);
        return;
      }

      if (msg.op === "disable") {
        if (lastProgressStage === "loading") {
          resetWorker("Download cancelled by user");
          sendResponse({ ok: true });
          return;
        }
        const res = await callWorkerRpc("disable");
        sendResponse(res);
        return;
      }

      if (msg.op === "ask") {
        const res = await callWorkerRpc("ask", {
          promptId: msg.promptId,
          prompt: msg.prompt,
        });
        sendResponse(res);
        return;
      }

      if (msg.op === "agent") {
        const agentRes = await runHigherAgentTask({
          prompt: msg.prompt || "Plan and draft a summary file in /notes.md",
          modelKey: msg.modelKey || lastProgressModelKey || null,
          threadId: msg.threadId || "default-thread",
          systemPrompt: msg.systemPrompt,
        });
        sendResponse(agentRes);
        return;
      }

      sendResponse({ ok: false, error: "Unknown offscreen AI op: " + msg.op });
    } catch (err) {
      sendResponse({ ok: false, error: err && err.message ? err.message : String(err) });
    }
  })();

  return true;
});

