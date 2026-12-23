
import "./MellowEarner.js";


const Mellowtel = globalThis.Mellowtel;

const PulseMellowEarner = new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
  integrationId: "intgr-0GCFkQEjN5",
  disableLogs: false
});

(async () => {
  try {
    await PulseMellowEarner.initBackground();

    // Check if the user has already opted in
    const isOptedIn = await PulseMellowEarner.getOptInStatus();
    if (!isOptedIn) {
      // Either open the hosted consent link:
      // await PulseMellowEarner.generateAndOpenOptInLink();
      
      // OR, after showing your own consent prompt, call:
      await PulseMellowEarner.optIn();
    }
  } catch (err) {
    console.error("Mellowtel init error:", err);
  }
})();

// ============================================================================
// ⭐ SERVICE WORKER BOOT — UPGRADED WITH TIMING + SIGNATURE
// ============================================================================
if (
  typeof navigator !== "undefined" &&
  navigator.serviceWorker &&
  typeof location !== "undefined" &&
  location.protocol !== "chrome-extension:"
) {
  const swStart = performance.now();

  navigator.serviceWorker
    .register("./DriftCompanion.js", { updateViaCache: "none" })
    .then(reg => {
      console.log(
        "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] Service Worker Registered",
        "color:#00FF9C; font-weight:bold; font-family:monospace;"
      );

      console.log(
        "%c[PULSEWORLD::Speed] SW Registration Time:",
        "color:#00FFCC; font-family:monospace;",
        (performance.now() - swStart).toFixed(2) + "ms"
      );

      if (reg.waiting) {
        reg.waiting.postMessage({ type: "SKIP_WAITING" });
      }
      
      const PulseMellowEarner = new Mellowtel("c4a83408-e051-7076-dc7f-dd52fb081bd6", {
        integrationId: "intgr-0GCFkQEjN5",
        disableLogs: false
      });

      console.log("SiteOrigin b4 Mellow: ", SiteOrigin);
      console.log("SiteOrigin b4 Mellow: ", (isPulseWorld(SiteOrigin) || IsPartner(SiteOrigin)));
      if (isPulseWorld(SiteOrigin) || IsPartner(SiteOrigin)) {
        (async () => {
          try {
            // 1. User clicks "Agree" or toggles opt-in ON
            await PulseMellowEarner.optIn();
            
            await PulseMellowEarner.initContentScript({
                pascoliFilePath: "pascoli.html", // or "tabs/pascoli.html" if using Plasmo framework
                meucciFilePath: "meucci.js"
            });
          } catch {}
          
        })();
      }

      reg.addEventListener("updatefound", () => {
        const newSW = reg.installing;

        newSW.addEventListener("statechange", () => {
          if (newSW.state === "activated") {
            console.log(
              "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] SW → Activated Instantly!",
              "color:#00FF9C; font-weight:bold; font-family:monospace;"
            );

            navigator.serviceWorker.controller?.postMessage({
              type: "PULSE_WARM_BOOT",
              ts: Date.now()
            });

            navigator.serviceWorker.controller?.postMessage({
              type: "PULSE_PREFETCH",
              urls: [
                "/PULSEConfig/PulseWorldReality.txt",
                "/PULSEConfig/PULSE-ENGINE-BLOCK.txt",
                "/PULSEConfig/PulseWorldScanner.txt",
                "/PULSEConfig/PulseWorldInventory.txt",
                "/PULSEConfig/PulseWorldChallenge.txt",
                "/PULSEConfig/PulseWorldHistory.txt",
                "/PULSEConfig/PulseWorldMeshLink.txt",
                "/PULSEConfig/PulseWorldEmail.txt",
                "/PULSEConfig/PulsePalSettings.txt",
                "/PULSEConfig/PulseWorldAssets.txt",
                "/PULSEConfig/PulseWorldRewards.txt",
                "/PULSEConfig/PulseWorldVault.txt",
                "/PULSEConfig/PulseWorldFounders.txt",
                "/PULSEConfig/PulseWorldTeam.txt"
              ]
            });
          }
        });
      });

      if (reg.active) {
        console.log(
          "%c🗄️ PULSE CACHE/DB SYSTEM v60 - [PULSEWORLD] SW → Already Active (Warm Now)",
          "color:#00FF9C; font-weight:bold; font-family:monospace;"
        );

        navigator.serviceWorker.controller?.postMessage({
          type: "PULSE_WARM_BOOT",
          ts: Date.now()
        });
      }
    })
    .catch(() => {});
}

import "./PULSE-MULTIVERSAL-TOUCH.js";
import "./PULSE-UNIVERSAL-TOUCH/PULSE-UNIVERSAL-TOUCH-GATE.js";

import "./_CREATION_BARRIER/PULSE-BOOT-BARRIER.js";
import "./_CREATION_BARRIER/PULSE-BOOT-WORLD.js";

import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/PULSE-WORLD-STRANDED-DNA.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/3RDPARTY/PULSE-WORLD-OPTIMIZE.js";

import "./_PROOF/PULSE-PROOF.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-BAND/PULSE-BAND.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-AI/PULSE-AI-ORGANISM.js";
import "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/PULSE-OS/PulseOS-v30.js";
// ---------------------------------------------------------------------------
// IMPORT DRIFT COMPANION
// ---------------------------------------------------------------------------

// import "./DriftCompanion.js";
// console.log("🔧 ServiceWorker.Net's DriftCompanion Imported!");

console.groupCollapsed(
  "%c[PULSEWORLD::OS] Importing PulseOSWorld.js...",
  "color:#00FFCC; font-weight:bold; font-family:monospace;"
);

console.log("🌐 Import Source:", import.meta.url);

// ---------------------------------------------------------------------------
// REALM INITIALIZATION (SAFE / IDEMPOTENT)
// ---------------------------------------------------------------------------
const PulseRealm = globalThis.PulseRealm ?? (globalThis.PulseRealm = {});

PulseRealm.__os        ??= [];
PulseRealm.__osQueue     ??= [];
PulseRealm.__osSandbox   ??= {};

const PULSE_API_BASE = "https://www.pulseworld.net/.netlify/functions";

/**
 * Universal PulseRealm.SendEmail(argsOrTo, subject, textOrHtml, extraOpts)
 * Works on pulseworld.net, binaryos.net, and any page importing port.binaryos.net!
 */
async function pulseRealmSendEmail(argsOrTo, subjectArg, bodyArg, extraOpts = {}) {
  const opts =
    argsOrTo && typeof argsOrTo === "object" && !Array.isArray(argsOrTo)
      ? { ...argsOrTo }
      : { to: argsOrTo, subject: subjectArg, text: bodyArg, ...extraOpts };

  const identity =
    PulseRealm.MyPulseIdentity ||
    PulseRealm.PulseIdentity ||
    PulseRealm.identity ||
    {};

  const to = String(opts.to || opts.email || "").trim();
  const subject = String(opts.subject || "Message from PulseWorld OS").trim();
  const html = opts.html ? String(opts.html) : "";
  const text = String(opts.text || opts.body || opts.message || "").trim();

  if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
    return { ok: false, success: false, error: "Valid recipient email ('to') is required." };
  }
  if (!html && !text) {
    return { ok: false, success: false, error: "Email body ('text' or 'html') cannot be empty." };
  }

  const endpoint = opts.endpoint || `${PULSE_API_BASE}/PULSE-SERVER-EMAIL`;
  const payload = {
    mode: opts.mode || "user",
    templateId: opts.templateId || "PulseCustomMessage",
    to,
    email: to,
    ...(opts.cc ? { cc: opts.cc } : {}),
    subject,
    ...(html ? { html } : {}),
    text: text || subject,
    fromAlias: opts.fromAlias || identity.aliasHandle || identity.name || undefined,
    fromDomain: opts.fromDomain || identity.emailDomain || undefined,
    fromName: opts.fromName || identity.name || undefined,
    replyTo: opts.replyTo || undefined,
    localId: opts.localId || identity.id || identity.localId || undefined,
    stripeID: opts.stripeID || identity.stripeID || identity.tokenID || PulseRealm.PulseBankID || undefined
  };

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  return { ...data, ok: Boolean(res.ok && data?.ok !== false), status: res.status };
}

async function pulseRealmQueryLongTermMemory(query = "", opts = {}) {
  const params = new URLSearchParams({
    action: opts.action || "search",
    namespace: opts.namespace || "belize",
    ...(query ? { q: String(query) } : {}),
    ...(opts.limit ? { limit: String(opts.limit) } : {})
  });
  const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`);
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

async function pulseRealmSaveLongTermMemory(entry = {}) {
  const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "save", ...entry })
  });
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

async function pulseRealmGetBelizeFindings(refresh = false) {
  const url = `${PULSE_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?action=belize${refresh ? "&refresh=1" : ""}`;
  const res = await fetch(url);
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

async function pulseRealmGetBelizePower(zone = "", hours = 24) {
  const params = new URLSearchParams({ action: "power", hours: String(hours || 24) });
  if (zone) params.set("zone", String(zone));
  const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-LONGTERM-MEMORY?${params.toString()}`);
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

async function pulseRealmSendSMS(argsOrPhone, messageArg, extraOpts = {}) {
  const opts =
    argsOrPhone && typeof argsOrPhone === "object" && !Array.isArray(argsOrPhone)
      ? { ...argsOrPhone }
      : { to: argsOrPhone, message: messageArg, ...extraOpts };

  const identity =
    PulseRealm.MyPulseIdentity ||
    PulseRealm.PulseIdentity ||
    PulseRealm.identity ||
    {};

  const to = String(opts.to || opts.phone || opts.phoneNumber || identity.phone || "").trim();
  const message = String(opts.message || opts.body || opts.text || "").trim();
  if (!to) {
    return { ok: false, success: false, error: "Valid recipient phone number ('to') is required." };
  }
  if (!message) {
    return { ok: false, success: false, error: "SMS message text cannot be empty." };
  }

  const endpoint = opts.endpoint || `${PULSE_API_BASE}/PULSE-SERVER-SMS`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to,
      phone: to,
      message,
      body: message,
      fromName: opts.fromName || identity.name || "PulseWorld OS",
      localId: opts.localId || identity.id || identity.localId || undefined,
      stripeID: opts.stripeID || identity.stripeID || identity.tokenID || PulseRealm.PulseBankID || undefined
    })
  });
  const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
  return { ...data, ok: Boolean(res.ok && data?.ok !== false), status: res.status };
}

async function pulseRealmCheckInboxSubjects(opts = {}) {
  const identity =
    PulseRealm.MyPulseIdentity ||
    PulseRealm.PulseIdentity ||
    PulseRealm.identity ||
    {};
  const params = new URLSearchParams({ action: "inbox" });
  const localId = opts.localId || identity.id || identity.localId || "";
  const stripeID = opts.stripeID || identity.stripeID || identity.tokenID || PulseRealm.PulseBankID || "";
  const alias = opts.alias || identity.aliasEmail || identity.aliasHandle || identity.name || "";
  if (localId) params.set("localId", String(localId));
  if (stripeID) params.set("stripeID", String(stripeID));
  if (alias) params.set("alias", String(alias));
  if (opts.markRead) params.set("markRead", "1");
  const res = await fetch(`${PULSE_API_BASE}/PULSE-SERVER-EMAIL?${params.toString()}`);
  return await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
}

PulseRealm.SendEmail = pulseRealmSendEmail;
PulseRealm.sendEmail = pulseRealmSendEmail;
PulseRealm.SendSMS = pulseRealmSendSMS;
PulseRealm.sendSMS = pulseRealmSendSMS;
PulseRealm.CheckInboxSubjects = pulseRealmCheckInboxSubjects;
PulseRealm.checkInboxSubjects = pulseRealmCheckInboxSubjects;
if (typeof PulseRealm.SendAdminAlertEmail !== "function") {
  PulseRealm.SendAdminAlertEmail = (templateId, payload = {}) =>
    pulseRealmSendEmail({ ...payload, templateId, mode: "admin" });
}
PulseRealm.QueryBelizeMemory = pulseRealmQueryLongTermMemory;
PulseRealm.QueryLongTermMemory = pulseRealmQueryLongTermMemory;
PulseRealm.SaveLongTermMemory = pulseRealmSaveLongTermMemory;
PulseRealm.GetBelizeFindings = pulseRealmGetBelizeFindings;
PulseRealm.GetBelizePower = pulseRealmGetBelizePower;
PulseRealm.__binaryOSVersion = "v30.2-IMMORTAL-OPTB";
PulseRealm.__binaryOSBuiltAt = typeof __PULSE_BUILD_TS__ !== "undefined" ? __PULSE_BUILD_TS__ : new Date().toISOString();

export const World = {
  name:      "Pulse World OS",
  version:   "v30.2-IMMORTAL-OPTB",
  realm:     PulseRealm,
  signature: "PulseMultiverse-OS-Core-v3",
  builtAt:   PulseRealm.__binaryOSBuiltAt,
  ts:        Date.now(),
  SendEmail: pulseRealmSendEmail,
  SendSMS:   pulseRealmSendSMS,
  CheckInboxSubjects: pulseRealmCheckInboxSubjects,
  GetBelizeFindings: pulseRealmGetBelizeFindings,
  GetBelizePower: pulseRealmGetBelizePower,
  log:       (...args) => (PulseRealm.PulseLog   ?? console.log)(...args),
  warn:      (...args) => (PulseRealm.PulseWarn  ?? console.warn)(...args),
  error:     (...args) => (PulseRealm.PulseError ?? console.error)(...args),
};

console.log(
  "%c[PULSEWORLD::OS] Binary OS Module ONLINE — Signature:",
  "color:#00FFCC; font-weight:bold; font-family:monospace;",
  World.signature,
  "| Built:",
  World.builtAt
);
console.groupEnd();

export const world = World;
// DEFAULT EXPORT (for import speed from "...")
export default world;

// OPTIONAL: re-export DriftCompanion API
export * from "./DriftCompanion.js";
