# PulseWorld OS: Higher AI, DeepAgents Swarm & Dual-AI Bridge Guide

This guide explains everything updated in PulseBrowser OS and PulseCoreMemory in plain English, plus how to add your own DeepAgent tools, swarm crews, and 12-AI Jury workflows.

---

## 1. What Was Fixed & Upgraded

### A. Higher AI, WebGPU Safety, Cache Loads & Phi-3.5 Vision
- **No more 8 GB VRAM crash (`DXGI_ERROR_DEVICE_REMOVED 0x887A0005`):** `detectGPUCapacity()` in `PULSE-BROWSER/PBHigherModels.js`, `PBFrontPage.js`, `PBCompanion.js`, and `PBContent.js` now defaults to non-destructive hardware limit detection (`runProbe = false`). The legacy 8 GB stress allocation loop in `PBFrontPage.js` was also removed, and previewing 70B models no longer inflates the displayed GPU VRAM.
- **User model choice is always respected (no 13B override or dual downloads):**
  - Default GPU recommendations on 8 GB to 32 GB GPUs now pick fast modern models (such as `qwen-7b`), never forcing the 11.8 GB `Llama 2 13B` legacy model over a user's hand-picked model.
  - Opening a new tab checks status cleanly and only resumes your already-enabled hand-picked model (never triggering unsolicited downloads when AI is Off).
  - Strictly one WebLLM model loads at a time. Switching models immediately cancels any prior in-flight download, and `PBCompanion.js` never spins up a duplicate Service Worker engine alongside the offscreen worker.
  - Clicking **Off** is preemptive and instant, persists `higherUserDisabled: true` before any status check can race, remembers your chosen model in the dropdown without downloading it, and stays 100% Off across reloads and new tabs.
  - The top header (`#CognitionTitle`), status line, progress bar, and model dropdown all stay synced to the exact same active `modelKey` and `modelLabel`.
- **No more mid-cache-load freezes:** `PULSE-BROWSER/PBHigherAIWorker.js` no longer forces an `8192` context window on laptops, mid-tier GPUs, or Vision models. Extended context is only used on 8 GB+ GPUs with ample headroom, and text models automatically retry with a compact `2048` context if VRAM gets tight.
- **Verified VRAM promotion & crash demotion now persist:** Workers do not have `localStorage`, so `PBHigherAIWorker.js` now reports `vram_promote` and `vram_demote` events back to the offscreen host `PBHigherAI.js`, which saves verified hardware ceilings accurately using a consistent GPU signature.
- **Accurate loading vs thinking status:** `PBFrontPage.js` now keeps the banner on `Waiting for model to finish loading...` until the model actually starts reading your prompt (`prefill`), resetting the thinking timer at inference time.
- **Phi-3.5 Vision image input & Reverse-Vision SVG fixed:**
  - Added `data:` to `connect-src` in `PULSE-BROWSER/manifest.json` so Chrome MV3 CSP allows WebLLM's internal `fetch("data:image/...")` call (fixes the `Failed to fetch` CSP error on attached images).
  - Replaced raw `<img ...>` HTML strings in `PBFrontPage.js` with markdown image previews so attached photos render as clean `160px` thumbnails instead of flooding chat with base64 text.
  - Replaced undefined `appendAssistantMessage(...)` with `appendHigherMessage(...)` and fixed auto-switching to `phi-3.5-vision`.
  - Fixed the Reverse-Vision SVG namespace to `xmlns="http://www.w3.org/2000/svg"`, added inline sanitized `<svg>` rendering in chat, and separated Normal Vision analysis (receipts, item lists, descriptions) from Recreate SVG mode.

### B. LangChain + LangGraph + DeepAgents Chrome MV3 Bundle
Chrome extensions cannot load raw npm package names directly. We added a repeatable `esbuild` browser pipeline that compiles `@langchain/core`, `@langchain/langgraph/web`, `deepagents/browser`, `zod` (in MV3 CSP-safe `jitless` mode), and `zod-to-json-schema` into a single browser-ready ES module:
- **Entry file:** `PULSE-BROWSER/src/deepagent-vendor-entry.js`
- **Build script:** `PULSE-BROWSER/build-deepagent.mjs`
- **Output bundle:** `PULSE-BROWSER/PBDeepAgentBundle.js` (also synced to `PULSE-MULTIVERSE/.../OVERMIND-PRIMES/PBDeepAgentBundle.js`)
- **Rebuild command (run anytime you upgrade npm packages):**
  ```bash
  npm run build:deepagent
  ```

### C. Always-On Prime Nano + Higher AI Shared Context Bridge
- **Both engines stay open:** `PBCompanion.js` keeps the MV3 offscreen document (`PBHigherAI.html`) alive across tab and panel switches using a lightweight keep-alive ping, while `PBFrontPage.js` keeps Prime Nano (`aiSession`) warm when you toggle between Prime Nano and Higher AI.
- **Shared rolling memory (`pulseSharedAIContext_v1`):** Real conversation turns from Prime Nano, Higher AI, and DeepAgent swarm completions are automatically summarized and stored in `chrome.storage.local` (up to 16 compact entries). Startup auto-greetings are never persisted, `<think>` reasoning is stripped, and raw SVGs are compacted so neither model overflows.
- **Quota-safe Prime Nano rollover:** Before every Prime Nano turn, `PBFrontPage.js` checks Chrome's native `inputUsage / inputQuota`. If Nano reaches 80% capacity, it cleanly rolls into a fresh session seeded with the compact shared context summary.

### D. PulseCoreMemory & `injectHUD()` Fixes
- **Circular TDZ inversion fixed:** `PULSE-CORE-GOVERNOR.js` now exports `PulseCoreGMemory` as a lazy Proxy instead of eagerly reading `PulseCoreMemory` during module evaluation.
- **Sub-organ undefined read/flush errors fixed:** `PULSE-CORE-MEMORY.js` now binds `PulseRealm.PulseCoreMemory` and `PulseBinaryOverlayV40.CoreMemory` before initializing brain, evolution, layers, and manager organs, and all organs resolve `CoreMemory` dynamically.
- **UTF-8 & large binary persistence fixed:** `encodeToBinary` / `decodeFromBinary` now use `TextEncoder` / `TextDecoder` with lossless `Uint8Array` / `Set` serialization and chunked base64 encoding (handles emojis and 75 KB+ payloads cleanly across IndexedDB, `localStorage`, and `sessionStorage`).
- **Multiverse bundles rebuilt:** Run `npm run build:multiverse` anytime you edit files inside `PULSE-MULTIVERSE/`.
- **`injectHUD()` restored on all sites:** `PBContent.js` now builds `#pulsebrowser-dev-overlay` and `#pb-hud-body` with pure DOM calls (`createElement` + `textContent`) so strict Trusted Types sites (Google, YouTube, Gmail) never block it, guards missing service worker responses, and retries cleanly on background tabs.

---

## 2. How to Run DeepAgents Swarm Tasks Right Now

### Option 1: Directly in the Front Page Chat Box
Switch to the Higher AI chat box on `PBFrontPage.html` and prefix any prompt with `/swarm` or `/agent`:
```text
/swarm Create 3 subtasks to design a WebGPU cache monitor, run a parallel crew with nano-planner and nano-coder, and save the plan to /monitor_plan.md
```

### Option 2: From Code or Chrome DevTools Console (on `PBFrontPage.html`)
```js
const response = await window.runPulseDeepAgent(
  "List registered models, create two swarm tasks, and write a brief summary to /notes.md",
  {
    modelKey: "qwen-1.5b", // or "nano-planner", or omit for auto
    threadId: "my-project-thread-1",
  }
);

console.log("Final Answer:", response.text);
console.log("Virtual Files:", response.files);
console.log("Tracked Tasks:", response.tasks);
```

Inspect or clear saved swarm tasks anytime:
```js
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

Inside `PULSE-BROWSER/PBHigherAI.js`, every DeepAgent automatically gets 4 built-in tools (plus DeepAgents' built-in virtual file tools like `write_file`, `read_file`, and `ls`):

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

All DeepAgent tools live in `PULSE-BROWSER/PBHigherAI.js` right next to `DEFAULT_SWARM_TOOLS`.

### Adding a New Custom Tool
1. Open `PULSE-BROWSER/PBHigherAI.js`.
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
   - Higher AI GPU detection & model loading (no 8 GB freeze)
   - Camera button image upload + Phi-3.5 Vision (thumbnail preview + clean analysis or SVG recreation)
   - `/swarm <task>` in the Higher AI chat box
   - Switching between Prime Nano and Higher AI while both stay warm and share context
   - Visiting any external site (including Google or YouTube) to confirm the HUD and PulseBrowser flag appear cleanly
