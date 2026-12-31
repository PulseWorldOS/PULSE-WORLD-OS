import { prebuiltAppConfig } from "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/OVERMIND-PRIMES/OvermindPrimes.js";

const HF_CACHE_KEY = "pulse_overmind_hf_models_v2";
const CACHE_KEY = "pulse_overmind_webllm_prebuilt_v1";
const MLC_CACHE_KEY = "pulse_overmind_mlc_ai_prebuilt_v1";
const PRECISION_STORAGE_KEY = "pulse_overmind_precision_v1";
const CATEGORY_STORAGE_KEY = "pulse_overmind_category_v1";

const MLC_AI_SOURCES = [
  "https://esm.run/@mlc-ai/web-llm"
];

export const PB_TRANSFORMERS_CATALOG = {
  // --- Neural Embeddings & Re-ranking (Replaces Hash Vectors when loaded) ---
  embed_fast: { task: "feature-extraction", modelId: "Xenova/all-MiniLM-L6-v2", dtype: "q8", vramMB: 90, role: "semantic_memory" },
  embed_bge: { task: "feature-extraction", modelId: "onnx-community/bge-small-en-v1.5", dtype: "fp16", vramMB: 130, role: "rag_rerank" },
  embed_bge_base: { task: "feature-extraction", modelId: "onnx-community/bge-base-en-v1.5", dtype: "q8", vramMB: 240, role: "semantic_memory_hq" },
  embed_gte_small: { task: "feature-extraction", modelId: "onnx-community/gte-small", dtype: "q8", vramMB: 110, role: "fast_tab_index" },
  embed_nomic_v15: { task: "feature-extraction", modelId: "nomic-ai/nomic-embed-text-v1.5", dtype: "q8", vramMB: 320, role: "long_context_rag" },
  embed_snowflake_m: { task: "feature-extraction", modelId: "Snowflake/snowflake-arctic-embed-m-long", dtype: "q8", vramMB: 360, role: "doc_retrieval" },
  rerank_bge_m3: { task: "text-classification", modelId: "onnx-community/bge-reranker-base", dtype: "fp16", vramMB: 560, role: "cross_encoder_rerank" },
  rerank_ms_marco_mini: { task: "text-classification", modelId: "Xenova/ms-marco-MiniLM-L-6-v2", dtype: "q8", vramMB: 85, role: "low_latency_rerank" },

  // --- Compact / Edge LLMs (Instant Warmth, Multi-Agent Swarm & Routing) ---
  llm_smollm2_360m: { task: "text-generation", modelId: "HuggingFaceTB/SmolLM2-360M-Instruct", dtype: "q4f16", vramMB: 380, params: "360M", role: "intent_router" },
  llm_qwen3_0_6b: { task: "text-generation", modelId: "onnx-community/Qwen3-0.6B-ONNX", dtype: "q4f16", vramMB: 650, params: "0.6B", role: "classifier_and_tags" },
  llm_qwen3_1_7b: { task: "text-generation", modelId: "onnx-community/Qwen3-1.7B-ONNX", dtype: "q4f16", vramMB: 1450, params: "1.7B", role: "quick_sidebar_chat" },
  llm_gemma3_1b: { task: "text-generation", modelId: "onnx-community/gemma-3-1b-it-ONNX", dtype: "q4f16", vramMB: 1100, params: "1B", role: "pocket_writer" },
  llm_llama32_3b: { task: "text-generation", modelId: "onnx-community/Llama-3.2-3B-Instruct-ONNX", dtype: "q4f16", vramMB: 2400, params: "3B", role: "balanced_swarm_worker" },
  llm_qwen3_4b: { task: "text-generation", modelId: "onnx-community/Qwen3-4B-ONNX", dtype: "q4f16", vramMB: 3100, params: "4B", role: "tool_calling_agent" },
  llm_phi4_mini: { task: "text-generation", modelId: "onnx-community/Phi-4-mini-instruct-onnx-web", dtype: "q4f16", vramMB: 3200, params: "3.8B", role: "compact_reasoning" },

  // --- Mid-Tier Workhorses (7B–14B: Daily Coding, RAG & Jury Roles) ---
  llm_qwen25_coder_7b: { task: "text-generation", modelId: "onnx-community/Qwen2.5-Coder-7B-Instruct-ONNX", dtype: "q4f16", vramMB: 5200, params: "7B", role: "code_synthesis" },
  llm_qwen3_8b: { task: "text-generation", modelId: "onnx-community/Qwen3-8B-ONNX", dtype: "q4f16", vramMB: 5800, params: "8B", role: "hybrid_thinker" },
  llm_deepseek_r1_8b: { task: "text-generation", modelId: "onnx-community/DeepSeek-R1-Distill-Llama-8B-ONNX", dtype: "q4f16", vramMB: 5700, params: "8B", role: "chain_of_thought_juror" },
  llm_gemma3_12b: { task: "text-generation", modelId: "onnx-community/gemma-3-12b-it-ONNX", dtype: "q4f16", vramMB: 8400, params: "12B", role: "expressive_editor" },
  llm_qwen3_14b: { task: "text-generation", modelId: "onnx-community/Qwen3-14B-ONNX", dtype: "q4f16", vramMB: 9600, params: "14B", role: "architecture_planner" },
  llm_phi4_14b: { task: "text-generation", modelId: "onnx-community/phi-4-ONNX", dtype: "q4f16", vramMB: 9800, params: "14B", role: "math_and_logic_audit" },

  // --- 20B+ Heavyweight LLMs (Requires 16GB–32GB GPU + q4f16) ---
  llm_qwen_32b: { task: "text-generation", modelId: "onnx-community/Qwen2.5-32B-Instruct-ONNX", dtype: "q4f16", vramMB: 18500, params: "32B", role: "deep_reasoning" },
  llm_mistral_24b: { task: "text-generation", modelId: "onnx-community/Mistral-Small-24B-Instruct-2501-ONNX", dtype: "q4f16", vramMB: 14200, params: "24B", role: "coding_and_agents" },
  llm_gemma_27b: { task: "text-generation", modelId: "onnx-community/gemma-2-27b-it-ONNX", dtype: "q4f16", vramMB: 16000, params: "27B", role: "general_flagship" },
  llm_qwen3_32b: { task: "text-generation", modelId: "onnx-community/Qwen3-32B-ONNX", dtype: "q4f16", vramMB: 19200, params: "32B", role: "flagship_reasoning_v3" },
  llm_qwen25_coder_32b: { task: "text-generation", modelId: "onnx-community/Qwen2.5-Coder-32B-Instruct-ONNX", dtype: "q4f16", vramMB: 18600, params: "32B", role: "full_repo_engineer" },
  llm_qwq_32b: { task: "text-generation", modelId: "onnx-community/QwQ-32B-ONNX", dtype: "q4f16", vramMB: 18800, params: "32B", role: "adversarial_verifier" },
  llm_deepseek_r1_32b: { task: "text-generation", modelId: "onnx-community/DeepSeek-R1-Distill-Qwen-32B-ONNX", dtype: "q4f16", vramMB: 18900, params: "32B", role: "tribunal_foreperson" },
  llm_gemma3_27b: { task: "text-generation", modelId: "onnx-community/gemma-3-27b-it-ONNX", dtype: "q4f16", vramMB: 16600, params: "27B", role: "multimodal_flagship" },
  llm_gpt_oss_20b: { task: "text-generation", modelId: "onnx-community/gpt-oss-20b-ONNX", dtype: "q4f16", vramMB: 12400, params: "20B", role: "fast_heavy_fallback" },

  // --- Vision-Language & Multimodal (Screenshots, UI & Docs) ---
  vlm_smolvlm2_2b: { task: "image-text-to-text", modelId: "HuggingFaceTB/SmolVLM2-2.2B-Instruct", dtype: "q4f16", vramMB: 2100, params: "2.2B", role: "video_frame_scan" },
  vlm_qwen25_vl_3b: { task: "image-text-to-text", modelId: "onnx-community/Qwen2.5-VL-3B-Instruct-ONNX", dtype: "q4f16", vramMB: 3100, params: "3B", role: "ui_element_parser" },
  vlm_qwen25_vl_7b: { task: "image-text-to-text", modelId: "onnx-community/Qwen2.5-VL-7B-Instruct-ONNX", dtype: "q4f16", vramMB: 6200, params: "7B", role: "screenshot_auditor" },
  vlm_florence2_large: { task: "image-to-text", modelId: "onnx-community/Florence-2-large-ft", dtype: "fp16", vramMB: 1650, params: "0.77B", role: "dense_caption_and_boxes" },
  vlm_moondream2: { task: "image-text-to-text", modelId: "vikhyatk/moondream2", dtype: "q4f16", vramMB: 1900, params: "2B", role: "fast_visual_qa" },

  // --- Local Image Generation (WebGPU / ONNX) ---
  img_sd_turbo: { task: "text-to-image", modelId: "onnx-community/sd-turbo-ONNX", dtype: "fp16", vramMB: 2400, steps: 2, role: "fast_image_gen" },
  img_janus_pro_1b: { task: "multimodal-generation", modelId: "onnx-community/Janus-Pro-1B-ONNX", dtype: "q4f16", vramMB: 1400, role: "unified_vision_and_gen" },
  img_sdxl_turbo: { task: "text-to-image", modelId: "onnx-community/sdxl-turbo-ONNX", dtype: "fp16", vramMB: 6800, steps: 4, role: "hero_asset_gen" },
  img_lcm_dreamshaper: { task: "text-to-image", modelId: "SimianLuo/LCM_Dreamshaper_v7", dtype: "fp16", vramMB: 2600, steps: 4, role: "stylized_realm_art" },
  img_janus_pro_7b: { task: "multimodal-generation", modelId: "deepseek-ai/Janus-Pro-7B", dtype: "q4f16", vramMB: 6400, role: "hq_visual_synthesis" },

  // --- Audio, Speech & Music Power-Ups ---
  stt_whisper: { task: "automatic-speech-recognition", modelId: "onnx-community/whisper-large-v3-turbo", dtype: "q4", vramMB: 1100, role: "voice_input" },
  stt_whisper_distil_en: { task: "automatic-speech-recognition", modelId: "distil-whisper/distil-large-v3.5", dtype: "q4", vramMB: 780, role: "low_latency_dictation" },
  stt_moonshine_base: { task: "automatic-speech-recognition", modelId: "UsefulSensors/moonshine-base", dtype: "q8", vramMB: 220, role: "always_on_mic_trigger" },
  tts_kokoro: { task: "text-to-speech", modelId: "onnx-community/Kokoro-82M-ONNX", dtype: "fp32", vramMB: 320, role: "neural_voice_output" },
  tts_speecht5: { task: "text-to-speech", modelId: "Xenova/speecht5_tts", dtype: "fp32", vramMB: 450, role: "fallback_voice_output" },
  audio_vad_silero: { task: "voice-activity-detection", modelId: "onnx-community/silero-vad", dtype: "fp32", vramMB: 25, role: "turn_detection" },
  audio_clap_zero_shot: { task: "zero-shot-audio-classification", modelId: "Xenova/clap-htsat-fused", dtype: "q8", vramMB: 340, role: "sound_event_tagging" },

  // --- Vision, OCR, Segmentation & 3D Power-Ups ---
  vision_bg_remove: { task: "background-segmentation", modelId: "onnx-community/MODNet", dtype: "fp16", vramMB: 180, role: "avatar_cutout" },
  vision_rmbg_2: { task: "image-segmentation", modelId: "briaai/RMBG-2.0", dtype: "fp16", vramMB: 520, role: "studio_product_cutout" },
  vision_depth: { task: "depth-estimation", modelId: "onnx-community/depth-anything-v2-small", dtype: "fp16", vramMB: 120, role: "3d_parallax_ui" },
  vision_depth_base: { task: "depth-estimation", modelId: "onnx-community/depth-anything-v2-base", dtype: "fp16", vramMB: 360, role: "scene_mesh_depth" },
  vision_sam2_tiny: { task: "mask-generation", modelId: "onnx-community/sam2-hiera-tiny-ONNX", dtype: "fp16", vramMB: 290, role: "interactive_crop_mask" },
  vision_detr_objects: { task: "object-detection", modelId: "Xenova/detr-resnet-50", dtype: "q8", vramMB: 210, role: "ui_layout_detection" },
  vision_ocr_trocr: { task: "image-to-text", modelId: "Xenova/trocr-base-printed", dtype: "q8", vramMB: 420, role: "receipt_and_sign_ocr" },
  vision_nsfw_guard: { task: "image-classification", modelId: "Falconsai/nsfw_image_detection", dtype: "q8", vramMB: 140, role: "upload_safety_gate" },

  // --- Text Classification, NER, Safety & Structured Utilities ---
  nlp_tox_guard: { task: "text-classification", modelId: "Xenova/toxic-bert", dtype: "q8", vramMB: 260, role: "comment_moderation" },
  nlp_prompt_guard: { task: "text-classification", modelId: "onnx-community/Prompt-Guard-86M-ONNX", dtype: "q8", vramMB: 230, role: "injection_defense" },
  nlp_ner_pii: { task: "token-classification", modelId: "Xenova/bert-base-NER", dtype: "q8", vramMB: 220, role: "entity_redaction" },
  nlp_zero_shot_router: { task: "zero-shot-classification", modelId: "Xenova/bart-large-mnli", dtype: "q8", vramMB: 620, role: "dynamic_topic_routing" },
  nlp_translate_nllb: { task: "translation", modelId: "Xenova/nllb-200-distilled-600M", dtype: "q4", vramMB: 680, role: "offline_localization" },
  nlp_summarizer_distilbart: { task: "summarization", modelId: "Xenova/distilbart-cnn-12-6", dtype: "q8", vramMB: 480, role: "tab_digest" }
};

function normalizeModelId(entry) {
  if (!entry) return "";
  if (typeof entry === "string") return entry.trim().toLowerCase();
  return String(entry.model_id || entry.modelId || entry.id || entry.repo_id || "")
    .trim()
    .toLowerCase();
}

function sourcePriority(source = "") {
  if (source === "webllm_prebuilt") return 3;
  if (source === "pb_catalog") return 2;
  return 1;
}

function resolveCatalogSource(explicitCatalog) {
  if (explicitCatalog && typeof explicitCatalog === "object") {
    return explicitCatalog;
  }
  const pbApi = typeof globalThis !== "undefined" ? globalThis.pbApi : undefined;
  if (pbApi?.PB_TRANSFORMERS_CATALOG && typeof pbApi.PB_TRANSFORMERS_CATALOG === "object") {
    return pbApi.PB_TRANSFORMERS_CATALOG;
  }
  return PB_TRANSFORMERS_CATALOG;
}

export function catalogMapToList(catalogObj) {
  if (!catalogObj || typeof catalogObj !== "object") return [];
  if (Array.isArray(catalogObj)) return catalogObj;

  return Object.entries(catalogObj)
    .filter(([, entry]) => entry && typeof entry === "object")
    .map(([catalogKey, entry]) => ({
      catalogKey,
      id: entry.modelId || entry.id || entry.repo_id,
      modelId: entry.modelId || entry.id || entry.repo_id,
      task: entry.task || entry.pipeline_tag || "text-generation",
      dtype: entry.dtype || entry.quantization || "q4",
      size_MB: entry.vramMB ?? entry.size_MB ?? entry.estimated_MB ?? 0,
      params: entry.params || null,
      roleKey: entry.role || null,
      steps: entry.steps ?? null,
      fromCatalog: true
    }));
}

function detectFormatTag(id = "", req = "") {
  const s = `${id} ${req}`;
  if (/gguf/i.test(s)) return "GGUF";
  if (/mlx/i.test(s)) return "MLX";
  if (/nvfp4/i.test(s)) return "NVFP4";
  if (/fp8/i.test(s)) return "FP8";
  if (/onnx/i.test(s)) return "ONNX";
  if (/-MLC\b/i.test(s)) return "MLC";
  return "HF";
}

function inferPrecisionFamily(model) {
  const hay = `${model?.id || ""} ${model?.dtype || ""} ${model?.req || ""} ${model?.note || ""}`.toLowerCase();
  if (/f32|fp32/.test(hay)) return "fp32";
  if (/f16|fp16|bf16/.test(hay)) return "fp16";
  return "other";
}

function extractParamsLabel(id = "") {
  const moeMatch = id.match(/(\d+(?:\.\d+)?)B-A(\d+(?:\.\d+)?)B/i);
  if (moeMatch) return `${moeMatch[1]}B (A${moeMatch[2]}B)`;
  const bMatch = id.match(/(?:^|[-_/])E?(\d+(?:\.\d+)?)B(?:[-_/]|$)/i);
  if (bMatch) return `${bMatch[1]}B`;
  const mMatch = id.match(/(?:^|[-_/])(\d{2,3,4})m(?:[-_/]|$)/i);
  if (mMatch) return `${mMatch[1]}M`;
  return null;
}

function estimateHfVramGb(id = "", dtype = "q4", params = null) {
  const label = params || extractParamsLabel(id);
  if (!label) return null;

  const activeMatch = label.match(/\(A(\d+(?:\.\d+)?)B\)/i);
  const baseMatch = label.match(/^(\d+(?:\.\d+)?)(B|M)/i);
  if (!baseMatch) return null;

  const rawNum = parseFloat(baseMatch[1]);
  const billions = baseMatch[2].toUpperCase() === "M" ? rawNum / 1000 : rawNum;
  const effectiveB = activeMatch ? Math.max(parseFloat(activeMatch[1]) * 1.4, billions * 0.45) : billions;

  const lower = `${id} ${dtype}`.toLowerCase();
  let bytesPerParam = 0.65;
  if (/nvfp4|fp4|q3|iq3|iq4/.test(lower)) bytesPerParam = 0.52;
  else if (/mlx-4bit|q4_k|q4f16/.test(lower)) bytesPerParam = 0.62;
  else if (/mlx-6bit|q6_k/.test(lower)) bytesPerParam = 0.85;
  else if (/fp8|mlx-8bit|q8_0/.test(lower)) bytesPerParam = 1.15;
  else if (/f32|fp32/.test(lower)) bytesPerParam = 4.2;
  else if (/f16|bf16/.test(lower)) bytesPerParam = 2.15;

  const gb = effectiveB * bytesPerParam + (billions >= 1 ? 0.4 : 0.15);
  return Number(gb.toFixed(2));
}

export function normalizeTransformersModels(rawList = []) {
  const list = Array.isArray(rawList) ? rawList : catalogMapToList(rawList);

  return list
    .map(item => {
      const id = item?.modelId || item?.id || item?.repo_id;
      if (!id) return null;

      const task = item.task || item.pipeline_tag || "text-generation";
      const format = detectFormatTag(id, item.req || item.dtype || "");
      const dtype = item.dtype || item.quantization || format.toLowerCase();
      const explicitMb = item.vramMB ?? item.size_MB ?? item.estimated_MB ?? 0;
      const params = item.params || extractParamsLabel(id);

      let vram = typeof item.vram === "number" && item.vram > 0
        ? item.vram
        : explicitMb > 0
          ? Number((explicitMb / 1024).toFixed(3))
          : null;

      let vramEstimated = false;
      if (vram === null) {
        const est = estimateHfVramGb(id, dtype, params);
        if (est !== null) {
          vram = est;
          vramEstimated = true;
        } else {
          vram = 0;
        }
      }

      const roleLabel = item.roleKey ? formatCatalogRole(item.roleKey) : taskToRole(task, id);
      const paramSuffix = params ? ` • ${params}` : "";
      const stepsSuffix = item.steps ? ` • ${item.steps} steps` : "";
      const reqLabel = item.req || `${task}, ${dtype}`;
      const family = item.family || inferTransformersFamily(id, task);

      return {
        runtime: "transformers",
        format,
        dtype,
        precision: inferPrecisionFamily({ id, dtype, req: reqLabel }),
        key: item.catalogKey || id,
        family,
        id,
        vram,
        vramEstimated,
        vramMB: vram > 0 ? Math.round(vram * 1024) : 0,
        params,
        ctx: item.ctx || "—",
        req: reqLabel,
        role: item.role || roleLabel,
        category: item.category || getModelCategory({ id, family, role: item.role || roleLabel, req: reqLabel }),
        source: item.source || (item.fromCatalog ? "pb_catalog" : "hf_api"),
        note:
          item.note ||
          (item.fromCatalog
            ? `PB_TRANSFORMERS_CATALOG (${item.roleKey || task}${paramSuffix}${stepsSuffix}).`
            : `${format} repo • ${task}${params ? ` • ${params}` : ""}.`)
      };
    })
    .filter(Boolean);
}

function formatCatalogRole(roleKey) {
  return String(roleKey)
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, ch => ch.toUpperCase());
}

function inferTransformersFamily(id, task) {
  if (/rerank|ms-marco|text-ranking/i.test(`${id} ${task}`)) return "Reranker";
  if (/embed|bge|e5|minilm|gte|arctic|contriever|colbert|sentence-similarity|feature-extraction/i.test(`${id} ${task}`)) {
    return "Embedding";
  }
  if (/whisper|moonshine|silero|clap|kokoro|speecht5|wav2vec|wavlm|audioset|forced-aligner|automatic-speech-recognition|text-to-audio|audio-classification/i.test(`${id} ${task}`)) {
    return "Audio & Speech";
  }
  if (/sd-turbo|sdxl|dreamshaper|flux|janus|text-to-image/i.test(`${id} ${task}`)) return "Diffusion / Image Gen";
  if (/smolvlm|qwen2\.?5-vl|qwen3-vl|florence|moondream|modnet|rmbg|depth|sam2|detr|trocr|nsfw|ocr|clip|dinov2|siglip|vit-|efficientnet|image-text-to-text|image-feature-extraction|zero-shot-image-classification/i.test(`${id} ${task}`)) {
    return "Vision & Multimodal";
  }
  if (/toxic|prompt-guard|ner|bart-large-mnli|nllb|distilbart|posp-tagger|sst-2|finbert|zero-shot-classification|token-classification/i.test(`${id} ${task}`)) {
    return "NLP & Safety";
  }
  if (/qwen|qwq/i.test(id)) return "Qwen (HF)";
  if (/llama/i.test(id)) return "Llama (HF)";
  if (/gemma/i.test(id)) return "Gemma (HF)";
  if (/phi/i.test(id)) return "Phi (HF)";
  if (/mistral/i.test(id)) return "Mistral (HF)";
  if (/smollm/i.test(id)) return "SmolLM (HF)";
  return task === "text-generation" ? "Transformers LLM" : "Other HF";
}

function taskToRole(task, id = "") {
  if (/forced-aligner/i.test(id)) return "Audio Alignment";
  if (/colbert/i.test(id)) return "Late-Interaction Retrieval";
  const map = {
    "automatic-speech-recognition": "Speech-to-Text",
    "text-to-speech": "Voice Output",
    "text-to-audio": "Audio Generation",
    "voice-activity-detection": "Turn Detection",
    "audio-classification": "Audio Tagging",
    "zero-shot-audio-classification": "Audio Tagging",
    "text-to-image": "Image Gen",
    "multimodal-generation": "Multimodal Gen",
    "feature-extraction": "Vector Search & Memory",
    "sentence-similarity": "Semantic Embeddings",
    "text-ranking": "Reranking",
    "text-classification": "Classification & Rerank",
    "token-classification": "Entity Extraction",
    "zero-shot-classification": "Topic Routing",
    "translation": "Translation",
    "summarization": "Summarization",
    "image-to-text": "Vision Captioning",
    "image-text-to-text": "Vision-Language QA",
    "image-feature-extraction": "Visual Embeddings",
    "zero-shot-image-classification": "Zero-Shot Vision",
    "background-segmentation": "Background Removal",
    "image-segmentation": "Segmentation",
    "depth-estimation": "Depth Estimation",
    "mask-generation": "Mask Generation",
    "object-detection": "Object Detection",
    "image-classification": "Image Safety",
    "text-generation": "General Assistant"
  };
  return map[task] || "Browser Task";
}

function filterModels(models, search = "") {
  const q = search.trim().toLowerCase();
  if (!q) return models;
  return models.filter(m =>
    [m.id, m.family, m.category, m.role, m.req, m.key, m.note, m.runtime, m.format, m.dtype]
      .filter(Boolean)
      .some(val => String(val).toLowerCase().includes(q))
  );
}

function mergeRegistryModels(primaryList = [], secondaryList = []) {
  const byId = new Map();
  const ingest = list => {
    for (const model of Array.isArray(list) ? list : []) {
      const key = normalizeModelId(model);
      if (!key) continue;
      const candidate = { ...model, runtime: model.runtime || "webllm" };
      const existing = byId.get(key);
      if (!existing) {
        byId.set(key, candidate);
      } else if (sourcePriority(candidate.source) >= sourcePriority(existing.source)) {
        byId.set(key, { ...existing, ...candidate });
      }
    }
  };
  ingest(primaryList);
  ingest(secondaryList);
  return Array.from(byId.values());
}

function mergeCatalogAndRemote(catalogModels, remoteModels) {
  return mergeRegistryModels(catalogModels, remoteModels);
}

function extractMlcModelList(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.prebuiltAppConfig?.model_list)) {
    return payload.prebuiltAppConfig.model_list;
  }
  if (Array.isArray(payload?.model_list)) {
    return payload.model_list;
  }
  return [];
}

export async function loadMlcAiPrebuiltModels(options = {}) {
  const { forceRefresh = false } = options;

  const injected = extractMlcModelList(globalThis?.pbApi?.mlcPrebuiltModelList);
  if (injected.length) return injected;

  let cached = [];
  try {
    cached = extractMlcModelList(JSON.parse(localStorage.getItem(MLC_CACHE_KEY) || "[]"));
  } catch {
    cached = [];
  }

  if (!forceRefresh && cached.length) return cached;

  for (const url of MLC_AI_SOURCES) {
    try {
      if (url.endsWith(".ts")) {
        const res = await fetch(url);
        if (!res.ok) continue;
        const text = await res.text();
        const ids = [...text.matchAll(/model_id\s*:\s*["']([^"']+)["']/g)].map(m => ({ model_id: m[1] }));
        if (ids.length) {
          try { localStorage.setItem(MLC_CACHE_KEY, JSON.stringify(ids)); } catch {}
          return ids;
        }
        continue;
      }

      const mod = await import(/* @vite-ignore */ url);
      const list = extractMlcModelList(mod);
      if (list.length) {
        try { localStorage.setItem(MLC_CACHE_KEY, JSON.stringify(list)); } catch {}
        return list;
      }
    } catch {
      // Try next MLC-AI source
    }
  }

  return cached;
}

export async function syncTransformersCatalog(search = "", limit = 120, options = {}) {
  const {
    catalog = null,
    includeRemoteHF = true,
    forceRefresh = false
  } = options;

  const catalogSource = resolveCatalogSource(catalog);
  const catalogModels = normalizeTransformersModels(catalogSource);

  if (!forceRefresh && !search) {
    try {
      const cachedRaw = localStorage.getItem(HF_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (Array.isArray(cached) && cached.length > 0) {
          return mergeCatalogAndRemote(catalogModels, normalizeTransformersModels(cached));
        }
      }
    } catch {
      // Ignore malformed cache and fall through
    }
  }

  let remoteModels = [];
  if (includeRemoteHF) {
    try {
      const url = new URL("https://huggingface.co/api/models");
      url.searchParams.set("filter", "transformers");
      url.searchParams.set("sort", "downloads");
      url.searchParams.set("limit", String(limit));
      if (search) url.searchParams.set("search", search);

      const res = await fetch(url);
      if (!res.ok) throw new Error(`HF API ${res.status}`);
      const data = await res.json();
      remoteModels = normalizeTransformersModels(data);

      if (!search && remoteModels.length > 0) {
        try {
          localStorage.setItem(HF_CACHE_KEY, JSON.stringify(remoteModels));
        } catch {
          // Ignore quota errors
        }
      }
    } catch {
      try {
        const cachedRaw = localStorage.getItem(HF_CACHE_KEY);
        if (cachedRaw) remoteModels = normalizeTransformersModels(JSON.parse(cachedRaw) || []);
      } catch {
        remoteModels = [];
      }
    }
  }

  const merged = mergeCatalogAndRemote(catalogModels, remoteModels);
  return filterModels(merged, search);
}

const FAMILY_INFO = {
  "DeepSeek": {
    role: "Reasoning & Verification",
    desc: "Distilled chain-of-thought engines for multi-step logic, planning, and Swarm checks.",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="22" stroke="#00f0ff" stroke-width="2" stroke-dasharray="6 4"/>
      <path d="M20 34C24 22 40 22 44 34C40 44 24 44 20 34Z" stroke="#00ffa6" stroke-width="2.5"/>
      <circle cx="32" cy="33" r="5" fill="#00f0ff"/>
    </svg>`
  },
  "Llama 3": {
    role: "General Chat & Tooling",
    desc: "Flagship instruction and Hermes-tuned cores from 1B edge nodes to 70B Overmind tiers.",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,8 54,20 54,44 32,56 10,44 10,20" stroke="#a855f7" stroke-width="2.5"/>
      <polygon points="32,18 44,25 44,39 32,46 20,39 20,25" stroke="#00f0ff" stroke-width="2"/>
      <circle cx="32" cy="32" r="4" fill="#00ffa6"/>
    </svg>`
  },
  "Llama 2": {
    role: "Legacy Compatibility",
    desc: "Earlier chat backbones kept for shader-f16 testing and backwards compatibility.",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="14" width="36" height="36" rx="8" stroke="#7f9bb8" stroke-width="2.5"/>
      <path d="M24 38V26H36V38" stroke="#00f0ff" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="32" cy="20" r="2.5" fill="#ffb020"/>
    </svg>`
  },
  "Qwen3": {
    role: "Compact Reasoning",
    desc: "Next-gen Qwen3 & Qwen3.5 cores with strong reasoning per megabyte of VRAM.",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 10L50 32L32 54L14 32Z" stroke="#00ffa6" stroke-width="2.5"/>
      <circle cx="32" cy="32" r="9" stroke="#00f0ff" stroke-width="2"/>
      <path d="M32 10V54M14 32H50" stroke="rgba(0,240,255,0.35)" stroke-width="1.5"/>
    </svg>`
  },
  "Qwen 2.5": {
    role: "Code, Math & General",
    desc: "Versatile instruction, Coder, and Math specialists for local JS and algebra.",
    svg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="32" r="14" stroke="#00f0ff" stroke-width="2.2"/>
      <circle cx="40" cy="32" r="14" stroke="#a855f7" stroke-width="2.2"/>
      <circle cx="32" cy="32" r="4" fill="#00ffa6"/>
    </svg>`
  },
  "Audio & Speech": { role: "Voice & Transcription", desc: "Whisper, VAD, TTS, and audio models." },
  "Diffusion / Image Gen": { role: "Browser Image Synthesis", desc: "Diffusion and image generation pipelines." },
  "Vision & Multimodal": { role: "Vision-Language & Masking", desc: "Captioning, segmentation, depth, and OCR cores." },
  "Reranker": { role: "Search Relevance", desc: "Cross-encoder rerankers for local RAG." },
  "NLP & Safety": { role: "Moderation & Routing", desc: "Guardrails, NER, classification, and translation." },
  "Other HF": { role: "Hugging Face Hub", desc: "Additional Hugging Face models (check format tag)." }
};

const DEFAULT_FAMILY_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="32" cy="32" r="20" stroke="#00f0ff" stroke-width="2"/>
  <circle cx="32" cy="32" r="6" fill="#00ffa6"/>
</svg>`;

const FAMILY_ORDER = [
  "DeepSeek", "Llama 3", "Llama 2", "Qwen3", "Qwen 2.5",
  "Qwen 2", "Phi", "Gemma", "Mistral", "SmolLM",
  "StableLM", "TinyLlama", "RedPajama", "Embedding",
  "Audio & Speech", "Vision & Multimodal", "Diffusion / Image Gen",
  "Reranker", "NLP & Safety", "Other HF", "Other"
];

const CATEGORY_ORDER = [
  "Reasoning & Verification",
  "Compact Reasoning",
  "Code, Math & General",
  "General Chat & Tooling",
  "Vector Search & Memory",
  "Search Relevance",
  "Vision-Language & Masking",
  "Browser Image Synthesis",
  "Voice & Transcription",
  "Moderation & Routing",
  "Legacy Compatibility",
  "Hugging Face Hub",
  "Specialized Core"
];

const DEFAULT_BUILDOUTS = [
  {
    id: "edge_pocket",
    name: "1. Edge Pocket",
    budgetLabel: "~1.2 GB combined",
    roles: "Fast router + embeddings + light chat",
    matchIds: [
      "Qwen3-0.6B-q4f16_1-MLC",
      "Xenova/all-MiniLM-L6-v2",
      "HuggingFaceTB/SmolLM2-360M-Instruct"
    ]
  },
  {
    id: "laptop_balanced",
    name: "2. Laptop Balanced",
    budgetLabel: "~4.5 GB combined",
    roles: "6 GB GPU daily chat, search & rerank",
    matchIds: [
      "onnx-community/Llama-3.2-3B-Instruct-ONNX",
      "onnx-community/bge-small-en-v1.5",
      "onnx-community/bge-reranker-base"
    ]
  },
  {
    id: "reasoning_rag",
    name: "3. Reasoning & RAG",
    budgetLabel: "~6.2 GB combined",
    roles: "Chain-of-thought juror + doc retrieval",
    matchIds: [
      "DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC",
      "Snowflake/snowflake-arctic-embed-m-long",
      "Xenova/ms-marco-MiniLM-L-6-v2"
    ]
  },
  {
    id: "creator_vision",
    name: "4. Creator / Vision",
    budgetLabel: "~5.5 GB combined",
    roles: "UI parser + cutouts + fast image gen",
    matchIds: [
      "onnx-community/Qwen2.5-VL-3B-Instruct-ONNX",
      "briaai/RMBG-2.0",
      "onnx-community/sd-turbo-ONNX"
    ]
  },
  {
    id: "voice_agent",
    name: "5. Voice & Agent OS",
    budgetLabel: "~4.8 GB combined",
    roles: "Dictation + TTS + tool-calling agent",
    matchIds: [
      "onnx-community/whisper-large-v3-turbo",
      "onnx-community/Kokoro-82M-ONNX",
      "onnx-community/Qwen3-4B-ONNX"
    ]
  },
  {
    id: "overmind_workstation",
    name: "6. Overmind Workstation",
    budgetLabel: "24–32 GB GPU stack",
    roles: "Coding + reasoning + multimodal flagship",
    matchIds: [
      "onnx-community/Qwen2.5-Coder-32B-Instruct-ONNX",
      "onnx-community/Qwen3-32B-ONNX",
      "onnx-community/gemma-3-27b-it-ONNX"
    ]
  },
  {
    id: "coding_copilot",
    name: "7. Coding Copilot",
    budgetLabel: "~6.5 GB combined",
    roles: "Code gen + inline completion + code search",
    matchIds: [
      "onnx-community/Qwen2.5-Coder-7B-Instruct-ONNX",
      "onnx-community/Qwen2.5-Coder-1.5B-Instruct-ONNX",
      "Xenova/bge-base-en-v1.5"
    ]
  },
  {
    id: "multilingual_translate",
    name: "8. Multilingual & Translate",
    budgetLabel: "~3.8 GB combined",
    roles: "Cross-language translation + global chat",
    matchIds: [
      "Xenova/nllb-200-distilled-600M",
      "onnx-community/Qwen3-1.7B-ONNX",
      "Xenova/multilingual-e5-small"
    ]
  },
  {
    id: "browser_guard",
    name: "9. Browser Guard & Classifier",
    budgetLabel: "~900 MB combined",
    roles: "Zero-shot routing + toxicity filter + PII/NER",
    matchIds: [
      "Xenova/mobilebert-uncased-mnli",
      "Xenova/toxic-bert",
      "Xenova/bert-base-NER"
    ]
  },
  {
    id: "research_synth",
    name: "10. Research & Deep Synth",
    budgetLabel: "~10.5 GB combined",
    roles: "Long-context summaries + dense rerank + QA",
    matchIds: [
      "onnx-community/Qwen3-8B-ONNX",
      "onnx-community/bge-reranker-large",
      "Xenova/distilbart-cnn-12-6"
    ]
  }
];

const SEED_MODELS = [
  { runtime: "webllm", format: "MLC", family: "DeepSeek", id: "DeepSeek-R1-Distill-Qwen-7B-q4f16_1-MLC", vram: 5.0, ctx: "4K", req: "LLM", note: "Balanced reasoning model for mid-tier GPUs." },
  { runtime: "webllm", format: "MLC", family: "DeepSeek", id: "DeepSeek-R1-Distill-Qwen-7B-q4f32_1-MLC", vram: 5.8, ctx: "4K", req: "LLM", note: "Higher-precision f32 accumulation." },
  { runtime: "webllm", format: "MLC", family: "DeepSeek", id: "DeepSeek-R1-Distill-Llama-8B-q4f32_1-MLC", vram: 6.0, ctx: "4K", req: "LLM", note: "Full f32 math stability on Llama 8B distill." },
  { runtime: "webllm", format: "MLC", family: "DeepSeek", id: "DeepSeek-R1-Distill-Llama-8B-q4f16_1-MLC", vram: 4.9, ctx: "4K", req: "LLM", note: "Fast reasoning distill fitting 6 GB VRAM." },
  { runtime: "webllm", format: "MLC", family: "Llama 3", id: "Llama-3.2-1B-Instruct-q4f32_1-MLC", vram: 1.1, ctx: "4K", req: "LLM, low VRAM", note: "Ultra-fast background daemon node." },
  { runtime: "webllm", format: "MLC", family: "Llama 3", id: "Llama-3.2-1B-Instruct-q4f16_1-MLC", vram: 0.879, ctx: "4K", req: "LLM, low VRAM", note: "Sub-1 GB footprint for instant boot." },
  { runtime: "webllm", format: "MLC", family: "Qwen3", id: "Qwen3-0.6B-q4f16_1-MLC", vram: 1.4, ctx: "4K", req: "LLM, low VRAM", note: "Tiny router & classification core." },
  { runtime: "webllm", format: "MLC", family: "Qwen 2.5", id: "Qwen2.5-Coder-1.5B-Instruct-q4f16_1-MLC", vram: 1.6, ctx: "4K", req: "LLM", note: "Fast inline coding helper." }
];

const CATALOG_SEED = normalizeTransformersModels(resolveCatalogSource(null));
const MODELS = mergeRegistryModels(SEED_MODELS, CATALOG_SEED);

let activeFamily = "All";
let activeCategory = "all";
let activePrecision = "all"; // "all" | "fp16" | "fp32"
let activeBuildout = null;
let hardwareSupportsF16 = false;
let recommendedPrecision = "fp32";
let sourceLabel = `Seed + PB Catalog (${MODELS.length})`;
let latestMlcBaselineIds = new Set(
  (Array.isArray(prebuiltAppConfig?.model_list) ? prebuiltAppConfig.model_list : [])
    .map(normalizeModelId)
    .filter(Boolean)
);

const chipsEl = document.getElementById("familyChips");
const rootEl = document.getElementById("registryRoot");
const searchEl = document.getElementById("searchInput");
const vramEl = document.getElementById("vramFilter");
const statCountEl = document.getElementById("statCount");
const statFamiliesEl = document.getElementById("statFamilies");
const tierEl = document.getElementById("tierFilter");
const categoryEl = document.getElementById("categoryFilter");
const precisionEl = document.getElementById("precision-select");
const precisionHintEl = document.getElementById("precision-hint");
const buildoutGridEl = document.getElementById("buildoutGrid");
const buildoutSummaryEl = document.getElementById("buildoutSummary");
const clearBuildoutBtn = document.getElementById("clearBuildoutBtn");
const copyBuildoutJsonBtn = document.getElementById("copyBuildoutJsonBtn");

function getModelTier(m) {
  if (!m.vram || m.vram <= 0) return "unknown";
  if (m.vram <= 3) return "edge";
  if (m.vram <= 6.5) return "laptop";
  return "overmind";
}

function getModelCategory(m) {
  const rawRole = String(m?.role || "").trim();
  const famRole = String(FAMILY_INFO[m?.family]?.role || "").trim();
  const hay = `${rawRole} ${famRole} ${m?.id || ""} ${m?.req || ""}`.toLowerCase();

  if (/reasoning|verification|chain of thought|juror|foreperson|verifier|r1|qwq/.test(hay)) {
    return famRole === "Compact Reasoning" && /qwen3/i.test(m?.id || "")
      ? "Compact Reasoning"
      : "Reasoning & Verification";
  }
  if (/code|coder|math|logic|proof|synthesis/.test(hay)) return "Code, Math & General";
  if (/embed|vector|rag|memory|retrieval|semantic|tab index/.test(hay)) return "Vector Search & Memory";
  if (/rerank|relevance/.test(hay)) return "Search Relevance";
  if (/vision|vl|caption|ocr|mask|depth|segmentation|cutout|visual qa|image-to-text|image-text-to-text/.test(hay)) {
    return "Vision-Language & Masking";
  }
  if (/image gen|diffusion|sd-turbo|sdxl|dreamshaper|janus|text-to-image/.test(hay)) return "Browser Image Synthesis";
  if (/voice|speech|whisper|moonshine|vad|tts|audio|dictation|alignment/.test(hay)) return "Voice & Transcription";
  if (/moderation|guard|safety|ner|pii|routing|classification|translation|summarization|tag/.test(hay)) {
    return "Moderation & Routing";
  }
  if (/legacy|compatibility|llama-?2/.test(hay)) return "Legacy Compatibility";
  if (rawRole) return formatCatalogRole(rawRole);
  if (famRole) return famRole;
  return "Specialized Core";
}

const escapeHtml = (s = "") =>
  String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function inferFamily(id = "") {
  if (/deepseek/i.test(id)) return "DeepSeek";
  if (/llama-?3/i.test(id) || /hermes-.*llama-?3/i.test(id)) return "Llama 3";
  if (/llama-?2/i.test(id)) return "Llama 2";
  if (/qwen3(\.5)?/i.test(id)) return "Qwen3";
  if (/qwen2\.5/i.test(id)) return "Qwen 2.5";
  if (/qwen2/i.test(id)) return "Qwen 2";
  if (/phi/i.test(id)) return "Phi";
  if (/gemma/i.test(id)) return "Gemma";
  if (/mistral/i.test(id)) return "Mistral";
  if (/smollm/i.test(id)) return "SmolLM";
  if (/stablelm/i.test(id)) return "StableLM";
  if (/tinyllama/i.test(id)) return "TinyLlama";
  if (/redpajama/i.test(id)) return "RedPajama";
  if (/arctic-embed|embed/i.test(id)) return "Embedding";
  return "Other";
}

function humanRole(id, family, req) {
  if (/forced-aligner/i.test(id)) return "Audio Alignment";
  if (/colbert/i.test(id)) return "Late-Interaction Retrieval";
  if (/embed/i.test(id) || /embedding/i.test(req)) return "Vector Search & Memory";
  if (/coder/i.test(id)) return "Code Generation";
  if (/math/i.test(id)) return "Math & Proofs";
  if (/r1|distill/i.test(id)) return "Reasoning";
  if (/hermes/i.test(id)) return "Agents & JSON Tools";
  return FAMILY_INFO[family]?.role || "General Assistant";
}

function ensureFamilyInfo(family) {
  if (!FAMILY_INFO[family]) {
    FAMILY_INFO[family] = {
      role: "Specialized Core",
      desc: `${family} models synced for PulseBrowser OS.`,
      svg: DEFAULT_FAMILY_SVG
    };
  } else if (!FAMILY_INFO[family].svg) {
    FAMILY_INFO[family].svg = DEFAULT_FAMILY_SVG;
  }
  return FAMILY_INFO[family];
}

function normalizeModelList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set();
  return rawList.map(entry => {
    if (!entry || typeof entry !== "object") return null;
    const runtime = entry.runtime || "webllm";
    if (runtime === "transformers" && !entry.model_id && !entry.vram_required_MB) {
      const [norm] = normalizeTransformersModels([entry]);
      if (!norm) return null;
      const key = normalizeModelId(norm);
      if (!key || seen.has(key)) return null;
      seen.add(key);
      ensureFamilyInfo(norm.family);
      return norm;
    }

    const id = entry.model_id || entry.id;
    const key = normalizeModelId(id);
    if (!id || !key || seen.has(key)) return null;
    seen.add(key);

    const family = entry.family || inferFamily(id);
    ensureFamilyInfo(family);

    const vram = typeof entry.vram === "number"
      ? entry.vram
      : Number(((entry.vram_required_MB || 0) / 1024).toFixed(3));

    const isEmbed = /embed/i.test(id);
    const ctxNum = entry.overrides?.context_window_size;
    const ctx = entry.ctx || (isEmbed ? "—" : (ctxNum ? `${Math.round(ctxNum / 1024)}K` : "4K"));

    const reqParts = [];
    if (entry.req) {
      reqParts.push(entry.req);
    } else {
      reqParts.push(isEmbed ? "Embedding" : "LLM");
      if (entry.low_resource_required) reqParts.push("low VRAM");
      if (entry.required_features?.includes("shader-f16")) reqParts.push("shader-f16");
    }

    const req = reqParts.join(", ");
    const precision = entry.precision || inferPrecisionFamily({ id, req, note: entry.note });
    const role = entry.role || humanRole(id, family, req);

    return {
      runtime,
      format: entry.format || detectFormatTag(id, req),
      dtype: entry.dtype || precision,
      precision,
      family,
      id,
      vram,
      vramMB: entry.vramMB || (vram > 0 ? Math.round(vram * 1024) : 0),
      params: entry.params || extractParamsLabel(id),
      vramEstimated: Boolean(entry.vramEstimated),
      ctx,
      req,
      role,
      category: entry.category || getModelCategory({ id, family, role, req }),
      source: entry.source || "webllm_prebuilt",
      note: entry.note || `WebLLM prebuilt entry (${family}).`
    };
  }).filter(Boolean);
}

function populateCategoryDropdown() {
  if (!categoryEl) return;

  const counts = new Map();
  for (const m of MODELS) {
    const cat = m.category || getModelCategory(m);
    m.category = cat;
    counts.set(cat, (counts.get(cat) || 0) + 1);
  }

  const ordered = [
    ...CATEGORY_ORDER.filter(c => counts.has(c)),
    ...[...counts.keys()].filter(c => !CATEGORY_ORDER.includes(c)).sort((a, b) => a.localeCompare(b))
  ];

  let saved = null;
  try {
    saved = localStorage.getItem(CATEGORY_STORAGE_KEY);
  } catch {
    saved = null;
  }

  const current =
    activeCategory !== "all"
      ? activeCategory
      : (saved && (saved === "all" || counts.has(saved)) ? saved : "all");

  activeCategory = current;

  categoryEl.innerHTML = [
    `<option value="all"${current === "all" ? " selected" : ""}>Category: All (${MODELS.length})</option>`,
    ...ordered.map(cat =>
      `<option value="${escapeHtml(cat)}"${current === cat ? " selected" : ""}>${escapeHtml(cat)} (${counts.get(cat)})</option>`
    )
  ].join("");
}

function resolveBuildoutModels(preset) {
  return preset.matchIds
    .map(id => MODELS.find(m => m.id === id))
    .filter(Boolean);
}

function renderBuildouts() {
  if (!buildoutGridEl) return;
  buildoutGridEl.innerHTML = DEFAULT_BUILDOUTS.map(preset => {
    const matched = resolveBuildoutModels(preset);
    const totalGb = matched.reduce((sum, m) => sum + (m.vram || 0), 0);
    const isActive = activeBuildout?.id === preset.id;
    return `
      <div class="buildout-card ${isActive ? "active" : ""}" data-buildout="${escapeHtml(preset.id)}">
        <div>
          <div class="buildout-name">${escapeHtml(preset.name)}</div>
          <div class="buildout-budget">${totalGb > 0 ? `~${totalGb.toFixed(1)} GB live` : escapeHtml(preset.budgetLabel)} • ${matched.length}/${preset.matchIds.length} ready</div>
        </div>
        <div class="buildout-roles">${escapeHtml(preset.roles)}</div>
      </div>
    `;
  }).join("");
}

function ensureNewModelsSection() {
  let section = document.getElementById("newModelsSection");
  if (!section && rootEl?.parentNode) {
    section = document.createElement("section");
    section.id = "newModelsSection";
    section.className = "new-models-panel";
    section.setAttribute("aria-label", "New models diff against MLC-AI");
    section.style.cssText = [
      "margin-top:32px",
      "background:var(--bg-panel)",
      "border:1px solid rgba(0,255,166,0.34)",
      "border-left:4px solid var(--emerald)",
      "border-radius:14px",
      "padding:20px 22px",
      "backdrop-filter:blur(12px)"
    ].join(";");
    section.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <h2 style="font-size:1.15rem;font-weight:700;color:#fff;">New Models (MLC-AI Delta Only)</h2>
          <span id="newModelsCount" style="font-family:var(--font-mono);font-size:0.72rem;padding:3px 9px;border-radius:999px;color:var(--emerald);background:rgba(0,255,166,0.12);border:1px solid rgba(0,255,166,0.35);">0 diff</span>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn-copy" id="refreshNewModelsBtn">Check Delta</button>
          <button type="button" class="btn-copy" id="copyNewModelsBtn">Copy Diff IDs</button>
        </div>
      </div>
      <p id="newModelsStatus" style="font-size:0.85rem;color:var(--text-dim);margin-bottom:14px;"></p>
      <div id="newModelsList" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:12px;"></div>
    `;
    rootEl.insertAdjacentElement("afterend", section);
  }
  return section;
}

export function computeMlcDelta(models = MODELS, baselineIds = latestMlcBaselineIds) {
  const deduped = mergeRegistryModels(Array.isArray(models) ? models : [], []);
  const missing = deduped.filter(m => !baselineIds.has(normalizeModelId(m)));
  return {
    baselineCount: baselineIds.size,
    catalogCount: deduped.length,
    missing
  };
}

export function renderNewModelsDelta(baselineIds = latestMlcBaselineIds) {
  latestMlcBaselineIds = baselineIds instanceof Set ? baselineIds : new Set(baselineIds);
  const section = ensureNewModelsSection();
  const listEl = document.getElementById("newModelsList");
  const badgeEl = document.getElementById("newModelsCount");
  const statusEl = document.getElementById("newModelsStatus");
  const copyBtn = document.getElementById("copyNewModelsBtn");
  const refreshBtn = document.getElementById("refreshNewModelsBtn");

  const { baselineCount, catalogCount, missing } = computeMlcDelta(MODELS, latestMlcBaselineIds);
  const missingIds = missing.map(m => m.id).filter(Boolean);

  window.PulseWorldNewModels = { missingIds, baselineCount, catalogCount };

  if (badgeEl) {
    badgeEl.textContent = `${missing.length} diff • ${baselineCount} baseline / ${catalogCount} unique`;
  }
  if (statusEl) {
    statusEl.innerHTML =
      `Diff only: unique registry (<strong>${catalogCount}</strong>) minus <code>OvermindPrimes.js</code> + MLC-AI baseline (<strong>${baselineCount}</strong>) = <strong>${missing.length}</strong> new.`;
  }

  if (copyBtn && !copyBtn.dataset.bound) {
    copyBtn.dataset.bound = "1";
    copyBtn.addEventListener("click", async () => {
      const ids = window.PulseWorldNewModels?.missingIds || [];
      if (!ids.length) return;
      try {
        await navigator.clipboard.writeText(JSON.stringify(ids, null, 2));
        const prev = copyBtn.textContent;
        copyBtn.textContent = "Copied ✓";
        setTimeout(() => (copyBtn.textContent = prev), 1200);
      } catch {
        copyBtn.textContent = "Select manually";
      }
    });
  }

  if (refreshBtn && !refreshBtn.dataset.bound) {
    refreshBtn.dataset.bound = "1";
    refreshBtn.addEventListener("click", () => {
      syncCatalog({ forceRefresh: true });
    });
  }

  if (!listEl || !section) return missing;

  if (!missing.length) {
    listEl.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">0 diff — all ${catalogCount} unique models are in the MLC-AI baseline.</div>`;
    return missing;
  }

  listEl.innerHTML = missing.map(m => `
    <article class="model-card">
      <div>
        <div class="model-top">
          <div class="model-id" style="overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(m.id)}</div>
          ${getTierBadge(m)}
        </div>
        <div class="model-meta" style="margin-top:8px;flex-wrap:wrap;">
          <span>Family: <strong>${escapeHtml(m.family || "Other")}</strong></span>
          <span>Runtime: <strong>${escapeHtml(m.runtime || "webllm")}</strong></span>
          <span>VRAM: <strong>${formatVram(m)}</strong></span>
        </div>
        <p class="model-notes" style="margin-top:8px;">${escapeHtml(m.note || m.role || "Diff-only entry")}</p>
      </div>
      <div class="card-actions">
        <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--emerald);">DIFF ONLY</span>
        <button class="btn-copy" data-id="${escapeHtml(m.id)}">Copy ID</button>
      </div>
    </article>
  `).join("");

  return missing;
}

function replaceModels(list, label, baselineIds = latestMlcBaselineIds) {
  const normalized = normalizeModelList(list);
  if (!normalized.length) return;
  MODELS.length = 0;
  MODELS.push(...normalized);
  sourceLabel = label;
  renderChips();
  populateCategoryDropdown();
  renderBuildouts();
  renderModels();
  renderNewModelsDelta(baselineIds);
}

function getFamilies() {
  const present = new Set(MODELS.map(m => m.family));
  const ordered = FAMILY_ORDER.filter(f => present.has(f));
  const extras = [...present].filter(f => !FAMILY_ORDER.includes(f));
  return ["All", ...ordered, ...extras];
}

function renderChips() {
  if (!chipsEl) return;
  const families = getFamilies();
  if (statFamiliesEl) statFamiliesEl.textContent = Math.max(0, families.length - 1);

  chipsEl.innerHTML = families.map(f =>
    `<button class="chip ${f === activeFamily ? "active" : ""}" data-family="${escapeHtml(f)}">${escapeHtml(f)}</button>`
  ).join("");
}

function getTierBadge(m) {
  if (!m.vram || m.vram <= 0) {
    return `<span class="badge" style="background:rgba(127,155,184,0.14);color:#cbd5e1;border:1px solid rgba(127,155,184,0.35);">VRAM N/A</span>`;
  }
  const prefix = m.vramEstimated ? "~" : "";
  if (m.vram <= 3) return `<span class="badge badge-low">Edge ${prefix}≤3G</span>`;
  if (m.vram <= 6.5) return `<span class="badge badge-mid">Laptop ${prefix}≤6G</span>`;
  return `<span class="badge badge-heavy">Overmind ${prefix}7G+</span>`;
}

function getPrecisionBadge(m) {
  const p = m.precision || inferPrecisionFamily(m);
  if (p === "other") {
    return `<span class="badge" style="background:rgba(148,163,184,0.12);color:#94a3b8;border:1px solid rgba(148,163,184,0.28);">Quant/Other</span>`;
  }
  const isRecommendedForGpu = p === recommendedPrecision;
  if (isRecommendedForGpu) {
    return `<span class="badge" style="background:rgba(0,255,166,0.14);color:#00ffa6;border:1px solid rgba(0,255,166,0.45);">${p.toUpperCase()} • Rec</span>`;
  }
  return `<span class="badge" style="background:rgba(255,176,32,0.12);color:#fbbf24;border:1px solid rgba(255,176,32,0.35);">${p.toUpperCase()}</span>`;
}

function formatVram(m) {
  if (!m.vram || m.vram <= 0) return "N/A";
  const prefix = m.vramEstimated ? "~" : "";
  return m.vram < 1
    ? `${prefix}${Math.round(m.vram * 1024)} MB`
    : `${prefix}${m.vram.toFixed(1)} GB`;
}

function renderModels() {
  if (!rootEl) return;
  const q = (searchEl?.value || "").trim().toLowerCase();
  const maxVram = !vramEl || vramEl.value === "all" ? Infinity : parseFloat(vramEl.value);

  const filtered = MODELS.filter(m => {
    const activeTier = tierEl?.value || "all";
    if (activeBuildout && !activeBuildout.matchIds.includes(m.id)) return false;
    if (activeTier !== "all" && getModelTier(m) !== activeTier) return false;
    if (activeFamily !== "All" && m.family !== activeFamily) return false;
    if (activeCategory !== "all" && (m.category || getModelCategory(m)) !== activeCategory) return false;
    if (activePrecision !== "all") {
      const p = m.precision || inferPrecisionFamily(m);
      if (p !== "other" && p !== activePrecision) return false;
    }
    if (Number.isFinite(maxVram) && (m.vram <= 0 || m.vram > maxVram)) return false;
    if (q && !(
      m.id.toLowerCase().includes(q) ||
      (m.runtime || "").toLowerCase().includes(q) ||
      (m.format || "").toLowerCase().includes(q) ||
      (m.dtype || "").toLowerCase().includes(q) ||
      (m.category || "").toLowerCase().includes(q) ||
      (m.note || "").toLowerCase().includes(q) ||
      (m.role || "").toLowerCase().includes(q) ||
      (m.req || "").toLowerCase().includes(q)
    )) return false;
    return true;
  });

  if (statCountEl) statCountEl.textContent = `${filtered.length}/${MODELS.length}`;

  if (!filtered.length) {
    rootEl.innerHTML = `<div class="empty-state">No models match your filter (${escapeHtml(sourceLabel)}).</div>`;
    return;
  }

  const grouped = {};
  filtered.forEach(m => (grouped[m.family] = grouped[m.family] || []).push(m));

  const entries = Object.entries(grouped).sort(([a], [b]) => {
    const ia = FAMILY_ORDER.indexOf(a);
    const ib = FAMILY_ORDER.indexOf(b);
    return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
  });

  rootEl.innerHTML = entries.map(([fam, items]) => {
    const info = ensureFamilyInfo(fam);
    return `
      <section class="family-section">
        <div class="family-header">
          <div class="family-svg">${info.svg}</div>
          <div>
            <div class="family-title">${escapeHtml(fam)} <span style="font-size:0.78rem;color:var(--emerald);font-weight:500;">• ${escapeHtml(info.role)}</span></div>
            <div class="family-desc">${escapeHtml(info.desc)}</div>
          </div>
        </div>
        <div class="model-grid">
          ${items.map(m => {
            const pct = m.vram > 0 ? Math.min(100, (m.vram / 32) * 100) : 0;
            const role = m.role || humanRole(m.id, m.family, m.req);
            const category = m.category || getModelCategory(m);
            const isMatch = (m.precision || inferPrecisionFamily(m)) === recommendedPrecision;
            return `
              <article class="model-card" style="${isMatch ? "outline:1px solid rgba(0,255,166,0.35);" : ""}">
                <div>
                  <div class="model-top">
                    <div class="model-id" style="overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(m.id)}</div>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                      ${getPrecisionBadge(m)}
                      ${getTierBadge(m)}
                    </div>
                  </div>
                  <div class="model-meta" style="margin-top:8px;flex-wrap:wrap;">
                    <span>Category: <strong>${escapeHtml(category)}</strong></span>
                    <span>Runtime: <strong>${escapeHtml(m.runtime || "webllm")}</strong></span>
                    <span>Fmt: <strong>${escapeHtml(m.format || "HF")}</strong></span>
                    <span>Prec: <strong>${escapeHtml((m.precision || "other").toUpperCase())}</strong></span>
                    <span>Role: <strong>${escapeHtml(role)}</strong></span>
                    <span>VRAM: <strong>${formatVram(m)}</strong></span>
                    <span>CTX: <strong>${escapeHtml(m.ctx)}</strong></span>
                  </div>
                  <div class="vram-bar-wrap" style="margin:8px 0 10px;">
                    <div class="vram-bar" style="width:${pct}%"></div>
                  </div>
                  <p class="model-notes">${escapeHtml(m.note)}</p>
                </div>
                <div class="card-actions" style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                  <span style="font-family:var(--font-mono);font-size:0.7rem;color:var(--text-dim);">${escapeHtml(m.req)}</span>
                  <div style="display:flex;gap:6px;align-items:center;">
                    <button class="btn-load-ai" data-key="${escapeHtml(m.key || m.id)}" data-id="${escapeHtml(m.id)}" data-runtime="${escapeHtml(m.runtime || "webllm")}" style="cursor:pointer;padding:5px 10px;border-radius:6px;border:1px solid rgba(0,255,156,0.55);background:rgba(0,255,156,0.14);color:#7ef9d4;font-weight:700;font-size:0.72rem;">⚡ Load in AI</button>
                    <button class="btn-copy" data-id="${escapeHtml(m.id)}">Copy ID</button>
                  </div>
                </div>
              </article>
            `;
          }).join("")}
        </div>
      </section>
    `;
  }).join("");
}

async function syncCatalog(options = {}) {
  const { includeRemoteHF = true, forceRefresh = false } = options;

  let webllmModels = [];
  const baselineIds = new Set();
  for (const entry of Array.isArray(prebuiltAppConfig?.model_list) ? prebuiltAppConfig.model_list : []) {
    const id = normalizeModelId(entry);
    if (id) baselineIds.add(id);
  }

  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached);
      for (const entry of Array.isArray(parsed) ? parsed : []) {
        const id = normalizeModelId(entry);
        if (id) baselineIds.add(id);
      }
      webllmModels = normalizeModelList(parsed);
      if (webllmModels.length) {
        replaceModels(
          mergeRegistryModels(mergeRegistryModels(SEED_MODELS, webllmModels), CATALOG_SEED),
          "Cached Snapshot + PB Catalog",
          baselineIds
        );
      }
    }
  } catch {
    // Ignore malformed cache
  }

  const [webllmRes, mlcRes, hfRes] = await Promise.allSettled([
    (async () => {
      const list = prebuiltAppConfig?.model_list;
      if (!Array.isArray(list) || !list.length) return webllmModels;
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(list));
      } catch {
        // Ignore quota errors
      }
      return normalizeModelList(list);
    })(),
    loadMlcAiPrebuiltModels({ forceRefresh }),
    syncTransformersCatalog("", 120, { includeRemoteHF, forceRefresh, catalog: PB_TRANSFORMERS_CATALOG })
  ]);

  const liveWebllm = webllmRes.status === "fulfilled" && webllmRes.value?.length
    ? webllmRes.value
    : webllmModels;
  const mlcAiList = mlcRes.status === "fulfilled" && Array.isArray(mlcRes.value)
    ? mlcRes.value
    : [];
  for (const entry of mlcAiList) {
    const id = normalizeModelId(entry);
    if (id) baselineIds.add(id);
  }

  const hfModels = hfRes.status === "fulfilled" && Array.isArray(hfRes.value)
    ? hfRes.value
    : CATALOG_SEED;

  const combined = mergeRegistryModels(
    mergeRegistryModels(SEED_MODELS, liveWebllm),
    mergeRegistryModels(CATALOG_SEED, hfModels)
  );

  const labels = [];
  if (liveWebllm.length) labels.push(`WebLLM (${liveWebllm.length})`);
  if (mlcAiList.length) labels.push(`MLC-AI (${mlcAiList.length})`);
  if (hfModels.length) labels.push(`HF/Catalog (${hfModels.length})`);
  const finalLabel = labels.length ? labels.join(" + ") : sourceLabel;

  replaceModels(combined, finalLabel, baselineIds);
}

async function initPrecisionDropdown() {
  if (!precisionEl) return;

  let supportsF16 = false;
  if (navigator.gpu) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      supportsF16 = !!adapter?.features?.has("shader-f16");
    } catch {
      supportsF16 = false;
    }
  }

  hardwareSupportsF16 = supportsF16;
  recommendedPrecision = supportsF16 ? "fp16" : "fp32";

  let savedPrecision = null;
  try {
    savedPrecision = localStorage.getItem(PRECISION_STORAGE_KEY);
  } catch {
    savedPrecision = null;
  }

  const selectedValue =
    savedPrecision && ["all", "fp16", "fp32"].includes(savedPrecision)
      ? savedPrecision
      : "all";

  const orderedPrecisions = supportsF16 ? ["fp16", "fp32"] : ["fp32", "fp16"];
  const options = [
    { value: "all", label: `All Precisions (Yours: ${recommendedPrecision.toUpperCase()})` },
    ...orderedPrecisions.map(val => ({
      value: val,
      label:
        val === recommendedPrecision
          ? `${val.toUpperCase()} — Recommended (${val === "fp16" ? "New & Fast" : "Compatibility"})`
          : `${val.toUpperCase()} — Compatibility (${val === "fp16" ? "New & Fast" : "Rarely Used"})`
    }))
  ];

  precisionEl.innerHTML = "";
  for (const opt of options) {
    const el = document.createElement("option");
    el.value = opt.value;
    el.textContent = opt.label;
    el.selected = opt.value === selectedValue;
    precisionEl.appendChild(el);
  }

  activePrecision = selectedValue;

  if (precisionHintEl) {
    precisionHintEl.textContent = supportsF16
      ? "GPU supports native shader-f16. F16 is recommended (faster, half VRAM). Use F32 only for compatibility or numerical stability issues."
      : "Native shader-f16 was not detected. F32 is recommended for stability on this device.";
  }

  precisionEl.addEventListener("change", () => {
    activePrecision = precisionEl.value || "all";
    try {
      localStorage.setItem(PRECISION_STORAGE_KEY, activePrecision);
    } catch {
      // Ignore storage errors
    }
    renderModels();
  });
}

buildoutGridEl?.addEventListener("click", e => {
  const card = e.target.closest(".buildout-card");
  if (!card) return;
  const preset = DEFAULT_BUILDOUTS.find(p => p.id === card.dataset.buildout);
  if (!preset) return;
  activeBuildout = activeBuildout?.id === preset.id ? null : preset;
  if (buildoutSummaryEl) {
    buildoutSummaryEl.textContent = activeBuildout
      ? `Active stack: ${activeBuildout.name} — ${activeBuildout.roles}.`
      : "Click a stack to preview its models, or keep browsing all capabilities below.";
  }
  renderBuildouts();
  renderModels();
});

clearBuildoutBtn?.addEventListener("click", () => {
  activeBuildout = null;
  if (buildoutSummaryEl) {
    buildoutSummaryEl.textContent = "Click a stack to preview its models, or keep browsing all capabilities below.";
  }
  renderBuildouts();
  renderModels();
});

copyBuildoutJsonBtn?.addEventListener("click", async () => {
  const target = activeBuildout || DEFAULT_BUILDOUTS[1];
  const models = resolveBuildoutModels(target);
  const payload = JSON.stringify({
    buildout: target.id,
    recommendedPrecision,
    models: models.map(m => ({ id: m.id, runtime: m.runtime, category: m.category, vramGB: m.vram }))
  }, null, 2);
  try {
    await navigator.clipboard.writeText(payload);
    copyBuildoutJsonBtn.textContent = "Copied JSON ✓";
    setTimeout(() => (copyBuildoutJsonBtn.textContent = "Copy Stack JSON"), 1400);
  } catch {
    copyBuildoutJsonBtn.textContent = "Copy failed";
  }
});

categoryEl?.addEventListener("change", () => {
  activeCategory = categoryEl.value || "all";
  try {
    localStorage.setItem(CATEGORY_STORAGE_KEY, activeCategory);
  } catch {
    // Ignore storage errors
  }
  renderModels();
});

tierEl?.addEventListener("change", renderModels);
searchEl?.addEventListener("input", renderModels);
vramEl?.addEventListener("change", renderModels);

chipsEl?.addEventListener("click", event => {
  const btn = event.target.closest(".chip");
  if (!btn) return;
  activeFamily = btn.dataset.family || "All";
  renderChips();
  renderModels();
});

const handleCopyClick = async event => {
  const loadBtn = event.target.closest(".btn-load-ai");
  if (loadBtn) {
    const modelKey = loadBtn.dataset.key || loadBtn.dataset.id;
    const modelId = loadBtn.dataset.id || modelKey;
    const runtime = loadBtn.dataset.runtime || "transformers";
    const orig = loadBtn.textContent;
    loadBtn.disabled = true;
    loadBtn.textContent = "Loading…";
    try {
      if (typeof chrome !== "undefined" && chrome.runtime && typeof chrome.runtime.sendMessage === "function") {
        const res = await new Promise((resolve) => {
          chrome.runtime.sendMessage(
            { type: "PB_HIGHER_SWITCH_MODEL", modelKey, modelId, engine: runtime },
            (r) => resolve(r || { ok: false, error: chrome.runtime.lastError?.message || "No response" })
          );
        });
        if (res && res.ok) {
          loadBtn.textContent = "Loaded ✓";
        } else {
          // Fallback to PB_HIGHER_ENABLE if switch rejected an off state
          const enRes = await new Promise((resolve) => {
            chrome.runtime.sendMessage(
              { type: "PB_HIGHER_ENABLE", modelKey, modelId, engine: runtime },
              (r) => resolve(r || { ok: false, error: chrome.runtime.lastError?.message || "Enable failed" })
            );
          });
          loadBtn.textContent = enRes?.ok ? "Loaded ✓" : "Error";
          if (!enRes?.ok) loadBtn.title = enRes?.error || res?.error || "Load failed";
        }
      } else {
        try {
          localStorage.setItem("pwSelectedCatalogModel", JSON.stringify({ modelKey, modelId, runtime, ts: Date.now() }));
        } catch (_) {}
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({ type: "PW_SELECT_CATALOG_MODEL", modelKey, modelId, runtime }, "*");
        }
        loadBtn.textContent = "Selected ✓";
      }
    } catch (err) {
      loadBtn.textContent = "Failed";
      loadBtn.title = err?.message || String(err);
    } finally {
      setTimeout(() => {
        loadBtn.textContent = orig;
        loadBtn.disabled = false;
      }, 2200);
    }
    return;
  }

  const btn = event.target.closest(".btn-copy");
  if (!btn || !btn.dataset.id) return;
  try {
    await navigator.clipboard.writeText(btn.dataset.id);
    const orig = btn.textContent;
    btn.textContent = "Copied ✓";
    setTimeout(() => (btn.textContent = orig), 1200);
  } catch {
    btn.textContent = "Select manually";
  }
};

rootEl?.addEventListener("click", handleCopyClick);
document.addEventListener("click", event => {
  if (event.target.closest("#newModelsList")) handleCopyClick(event);
});

window.addEventListener("pulseworld:check-new-models", () => {
  syncCatalog({ forceRefresh: true });
});

renderChips();
populateCategoryDropdown();
renderBuildouts();
renderModels();
renderNewModelsDelta();
initPrecisionDropdown().then(() => renderModels());
syncCatalog();

window.PulseOvermindRegistry = {
  DEFAULT_BUILDOUTS,
  FAMILY_INFO,
  MODELS,
  PB_TRANSFORMERS_CATALOG,
  getHardwarePrecision: () => ({ supportsF16: hardwareSupportsF16, recommended: recommendedPrecision }),
  getModelCategory,
  loadMlcAiPrebuiltModels,
  computeMlcDelta,
  renderNewModelsDelta,
  replaceModels,
  syncCatalog,
  syncTransformersCatalog
};