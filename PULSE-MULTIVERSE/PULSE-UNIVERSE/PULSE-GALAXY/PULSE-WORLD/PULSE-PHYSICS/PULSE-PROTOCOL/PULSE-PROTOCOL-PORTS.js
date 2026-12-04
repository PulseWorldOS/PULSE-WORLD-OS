// ------------------------------------------------------------
// PULSE-PROTOCOL-PORTS.js
// IMMORTAL v33.0 — Unified Protocol Gateway (Signal‑Rooted, Addons‑Aware)
// ------------------------------------------------------------
//
//  - Signal is the primary expression membrane
//  - PulsePort IMMORTAL v33 auto‑integrated
//  - FinalityPort IMMORTAL auto‑bound
//  - Security IMMORTAL v33 aligned
//  - Addons IMMORTAL v33 attached + warmed
//  - Mesh / Bands / Pace / Signals auto‑attached if present
//  - Every port is a world‑layer expression surface
//  - Deterministic, drift‑proof, world‑aware
// ------------------------------------------------------------
import { ProtocolSignalPort, PulseSignalPort, __getPulseNetRegistry, __PulseMergedState, buildPulseWorldPort, FinalityPort } from "./PULSE-PROTOCOL-SIGNAL.js";
import { PulseSecurityPort, buildPulseIOKeyChainManager } from "./PULSE-PROTOCOL-SECURITY.js";
import { PulseProtocolAddons } from "./PULSE-PROTOCOL-ADDONS.js";
import { PulseProtocolCore } from "./PULSE-PROTOCOL-CORE.js";
import { PulseWorldAuthority } from "./PULSE-PROTOCOL-AUTHORITY.js";
import { PulsePort, scanExportedFunctionsFromFile, resolveEvolutionFilePath } from "./PULSE-PROTOCOL-PULSE.js";

const PulseRealm = globalThis.PulseRealm ?? (globalThis.PulseRealm = {});

const PulseMesh = PulseRealm.PulseMesh || null;
const PulseBand = PulseRealm.PulseBand || null;
const PulseSignals = PulseRealm.PulseSignals || null;
const PulsePace = PulseRealm.PulsePace || null;

// Optional: TrustCore presence (for conceptual anchoring)
const PulseWorldTrustCore =
  PulseRealm.PulseWorldTrustCore || null;

// ------------------------------------------------------------
// 4. IMMORTAL v33.0 — SIGNAL‑ROOTED PORT FAMILY
// ------------------------------------------------------------
//
//  Signal is the root membrane.
//  PulsePort is the world‑cycle engine.
//  SecurityPort is the trust membrane.
//  Addons extend ports at world‑layer.
//  Finality subsystems are deterministic world‑layer organs.
//  Mesh/Bands/Pace/Signals are optional world‑layer harmonizers.
// ------------------------------------------------------------

console.log("%c⟙ PULSE WORLD PROTOCOL v30.0 — [PulsePortsBridge] Pulse Protocol Ports Engaging..",
  "color:#90CAF9; font-weight:bold; font-family:monospace;"
);
const __files = {};

export const fs = {
  statSync(p) {
    if (!__files[p]) throw new Error("ENOENT");
    return {
      size: __files[p].length,
      modified: PulseRealm.PulseNOW,
      isFile: () => true,
      isDirectory: () => false
    };
  },

  existsSync(p) {
    return Object.prototype.hasOwnProperty.call(__files, p);
  },

  readFileSync(p) {
    if (!__files[p]) throw new Error("ENOENT");
    return __files[p];
  },

  writeFileSync(p, data) {
    __files[p] = String(data);
    return true;
  },

  mkdirSync(p) {
    return true;
  },

  readdirSync(prefix = "/") {
    return Object.keys(__files).filter(k => k.startsWith(prefix));
  }
};

export const PATH = {
  join: (...parts) =>
    parts.filter(Boolean).join("/").replace(/\/+/g, "/"),

  resolve: (...parts) => {
    const joined = parts.filter(Boolean).join("/");
    if (/^https?:\/\//i.test(joined)) {
      const m = joined.match(/^(https?:\/\/)(.*)$/i);
      return m[1] + m[2].replace(/\/+/g, "/");
    }
    let full = joined.replace(/\/+/g, "/");
    const isAbs = full.startsWith("/");
    const segments = full.split("/");
    const resolved = [];

    for (const seg of segments) {
      if (!seg || seg === ".") continue;
      if (seg === "..") {
        resolved.pop();
        continue;
      }
      resolved.push(seg);
    }

    const out = (isAbs ? "/" : "") + resolved.join("/");
    return out.replace(/\/+/g, "/") || "/";
  },

  dirname: (p) => {
    const i = p.lastIndexOf("/");
    return i > 0 ? p.slice(0, i) : "/";
  },

  basename: (p) => {
    const i = p.lastIndexOf("/");
    return i >= 0 ? p.slice(i + 1) : p;
  },

  extname: (p) => {
    const i = p.lastIndexOf(".");
    return i >= 0 ? p.slice(i) : "";
  },

  normalize: (p) => String(p).replace(/\/+/g, "/"),

  isAbsolute: (p) => p.startsWith("/"),

  exists: (p) => {
    if (!p || typeof p !== "string") return false;
    const clean = p.replace(/\/+/g, "/");

    // 1) Page registry
    try {
      if (PulseRealm.PulseBarrierRoute && PulseRealm.PulseBarrierRoute[clean]) return true;
    } catch {}

    // 2) Organism map pages
    try {
      const map = PulseRealm.PulseOrganismMap || null;
      if (map.systems.UI.pages) {
        if (map.systems.UI.pages[clean]) return true;
        if (map.systems.UI.pages[path.basename(clean)]) return true;
      }
    } catch {}

    // 3) Virtual files
    try {
      if (PulseRealm.PulseRuntime.virtualFiles[clean]) return true;
    } catch {}

    // 4) Chunk registry
    try {
      const reg = PulseRealm.PulseChunks.registry;
      if (reg.has(clean) || reg.has(path.basename(clean))) return true;
    } catch {}

    // 5) World registry
    try {
      if (PulseRealm.PulseWorld.registry[clean]) return true;
    } catch {}

    // 6) Virtual FS
    return fs.existsSync(clean);
  }
};

export const ProtocolPulsePort = {
  import(id, pulseFlag = false) {
    return PulsePort(id, pulseFlag);
  },

  export(id, value, meta = {}) {
    return PulsePort(id, value, meta);
  },

  subimport(id, subpath) {
    if (!id || !subpath) return null;
    return PulsePort(id, String(subpath));
  },

  organism() {
    return PulsePort("ORGANISM");
  },

  scanFileExports(filePath) {
    return scanExportedFunctionsFromFile(filePath);
  },

  registerFileNamespace(namespaceName, filePath, moduleObj) {
    if (!namespaceName || !filePath || !moduleObj) return null;

    const funcs = scanExportedFunctionsFromFile(filePath);
    const registry = {};

    for (const f of funcs) {
      const fn = moduleObj[f.name];
      if (typeof fn === "function") {
        registry[f.name] = fn;
      }
    }

    return registry;
  },

  // Expose resolver for debugging / tooling
  resolveFilePath(filePath) {
    if (!PATH) return filePath;
    return resolveEvolutionFilePath(filePath);
  },

  // ⭐ IMMORTAL v33.0 — EVOLUTION‑AWARE ONE-LINE FILE EXPRESSION
  async expressFile(namespaceName, filePath) {
    if (!namespaceName || !filePath) return null;
    if (!PATH) {
      PulseRealm.PulseWarn(
        "signal",
        "[PulsePort] Pulse Protocol Route Expression Not Ready for ExpressFile:",
        filePath
      );
      return null;
    }

    const resolvedPath = resolveEvolutionFilePath(filePath);
    // const resolvedPath = "./PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/3RDPARTY/PulseWorldEmailTemplate-v30.js";

    try {
      const resolved = PATH.resolve(resolvedPath);
      const isHttpUrl = /^https?:\/\//i.test(resolved);
      if (!isHttpUrl && !PATH.exists(resolved)) {
        PulseRealm.PulseWarn(
          "signal",
          "[PulsePort] Pulse Protocol Route ExpressFile Missing:",
          resolved
        );
        return null;
      }

      const moduleObj = await import(resolved);
      const registry = {};

      // ⭐ FIX: Accept objects AND functions
      for (const key of Object.keys(moduleObj)) {
        const value = moduleObj[key];

        // Accept:
        // ✔ functions
        // ✔ objects (your email templates)
        // Ignore:
        // ✖ undefined
        // ✖ null
        if (value !== undefined && value !== null) {
          registry[key] = value;
        }
      }

      PulsePort(namespaceName, registry, { tier: "world" });

      PulseRealm.PulseLog(
        "signal",
        `[PulsePort] Pulse Protocol Route Expressed Namespace "${namespaceName}" from `,
        resolvedPath
      );

      try {
        if (
          PulseWorldTrustCore &&
          typeof PulseWorldTrustCore.snapshotTrustCore === "function"
        ) {
          void PulseWorldTrustCore.snapshotTrustCore();
        }
      } catch {}

      return registry;
    } catch (err) {
      PulseRealm.PulseError(
        "signal",
        "[PulsePort] Pulse Protocol Route ExpressFile Failed:",
        err
      );
      return null;
    }
  },

  async autoInit() {
    try {
      PulseRealm.PulseLog(
  "signal","[PulsePort] Pulse Protocol Route Initializaing...");

      if (!PATH) {
        PulseRealm.PulseWarn(
  "signal","[PulsePort] Pulse Protocol Routh Not Attached; Skipping EmailTemplates Initialization!");
        return;
      }

      const origin =
        (typeof globalThis.location !== "undefined" && globalThis.location.origin && globalThis.location.origin !== "null")
          ? globalThis.location.origin
          : `https://${PulseRealm.CurrentHost || "www.pulseworld.net"}`;
      const defaultFile =
        `${origin}/PULSE-UNIVERSE/PULSE-GALAXY/PULSE-WORLD/PULSE-PHYSICS/X-PULSE-X/3RDPARTY/PulseWorldEmailTemplate-v30.js`;


      await this.expressFile("emailTemplates", defaultFile);
    } catch (err) {
      PulseRealm.PulseError(
  "signal","[PulsePort] Pulse Protocol Route Initialization Failed:", err);
    }
  }
};

export const PulseProtocolPorts = {
  // ⭐ PRIMARY EXPRESSION MEMBRANE
  signal: PulseSignalPort, // merged‑pulse engine (IMMORTAL v33)
  // // ⭐ WORLD‑CYCLE ENGINE
  // pulse: ProtocolPulsePort, // Pulse engine (timing + world cycles)
  core: PulseProtocolCore, // Alias for world‑layer root

  // ⭐ SECURITY / TRUST
  security: PulseSecurityPort,

  // ⭐ ADDONS (IMMORTAL v33)
  addons: PulseProtocolAddons,

  // ⭐ OPTIONAL WORLD‑LAYER HARMONIZERS
  mesh: PulseMesh || null,
  bands: PulseBand || null,
  signals: PulseSignals || null,
  pace: PulsePace || null,

  // ⭐ CORE MEMBRANE (IMMORTAL v3)
  coreMembrane: PulseProtocolCore
};


// ------------------------------------------------------------
// 6. SIGNAL‑ROOTED EXPRESSION BINDING
// ------------------------------------------------------------
//
//  Every port becomes an expression surface.
//  Signal is the root membrane.
//  Pulse cycles feed into Signal.
//  Finality dispatch feeds back into Signal.
// ------------------------------------------------------------

try {

    FinalityPort.__ports = PulseProtocolPorts;
    FinalityPort.Ports = PulseProtocolPorts;
    PulseRealm.PulseLog(
  "signal","[PulsePortsSignal] Pulse Port Signal Bound to FinalityPort!");
  
} catch (err) {
  PulseRealm.PulseWarn(
  "signal",
    "[PulsePortsSignal] Pulse Port Signal Failed to Bind to FinalityPort:",
    err
  );
}

// ------------------------------------------------------------
// 5. AUTO‑INIT: Pulse Engine + Addons Warmup (IMMORTAL v33)
// ------------------------------------------------------------
//
//  PulsePort.autoInit() performs:
//   - world‑cycle warmup
//   - timing membrane activation
//   - deterministic world‑layer sync
//
//  Addons.attachAll() + warmAll() perform:
//   - addon instantiation
//   - ports extension
//   - addon init() pipeline
// ------------------------------------------------------------

try {
  const pulse = ProtocolPulsePort;

  if (pulse) {
    pulse.autoInit();
    PulseRealm.PulseLog(
  "signal","[PulsePortsBridge] Pulse Protocol Port Initialized & Open!");
  } else {
    PulseRealm.PulseWarn(
  "signal","[PulsePortsBridge] Pulse Protocol Port Missing..");
  }
} catch (err) {
  PulseRealm.PulseError(
  "signal","[PulsePortsBridge] Pulse Protocol Port Failed:", err);
}

try {
  const addons = PulseProtocolAddons;
    const { addons: attached } = addons.attachAll(PulseProtocolPorts) || {};
    PulseRealm.PulseLog(
  "signal",
      "[PulsePortsAddons] Pulse Protocol Addons AttachAll Executed!",
      attached ? Object.keys(attached) : []
    );

    addons
      .warmAll(PulseProtocolPorts, { phase: "boot" })
      .then(({ addons: warmed }) => {
        console.groupCollapsed(
          "%c⟙ PULSE WORLD PROTOCOL v30.0 — [PulsePortsAddons] Addons WarmAll Completed!",
          "color:#7DF9FF;font-weight:bold;"
        );

        console.log("%cWarmed Addons:", "color:#00FF9C;font-weight:bold;");
        console.log( warmed ? Object.keys(warmed) : [] );

        console.groupEnd();
      })
      .catch(err => {
        PulseRealm.PulseError(
  "signal","[PulsePortsAddons] Pulse Protocol Addons WarmAll Failed:", err);
      });
} catch (err) {
  PulseRealm.PulseError(
  "signal","[PulsePortsAddons] Pulse Protocol Addons Init Failed:", err);
}

// ------------------------------------------------------------
// 7. AUTHORITY REGISTRATION (IMMORTAL v3)
// ------------------------------------------------------------
//
//  Authority tracks readiness of:
//   - Pulse engine
//   - Signal membrane
//   - Security membrane
//   - Addons
//   - Finality subsystems
//   - Mesh / Bands / Pace
//   - Core membrane
//
//  This attaches the entire port family as the world‑layer gateway.
// ------------------------------------------------------------

try {

    PulseWorldAuthority.attachPortFamily(PulseProtocolPorts);
    PulseRealm.PulseLog(
  "signal",
      "[PulsePortsBridge] Pulse Protocol Port Family Attached to Authority!"
    );
  
} catch {
  // IMMORTAL: never throw from authority attach
}


// ------------------------------------------------------------
// 8. GLOBAL BRIDGE (optional)
// ------------------------------------------------------------

export const ProtocolSignalPorts = ProtocolSignalPort;
export const PulseSignalPorts = PulseSignalPort;
export const PulseNetRegistry = __getPulseNetRegistry;
export const PulsedMergedState = __PulseMergedState;
export const PulseWorldPortBuild = buildPulseWorldPort;
export const ProtocolPulsePorts = PulseProtocolPorts;
export const PulsePorts = PulseProtocolPorts;
export const ProtocolSecurityPorts = PulseSecurityPort;
export const buildPulseIOKeyChainManagers = buildPulseIOKeyChainManager;
// ------------------------------------------------------------
// 9. EXPORT — IMMORTAL v33 Unified Port Family
// ------------------------------------------------------------

  PulseRealm.ProtocolPorts = {
    PulseProtocolPorts,
    PulseWorldTrustCore,
    PulseMesh,
    PulseSignals,
    PulsePace,
    PulseBand,
    PulseSignalPort,
    buildPulseWorldPort
  }

PulseRealm.PulseProtocolPorts = PulseProtocolPorts;