// ============================================================================
// PBTransformers.js — PulseBrowser Transformers.js v3/v4 + WebNN NPU + 20B+ Hub
// Runs 100% inside Chrome MV3 CSP (zero remote script loads, zero crash on non-WebNN).
// Provides:
//   1. Hardware negotiation: WebNN NPU -> WebNN GPU -> WebGPU -> WebNN CPU -> WASM/JS
//   2. Full Transformers.js v3/v4 pipeline bridge (auto-binds when local runtime
//      is bundled or present on globalThis.transformers)
//   3. Model Catalog: Neural Embeddings, 20B+ LLMs, Local Image Gen, STT/TTS, Vision
//   4. HeroGPU VRAM guardrail check before loading heavy models
//   5. Real local WebNN MLGraph + MiniLM/BGE smart semantic embedding & re-ranking
//   6. Fast local Vision pre-analyzer (OffscreenCanvas pixel, palette, aspect,
//      text-density, receipt vs avatar classification for Phi-3.5 Vision)
//   7. WebLLM CacheStorage + IndexedDB scanner so Swarm & UI know ALL cached models
// ============================================================================

import { HIGHER_MODELS } from "./PBHigherModels.js";

const WEBNN_DIM = 32;

const state = {
  initialized: false,
  webnnSupported: false,
  webgpuSupported: false,
  preferredDevice: "wasm",
  webnnBackend: null,
  webnnDiagnostics: null,
  transformersRuntimeDetected: false,
  transformersVersion: null,
  lastBenchmarkMs: null,
  error: null,
};

let cachedWebNNContext = null;
let cachedWebNNGraph = null;
let cachedWebNNTensors = null;
const activePipelines = new Map();

// ----------------------------------------------------------------------------
// 1. Model & Pipeline Catalog
// ----------------------------------------------------------------------------
export const PB_TRANSFORMERS_CATALOG = {
  // --- Neural Embeddings & Re-ranking (Replaces Hash Vectors when loaded) ---
  embed_fast: {
    task: "feature-extraction",
    modelId: "Xenova/all-MiniLM-L6-v2",
    dtype: "q8",
    vramMB: 90,
    role: "semantic_memory",
  },
  embed_bge: {
    task: "feature-extraction",
    modelId: "onnx-community/bge-small-en-v1.5",
    dtype: "fp16",
    vramMB: 130,
    role: "rag_rerank",
  },
  embed_bge_base: {
    task: "feature-extraction",
    modelId: "onnx-community/bge-base-en-v1.5",
    dtype: "q8",
    vramMB: 240,
    role: "semantic_memory_hq",
  },
  embed_gte_small: {
    task: "feature-extraction",
    modelId: "onnx-community/gte-small",
    dtype: "q8",
    vramMB: 110,
    role: "fast_tab_index",
  },
  embed_nomic_v15: {
    task: "feature-extraction",
    modelId: "nomic-ai/nomic-embed-text-v1.5",
    dtype: "q8",
    vramMB: 320,
    role: "long_context_rag",
  },
  embed_snowflake_m: {
    task: "feature-extraction",
    modelId: "Snowflake/snowflake-arctic-embed-m-long",
    dtype: "q8",
    vramMB: 360,
    role: "doc_retrieval",
  },
  rerank_bge_m3: {
    task: "text-classification",
    modelId: "onnx-community/bge-reranker-base",
    dtype: "fp16",
    vramMB: 560,
    role: "cross_encoder_rerank",
  },
  rerank_ms_marco_mini: {
    task: "text-classification",
    modelId: "Xenova/ms-marco-MiniLM-L-6-v2",
    dtype: "q8",
    vramMB: 85,
    role: "low_latency_rerank",
  },

  // --- Compact / Edge LLMs (Instant Warmth, Multi-Agent Swarm & Routing) ---
  llm_smollm2_360m: {
    task: "text-generation",
    modelId: "HuggingFaceTB/SmolLM2-360M-Instruct",
    dtype: "q4f16",
    vramMB: 380,
    params: "360M",
    role: "intent_router",
  },
  llm_qwen3_0_6b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-0.6B-ONNX",
    dtype: "q4f16",
    vramMB: 650,
    params: "0.6B",
    role: "classifier_and_tags",
  },
  llm_qwen3_1_7b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-1.7B-ONNX",
    dtype: "q4f16",
    vramMB: 1450,
    params: "1.7B",
    role: "quick_sidebar_chat",
  },
  llm_gemma3_1b: {
    task: "text-generation",
    modelId: "onnx-community/gemma-3-1b-it-ONNX",
    dtype: "q4f16",
    vramMB: 1100,
    params: "1B",
    role: "pocket_writer",
  },
  llm_llama32_3b: {
    task: "text-generation",
    modelId: "onnx-community/Llama-3.2-3B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 2400,
    params: "3B",
    role: "balanced_swarm_worker",
  },
  llm_qwen3_4b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-4B-ONNX",
    dtype: "q4f16",
    vramMB: 3100,
    params: "4B",
    role: "tool_calling_agent",
  },
  llm_phi4_mini: {
    task: "text-generation",
    modelId: "onnx-community/Phi-4-mini-instruct-onnx-web",
    dtype: "q4f16",
    vramMB: 3200,
    params: "3.8B",
    role: "compact_reasoning",
  },

  // --- Mid-Tier Workhorses (7B–14B: Daily Coding, RAG & Jury Roles) ---
  llm_qwen25_coder_7b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen2.5-Coder-7B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 5200,
    params: "7B",
    role: "code_synthesis",
  },
  llm_qwen3_8b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-8B-ONNX",
    dtype: "q4f16",
    vramMB: 5800,
    params: "8B",
    role: "hybrid_thinker",
  },
  llm_deepseek_r1_8b: {
    task: "text-generation",
    modelId: "onnx-community/DeepSeek-R1-Distill-Llama-8B-ONNX",
    dtype: "q4f16",
    vramMB: 5700,
    params: "8B",
    role: "chain_of_thought_juror",
  },
  llm_gemma3_12b: {
    task: "text-generation",
    modelId: "onnx-community/gemma-3-12b-it-ONNX",
    dtype: "q4f16",
    vramMB: 8400,
    params: "12B",
    role: "expressive_editor",
  },
  llm_qwen3_14b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-14B-ONNX",
    dtype: "q4f16",
    vramMB: 9600,
    params: "14B",
    role: "architecture_planner",
  },
  llm_phi4_14b: {
    task: "text-generation",
    modelId: "onnx-community/phi-4-ONNX",
    dtype: "q4f16",
    vramMB: 9800,
    params: "14B",
    role: "math_and_logic_audit",
  },

  // --- 20B+ Heavyweight LLMs (Requires 16GB–32GB GPU + q4f16) ---
  llm_qwen_32b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen2.5-32B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 18500,
    params: "32B",
    role: "deep_reasoning",
  },
  llm_mistral_24b: {
    task: "text-generation",
    modelId: "onnx-community/Mistral-Small-24B-Instruct-2501-ONNX",
    dtype: "q4f16",
    vramMB: 14200,
    params: "24B",
    role: "coding_and_agents",
  },
  llm_gemma_27b: {
    task: "text-generation",
    modelId: "onnx-community/gemma-2-27b-it-ONNX",
    dtype: "q4f16",
    vramMB: 16000,
    params: "27B",
    role: "general_flagship",
  },
  llm_qwen3_32b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen3-32B-ONNX",
    dtype: "q4f16",
    vramMB: 19200,
    params: "32B",
    role: "flagship_reasoning_v3",
  },
  llm_qwen25_coder_32b: {
    task: "text-generation",
    modelId: "onnx-community/Qwen2.5-Coder-32B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 18600,
    params: "32B",
    role: "full_repo_engineer",
  },
  llm_qwq_32b: {
    task: "text-generation",
    modelId: "onnx-community/QwQ-32B-ONNX",
    dtype: "q4f16",
    vramMB: 18800,
    params: "32B",
    role: "adversarial_verifier",
  },
  llm_deepseek_r1_32b: {
    task: "text-generation",
    modelId: "onnx-community/DeepSeek-R1-Distill-Qwen-32B-ONNX",
    dtype: "q4f16",
    vramMB: 18900,
    params: "32B",
    role: "tribunal_foreperson",
  },
  llm_gemma3_27b: {
    task: "text-generation",
    modelId: "onnx-community/gemma-3-27b-it-ONNX",
    dtype: "q4f16",
    vramMB: 16600,
    params: "27B",
    role: "multimodal_flagship",
  },
  llm_gpt_oss_20b: {
    task: "text-generation",
    modelId: "onnx-community/gpt-oss-20b-ONNX",
    dtype: "q4f16",
    vramMB: 12400,
    params: "20B",
    role: "fast_heavy_fallback",
  },

  // --- Vision-Language & Multimodal (Screenshots, UI & Docs) ---
  vlm_smolvlm2_2b: {
    task: "image-text-to-text",
    modelId: "HuggingFaceTB/SmolVLM2-2.2B-Instruct",
    dtype: "q4f16",
    vramMB: 2100,
    params: "2.2B",
    role: "video_frame_scan",
  },
  vlm_qwen25_vl_3b: {
    task: "image-text-to-text",
    modelId: "onnx-community/Qwen2.5-VL-3B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 3100,
    params: "3B",
    role: "ui_element_parser",
  },
  vlm_qwen25_vl_7b: {
    task: "image-text-to-text",
    modelId: "onnx-community/Qwen2.5-VL-7B-Instruct-ONNX",
    dtype: "q4f16",
    vramMB: 6200,
    params: "7B",
    role: "screenshot_auditor",
  },
  vlm_florence2_large: {
    task: "image-to-text",
    modelId: "onnx-community/Florence-2-large-ft",
    dtype: "fp16",
    vramMB: 1650,
    params: "0.77B",
    role: "dense_caption_and_boxes",
  },
  vlm_moondream2: {
    task: "image-text-to-text",
    modelId: "vikhyatk/moondream2",
    dtype: "q4f16",
    vramMB: 1900,
    params: "2B",
    role: "fast_visual_qa",
  },

  // --- Local Image Generation (WebGPU / ONNX) ---
  img_sd_turbo: {
    task: "text-to-image",
    modelId: "onnx-community/sd-turbo-ONNX",
    dtype: "fp16",
    vramMB: 2400,
    steps: 2,
    role: "fast_image_gen",
  },
  img_janus_pro_1b: {
    task: "multimodal-generation",
    modelId: "onnx-community/Janus-Pro-1B-ONNX",
    dtype: "q4f16",
    vramMB: 1400,
    role: "unified_vision_and_gen",
  },
  img_sdxl_turbo: {
    task: "text-to-image",
    modelId: "onnx-community/sdxl-turbo-ONNX",
    dtype: "fp16",
    vramMB: 6800,
    steps: 4,
    role: "hero_asset_gen",
  },
  img_lcm_dreamshaper: {
    task: "text-to-image",
    modelId: "SimianLuo/LCM_Dreamshaper_v7",
    dtype: "fp16",
    vramMB: 2600,
    steps: 4,
    role: "stylized_realm_art",
  },
  img_janus_pro_7b: {
    task: "multimodal-generation",
    modelId: "deepseek-ai/Janus-Pro-7B",
    dtype: "q4f16",
    vramMB: 6400,
    role: "hq_visual_synthesis",
  },

  // --- Audio, Speech & Music Power-Ups ---
  stt_whisper: {
    task: "automatic-speech-recognition",
    modelId: "onnx-community/whisper-large-v3-turbo",
    dtype: "q4",
    vramMB: 1100,
    role: "voice_input",
  },
  stt_whisper_distil_en: {
    task: "automatic-speech-recognition",
    modelId: "distil-whisper/distil-large-v3.5",
    dtype: "q4",
    vramMB: 780,
    role: "low_latency_dictation",
  },
  stt_moonshine_base: {
    task: "automatic-speech-recognition",
    modelId: "UsefulSensors/moonshine-base",
    dtype: "q8",
    vramMB: 220,
    role: "always_on_mic_trigger",
  },
  tts_kokoro: {
    task: "text-to-speech",
    modelId: "onnx-community/Kokoro-82M-ONNX",
    dtype: "fp32",
    vramMB: 320,
    role: "neural_voice_output",
  },
  tts_speecht5: {
    task: "text-to-speech",
    modelId: "Xenova/speecht5_tts",
    dtype: "fp32",
    vramMB: 450,
    role: "fallback_voice_output",
  },
  audio_vad_silero: {
    task: "voice-activity-detection",
    modelId: "onnx-community/silero-vad",
    dtype: "fp32",
    vramMB: 25,
    role: "turn_detection",
  },
  audio_clap_zero_shot: {
    task: "zero-shot-audio-classification",
    modelId: "Xenova/clap-htsat-fused",
    dtype: "q8",
    vramMB: 340,
    role: "sound_event_tagging",
  },

  // --- Vision, OCR, Segmentation & 3D Power-Ups ---
  vision_bg_remove: {
    task: "background-segmentation",
    modelId: "onnx-community/MODNet",
    dtype: "fp16",
    vramMB: 180,
    role: "avatar_cutout",
  },
  vision_rmbg_2: {
    task: "image-segmentation",
    modelId: "briaai/RMBG-2.0",
    dtype: "fp16",
    vramMB: 520,
    role: "studio_product_cutout",
  },
  vision_depth: {
    task: "depth-estimation",
    modelId: "onnx-community/depth-anything-v2-small",
    dtype: "fp16",
    vramMB: 120,
    role: "3d_parallax_ui",
  },
  vision_depth_base: {
    task: "depth-estimation",
    modelId: "onnx-community/depth-anything-v2-base",
    dtype: "fp16",
    vramMB: 360,
    role: "scene_mesh_depth",
  },
  vision_sam2_tiny: {
    task: "mask-generation",
    modelId: "onnx-community/sam2-hiera-tiny-ONNX",
    dtype: "fp16",
    vramMB: 290,
    role: "interactive_crop_mask",
  },
  vision_detr_objects: {
    task: "object-detection",
    modelId: "Xenova/detr-resnet-50",
    dtype: "q8",
    vramMB: 210,
    role: "ui_layout_detection",
  },
  vision_ocr_trocr: {
    task: "image-to-text",
    modelId: "Xenova/trocr-base-printed",
    dtype: "q8",
    vramMB: 420,
    role: "receipt_and_sign_ocr",
  },
  vision_nsfw_guard: {
    task: "image-classification",
    modelId: "Falconsai/nsfw_image_detection",
    dtype: "q8",
    vramMB: 140,
    role: "upload_safety_gate",
  },

  // --- Text Classification, NER, Safety & Structured Utilities ---
  nlp_tox_guard: {
    task: "text-classification",
    modelId: "Xenova/toxic-bert",
    dtype: "q8",
    vramMB: 260,
    role: "comment_moderation",
  },
  nlp_prompt_guard: {
    task: "text-classification",
    modelId: "onnx-community/Prompt-Guard-86M-ONNX",
    dtype: "q8",
    vramMB: 230,
    role: "injection_defense",
  },
  nlp_ner_pii: {
    task: "token-classification",
    modelId: "Xenova/bert-base-NER",
    dtype: "q8",
    vramMB: 220,
    role: "entity_redaction",
  },
  nlp_zero_shot_router: {
    task: "zero-shot-classification",
    modelId: "Xenova/bart-large-mnli",
    dtype: "q8",
    vramMB: 620,
    role: "dynamic_topic_routing",
  },
  nlp_translate_nllb: {
    task: "translation",
    modelId: "Xenova/nllb-200-distilled-600M",
    dtype: "q4",
    vramMB: 680,
    role: "offline_localization",
  },
  nlp_summarizer_distilbart: {
    task: "summarization",
    modelId: "Xenova/distilbart-cnn-12-6",
    dtype: "q8",
    vramMB: 480,
    role: "tab_digest",
  },
};

// ----------------------------------------------------------------------------
// 2. Internal Utilities & Embedding Math
// ----------------------------------------------------------------------------
function getTransformersRuntime() {
  return globalThis.transformers || globalThis.HuggingFaceTransformers || null;
}

function tokenizeForEmbedding(text = "") {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2)
    .slice(0, 128);
}

function hashTextToVector(text = "", dim = WEBNN_DIM) {
  const vec = new Float32Array(dim);
  const tokens = tokenizeForEmbedding(text);
  if (!tokens.length) return vec;
  for (const tok of tokens) {
    let h1 = 2166136261;
    let h2 = 0x811c9dc5;
    for (let i = 0; i < tok.length; i++) {
      const code = tok.charCodeAt(i);
      h1 ^= code;
      h1 = Math.imul(h1, 16777619);
      h2 = Math.imul(h2 ^ (code + i), 2654435761);
    }
    const idx1 = Math.abs(h1) % dim;
    const idx2 = Math.abs(h2) % dim;
    const sign1 = (h1 & 1) === 0 ? 1 : -1;
    const sign2 = (h2 & 1) === 0 ? 0.5 : -0.5;
    vec[idx1] += sign1;
    vec[idx2] += sign2;
  }
  let norm = 0;
  for (let i = 0; i < dim; i++) norm += vec[i] * vec[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < dim; i++) vec[i] /= norm;
  return vec;
}

function cosineSimilarity(a, b) {
  if (!a || !b || a.length !== b.length) return 0;
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb);
  return denom > 0 ? dot / denom : 0;
}

// ----------------------------------------------------------------------------
// 3. WebNN / WebGPU Negotiation & Status
// ----------------------------------------------------------------------------
export function isWebNNAvailable() {
  try {
    const nav = typeof navigator !== "undefined" ? navigator : self?.navigator;
    return Boolean(
      globalThis.isSecureContext && nav && "ml" in nav && typeof nav.ml?.createContext === "function"
    );
  } catch (_) {
    return false;
  }
}

export async function initTransformersWebNN() {
  if (state.initialized) return getTransformersStatus();
  const t0 = performance.now();

  state.webnnSupported = isWebNNAvailable();
  try {
    state.webgpuSupported = Boolean(
      typeof navigator !== "undefined" && navigator.gpu && (await navigator.gpu.requestAdapter())
    );
  } catch (_) {
    state.webgpuSupported = false;
  }

  // Probe optional Transformers.js v3/v4 global or locally bundled module (MV3 CSP safe)
  try {
    const tfGlobal = getTransformersRuntime();
    if (tfGlobal && typeof tfGlobal.pipeline === "function") {
      state.transformersRuntimeDetected = true;
      state.transformersVersion = tfGlobal.env?.version || "v3/v4";
    }
  } catch (_) {}

  // Negotiate best WebNN device (NPU -> GPU -> accelerated -> CPU)
  if (state.webnnSupported) {
    const targets = [
      { deviceType: "npu", powerPreference: "high-performance" },
      { deviceType: "gpu", powerPreference: "high-performance" },
      { accelerated: true, powerPreference: "high-performance" },
      { deviceType: "cpu" },
    ];
    for (const opts of targets) {
      try {
        const ctx = await navigator.ml.createContext(opts);
        if (ctx) {
          cachedWebNNContext = ctx;
          state.webnnBackend = opts.deviceType || (opts.accelerated ? "accelerated" : "cpu");
          try {
            const limits = typeof ctx.opSupportLimits === "function" ? ctx.opSupportLimits() : null;
            state.webnnDiagnostics = limits
              ? {
                  backend: state.webnnBackend,
                  preferredInputLayout: limits.preferredInputLayout || "nchw",
                  supportsFloat16: Boolean(limits.input?.dataTypes?.includes?.("float16")),
                  supportsInt8: Boolean(limits.input?.dataTypes?.includes?.("int8")),
                  maxTensorBytes: limits.maxTensorByteLength || null,
                }
              : { backend: state.webnnBackend };
          } catch (_) {
            state.webnnDiagnostics = { backend: state.webnnBackend };
          }
          break;
        }
      } catch (_) {}
    }

    // Build reusable WebNN dot-product / cosine scoring graph on NPU/GPU
    if (cachedWebNNContext && typeof globalThis.MLGraphBuilder === "function") {
      try {
        const builder = new globalThis.MLGraphBuilder(cachedWebNNContext);
        const qDesc = { dataType: "float32", shape: [1, WEBNN_DIM] };
        const dDesc = { dataType: "float32", shape: [WEBNN_DIM, 1] };
        const outDesc = { dataType: "float32", shape: [1, 1] };
        const qIn = builder.input("q", qDesc);
        const dIn = builder.input("d", dDesc);
        const score = builder.matmul(qIn, dIn);
        cachedWebNNGraph = await builder.build({ score });
        if (typeof cachedWebNNContext.createTensor === "function") {
          cachedWebNNTensors = {
            q: await cachedWebNNContext.createTensor({ ...qDesc, writable: true }),
            d: await cachedWebNNContext.createTensor({ ...dDesc, writable: true }),
            score: await cachedWebNNContext.createTensor({ ...outDesc, readable: true }),
          };
        }
      } catch (_) {
        cachedWebNNGraph = null;
        cachedWebNNTensors = null;
      }
    }
  }

  if (state.webnnBackend === "npu") {
    state.preferredDevice = "webnn-npu";
  } else if (state.webnnBackend === "gpu") {
    state.preferredDevice = "webnn-gpu";
  } else if (state.webgpuSupported) {
    state.preferredDevice = "webgpu";
  } else if (state.webnnBackend) {
    state.preferredDevice = `webnn-${state.webnnBackend}`;
  } else {
    state.preferredDevice = "wasm";
  }

  state.lastBenchmarkMs = Number((performance.now() - t0).toFixed(1));
  state.initialized = true;
  return getTransformersStatus();
}

export function getTransformersStatus() {
  return {
    ok: true,
    initialized: state.initialized,
    webnnSupported: state.webnnSupported,
    webgpuSupported: state.webgpuSupported,
    preferredDevice: state.preferredDevice,
    webnnBackend: state.webnnBackend,
    webnnGraphReady: Boolean(cachedWebNNGraph && cachedWebNNTensors),
    webnnDiagnostics: state.webnnDiagnostics,
    transformersRuntimeDetected: state.transformersRuntimeDetected,
    transformersVersion: state.transformersVersion || "@huggingface/transformers (WebNN-bridge)",
    activePipelines: Array.from(activePipelines.keys()),
    catalogCount: Object.keys(PB_TRANSFORMERS_CATALOG).length,
    lastBenchmarkMs: state.lastBenchmarkMs,
    capabilities: [
      "webnn_npu_negotiation",
      "semantic_rerank_webnn",
      "local_vision_preanalysis",
      "cached_webllm_discovery",
      "vram_guardrail_check",
      ...(state.transformersRuntimeDetected
        ? ["huggingface_pipeline", "neural_embeddings", "local_image_gen", "whisper_stt", "kokoro_tts"]
        : []),
    ],
  };
}

// ----------------------------------------------------------------------------
// 4. Hardware Guardrail & Lazy Pipeline Loader
// ----------------------------------------------------------------------------
export function resolveNumericVramCapMB(rawCap, fallbackMB = 4096) {
  if (typeof rawCap === "number" && Number.isFinite(rawCap) && rawCap > 0) {
    return Math.round(rawCap);
  }
  if (rawCap && typeof rawCap === "object") {
    const nested =
      rawCap.maxVramMB ??
      rawCap.vramMB ??
      rawCap.capMB ??
      rawCap.availableCapMB ??
      rawCap.capacity?.vramMB ??
      rawCap.gpuInfo?.vramMB;
    if (typeof nested === "number" && Number.isFinite(nested) && nested > 0) {
      return Math.round(nested);
    }
  }
  if (typeof rawCap === "string") {
    const parsed = Number(rawCap.replace(/[^\d.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0) return Math.round(parsed);
  }
  try {
    const globalCap =
      Number(globalThis?.gpuCapabilitySize) ||
      Number(globalThis?.gpuContext?.capacity?.vramMB) ||
      0;
    if (Number.isFinite(globalCap) && globalCap > 0) return Math.round(globalCap);
  } catch (_) {}
  return fallbackMB;
}

export function checkModelHardwareFit(catalogKey, maxVramMB = null) {
  const entry = PB_TRANSFORMERS_CATALOG[catalogKey];
  if (!entry) return { ok: false, reason: "Model not found in catalog." };

  const numericCapMB = resolveNumericVramCapMB(maxVramMB, 4096);
  const fitsGuardrail = entry.vramMB <= numericCapMB;
  return {
    ok: fitsGuardrail,
    modelId: entry.modelId,
    requiredMB: entry.vramMB,
    availableCapMB: numericCapMB,
    recommendation: fitsGuardrail
      ? `Safe to load on ${state.preferredDevice} (${numericCapMB}MB GPU budget).`
      : `Exceeds ${numericCapMB}MB GPU budget (needs ~${entry.vramMB}MB). Raise GPU guardrail or route to higher-tier Swarm node.`,
  };
}

export async function loadPipeline(catalogKey, optionsOrProgress = null, legacyMaxVramMB = null) {
  if (!state.initialized) await initTransformersWebNN();
  const tf = getTransformersRuntime();
  if (!tf || typeof tf.pipeline !== "function") {
    return { ok: false, error: "Transformers.js runtime not bundled or detected on globalThis." };
  }

  const opts =
    optionsOrProgress && typeof optionsOrProgress === "object"
      ? optionsOrProgress
      : { onProgress: typeof optionsOrProgress === "function" ? optionsOrProgress : null, maxVramMB: legacyMaxVramMB };
  const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : null;
  const ignoreGuardrail = Boolean(opts.ignoreHeroGpuGuardrail || opts.ignoreGuardrail);
  const numericCapMB = resolveNumericVramCapMB(opts.maxVramMB ?? legacyMaxVramMB, 4096);

  const fit = checkModelHardwareFit(catalogKey, numericCapMB);
  if (!fit.ok && !ignoreGuardrail) return { ok: false, error: fit.recommendation, fit };

  if (activePipelines.has(catalogKey)) {
    return { ok: true, pipe: activePipelines.get(catalogKey), cached: true };
  }

  const entry = PB_TRANSFORMERS_CATALOG[catalogKey];
  const device = state.webgpuSupported
    ? "webgpu"
    : state.webnnBackend === "npu"
    ? "webnn-npu"
    : "wasm";

  try {
    const pipe = await tf.pipeline(entry.task, entry.modelId, {
      device,
      dtype: entry.dtype,
      progress_callback: onProgress || undefined,
    });
    activePipelines.set(catalogKey, pipe);
    return { ok: true, pipe, device, modelId: entry.modelId };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

// ----------------------------------------------------------------------------
// 5. Semantic Similarity & Re-Ranking (WebNN + MiniLM/BGE Upgrade)
// ----------------------------------------------------------------------------
export async function scoreTextSimilarityWebNN(queryText, candidateText) {
  if (!state.initialized) await initTransformersWebNN();
  const qVec = hashTextToVector(queryText, WEBNN_DIM);
  const dVec = hashTextToVector(candidateText, WEBNN_DIM);

  if (cachedWebNNContext && cachedWebNNGraph && cachedWebNNTensors) {
    try {
      cachedWebNNContext.writeTensor(cachedWebNNTensors.q, qVec);
      cachedWebNNContext.writeTensor(cachedWebNNTensors.d, dVec);
      cachedWebNNContext.dispatch(
        cachedWebNNGraph,
        { q: cachedWebNNTensors.q, d: cachedWebNNTensors.d },
        { score: cachedWebNNTensors.score }
      );
      const buf = await cachedWebNNContext.readTensor(cachedWebNNTensors.score);
      const val = new Float32Array(buf)[0];
      if (Number.isFinite(val)) return { score: val, device: state.preferredDevice };
    } catch (_) {}
  }

  return { score: cosineSimilarity(qVec, dVec), device: state.preferredDevice || "cpu-f32" };
}

export async function scoreTextSimilaritySmart(queryText, candidateText) {
  const tf = getTransformersRuntime();
  if (tf && activePipelines.has("embed_fast")) {
    try {
      const pipe = activePipelines.get("embed_fast");
      const [qOut, dOut] = await Promise.all([
        pipe(queryText, { pooling: "mean", normalize: true }),
        pipe(candidateText, { pooling: "mean", normalize: true }),
      ]);
      const score = cosineSimilarity(qOut.data, dOut.data);
      return { score: Number(score.toFixed(4)), device: `${state.preferredDevice}+minilm` };
    } catch (_) {}
  }
  return scoreTextSimilarityWebNN(queryText, candidateText);
}

export async function rerankSnippetsWebNN(query, items = []) {
  if (!Array.isArray(items) || !items.length) return [];
  if (!state.initialized) await initTransformersWebNN();

  const tf = getTransformersRuntime();
  const embedPipe = tf && activePipelines.has("embed_fast") ? activePipelines.get("embed_fast") : null;

  let qVec = null;
  if (embedPipe) {
    try {
      const out = await embedPipe(query, { pooling: "mean", normalize: true });
      qVec = out?.data || null;
    } catch (_) {
      qVec = null;
    }
  }
  if (!qVec) qVec = hashTextToVector(query, WEBNN_DIM);

  const scored = [];
  for (const item of items) {
    const text = `${item.title || item.text || ""} ${item.snippet || item.href || ""}`;
    let dVec = null;
    let device = state.preferredDevice || "cpu-f32";

    if (embedPipe) {
      try {
        const out = await embedPipe(text, { pooling: "mean", normalize: true });
        dVec = out?.data || null;
        if (dVec) device = `${state.preferredDevice}+minilm`;
      } catch (_) {
        dVec = null;
      }
    }
    if (!dVec) dVec = hashTextToVector(text, WEBNN_DIM);

    const score = cosineSimilarity(qVec, dVec);
    scored.push({ ...item, semanticScore: Number(score.toFixed(4)), semanticDevice: device });
  }

  return scored.sort((a, b) => b.semanticScore - a.semanticScore);
}

// ----------------------------------------------------------------------------
// 6. Local Image Generation (SD-Turbo / Janus-Pro-1B) & Audio (Whisper STT)
// ----------------------------------------------------------------------------
export async function generateImageLocal(
  prompt,
  { modelKey = "img_sd_turbo", maxVramMB = 3072, onProgress = null } = {}
) {
  const loaded = await loadPipeline(modelKey, { maxVramMB, onProgress });
  if (!loaded.ok) return loaded;

  const t0 = performance.now();
  try {
    const entry = PB_TRANSFORMERS_CATALOG[modelKey];
    const result = await loaded.pipe(prompt, {
      num_inference_steps: entry.steps || 2,
      guidance_scale: 0.0,
    });
    return {
      ok: true,
      modelId: entry.modelId,
      device: loaded.device,
      durationMs: Number((performance.now() - t0).toFixed(1)),
      image: result?.image || result,
    };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

export async function transcribeAudioLocal(audioInput, opts = {}) {
  const loaded = await loadPipeline("stt_whisper", opts);
  if (!loaded.ok) return loaded;
  const out = await loaded.pipe(audioInput, { chunk_length_s: 30, stride_length_s: 5 });
  return { ok: true, text: out?.text || "", device: loaded.device };
}

// ----------------------------------------------------------------------------
// 7. Local Vision Image Pre-Analyzer (Zero external upload)
// ----------------------------------------------------------------------------
export async function analyzeImageLocalVision(imageDataUrl = "") {
  if (!state.initialized) await initTransformersWebNN();
  const t0 = performance.now();
  const raw = String(imageDataUrl || "").trim();
  if (!raw || !raw.startsWith("data:image/")) {
    return { ok: false, error: "Expected a data:image/* URL." };
  }

  try {
    const resp = await fetch(raw);
    const blob = await resp.blob();
    let bitmap = null;
    if (typeof createImageBitmap === "function") {
      bitmap = await createImageBitmap(blob);
    }
    const width = bitmap?.width || 0;
    const height = bitmap?.height || 0;
    const sampleW = 64;
    const sampleH = 64;

    let avgR = 0, avgG = 0, avgB = 0;
    let brightPixels = 0;
    let darkPixels = 0;
    let edgeHits = 0;
    const colorBuckets = new Map();

    if (bitmap && typeof OffscreenCanvas !== "undefined") {
      const canvas = new OffscreenCanvas(sampleW, sampleH);
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(bitmap, 0, 0, sampleW, sampleH);
      const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
      const total = sampleW * sampleH;
      let prevLum = 0;

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2];
        avgR += r; avgG += g; avgB += b;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        if (lum > 205) brightPixels++;
        if (lum < 55) darkPixels++;
        if (i > 0 && Math.abs(lum - prevLum) > 48) edgeHits++;
        prevLum = lum;

        const qr = (r >> 5) << 5;
        const qg = (g >> 5) << 5;
        const qb = (b >> 5) << 5;
        const hex = `#${qr.toString(16).padStart(2, "0")}${qg.toString(16).padStart(2, "0")}${qb.toString(16).padStart(2, "0")}`;
        colorBuckets.set(hex, (colorBuckets.get(hex) || 0) + 1);
      }

      avgR = Math.round(avgR / total);
      avgG = Math.round(avgG / total);
      avgB = Math.round(avgB / total);
      bitmap.close?.();

      const brightRatio = Number((brightPixels / total).toFixed(2));
      const darkRatio = Number((darkPixels / total).toFixed(2));
      const edgeDensity = Number((edgeHits / total).toFixed(2));
      const aspect = height > 0 ? Number((width / height).toFixed(2)) : 1;

      const dominantColors = [...colorBuckets.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([hex]) => hex);

      let inferredCategory = "photo_or_graphic";
      if (brightRatio >= 0.45 && edgeDensity >= 0.14) {
        inferredCategory = aspect < 0.85 ? "receipt_or_vertical_document" : "document_or_screenshot";
      } else if (darkRatio >= 0.45 && edgeDensity >= 0.12) {
        inferredCategory = "dark_ui_or_terminal_screenshot";
      } else if (aspect >= 0.8 && aspect <= 1.25 && width <= 1024) {
        inferredCategory = "square_avatar_or_icon";
      }

      return {
        ok: true,
        engine: state.preferredDevice,
        width,
        height,
        aspectRatio: aspect,
        bytes: blob.size,
        mimeType: blob.type || "image/png",
        averageRgb: { r: avgR, g: avgG, b: avgB },
        dominantColors,
        brightRatio,
        darkRatio,
        edgeDensity,
        inferredCategory,
        durationMs: Number((performance.now() - t0).toFixed(1)),
        summary: `${width}x${height} ${blob.type || "image"} (${Math.round(blob.size / 1024)} KB) — likely ${inferredCategory.replace(/_/g, " ")}; dominant tones ${dominantColors.join(", ")}.`,
      };
    }

    if (bitmap) bitmap.close?.();
    return {
      ok: true,
      engine: state.preferredDevice,
      width,
      height,
      bytes: blob.size,
      mimeType: blob.type || "image/png",
      inferredCategory: "image_ready_for_phi35_vision",
      durationMs: Number((performance.now() - t0).toFixed(1)),
      summary: `${width}x${height} ${blob.type || "image"} (${Math.round(blob.size / 1024)} KB) ready for local vision.`,
    };
  } catch (err) {
    return { ok: false, error: err?.message || String(err) };
  }
}

// ----------------------------------------------------------------------------
// 8. WebLLM CacheStorage + IndexedDB Scanner
// ----------------------------------------------------------------------------
export async function detectCachedWebLLMModels() {
  const haystackParts = [];

  try {
    if (typeof caches !== "undefined" && typeof caches.keys === "function") {
      const names = await caches.keys();
      for (const name of names) {
        if (!/webllm|mlc|tvm|model/i.test(name)) continue;
        try {
          const cache = await caches.open(name);
          const reqs = await cache.keys();
          for (const req of reqs) {
            if (req?.url) haystackParts.push(req.url.toLowerCase());
          }
        } catch (_) {}
      }
    }
  } catch (_) {}

  try {
    if (typeof indexedDB !== "undefined" && typeof indexedDB.databases === "function") {
      const dbs = await indexedDB.databases();
      for (const info of dbs || []) {
        const dbName = String(info?.name || "");
        if (!/webllm|mlc/i.test(dbName)) continue;
        await new Promise((resolve) => {
          const req = indexedDB.open(dbName);
          req.onerror = () => resolve();
          req.onsuccess = () => {
            try {
              const db = req.result;
              const stores = Array.from(db.objectStoreNames || []);
              if (!stores.length) {
                db.close();
                resolve();
                return;
              }
              let pending = stores.length;
              for (const sName of stores) {
                try {
                  const tx = db.transaction(sName, "readonly");
                  const kReq = tx.objectStore(sName).getAllKeys();
                  kReq.onsuccess = () => {
                    for (const k of kReq.result || []) {
                      haystackParts.push(String(k || "").toLowerCase());
                    }
                    if (--pending === 0) { db.close(); resolve(); }
                  };
                  kReq.onerror = () => { if (--pending === 0) { db.close(); resolve(); } };
                } catch (_) {
                  if (--pending === 0) { db.close(); resolve(); }
                }
              }
            } catch (_) {
              resolve();
            }
          };
        });
      }
    }
  } catch (_) {}

  const combined = haystackParts.join("\n");
  const cachedModels = [];

  for (const [key, entry] of Object.entries(HIGHER_MODELS || {})) {
    const ids = [entry.modelId, entry.f32ModelId].filter(Boolean);
    const matched = ids.some((id) => {
      const low = String(id).toLowerCase();
      const base = low.replace(/-mlc$/i, "");
      return combined.includes(low) || (base.length > 8 && combined.includes(base));
    });
    if (matched) {
      cachedModels.push({
        key,
        label: entry.label || key,
        role: entry.role || "general",
        vramMB: entry.vramMB || 0,
        vision: Boolean(entry.vision || /vision/i.test(key)),
        modelId: entry.modelId,
      });
    }
  }

  return cachedModels;
}

// ----------------------------------------------------------------------------
// 9. Global Export
// ----------------------------------------------------------------------------
if (typeof globalThis !== "undefined") {
  globalThis.PBTransformers = {
    PB_TRANSFORMERS_CATALOG,
    initTransformersWebNN,
    getTransformersStatus,
    checkModelHardwareFit,
    loadPipeline,
    scoreTextSimilarityWebNN,
    scoreTextSimilaritySmart,
    rerankSnippetsWebNN,
    generateImageLocal,
    transcribeAudioLocal,
    analyzeImageLocalVision,
    detectCachedWebLLMModels,
    isWebNNAvailable,
  };
}