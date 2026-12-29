// ============================================================================
//  PBHigherAIWorker.js — Dedicated Web Worker for WebLLM (OvermindPrimes)
//  Upgraded with Multi-Turn Agent Chat, Native + Universal Tool Calling
//  (bindTools support for LangChain / DeepAgents), and Stateful Tool Registry.
// ============================================================================
import { CreateMLCEngine } from "./OvermindPrimes.js";
import {
  HIGHER_MODELS,
  HIGHER_DEFAULT_KEY,
  HIGHER_MAX_TOKENS,
  detectGPUCapacity,
  pickModelForGPU,
  resolveModelIdForGPU,
  getF32FallbackModelId,
  serializeModelsList,
  buildOvermindMessages,
  extractPromptText,
} from "./PBHigherModels.js";

let epoch = 0;
let hydratedOnce = false;
let enabled = false;
let userDisabled = false;
let ready = false;
let loading = false;
let generating = false;
let phase = "idle"; // idle | loading | ready | prefill | generating | error
let errorText = null;
let lastProgress = null;
let activeModelKey = null;
let loadingModelKey = null;
let gpuInfo = null;
let verifiedVramRecord = null;
let activeEngine = null;
let enginePromise = null;
let queue = Promise.resolve();

// Optional worker-side bound tools (can be overridden per-request via msg.tools)
let registeredTools = [];

// ============================================================================
//  <think> Parsing & Normalization Helpers
// ============================================================================

function pwFindThinkClose(text, from) {
  const lower = text.toLowerCase();
  let fallback = -1;
  let i = lower.length;
  while ((i = lower.lastIndexOf("</think>", i - 1)) !== -1 && i >= from) {
    const afterStr = text.slice(i + 8, i + 24);
    const afterChar = afterStr.charAt(0);
    const lineStart = text.lastIndexOf("\n", i - 1) + 1;
    const beforeSameLine = text.slice(Math.max(from, lineStart, i - 24), i);
    const quoted =
      afterChar === "`" || afterChar === "'" || afterChar === "\"" ||
      /[`'"]$/.test(beforeSameLine) ||
      /<think>/i.test(beforeSameLine) ||
      /\.\.\.$/.test(beforeSameLine) ||
      /^[ \t]*(?:block|tag|token|section|before|after|marker)/i.test(afterStr);
    if (quoted) continue;
    if (afterChar === "" || afterChar === "\n" || afterChar === "\r") return i;
    if (fallback === -1) fallback = i;
  }
  return fallback;
}

function pwSplitThink(raw) {
  const text = String(raw ?? "");
  const startMatch = text.match(/^\s*<think>/i);
  const bodyStart = startMatch ? startMatch[0].length : 0;
  const closeIdx = pwFindThinkClose(text, bodyStart);
  if (!startMatch && closeIdx === -1) {
    return { hasThink: false, closed: false, think: "", answer: text };
  }
  if (closeIdx === -1) {
    return { hasThink: true, closed: false, think: text.slice(bodyStart), answer: "" };
  }
  let answer = text.slice(closeIdx + 8);
  answer = answer.replace(/^\s*<think>\s*<\/think>\s*/i, "");
  return { hasThink: true, closed: true, think: text.slice(bodyStart, closeIdx), answer };
}

function pwNormalizeThinkText(raw) {
  const s = pwSplitThink(raw);
  if (!s.hasThink) return String(raw ?? "");
  const safeThink = s.think.replace(/<\/?think>/gi, (t) => t.replace("<", "‹").replace(">", "›"));
  return "<think>\n" + safeThink.trim() + (s.closed ? "\n</think>\n\n" + s.answer.trimStart() : "");
}

// ============================================================================
//  Tool Calling Helpers (Schema Normalization, Prompt Fallback & Extraction)
// ============================================================================

function pwNormalizeTools(rawTools) {
  if (!Array.isArray(rawTools) || rawTools.length === 0) return [];
  return rawTools
    .map((t) => {
      if (!t) return null;
      if (t.type === "function" && t.function) {
        return {
          type: "function",
          function: {
            name: String(t.function.name || ""),
            description: String(t.function.description || ""),
            parameters: t.function.parameters || { type: "object", properties: {} },
          },
        };
      }
      if (t.name) {
        return {
          type: "function",
          function: {
            name: String(t.name),
            description: String(t.description || ""),
            parameters: t.parameters || t.schema || { type: "object", properties: {} },
          },
        };
      }
      return null;
    })
    .filter((t) => t && t.function.name);
}

function pwBuildToolSystemPrompt(tools, toolChoice) {
  const toolSpecs = tools.map((t) => ({
    name: t.function.name,
    description: t.function.description,
    parameters: t.function.parameters,
  }));

  let choiceRule =
    "When you need to call a tool, respond ONLY with one or more <tool_call> blocks and no extra prose after them.";
  if (toolChoice === "required") {
    choiceRule = "You MUST call at least one of the available tools using a <tool_call> block.";
  } else if (toolChoice && typeof toolChoice === "object" && toolChoice.function?.name) {
    choiceRule = `You MUST call the tool "${toolChoice.function.name}" using a <tool_call> block.`;
  }

  return [
    "## Available Tools",
    "You have access to the following functions. To invoke a function, output a <tool_call> tag containing valid JSON with \"name\" and \"arguments\" keys:",
    "<tool_call>",
    '{"name": "function_name", "arguments": {"arg1": "value1"}}',
    "</tool_call>",
    choiceRule,
    "Tool Schemas (JSON):",
    JSON.stringify(toolSpecs, null, 2),
  ].join("\n");
}

function pwConvertMessagesForFallback(messages, tools, toolChoice) {
  const alreadyHasToolProtocol = (messages || []).some(
    (m) =>
      m &&
      m.role === "system" &&
      typeof m.content === "string" &&
      (m.content.includes('"tool_calls"') || m.content.includes("<tool_call>") || m.content.includes("Available tools:"))
  );
  const toolBlock = alreadyHasToolProtocol ? "" : pwBuildToolSystemPrompt(tools, toolChoice);
  const converted = [];
  let injectedSystem = alreadyHasToolProtocol;

  for (const m of messages) {
    if (!m || !m.role) continue;

    if (m.role === "system") {
      converted.push({
        role: "system",
        content: injectedSystem ? String(m.content || "") : `${m.content || ""}\n\n${toolBlock}`.trim(),
      });
      injectedSystem = true;
      continue;
    }

    if (m.role === "assistant" && Array.isArray(m.tool_calls) && m.tool_calls.length > 0) {
      const callsPayload = alreadyHasToolProtocol
        ? JSON.stringify({
            tool_calls: m.tool_calls.map((tc, idx) => {
              const fn = tc.function || tc;
              let argsObj = fn.arguments ?? fn.args ?? {};
              if (typeof argsObj === "string") {
                try { argsObj = JSON.parse(argsObj); } catch (_) {}
              }
              return { id: tc.id || `call_${idx}`, name: fn.name, args: argsObj };
            }),
          })
        : m.tool_calls
            .map((tc) => {
              const fn = tc.function || tc;
              let argsObj = fn.arguments ?? fn.args ?? {};
              if (typeof argsObj === "string") {
                try { argsObj = JSON.parse(argsObj); } catch (_) {}
              }
              return `<tool_call>\n${JSON.stringify({ name: fn.name, arguments: argsObj })}\n</tool_call>`;
            })
            .join("\n");
      const prefix = m.content ? `${m.content}\n` : "";
      converted.push({ role: "assistant", content: `${prefix}${callsPayload}` });
      continue;
    }

    if (m.role === "tool") {
      const callId = m.tool_call_id || m.id || "unknown";
      const toolName = m.name || "tool";
      const body = typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? "");
      converted.push({
        role: "user",
        content: alreadyHasToolProtocol
          ? `[Tool ${toolName} (${callId}) result]: ${body}`
          : `<tool_response id="${callId}" name="${toolName}">\n${body}\n</tool_response>`,
      });
      continue;
    }

    converted.push({
      role: m.role,
      content: typeof m.content === "string" ? m.content : JSON.stringify(m.content ?? ""),
    });
  }

  if (!injectedSystem && toolBlock) {
    converted.unshift({ role: "system", content: toolBlock });
  }

  return converted;
}

function pwRepairModelJson(raw) {
  let s = String(raw ?? "").trim();
  if (!s) return s;
  // Escape literal control characters inside quoted JSON strings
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
  // Remove trailing commas before closing brackets/braces
  out = out.replace(/,\s*([}\]])/g, "$1");
  // Balance truncated braces/brackets at the end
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

function pwScanBalancedJsonBlocks(text) {
  const s = String(text ?? "");
  const blocks = [];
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
        blocks.push({ raw: s.slice(start, i + 1), start, end: i + 1 });
        start = -1;
      }
    }
  }
  // Handle truncated JSON starting with {"tool_calls" or {"name"
  if (depth > 0 && start >= 0) {
    const tail = s.slice(start);
    if (/"tool_calls"|"name"\s*:/.test(tail)) {
      blocks.push({ raw: tail, start, end: s.length });
    }
  }
  return blocks;
}

function pwTryParseToolJsonList(raw, allowedNames) {
  const attempts = [String(raw ?? "").trim(), pwRepairModelJson(raw)];
  for (const attempt of attempts) {
    if (!attempt) continue;
    try {
      const obj = JSON.parse(attempt);
      const list = Array.isArray(obj?.tool_calls)
        ? obj.tool_calls
        : Array.isArray(obj)
          ? obj
          : obj && typeof obj === "object"
            ? [obj]
            : [];
      const mapped = [];
      for (const item of list) {
        const name = item?.name || item?.function?.name;
        if (!name || (allowedNames.size > 0 && !allowedNames.has(name))) continue;
        let args = item.arguments ?? item.args ?? item.parameters ?? item.function?.arguments ?? {};
        if (typeof args === "string") {
          try { args = JSON.parse(args); } catch (_) {
            try { args = JSON.parse(pwRepairModelJson(args)); } catch (__) { args = { raw: args }; }
          }
        }
        if (!args || typeof args !== "object" || Array.isArray(args)) args = {};
        const id = String(item.id || ("call_" + Math.random().toString(36).slice(2, 11)));
        mapped.push({
          id,
          type: "function",
          function: {
            name,
            arguments: JSON.stringify(args),
          },
          name,
          args,
        });
      }
      if (mapped.length > 0) return mapped;
    } catch (_) {}
  }
  return null;
}

function pwParseToolCallsFromText(spokenText, allowedTools) {
  const allowedNames = new Set((allowedTools || []).map((t) => t?.function?.name).filter(Boolean));
  const toolCalls = [];
  let cleanContent = String(spokenText ?? "");

  // 1. Match <tool_call>...</tool_call> tags (Qwen / Hermes / Overmind standard)
  const tagRegex = /<tool_call>\s*([\s\S]*?)\s*<\/tool_call>/gi;
  let match;
  while ((match = tagRegex.exec(spokenText)) !== null) {
    const parsedList = pwTryParseToolJsonList(match[1].trim(), allowedNames);
    if (parsedList && parsedList.length > 0) {
      toolCalls.push(...parsedList);
      cleanContent = cleanContent.replace(match[0], "");
    }
  }

  // 2. Fallback: Match fenced ```json ... ``` blocks
  if (toolCalls.length === 0) {
    const fenceRegex = /```(?:json)?\s*([\s\S]*?)\s*```/gi;
    while ((match = fenceRegex.exec(spokenText)) !== null) {
      const parsedList = pwTryParseToolJsonList(match[1].trim(), allowedNames);
      if (parsedList && parsedList.length > 0) {
        toolCalls.push(...parsedList);
        cleanContent = cleanContent.replace(match[0], "");
      }
    }
  }

  // 3. Fallback: Scan balanced (or truncated) JSON objects containing {"tool_calls":[...]} or {"name":...}
  if (toolCalls.length === 0) {
    const blocks = pwScanBalancedJsonBlocks(spokenText);
    for (const blk of blocks) {
      const parsedList = pwTryParseToolJsonList(blk.raw, allowedNames);
      if (parsedList && parsedList.length > 0) {
        toolCalls.push(...parsedList);
        cleanContent = cleanContent.replace(blk.raw, "");
      }
    }
  }

  return {
    toolCalls,
    cleanContent: cleanContent.trim(),
  };
}

function pwNormalizeNativeToolCalls(rawCalls) {
  if (!Array.isArray(rawCalls)) return [];
  return rawCalls.map((tc, idx) => {
    const fn = tc.function || {};
    let parsedArgs = {};
    if (typeof fn.arguments === "string") {
      try {
        parsedArgs = JSON.parse(fn.arguments);
      } catch (_) {
        parsedArgs = { raw: fn.arguments };
      }
    } else if (fn.arguments && typeof fn.arguments === "object") {
      parsedArgs = fn.arguments;
    }
    return {
      id: tc.id || `call_${Date.now()}_${idx}`,
      type: "function",
      function: {
        name: fn.name || "",
        arguments: typeof fn.arguments === "string" ? fn.arguments : JSON.stringify(parsedArgs),
      },
      name: fn.name || "",
      args: parsedArgs,
    };
  });
}

// ============================================================================
//  Worker Messaging & Engine Lifecycle
// ============================================================================

function post(msg) {
  try {
    self.postMessage(msg);
  } catch (_) {}
}

function broadcastProgress(p) {
  lastProgress = p;
  post({ kind: "progress", progress: p });
}

function isGpuBufferOrDeviceError(errMsg) {
  return /mapAsync|GPUBuffer|unmapped|mapping|webgpu|device|lost|disposed|not loaded|aborted|DXGI|out[- ]of[- ]memory/i.test(String(errMsg || ""));
}

async function unloadCurrentEngine() {
  const prev = activeEngine;
  const wasGenerating = generating;
  activeEngine = null;
  enginePromise = null;
  loadingModelKey = null;
  ready = false;
  loading = false;
  generating = false;
  if (prev) {
    try {
      if (typeof prev.interruptGenerate === "function") prev.interruptGenerate();
    } catch (_) {}
    // Allow any in-flight WebGPU GPUBuffer.mapAsync() call to unwind before unmapping/unloading
    if (wasGenerating) {
      await new Promise((r) => setTimeout(r, 180));
    }
    try {
      if (typeof prev.unload === "function") await prev.unload();
    } catch (_) {}
  }
}

async function ensureGPU(forceRefresh = false) {
  if (!gpuInfo || forceRefresh) {
    gpuInfo = await detectGPUCapacity({ runProbe: false, verifiedRecord: verifiedVramRecord });
  }
  return gpuInfo;
}

async function startEngineLoad(modelKey) {
  if (!enabled || userDisabled) {
    throw new Error("Higher AI is disabled by user.");
  }

  const chosenKey = (modelKey && HIGHER_MODELS[modelKey]) ? modelKey : (activeModelKey || HIGHER_DEFAULT_KEY);
  const entry = HIGHER_MODELS[chosenKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];

  // Reuse already-ready engine for the exact same model
  if (activeEngine && ready && activeModelKey === chosenKey) {
    return activeEngine;
  }

  // Coalesce duplicate in-flight load requests for the EXACT same model
  if (enginePromise && loadingModelKey === chosenKey) {
    return enginePromise;
  }

  // Switching away from a different in-flight or loaded model: cancel & unload first so two models NEVER download together
  if (enginePromise || activeEngine) {
    epoch++;
    await unloadCurrentEngine();
  }

  const myEpoch = ++epoch;

  activeModelKey = chosenKey;
  loadingModelKey = chosenKey;
  ready = false;
  loading = true;
  phase = "loading";
  errorText = null;

  broadcastProgress({
    stage: "loading",
    epoch: myEpoch,
    modelKey: chosenKey,
    modelLabel: entry.label,
    progress: 0,
    text: `Initializing ${entry.label}…`,
  });

  // // 1. Wake up your fast coordinator (or pick one of your 162 WebLLM models)
  // await chrome.runtime.sendMessage({
  //   target: "pb-offscreen-ai",
  //   op: "enable",
  //   modelKey: "nano-planner", // Or a 7B/8B WebLLM modelKey from your 162 list
  // });

  // // 2. Command the Deep Agent to orchestrate a real multi-model crew
  // const swarmResponse = await chrome.runtime.sendMessage({
  //   target: "pb-offscreen-ai",
  //   op: "agent",
  //   threadId: `swarm_${Date.now()}`,
  //   prompt: [
  //     "1. Call list_registered_models to see all 7 Nano profiles and available WebLLM models.",
  //     "2. Call run_parallel_model_crew with 3 distinct jobs using different models from the registry:",
  //     "   - Job A (nano-coder): Generate a working JavaScript helper function for WebGPU memory batching.",
  //     "   - Job B (nano-critic): Audit that approach for Chrome MV3 offscreen memory leaks and edge cases.",
  //     "   - Job C (best available WebLLM model or nano-architect): Design the fallback routing pipeline.",
  //     "3. Synthesize all 3 outputs into a complete technical blueprint saved to /swarm_report.md.",
  //     "4. Return the final synthesized blueprint."
  //   ].join("\n"),
  // });

  // console.log("Swarm Final Output:", swarmResponse.result);
  // console.log("Generated Virtual Files:", swarmResponse.files);

  enginePromise = (async () => {
    await unloadCurrentEngineInternalExceptPromise();
    const gpu = await ensureGPU(false);
    let targetModelId = resolveModelIdForGPU(entry.id, gpu);
    const makeProgressCb = (labelSuffix = "") => (initProgress) => {
      if (myEpoch !== epoch || userDisabled || !enabled) return;
      broadcastProgress({
        stage: "loading",
        epoch: myEpoch,
        modelKey: chosenKey,
        modelLabel: entry.label + labelSuffix,
        progress: initProgress.progress ?? 0,
        text: initProgress.text || "Loading…",
        timeElapsed: initProgress.timeElapsed || 0,
      });
    };

    const isVisionModel = entry.role === "Vision" || /vision/i.test(targetModelId);
    const gpuBudgetMB = Number(gpu?.vramMB) || 0;
    const modelVramMB = Number(entry.vramMinMB) || 0;
    // Never force 8192 KV-cache on Vision models, 1k/4k compiled models, or GPUs under 8GB
    // (forcing 8192 KV-cache causes mid-cache-load freezes and DXGI_ERROR_DEVICE_REMOVED on laptops/mid-tier GPUs)
    const isExtendedCtxCandidate =
      !isVisionModel &&
      !/\-1k|_cs4k/i.test(targetModelId) &&
      gpuBudgetMB >= 8000 &&
      modelVramMB <= gpuBudgetMB - 2500 &&
      (/Qwen3|DeepSeek-R1/i.test(targetModelId) || modelVramMB >= 4500);

    const loadWithSafeContext = async (modelIdToLoad, suffix) => {
      const cfg = { initProgressCallback: makeProgressCb(suffix) };
      if (isExtendedCtxCandidate) {
        try {
          return await CreateMLCEngine(modelIdToLoad, cfg, { context_window_size: 8192 });
        } catch (ctxErr) {
          const ctxMsg = String(ctxErr?.message || ctxErr);
          if (/sliding_window|context_window|memory|buffer|allocation|out of memory|device/i.test(ctxMsg)) {
            return await CreateMLCEngine(modelIdToLoad, cfg);
          }
          throw ctxErr;
        }
      }
      try {
        return await CreateMLCEngine(modelIdToLoad, cfg);
      } catch (stdErr) {
        const stdMsg = String(stdErr?.message || stdErr);
        // If cache-load hit VRAM ceiling on a non-vision model, retry once with compact 2048 context
        if (!isVisionModel && /out of memory|buffer|allocation|memory/i.test(stdMsg) && !/DEVICE_REMOVED/i.test(stdMsg)) {
          return await CreateMLCEngine(modelIdToLoad, cfg, { context_window_size: 2048 });
        }
        throw stdErr;
      }
    };

    let engine;
    try {
      engine = await loadWithSafeContext(targetModelId, targetModelId !== entry.id ? " [f32]" : "");
    } catch (firstErr) {
      const msgErr = String(firstErr?.message || firstErr);
      const f32Fallback = getF32FallbackModelId(targetModelId);
      if (f32Fallback && f32Fallback !== targetModelId && /ShaderModule|shader-f16|compute stage|index_kernel/i.test(msgErr)) {
        targetModelId = f32Fallback;
        engine = await loadWithSafeContext(targetModelId, " [f32]");
      } else {
        throw firstErr;
      }
    }
    if (myEpoch !== epoch || userDisabled || !enabled) {
      try {
        await engine.unload();
      } catch (_) {}
      throw new Error("Model switch or disable cancelled this load");
    }
    activeEngine = engine;
    loadingModelKey = null;
    ready = true;
    loading = false;
    phase = "ready";
    errorText = null;
    post({
      kind: "vram_promote",
      loadedModelVramMB: entry.vramMinMB,
      modelId: targetModelId,
      gpuInfo: gpu,
      verifiedInferenceTurn: false,
    });
    broadcastProgress({
      stage: "ready",
      epoch: myEpoch,
      modelKey: chosenKey,
      modelLabel: entry.label,
      progress: 1,
      text: `${entry.label} Ready 🧠`,
    });
    return engine;
  })().catch((err) => {
    if (myEpoch === epoch) {
      enginePromise = null;
      loadingModelKey = null;
      activeEngine = null;
      ready = false;
      loading = false;
      if (userDisabled || !enabled) {
        phase = "idle";
        errorText = null;
        return;
      }
      phase = "error";
      const rawErr = err && err.message ? err.message : String(err);
      const isGpuOom = /DXGI_ERROR_DEVICE_REMOVED|0x887A0005|device.*lost|out[- ]of[- ]memory|allocation|createBuffer/i.test(rawErr);
      if (isGpuOom) {
        post({
          kind: "vram_demote",
          failedModelVramMB: entry.vramMinMB,
          gpuInfo,
        });
        errorText = `GPU memory limit hit while loading ${entry.label} (${rawErr}). Try a lighter model (like Qwen 2.5 1.5B or 0.5B) or reload the tab if Windows reset the GPU driver.`;
      } else {
        errorText = rawErr;
      }
      broadcastProgress({
        stage: "error",
        epoch: myEpoch,
        modelKey: chosenKey,
        modelLabel: entry.label,
        text: "AI failed to load: " + errorText,
      });
    }
    throw err;
  });

  return enginePromise;
}

async function unloadCurrentEngineInternalExceptPromise() {
  const prev = activeEngine;
  const wasGenerating = generating;
  activeEngine = null;
  if (prev) {
    try {
      if (typeof prev.interruptGenerate === "function") prev.interruptGenerate();
    } catch (_) {}
    if (wasGenerating) {
      await new Promise((r) => setTimeout(r, 180));
    }
    try {
      if (typeof prev.unload === "function") await prev.unload();
    } catch (_) {}
  }
}

async function getStatusSnapshot(autoResume = false) {
  const gpu = await ensureGPU(false);
  const recommendedKey = pickModelForGPU(gpu, null);
  const recommendedEntry = HIGHER_MODELS[recommendedKey];
  const modelKey = activeModelKey || recommendedKey;
  const entry = HIGHER_MODELS[modelKey] || recommendedEntry;

  if (autoResume && enabled && !userDisabled && !enginePromise && !loading && !ready) {
    startEngineLoad(modelKey).catch((err) => {
      console.error("[PBHigherAIWorker] Auto-resume failed:", err);
    });
  }

  return {
    ok: true,
    enabled,
    userDisabled,
    ready,
    loading,
    generating,
    phase,
    error: errorText,
    lastProgress,
    modelKey,
    modelLabel: entry.label,
    recommendedKey,
    recommendedLabel: recommendedEntry.label,
    boundToolCount: registeredTools.length,
    gpuInfo: gpu,
    models: serializeModelsList(gpu),
  };
}

// ============================================================================
//  Single-Prompt Ask Handler (UI Stream)
// ============================================================================

function pwSanitizeMessagesForWebLLM(messages = [], isVisionModel = false) {
  const sysParts = [];
  const nonSystem = [];

  for (const m of messages || []) {
    if (!m || !m.role) continue;
    if (m.role === "system") {
      const txt = typeof m.content === "string" ? m.content.trim() : String(m.content ?? "").trim();
      if (txt) sysParts.push(txt);
      continue;
    }
    const role = m.role === "assistant" ? "assistant" : "user";
    const content = m.content;
    // Merge consecutive same-role string messages to avoid WebLLM MessageOrderError
    if (
      nonSystem.length > 0 &&
      nonSystem[nonSystem.length - 1].role === role &&
      typeof nonSystem[nonSystem.length - 1].content === "string" &&
      typeof content === "string"
    ) {
      nonSystem[nonSystem.length - 1].content = `${nonSystem[nonSystem.length - 1].content}\n\n${content}`.trim();
    } else {
      nonSystem.push({ role, content });
    }
  }

  if (nonSystem.length === 0) {
    nonSystem.push({ role: "user", content: "Hello" });
  }
  if (nonSystem[nonSystem.length - 1].role !== "user") {
    nonSystem.push({ role: "user", content: "Please continue and provide your final answer." });
  }

  const mergedSystem = sysParts.join("\n\n").trim();
  if (!mergedSystem) return nonSystem;

  // Phi-3.5-vision has no <|system|> separator in its MLC template — fold system text into first user message
  if (isVisionModel) {
    const firstUserIdx = nonSystem.findIndex((m) => m.role === "user");
    if (firstUserIdx >= 0) {
      const u = nonSystem[firstUserIdx];
      if (typeof u.content === "string") {
        nonSystem[firstUserIdx] = { role: "user", content: `${mergedSystem}\n\n${u.content}`.trim() };
      } else if (Array.isArray(u.content)) {
        const parts = u.content.map((p) => ({ ...p }));
        const tIdx = parts.findIndex((p) => p && p.type === "text");
        if (tIdx >= 0) {
          parts[tIdx].text = `${mergedSystem}\n\n${parts[tIdx].text || ""}`.trim();
        } else {
          parts.unshift({ type: "text", text: mergedSystem });
        }
        nonSystem[firstUserIdx] = { role: "user", content: parts };
      }
      return nonSystem;
    }
  }

  // Standard WebLLM models: strictly ONE { role: "system" } at index 0 (never triggers SystemMessageOrderError!)
  return [{ role: "system", content: mergedSystem }, ...nonSystem];
}

let lastAssistantReplyText = "";

function pwNormalizeCompareText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function pwIsRepeatedAssistantReply(candidate, prevReply, recentTurns = []) {
  const candNorm = pwNormalizeCompareText(candidate);
  if (candNorm.length < 36) return false;
  const comparisons = [];
  if (prevReply) comparisons.push(prevReply);
  if (Array.isArray(recentTurns)) {
    for (const t of recentTurns) {
      if (t && t.role === "assistant" && t.content) comparisons.push(t.content);
    }
  }
  const candWords = new Set(candNorm.split(" ").filter((w) => w.length > 2));
  for (const prev of comparisons) {
    const prevNorm = pwNormalizeCompareText(prev);
    if (prevNorm.length < 36) continue;
    if (candNorm === prevNorm) return true;
    const minLen = Math.min(candNorm.length, prevNorm.length);
    if (minLen >= 60 && candNorm.slice(0, minLen) === prevNorm.slice(0, minLen)) return true;
    const prevWords = new Set(prevNorm.split(" ").filter((w) => w.length > 2));
    if (candWords.size >= 8 && prevWords.size >= 8) {
      let overlap = 0;
      for (const w of candWords) if (prevWords.has(w)) overlap++;
      if (overlap / Math.max(candWords.size, prevWords.size) >= 0.72) return true;
    }
  }
  return false;
}

function pwLooksDegenerateVisionCutoff(text, userPlainPrompt, finishReason = null) {
  const s = String(text || "").trim();
  if (!s) return true;
  // Detect degenerate ellipsis collapse (".....", "...suggesting that in...", or unfinished mid-clause cutoff)
  if (/\.{4,}\s*$/.test(s)) return true;
  if (s.length <= 360 && /(\.{3,}|…)\s*$/.test(s) && String(userPlainPrompt || "").length > 6) return true;
  if (s.length < 30 && String(userPlainPrompt || "").length > 20) return true;
  if (finishReason === "length" && s.length < 320) return true;
  return false;
}

async function runAsk(id, promptText, sharedContext = "", recentTurns = [], isRecoveryRetry = false, explicitModelKey = null) {
  if (!enabled) {
    post({
      kind: "reply",
      id,
      prompt: promptText || null,
      text: "⚠️ AI is not enabled yet. Click Enable to download and start the model first.",
      error: true,
    });
    return;
  }

  // Strictly enforce explicit requested modelKey so a previously loaded model (like Phi 3.5 Vision)
  // can NEVER silently answer when the user selected/loaded a different model!
  if (explicitModelKey && HIGHER_MODELS[explicitModelKey] && activeModelKey !== explicitModelKey) {
    epoch++;
    await unloadCurrentEngine();
    activeModelKey = explicitModelKey;
  }

  const chosenKey = (explicitModelKey && HIGHER_MODELS[explicitModelKey]) ? explicitModelKey : (activeModelKey || HIGHER_DEFAULT_KEY);
  const entry = HIGHER_MODELS[chosenKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];

  try {
    generating = true;
    phase = ready ? "prefill" : "loading";
    post({
      kind: "stream",
      id,
      modelKey: chosenKey,
      modelLabel: entry.label,
      phase,
      text: "",
    });

    const engine = await startEngineLoad(chosenKey);
    phase = "prefill";
    post({
      kind: "stream",
      id,
      modelKey: chosenKey,
      modelLabel: entry.label,
      phase: "prefill",
      text: "",
    });

    try {
      if (typeof engine.resetChat === "function") {
        await engine.resetChat();
      }
    } catch (_) {}

    const isVisionModel = entry.role === "Vision" || /vision/i.test(entry.id || "");
    const isMultimodalPrompt = Array.isArray(promptText);
    const messages = pwSanitizeMessagesForWebLLM(
      buildOvermindMessages(promptText, entry, {
        sharedContext: isMultimodalPrompt ? "" : sharedContext,
        recentTurns: isMultimodalPrompt ? [] : recentTurns,
      }),
      isVisionModel
    );
    const isReasoningModel = /Qwen3|DeepSeek-R1/i.test(entry.id || "");
    // Phi-3.5-vision (_cs4k wasm) uses ~2,557 tokens for a 16-tile HD image out of 4,096 total context,
    // leaving ~1,450 output tokens; capping multimodal max_tokens at 1400 keeps generation well inside budget.
    const maxTokens = isVisionModel
      ? (isMultimodalPrompt ? 1400 : 2048)
      : isReasoningModel
        ? 6144
        : ((entry.vramMinMB || 0) < 2500 ? 2048 : HIGHER_MAX_TOKENS);

    // Phi-3.5-vision native MLC config uses repetition_penalty: 1.0 (1.1 triggers ellipsis "..." cutoffs!)
    const completionParams = isVisionModel
      ? {
          messages,
          max_tokens: maxTokens,
          temperature: isMultimodalPrompt ? 0.25 : 0.68,
          top_p: isMultimodalPrompt ? 0.9 : 0.92,
          repetition_penalty: 1.0,
          presence_penalty: isMultimodalPrompt ? 0.1 : 0.25,
          frequency_penalty: isMultimodalPrompt ? 0.1 : 0.25,
          stream: true,
        }
      : {
          messages,
          max_tokens: maxTokens,
          temperature: 0.6,
          top_p: 0.9,
          repetition_penalty: 1.1,
          stream: true,
        };

    const asyncChunks = await engine.chat.completions.create(completionParams);

    let fullText = "";
    let lastEmitAt = 0;
    let finishReason = null;
    phase = "generating";

    for await (const chunk of asyncChunks) {
      const choice0 = chunk?.choices?.[0];
      if (choice0?.finish_reason) finishReason = choice0.finish_reason;
      const delta = choice0?.delta?.content || "";
      if (delta) {
        fullText += delta;
        const now = Date.now();
        if (now - lastEmitAt >= 120) {
          lastEmitAt = now;
          post({
            kind: "stream",
            id,
            modelKey: chosenKey,
            modelLabel: entry.label,
            phase: "generating",
            text: pwNormalizeThinkText(fullText),
          });
        }
      }
    }

    // Anti-Repeat & Anti-Cutoff Recovery: if any text chat repeats the previous reply verbatim
    // OR Phi-3.5 Vision cuts off early with "..." / ".....", reset KV cache and regenerate fresh
    // with ZERO old history so it can NEVER get trapped in a repeating cutoff loop!
    const plainUserQ = extractPromptText(promptText);
    const repeatedPrev = !isMultimodalPrompt && pwIsRepeatedAssistantReply(fullText, lastAssistantReplyText, recentTurns);
    const hitVisionCutoff = isVisionModel && !isMultimodalPrompt && pwLooksDegenerateVisionCutoff(fullText, plainUserQ, finishReason);
    if (repeatedPrev || hitVisionCutoff) {
      try {
        if (typeof engine.resetChat === "function") await engine.resetChat();
        const retryMsg = repeatedPrev
          ? `The user just said: "${plainUserQ}"\n\nReply directly to this new message in fresh, natural wording. Do not repeat any previous apology or answer, and finish every sentence completely.`
          : `${plainUserQ}\n\nWrite a complete, clear response in full sentences without trailing ellipses.`;
        const retryChunks = await engine.chat.completions.create({
          messages: [{ role: "user", content: retryMsg }],
          max_tokens: 1536,
          temperature: 0.75,
          top_p: 0.92,
          repetition_penalty: 1.0,
          presence_penalty: 0.45,
          frequency_penalty: 0.45,
          stream: true,
        });
        let retryText = "";
        for await (const chunk of retryChunks) {
          const delta = chunk?.choices?.[0]?.delta?.content || "";
          if (delta) {
            retryText += delta;
            const now = Date.now();
            if (now - lastEmitAt >= 120) {
              lastEmitAt = now;
              post({
                kind: "stream",
                id,
                modelKey: chosenKey,
                modelLabel: entry.label,
                phase: "generating",
                text: pwNormalizeThinkText(retryText),
              });
            }
          }
        }
        const retryTrim = retryText.trim();
        if (
          retryTrim &&
          !pwIsRepeatedAssistantReply(retryTrim, lastAssistantReplyText, recentTurns) &&
          (repeatedPrev || retryTrim.length > fullText.trim().length)
        ) {
          fullText = retryTrim;
        }
      } catch (retryErr) {
        console.warn("[PBHigherAIWorker] Repeat/cutoff recovery retry failed:", retryErr);
      }
    }

    if (isVisionModel && isMultimodalPrompt && finishReason === "length" && fullText.trim().length > 40) {
      fullText = `${fullText.trim()}\n\n*(Reached Phi-3.5 Vision's 4K context limit — use 🔍 Zoom / Crop on the image preview to zoom into the next section for full detail.)*`;
    }

    const split = pwSplitThink(fullText);
    const hasThinkTag = split.hasThink;
    const spokenPart = hasThinkTag ? split.answer.trim() : fullText.trim();

    if (hasThinkTag && !spokenPart) {
      const thinkTail = split.think.trim().slice(-1600);
      fullText = "<think>\n" + split.think.trim() + "\n</think>\n\n";
      post({
        kind: "stream",
        id,
        modelKey: chosenKey,
        modelLabel: entry.label,
        phase: "generating",
        text: pwNormalizeThinkText(fullText),
      });

      try {
        if (typeof engine.resetChat === "function") {
          await engine.resetChat();
        }
        const followUpUserMsg = messages.length > 1 ? messages[1] : messages[0];
        const followUpUserText = extractPromptText(followUpUserMsg?.content) || "Answer the user's previous request.";
        const followUpMessages = messages[0]?.role === "system"
          ? [
              messages[0],
              {
                role: "user",
                content: `${followUpUserText}\n\n[Your completed internal reasoning notes: ${thinkTail}]\nNow write your complete, direct spoken response to the user (no more reasoning, just the final answer):`,
              },
            ]
          : [
              {
                role: "user",
                content: `${followUpUserText}\n\n[Your completed internal reasoning notes: ${thinkTail}]\nNow write your complete, direct spoken response to the user (no more reasoning, just the final answer):`,
              },
            ];
        const followUpChunks = await engine.chat.completions.create({
          messages: followUpMessages,
          max_tokens: 2048,
          temperature: 0.6,
          top_p: 0.9,
          repetition_penalty: 1.1,
          extra_body: { enable_thinking: false },
          stream: true,
        });
        let followUpText = "";
        for await (const chunk of followUpChunks) {
          const delta = chunk?.choices?.[0]?.delta?.content || "";
          if (delta) {
            followUpText += delta;
            const cleanedFollowUp = followUpText.replace(/^\s*<think>\s*<\/think>\s*/i, "");
            const now = Date.now();
            if (now - lastEmitAt >= 120) {
              lastEmitAt = now;
              post({
                kind: "stream",
                id,
                modelKey: chosenKey,
                modelLabel: entry.label,
                phase: "generating",
                text: pwNormalizeThinkText(fullText + cleanedFollowUp),
              });
            }
          }
        }
        const finalFollowUp = followUpText.replace(/^\s*<think>\s*<\/think>\s*/i, "").trim();
        if (finalFollowUp) {
          fullText += finalFollowUp;
        }
      } catch (followErr) {
        console.warn("[PBHigherAIWorker] Follow-up spoken pass failed:", followErr);
      }
    }

    generating = false;
    phase = "ready";

    // Strip any accidental echoed speaker header (e.g. "🤖 Llama 2 13B (...):" copied from prior chat turns)
    const stripEchoedModelHeader = (s) =>
      String(s || "")
        .replace(/^\s*(?:🤖|🧠)\s*(?:[A-Za-z0-9][A-Za-z0-9 ._\-•·()/]{2,72}):\s*(?:\n+|\s+)/, "")
        .trim();

    const clean = stripEchoedModelHeader(pwNormalizeThinkText(fullText)).trim();
    if (clean) {
      if (!isMultimodalPrompt) {
        lastAssistantReplyText = clean;
      }
      post({
        kind: "vram_promote",
        loadedModelVramMB: entry.vramMinMB,
        modelId: entry.id,
        gpuInfo,
        verifiedInferenceTurn: true,
      });
    }
    const safePromptSummary = Array.isArray(promptText)
      ? (extractPromptText(promptText) || "[Vision Image Prompt]")
      : (promptText || null);
    const finalText = clean || "⚠️ Model finished without output tokens — please try sending again.";
    post({
      kind: "reply",
      id,
      prompt: safePromptSummary,
      text: finalText,
      modelKey: chosenKey,
      modelLabel: entry.label,
      error: !clean,
    });
  } catch (err) {
    generating = false;
    const errMsg = err && err.message ? err.message : String(err);
    const isGpuErr = isGpuBufferOrDeviceError(errMsg);
    const isBufferMapErr = /mapAsync|GPUBuffer|unmapped|mapping/i.test(errMsg);
    if (isGpuErr) {
      await unloadCurrentEngine();
      // Auto-recover transparently once when Chrome WebGPU unmaps a GPUBuffer mid-decode so the session never dies!
      if (isBufferMapErr && !isRecoveryRetry && enabled && !userDisabled) {
        try {
          post({
            kind: "stream",
            id,
            modelKey: chosenKey,
            modelLabel: entry.label,
            phase: "loading",
            text: "🔄 WebGPU buffer reset detected — recovering model from local cache and retrying automatically…",
          });
          await new Promise((r) => setTimeout(r, 250));
          return await runAsk(id, promptText, "", [], true);
        } catch (retryErr) {
          console.warn("[PBHigherAIWorker] GPUBuffer auto-recovery failed:", retryErr);
        }
      }
    }
    phase = ready ? "ready" : "error";
    const safePromptSummary = Array.isArray(promptText)
      ? (extractPromptText(promptText) || "[Vision Image Prompt]")
      : (promptText || null);
    post({
      kind: "reply",
      id,
      prompt: safePromptSummary,
      text: "⚠️ AI Overmind could not answer: " + errMsg,
      error: true,
    });
  }
}

// ============================================================================
//  Multi-Turn Agent & Tool-Calling Completion Handler (bindTools / DeepAgents)
// ============================================================================

async function runChatCompletion(payload) {
  if (!enabled || userDisabled) {
    throw new Error("Higher AI is turned Off. Turn Higher AI On or select a model before running WebLLM agent tool calls.");
  }

  const chosenKey = payload.modelKey && HIGHER_MODELS[payload.modelKey]
    ? payload.modelKey
    : (activeModelKey || HIGHER_DEFAULT_KEY);
  const entry = HIGHER_MODELS[chosenKey] || HIGHER_MODELS[HIGHER_DEFAULT_KEY];
  const tools = pwNormalizeTools(
    Array.isArray(payload.tools) && payload.tools.length > 0 ? payload.tools : registeredTools
  );
  const toolChoice = payload.tool_choice || (tools.length > 0 ? "auto" : undefined);
  const rawMessages = Array.isArray(payload.messages) ? payload.messages : [];
  const streamId = payload.streamId || null;

  try {
    generating = true;
    phase = ready ? "prefill" : "loading";

    const engine = await startEngineLoad(chosenKey);
    phase = "prefill";

    try {
      if (typeof engine.resetChat === "function") {
        await engine.resetChat();
      }
    } catch (_) {}

    const isVisionModel = entry.role === "Vision" || /vision/i.test(entry.id || "");
    const isReasoningModel = /Qwen3|DeepSeek-R1/i.test(entry.id || "");
    const maxTokens = payload.max_tokens || (isVisionModel ? 2048 : (isReasoningModel ? 6144 : HIGHER_MAX_TOKENS));
    const temperature = typeof payload.temperature === "number" ? payload.temperature : (isVisionModel ? 0.45 : 0.2);
    const stop = Array.isArray(payload.stop) ? payload.stop : undefined;
    const sanitizedNativeMessages = pwSanitizeMessagesForWebLLM(rawMessages, isVisionModel);

    let rawContent = "";
    let nativeToolCalls = [];
    let usedNativeTools = false;
    let usage = null;

    // 1. Attempt native WebLLM tool calling (skip native mode on VLM models that don't have function templates)
    if (!isVisionModel && tools.length > 0 && toolChoice !== "none") {
      try {
        phase = "generating";
        const nativeRes = await engine.chat.completions.create({
          messages: sanitizedNativeMessages,
          tools,
          tool_choice: toolChoice,
          max_tokens: maxTokens,
          temperature,
          top_p: 0.9,
          stop,
          stream: false,
        });
        const choice = nativeRes?.choices?.[0];
        rawContent = choice?.message?.content || "";
        nativeToolCalls = pwNormalizeNativeToolCalls(choice?.message?.tool_calls);
        usage = nativeRes?.usage || null;
        usedNativeTools = true;
      } catch (nativeErr) {
        console.info("[PBHigherAIWorker] Falling back to XML/JSON tool protocol:", nativeErr?.message || nativeErr);
        usedNativeTools = false;
      }
    }

    // 2. Standard completion OR Prompt-Protocol fallback for models without native tool templates
    if (!usedNativeTools) {
      // Avoid double-injecting a conflicting <tool_call> prompt when PBHigherChatModel already included its compact tool spec
      const alreadyHasToolSpec = rawMessages.some(
        (m) => typeof m?.content === "string" && /You have access to tools\.[\s\S]*Available tools:/i.test(m.content)
      );
      const convertedFallback =
        tools.length > 0 && toolChoice !== "none" && !alreadyHasToolSpec
          ? pwConvertMessagesForFallback(rawMessages, tools, toolChoice)
          : rawMessages;
      const effectiveMessages = pwSanitizeMessagesForWebLLM(convertedFallback, isVisionModel);

      phase = "generating";
      const chatParams = isVisionModel
        ? {
            messages: effectiveMessages,
            max_tokens: maxTokens,
            temperature,
            top_p: 0.92,
            repetition_penalty: 1.0,
            presence_penalty: 0.15,
            frequency_penalty: 0.15,
            stop,
            stream: true,
          }
        : {
            messages: effectiveMessages,
            max_tokens: maxTokens,
            temperature,
            top_p: 0.9,
            repetition_penalty: 1.05,
            stop,
            stream: true,
          };
      const asyncChunks = await engine.chat.completions.create(chatParams);

      let lastEmitAt = 0;
      for await (const chunk of asyncChunks) {
        const delta = chunk?.choices?.[0]?.delta?.content || "";
        if (delta) {
          rawContent += delta;
          if (streamId) {
            const now = Date.now();
            if (now - lastEmitAt >= 100) {
              lastEmitAt = now;
              post({
                kind: "chat_stream",
                streamId,
                delta,
                text: pwNormalizeThinkText(rawContent),
              });
            }
          }
        }
        if (chunk?.usage) usage = chunk.usage;
      }
    }

    // 3. Separate <think> block from spoken/tool output
    const split = pwSplitThink(rawContent);
    const spokenRaw = split.hasThink ? split.answer : rawContent;

    let finalToolCalls = nativeToolCalls;
    let finalContent = spokenRaw.trim();

    if (finalToolCalls.length === 0 && tools.length > 0 && toolChoice !== "none") {
      const extracted = pwParseToolCallsFromText(spokenRaw, tools);
      finalToolCalls = extracted.toolCalls;
      finalContent = extracted.cleanContent;
    }

    generating = false;
    phase = "ready";

    return {
      ok: true,
      modelKey: chosenKey,
      modelLabel: entry.label,
      message: {
        role: "assistant",
        content: finalContent,
        tool_calls: finalToolCalls.length > 0 ? finalToolCalls : undefined,
      },
      think: split.hasThink ? split.think.trim() : "",
      finish_reason: finalToolCalls.length > 0 ? "tool_calls" : "stop",
      usage,
    };
  } catch (err) {
    generating = false;
    const errMsg = err && err.message ? err.message : String(err);
    if (isGpuBufferOrDeviceError(errMsg)) {
      await unloadCurrentEngine();
    }
    phase = ready ? "ready" : "error";
    throw err;
  }
}

// ============================================================================
//  RPC Message Router
// ============================================================================

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || !msg.op) return;
  const reqId = msg.reqId;

  try {
    if (msg.op === "hydrate") {
      if (msg.verifiedRecord && typeof msg.verifiedRecord === "object") {
        verifiedVramRecord = msg.verifiedRecord;
      }
      const force = Boolean(msg.force);
      // Always honor explicit userDisabled=true from persistent storage so Off state can never be undone
      if (msg.userDisabled === true && msg.enabled === false) {
        epoch++;
        enabled = false;
        userDisabled = true;
        lastProgress = null;
        errorText = null;
        phase = "idle";
        if (msg.modelKey && HIGHER_MODELS[msg.modelKey]) {
          activeModelKey = msg.modelKey;
        }
        await unloadCurrentEngine();
      } else if (force || !hydratedOnce) {
        if (typeof msg.enabled === "boolean") enabled = msg.enabled;
        if (typeof msg.userDisabled === "boolean") userDisabled = msg.userDisabled;
        if (msg.modelKey && HIGHER_MODELS[msg.modelKey]) {
          activeModelKey = msg.modelKey;
        }
      } else if (msg.modelKey && HIGHER_MODELS[msg.modelKey] && !activeModelKey) {
        activeModelKey = msg.modelKey;
      }
      hydratedOnce = true;
      const snap = await getStatusSnapshot(false);
      post({ kind: "rpc", reqId, data: snap });
      return;
    }

    if (msg.op === "select") {
      const pickedKey = msg.modelKey;
      if (pickedKey && HIGHER_MODELS[pickedKey]) {
        // Remember user's chosen model without starting any download or overturning an active load
        if (!loading && !ready) {
          activeModelKey = pickedKey;
        }
      }
      const snap = await getStatusSnapshot(false);
      post({ kind: "rpc", reqId, data: snap });
      return;
    }

    if (msg.op === "status") {
      if (msg.verifiedRecord && typeof msg.verifiedRecord === "object") {
        verifiedVramRecord = msg.verifiedRecord;
      }
      const gpu = await ensureGPU(Boolean(msg.refreshGpu));
      gpuInfo = gpu;
      const snap = await getStatusSnapshot(Boolean(msg.autoResume));
      post({ kind: "rpc", reqId, data: snap });
      return;
    }

    if (msg.op === "enable") {
      if (msg.verifiedRecord && typeof msg.verifiedRecord === "object") {
        verifiedVramRecord = msg.verifiedRecord;
      }
      const gpu = await ensureGPU(Boolean(msg.refreshGpu));
      // Honor explicit msg.modelKey first, then user's saved activeModelKey, NEVER overturning it with recommendedKey!
      const preferred =
        (msg.modelKey && HIGHER_MODELS[msg.modelKey])
          ? msg.modelKey
          : (activeModelKey && HIGHER_MODELS[activeModelKey] ? activeModelKey : null);
      const targetKey = pickModelForGPU(gpu, preferred);
      const changed = (activeModelKey && activeModelKey !== targetKey) || (loadingModelKey && loadingModelKey !== targetKey);
      if (changed) {
        epoch++;
        await unloadCurrentEngine();
        lastProgress = null;
        errorText = null;
      }
      activeModelKey = targetKey;
      enabled = true;
      userDisabled = false;
      startEngineLoad(targetKey).catch((err) => {
        console.error("[PBHigherAIWorker] Pre-load failed:", err);
      });
      const entry = HIGHER_MODELS[targetKey];
      post({
        kind: "rpc",
        reqId,
        data: {
          ok: true,
          gpuInfo: gpu,
          modelKey: targetKey,
          modelLabel: entry.label,
          ready,
          loading,
          lastProgress,
        },
      });
      return;
    }

    if (msg.op === "switch") {
      const newKey = msg.modelKey;
      if (!newKey || !HIGHER_MODELS[newKey]) {
        post({ kind: "rpc", reqId, data: { ok: false, error: "Unknown model: " + newKey } });
        return;
      }
      // If the exact requested model is already ready or loading, don't tear it down unnecessarily
      if (enabled && !userDisabled && activeModelKey === newKey && (ready || (loading && loadingModelKey === newKey))) {
        const entry = HIGHER_MODELS[newKey];
        post({
          kind: "rpc",
          reqId,
          data: {
            ok: true,
            modelKey: newKey,
            modelLabel: entry.label,
            ready,
            loading,
          },
        });
        return;
      }
      epoch++;
      await unloadCurrentEngine();
      lastProgress = null;
      errorText = null;
      activeModelKey = newKey;
      enabled = true;
      userDisabled = false;
      const entry = HIGHER_MODELS[newKey];
      startEngineLoad(newKey).catch((err) => {
        console.error("[PBHigherAIWorker] Switch pre-load failed:", err);
      });
      post({
        kind: "rpc",
        reqId,
        data: {
          ok: true,
          modelKey: newKey,
          modelLabel: entry.label,
        },
      });
      return;
    }

    if (msg.op === "disable") {
      epoch++;
      enabled = false;
      userDisabled = true;
      lastProgress = null;
      errorText = null;
      phase = "idle";
      await unloadCurrentEngine();
      const entry = activeModelKey && HIGHER_MODELS[activeModelKey] ? HIGHER_MODELS[activeModelKey] : null;
      broadcastProgress({
        stage: "disabled",
        epoch,
        modelKey: activeModelKey,
        modelLabel: entry ? entry.label : null,
        progress: 0,
        text: "AI disabled by user.",
      });
      post({ kind: "rpc", reqId, data: { ok: true, enabled: false, userDisabled: true, modelKey: activeModelKey } });
      return;
    }

    if (msg.op === "registerTools") {
      registeredTools = pwNormalizeTools(msg.tools || []);
      post({
        kind: "rpc",
        reqId,
        data: { ok: true, count: registeredTools.length },
      });
      return;
    }

    if (msg.op === "register_models") {
      post({
        kind: "rpc",
        reqId,
        data: {
          ok: true,
          nanoCount: Array.isArray(msg.nano) ? msg.nano.length : 0,
          webllmCount: Object.keys(HIGHER_MODELS).length,
          activeModelKey,
        },
      });
      return;
    }

    if (msg.op === "interrupt") {
      try {
        if (activeEngine && typeof activeEngine.interruptGenerate === "function") {
          activeEngine.interruptGenerate();
        }
      } catch (_) {}
      post({ kind: "rpc", reqId, data: { ok: true } });
      return;
    }

    if (msg.op === "ask") {
      const promptId = msg.promptId;
      const promptText = msg.prompt;
      const explicitKey = msg.modelKey && HIGHER_MODELS[msg.modelKey] ? msg.modelKey : null;
      const sharedContext = typeof msg.sharedContext === "string" ? msg.sharedContext : "";
      const recentTurns = Array.isArray(msg.recentTurns) ? msg.recentTurns : [];
      const run = queue.then(() => runAsk(promptId, promptText, sharedContext, recentTurns, false, explicitKey));
      queue = run.catch(() => {});
      post({ kind: "rpc", reqId, data: { ok: true, id: promptId } });
      return;
    }

    if (msg.op === "chat") {
      const run = queue.then(() => runChatCompletion(msg));
      queue = run.catch(() => {});
      const result = await run;
      post({ kind: "rpc", reqId, data: result });
      return;
    }
  } catch (err) {
    post({
      kind: "rpc",
      reqId,
      data: { ok: false, error: err && err.message ? err.message : String(err) },
    });
  }
};

