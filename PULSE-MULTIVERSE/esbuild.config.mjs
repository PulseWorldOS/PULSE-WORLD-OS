// ============================================================================
// FILE: PULSE-MULTIVERSE/esbuild.config.mjs
// PURPOSE: Browser bundle build script for PULSE-MULTIVERSE (Index.js → dist/)
//
// WHY THIS FILE EXISTS:
//   PULSE-WORLD-COMPILER.js (in X-PULSE-X/3RDPARTY) contains a dynamic
//   `import("esbuild")` fallback that is a Node-only tool used for server-side
//   compilation. When esbuild bundles the browser app with --platform=browser,
//   it tries to resolve this import and pulls in esbuild's own Node.js internals
//   (fs, os, path, child_process, crypto, tty), causing 6 resolution errors.
//
// FIX STRATEGY (zero source-code changes):
//   1. A custom esbuild PLUGIN intercepts any import of "esbuild" or Node
//      built-in modules (fs, path, os, crypto, child_process, tty) during
//      the browser bundle pass and replaces them with a safe null-stub that
//      returns empty/noop values at runtime.
//   2. The PULSE-WORLD-COMPILER.js already has a 3-step fallback resolution:
//         1st: PulsePort registry  (runtime-injected)
//         2nd: PulseRealm.__PulseEsbuild (runtime-injected)
//         3rd: dynamic import("esbuild")  ← STUBBED (never runs in browser)
//      This means the stub is 100% safe — esbuild is only used server-side.
//
// USAGE:
//   From inside PULSE-MULTIVERSE/:
//     node esbuild.config.mjs
//   Or via npm script (see package.json build:multiverse):
//     npm run build:multiverse
// ============================================================================

import * as esbuild from "esbuild";
import { fileURLToPath } from "url";
import { dirname, resolve, sep } from "path";
import { copyFileSync, existsSync, readdirSync, createWriteStream, mkdirSync, rmSync } from "fs";
import { execSync } from "child_process";


const __dirname = dirname(fileURLToPath(import.meta.url));

// ============================================================================
// ⭐ NEW: Build Invocation Diagnostics
// ============================================================================
const invokedScript = process.env.npm_lifecycle_event || "direct";
console.log("🔍 Build Invocation:", invokedScript);
console.log("🔧 Invocation Source:", invokedScript === "direct" ? "node" : "npm script");
console.log("🧭 Build Surface: PULSE-MULTIVERSE / IMMORTAL++ Deterministic Layer\n");

function zipExtensionFolder() {
  const sourceDir = resolve(__dirname, "PULSE-ENGINE/PULSE-BROWSER");
  const outZipPath = resolve(__dirname, "PULSE-ENGINE/pulse-browser.zip");
  // const outZip2Path = resolve(__dirname, "PULSE-ENGINE/pulse-browser-copy.zip");
  // const outZip3Path = resolve(__dirname, "PULSE-ENGINE/pulse-browser-tier2.zip");

  if (!existsSync(sourceDir)) {
    console.warn("⚠️ Extension source folder not found, skipping zip:", sourceDir);
    return;
  }

  let zippedFresh = false;
  const tmpZipPath = resolve(__dirname, "PULSE-ENGINE/.pulse-browser.tmp.zip");
  rmSync(tmpZipPath, { force: true });

  if (process.platform === "win32") {
    try {
      execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${sourceDir}\\*' -DestinationPath '${tmpZipPath}' -Force"`,
        { stdio: "pipe" }
      );
      zippedFresh = existsSync(tmpZipPath);
    } catch (winErr) {
      console.warn("⚠️ PowerShell Compress-Archive failed:", winErr.message);
    }
  } else {
    // Linux / macOS / Netlify Ubuntu: try fast native `zip`, then python3 zipfile fallback
    try {
      execSync(`zip -rq "${tmpZipPath}" . -x "*.DS_Store" "_metadata/*"`, {
        cwd: sourceDir,
        stdio: "pipe",
      });
      zippedFresh = existsSync(tmpZipPath);
    } catch (_) {
      try {
        execSync(
          `python3 -c "import os, zipfile; src=os.path.abspath('${sourceDir.replace(/'/g, "\\'")}'); dst=os.path.abspath('${tmpZipPath.replace(/'/g, "\\'")}'); z=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED);\nfor r,ds,fs in os.walk(src):\n ds[:]=[d for d in ds if d!='_metadata']\n for f in fs:\n  if f=='.DS_Store': continue\n  p=os.path.join(r,f); z.write(p, os.path.relpath(p,src))\nz.close()"`,
          { stdio: "pipe" }
        );
        zippedFresh = existsSync(tmpZipPath);
      } catch (pyErr) {
        console.warn("⚠️ Native zip/python3 unavailable on build host — keeping existing pre-built extension zips:", pyErr.message);
      }
    }
  }

  if (zippedFresh) {
    rmSync(outZipPath, { force: true });
    copyFileSync(tmpZipPath, outZipPath);
    rmSync(tmpZipPath, { force: true });
  }

  if (existsSync(outZipPath)) {
    // // Build ONCE, copy twice (3x faster on Windows & Linux!)
    // copyFileSync(outZipPath, outZip2Path);
    // copyFileSync(outZipPath, outZip3Path);
    console.log(`📦 Extension Zipped (${zippedFresh ? "fresh" : "cached"}): ${outZipPath}`);
    // console.log(`📦 Extension Copied: ${outZip2Path}`);
    // console.log(`📦 Extension Copied: ${outZip3Path}`);
  }
}

function zipTier3BridgeFolder() {
  const sourceDir = resolve(__dirname, "PULSE-ENGINE/PulseDesktopBridge");
  const outZipPath = resolve(__dirname, "PULSE-ENGINE/pulse-tier3-flashcua-bridge.zip");
  if (!existsSync(sourceDir)) return;

  let zippedFresh = false;
  const tmpZipPath = resolve(__dirname, "PULSE-ENGINE/.pulse-tier3-bridge.tmp.zip");
  rmSync(tmpZipPath, { force: true });

  if (process.platform === "win32") {
    try {
      execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${sourceDir}\\*' -DestinationPath '${tmpZipPath}' -Force"`,
        { stdio: "pipe" }
      );
      zippedFresh = existsSync(tmpZipPath);
    } catch (_) {}
  } else {
    try {
      execSync(`zip -rq "${tmpZipPath}" . -x "*.DS_Store"`, { cwd: sourceDir, stdio: "pipe" });
      zippedFresh = existsSync(tmpZipPath);
    } catch (_) {
      try {
        execSync(
          `python3 -c "import os, zipfile; src=os.path.abspath('${sourceDir.replace(/'/g, "\\'")}'); dst=os.path.abspath('${tmpZipPath.replace(/'/g, "\\'")}'); z=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED);\nfor r,ds,fs in os.walk(src):\n for f in fs:\n  if f=='.DS_Store': continue\n  p=os.path.join(r,f); z.write(p, os.path.relpath(p,src))\nz.close()"`,
          { stdio: "pipe" }
        );
        zippedFresh = existsSync(tmpZipPath);
      } catch (_) {}
    }
  }

  if (zippedFresh) {
    rmSync(outZipPath, { force: true });
    copyFileSync(tmpZipPath, outZipPath);
    rmSync(tmpZipPath, { force: true });
  }
  if (existsSync(outZipPath)) {
    console.log(`🖥️ Tier 3 FlashCUA Bridge Zipped (${zippedFresh ? "fresh" : "cached"}): ${outZipPath}`);
  }
}


// ============================================================================
// PLUGIN: Node/esbuild stub — intercepts Node-only packages in browser bundles
// ============================================================================
const nodeBuiltinsStubPlugin = {
  name: "node-builtins-browser-stub",
  setup(build) {

    console.log("🔌 Activating Plugin: node-builtins-browser-stub");

    const NODE_ONLY_PACKAGES = [
      "esbuild",
      "fs",
      "path",
      "os",
      "child_process",
      "crypto",
      "tty",
      "stream",
      "util",
      "events",
      "buffer",
      "url",
      "http",
      "https",
      "net",
      "readline",
      "assert",
      "vm",
      "worker_threads",
    ];

    console.log("📦 Node-only packages stubbed:", NODE_ONLY_PACKAGES.join(", "));

    const filter = new RegExp(
      `^(${NODE_ONLY_PACKAGES.map((p) => p.replace("/", "\\/")).join("|")})$`
    );

    build.onResolve({ filter }, (args) => {
      console.log(`🛑 Stub Intercept: ${args.path}`);
      return { path: args.path, namespace: "pulse-node-stub" };
    });

    build.onLoad({ filter: /.*/, namespace: "pulse-node-stub" }, (args) => {
      console.log(`📄 Generating stub for: ${args.path}`);
      const pkg = args.path;
      let stubCode = "";

      if (pkg === "esbuild") {
        stubCode = `
export default null;
export const build = null;
export const transform = null;
export const version = "0.0.0-browser-stub";
`;
      } else if (pkg === "fs") {
        stubCode = `
export const readFileSync = () => "";
export const writeFileSync = () => {};
export const existsSync = () => false;
export const readdirSync = () => [];
export const mkdirSync = () => {};
export const statSync = () => ({});
export const createReadStream = () => null;
export const createWriteStream = () => null;
export default { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, statSync, createReadStream, createWriteStream };
`;
      } else if (pkg === "path") {
        stubCode = `
export const join = (...parts) => parts.join("/");
export const resolve = (...parts) => parts.join("/");
export const dirname = (p) => p.split("/").slice(0, -1).join("/") || ".";
export const basename = (p) => p.split("/").pop();
export const extname = (p) => { const b = p.split("/").pop(); const i = b.lastIndexOf("."); return i > 0 ? b.slice(i) : ""; };
export const sep = "/";
export default { join, resolve, dirname, basename, extname, sep };
`;
      } else {
        stubCode = `
export default {};
`;
      }

      return { contents: stubCode, loader: "js" };
    });
  },
};

// ============================================================================
// PLUGIN: External HTTP/HTTPS URL imports
// ============================================================================
const externalUrlPlugin = {
  name: "external-http-url-imports",
  setup(build) {
    console.log("🔌 Activating Plugin: external-http-url-imports");

    build.onResolve({ filter: /^https?:\/\// }, (args) => {
      console.log(`🌍 External URL preserved: ${args.path}`);
      return { path: args.path, external: true };
    });
  },
};


// ============================================================================
// PLUGIN: Linux Case-Insensitive Relative Resolver (Windows/macOS → Netlify Linux)
// Fixes case-mismatched imports like `../Pulse-Coordinator/...` vs `PULSE-COORDINATOR`
// so Netlify's case-sensitive Linux build environment never fails on Windows-authored paths!
// ============================================================================
const dirEntriesCache = new Map();
function getDirEntries(dir) {
  if (!dirEntriesCache.has(dir)) {
    try {
      dirEntriesCache.set(dir, readdirSync(dir));
    } catch {
      dirEntriesCache.set(dir, null);
    }
  }
  return dirEntriesCache.get(dir);
}

function resolveCaseInsensitivePath(absPath) {
  const normalized = resolve(absPath);
  const parts = normalized.split(sep).filter(Boolean);
  let cur = sep;
  for (const part of parts) {
    const entries = getDirEntries(cur);
    if (!entries) return null;
    if (entries.includes(part)) {
      cur = cur === sep ? sep + part : cur + sep + part;
      continue;
    }
    const lower = part.toLowerCase();
    const match = entries.find((e) => e.toLowerCase() === lower);
    if (!match) return null;
    cur = cur === sep ? sep + match : cur + sep + match;
  }
  return existsSync(cur) ? cur : null;
}

const linuxCaseInsensitiveResolvePlugin = {
  name: "linux-case-insensitive-resolve",
  setup(build) {
    build.onResolve({ filter: /^\.\.?\// }, (args) => {
      if (!args.resolveDir) return null;
      const candidate = resolve(args.resolveDir, args.path);
      const exact = resolveCaseInsensitivePath(candidate) ||
        resolveCaseInsensitivePath(candidate + ".js") ||
        resolveCaseInsensitivePath(candidate + ".mjs");
      if (exact) {
        return { path: exact };
      }
      return null;
    });
  },
};

const BUILD_TIMESTAMP = new Date().toISOString();

const sharedConfig = {
  bundle:      true,
  minify:      true,
  format:      "esm",
  platform:    "browser",
  plugins:     [externalUrlPlugin, nodeBuiltinsStubPlugin, linuxCaseInsensitiveResolvePlugin],
  define:      { __PULSE_BUILD_TS__: JSON.stringify(BUILD_TIMESTAMP) },
  treeShaking: true,
  sourcemap:   false,
  logLevel:    "info",
  metafile:    false,
};

console.log("⚙️ Shared Build Config Loaded");

// Build 1 — Kernel (speed export)
const kernelConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSSpeed.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSSpeed.js"),
};

// Build 1 — Kernel (speed export)
const touchConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSTouch.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSTouch.js"),
};

// Build 2 — World (world export)
const worldConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSWorld.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSWorld.js"),
};

// Build 3 — Abilities (abilities export)
const abilitiesConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSAbilities.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSAbilities.js"),
};

// Build 3 — Abilities (abilities export)
const senseConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSSenses.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSSenses.js"),
};
// Build 3 — Abilities (abilities export)
const evoConfig = {
  ...sharedConfig,
  entryPoints: [resolve(__dirname, "PulseOSEvolution.js")],
  outfile:     resolve(__dirname, "PULSE-PORT/PulseOSEvolution.js"),
};
// ============================================================================
// RUN ALL 3 BUILDS IN PARALLEL
// ============================================================================
console.log("🌐 PULSE-WORLD BUILD SYSTEM");
console.log("============================");
console.log("📦 Build 1:  PulseOSSpeed.js    → PULSE-PORT/PulseOSSpeed.js    (speed)");
console.log("📦 Build 2:  PulseOSImports.js   → PULSE-PORT/PulseOSWorld.js     (world)");
console.log("📦 Build 3:  PulseOSAbilities.js → PULSE-PORT/PulseOSAbilities.js (abilities)");
console.log("📦 Build 4:  PulseOSTouch.js → PULSE-PORT/PulseOSTouch.js (touch)");
console.log("📦 Build 5:  PulseOSSenses.js → PULSE-PORT/PulseOSSenses.js (satellites)");
console.log("📦 Build 6:  PulseOSEvolution.js → PULSE-PORT/PulseOSEvolution.js (evolution)");
console.log("🌍 Platform: browser");
console.log("📄 Format:   ESM (minified)");
console.log("============================\n");

const startTime = Date.now();
console.log("⏱️ Build Start Time:", new Date(startTime).toLocaleTimeString(), "\n");

Promise.all([
  esbuild.build(kernelConfig).then(() => console.log("⚡ Kernel Build Complete")),
  esbuild.build(worldConfig).then(() => {
    const portWorldPath = resolve(__dirname, "PULSE-PORT/PulseOSWorld.js");
    const extWorldPath = resolve(__dirname, "PULSE-ENGINE/PULSE-BROWSER/PulseOSWorld.js");
    try {
      if (existsSync(portWorldPath)) {
        copyFileSync(portWorldPath, extWorldPath);
        console.log("🌎 World Build Complete (+ synced to PULSE-ENGINE/PULSE-BROWSER/PulseOSWorld.js)");
      } else {
        console.log("🌎 World Build Complete");
      }
    } catch (syncErr) {
      console.warn("⚠️ World synced to PULSE-PORT, extension copy warning:", syncErr.message);
    }
  }),
  esbuild.build(abilitiesConfig).then(() => console.log("🧬 Abilities Build Complete")),
  esbuild.build(touchConfig).then(() => console.log("🧬 Touch Build Complete")),
  esbuild.build(senseConfig).then(() => console.log("🧬 Senses Build Complete")),
  esbuild.build(evoConfig).then(() => console.log("🧬 Evolution Build Complete")),
])
  .then(() => {
     // Runs AFTER PulseOSWorld.js has been copied into PULSE-ENGINE/PULSE-BROWSER/
    zipExtensionFolder();
    zipTier3BridgeFolder();
    const endTime = Date.now();
    console.log("\n✅ PULSE-WORLD BUILD COMPLETE");
    console.log("   PULSE-PORT/PulseOSSpeed.js    → port.serviceworker.net (speed)");
    console.log("   PULSE-PORT/PulseOSWorld.js     → port.binaryos.net (world)");
    console.log("   PULSE-PORT/PulseOSAbilities.js → port.gpuprocessing.Net (abilities)");
    console.log("   PULSE-PORT/PulseOSTouch.js → port.booleanlogic.net (touch)");
    console.log("   PULSE-PORT/PulseOSSenses.js → port.orbitalmap.net (satellites)");
    console.log("   PULSE-PORT/PulseOSEvolution.js → port.pulseworld.net (evolution)");
    console.log("\n✅ PULSE-WORLD BUILD & EXTENSION ZIP COMPLETE");
    console.log("   Download URL → https://www.pulseworld.net/");
    console.log("⏱️ Total Build Time:", (endTime - startTime) + "ms\n");
  })
  .catch((err) => {
    console.error("\n❌ BUILD FAILED:", err.message);
    process.exit(1);
  });
