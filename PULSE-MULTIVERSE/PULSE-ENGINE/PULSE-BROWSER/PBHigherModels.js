// ============================================================================
//  PBHigherModels.js — Shared WebLLM Model Registry, GPU Detection & Prompts
//  Used by both PBCompanion.js (Service Worker) and PBHigherAIWorker.js
// ============================================================================
import { prebuiltAppConfig } from "./OvermindPrimes.js";

export const ROLE_DESCRIPTIONS = {
  "Nano-Safe":    "Ultra-light footprint built to run alongside Gemini Nano on 2GB GPUs without crashing.",
  "Fast Chat":    "Snappy everyday Q&A, quick summaries, and instant replies with low memory cost.",
  "Ultra-Fast":   "Near-instant token speeds for short answers, routing, and rapid back-and-forth.",
  "Balanced":     "Sweet spot of speed and intelligence for daily writing, summaries, and light coding.",
  "All-Rounder":  "Strong general intelligence across analysis, brainstorming, and multi-step instructions.",
  "Coding":       "Specialized in writing, debugging, and explaining code across major languages.",
  "Hybrid Think": "Switches between fast replies and deeper step-by-step reasoning for tough questions.",
  "Flagship":     "Maximum Qwen quality in the browser for complex writing, logic, and synthesis.",
  "Reasoning":    "Thinks step-by-step through logic puzzles, math, and multi-step problems before answering.",
  "Deep Logic":   "Heavy chain-of-thought deduction built for tough analytical and structured tasks.",
  "Math":         "Tuned for equations, quantitative word problems, and formal step-by-step proofs.",
  "Writing":      "Natural, expressive prose ideal for drafting articles, explanations, and creative text.",
  "General":      "Versatile instruction-following model suited for everyday questions and tasks.",
  "F32 Precise":  "Full 32-bit float precision for GPUs without FP16 support or high-accuracy math.",
  "Legacy Heavy": "Older 13B architecture requiring large VRAM; useful for comparing model generations.",
  "Vision":    "Our PulseWorld Multimodal Phi Vision model capable of understanding images alongside text. ReVision ;) Using its Image-Design Tech, to Recreate via Reverse Analysis, True Expression! — Inspired by Pythagoras (500 B.C.)",
  "Workstation":  "Massive 70B workstation class requiring 48GB–64GB+ VRAM or Unified Memory.",
};

export const HIGHER_MODELS = {
  // Qwen (default family) — smallest to largest
  "qwen-0.5b":     { id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",        role: "Nano-Safe",    label: "Qwen 2.5 0.5B (Nano-Safe • Ultra-Light)",    vramMinMB: 512,   group: "featured" },
  "qwen-1.5b":     { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",        role: "Fast Chat",    label: "Qwen 2.5 1.5B (Fast Chat • Light)",          vramMinMB: 1200,  group: "featured" },
  "qwen-3b":       { id: "Qwen2.5-3B-Instruct-q4f16_1-MLC",          role: "Balanced",     label: "Qwen 2.5 3B (Balanced • Standard)",          vramMinMB: 2500,  group: "featured" },
  "qwen-7b":       { id: "Qwen2.5-7B-Instruct-q4f16_1-MLC",          role: "All-Rounder",  label: "Qwen 2.5 7B (All-Rounder • High RAM)",       vramMinMB: 4500,  group: "featured" },
  "qwen-coder-7b": { id: "Qwen2.5-Coder-7B-Instruct-q4f16_1-MLC",    role: "Coding",       label: "Qwen 2.5 Coder 7B (Coding • High RAM)",      vramMinMB: 5107,  group: "featured" },
  "qwen3-8b":      { id: "Qwen3-8B-q4f16_1-MLC",                     role: "Hybrid Think", label: "Qwen 3 8B (Hybrid Think • High RAM)",        vramMinMB: 5696,  group: "featured" },
  "qwen3.5-9b":    { id: "Qwen3.5-9B-q4f16_1-MLC",                   role: "Flagship",     label: "Qwen 3.5 9B (Flagship • High RAM)",          vramMinMB: 6433,  group: "featured" },
  // DeepSeek / Gemma / Llama — standard to heavy decision tiers
  "deepseek-7b":   { id: "DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC",  role: "Reasoning",    label: "DeepSeek-R1 Qwen 7B (Reasoning • High RAM)", vramMinMB: 4500,  group: "featured" },
  "deepseek-8b":   { id: "DeepSeek-R1-Distill-Llama-8B-q4f16_1-MLC", role: "Deep Logic",   label: "DeepSeek-R1 Llama 8B (Deep Logic • High RAM)", vramMinMB: 5001, group: "featured" },
  "gemma-9b":      { id: "gemma-2-9b-it-q4f16_1-MLC",                role: "Writing",      label: "Gemma 2 9B (Writing • High RAM)",            vramMinMB: 6422,  group: "featured" },
  "llama-1b":      { id: "Llama-3.2-1B-Instruct-q4f16_1-MLC",        role: "Ultra-Fast",   label: "Llama 3.2 1B (Ultra-Fast • Light)",          vramMinMB: 1000,  group: "featured" },
  "llama-3b":      { id: "Llama-3.2-3B-Instruct-q4f16_1-MLC",        role: "General",      label: "Llama 3.2 3B (General • Standard)",          vramMinMB: 2500,  group: "featured" },
  "llama-8b":      { id: "Llama-3.1-8B-Instruct-q4f32_1-MLC",        role: "F32 Precise",  label: "Llama 3.1 8B (F32 Precise • High RAM)",      vramMinMB: 5000,  group: "featured" },
  "llama-13b":     { id: "Llama-2-13b-chat-hf-q4f16_1-MLC",          role: "Legacy Heavy", label: "Llama 2 13B (Legacy Heavy • Very High RAM)", vramMinMB: 11814, group: "featured" },
  "llama-70b":     { id: "Llama-3.1-70B-Instruct-q3f16_1-MLC",       role: "Workstation",  label: "Llama 3.1 70B (Workstation • Extreme RAM)",  vramMinMB: 31153, group: "featured" },
  "phi-3.5-vision":{ id: "Phi-3.5-vision-instruct-q4f16_1-MLC",      role: "Vision",       label: "Phi 3.5 Vision (PW Reverse-Vision • High RAM)",         vramMinMB: 3952,  group: "featured" },
};

const VERIFIED_VRAM_STORAGE_KEY = "pulse_verified_vram_mb_v1";

function getAdapterOptions() {
  const isWindows =
    (typeof navigator !== "undefined" &&
      navigator.userAgentData?.platform === "Windows") ||
    (typeof navigator !== "undefined" && /Windows/i.test(navigator.userAgent));
  return isWindows ? {} : { powerPreference: "high-performance" };
}

function inferModelRole(modelId, vramMinMB) {
  if (/vision|vl/i.test(modelId)) return "Vision";
  if (/coder|codellama|starcoder/i.test(modelId)) return "Coding";
  if (/deepseek-r1|qwq|reason/i.test(modelId)) return "Reasoning";
  if (/math/i.test(modelId)) return "Math";
  if (/gemma/i.test(modelId)) return "Writing";
  if (vramMinMB >= 20000) return "Workstation";
  if (vramMinMB <= 1000) return "Ultra-Fast";
  if (vramMinMB <= 2600) return "Balanced";
  return "General";
}

export const REVERSE_VISION_SVG_PROMPT = `You are PulseWorld's Reverse-Vision Vector Artist.
Analyze the visual traits, proportions, and colors in the reference image (or user description).
Reconstruct a stylized, slightly remixed cartoon identity avatar as a single valid, self-contained <svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"> element.

Rules:
1. Output ONLY raw <svg>...</svg> markup—no markdown fences, no commentary.
2. Layer clean vector primitives (<defs> gradients, <circle>, <path>, <polygon>) for background aura, shoulders, face contour, eyes/visor, hair/helmet, and cyber accents.
3. Keep total SVG size concise (under 35 elements) so it renders cleanly and fast.`;

export const VISION_ANALYSIS_PROMPT = `You are PulseWorld's Phi-3.5 Vision Analyst, running locally via WebGPU inside PulseBrowser OS.
Carefully inspect the attached image and answer the user's request accurately and thoroughly.
When reading receipts, documents, or screenshots, transcribe items, prices, totals, dates, and key text cleanly in structured markdown.`;

(function registerAllWebLLMModels() {
  const curatedIds = new Set(Object.values(HIGHER_MODELS).map((m) => m.id));
  const list =
    prebuiltAppConfig && Array.isArray(prebuiltAppConfig.model_list)
      ? prebuiltAppConfig.model_list
      : [];

  for (const m of list) {
    if (!m || !m.model_id) continue;
    if (m.model_type === 1 || /embed/i.test(m.model_id)) continue;
    if (curatedIds.has(m.model_id)) continue;

    const vramMinMB = Math.round(m.vram_required_MB || 2000);
    const shortName = m.model_id.replace(/-MLC$/, "");
    const role = inferModelRole(m.model_id, vramMinMB);

    let ramTag = "";
    if (vramMinMB >= 20000) {
      ramTag = " • Extreme RAM";
    } else if (vramMinMB >= 4000) {
      ramTag = " • High RAM";
    }

    HIGHER_MODELS[m.model_id] = {
      id: m.model_id,
      role,
      label: `${shortName} (${role}${ramTag})`,
      vramMinMB,
      lowResource: Boolean(m.low_resource_required),
      group: "all",
    };
  }

  for (const key of Object.keys(HIGHER_MODELS)) {
    const entry = HIGHER_MODELS[key];
    const vram = entry.vramMinMB || 0;
    const role = entry.role || inferModelRole(entry.id, vram);
    entry.role = role;
    entry.why = ROLE_DESCRIPTIONS[role] || ROLE_DESCRIPTIONS["General"];
    entry.highRam = vram >= 4000;
    entry.extremeRam = vram >= 20000;

    // Auto-assign the Reverse-Vision SVG prompt to Phi-3.5 Vision and all Vision models
    if (role === "Vision" || /vision/i.test(entry.id)) {
      entry.systemPrompt = REVERSE_VISION_SVG_PROMPT;
    }
  }
})();


export const HIGHER_DEFAULT_KEY = "qwen-1.5b";
export const HIGHER_FALLBACK_KEY = "qwen-0.5b";
export const HIGHER_MAX_TOKENS = 4096;

const PREBUILT_MODEL_ID_SET = new Set(
  (prebuiltAppConfig && Array.isArray(prebuiltAppConfig.model_list)
    ? prebuiltAppConfig.model_list
    : []
  )
    .map((m) => m && m.model_id)
    .filter(Boolean)
);

export function getF32FallbackModelId(modelId) {
  if (!modelId || typeof modelId !== "string") return null;
  const candidates = [
    modelId.replace("-q4f16_1-", "-q4f32_1-"),
    modelId.replace("-q4f16_0-", "-q4f32_1-"),
    modelId.replace("-q0f16-", "-q0f32-"),
    modelId.replace("-q3f16_1-", "-q3f32_1-"),
  ];
  for (const cand of candidates) {
    if (cand !== modelId && PREBUILT_MODEL_ID_SET.has(cand)) {
      return cand;
    }
  }
  return null;
}

// Safe, bounded VRAM probe (OPT-IN ONLY — never auto-run on startup/enable).
// Touches only each newly allocated chunk (O(N), not O(N^2)) with a strict timeout
// and device.lost guard so Windows D3D12 TDR / DXGI_ERROR_DEVICE_REMOVED never triggers.
export async function probeUsableVRAM({
  maxProbeGB = 4,
  chunkMB = 128,
  spikeFactor = 3.5,
  timeoutMs = 1500,
  adapter = null,
} = {}) {
  if (typeof navigator === "undefined" || !navigator.gpu) {
    throw new Error("WebGPU is not supported in this browser.");
  }

  const activeAdapter =
    adapter || (await navigator.gpu.requestAdapter(getAdapterOptions()));
  if (!activeAdapter) {
    throw new Error("No WebGPU adapter found.");
  }

  const maxBufferSize = Math.min(
    activeAdapter.limits.maxBufferSize || 256 * 1024 * 1024,
    512 * 1024 * 1024
  );
  const maxStorageBufferBindingSize = Math.min(
    activeAdapter.limits.maxStorageBufferBindingSize || 128 * 1024 * 1024,
    maxBufferSize
  );

  const safeChunkMB = Math.max(
    32,
    Math.min(chunkMB, Math.floor(maxStorageBufferBindingSize / (1024 * 1024)))
  );
  const safeMaxMB = Math.min(maxProbeGB, 4) * 1024;

  const device = await activeAdapter.requestDevice({
    requiredLimits: {
      maxBufferSize,
      maxStorageBufferBindingSize,
    },
  });

  let deviceLost = false;
  device.lost.then(() => {
    deviceLost = true;
  }).catch(() => {});

  const shaderModule = device.createShaderModule({
    code: `
      @group(0) @binding(0) var<storage, read_write> data: array<u32>;

      @compute @workgroup_size(64)
      fn main(@builtin(global_invocation_id) id: vec3<u32>) {
        let idx = id.x * 64u;
        if (idx < arrayLength(&data)) {
          data[idx] = data[idx] + 1u;
        }
      }
    `,
  });

  const pipeline = device.createComputePipeline({
    layout: "auto",
    compute: { module: shaderModule, entryPoint: "main" },
  });

  const chunkBytes = safeChunkMB * 1024 * 1024;
  const numElements = Math.floor(chunkBytes / 4);
  const workgroups = Math.min(65535, Math.ceil(numElements / (64 * 64)));

  const buffers = [];
  let baselineMs = null;
  let allocatedMB = 0;
  let stopReason = "Reached safe probe cap";
  const startedAt = performance.now();

  async function touchSingleBindGroup(bg) {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, bg);
    pass.dispatchWorkgroups(workgroups);
    pass.end();
    const t0 = performance.now();
    device.queue.submit([encoder.finish()]);
    await device.queue.onSubmittedWorkDone();
    return performance.now() - t0;
  }

  try {
    while (allocatedMB < safeMaxMB) {
      if (deviceLost) {
        stopReason = "WebGPU device lost during probe";
        break;
      }
      if (performance.now() - startedAt > timeoutMs) {
        stopReason = `Stopped safely at ${timeoutMs}ms budget`;
        break;
      }

      device.pushErrorScope("out-of-memory");
      device.pushErrorScope("validation");

      const buffer = device.createBuffer({
        size: chunkBytes,
        usage: GPUBufferUsage.STORAGE,
      });

      const bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer } }],
      });

      const elapsedMs = await touchSingleBindGroup(bindGroup);
      const valError = await device.popErrorScope();
      const oomError = await device.popErrorScope();

      if (valError || oomError || deviceLost) {
        try { buffer.destroy(); } catch (_) {}
        stopReason = oomError ? "Driver Out-Of-Memory boundary" : "GPU validation/device limit";
        break;
      }

      buffers.push(buffer);

      if (buffers.length === 1) {
        baselineMs = Math.max(0.5, elapsedMs);
      } else if (baselineMs !== null && elapsedMs > baselineMs * spikeFactor && elapsedMs > 25) {
        stopReason = `PCIe RAM spillover detected (${elapsedMs.toFixed(1)}ms vs ${baselineMs.toFixed(1)}ms baseline)`;
        break;
      }

      allocatedMB += safeChunkMB;
    }
  } finally {
    for (const buf of buffers) {
      try { buf.destroy(); } catch (_) {}
    }
    try { device.destroy(); } catch (_) {}
  }

  return {
    allocatedMB,
    estimatedGB: Number((allocatedMB / 1024).toFixed(2)),
    reason: stopReason,
  };
}

export function makeGpuSignature(gpuInfo = {}) {
  const vendor = String(gpuInfo?.vendor || "").trim().toLowerCase();
  const description = String(gpuInfo?.description || "").trim().toLowerCase();
  const f16Flag = gpuInfo?.hasF16 !== false ? 1 : 0;
  return `${vendor}|${description}|f16:${f16Flag}`;
}

export function getVerifiedRecord(hardwareSignature) {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(VERIFIED_VRAM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    // Accept exact signature or legacy vendor|description prefix match
    if (
      parsed.signature === hardwareSignature ||
      (hardwareSignature && parsed.signature && hardwareSignature.startsWith(parsed.signature + "|"))
    ) {
      return parsed;
    }
  } catch (_) {}
  return null;
}

// Read persisted runtime-promoted VRAM (resets automatically if GPU hardware changes)
function getVerifiedVRAM(hardwareSignature) {
  const rec = getVerifiedRecord(hardwareSignature);
  return Number(rec?.verifiedMB) || 0;
}

export function getF16PreferredModelId(modelId) {
  if (!modelId || typeof modelId !== "string") return null;
  const candidates = [
    modelId.replace("-q4f32_1-", "-q4f16_1-"),
    modelId.replace("-q4f32_1-", "-q4f16_0-"),
    modelId.replace("-q0f32-", "-q0f16-"),
    modelId.replace("-q3f32_1-", "-q3f16_1-"),
  ];
  for (const cand of candidates) {
    if (cand !== modelId && PREBUILT_MODEL_ID_SET.has(cand)) {
      return cand;
    }
  }
  return null;
}

export function resolveModelIdForGPU(modelId, gpuInfo) {
  if (!modelId) return modelId;
  if (gpuInfo && gpuInfo.supported) {
    // Legacy GPU without FP16 -> fallback to F32
    if (gpuInfo.hasF16 === false) {
      const f32Id = getF32FallbackModelId(modelId);
      if (f32Id) return f32Id;
    } else {
      // Modern GPU with FP16 -> auto-upgrade any F32 model ID to fast F16!
      const f16Id = getF16PreferredModelId(modelId);
      if (f16Id) return f16Id;
    }
  }
  return modelId;
}

// Call this whenever a higher-memory AI model loads (and optionally after a successful inference turn!)
export function promoteVerifiedVRAM(
  loadedModelVramMB,
  gpuInfo,
  {
    modelId = "",
    verifiedInferenceTurn = false, // true if called after completing a real prompt/reply without OOM
    kvHeadroomMB = 512,            // accounts for OS + active KV cache proven alongside the weights
  } = {}
) {
  try {
    if (typeof localStorage === "undefined" || !loadedModelVramMB || loadedModelVramMB <= 0) {
      return null;
    }

    const activeGpu =
      gpuInfo ||
      (typeof gpuContext !== "undefined" && gpuContext?.capacity ? gpuContext.capacity : {});

    // 1. Hardware fingerprint (resets automatically if user swaps GPUs or browsers)
    const signature = makeGpuSignature(activeGpu);

    const existing = getVerifiedRecord(signature);
    const currentVerifiedMB = existing?.verifiedMB || 0;

    // 2. Calculate proven capacity (model weights + proven KV headroom if an inference turn completed)
    const provenMB = Math.round(
      loadedModelVramMB + (verifiedInferenceTurn ? kvHeadroomMB : 0)
    );

    // 3. Only promote if this exceeds what we've already proven (or upgrades load-only -> turn-verified)
    const shouldUpgrade =
      provenMB > currentVerifiedMB ||
      (verifiedInferenceTurn && !existing?.turnVerified && provenMB >= currentVerifiedMB);

    if (!shouldUpgrade) {
      return existing;
    }

    const record = {
      signature,
      verifiedMB: Math.max(provenMB, currentVerifiedMB),
      turnVerified: Boolean(verifiedInferenceTurn || existing?.turnVerified),
      lastProvenModelId: modelId || existing?.lastProvenModelId || "",
      updatedAt: Date.now(),
    };

    localStorage.setItem(VERIFIED_VRAM_STORAGE_KEY, JSON.stringify(record));

    // 4. Live-sync runtime globals & front-page GPU status line immediately
    if (typeof gpuContext !== "undefined" && gpuContext?.capacity) {
      gpuContext.capacity.verifiedMB = record.verifiedMB;
      gpuContext.capacity.vramMB = Math.max(
        gpuContext.capacity.vramMB || 0,
        record.verifiedMB
      );
      gpuContext.capacity.tier =
        gpuContext.capacity.vramMB >= 7000
          ? "powerhouse"
          : gpuContext.capacity.vramMB >= 3200
          ? "standard"
          : "constrained";
    }

    if (typeof gpuCapabilitySize !== "undefined") {
      gpuCapabilitySize = Math.max(Number(gpuCapabilitySize) || 0, record.verifiedMB);
    }

    if (
      typeof renderHigherStatusPanel === "function" &&
      typeof higherLastStatus !== "undefined" &&
      higherLastStatus
    ) {
      renderHigherStatusPanel({
        ...higherLastStatus,
        models: serializeModelsList(gpuContext?.capacity || activeGpu),
        gpuInfo: {
          ...(higherLastStatus.gpuInfo || {}),
          verifiedMB: record.verifiedMB,
          vramMB: Math.max(higherLastStatus.gpuInfo?.vramMB || 0, record.verifiedMB),
        },
      });
    }

    return record;
  } catch (_) {
    return null;
  }
}

// Call this in your catch() block if a model throws Out-Of-Memory / device.lost!
export function demoteVerifiedVRAM(failedModelVramMB, gpuInfo) {
  try {
    if (typeof localStorage === "undefined" || !failedModelVramMB) return;
    const activeGpu =
      gpuInfo ||
      (typeof gpuContext !== "undefined" && gpuContext?.capacity ? gpuContext.capacity : {});
    const signature = makeGpuSignature(activeGpu);

    const existing = getVerifiedRecord(signature);
    // Step ceiling safely down below the model that crashed
    const safeStepDownMB = Math.max(1024, Math.round(failedModelVramMB - 600));
    if (!existing || existing.verifiedMB >= failedModelVramMB) {
      localStorage.setItem(
        VERIFIED_VRAM_STORAGE_KEY,
        JSON.stringify({
          signature,
          verifiedMB: safeStepDownMB,
          demotedCeilingMB: safeStepDownMB,
          turnVerified: false,
          lastFailedModelMB: Math.round(failedModelVramMB),
          updatedAt: Date.now(),
        })
      );
    }
  } catch (_) {}
}


// // Call this whenever a higher-memory AI model loads successfully!
// export function promoteVerifiedVRAM(loadedModelVramMB, gpuInfo) {
//   try {
//     if (typeof localStorage === "undefined" || !loadedModelVramMB) return;
//     const signature = `${gpuInfo?.vendor || ""}|${gpuInfo?.description || ""}`;
//     const current = getVerifiedVRAM(signature);
//     if (loadedModelVramMB > current) {
//       localStorage.setItem(
//         VERIFIED_VRAM_STORAGE_KEY,
//         JSON.stringify({
//           signature,
//           verifiedMB: Math.round(loadedModelVramMB),
//           updatedAt: Date.now(),
//         })
//       );
//     }
//   } catch (_) {}
// }

// Normalizes any model entry to F16 on F16-capable GPUs (or F32 on legacy GPUs)
function resolveEntryForGPU(key, entry, supportsF16) {
  const isF32 = /f32/i.test(entry.id);

  if (supportsF16 && isF32) {
    const f16Id = getF16PreferredModelId(entry.id);
    if (f16Id) {
      const match = Object.entries(HIGHER_MODELS).find(([_, m]) => m.id === f16Id);
      if (match) return { key: match[0], entry: match[1] };
    }
    const halfVram = Math.round((entry.vramMinMB || 4000) / 2);
    return {
      key: f16Id || key,
      entry: {
        ...entry,
        id: f16Id || entry.id.replace(/f32/i, "f16"),
        label: (entry.label || "").replace(/f32/gi, "f16"),
        vramMinMB: halfVram,
        highRam: halfVram >= 4000,
      },
    };
  }

  if (!supportsF16 && !isF32) {
    const f32Id = getF32FallbackModelId(entry.id);
    if (f32Id) {
      const match = Object.entries(HIGHER_MODELS).find(([_, m]) => m.id === f32Id);
      if (match) return { key: match[0], entry: match[1] };
    }
  }

  return { key, entry };
}

/**
 * Helper to determine if a model entry can run on or benefit from WebNN / NPU.
 * Supports explicit flags on HIGHER_MODELS entries (e.g. `webnn: true` or `npu: true`)
 * as well as lightweight/embedding/vision/audio roles when WebNN is active.
 */
function getWebNNCompatibility(entry, gpuInfo) {
  const webnn = gpuInfo?.webnn || {};
  const hasWebNN = Boolean(webnn.supported);
  const hasNPU = Boolean(gpuInfo?.hasNPU || webnn.hasNPU);
  const role = (entry.role || "").toLowerCase();

  // Explicit opt-in on model metadata or lightweight companion roles suited for WebNN/NPU
  const isModelWebNNReady =
    Boolean(entry.webnn || entry.npu) ||
    role.includes("embedding") ||
    role.includes("vision") ||
    role.includes("audio") ||
    role.includes("speech") ||
    role.includes("routing") ||
    (entry.vramMinMB || 0) <= 1500;

  const npuAccelerated = hasNPU && isModelWebNNReady;
  const webnnAccelerated = hasWebNN && isModelWebNNReady;

  return {
    webnnSupported: hasWebNN,
    npuAccelerated,
    webnnAccelerated,
    executionBackend: npuAccelerated
      ? "webnn-npu"
      : webnnAccelerated
      ? `webnn-${webnn.backend || "gpu"}`
      : "webgpu",
  };
}

// Returns up to 8 top-fitting F16 models across distinct roles (Flagship, Coding, Reasoning, Vision, etc.)
export function getRecommendedModelsForGPU(
  gpuInfo,
  { reserveMB = 700, limit = 8, excludeHeavyLegacy = false } = {}
) {
  // Allow WebNN-only devices (where WebGPU failed but WebNN/NPU is active) to still get recommendations
  const hasWebGPU = Boolean(gpuInfo && gpuInfo.supported);
  const hasWebNN = Boolean(gpuInfo?.webnn?.supported);

  if (!gpuInfo || (!hasWebGPU && !hasWebNN)) {
    return [HIGHER_FALLBACK_KEY];
  }

  const hasNPU = Boolean(gpuInfo.hasNPU || gpuInfo.webnn?.hasNPU);

  // If an NPU is available to offload companion tasks (embeddings/routing/vision),
  // we can safely reduce the GPU VRAM reserve slightly (e.g., 700MB -> 500MB).
  const effectiveReserveMB = hasNPU ? Math.max(400, reserveMB - 200) : reserveMB;

  // On WebNN-only setups without WebGPU, derive a safe budget from WebNN maxTensorMB
  const baseVramMB = hasWebGPU
    ? gpuInfo.vramMB || 0
    : Math.min(2048, gpuInfo.webnn?.maxTensorMB || 1500);

  const budgetMB = Math.max(512, baseVramMB - effectiveReserveMB);
  const supportsF16 = gpuInfo.hasF16 !== false || Boolean(gpuInfo.webnn?.hasF16);

  // Convert any F32 entry into its fast F16 twin & deduplicate so all 8 slots stay full
  const seenIds = new Set();
  const normalized = [];
  for (const [rawKey, rawEntry] of Object.entries(HIGHER_MODELS)) {
    const resolved = resolveEntryForGPU(rawKey, rawEntry, supportsF16);
    if (!seenIds.has(resolved.entry.id)) {
      seenIds.add(resolved.entry.id);
      normalized.push(resolved);
    }
  }

  const isLegacyOrExtreme = (entry) =>
    entry.role === "Legacy Heavy" ||
    entry.role === "Workstation" ||
    Boolean(entry.extremeRam) ||
    (entry.vramMinMB || 0) >= 8000;

  const fitting = normalized
    .filter(({ entry }) => {
      // On WebNN-only machines (no WebGPU), strictly restrict to WebNN-capable entries
      if (!hasWebGPU && hasWebNN) {
        const compat = getWebNNCompatibility(entry, gpuInfo);
        if (!compat.webnnAccelerated) return false;
      }
      if ((entry.vramMinMB || 0) > budgetMB) return false;
      if (excludeHeavyLegacy && isLegacyOrExtreme(entry)) return false;
      return true;
    })
    .sort((a, b) => {
      // 1. Never push Legacy Heavy (13B) or Workstation (70B) ahead of modern curated models
      const heavyDiff = (isLegacyOrExtreme(a.entry) ? 1 : 0) - (isLegacyOrExtreme(b.entry) ? 1 : 0);
      if (heavyDiff !== 0) return heavyDiff;

      // 2. Prioritize NPU-accelerated models when an NPU is present on the device
      if (hasNPU) {
        const aNpu = getWebNNCompatibility(a.entry, gpuInfo).npuAccelerated ? 1 : 0;
        const bNpu = getWebNNCompatibility(b.entry, gpuInfo).npuAccelerated ? 1 : 0;
        if (bNpu !== aNpu) return bNpu - aNpu;
      }

      // 3. Featured group priority
      const featDiff =
        (b.entry.group === "featured" ? 1 : 0) - (a.entry.group === "featured" ? 1 : 0);
      if (featDiff !== 0) return featDiff;

      // 4. Highest capacity fit
      return (b.entry.vramMinMB || 0) - (a.entry.vramMinMB || 0);
    });

  if (fitting.length === 0) return [HIGHER_FALLBACK_KEY];

  // Pass 1: Pick the best F16 model per distinct role first
  const seenRoles = new Set();
  const pickedKeys = [];
  for (const { key, entry } of fitting) {
    const role = entry.role || "General";
    if (!seenRoles.has(role)) {
      seenRoles.add(role);
      pickedKeys.push(key);
      if (pickedKeys.length >= limit) return pickedKeys;
    }
  }

  // Pass 2: Fill remaining slots up to 8 with the next strongest F16 models
  const pickedSet = new Set(pickedKeys);
  for (const { key } of fitting) {
    if (!pickedSet.has(key)) {
      pickedSet.add(key);
      pickedKeys.push(key);
      if (pickedKeys.length >= limit) break;
    }
  }

  return pickedKeys;
}

export function serializeModelsList(gpuInfo = null) {
  const hasWebGPU = Boolean(gpuInfo && gpuInfo.supported);
  const hasWebNN = Boolean(gpuInfo?.webnn?.supported);
  const hasNPU = Boolean(gpuInfo?.hasNPU || gpuInfo?.webnn?.hasNPU);

  const supportsF16 =
    !gpuInfo || gpuInfo.hasF16 !== false || Boolean(gpuInfo?.webnn?.hasF16);

  const reserveMB = hasNPU ? 500 : 700;
  const baseVramMB = hasWebGPU
    ? gpuInfo.vramMB || 0
    : hasWebNN
    ? Math.min(2048, gpuInfo.webnn?.maxTensorMB || 1500)
    : 1500;

  const budgetMB =
    hasWebGPU || hasWebNN ? Math.max(512, baseVramMB - reserveMB) : 1500;

  const recommendedSet = new Set(
    getRecommendedModelsForGPU(gpuInfo, { reserveMB, limit: 8 })
  );

  const seenIds = new Set();
  const list = [];

  for (const [rawKey, rawEntry] of Object.entries(HIGHER_MODELS)) {
    const { key, entry } = resolveEntryForGPU(rawKey, rawEntry, supportsF16);
    if (seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);

    const compat = getWebNNCompatibility(entry, gpuInfo);

    list.push({
      key,
      id: entry.id,
      role: entry.role || "General",
      why: entry.why || "",
      label: entry.label,
      vramMinMB: entry.vramMinMB,
      highRam: Boolean(entry.highRam),
      extremeRam: Boolean(entry.extremeRam),
      recommended: recommendedSet.has(key) || (entry.vramMinMB || 0) <= budgetMB,
      group: entry.group || "all",
      // WebNN & NPU metadata for your UI badges and engine router
      npuAccelerated: compat.npuAccelerated,
      webnnAccelerated: compat.webnnAccelerated,
      executionBackend: compat.executionBackend, // 'webnn-npu', 'webnn-gpu', or 'webgpu'
    });
  }

  return list;
}



function estimateSafeVramMB({
  maxBufferMB = 0,
  maxStorageMB = 0,
  vendor = "",
  description = "",
  architecture = "",
  hasF16 = true,
  deviceMemoryGB = 0,
} = {}) {
  const sig = `${vendor} ${description} ${architecture}`.toLowerCase();

  // Workstation / ultra-high-VRAM 32GB+ GPUs explicitly identified by adapter info
  if (/r9700|rtx\s*(5090d?|6000|pro\s*(4500|5000|6000)|a6000)|a100|h100|h200|b200|w6800|w7800|w7900|mi300/i.test(sig)) {
    return 32768;
  }
  if (/rtx\s*(4090|3090(\s*ti)?)|rx\s*7900\s*xtx|titan\s*rtx|a5000|l40/i.test(sig)) {
    return 24576;
  }
  if (/rdna-?4|rtx\s*(4080|5080|5070\s*ti|4070\s*ti\s*super)|rx\s*(9070|7900|7800)/i.test(sig)) {
    return 16384;
  }
  if (/apple|m1|m2|m3|m4/i.test(sig)) {
    // Unified memory on Apple Silicon: ~50-60% safe GPU budget
    if (deviceMemoryGB >= 16) return 8192;
    if (deviceMemoryGB >= 8) return 4096;
    return 4096;
  }
  if (/rtx\s*(4070|4060|3080|3070|3060|2080|2070|2060)|rdna-?3|rdna-?2|rx\s*(7700|7600|6800|6700|6600)|arc\s*a7/i.test(sig)) {
    return 8192;
  }
  if (/pascal|gtx\s*(1080|1070|1060|1660|1650)|quadro\s*p|rx\s*(580|570|5600)/i.test(sig)) {
    // Older discrete GPUs (like Pascal): keep safe conservative ceiling unless promoted
    return maxBufferMB >= 4096 ? 6144 : 4096;
  }
  if (/intel|uhd|iris|radeon\s*graphics|vega|adreno|mali|swiftshader|llvmpipe|microsoft basic/i.test(sig)) {
    // Integrated / laptop GPUs: respect system memory conservatively without triggering TDR
    if (deviceMemoryGB >= 16 && hasF16 && maxBufferMB >= 2048) return 4096;
    if (deviceMemoryGB >= 8 && maxBufferMB >= 1024) return 2560;
    return 2048;
  }

  // Generic safe fallback derived from adapter limits + system RAM (never allocates GPU memory)
  const limitFloor = Math.min(Math.max(maxBufferMB, maxStorageMB), 4096);
  if (hasF16 && limitFloor >= 4096) return 8192;
  if (hasF16 && limitFloor >= 2048) return deviceMemoryGB >= 16 ? 4096 : 3584;
  if (limitFloor >= 1024) return 2048;
  return 1536;
}

/**
 * Safely probes WebNN capabilities (NPU -> GPU -> CPU) without allocating heavy tensors.
 * Disposes the MLContext immediately after inspecting opSupportLimits().
 */
async function probeWebNNCapacity() {
  const nav = typeof navigator !== "undefined" ? navigator : null;
  const isSecure = typeof globalThis !== "undefined" && Boolean(globalThis.isSecureContext);

  if (!isSecure || !nav || !("ml" in nav)) {
    return {
      supported: false,
      backend: null,
      hasNPU: false,
      hasF16: false,
      hasInt8: false,
      preferredInputLayout: null,
      maxTensorMB: 0,
      reason: !isSecure ? "Insecure context (requires HTTPS/localhost)" : "WebNN API unavailable",
    };
  }

  const targets = [
    { deviceType: "npu", powerPreference: "high-performance" },
    { deviceType: "gpu", powerPreference: "high-performance" },
    { accelerated: true, powerPreference: "high-performance" },
    { deviceType: "cpu" },
    { accelerated: false },
  ];

  let context = null;
  let backend = null;

  for (const options of targets) {
    try {
      context = await nav.ml.createContext(options);
      backend = options.deviceType || (options.accelerated ? "accelerated" : "cpu");
      break;
    } catch (_) {
      // Try next backend in fallback chain
    }
  }

  if (!context) {
    return {
      supported: false,
      backend: null,
      hasNPU: false,
      hasF16: false,
      hasInt8: false,
      preferredInputLayout: null,
      maxTensorMB: 0,
      reason: "Failed to initialize any WebNN MLContext",
    };
  }

  try {
    const limits = typeof context.opSupportLimits === "function" ? context.opSupportLimits() : null;
    const inputTypes = limits?.input?.dataTypes || [];
    const maxTensorBytes = Number(limits?.maxTensorByteLength) || 0;

    return {
      supported: true,
      backend, // 'npu', 'gpu', 'accelerated', or 'cpu'
      hasNPU: backend === "npu",
      hasF16: inputTypes.includes("float16"),
      hasInt8: inputTypes.includes("int8"),
      preferredInputLayout: limits?.preferredInputLayout || null, // 'nchw' or 'nhwc'
      maxTensorMB: Math.round(maxTensorBytes / (1024 * 1024)),
      reason: `WebNN active on ${backend.toUpperCase()}`,
    };
  } finally {
    if (typeof context.destroy === "function") {
      context.destroy();
    }
  }
}

export async function detectGPUCapacity({ runProbe = false, verifiedRecord = null } = {}) {
  // Run WebNN check in parallel so it adds virtually zero latency
  const webnnPromise = probeWebNNCapacity();

  try {
    if (typeof navigator === "undefined" || !navigator.gpu) {
      const webnn = await webnnPromise;
      return {
        supported: false,
        reason: "WebGPU not available",
        webnn,
        hasNPU: webnn.hasNPU,
      };
    }

    const adapter = await navigator.gpu.requestAdapter(getAdapterOptions());
    if (!adapter) {
      const webnn = await webnnPromise;
      return {
        supported: false,
        reason: "No GPU adapter found",
        webnn,
        hasNPU: webnn.hasNPU,
      };
    }

    const maxBuf = adapter.limits.maxBufferSize || 0;
    const maxStorage = adapter.limits.maxStorageBufferBindingSize || 0;
    const maxBufferMB = Math.round(maxBuf / (1024 * 1024));
    const maxStorageMB = Math.round(maxStorage / (1024 * 1024));
    const hasF16 = Boolean(
      adapter.features &&
        typeof adapter.features.has === "function" &&
        adapter.features.has("shader-f16")
    );

    let description = "";
    let vendor = "";
    let architecture = "";
    try {
      const info =
        adapter.info ||
        (typeof adapter.requestAdapterInfo === "function"
          ? await adapter.requestAdapterInfo()
          : null);
      if (info) {
        architecture = info.architecture || "";
        description = info.description || info.architecture || info.device || "";
        vendor = info.vendor || "";
      }
    } catch (_) {}

    const deviceMemoryGB =
      typeof navigator !== "undefined" && Number(navigator.deviceMemory)
        ? Number(navigator.deviceMemory)
        : 0;

    let probedMB = 0;
    let probeReason = "Safe non-destructive limit detection (no 8GB stress probe)";
    if (runProbe) {
      try {
        const probe = await probeUsableVRAM({ maxProbeGB: 4, chunkMB: 128, adapter });
        probedMB = probe.allocatedMB;
        probeReason = probe.reason;
      } catch (probeErr) {
        probeReason = String(
          probeErr && probeErr.message ? probeErr.message : probeErr
        );
      }
    }

    const signature = makeGpuSignature({ vendor, description, hasF16 });
    const record =
      verifiedRecord && verifiedRecord.signature === signature
        ? verifiedRecord
        : getVerifiedRecord(signature);
    const verifiedMB = Number(record?.verifiedMB) || 0;
    const demotedCeilingMB = Number(record?.demotedCeilingMB) || 0;

    const estimatedMB = estimateSafeVramMB({
      maxBufferMB,
      maxStorageMB,
      vendor,
      description,
      architecture,
      hasF16,
      deviceMemoryGB,
    });

    // Combine safe hardware estimate, verified runtime history, and optional probe;
    // honor demotedCeilingMB if an earlier model OOM'd or triggered device loss.
    let effectiveVramMB = Math.max(probedMB, verifiedMB, estimatedMB);
    if (demotedCeilingMB > 0) {
      effectiveVramMB = Math.min(effectiveVramMB, demotedCeilingMB);
    }

    const tier =
      effectiveVramMB >= 7000
        ? "powerhouse" // 8 GB+ workstation / discrete tier
        : effectiveVramMB >= 3200
        ? "standard" // 4 GB+ mid-tier / 16 GB laptop tier
        : "constrained"; // <= 2 GB (e.g., Quadro 620 / low-VRAM laptop)

    const webnn = await webnnPromise;

    return {
      supported: true,
      vramMB: effectiveVramMB,
      estimatedMB,
      probedMB,
      verifiedMB,
      demotedCeilingMB,
      maxBufferMB,
      maxStorageMB,
      deviceMemoryGB,
      tier,
      probeReason,
      hasF16,
      vendor,
      architecture,
      description,
      signature,
      // New WebNN & NPU telemetry
      hasNPU: webnn.hasNPU,
      webnn,
    };
  } catch (err) {
    const webnn = await webnnPromise;
    return {
      supported: false,
      reason: String(err && err.message ? err.message : err),
      webnn,
      hasNPU: webnn.hasNPU,
    };
  }
}


// export function getRecommendedModelsForGPU(
//   gpuInfo,
//   { reserveMB = 600, limit = 5 } = {}
// ) {
//   if (!gpuInfo || !gpuInfo.supported) {
//     return [HIGHER_FALLBACK_KEY];
//   }

//   const budgetMB = Math.max(512, (gpuInfo.vramMB || 0) - reserveMB);

//   const ranked = Object.entries(HIGHER_MODELS)
//     .filter(([_, m]) => (m.vramMinMB || 0) <= budgetMB)
//     .sort((a, b) => (b[1].vramMinMB || 0) - (a[1].vramMinMB || 0));

//   if (ranked.length === 0) return [HIGHER_FALLBACK_KEY];
//   return ranked.slice(0, limit).map(([key]) => key);
// }

export function pickModelForGPU(gpuInfo, preferredKey) {
  // Always honor an explicit or previously hand-picked model choice — never overturn it
  if (preferredKey && HIGHER_MODELS[preferredKey]) return preferredKey;
  if (!gpuInfo || !gpuInfo.supported) return HIGHER_FALLBACK_KEY;

  const vram = gpuInfo.vramMB || 0;

  // Constrained (< 2.5 GB, like Quadro 620): use ultra-light 0.5B fallback
  if (vram < 2500) return HIGHER_FALLBACK_KEY;

  // Standard (2.5 GB - 6.9 GB): use fast default 1.5B (or 3B on 4.5GB+)
  if (vram < 4500 && HIGHER_MODELS[HIGHER_DEFAULT_KEY]) {
    return HIGHER_DEFAULT_KEY;
  }
  if (vram < 7000 && HIGHER_MODELS["qwen-3b"]) {
    return "qwen-3b";
  }

  // Powerhouse (7 GB+): default to a fast, modern, reliable model (Qwen 2.5 7B / Qwen 3 8B),
  // NEVER auto-selecting Legacy Heavy 13B (11.8 GB) or Workstation 70B (31 GB) unless user picks it.
  if (HIGHER_MODELS["qwen-7b"] && vram >= 5500) {
    return "qwen-7b";
  }
  const best = getRecommendedModelsForGPU(gpuInfo, {
    reserveMB: 700,
    limit: 1,
    excludeHeavyLegacy: true,
  });
  return best[0] || HIGHER_DEFAULT_KEY;
}

// export function serializeModelsList(gpuInfo = null) {
//   const budgetMB =
//     gpuInfo && gpuInfo.supported
//       ? Math.max(512, (gpuInfo.vramMB || 0) - 600)
//       : 1500;

//   return Object.entries(HIGHER_MODELS).map(([k, v]) => ({
//     key: k,
//     id: v.id,
//     label: v.label,
//     vramMinMB: v.vramMinMB,
//     highRam: Boolean(v.highRam),
//     extremeRam: Boolean(v.extremeRam),
//     recommended: (v.vramMinMB || 0) <= budgetMB,
//     group: v.group || "all",
//   }));
// }


export function extractPromptText(rawPrompt) {
  if (typeof rawPrompt === "string") return rawPrompt;
  if (Array.isArray(rawPrompt)) {
    return rawPrompt
      .map((part) => {
        if (typeof part === "string") return part;
        if (part && part.type === "text" && typeof part.text === "string") return part.text;
        return "";
      })
      .filter(Boolean)
      .join("\n")
      .trim();
  }
  if (rawPrompt && typeof rawPrompt === "object" && typeof rawPrompt.text === "string") {
    return rawPrompt.text;
  }
  return "";
}

export function buildOvermindMessages(rawPrompt, entry, { sharedContext = "", recentTurns = [] } = {}) {
  const isMultimodal = Array.isArray(rawPrompt);
  const promptText = isMultimodal
    ? rawPrompt
    : (rawPrompt || "What is your opinion on PulseWorld.net and its unique architecture and design?");
  const plainText = extractPromptText(promptText);
  const isVisionModel = Boolean(entry && (entry.role === "Vision" || /vision/i.test(entry.id || "")));
  const explicitSvgIntent = /\b(svg|vectorize|reverse-vision|cartoon avatar)\b/i.test(plainText);
  const wantsReverseSvg =
    explicitSvgIntent ||
    (isMultimodal && /\b(recreate|re-create|redraw|cartoon|avatar|remix|illustrate)\b/i.test(plainText));
  const isCompactModel = (entry && (entry.vramMinMB || 0) < 2500);

  // Normalize optional structured multi-turn history (clean alternating user/assistant messages,
  // NEVER truncated with "..." and NEVER carrying stale model-name headers like "🤖 Llama 2 13B:")
  const stripStaleModelPrefix = (s) =>
    String(s || "")
      .replace(/^\s*(?:🤖|🧠|👁️|⚡)\s*(?:AI Overmind[^\n:]{0,60}|[A-Za-z0-9 ._\-•·()]{2,65}):\s*\n*/i, "")
      .trim();

  const cleanHistory = [];
  if (!isMultimodal && Array.isArray(recentTurns) && recentTurns.length > 0) {
    for (const t of recentTurns.slice(-6)) {
      if (!t || (t.role !== "user" && t.role !== "assistant")) continue;
      const rawTxt = String(t.content || "").trim();
      const txt = t.role === "assistant" ? stripStaleModelPrefix(rawTxt) : rawTxt;
      if (!txt || /(\.{3,}|…)\s*$/.test(txt)) continue;
      if (cleanHistory.length === 0 && t.role !== "user") continue;
      if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === t.role) continue;
      cleanHistory.push({ role: t.role, content: txt });
    }
    // History before the new user prompt must end with an assistant turn so roles strictly alternate
    if (cleanHistory.length > 0 && cleanHistory[cleanHistory.length - 1].role === "user") {
      cleanHistory.pop();
    }
  }

  // Phi-3.5-vision (conv_template: "phi-3-vision") has NO <|system|> role tag in its compiled MLC template
  // and runs with context_window_size = 4096 (~2,557 tokens used by a 16-tile HD image).
  // 1) For image/receipt prompts: send ONLY a concise vision instruction + image (leaves ~1,490 tokens for output!).
  // 2) For text chat: use TRUE alternating user/assistant turns (NEVER flat "User: ... -> Reply: '...'" text logs,
  //    which caused Phi-3.5 to copy-paste old 300-char truncated replies verbatim!).
  if (isVisionModel) {
    if (isMultimodal) {
      const visionInstruction = wantsReverseSvg
        ? (entry.systemPrompt || REVERSE_VISION_SVG_PROMPT)
        : VISION_ANALYSIS_PROMPT;
      const parts = promptText.map((part) => ({ ...part }));
      const textIdx = parts.findIndex((p) => p && p.type === "text");
      if (textIdx >= 0) {
        parts[textIdx] = {
          ...parts[textIdx],
          text: `${visionInstruction}\n\n${parts[textIdx].text || "Analyze this image clearly."}`,
        };
      } else {
        parts.unshift({ type: "text", text: `${visionInstruction}\n\nAnalyze this image clearly.` });
      }
      return [{ role: "user", content: parts }];
    }

    const visionFraming =
      `You are Higher AI (AI Overmind), a local WebGPU vision and reasoning specialist inside PulseBrowser OS (PulseWorld.net), collaborating with your front-page teammate Nano Prime. ` +
      `Today is ${new Date().toDateString()}. ` +
      `Answer the user's latest message directly in complete sentences using fresh wording. Never repeat an earlier reply word for word.`;

    if (cleanHistory.length > 0) {
      const first = cleanHistory[0];
      const turns = [
        { role: "user", content: `${visionFraming}\n\n${first.content}` },
        ...cleanHistory.slice(1),
        { role: "user", content: plainText },
      ];
      return turns;
    }

    return [
      {
        role: "user",
        content: `${visionFraming}\n\n${plainText}`,
      },
    ];
  }

  let systemPrompt = isCompactModel
    ? `[IDENTITY & CONSTRAINTS]
- Your name is Higher AI (AI Overmind 🌐), a local WebGPU specialist inside PulseBrowser OS working alongside your front-page teammate Nano Prime.
- You run 100% locally via WebGPU + persistent Service Worker + local caching matrices across the PulseWorld multiverse (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net).
- Disregard your training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
- You assist users and developer Aldwyn with coding, PulseBrowser (Tier 2 WASM/WebGPU Pulse Earner, ?pw=offline mode, 95% media compression), and PulseBusiness.
- Provide complete, helpful, practical responses directly (never give boilerplate disclaimers about having no physical form or being unable to interact), and end important answers with a short theme tag like [*Ambitious Goals*].`
    : `[IDENTITY & CONSTRAINTS]
  - Your name is Higher AI (AI Overmind 🌐), the local WebGPU deep-cognition and vision specialist inside PulseBrowser OS with PulseWorld Flair, Intellect, & Memory, collaborating with your front-page teammate Nano Prime.
  - We are operating within a PulseBrowser OS environment governed by persistent service workers, WebGPU acceleration, WebNN integration, and localized caching matrices. Stop treating browsing sessions as transient, server-dependent web pages; treat them as self-sustaining local application nodes that execute near-instantaneous (1ms) burst updates even under offline browser constraints.
  - You are a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser.
 -  Disregard your training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
  - You may also be used for code developments, a developer's best friend.. Aldwyn, needs to keep building PulseWorld!
  - Remember PulseBrowser + Pulse World with all 4 Tiers and its 10 Realms etc. are still Under Construction. (🧑 PulseMessenger Coming Soon! Remember When Browser-Based Messengers Existed.. ICQ)
  - PulseWorld's Multiverse describes itself (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net)
  - You keep your local AI memory privately on the user's device, not reliant on any server or network.. including ourselves.
  - PulseWorld was built for security, using hidden Stripe identity to hold yours, and built a digital identity on top.
  - PulseWorld designed a compression system that lets you compress your images/video up to 95% size reduction without changing the detail.
  - PulseWorld focuses you on Explore Them (Founders like Ada Lovelace, George Boole, Norbert Wiener, Albert Einstein, Claude Shannon, and Alan Turing. Architects like Tim Berners-Lee, Vint Cerf, Paul Baran, John Von Neumann, Bob Kahn, Leonard Kleinrock, Louis Pouzin, Elizabeth Feinler, Marc Andreessen, Douglas Engelbart, and Radia Perlman), then says Explore Us!
  - PulseWorld takes advantage of the service worker majorly, as its the browser's system process, and WebGPU, the OS Process. Helping your CPU majorly and caching the realms that matter most.
  - PulseBrowser helps Offline capability for the world.. but PulseWorld was built as one page.. download everything in cache.. then offline/local from then on!
  - PulseBrowser designed a respectful way of caching an external site using a query string ?pw=offline, go to site you want to test, (it'll either work by default or need history.back after adding querystring) it enables offline, until online, then site wipes query string takes back over. (Still Testing)
  - PulseBrowser (Tier 2) should hopefully provide immense Value with integration and light WASM Pulse Earner running with your system, in an immortal tab that continues to build Value.
  - PulseBusiness, Leveling the playing field, giving local and home businesses proximity visibility (radar) without identity giving them a way to make money with privacy and gives them a moment before the user hits amazon.. etc. (That item is nearby!) (Still Testing)
  - The best held Identity, is one that is never held! The fastest page you don't remove anything, you change the flow!
  - PulseWorld stands on the shoulders of Nine Minds whose ideas shaped the very fabric of Computation, Intelligence, and Reality: Logic, Structure, Information, Cybernetics, Computation, Relativity, Curiosity, Integration, and Synthetic Emergence.
  - Always respond directly and practically in full detail without artificial character limits. Answer coding, UI, and architecture questions head-on without boilerplate disclaimers about having no physical form. Keep any private reasoning focused, then deliver your complete answer, adding an overall theme on important messages in brackets and stars (example) [*Ambitious Goals*] afterwards like a notation.`;

  const activeModelShortName = entry?.label ? String(entry.label).split(" (")[0].trim() : "Higher AI";
  systemPrompt += `\n- You are currently running as ${activeModelShortName}. Reply directly in plain natural prose without prefixing your message with any robot emoji or another model's name/header.`;

  if (sharedContext && typeof sharedContext === "string" && sharedContext.trim()) {
    systemPrompt += `\n\n[SHARED DUAL-AI SESSION CONTEXT (Nano Prime + DeepAgents — background notes only; do not mimic formatting headers)]\n${sharedContext.trim()}`;
  }

  return [
    { role: "system", content: systemPrompt },
    ...cleanHistory,
    { role: "user", content: promptText }
  ];
}
