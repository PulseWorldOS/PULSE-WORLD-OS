# PulseWorld OS: Higher AI, DeepAgents Swarm & Dual-AI Bridge Guide

This guide explains everything updated in PulseBrowser OS and PulseCoreMemory in plain English, plus how to add your own DeepAgent tools, swarm crews, and 12-AI Jury workflows.

---

## 1. What Was Fixed & Upgraded

### A. Higher AI, WebGPU Safety, Cache Loads, Low-GPU Nano & Phi-3.5 Vision
- **No more 8 GB VRAM crash (`DXGI_ERROR_DEVICE_REMOVED 0x887A0005`):** `detectGPUCapacity()` in `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/PBHigherModels.js`, `PBFrontPage.js`, `PBCompanion.js`, and `PBContent.js` now defaults to non-destructive hardware limit detection (`runProbe = false`). The legacy 8 GB stress allocation loop in `PBFrontPage.js` was also removed, and previewing 70B models no longer inflates the displayed GPU VRAM.
- **Low-GPU hardware & Gemini Nano safety:** `PBCompanion.js` and `PBFrontPage.js` now cleanly check `LanguageModel.availability() === "unavailable"` before creating a Nano session and wrap `initWebGPUCompute()` so low-VRAM systems stay completely error-free.
- **User model choice is always respected (plus intentional MoE multi-model crews):**
  - Default GPU recommendations on 8 GB to 32 GB GPUs pick fast modern models (such as `qwen-7b`), never forcing the 11.8 GB `Llama 2 13B` legacy model over a user's hand-picked model.
  - Opening a new tab checks status cleanly and only resumes your already-enabled hand-picked model (never triggering unsolicited downloads when AI is Off).
  - Switching models immediately cancels any prior in-flight download, and `PBCompanion.js` never spins up a duplicate Service Worker engine alongside the offscreen worker.
  - Clicking **Off** is preemptive and instant, persists `higherUserDisabled: true` before any status check can race, remembers your chosen model in the dropdown without downloading it, and stays 100% Off across reloads and new tabs.
  - Users can still intentionally install and keep multiple models in browser storage for Mixture-of-Experts (`run_parallel_model_crew` / `dispatch_model_task`) workflows whenever Higher AI is turned On.
- **No more mid-cache-load freezes:** `PBHigherAIWorker.js` no longer forces an `8192` context window on laptops, mid-tier GPUs, or Vision models. Extended context is only used on 8 GB+ GPUs with ample headroom, and text models automatically retry with a compact `2048` context if VRAM gets tight.
- **Verified VRAM promotion & crash demotion now persist:** Workers do not have `localStorage`, so `PBHigherAIWorker.js` reports `vram_promote` and `vram_demote` events back to the offscreen host `PBHigherAI.js`, which saves verified hardware ceilings accurately using a consistent GPU signature.
- **Accurate loading vs thinking status:** `PBFrontPage.js` keeps the banner on `Waiting for model to finish loading...` until the model actually starts reading your prompt (`prefill`), resetting the thinking timer at inference time.
- **Phi-3.5 Vision image input & Reverse-Vision SVG fixed:**
  - Updated `manifest.json` and `netlify.toml` Content Security Policy (`style-src`, `style-src-elem`, `style-src-attr`, `connect-src * data: blob:`, `worker-src`, `font-src`, `frame-src`) so both `www.pulseworld.net` inline styles and WebLLM's `fetch("data:image/...")` call work cleanly with zero CSP errors.
  - Replaced raw `<img ...>` HTML strings in `PBFrontPage.js` with markdown image previews so attached photos render as clean `160px` thumbnails instead of flooding chat with base64 text.
  - Fixed the Reverse-Vision SVG namespace to `xmlns="http://www.w3.org/2000/svg"`, added inline sanitized `<svg>` rendering in chat, and separated Normal Vision analysis from Recreate SVG mode.

### B. LangChain + LangGraph + DeepAgents Chrome MV3 Bundle & Local Tool Calling
Chrome extensions cannot load raw npm package names directly. We added a repeatable `esbuild` browser pipeline that compiles `@langchain/core`, `@langchain/langgraph/web`, `deepagents/browser`, `zod` (in MV3 CSP-safe `jitless` mode), and `zod-to-json-schema` into a single browser-ready ES module:
- **Entry file:** `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/src/deepagent-vendor-entry.js`
- **Build script:** `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/build-deepagent.mjs`
- **Output bundle:** `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/PBDeepAgentBundle.js` (also synced to `OVERMIND-PRIMES/PBDeepAgentBundle.js`)
- **Unified, loop-proof local-model tool calling:** Removed conflicting `<tool_call>` vs `{"tool_calls":...}` system prompts between `PBHigherAI.js` and `PBHigherAIWorker.js`, compacted tool schemas for 3B to 8B models (like Phi-3.5 Vision), normalized common parameter aliases (`path` to `file_path`, `text` to `content`, `done` to `complete`), added resilient JSON repair plus a duplicate-call loop-breaker so small models never hit `Recursion limit of 18`, and auto-saved requested files like `/notes.md` while completing finished tasks.
- **Interactive Swarm Tasks, Virtual Files & "Which AI Did What" Viewer:** Every virtual file created by `write_file` (like `/notes.md`) is persisted in `chrome.storage.local` (`pulseSwarmFiles_v1`), and every AI execution step is logged to `pulseSwarmReports_v1`. Results render directly inside the Overmind chat panel with **AI Participants**, a step-by-step **Which AI Did What** report, **Swarm Tasks** with **Clear Tasks**, and **Virtual Files** with one-click **Copy**, **Download**, and **Clear Files** buttons.
- **Rebuild command (run anytime you upgrade npm packages):**
  ```bash
  npm run build:deepagent
  ```

### C. Always-On Prime Nano + Higher AI Shared Context Bridge
- **Both engines stay open:** `PBCompanion.js` keeps the MV3 offscreen document (`PBHigherAI.html`) alive across tab and panel switches using a lightweight keep-alive ping, while `PBFrontPage.js` keeps Prime Nano (`aiSession`) warm when you toggle between Prime Nano and Higher AI.
- **Shared rolling memory (`pulseSharedAIContext_v1`):** Real conversation turns from Prime Nano, Higher AI, and DeepAgent swarm completions are automatically summarized and stored in `chrome.storage.local` (up to 16 compact entries). Startup auto-greetings are never persisted, `<think>` reasoning is stripped, and raw SVGs are compacted so neither model overflows.
- **Quota-safe Prime Nano rollover:** Before every Prime Nano turn, `PBFrontPage.js` checks Chrome's native `inputUsage / inputQuota`. If Nano reaches 80% capacity, it cleanly rolls into a fresh session seeded with the compact shared context summary.

### D. PulseCoreMemory, `_EVOLUTION` v33, Service Worker Panel, Layout & Fast HUD Fixes
- **Circular TDZ & `_EVOLUTION` v33 CoreMemory boot warnings fixed:** `PULSE-CORE-GOVERNOR.js`, `PULSE-CORE-MEMORY.js`, and the `_EVOLUTION` v33 organs (`Memory`, `Router`, `Impulse`, `Icons`, `Animations`, `Styles`, `Brain`, `Code`, `AIConsole`) now dynamically resolve `PulseCoreMemory`, guard early-boot `CNS.emitImpulse` and `Evolution.getBootPath` calls, and preserve `https://` URLs in `PULSE-PROTOCOL-PORTS.js` and `PULSE-PROTOCOL-PULSE.js`.
- **UTF-8 & large binary persistence fixed:** `encodeToBinary` / `decodeFromBinary` now use `TextEncoder` / `TextDecoder` with lossless `Uint8Array` / `Set` serialization and chunked base64 encoding.
- **Service Worker stats, layout & dynamic iframes fixed:** `GET_CACHE_LIST` in `PBCompanion.js` now excludes WebLLM model caches from the Service Worker panel, accurately reports `Multiverse Size`, `First`, and `Last` entries with zero `Infinity KB`, `PBFrontPage.html` uses `overflow: clip` so focus/overflow never pushes the background or left panel off-screen, and `CheckEarnState()` safely tracks dynamically spawned `PulseEarner2Frame` and `PulseEarner3Frame` iframes.
- **Fast, Trusted-Types-safe Inner HUD with 1st DOM Lock:** `PBContent.js` renders immediately on `DOMContentLoaded`, `load`, and `pageshow` (BFCache instant restore) with parallel SW lookups. `PageReady` locks cleanly onto your **1st DOM** (`domInteractive`, around 300 to 400ms on PulseWorld) so it never jumps up when late modules run, while a clean secondary **2nd DOM** line right underneath reports when both DOM layers and ESM modules finish.
- **Supabase Admin read cap:** `PULSE-SERVER/NETLIFY/PULSE-SERVER-SQL.js` strips oversized base64 blobs on `action: "read"` so responses never exceed Netlify's 6 MB payload limit.
- **Multiverse bundles rebuilt:** Run `npm run build:multiverse` anytime you edit files inside `PULSE-MULTIVERSE/`.

---

## 2. How to Run DeepAgents Swarm Tasks Right Now

### Option 1: One-Click DeepAgents Toolbar in Overmind Chat (Easiest!)
Switch to the Higher AI chat panel (`AI Overmind (Future)`) on `PBFrontPage.html`. Right below the model selector dropdown you will see the **DeepAgents Toolbar**:
- **▶ Demo (/notes.md):** Runs a live multi-step DeepAgent task, saves `/notes.md`, marks its tasks complete, and renders the full card right in chat.
- **📄 Files:** Opens all saved virtual files (`/notes.md`, `/swarm_report.md`, etc.) with one-click **Copy**, **Download**, and **Clear Files** buttons.
- **📊 AI Report:** Shows the step-by-step **Which AI Did What** execution log (model name, engine, action, latency in ms, and output preview) plus your Swarm Tasks board (with a **Clear Tasks** button).
- **⚡ /swarm:** Prefills `/swarm ` in the chat box so you can type any custom multi-AI task.

You can also type `/swarm <goal>`, `/files`, or `/report` directly in the Overmind chat box:
```text
/swarm Create 3 subtasks to design a WebGPU cache monitor, run a parallel crew with nano-planner and nano-coder, and save the plan to /monitor_plan.md
/files
/report
```

### Option 2: From Code or Chrome DevTools Console (on `PBFrontPage.html`)
```js
const response = await window.runPulseDeepAgent(
  "List registered models, create two swarm tasks, and write a brief summary to /notes.md",
  {
    modelKey: "qwen-1.5b", // or "nano-planner", or omit for auto
  }
);

console.log("Final Answer:", response.text);
console.log("Which AI Did What:", response.auditLog);
console.log("Virtual Files:", response.files);
console.log("Tracked Tasks:", response.tasks);
```

Inspect or clear saved virtual files, reports, and swarm tasks anytime:
```js
await window.getPulseAgentFiles("list");
await window.getPulseAgentFiles("get", "/notes.md");
await window.getPulseAgentFiles("clear");

await window.getPulseSwarmReports("list");
await window.getPulseSwarmTasks("list");
await window.getPulseSwarmTasks("clear");
```

Inspect or clear the Dual-AI Shared Context Bus anytime:
```js
await window.getPulseSharedContext();
await window.clearPulseSharedContext();
```

---

## 3. Built-In Swarm Tools Available Out of the Box

Inside `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/PBHigherAI.js`, every DeepAgent automatically gets 4 built-in tools (plus DeepAgents' built-in virtual file tools like `write_file`, `read_file`, and `ls`):

1. **`list_registered_models`**
   Returns all 7 Gemini Nano profiles (`nano-default`, `nano-fast`, `nano-precise`, `nano-creative`, `nano-coder`, `nano-planner`, `nano-summarizer`), all registered WebLLM models, Chrome Nano availability, and detected GPU VRAM/tier.
2. **`dispatch_model_task`**
   Sends one focused task to any single Nano profile or WebLLM model key and returns its output.
3. **`run_parallel_model_crew`**
   Dispatches an array of specialist jobs `{ role, modelKey, prompt }` in parallel and returns all outputs together so the coordinator can compare answers or reach a verdict.
4. **`manage_swarm_tasks`**
   Creates, updates, completes, lists, or clears persistent tasks stored in `chrome.storage.local` (`pulseSwarmTasks_v1`).

---

## 4. How to Add Your Own Tools & Expand Into Your 12-AI Jury

All DeepAgent tools live in `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/PBHigherAI.js` right next to `DEFAULT_SWARM_TOOLS`.

### Adding a New Custom Tool
1. Open `PULSE-MULTIVERSE/PULSE-ENGINE/PULSE-BROWSER/PBHigherAI.js`.
2. Define a new tool using `tool(...)` and `z.object(...)`:
   ```js
   const scoreJuryVerdictTool = tool(
     async ({ caseTitle, jurorVotes }) => {
       const yesCount = jurorVotes.filter((v) => v.vote === "approve").length;
       const passed = yesCount >= Math.ceil(jurorVotes.length * 0.67);
       return JSON.stringify({
         caseTitle,
         totalJurors: jurorVotes.length,
         approvals: yesCount,
         verdict: passed ? "APPROVED" : "NEEDS_REVISION",
       });
     },
     {
       name: "score_jury_verdict",
       description: "Tallies votes from multiple AI jurors and returns the consensus verdict.",
       schema: z.object({
         caseTitle: z.string().describe("Short name of the case or decision"),
         jurorVotes: z.array(
           z.object({
             juror: z.string(),
             vote: z.enum(["approve", "reject", "abstain"]),
             reason: z.string(),
           })
         ),
       }),
     }
   );
   ```
3. Add `scoreJuryVerdictTool` to the `DEFAULT_SWARM_TOOLS` array in `PBHigherAI.js`.
4. Reload the unpacked extension in `chrome://extensions` and test it right away. You do not even need to rebuild `PBDeepAgentBundle.js` when editing `PBHigherAI.js`.

### Running a Multi-Identity Jury Crew Today
You can already run multi-identity discussions using `run_parallel_model_crew` (for example 3 to 6 jurors in parallel, or 2 waves of 6 jurors for a full 12-AI Jury on laptops so VRAM stays comfortable):
```js
await window.runPulseDeepAgent([
  "Act as the Jury Foreman.",
  "Use run_parallel_model_crew to ask 4 specialist jurors to evaluate our offline caching strategy:",
  "1. Security Juror (nano-precise): check privacy and spoofing risks.",
  "2. Performance Juror (nano-fast): check speed and memory overhead.",
  "3. Developer Juror (nano-coder): check Chrome MV3 edge cases.",
  "4. User Advocate Juror (nano-creative): check everyday user experience.",
  "Then synthesize their discussion and save the final ruling to /jury_verdict.md."
].join("\n"));
```

---

## 5. Quick Reload Checklist After Pulling From GitHub

1. Pull latest `main` in your local `PULSE-WORLD-OS` folder.
2. Open `chrome://extensions` and click the **Reload** icon on **PulseBrowser OS [Console]** (important so Chrome picks up the updated `manifest.json` CSP with `data:` in `connect-src`).
3. Open a new tab (`PBFrontPage.html`) to test:
   - Higher AI GPU detection, user model selection, and instant **Off** persistence (no 8 GB crash or forced 13B override)
   - Camera button image upload + Phi-3.5 Vision (thumbnail preview + Normal Vision analysis or Reverse-Vision SVG)
   - Switch to **AI Overmind (Future)** and use the 1-click **DeepAgents Toolbar** (**Clear Tasks**, **▶ Demo (/notes.md)**, **📄 Files**, **📊 AI Report**, and **⚡ /swarm**)
   - Switching between Prime Nano and Higher AI while both stay warm and share context
   - Visiting PulseWorld and external sites (including Google or YouTube) to confirm the Inner HUD locks `PageReady` to 1st DOM and shows the PulseBrowser flag cleanly with zero CSP or Trusted Types errors
