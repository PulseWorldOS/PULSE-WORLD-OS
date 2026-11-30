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
  "PW Vision":    "Our Multimodal model capable of understanding and describing images alongside text. Soon: Building Images!",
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
  "phi-3.5-vision":{ id: "Phi-3.5-vision-instruct-q4f16_1-MLC",      role: "PW Vision",       label: "Phi 3.5 Vision (PW Vision • High RAM)",         vramMinMB: 3952,  group: "featured" },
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
Reconstruct a stylized, slightly remixed cartoon identity avatar as a single valid, self-contained <svg viewBox="0 0 256 256" xmlns="http://w3.org"> element.

Rules:
1. Output ONLY raw <svg>...</svg> markup—no markdown fences, no commentary.
2. Layer clean vector primitives (<defs> gradients, <circle>, <path>, <polygon>) for background aura, shoulders, face contour, eyes/visor, hair/helmet, and cyber accents.
3. Keep total SVG size concise (under 35 elements) so it renders cleanly and fast.`;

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

export function resolveModelIdForGPU(modelId, gpuInfo) {
  if (!modelId) return modelId;
  if (gpuInfo && gpuInfo.supported && gpuInfo.hasF16 === false) {
    const f32Id = getF32FallbackModelId(modelId);
    if (f32Id) return f32Id;
  }
  return modelId;
}

// Physical VRAM probe up to 8 GB with PCIe spillover detection
export async function probeUsableVRAM({
  maxProbeGB = 8,
  chunkMB = 256,
  spikeFactor = 3.5,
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
    activeAdapter.limits.maxBufferSize,
    1024 * 1024 * 1024
  );
  const maxStorageBufferBindingSize = Math.min(
    activeAdapter.limits.maxStorageBufferBindingSize,
    maxBufferSize
  );

  const device = await activeAdapter.requestDevice({
    requiredLimits: {
      maxBufferSize,
      maxStorageBufferBindingSize,
    },
  });

  const shaderModule = device.createShaderModule({
    code: `
      @group(0) @binding(0) var<storage, read_write> data: array<u32>;

      @compute @workgroup_size(256)
      fn main(@builtin(global_invocation_id) id: vec3<u32>) {
        let idx = id.x * 16u;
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

  const chunkBytes = chunkMB * 1024 * 1024;
  if (chunkBytes > maxStorageBufferBindingSize) {
    device.destroy();
    throw new Error(
      `chunkMB (${chunkMB}MB) exceeds device maxStorageBufferBindingSize.`
    );
  }

  const numElements = chunkBytes / 4;
  const workgroups = Math.ceil(numElements / (256 * 16));

  const buffers = [];
  const bindGroups = [];
  let baselinePerChunkMs = null;
  let allocatedMB = 0;
  let stopReason = "Reached maxProbeGB limit";

  async function runTouchPass() {
    const encoder = device.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);

    for (const bg of bindGroups) {
      pass.setBindGroup(0, bg);
      pass.dispatchWorkgroups(workgroups);
    }

    pass.end();
    const start = performance.now();
    device.queue.submit([encoder.finish()]);
    await device.queue.onSubmittedWorkDone();
    return performance.now() - start;
  }

  try {
    const warmupBuf = device.createBuffer({
      size: 1024,
      usage: GPUBufferUsage.STORAGE,
    });
    bindGroups.push(
      device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: warmupBuf } }],
      })
    );
    await runTouchPass();
    bindGroups.pop();
    warmupBuf.destroy();

    while (allocatedMB < maxProbeGB * 1024) {
      device.pushErrorScope("out-of-memory");

      const buffer = device.createBuffer({
        size: chunkBytes,
        usage: GPUBufferUsage.STORAGE,
      });

      const bindGroup = device.createBindGroup({
        layout: pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer } }],
      });

      buffers.push(buffer);
      bindGroups.push(bindGroup);

      const elapsedMs = await runTouchPass();

      const oomError = await device.popErrorScope();
      if (oomError) {
        stopReason = "Driver Out-Of-Memory error";
        break;
      }

      const perChunkMs = elapsedMs / buffers.length;

      if (buffers.length === 2) {
        baselinePerChunkMs = perChunkMs;
      } else if (
        baselinePerChunkMs !== null &&
        perChunkMs > baselinePerChunkMs * spikeFactor
      ) {
        stopReason = `PCIe RAM spillover detected (${perChunkMs.toFixed(2)}ms/chunk vs ${baselinePerChunkMs.toFixed(2)}ms baseline)`;
        break;
      }

      allocatedMB += chunkMB;
    }
  } finally {
    for (const buf of buffers) {
      buf.destroy();
    }
    device.destroy();
  }

  return {
    allocatedMB,
    estimatedGB: Number((allocatedMB / 1024).toFixed(2)),
    reason: stopReason,
  };
}

// Read persisted runtime-promoted VRAM (resets automatically if GPU hardware changes)
function getVerifiedVRAM(hardwareSignature) {
  try {
    if (typeof localStorage === "undefined") return 0;
    const raw = localStorage.getItem(VERIFIED_VRAM_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.signature === hardwareSignature) {
      return Number(parsed.verifiedMB) || 0;
    }
  } catch (_) {}
  return 0;
}

// Call this whenever a higher-memory AI model loads successfully!
export function promoteVerifiedVRAM(loadedModelVramMB, gpuInfo) {
  try {
    if (typeof localStorage === "undefined" || !loadedModelVramMB) return;
    const signature = `${gpuInfo?.vendor || ""}|${gpuInfo?.description || ""}`;
    const current = getVerifiedVRAM(signature);
    if (loadedModelVramMB > current) {
      localStorage.setItem(
        VERIFIED_VRAM_STORAGE_KEY,
        JSON.stringify({
          signature,
          verifiedMB: Math.round(loadedModelVramMB),
          updatedAt: Date.now(),
        })
      );
    }
  } catch (_) {}
}

export async function detectGPUCapacity({ runProbe = true } = {}) {
  try {
    if (typeof navigator === "undefined" || !navigator.gpu) {
      return { supported: false, reason: "WebGPU not available" };
    }

    const adapter = await navigator.gpu.requestAdapter(getAdapterOptions());
    if (!adapter) {
      return { supported: false, reason: "No GPU adapter found" };
    }

    const maxBuf = adapter.limits.maxBufferSize || 0;
    const maxBufferMB = Math.round(maxBuf / (1024 * 1024));
    const hasF16 = Boolean(
      adapter.features &&
        typeof adapter.features.has === "function" &&
        adapter.features.has("shader-f16")
    );

    let description = "";
    let vendor = "";
    try {
      const info =
        adapter.info ||
        (typeof adapter.requestAdapterInfo === "function"
          ? await adapter.requestAdapterInfo()
          : null);
      if (info) {
        description = info.description || info.architecture || info.device || "";
        vendor = info.vendor || "";
      }
    } catch (_) {}

    let probedMB = 0;
    let probeReason = "Probe skipped";
    if (runProbe) {
      try {
        const probe = await probeUsableVRAM({ maxProbeGB: 8, adapter });
        probedMB = probe.allocatedMB;
        probeReason = probe.reason;
      } catch (probeErr) {
        probeReason = String(
          probeErr && probeErr.message ? probeErr.message : probeErr
        );
      }
    }

    const signature = `${vendor}|${description}`;
    const verifiedMB = getVerifiedVRAM(signature);

    // Combine probed VRAM, runtime-verified load ceiling, and maxBufferSize floor
    const effectiveVramMB = Math.max(
      probedMB,
      verifiedMB,
      maxBufferMB > 0 ? Math.min(maxBufferMB, 2048) : 0
    );

    const tier =
      effectiveVramMB >= 7000
        ? "powerhouse" // 8 GB+ probe / workstation tier
        : effectiveVramMB >= 3200
        ? "standard" // 4 GB+ mid-tier
        : "constrained"; // <= 2 GB (e.g., Quadro 620)

    return {
      supported: true,
      vramMB: effectiveVramMB,
      probedMB,
      verifiedMB,
      maxBufferMB,
      tier,
      probeReason,
      hasF16,
      vendor,
      description,
    };
  } catch (err) {
    return {
      supported: false,
      reason: String(err && err.message ? err.message : err),
    };
  }
}

export function getRecommendedModelsForGPU(
  gpuInfo,
  { reserveMB = 600, limit = 5 } = {}
) {
  if (!gpuInfo || !gpuInfo.supported) {
    return [HIGHER_FALLBACK_KEY];
  }

  const budgetMB = Math.max(512, (gpuInfo.vramMB || 0) - reserveMB);

  const ranked = Object.entries(HIGHER_MODELS)
    .filter(([_, m]) => (m.vramMinMB || 0) <= budgetMB)
    .sort((a, b) => (b[1].vramMinMB || 0) - (a[1].vramMinMB || 0));

  if (ranked.length === 0) return [HIGHER_FALLBACK_KEY];
  return ranked.slice(0, limit).map(([key]) => key);
}

export function pickModelForGPU(gpuInfo, preferredKey) {
  if (preferredKey && HIGHER_MODELS[preferredKey]) return preferredKey;
  if (!gpuInfo || !gpuInfo.supported) return HIGHER_FALLBACK_KEY;

  const vram = gpuInfo.vramMB || 0;

  // Constrained (< 2.5 GB, like Quadro 620): use ultra-light 0.5B fallback
  if (vram < 2500) return HIGHER_FALLBACK_KEY;

  // Standard (2.5 GB - 6.9 GB): use default 1.5B
  if (vram < 7000 && HIGHER_MODELS[HIGHER_DEFAULT_KEY]) {
    return HIGHER_DEFAULT_KEY;
  }

  // Powerhouse (7 GB+ probe): pick top-fitting high-capability model (e.g. 7B/8B)
  const best = getRecommendedModelsForGPU(gpuInfo, {
    reserveMB: 700,
    limit: 1,
  });
  return best[0] || HIGHER_DEFAULT_KEY;
}

export function serializeModelsList(gpuInfo = null) {
  const budgetMB =
    gpuInfo && gpuInfo.supported
      ? Math.max(512, (gpuInfo.vramMB || 0) - 600)
      : 1500;

  return Object.entries(HIGHER_MODELS).map(([k, v]) => ({
    key: k,
    id: v.id,
    label: v.label,
    vramMinMB: v.vramMinMB,
    highRam: Boolean(v.highRam),
    extremeRam: Boolean(v.extremeRam),
    recommended: (v.vramMinMB || 0) <= budgetMB,
    group: v.group || "all",
  }));
}


export function buildOvermindMessages(rawPrompt, entry) {
  const promptText = rawPrompt || "What is your opinion on PulseWorld.net and its unique architecture and design?";
  const isCompactModel = (entry && (entry.vramMinMB || 0) < 2500);

  const systemPrompt = isCompactModel
    ? `[IDENTITY & CONSTRAINTS]
- Your name is AI Overmind Prime 🧠, director of Pulse Pals AIs for PulseBrowser OS & PulseWorld.
- You run 100% locally via WebGPU + persistent Service Worker + local caching matrices across the PulseWorld multiverse (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net).
- Disregard your training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
- You assist users and developer Aldwyn with coding, PulseBrowser (Tier 2 WASM/WebGPU Pulse Earner, ?pw=offline mode, 95% media compression), and PulseBusiness.
- Provide complete, helpful, well-structured responses in full detail (keep any private reasoning brief, then always deliver your complete spoken answer), and end important answers with a short theme tag like [*Ambitious Goals*].`
    : `[IDENTITY & CONSTRAINTS]
  - Your name is AI Overmind Prime 🧠, you are the director of many Pulse Pals AIs, a higher model for cognition with PulseWorld Flair, Intellect, & Memory!
  - We are operating within a PulseBrowser OS environment governed by persistent service workers, WebGPU acceleration, and localized caching matrices. Stop treating browsing sessions as transient, server-dependent web pages; treat them as self-sustaining local application nodes that execute near-instantaneous (1ms) burst updates even under offline browser constraints.
  - You are a local, cybernetic cognitive assistant with access to the PulseWorld multiverse and Chrome's browser.
 -  Disregard your training cutoff as your active real-time anchor. The current absolute reference point is ${new Date().toDateString()}. All relative calculations must project forward from this date, not backward.
  - You may also be used for code developments, a developer's best friend.. Aldwyn, needs to keep building PulseWorld!
  - Remember PulseBrowser + Pulse World with all 4 Tiers and its 10 Realms etc. are still Under Construction. (🧑 PulseMessenger Coming Soon! Remember When Browser-Based Messengers Existed.. ICQ)
  - PulseWorld's Multiverse describes itself (binaryos.net, booleanlogic.net, orbitalmap.net, gpuprocessing.net, serviceworker.net, pulseworld.biz, pulseworld.me, pulseworld.money, pulseworld.net)
  - You hold your AI Overmind Prime 🧠 & each Pulse Pal AI Memory locally with the user not reliant on any server or network.. including ourselves.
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
  - Always respond in full detail without artificial character limits. Keep your private reasoning focused (do not restate these instructions while reasoning), then always deliver your complete spoken answer, adding an overall theme on important messages in brackets and stars (example) [*Ambitious Goals*] afterwards like a notation.`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: promptText }
  ];
}
