// ============================================================================
//  PBDeepAgentWorker.js — Chrome MV3 Browser-Ready LangChain + DeepAgents Module
//  Re-exports all bundled LangChain / LangGraph / DeepAgents primitives from
//  ./PBDeepAgentBundle.js (built via `npm run build:deepagent`) AND provides
//  a standalone Web Worker bridge connected to ./PBHigherAIWorker.js.
// ============================================================================
export {
  BaseChatModel,
  AIMessage,
  HumanMessage,
  SystemMessage,
  ToolMessage,
  createDeepAgent,
  StateBackend,
  CompositeBackend,
  StoreBackend,
  BASE_AGENT_PROMPT,
  MemorySaver,
  zodToJsonSchema,
  z,
  tool,
} from "./PBDeepAgentBundle.js";

import {
  BaseChatModel,
  AIMessage,
  createDeepAgent,
  StateBackend,
  MemorySaver,
  zodToJsonSchema,
} from "./PBDeepAgentBundle.js";
import { HIGHER_DEFAULT_KEY } from "./PBHigherModels.js";

// ---- Lazy connection to the real PBHigherAIWorker.js ----
let higherWorker = null;
let rpcSeq = 0;
const higherPending = new Map();

function getHigherWorker() {
  if (!higherWorker) {
    higherWorker = new Worker(new URL("./PBHigherAIWorker.js", import.meta.url), {
      type: "module",
    });
    higherWorker.addEventListener("message", (event) => {
      const msg = event.data;
      if (!msg || msg.kind !== "rpc" || msg.reqId == null) return;
      const entry = higherPending.get(msg.reqId);
      if (!entry) return;
      higherPending.delete(msg.reqId);
      if (msg.data?.ok === false) {
        entry.reject(new Error(msg.data.error || "PBHigherAIWorker RPC error"));
      } else {
        entry.resolve(msg.data ?? { ok: true });
      }
    });
  }
  return higherWorker;
}

export function callHigherWorker(op, payload = {}) {
  const reqId = ++rpcSeq;
  return new Promise((resolve, reject) => {
    higherPending.set(reqId, { resolve, reject });
    getHigherWorker().postMessage({ op, reqId, ...payload });
  });
}

function safeParseArgs(args) {
  if (typeof args === "string") {
    try {
      return JSON.parse(args);
    } catch {
      return {};
    }
  }
  return args ?? {};
}

function extractThinkAndText(raw, existingThink = "") {
  const text = String(raw ?? "");
  const think = text.match(/<think>([\s\S]*?)<\/think>/i)?.[1] ?? existingThink;
  return { think, cleanedText: text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim() };
}

function extractToolCallsFromText(text) {
  const match = String(text ?? "").match(/\{[\s\S]*"tool_calls"\s*:\s*\[[\s\S]*?\][\s\S]*?\}/);
  if (!match) return [];
  try {
    return (JSON.parse(match[0]).tool_calls || []).map((tc, idx) => ({
      id: String(tc.id || `call_${Date.now()}_${idx}`),
      name: String(tc.name || tc.function?.name || ""),
      args: safeParseArgs(tc.args ?? tc.function?.arguments),
      type: "tool_call",
    })).filter((tc) => tc.name);
  } catch {
    return [];
  }
}

// Standalone BaseChatModel wrapper for callers running inside a Dedicated Worker
export class PBWorkerChatModel extends BaseChatModel {
  constructor(fields = {}) {
    super(fields);
    this.modelKey = fields.modelKey ?? HIGHER_DEFAULT_KEY;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolChoice = fields.toolChoice;
  }

  _llmType() {
    return "pb-higher-webllm-worker";
  }

  _formatToolSpec(t) {
    if (t?.type === "function" && t?.function?.name) return t;
    const schema = t?.parameters ?? t?.schema;
    return {
      type: "function",
      function: {
        name: t?.name,
        description: t?.description,
        parameters:
          schema && (typeof schema.parse === "function" || schema._zod)
            ? zodToJsonSchema(schema)
            : (schema ?? { type: "object", properties: {} }),
      },
    };
  }

  bindTools(tools, kwargs = {}) {
    return new PBWorkerChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: (tools || []).map((t) => this._formatToolSpec(t)),
      toolChoice: kwargs.tool_choice ?? this.toolChoice ?? "auto",
    });
  }

  async _generate(messages, options = {}) {
    const activeTools =
      Array.isArray(options?.tools) && options.tools.length > 0
        ? options.tools.map((t) => this._formatToolSpec(t))
        : this.boundTools;

    const serialized = (messages || []).map((m) => {
      const role = typeof m._getType === "function" ? m._getType() : (m.role || "user");
      const mapped = role === "human" ? "user" : role === "ai" ? "assistant" : role === "tool" ? "user" : role;
      const content = role === "tool"
        ? `[Tool ${m.name || "tool"} result]: ${typeof m.content === "string" ? m.content : JSON.stringify(m.content)}`
        : m.content;
      return { role: mapped, content };
    });

    const res = await callHigherWorker("chat", {
      modelKey: this.modelKey,
      messages: serialized,
      tools: activeTools,
      tool_choice: options?.tool_choice ?? this.toolChoice,
      temperature: options?.temperature ?? this.temperature,
      max_tokens: options?.max_tokens ?? this.maxTokens,
      stop: options?.stop,
    });

    const rawContent = String(res?.message?.content ?? res?.text ?? "");
    const { think, cleanedText } = extractThinkAndText(rawContent, res?.think || "");
    const meta = { think, modelKey: res?.modelKey || this.modelKey };

    if (Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      const calls = res.message.tool_calls.map((tc, idx) => ({
        id: String(tc.id || `call_${Date.now()}_${idx}`),
        name: String(tc.name || tc.function?.name || ""),
        args: safeParseArgs(tc.args ?? tc.function?.arguments),
        type: "tool_call",
      })).filter((tc) => tc.name);
      if (calls.length > 0) {
        return { generations: [{ text: cleanedText, message: new AIMessage({ content: cleanedText, tool_calls: calls, additional_kwargs: meta }) }] };
      }
    }

    if (activeTools.length > 0) {
      const parsed = extractToolCallsFromText(cleanedText);
      if (parsed.length > 0) {
        return { generations: [{ text: "", message: new AIMessage({ content: "", tool_calls: parsed, additional_kwargs: meta }) }] };
      }
    }

    const msg = new AIMessage({ content: cleanedText, additional_kwargs: meta });
    return { generations: [{ text: msg.content, message: msg }] };
  }
}

export function createStandalonePulseDeepAgent({
  modelKey = HIGHER_DEFAULT_KEY,
  tools = [],
  systemPrompt = "You are a helpful PulseWorld DeepAgent that plans tasks and writes virtual files.",
} = {}) {
  return createDeepAgent({
    model: new PBWorkerChatModel({ modelKey }),
    backend: (config) => new StateBackend(config),
    checkpointer: new MemorySaver(),
    tools,
    systemPrompt,
  });
}

// Only attach DedicatedWorkerGlobalScope listener when actually spawned as a Worker
const isDedicatedWorker =
  typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;

if (isDedicatedWorker) {
  let defaultAgent = null;
  self.addEventListener("message", async (event) => {
    const { id, type, payload = {} } = event.data || {};
    if (!type) return;
    try {
      if (type === "run") {
        if (!defaultAgent || payload.modelKey) {
          defaultAgent = createStandalonePulseDeepAgent({
            modelKey: payload.modelKey || HIGHER_DEFAULT_KEY,
            systemPrompt: payload.systemPrompt,
          });
        }
        const threadId = payload.threadId || "worker-default-thread";
        const result = await defaultAgent.invoke(
          { messages: payload.messages || [{ role: "user", content: payload.prompt || "" }] },
          { configurable: { thread_id: threadId } }
        );
        self.postMessage({ id, ok: true, result });
      } else if (type === "higher") {
        const res = await callHigherWorker(payload.op || payload.type, payload.payload || {});
        self.postMessage({ id, ...res });
      }
    } catch (error) {
      self.postMessage({ id, ok: false, error: String(error?.message || error) });
    }
  });
}
