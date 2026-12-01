// base-client.worker.js
// npm imports — resolved when the bundler processes THIS worker entry
// TURN THIS BACK ON SOON
// import { BaseChatModel } from "@langchain/core/language_models/chat_models";
// import { AIMessage } from "@langchain/core/messages";
// import { MemorySaver } from "@langchain/langgraph";

// import { createDeepAgent, StateBackend } from "deepagents";
// import { zodToJsonSchema } from "zod-to-json-schema";
// import z from "zod";
// import { tool } from "langchain";

// ---- your higher worker (existing inference worker) ----
const higher = new Worker(new URL("./higher-worker.js", import.meta.url), { type: "module" });
const higherPending = new Map();
higher.addEventListener("message", (e) => {
  const entry = higherPending.get(e.data.id);
  if (!entry) return;
  higherPending.delete(e.data.id);
  e.data.ok === false ? entry.reject(new Error(e.data.error)) : entry.resolve(e.data);
});
function callHigher(type, payload) {
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    higherPending.set(id, { resolve, reject });
    higher.postMessage({ id, type, payload });
  });
}

// ---- helpers (keep your richer versions) ----
function safeParseArgs(args) {
  if (typeof args === "string") { try { return JSON.parse(args); } catch { return {}; } }
  return args ?? {};
}
function extractThinkAndText(raw, existingThink = "") {
  const think = raw.match(/<think>([\s\S]*?)<\/think>/)?.[1] ?? existingThink;
  return { think, cleanedText: raw.replace(/<think>[\s\S]*?<\/think>/g, "").trim() };
}
function extractToolCallsFromText(text) {
  const match = text.match(/\{"tool_calls"\s*:\s*\[[\s\S]*?\]\s*\}/);
  if (!match) return [];
  try {
    return (JSON.parse(match[0]).tool_calls || []).map((tc, idx) => ({
      id: String(tc.id || `call_${Date.now()}_${idx}`),
      name: String(tc.name),
      args: safeParseArgs(tc.args),
      type: "tool_call",
    }));
  } catch { return []; }
}

// ---- the base client model: routes every generation to the higher worker ----
class PBHigherChatModel extends BaseChatModel {
  constructor(fields = {}) {
    super(fields);
    this.modelKey = fields.modelKey ?? null;
    this.temperature = fields.temperature ?? 0.2;
    this.maxTokens = fields.maxTokens;
    this.boundTools = fields.boundTools ?? [];
    this.toolChoice = fields.toolChoice;
  }
  _llmType() { return "pb-higher-webllm-worker"; }
  _formatToolSpec(t) {
    if (t?.type === "function" && t?.function?.name) return t;
    const schema = t?.parameters ?? t?.schema;
    return {
      type: "function",
      function: {
        name: t?.name,
        description: t?.description,
        parameters: typeof schema?.parse === "function" ? zodToJsonSchema(schema) : schema ?? { type: "object", properties: {} },
      },
    };
  }
  bindTools(tools, kwargs = {}) {
    return new PBHigherChatModel({
      modelKey: this.modelKey,
      temperature: this.temperature,
      maxTokens: this.maxTokens,
      boundTools: (tools || []).map((t) => this._formatToolSpec(t)),
      toolChoice: kwargs.tool_choice ?? this.toolChoice ?? "auto",
    });
  }
  _extractMessagePayload(m) {
    if (typeof m.content === "string") return m.content;
    if (Array.isArray(m.content)) {
      return m.content.map((b) => (typeof b === "string" || b?.type === "text" ? (typeof b === "string" ? b : b.text) : b));
    }
    return m.content;
  }
  _serializeMessages(messages, activeTools = []) {
    const serialized = [];
    if (activeTools.length > 0) {
      const toolSpecs = activeTools.map((t) => ({ name: t.function?.name, description: t.function?.description, parameters: t.function?.parameters }));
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
      const textContent = typeof payload === "string"
        ? payload
        : payload.map((p) => (typeof p === "string" ? p : p?.type === "text" ? p.text : `[${p?.type ?? "block"}]`)).join("\n");
      if (type === "system") serialized.push({ role: "system", content: textContent });
      else if (type === "human" || type === "user") serialized.push({ role: "user", content: payload });
      else if (type === "ai" || type === "assistant") {
        if (Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
          serialized.push({
            role: "assistant",
            content: JSON.stringify({ tool_calls: m.tool_calls.map((tc, idx) => ({ id: String(tc.id || `call_${idx}`), name: tc.name, args: safeParseArgs(tc.args) })) }),
          });
        } else serialized.push({ role: "assistant", content: textContent });
      } else if (type === "tool") {
        serialized.push({ role: "user", content: `[Tool ${m.name || "tool"} (${m.tool_call_id || "call"}) result]: ${textContent}` });
      } else serialized.push({ role: "user", content: textContent });
    }
    return serialized;
  }
  _parseAiResponse(res, toolsActive) {
    const rawContent = String(res?.message?.content ?? res?.text ?? "");
    const { think, cleanedText } = extractThinkAndText(rawContent, res?.think || "");
    const meta = { think, modelKey: res?.modelKey || this.modelKey };
    if (Array.isArray(res?.message?.tool_calls) && res.message.tool_calls.length > 0) {
      const normalizedCalls = res.message.tool_calls
        .filter((tc) => tc && (tc.name || tc.function?.name))
        .map((tc, idx) => ({ id: String(tc.id || `call_${Date.now()}_${idx}`), name: String(tc.name || tc.function?.name), args: safeParseArgs(tc.args ?? tc.function?.arguments), type: "tool_call" }));
      if (normalizedCalls.length > 0) return new AIMessage({ content: cleanedText, tool_calls: normalizedCalls, additional_kwargs: meta });
    }
    if (toolsActive) {
      const parsedCalls = extractToolCallsFromText(cleanedText);
      if (parsedCalls.length > 0) return new AIMessage({ content: "", tool_calls: parsedCalls, additional_kwargs: meta });
    }
    return new AIMessage({ content: cleanedText, additional_kwargs: meta });
  }
  async _generate(messages, options = {}) {
    const activeTools = Array.isArray(options?.tools) && options.tools.length > 0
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
    if (typeof resolvedMaxTokens === "number") payload.max_tokens = resolvedMaxTokens;
    const res = await callHigher("chat", payload);
    if (!res || res.ok === false) throw new Error(res?.error || "Higher worker chat failed");
    const aiMsg = this._parseAiResponse(res, activeTools.length > 0);
    return { generations: [{ text: aiMsg.content, message: aiMsg }] };
  }
}

// ---- the base client agent: no custom tools baked in ----
const agent = createDeepAgent({
  model: new PBHigherChatModel({ modelKey: "your-primary-model-key" }),
  backend: new StateBackend(),
  checkpointer: new MemorySaver(),
  tools: [],
  systemPrompt: "You are a helpful assistant that plans tasks and writes files.",
});

// ---- the only surface the main thread talks to ----
self.addEventListener("message", async (event) => {
  const { id, type, payload } = event.data;
  try {
    if (type === "run") {
      const result = await agent.invoke({ messages: payload.messages });
      self.postMessage({ id, ok: true, result });
    } else if (type === "higher") {
      const res = await callHigher(payload.type, payload.payload);
      self.postMessage({ id, ...res });
    }
  } catch (error) {
    self.postMessage({ id, ok: false, error: String(error) });
  }
});