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
import { PBHigherChatModel } from "./PBHigherChatModel.js";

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

const WORKER_RPC_TIMEOUT_MS = 20000;
let rpcSeq = 0;
let lastProgressStage = null;
let lastProgressModelKey = null;
const pendingRpcs = new Map();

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
