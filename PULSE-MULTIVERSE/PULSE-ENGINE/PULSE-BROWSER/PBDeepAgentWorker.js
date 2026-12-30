// ============================================================================
//  PBDeepAgentWorker.js — Chrome MV3 Browser-Ready LangChain + DeepAgents Module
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

import { HIGHER_DEFAULT_KEY } from "./PBHigherModels.js";

// ---- Lazy connection to PBHigherAIWorker.js with timeout & error recovery ----
let higherWorker = null;
let rpcSeq = 0;
const higherPending = new Map();
const DEFAULT_RPC_TIMEOUT_MS = 120_000;

function rejectAllPending(err) {
  for (const [reqId, entry] of higherPending.entries()) {
    clearTimeout(entry.timer);
    entry.reject(err);
    higherPending.delete(reqId);
  }
}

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
      clearTimeout(entry.timer);
      higherPending.delete(msg.reqId);
      if (msg.data?.ok === false) {
        entry.reject(new Error(msg.data.error || "PBHigherAIWorker RPC error"));
      } else {
        entry.resolve(msg.data ?? { ok: true });
      }
    });
    higherWorker.addEventListener("error", (event) => {
      const err = new Error(event?.message || "PBHigherAIWorker crashed");
      rejectAllPending(err);
      higherWorker = null;
    });
  }
  return higherWorker;
}

export function callHigherWorker(op, payload = {}, timeoutMs = DEFAULT_RPC_TIMEOUT_MS) {
  const reqId = ++rpcSeq;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      higherPending.delete(reqId);
      reject(new Error(`HigherWorker RPC "${op}" timed out after ${timeoutMs}ms`));
    }, timeoutMs);

    higherPending.set(reqId, { resolve, reject, timer });
    try {
      getHigherWorker().postMessage({ op, reqId, ...payload });
    } catch (err) {
      clearTimeout(timer);
      higherPending.delete(reqId);
      reject(err);
    }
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
  const thinks = [...text.matchAll(/<think>([\s\S]*?)<\/think>/gi)].map((m) => m[1].trim());
  const think = thinks.length ? thinks.join("\n\n") : existingThink;
  const cleanedText = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  return { think, cleanedText };
}

function extractToolCallsFromText(text) {
  const raw = String(text ?? "");
  const candidates = [];

  // 1) <tool_call>...</tool_call> blocks
  for (const m of raw.matchAll(/<tool_call>([\s\S]*?)<\/tool_call>/gi)) {
    candidates.push(m[1].trim());
  }
  // 2) JSON {"tool_calls": [...]}
  const jsonMatch = raw.match(/\{[\s\S]*"tool_calls"\s*:\s*\[[\s\S]*?\][\s\S]*?\}/);
  if (jsonMatch) candidates.push(jsonMatch[0]);

  const calls = [];
  for (const chunk of candidates) {
    try {
      const parsed = JSON.parse(chunk);
      const list = Array.isArray(parsed?.tool_calls) ? parsed.tool_calls : [parsed];
      list.forEach((tc, idx) => {
        const name = String(tc?.name || tc?.function?.name || "");
        if (!name) return;
        calls.push({
          id: String(tc.id || `call_${Date.now()}_${calls.length}_${idx}`),
          name,
          args: safeParseArgs(tc.args ?? tc.function?.arguments),
          type: "tool_call",
        });
      });
    } catch {
      // ignore malformed candidate
    }
  }
  return calls;
}

// ---- Persistent Store wrapper for /memories/* (IndexedDB-first, safe fallback) ----
function createBrowserMemoryStore(namespace = "pb_deepagent_store") {
  const memFallback = new Map();
  const keyFor = (prefix, key) => `${namespace}:${prefix.join("/")}:${key}`;

  return {
    async get(prefix, key) {
      const k = keyFor(prefix, key);
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        const res = await chrome.storage.local.get(k);
        return res[k] ?? null;
      }
      return memFallback.get(k) ?? null;
    },
    async put(prefix, key, value) {
      const k = keyFor(prefix, key);
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        await chrome.storage.local.set({ [k]: value });
        return;
      }
      memFallback.set(k, value);
    },
    async delete(prefix, key) {
      const k = keyFor(prefix, key);
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        await chrome.storage.local.remove(k);
        return;
      }
      memFallback.delete(k);
    },
    async list(prefix) {
      const p = `${namespace}:${prefix.join("/")}:`;
      if (typeof chrome !== "undefined" && chrome.storage?.local) {
        const all = await chrome.storage.local.get(null);
        return Object.entries(all)
          .filter(([k]) => k.startsWith(p))
          .map(([k, value]) => ({ key: k.slice(p.length), value }));
      }
      return [...memFallback.entries()]
        .filter(([k]) => k.startsWith(p))
        .map(([k, value]) => ({ key: k.slice(p.length), value }));
    },
  };
}

function pulseNanoParamsToSchema(params = {}) {
  const properties = {};
  const required = [];

  for (const [key, rawDesc] of Object.entries(params || {})) {
    const desc = String(rawDesc || "");
    const match = desc.match(/^\s*(string|number|boolean|object|array)\b/i);
    properties[key] = {
      type: match ? match[1].toLowerCase() : "string",
      description: desc,
    };
    if (/\brequired\b/i.test(desc)) required.push(key);
  }

  return { type: "object", properties, required };
}

export function pulseNanoToolsToBoundTools(registry = globalThis.PulseNanoTools, { includeSignIn = false } = {}) {
  if (!registry || typeof registry !== "object") return [];
  return Object.values(registry)
    .filter((t) => t && typeof t.name === "string" && typeof t.execute === "function")
    .filter((t) => includeSignIn || t.name !== "sign_in")
    .map((t) => ({
      name: t.name,
      description: `${t.shortDesc || t.name}${t.triggers?.length ? ` Triggers: ${t.triggers.join(", ")}.` : ""}`,
      parameters: pulseNanoParamsToSchema(t.params),
      execute: t.execute,
    }));
}

export class PBWorkerChatModel extends BaseChatModel {
  constructor(fields = {}) {
    super(fields);
    this.modelKey = fields.modelKey ?? HIGHER_DEFAULT_KEY;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolExecutors = fields.toolExecutors instanceof Map
      ? fields.toolExecutors
      : new Map(Object.entries(fields.toolExecutors || {}));
    this.toolChoice = fields.toolChoice;
    this.onTrace = fields.onTrace;
    this.remoteExec = fields.remoteExec ?? null; // optional: async (name, args) => string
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

  bindTools(tools = [], kwargs = {}) {
    const nextExecutors = new Map(this.toolExecutors);
    const byName = new Map(
      (this.boundTools || []).map((spec) => [spec?.function?.name, spec])
    );

    for (const t of tools || []) {
      const spec = this._formatToolSpec(t);
      const name = spec?.function?.name;
      if (!name) continue;
      byName.set(name, spec);

      const execFn = t?.execute || t?.func || t?.invoke;
      if (typeof execFn === "function") {
        nextExecutors.set(name, execFn);
      }
    }

    return new PBWorkerChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: Array.from(byName.values()),
      toolExecutors: nextExecutors,
      toolChoice: kwargs.tool_choice ?? this.toolChoice ?? "auto",
      onTrace: this.onTrace,
      remoteExec: this.remoteExec,
    });
  }

  bindPulseNanoTools(kwargs = {}, registry = globalThis.PulseNanoTools) {
    return this.bindTools(pulseNanoToolsToBoundTools(registry, kwargs), kwargs);
  }

  async executeTool(name, args = {}) {
    const fn = this.toolExecutors.get(name);
    let raw;
    if (typeof fn === "function") {
      raw = await fn(args);
    } else if (typeof this.remoteExec === "function") {
      raw = await this.remoteExec(name, args);
    } else {
      return JSON.stringify({ ok: false, error: `Tool "${name}" is not bound in this context.` });
    }
    return typeof raw === "string" ? raw : JSON.stringify(raw);
  }

  async _generate(messages, options = {}) {
    const activeTools =
      Array.isArray(options?.tools) && options.tools.length > 0
        ? options.tools.map((t) => this._formatToolSpec(t))
        : this.boundTools;

    const serialized = (messages || []).map((m) => {
      const role = typeof m._getType === "function" ? m._getType() : (m.role || "user");
      const mapped = role === "human" ? "user" : role === "ai" ? "assistant" : role === "tool" ? "user" : role;
      const content =
        role === "tool"
          ? `[Tool ${m.name || "tool"} result]: ${typeof m.content === "string" ? m.content : JSON.stringify(m.content)}`
          : m.content;
      return { role: mapped, content };
    });

    this.onTrace?.({ type: "llm_start", modelKey: this.modelKey, messageCount: serialized.length });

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

    if (think) this.onTrace?.({ type: "think", content: think });

    if (Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      const calls = res.message.tool_calls
        .map((tc, idx) => ({
          id: String(tc.id || `call_${Date.now()}_${idx}`),
          name: String(tc.name || tc.function?.name || ""),
          args: safeParseArgs(tc.args ?? tc.function?.arguments),
          type: "tool_call",
        }))
        .filter((tc) => tc.name);
      if (calls.length > 0) {
        this.onTrace?.({ type: "tool_calls", calls });
        return {
          generations: [
            { text: cleanedText, message: new AIMessage({ content: cleanedText, tool_calls: calls, additional_kwargs: meta }) },
          ],
        };
      }
    }

    if (activeTools.length > 0) {
      const parsed = extractToolCallsFromText(cleanedText);
      if (parsed.length > 0) {
        this.onTrace?.({ type: "tool_calls", calls: parsed });
        return {
          generations: [{ text: "", message: new AIMessage({ content: "", tool_calls: parsed, additional_kwargs: meta }) }],
        };
      }
    }

    const msg = new AIMessage({ content: cleanedText, additional_kwargs: meta });
    this.onTrace?.({ type: "llm_end", textLength: cleanedText.length });
    return { generations: [{ text: msg.content, message: msg }] };
  }
}

const pendingNanoExecs = new Map();

if (typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope) {
  self.addEventListener("message", (event) => {
    const data = event.data || {};
    if (data.type === "PULSE_NANO_EXEC_RESULT" && data.execId) {
      const pending = pendingNanoExecs.get(data.execId);
      if (pending) {
        clearTimeout(pending.timer);
        pendingNanoExecs.delete(data.execId);
        if (data.error) pending.reject(new Error(data.error));
        else pending.resolve(data.result);
      }
    }
  });
}

function createWorkerNanoRemoteExec(timeoutMs = 20000) {
  return (name, args = {}) =>
    new Promise((resolve, reject) => {
      const execId = `nano_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const timer = setTimeout(() => {
        pendingNanoExecs.delete(execId);
        reject(new Error(`Timed out waiting for host execution of Nano tool "${name}".`));
      }, timeoutMs);
      pendingNanoExecs.set(execId, { resolve, reject, timer });
      self.postMessage({ type: "PULSE_NANO_EXEC", execId, name, args });
    });
}

export function createStandalonePulseDeepAgent({
  modelKey = HIGHER_DEFAULT_KEY,
  tools = [],
  nanoTools = globalThis.PulseNanoTools,
  includeNanoSignIn = false,
  remoteExec = null,
  subagents = [],
  systemPrompt = `${BASE_AGENT_PROMPT}\n\nUse /workspace for scratchpad files and /memories for durable cross-thread notes.`,
  onTrace,
} = {}) {
  const memoryStore = createBrowserMemoryStore();

  const baseModel = new PBWorkerChatModel({
    modelKey,
    onTrace,
    remoteExec,
  });

  // Bind PulseNanoTools onto the chat model (and merge any extra tools passed in)
  const model =
    nanoTools && typeof baseModel.bindPulseNanoTools === "function"
      ? baseModel.bindPulseNanoTools({ includeSignIn: includeNanoSignIn }, nanoTools).bindTools(tools)
      : tools.length > 0
        ? baseModel.bindTools(tools)
        : baseModel;

  return createDeepAgent({
    model,
    backend: (config) =>
      new CompositeBackend(new StateBackend(config), {
        "/memories/": new StoreBackend(config, { store: memoryStore }),
      }),
    checkpointer: new MemorySaver(),
    tools,
    subagents,
    systemPrompt,
  });
}

// ---- Dedicated Worker Host with streaming traces & thread management ----
const isDedicatedWorker =
  typeof WorkerGlobalScope !== "undefined" && self instanceof WorkerGlobalScope;

if (isDedicatedWorker) {
  const agentsByKey = new Map();
  const threads = new Map();
  const activeRunIdsByKey = new Map();
  const remoteExec = createWorkerNanoRemoteExec();

  const getOrCreateAgent = (modelKey, systemPrompt, runId, nanoSchemas = []) => {
    const key = `${modelKey || HIGHER_DEFAULT_KEY}::${systemPrompt || "default"}`;
    activeRunIdsByKey.set(key, runId);

    let agent = agentsByKey.get(key);
    if (!agent) {
      const onTrace = (event) =>
        self.postMessage({
          type: "trace",
          runId: activeRunIdsByKey.get(key),
          event,
        });

      // In a dedicated worker, pass schema descriptors (no DOM functions) so bindTools()
      // advertises the Nano tools while remoteExec() dispatches execution to the host.
      const workerNanoRegistry = Array.isArray(nanoSchemas)
        ? Object.fromEntries(
            nanoSchemas
              .filter((s) => s?.name)
              .map((s) => [
                s.name,
                {
                  name: s.name,
                  shortDesc: s.shortDesc || s.description || s.name,
                  triggers: s.triggers || [],
                  params: s.params || {},
                  execute: (args) => remoteExec(s.name, args),
                },
              ])
          )
        : null;

      agent = createStandalonePulseDeepAgent({
        modelKey: modelKey || HIGHER_DEFAULT_KEY,
        systemPrompt,
        nanoTools: workerNanoRegistry,
        remoteExec,
        onTrace,
      });
      agentsByKey.set(key, agent);
    }
    return agent;
  };

  self.addEventListener("message", async (event) => {
    const { id, type, payload = {} } = event.data || {};
    if (!type || type === "PULSE_NANO_EXEC_RESULT") return;
    try {
      if (type === "run" || type === "stream") {
        const threadId = payload.threadId || "worker-default-thread";
        const agent = getOrCreateAgent(
          payload.modelKey,
          payload.systemPrompt,
          id,
          payload.nanoSchemas
        );
        const inputMessages = payload.messages || [{ role: "user", content: payload.prompt || "" }];
        const config = { configurable: { thread_id: threadId } };

        if (type === "stream" && typeof agent.stream === "function") {
          let finalState = null;
          for await (const chunk of await agent.stream(
            { messages: inputMessages },
            { ...config, streamMode: "values" }
          )) {
            finalState = chunk;
            self.postMessage({
              id,
              streaming: true,
              state: {
                todos: chunk?.todos ?? [],
                files: chunk?.files ?? {},
                messageCount: chunk?.messages?.length ?? 0,
              },
            });
          }
          threads.set(threadId, finalState);
          self.postMessage({ id, ok: true, result: finalState });
        } else {
          const result = await agent.invoke({ messages: inputMessages }, config);
          threads.set(threadId, result);
          self.postMessage({ id, ok: true, result });
        }
      } else if (type === "resetThread") {
        threads.delete(payload.threadId || "worker-default-thread");
        self.postMessage({ id, ok: true });
      } else if (type === "higher") {
        const res = await callHigherWorker(payload.op || payload.type, payload.payload || {});
        self.postMessage({ id, ...res });
      }
    } catch (error) {
      self.postMessage({ id, ok: false, error: String(error?.message || error) });
    }
  });
}