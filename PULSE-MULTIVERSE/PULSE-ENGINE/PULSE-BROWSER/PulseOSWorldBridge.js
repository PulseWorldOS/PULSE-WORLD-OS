// ============================================================================
// PulseOSWorldBridge.js — Full BinaryOS (PulseOSWorld.js) Front-Page Loader
// Imports the full compiled 500-page BinaryOS bundle natively inside Chrome MV3
// PBFrontPage.html so PulseRealm.PulseUnderstanding, PulseBand, PulseAIOrganism,
// SendEmail, SendSMS, CheckInboxSubjects, Belize AI, and every BinaryOS organ
// live directly on window.PulseRealm, window.BinaryOS, and window.PulseWorldOS!
// ============================================================================
import {
  PB_TRANSFORMERS_CATALOG,
  initTransformersWebNN,
  getTransformersStatus,
  checkModelHardwareFit,
  loadPipeline,
  scoreTextSimilaritySmart,
  scoreTextSimilarityWebNN,
  rerankSnippetsWebNN,
  generateImageLocal,
  transcribeAudioLocal,
  analyzeImageLocalVision,
  detectCachedWebLLMModels,
  isWebNNAvailable,
} from "./PBTransformers.js";

const pbApi =
  (typeof globalThis !== "undefined" && globalThis.PBTransformers) || {
    PB_TRANSFORMERS_CATALOG:
      typeof PB_TRANSFORMERS_CATALOG !== "undefined"
        ? PB_TRANSFORMERS_CATALOG
        : {},
    initTransformersWebNN:
      typeof initTransformersWebNN === "function"
        ? initTransformersWebNN
        : null,
    getTransformersStatus:
      typeof getTransformersStatus === "function"
        ? getTransformersStatus
        : null,
    checkModelHardwareFit:
      typeof checkModelHardwareFit === "function"
        ? checkModelHardwareFit
        : null,
    loadPipeline:
      typeof loadPipeline === "function" ? loadPipeline : null,
    scoreTextSimilarityWebNN:
      typeof scoreTextSimilarityWebNN === "function"
        ? scoreTextSimilarityWebNN
        : null,
    scoreTextSimilaritySmart:
      typeof scoreTextSimilaritySmart === "function"
        ? scoreTextSimilaritySmart
        : null,
    rerankSnippetsWebNN:
      typeof rerankSnippetsWebNN === "function"
        ? rerankSnippetsWebNN
        : null,
    generateImageLocal:
      typeof generateImageLocal === "function"
        ? generateImageLocal
        : null,
    transcribeAudioLocal:
      typeof transcribeAudioLocal === "function"
        ? transcribeAudioLocal
        : null,
    analyzeImageLocalVision:
      typeof analyzeImageLocalVision === "function"
        ? analyzeImageLocalVision
        : null,
    detectCachedWebLLMModels:
      typeof detectCachedWebLLMModels === "function"
        ? detectCachedWebLLMModels
        : null,
    isWebNNAvailable:
      typeof isWebNNAvailable === "function"
        ? isWebNNAvailable
        : null,
  };

globalThis.pbApi = pbApi;

const PULSE_API_BASE = "https://www.pulseworld.net/.netlify/functions";

async function bootFullBinaryOSOnFrontPage() {
  const realm = (globalThis.PulseRealm = globalThis.PulseRealm || {});
  const preservedFrontTabFns = {};

  // Snapshot front-tab bridge helpers defined by PBFrontPage.js so BinaryOS
  // augments PulseRealm without clobbering any extension-side methods.
  const PRESERVE_KEYS = [
    "SendEmail",
    "sendEmail",
    "SendSMS",
    "sendSMS",
    "CheckInboxSubjects",
    "checkInboxSubjects",
    "QueryBelizeMemory",
    "QueryLongTermMemory",
    "SaveLongTermMemory",
    "GetBelizeFindings",
    "GetBelizePower",
    "RecordBelizePowerSample",
    "SearchWeb",
    "DeepResearch",
    "FetchGravityAds",
    "SendHigherCommand",
    "GetHigherResponse"
  ];
  for (const key of PRESERVE_KEYS) {
    if (typeof realm[key] === "function") {
      preservedFrontTabFns[key] = realm[key];
    }
  }

  try {
    const startMs = performance.now();
    const mod = await import("./PulseOSWorld.js");

    // Re-apply extension-native overrides if PBFrontPage.js defined richer versions
    for (const [key, fn] of Object.entries(preservedFrontTabFns)) {
      if (typeof fn === "function") {
        realm[key] = fn;
      }
    }

    // Guarantee core universal communication & Belize helpers always exist
    if (typeof realm.SendSMS !== "function") {
      realm.SendSMS = async (argsOrPhone, messageArg, extraOpts = {}) => {
        const opts =
          argsOrPhone && typeof argsOrPhone === "object"
            ? { ...argsOrPhone }
            : { to: argsOrPhone, message: messageArg, ...extraOpts };
        const identity = realm.MyPulseIdentity || realm.PulseIdentity || {};
        const to = String(opts.to || opts.phone || identity.phone || "").trim();
        const message = String(opts.message || opts.body || opts.text || "").trim();
        if (!to || !message) {
          return { ok: false, error: "Phone number ('to') and 'message' are required for SMS." };
        }
        const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-SMS`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to,
            phone: to,
            message,
            body: message,
            fromName: opts.fromName || identity.name || "PulseWorld OS",
            localId: opts.localId || identity.id || identity.localId || undefined,
            stripeID: opts.stripeID || identity.stripeID || identity.tokenID || undefined
          })
        });
        return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      };
      realm.sendSMS = realm.SendSMS;
    }

    if (typeof realm.CheckInboxSubjects !== "function") {
      realm.CheckInboxSubjects = async (opts = {}) => {
        const identity = realm.MyPulseIdentity || realm.PulseIdentity || {};
        const params = new URLSearchParams({ action: "inbox" });
        const localId = opts.localId || identity.id || identity.localId || "";
        const stripeID = opts.stripeID || identity.stripeID || identity.tokenID || "";
        const alias = opts.alias || identity.aliasEmail || identity.aliasHandle || identity.name || "";
        if (localId) params.set("localId", String(localId));
        if (stripeID) params.set("stripeID", String(stripeID));
        if (alias) params.set("alias", String(alias));
        if (opts.markRead) params.set("markRead", "1");
        const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`);
        return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      };
      realm.checkInboxSubjects = realm.CheckInboxSubjects;
    }

    const organKeys = Object.keys(realm);
    realm.__binaryOSLoaded = true;
    realm.__binaryOSVersion = mod?.World?.version || realm.__binaryOSVersion || "v30.2-IMMORTAL-OPTB";
    realm.__binaryOSLoadedMs = Number((performance.now() - startMs).toFixed(1));
    realm.__binaryOSOrganCount = organKeys.length;
    realm.__binaryOSModule = mod;

    // Expose unified aliases on window / globalThis so every script and console sees the full system
    // IMPORTANT: Never overwrite globalThis.PulseWorld because PBFrontPage.js maps
    // PulseBrowserRealm = globalThis and stores synced pulseworld.net telemetry on PulseBrowserRealm.PulseWorld!
    globalThis.BinaryOSModule = mod;
    globalThis.BinaryOS = realm;
    globalThis.PulseWorldOS = realm;
    globalThis.BinaryOSWorld = mod?.World || realm;

    console.log(
      `%c🌌 [PulseOSWorldBridge] Full BinaryOS loaded on Front Page in ${realm.__binaryOSLoadedMs}ms (${organKeys.length} PulseRealm properties | PulseUnderstanding: ${Boolean(realm.PulseUnderstanding)})`,
      "color:#00ffcc;font-weight:bold;"
    );

    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
      window.dispatchEvent(
        new CustomEvent("PULSE_BINARYOS_READY", {
          detail: {
            loaded: true,
            version: realm.__binaryOSVersion,
            organCount: organKeys.length,
            hasPulseUnderstanding: Boolean(realm.PulseUnderstanding),
            hasSendEmail: typeof realm.SendEmail === "function",
            hasSendSMS: typeof realm.SendSMS === "function",
            hasCheckInboxSubjects: typeof realm.CheckInboxSubjects === "function"
          }
        })
      );
    }
  } catch (err) {
    realm.__binaryOSLoaded = false;
    realm.__binaryOSError = err?.message || String(err);
    console.warn("⚠️ [PulseOSWorldBridge] Full BinaryOS import fallback:", err);
  }
}

bootFullBinaryOSOnFrontPage();
