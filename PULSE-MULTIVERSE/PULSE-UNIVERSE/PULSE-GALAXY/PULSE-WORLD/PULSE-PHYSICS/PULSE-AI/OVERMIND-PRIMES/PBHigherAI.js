// ============================================================================
//  PBHigherAI.js — MV3 Offscreen AI Host (PART 1: Setup, Worker RPC & ChatModel)
// ============================================================================

import { BaseChatModel } from "@langchain/core/language_models/chat_models";
import { AIMessage } from "@langchain/core/messages";
import * as z from "zod";
import { createDeepAgent, StateBackend } from "deepagents";
import { tool } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
// npm install zod-to-json-schema
import { zodToJsonSchema } from "zod-to-json-schema";

const WORKER_RPC_TIMEOUT_MS = 120000;
const checkpointer = new MemorySaver();

let worker = null;
let rpcSeq = 0;
let lastProgressStage = null;
let lastProgressModelKey = null;
const pendingRpcs = new Map();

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
//  WORKER LIFECYCLE & UNIFIED RPC
// ============================================================================
function broadcastRuntime(payload) {
  try {
    chrome.runtime.sendMessage(payload, () => {
      void chrome.runtime.lastError;
    });
  } catch (_) {}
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

  // Handles everything LangChain can pass to bindTools:
  // tool()-created tools (name/description/zod schema) and
  // specs that are already in OpenAI { type: "function", function } shape.
  _formatToolSpec(t) {
    if (t?.type === "function" && t?.function?.name) return t;
    const schema = t?.parameters ?? t?.schema;
    const parameters =
      typeof schema?.parse === "function" ? zodToJsonSchema(schema) : schema ?? { type: "object", properties: {} };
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
    });
  }

  // Multimodal passthrough (fix from earlier), so image blocks reach the worker
  _extractMessagePayload(m) {
    if (typeof m.content === "string") return m.content;
    if (Array.isArray(m.content)) {
      return m.content.map((block) =>
        typeof block === "string" || block?.type === "text"
          ? typeof block === "string" ? block : block.text
          : block
      );
    }
    return m.content;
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
          'When calling one or more tools, output ONLY valid JSON in this exact shape: {"tool_calls":[{"name":"tool_name","args":{...}}]}',
          "Do not wrap JSON in markdown fences or add extra text when calling a tool.",
          "Once all required tool calls are complete, respond with plain text.",
          `Available tools:\n${JSON.stringify(toolSpecs)}`,
        ].join("\n"),
      });
    }

    for (const m of messages || []) {
      const type = typeof m._getType === "function" ? m._getType() : m.role || "user";
      const payload = this._extractMessagePayload(m);
      const textContent =
        typeof payload === "string"
          ? payload
          : payload
              .map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text : `[${p?.type ?? "block"}]`))
              .join("\n");

      if (type === "system") {
        serialized.push({ role: "system", content: textContent });
      } else if (type === "human" || type === "user") {
        serialized.push({ role: "user", content: payload });
      } else if (type === "ai" || type === "assistant") {
        if (Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
          serialized.push({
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

  // toolsActive gates the fallback parser so plain-text JSON answers
  // (e.g. a user asking "output JSON") are never misread as tool calls
  _parseAiResponse(res, toolsActive) {
    const rawContent = String(res?.message?.content ?? res?.text ?? "");
    const { think, cleanedText } = extractThinkAndText(rawContent, res?.think || "");
    const resolvedModelKey = res?.modelKey || this.modelKey;
    const meta = { think, modelKey: resolvedModelKey };

    if (Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      const normalizedCalls = res.message.tool_calls
        .filter((tc) => tc && (tc.name || tc.function?.name))
        .map((tc, idx) => ({
          id: String(tc.id || `call_${Date.now()}_${idx}`),
          name: String(tc.name || tc.function?.name),
          args: safeParseArgs(tc.args ?? tc.function?.arguments),
          type: "tool_call",
        }));

      if (normalizedCalls.length > 0) {
        return new AIMessage({ content: cleanedText, tool_calls: normalizedCalls, additional_kwargs: meta });
      }
    }

    if (toolsActive) {
      const parsedCalls = extractToolCallsFromText(cleanedText);
      if (parsedCalls && parsedCalls.length > 0) {
        return new AIMessage({ content: "", tool_calls: parsedCalls, additional_kwargs: meta });
      }
    }

    return new AIMessage({ content: cleanedText, additional_kwargs: meta });
  }

  async _generate(messages, options = {}) {
    const activeTools =
      Array.isArray(options?.tools) && options.tools.length > 0
        ? options.tools.map((t) => this._formatToolSpec(t))
        : this.boundTools;

    const payload = {
      modelKey: this.modelKey,
      messages: this._serializeMessages(messages, activeTools),
      tools: activeTools,
      tool_choice: options?.tool_choice ?? this.toolChoice,
      temperature: options?.temperature ?? this.temperature,
      stop: options?.stop,
    };

    const resolvedMaxTokens = options?.max_tokens ?? this.maxTokens;
    if (typeof resolvedMaxTokens === "number") {
      payload.max_tokens = resolvedMaxTokens;
    }

    const res = await callWorkerRpc("chat", payload);

    if (!res || res.ok === false) {
      throw new Error(res?.error || "Worker chat RPC failed");
    }

    const aiMsg = this._parseAiResponse(res, activeTools.length > 0);
    return {
      generations: [{ text: aiMsg.content, message: aiMsg }],
    };
  }
}

const dispatchModelTaskTool = tool(
  async ({ targetModelKey, instruction }) => {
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
  {
    name: "dispatch_model_task",
    description:
      "Assigns a sub-task to a registered Gemini Nano profile or WebLLM model and returns its output.",
    schema: z.object({
      targetModelKey: z.string().describe("Registered Nano or WebLLM model key"),
      instruction: z.string().describe("Specific instruction for the target model"),
    }),
  }
);

const listRegisteredModelsTool = tool(
  async () => {
    const status = await callWorkerRpc("status", { autoResume: false });
    return JSON.stringify({
      nanoModels: MODEL_REGISTRY.nano,
      webllmModels: Array.from(MODEL_REGISTRY.webllmModels),
      workerStatus: status,
    });
  },
  {
    name: "list_registered_models",
    description:
      "Lists all 7 registered Gemini Nano profiles and active WebLLM models available for task routing.",
    schema: z.object({}),
  }
);

const runParallelModelCrewTool = tool(
  async ({ jobs }) => {
    const results = await Promise.all(
      jobs.map(async (job) => {
        const res = await callWorkerRpc("chat", {
          modelKey: job.modelKey,
          messages: [{ role: "user", content: job.prompt }],
          temperature: 0.2,
        });
        return {
          role: job.role,
          modelKey: job.modelKey,
          ok: res?.ok !== false,
          output: res?.message?.content ?? res?.text ?? res?.error ?? "No output",
        };
      })
    );
    return JSON.stringify(results);
  },
  {
    name: "run_parallel_model_crew",
    description:
      "Dispatches different sub-tasks to multiple Nano and WebLLM models in parallel and returns all results.",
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

export function buildHigherAgent({
  modelKey = null,
  tools = [],
  systemPrompt = "You are PBHigherAI. Plan multi-step tasks, use tools when helpful, and write clear drafts to virtual files like /notes.md.",
} = {}) {
  const model = new PBHigherChatModel({
    modelKey,
    temperature: 0.2,
  });
  console.log("Attempting to Build a Higher Agent...");
  return createDeepAgent({
    model,
    checkpointer,
    backend: (config) => new StateBackend(config),
    tools: [listRegisteredModelsTool, runParallelModelCrewTool, ...tools],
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
    const switchRes = await callWorkerRpc("switch", { modelKey });
    if (switchRes && switchRes.ok === false) {
      throw new Error(switchRes.error || `Failed to switch to model '${modelKey}'`);
    }
  }

  const agent = buildHigherAgent({ modelKey, tools, systemPrompt });
  const config = { configurable: { thread_id: threadId } };

  const result = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    config
  );
  console.log("Attempting to Work a Higher Agent Task...");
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

function extractToolCallsFromText(text) {
  const trimmed = String(text ?? "").trim();
  if (!trimmed) return null;

  const candidates = [];
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  candidates.push(unfenced);

  const jsonBlockMatch = trimmed.match(/\{[\s\S]*"tool_calls"[\s\S]*\}/);
  if (jsonBlockMatch && jsonBlockMatch[0] !== unfenced) {
    candidates.push(jsonBlockMatch[0].trim());
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (Array.isArray(parsed?.tool_calls) && parsed.tool_calls.length > 0) {
        return parsed.tool_calls
          .filter((tc) => tc && (tc.name || tc.function?.name))
          .map((tc, idx) => ({
            id: String(tc.id || `call_${Date.now()}_${idx}`),
            name: String(tc.name || tc.function?.name),
            args: safeParseArgs(tc.args ?? tc.function?.arguments),
            type: "tool_call",
          }));
      }
    } catch (_) {}
  }

  return null;
}