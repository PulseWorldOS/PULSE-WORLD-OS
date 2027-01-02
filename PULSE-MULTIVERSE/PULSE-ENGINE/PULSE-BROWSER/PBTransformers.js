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
let transformersLoadPromise = null;
const activePipelines = new Map();
const activePipelineMeta = new Map();
const loadingPipelines = new Map();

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
  audio_muse_musicgen: {
    task: "text-to-audio",
    modelId: "Xenova/musicgen-small",
    dtype: "q8",
    vramMB: 1400,
    params: "300M",
    role: "muse_music_generation",
  },
  audio_muse_musicgen_fp16: {
    task: "text-to-audio",
    modelId: "onnx-community/musicgen-small",
    dtype: "fp16",
    vramMB: 1900,
    params: "300M",
    role: "muse_music_fp16",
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
// 2. Local MV3 Transformers.js v4 Runtime Loader & Catalog Resolution
// ----------------------------------------------------------------------------
export function resolveVendorTransformersBase() {
  try {
    const isExtOrigin = typeof location !== "undefined" && location.protocol === "chrome-extension:";
    if (isExtOrigin && typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.getURL === "function") {
      return chrome.runtime.getURL("vendor/transformers/");
    }
  } catch (_) {}
  try {
    if (typeof import.meta !== "undefined" && import.meta.url) {
      return new URL("./vendor/transformers/", import.meta.url).href;
    }
  } catch (_) {}
  return "https://www.pulseworld.net/PULSE-ENGINE/PULSE-BROWSER/vendor/transformers/";
}

function getTransformersRuntime() {
  return globalThis.transformers || globalThis.HuggingFaceTransformers || null;
}

export async function ensureTransformersRuntime() {
  const existing = getTransformersRuntime();
  if (existing && typeof existing.pipeline === "function") {
    state.transformersRuntimeDetected = true;
    state.transformersVersion = existing.env?.version || state.transformersVersion || "4.4.0";
    return existing;
  }
  if (transformersLoadPromise) return transformersLoadPromise;

  transformersLoadPromise = (async () => {
    const vendorBase = resolveVendorTransformersBase();
    const entryUrl = `${vendorBase}transformers.web.min.js`;
    try {
      const mod = await import(entryUrl);
      const tf = mod?.pipeline ? mod : mod?.default || mod;
      if (!tf || typeof tf.pipeline !== "function") {
        throw new Error("Loaded vendor/transformers/transformers.web.min.js did not export pipeline()");
      }

      // Configure Chrome MV3 CSP-safe ONNX Runtime Web paths (zero remote JS, zero blob: scripts)
      if (tf.env) {
        tf.env.allowLocalModels = false;
        tf.env.allowRemoteModels = true;
        tf.env.useBrowserCache = typeof caches !== "undefined";
        // CRITICAL for Chrome MV3 CSP (`script-src 'self' 'wasm-unsafe-eval'`):
        // Never rewrite .mjs factory into a blob: URL!
        tf.env.useWasmCache = false;
        const wasmEnv = tf.env.backends?.onnx?.wasm;
        if (wasmEnv) {
          wasmEnv.proxy = false;
          wasmEnv.numThreads = 1;
          wasmEnv.wasmPaths = {
            mjs: `${vendorBase}ort-wasm-simd-threaded.asyncify.mjs`,
            wasm: `${vendorBase}ort-wasm-simd-threaded.asyncify.wasm`,
          };
        }
        if (tf.env.backends?.onnx?.webgpu) {
          tf.env.backends.onnx.webgpu.powerPreference = "high-performance";
        }
      }

      globalThis.transformers = tf;
      state.transformersRuntimeDetected = true;
      state.transformersVersion = tf.env?.version || "4.4.0";
      state.error = null;
      return tf;
    } catch (err) {
      state.error = err?.message || String(err);
      transformersLoadPromise = null;
      return null;
    }
  })();

  return transformersLoadPromise;
}

export function isTransformersModelKey(key) {
  if (!key || typeof key !== "string") return false;
  if (PB_TRANSFORMERS_CATALOG[key]) return true;
  if (/^tf:/i.test(key)) return true;
  // Support direct HuggingFace ONNX repo IDs from FutureAICatalog (e.g. "onnx-community/Qwen3-4B-ONNX")
  if (key.includes("/") && !/-MLC$/i.test(key)) return true;
  return false;
}

export function resolveCatalogEntry(keyOrModelId, overrides = {}) {
  const rawKey = String(keyOrModelId || "").trim().replace(/^tf:/i, "");
  if (!rawKey) return null;
  if (PB_TRANSFORMERS_CATALOG[rawKey]) {
    return { catalogKey: rawKey, ...PB_TRANSFORMERS_CATALOG[rawKey], ...overrides };
  }
  for (const [k, entry] of Object.entries(PB_TRANSFORMERS_CATALOG)) {
    if (String(entry.modelId || "").toLowerCase() === rawKey.toLowerCase()) {
      return { catalogKey: k, ...entry, ...overrides };
    }
  }
  // Dynamic HuggingFace model ID support (e.g. clicked straight from FutureAICatalog!)
  if (rawKey.includes("/")) {
    const low = rawKey.toLowerCase();
    let task = overrides.task || "text-generation";
    if (!overrides.task) {
      if (/whisper|moonshine|wav2vec|asr/.test(low)) task = "automatic-speech-recognition";
      else if (/kokoro|speecht5|tts|bark|musicgen|muse/.test(low)) task = "text-to-speech";
      else if (/embed|minilm|bge-small|bge-base|gte-|arctic-embed|nomic-embed/.test(low)) task = "feature-extraction";
      else if (/rerank|ms-marco|toxic|prompt-guard/.test(low)) task = "text-classification";
      else if (/florence|trocr|ocr/.test(low)) task = "image-to-text";
      else if (/vl|vision|smolvlm|moondream|paligemma/.test(low)) task = "image-text-to-text";
      else if (/sd-turbo|sdxl|flux|dreamshaper/.test(low)) task = "text-to-image";
      else if (/depth-anything/.test(low)) task = "depth-estimation";
      else if (/detr/.test(low)) task = "object-detection";
      else if (/nllb|opus-mt/.test(low)) task = "translation";
      else if (/bart-large-mnli/.test(low)) task = "zero-shot-classification";
      else if (/distilbart|pegasus/.test(low)) task = "summarization";
    }
    const dtype = overrides.dtype || (/q4|onnx|instruct|32b|27b|24b|14b|12b|8b|7b|4b|3b|1\.7b|1b|0\.6b/i.test(low) ? "q4f16" : "q8");
    return {
      catalogKey: rawKey,
      task,
      modelId: rawKey,
      dtype,
      vramMB: overrides.vramMB || 2048,
      role: overrides.role || task,
      dynamic: true,
    };
  }
  return null;
}

export function formatTransformersLabel(keyOrModelId) {
  const entry = resolveCatalogEntry(keyOrModelId);
  if (!entry) return String(keyOrModelId || "Transformers Model");
  const shortRepo = String(entry.modelId || entry.catalogKey).split("/").pop();
  const sizeTag = entry.params ? ` ${entry.params}` : "";
  const dtypeTag = entry.dtype ? ` • ${entry.dtype}` : "";
  return `${shortRepo}${sizeTag} (Transformers${dtypeTag})`;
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

  // Auto-load locally bundled @huggingface/transformers v4 runtime (MV3 CSP safe)
  try {
    const tfLoaded = await ensureTransformersRuntime();
    if (tfLoaded && typeof tfLoaded.pipeline === "function") {
      state.transformersRuntimeDetected = true;
      state.transformersVersion = tfLoaded.env?.version || "4.4.0";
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
  const entry = resolveCatalogEntry(catalogKey);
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

function buildDeviceCandidates(entry, preferredOverride = null) {
  const ordered = [];
  const pushUnique = (d) => {
    if (d && !ordered.includes(d)) ordered.push(d);
  };
  if (preferredOverride) pushUnique(preferredOverride);

  const isLightweightNpuFriendly =
    (entry.vramMB || 0) <= 650 &&
    ["feature-extraction", "text-classification", "token-classification", "voice-activity-detection", "image-classification", "depth-estimation"].includes(entry.task);

  if (isLightweightNpuFriendly && state.webnnBackend === "npu") {
    pushUnique("webnn-npu");
  }
  if (state.webgpuSupported) pushUnique("webgpu");
  if (state.webnnSupported) {
    if (state.webnnBackend === "gpu") pushUnique("webnn-gpu");
    if (state.webnnBackend === "npu") pushUnique("webnn-npu");
    pushUnique("webnn");
  }
  pushUnique("wasm");
  return ordered;
}

function buildDtypeCandidates(entry, device) {
  const list = [];
  const pushUnique = (v) => {
    if (!list.includes(v)) list.push(v);
  };
  if (entry.dtype) {
    // On pure WASM CPU, fp16/q4f16 may not be supported for all ops; prefer q8/q4/fp32 fallback first!
    if (device === "wasm" && (entry.dtype === "q4f16" || entry.dtype === "fp16")) {
      pushUnique("q8");
      pushUnique("q4");
      pushUnique("fp32");
    }
    pushUnique(entry.dtype);
  }
  if (entry.task === "text-generation" || entry.task === "image-text-to-text") {
    if (device === "wasm") {
      pushUnique("q4");
      pushUnique("q8");
      pushUnique("fp32");
    } else {
      pushUnique("q4f16");
      pushUnique("q4");
      pushUnique("fp16");
    }
  } else {
    pushUnique("q8");
    pushUnique("fp32");
    pushUnique("fp16");
  }
  pushUnique(undefined);
  return list;
}

export async function unloadPipeline(catalogKey) {
  const entry = resolveCatalogEntry(catalogKey);
  const key = entry?.catalogKey || catalogKey;
  const pipe = activePipelines.get(key);
  activePipelines.delete(key);
  activePipelineMeta.delete(key);
  if (pipe) {
    try {
      if (typeof pipe.dispose === "function") await pipe.dispose();
      else if (typeof pipe.model?.dispose === "function") await pipe.model.dispose();
    } catch (_) {}
  }
  return { ok: true, unloaded: key };
}

export async function unloadAllPipelines() {
  const keys = Array.from(activePipelines.keys());
  for (const k of keys) {
    await unloadPipeline(k);
  }
  return { ok: true, unloadedCount: keys.length };
}

export async function loadPipeline(catalogKey, optionsOrProgress = null, legacyMaxVramMB = null) {
  if (!state.initialized) await initTransformersWebNN();
  const tf = await ensureTransformersRuntime();
  if (!tf || typeof tf.pipeline !== "function") {
    return {
      ok: false,
      error: `Transformers.js local runtime failed to load (${state.error || "check vendor/transformers/transformers.web.min.js"}).`,
    };
  }

  const opts =
    optionsOrProgress && typeof optionsOrProgress === "object"
      ? optionsOrProgress
      : { onProgress: typeof optionsOrProgress === "function" ? optionsOrProgress : null, maxVramMB: legacyMaxVramMB };
  const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : null;
  const ignoreGuardrail = Boolean(opts.ignoreHeroGpuGuardrail || opts.ignoreGuardrail);
  const numericCapMB = resolveNumericVramCapMB(opts.maxVramMB ?? legacyMaxVramMB, 4096);

  const entry = resolveCatalogEntry(catalogKey, {
    task: opts.task,
    dtype: opts.dtype,
    vramMB: opts.vramMB,
  });
  if (!entry) {
    return { ok: false, error: `Unknown Transformers model key: ${catalogKey}` };
  }
  const canonicalKey = entry.catalogKey;

  const fit = checkModelHardwareFit(canonicalKey, numericCapMB);
  if (!fit.ok && !ignoreGuardrail) return { ok: false, error: fit.recommendation, fit };

  if (activePipelines.has(canonicalKey)) {
    const meta = activePipelineMeta.get(canonicalKey) || {};
    return {
      ok: true,
      pipe: activePipelines.get(canonicalKey),
      cached: true,
      device: meta.device || state.preferredDevice,
      dtype: meta.dtype || entry.dtype,
      modelId: entry.modelId,
      catalogKey: canonicalKey,
      label: formatTransformersLabel(canonicalKey),
    };
  }

  if (loadingPipelines.has(canonicalKey)) {
    return loadingPipelines.get(canonicalKey);
  }

  const loadPromise = (async () => {
    // Free previous heavy generative pipelines (>1.5GB) before loading another heavy model so VRAM stays clean
    if ((entry.vramMB || 0) >= 1500) {
      for (const [existingKey, meta] of activePipelineMeta.entries()) {
        if (existingKey !== canonicalKey && (meta?.entry?.vramMB || 0) >= 1500) {
          await unloadPipeline(existingKey);
        }
      }
    }

    const deviceCandidates = buildDeviceCandidates(entry, opts.device || null);
    let lastErr = null;
    const fileProgressMap = new Map();

    const wrappedProgress = (evt) => {
      if (!onProgress || !evt) return;
      try {
        const fileName = evt.file || evt.name || "";
        let pct = 0;
        if (typeof evt.progress === "number" && Number.isFinite(evt.progress)) {
          pct = evt.progress > 1 ? evt.progress : evt.progress * 100;
        } else if (evt.status === "done" || evt.status === "ready") {
          pct = 100;
        }
        if (fileName) {
          fileProgressMap.set(fileName, {
            loaded: Number(evt.loaded || 0),
            total: Number(evt.total || 0),
            pct: Math.max(0, Math.min(100, pct)),
            done: evt.status === "done" || pct >= 100,
          });
        }
        let sumLoaded = 0;
        let sumTotal = 0;
        let avgPct = pct;
        if (fileProgressMap.size > 0) {
          let pctTotal = 0;
          for (const st of fileProgressMap.values()) {
            sumLoaded += st.loaded;
            sumTotal += st.total;
            pctTotal += st.pct;
          }
          avgPct = sumTotal > 0 ? (sumLoaded / sumTotal) * 100 : pctTotal / fileProgressMap.size;
        }
        const normalized = Math.max(0, Math.min(1, avgPct / 100));
        const shortFile = fileName ? fileName.split("/").pop() : entry.modelId;
        const text =
          evt.status === "ready"
            ? `${formatTransformersLabel(canonicalKey)} Ready 🧠`
            : `Loading ${shortFile} (${Math.round(normalized * 100)}%)…`;
        onProgress({
          ...evt,
          stage: evt.status === "ready" ? "ready" : "loading",
          progress: normalized,
          pct: Math.round(normalized * 100),
          file: fileName,
          loaded: sumLoaded,
          total: sumTotal,
          text,
        });
      } catch (_) {}
    };

    for (const device of deviceCandidates) {
      const dtypeCandidates = buildDtypeCandidates(entry, device);
      // Try up to 3 precision variants on WASM (2 on GPU) so non-WebGPU PCs fall back cleanly
      const maxTries = device === "wasm" ? 3 : 2;
      for (const dtype of dtypeCandidates.slice(0, maxTries)) {
        try {
          const pipeOpts = {
            device,
            progress_callback: wrappedProgress,
          };
          if (dtype) pipeOpts.dtype = dtype;
          const pipe = await tf.pipeline(entry.task, entry.modelId, pipeOpts);
          activePipelines.set(canonicalKey, pipe);
          activePipelineMeta.set(canonicalKey, {
            entry,
            device,
            dtype: dtype || "auto",
            modelId: entry.modelId,
            loadedAt: Date.now(),
          });
          if (onProgress) {
            onProgress({
              stage: "ready",
              progress: 1,
              pct: 100,
              text: `${formatTransformersLabel(canonicalKey)} Ready on ${device.toUpperCase()} 🧠`,
            });
          }
          return {
            ok: true,
            pipe,
            device,
            dtype: dtype || "auto",
            modelId: entry.modelId,
            catalogKey: canonicalKey,
            label: formatTransformersLabel(canonicalKey),
          };
        } catch (err) {
          lastErr = err;
          const errMsg = String(err?.message || err || "");
          // If the HuggingFace repo doesn't exist or is gated (401/403/404), don't retry other backends
          if (/\b(401|403|404|Unauthorized|not found)\b/i.test(errMsg)) {
            break;
          }
        }
      }
      if (lastErr && /\b(401|403|404|Unauthorized|not found)\b/i.test(String(lastErr?.message || lastErr))) {
        break;
      }
    }

    return {
      ok: false,
      error: lastErr?.message || String(lastErr || "Failed to load Transformers.js pipeline"),
      modelId: entry.modelId,
      catalogKey: canonicalKey,
    };
  })().finally(() => {
    loadingPipelines.delete(canonicalKey);
  });

  loadingPipelines.set(canonicalKey, loadPromise);
  return loadPromise;
}

// ----------------------------------------------------------------------------
// 4B. Unified Real Transformers.js Streaming Chat & Task Inference
// ----------------------------------------------------------------------------
function extractPromptTextAndImage(promptOrMessages) {
  let text = "";
  let imageUrl = null;
  if (typeof promptOrMessages === "string") {
    text = promptOrMessages;
  } else if (Array.isArray(promptOrMessages)) {
    const parts = [];
    for (const part of promptOrMessages) {
      if (!part) continue;
      if (typeof part === "string") {
        parts.push(part);
      } else if (part.type === "text" && part.text) {
        parts.push(String(part.text));
      } else if (part.type === "image_url" && part.image_url?.url) {
        imageUrl = part.image_url.url;
      } else if (part.type === "image" && (part.image || part.url)) {
        imageUrl = part.image || part.url;
      } else if (part.role && part.content) {
        parts.push(String(part.content));
      }
    }
    text = parts.join("\n").trim();
  } else if (promptOrMessages && typeof promptOrMessages === "object") {
    text = String(promptOrMessages.prompt || promptOrMessages.text || "").trim();
    imageUrl = promptOrMessages.imageDataUrl || promptOrMessages.imageUrl || promptOrMessages.image || null;
  }
  return { text: text.trim(), imageUrl };
}

export async function runTransformersInference(catalogKey, promptOrMessages, opts = {}) {
  const t0 = performance.now();
  const entry = resolveCatalogEntry(catalogKey);
  if (!entry) {
    return { ok: false, error: `Unknown Transformers model: ${catalogKey}` };
  }

  const loaded = await loadPipeline(entry.catalogKey, {
    maxVramMB: opts.maxVramMB,
    ignoreHeroGpuGuardrail: opts.ignoreHeroGpuGuardrail ?? true,
    onProgress: opts.onProgress || null,
    device: opts.device || null,
  });
  if (!loaded.ok) return loaded;

  const pipe = loaded.pipe;
  const tf = getTransformersRuntime();
  const { text: userPrompt, imageUrl } = extractPromptTextAndImage(promptOrMessages);
  const effectiveImage = opts.imageDataUrl || imageUrl || null;
  const maxNewTokens = Math.max(32, Math.min(2048, Number(opts.maxTokens || opts.max_new_tokens || 512)));
  const temperature = typeof opts.temperature === "number" ? opts.temperature : 0.6;
  const onToken = typeof opts.onToken === "function" ? opts.onToken : null;

  try {
    // 1. Conversational & Reasoning Text Generation (Qwen3, Gemma 3, Phi-4, DeepSeek-R1, Llama 3.2, Mistral, SmolLM2)
    if (entry.task === "text-generation") {
      const systemPieces = [
        opts.systemPrompt ||
          "You are PulseBrowser OS Higher AI running locally on the user's device via Transformers.js ONNX WebGPU/WebNN. Be clear, direct, accurate, and helpful.",
      ];
      if (opts.sharedContext && typeof opts.sharedContext === "string" && opts.sharedContext.trim()) {
        systemPieces.push(opts.sharedContext.trim().slice(0, 1800));
      }
      const messages = [{ role: "system", content: systemPieces.join("\n\n") }];
      if (Array.isArray(opts.recentTurns)) {
        for (const turn of opts.recentTurns.slice(-4)) {
          if (turn && turn.role && turn.content) {
            messages.push({ role: turn.role === "assistant" ? "assistant" : "user", content: String(turn.content).slice(0, 600) });
          }
        }
      }
      messages.push({ role: "user", content: userPrompt || "Hello!" });

      let streamedText = "";
      let streamer = undefined;
      if (onToken && tf?.TextStreamer && pipe.tokenizer) {
        try {
          streamer = new tf.TextStreamer(pipe.tokenizer, {
            skip_prompt: true,
            skip_special_tokens: true,
            callback_function: (chunk) => {
              if (!chunk) return;
              streamedText += chunk;
              try { onToken(chunk, streamedText); } catch (_) {}
            },
          });
        } catch (_) {
          streamer = undefined;
        }
      }

      const genOpts = {
        max_new_tokens: maxNewTokens,
        do_sample: temperature > 0.05,
        ...(temperature > 0.05 ? { temperature, top_p: 0.9 } : {}),
        return_full_text: false,
        ...(streamer ? { streamer } : {}),
      };

      let rawOut;
      try {
        rawOut = await pipe(messages, genOpts);
      } catch (chatFmtErr) {
        // Fallback for older base models without a chat_template in tokenizer_config.json
        const flatPrompt = `${systemPieces.join("\n")}\n\nUser: ${userPrompt}\nAssistant:`;
        rawOut = await pipe(flatPrompt, genOpts);
      }

      let finalText = streamedText.trim();
      if (!finalText) {
        const first = Array.isArray(rawOut) ? rawOut[0] : rawOut;
        const gt = first?.generated_text;
        if (Array.isArray(gt)) {
          const lastMsg = gt[gt.length - 1];
          finalText = String(lastMsg?.content || "").trim();
        } else if (typeof gt === "string") {
          finalText = gt.trim();
        } else {
          finalText = String(first?.text || first || "").trim();
        }
      }

      return {
        ok: true,
        text: finalText,
        modelKey: entry.catalogKey,
        modelId: entry.modelId,
        modelLabel: loaded.label,
        device: loaded.device,
        dtype: loaded.dtype,
        engine: "transformers",
        durationMs: Number((performance.now() - t0).toFixed(1)),
      };
    }

    // 2. Vision-Language & Image-to-Text / OCR (Qwen2.5-VL, SmolVLM2, Florence-2, TrOCR, Moondream2)
    if (entry.task === "image-text-to-text" || entry.task === "image-to-text") {
      if (!effectiveImage) {
        return {
          ok: false,
          error: `Attach or capture an image first to run ${loaded.label}.`,
          modelKey: entry.catalogKey,
        };
      }
      const imgInput = tf?.RawImage?.fromURL ? await tf.RawImage.fromURL(effectiveImage) : effectiveImage;
      let rawOut;
      if (entry.task === "image-text-to-text") {
        const vlmMessages = [
          {
            role: "user",
            content: [
              { type: "image", image: imgInput },
              { type: "text", text: userPrompt || "Describe this image clearly and transcribe any visible text." },
            ],
          },
        ];
        try {
          rawOut = await pipe(vlmMessages, { max_new_tokens: maxNewTokens });
        } catch (_) {
          rawOut = await pipe(imgInput, userPrompt || "Describe this image.", { max_new_tokens: maxNewTokens });
        }
      } else {
        rawOut = await pipe(imgInput, { max_new_tokens: Math.min(maxNewTokens, 256) });
      }
      const first = Array.isArray(rawOut) ? rawOut[0] : rawOut;
      const gt = first?.generated_text;
      const finalText = Array.isArray(gt)
        ? String(gt[gt.length - 1]?.content || "").trim()
        : String(gt || first?.text || JSON.stringify(first)).trim();
      return {
        ok: true,
        text: finalText,
        modelKey: entry.catalogKey,
        modelId: entry.modelId,
        modelLabel: loaded.label,
        device: loaded.device,
        engine: "transformers",
        durationMs: Number((performance.now() - t0).toFixed(1)),
      };
    }

    // 3. Embeddings (MiniLM, BGE, GTE, Nomic, Snowflake)
    if (entry.task === "feature-extraction") {
      const out = await pipe(userPrompt || "PulseWorld OS", { pooling: "mean", normalize: true });
      const vec = out?.data ? Array.from(out.data) : [];
      const preview = vec.slice(0, 6).map((n) => Number(n).toFixed(4)).join(", ");
      return {
        ok: true,
        text: `Computed ${vec.length}-dim semantic embedding via **${entry.modelId}** on **${loaded.device.toUpperCase()}** (${Math.round(performance.now() - t0)} ms).\nVector preview: \`[${preview}, ...]\``,
        embedding: vec,
        modelKey: entry.catalogKey,
        modelId: entry.modelId,
        modelLabel: loaded.label,
        device: loaded.device,
        engine: "transformers",
        durationMs: Number((performance.now() - t0).toFixed(1)),
      };
    }

    // 4. Classification / Rerank / NER / Zero-Shot / Summarization / Translation
    if (
      [
        "text-classification",
        "token-classification",
        "zero-shot-classification",
        "summarization",
        "translation",
      ].includes(entry.task)
    ) {
      let out;
      if (entry.task === "zero-shot-classification") {
        const labels = Array.isArray(opts.candidateLabels) && opts.candidateLabels.length
          ? opts.candidateLabels
          : ["urgent", "business", "security", "general", "creative"];
        out = await pipe(userPrompt, labels);
      } else {
        out = await pipe(userPrompt);
      }
      let formatted = "";
      if (entry.task === "summarization" && Array.isArray(out) && out[0]?.summary_text) {
        formatted = out[0].summary_text;
      } else if (entry.task === "translation" && Array.isArray(out) && out[0]?.translation_text) {
        formatted = out[0].translation_text;
      } else if (Array.isArray(out)) {
        formatted = out
          .slice(0, 8)
          .map((item) =>
            item.label
              ? `- **${item.label}**: ${((item.score || 0) * 100).toFixed(1)}%${item.word ? ` (\`${item.word}\`)` : ""}`
              : JSON.stringify(item)
          )
          .join("\n");
      } else {
        formatted = JSON.stringify(out, null, 2);
      }
      return {
        ok: true,
        text: formatted,
        raw: out,
        modelKey: entry.catalogKey,
        modelId: entry.modelId,
        modelLabel: loaded.label,
        device: loaded.device,
        engine: "transformers",
        durationMs: Number((performance.now() - t0).toFixed(1)),
      };
    }

    // 5. Image Generation
    if (entry.task === "text-to-image" || entry.task === "multimodal-generation") {
      return generateImageLocal(userPrompt, {
        modelKey: entry.catalogKey,
        maxVramMB: opts.maxVramMB || 32768,
        onProgress: opts.onProgress || null,
      });
    }

    // 6. Generic pipeline fallback (TTS, STT, Depth, Object Detection, etc.)
    const genericInput = effectiveImage || opts.audioInput || userPrompt;
    const out = await pipe(genericInput);
    const outText =
      typeof out === "string"
        ? out
        : out?.text || out?.generated_text || JSON.stringify(out, null, 2).slice(0, 2000);
    return {
      ok: true,
      text: String(outText),
      raw: out,
      modelKey: entry.catalogKey,
      modelId: entry.modelId,
      modelLabel: loaded.label,
      device: loaded.device,
      engine: "transformers",
      durationMs: Number((performance.now() - t0).toFixed(1)),
    };
  } catch (err) {
    return {
      ok: false,
      error: err?.message || String(err),
      modelKey: entry.catalogKey,
      modelId: entry.modelId,
      device: loaded.device,
      engine: "transformers",
    };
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
  promptOrOpts,
  { modelKey = "img_sd_turbo", maxVramMB = 32768, onProgress = null } = {}
) {
  const isObj = promptOrOpts && typeof promptOrOpts === "object";
  const prompt = isObj ? String(promptOrOpts.prompt || "").trim() : String(promptOrOpts || "").trim();
  const resolvedKey = isObj ? (promptOrOpts.modelKey || promptOrOpts.key || modelKey) : modelKey;
  const resolvedVram = isObj ? (promptOrOpts.maxVramMB ?? maxVramMB) : maxVramMB;
  const resolvedProgress = isObj ? (promptOrOpts.onProgress ?? onProgress) : onProgress;

  const entry = resolveCatalogEntry(resolvedKey) || PB_TRANSFORMERS_CATALOG.img_sd_turbo;
  const loaded = await loadPipeline(entry.catalogKey, {
    maxVramMB: resolvedVram,
    ignoreHeroGpuGuardrail: true,
    onProgress: resolvedProgress,
  });
  if (!loaded.ok) return loaded;

  const t0 = performance.now();
  try {
    const result = await loaded.pipe(prompt || "Futuristic neon PulseWorld horizon", {
      num_inference_steps: entry.steps || 2,
      guidance_scale: 0.0,
    });
    const rawImg = result?.image || result;
    let dataUrl = null;
    if (rawImg && typeof rawImg.toCanvas === "function") {
      try {
        const cvs = rawImg.toCanvas();
        if (typeof cvs.toDataURL === "function") dataUrl = cvs.toDataURL("image/png");
      } catch (_) {}
    }
    return {
      ok: true,
      modelId: entry.modelId,
      device: loaded.device,
      durationMs: Number((performance.now() - t0).toFixed(1)),
      image: rawImg,
      dataUrl,
      imageUrl: dataUrl,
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
// 8B. Transformers.js CacheStorage Scanner ("transformers-cache")
// ----------------------------------------------------------------------------
export async function detectCachedTransformersModels() {
  const cachedUrls = [];
  try {
    if (typeof caches !== "undefined" && typeof caches.keys === "function") {
      const names = await caches.keys();
      for (const name of names) {
        if (!/transformers|huggingface|onnx/i.test(name)) continue;
        try {
          const cache = await caches.open(name);
          const reqs = await cache.keys();
          for (const req of reqs) {
            if (req?.url) cachedUrls.push(req.url.toLowerCase());
          }
        } catch (_) {}
      }
    }
  } catch (_) {}

  const combined = cachedUrls.join("\n");
  const found = [];
  const seen = new Set();

  // 1. Match known PB_TRANSFORMERS_CATALOG entries
  for (const [key, entry] of Object.entries(PB_TRANSFORMERS_CATALOG || {})) {
    const repoLow = String(entry.modelId || "").toLowerCase();
    const isActive = activePipelines.has(key);
    const isCached = Boolean(repoLow && combined.includes(repoLow));
    if (isActive || isCached) {
      seen.add(repoLow);
      found.push({
        key,
        label: formatTransformersLabel(key),
        role: entry.role || entry.task || "transformers",
        vramMB: entry.vramMB || 0,
        vision: /image|vision|vlm|ocr/i.test(`${entry.task} ${key}`),
        modelId: entry.modelId,
        engine: "transformers",
        cached: true,
        active: isActive,
      });
    }
  }

  // 2. Discover any dynamic HF repos downloaded via FutureAICatalog
  const repoMatches = combined.matchAll(/huggingface\.co\/([a-z0-9_.-]+\/[a-z0-9_.-]+)\/resolve\//gi);
  for (const m of repoMatches) {
    const repo = String(m[1] || "");
    const low = repo.toLowerCase();
    if (!repo || seen.has(low)) continue;
    seen.add(low);
    found.push({
      key: repo,
      label: formatTransformersLabel(repo),
      role: "transformers",
      vramMB: 0,
      vision: /vision|vl|florence|moondream/i.test(low),
      modelId: repo,
      engine: "transformers",
      cached: true,
      active: activePipelines.has(repo),
    });
  }

  return found;
}

export async function detectAllCachedModels() {
  const [webllm, transformers] = await Promise.all([
    detectCachedWebLLMModels().catch(() => []),
    detectCachedTransformersModels().catch(() => []),
  ]);
  return [
    ...webllm.map((m) => ({ ...m, engine: m.engine || "webllm" })),
    ...transformers,
  ];
}

// ----------------------------------------------------------------------------
// 9. Global Export
// ----------------------------------------------------------------------------
if (typeof globalThis !== "undefined") {
  globalThis.PBTransformers = {
    PB_TRANSFORMERS_CATALOG,
    resolveVendorTransformersBase,
    ensureTransformersRuntime,
    isTransformersModelKey,
    resolveCatalogEntry,
    formatTransformersLabel,
    initTransformersWebNN,
    getTransformersStatus,
    checkModelHardwareFit,
    loadPipeline,
    unloadPipeline,
    unloadAllPipelines,
    runTransformersInference,
    scoreTextSimilarityWebNN,
    scoreTextSimilaritySmart,
    rerankSnippetsWebNN,
    generateImageLocal,
    transcribeAudioLocal,
    analyzeImageLocalVision,
    detectCachedWebLLMModels,
    detectCachedTransformersModels,
    detectAllCachedModels,
    isWebNNAvailable,
  };
}