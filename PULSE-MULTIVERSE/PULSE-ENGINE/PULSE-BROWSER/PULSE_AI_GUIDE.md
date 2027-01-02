# PulseWorld OS — Complete AI Capabilities, DeepAgents, FlashCUA & Examples Guide

Welcome to the complete quick-reference handbook for **PulseWorld OS (Tier 1 Website)**, **PulseBrowser OS (Tier 2 Chrome Extension)**, and **PulseEngine OS (Tier 3 Local Windows FlashCUA & Standalone 32GB AI Bridge)**.

---

## 1. The 3-Tier Architecture (How Everything Connects)

| Tier | Where It Runs | What It Gives You | Hardware Minimum |
|---|---|---|---|
| **Tier 1: PulseWorld Website** (`pulseworld.net`) | Any desktop or mobile browser | Dual-engine local Higher AI (**WebLLM** + **Transformers.js v4**), Live Camera Vision / ReVision Cartoon SVG, Multi-Bunker Remote Control, Voice, and Tier 3 Bridge connection | Any PC/Phone (Transformers WASM runs even without WebGPU; WebGPU unlocks fast GPU acceleration) |
| **Tier 2: PulseBrowser Chrome Extension** | Chrome New Tab + Persistent Offscreen Host | Everything in Tier 1 PLUS persistent offscreen AI models, **Chrome Gemini Nano Prime**, **DeepAgents / Swarm**, **In-Browser Action Agent (`/act`)**, Email Watchdog, and Desktop Bunker Host | 4GB+ VRAM (16GB PCs run 12B–14B quantized smoothly; 32GB cards run up to 32B) |
| **Tier 3: PulseEngine Local Windows Bridge** (`127.0.0.1:47821`) | Private localhost helper on your own Windows PC | **FlashCUA Desktop Control** (live Windows screen capture, mouse/keyboard/app control with red target crosshair approval + Emergency Kill-Switch), allowlisted local folder access, AND **Standalone 32GB Native AI Proxy** (Ollama / LM Studio / llama.cpp outside Chrome's 4GB tab cap!) | Windows 10/11 + Node.js 18+ (100% AMD Radeon / Intel / Nvidia compatible — ZERO Nvidia CUDA needed!) |

---

## 2. Prime AI vs. Higher AI (WebLLM + Transformers.js v4)

### 🧠 AI Overmind Prime (Gemini Nano — Instant Companion)
- Built straight into Chrome (no heavy download wait).
- Best for instant chat, quick web summaries, Bunker Scans, checking emails/Belize telemetry, and acting as the fast lightweight planner for Tier 2 Action Agent when Higher AI is off.

### 🌐 Higher AI (Dual Engine: WebLLM + Transformers.js v4)
Click the **🧠 Brain icon** beside the Send button to switch to Higher AI:
- **🚀 WebLLM Models (WebGPU):** Ultra-fast compiled GPU models like `Phi-3.5 Vision`, `Qwen 2.5 7B`, `Gemma 2 9B`, `Llama 3.2 1B/3B`, `Qwen 3`, and `DeepSeek R1`.
- **🧩 Transformers.js v4 Models (WebGPU / WebNN / WASM):** 63+ curated models (including **Muse MusicGen**, **SmolVLM2**, **Qwen2.5-VL 3B/7B**, **Gemma 3 12B**, **Qwen3 14B**, **RMBG-2.0**, **Whisper**, **Kokoro TTS**) PLUS the **📚 +355/FP16** button to sync all 355+ live HuggingFace ONNX models directly into your dropdown! Works on WebGPU, WebNN NPU, AND CPU WASM fallback even on PCs with no WebGPU adapter.
- **👨‍👩‍👧‍👦 16GB Family-Friendly Quantized & Muse Group:** Pinned right near the top of the dropdown (6GB–12GB q4f16 models) so family members on 16GB PCs can pick ideal models immediately.

---

## 3. DeepAgents & `/swarm` Explained Simply (With Examples!)

**What are DeepAgents?**
Instead of asking ONE AI to guess an answer in a single shot, **DeepAgents (`/swarm`)** splits a bigger job across multiple specialized AI roles working together like a mini team inside PulseBrowser:
1. **Researcher / Analyst:** Gathers live facts, reads attached files/receipts, or inspects your page/Belize telemetry.
2. **Draft / Builder:** Writes the structured report, plan, code, or CSV table.
3. **Verifier / Auditor:** Double-checks math, checks for missing details, and produces a clean final report saved into your Swarm **Files** / **AI Report** panel!

### Copy-Paste `/swarm` Examples
- `/swarm research the top 3 portable solar generators under $1000 and make a comparison table`
- `/swarm plan a 5-day family itinerary in San Pedro Belize with budget estimates`
- `/swarm review my latest Belize power zone telemetry and write an outage risk summary`
- `/swarm draft a clean welcome email for new PulseWorld OS beta testers`
- **Receipt Swarm:** Attach or snap a photo of a store receipt -> click **🐝 Scan + Nano Math** -> Vision reads every line item, exact math verifies subtotal/tax/total, and Analyst Nano saves `/receipt_analysis.md`!

---

## 4. Vision, Live Camera (`🎥`), & ReVision Cartoon SVG

Click **🎥** (or type `/camera` or say **"open camera"** / **"snap a cartoon"**):
- **📸 Snap for Vision:** Captures a photo from your webcam/phone camera so Vision AI (`Phi-3.5 Vision`, `SmolVLM2 2.2B`, `Qwen2.5-VL 3B/7B`) can identify objects, read signs, or answer questions.
- **🎨 Snap ReVision Cartoon:** Captures a photo and pre-selects **ReVision Cartoon SVG** mode — add an optional style like *"cyberpunk neon"* and hit Send to synthesize a self-contained cartoon `<svg>` avatar!
- **🧾 Snap Receipt:** Captures a photo with automatic high-contrast OCR boost for transcribing and totaling receipts.
- **Privacy Guarantee:** The webcam stream stops immediately (`track.stop()`) the moment you snap or close the modal.

---

## 5. Tier 2 In-Browser Qwen + Nano Action Agent (`🤖` / `/act`)

Controls **Chrome tabs directly** (zero extra install required) using your active Higher AI Qwen model or Gemini Nano:
1. Snapshots visible buttons, links, inputs, and text (passwords automatically redacted!).
2. Draws a glowing neon highlight ring around the exact target element on the live webpage.
3. Shows a **Step Approval Card** before clicking, typing, selecting, or navigating (sensitive actions like checkout, payment, delete, or password ALWAYS require explicit click confirmation).
4. Permanent red **🛑 EMERGENCY STOP** bar (`Esc` key or `/stop` or say **"emergency stop"**).

### Copy-Paste `/act` Examples (or speak with 🗣️ Voice!)
- `/act open wikipedia.org and search WebGPU` *(Voice: "browser open wikipedia.org and search WebGPU")*
- `/act open news.ycombinator.com and summarize the top 5 headlines`
- `/act scroll down and extract the pricing table from this page`
- `/act click the Sign In button`
- `/stop` *(Voice: "emergency stop")*

---

## 6. Tier 3 Local Windows FlashCUA Bridge & Standalone 32GB AI (`🖥️`)

Chrome's sandbox blocks extensions from touching Windows folders or desktop apps directly AND caps any single Chrome tab to ~4GB WASM memory. **Tier 3 solves BOTH safely on your own PC (`127.0.0.1:47821` only!):**

### 3-Step Windows Setup (100% AMD Radeon / Intel / Nvidia Compatible — Zero CUDA!)
1. On `pulseworld.net`, open **Pulse Engine -> Check Out Tier 3 Engine -> Install Tier 3 FlashCUA Bridge** and download `pulse-tier3-flashcua-bridge.zip`.
2. Extract to e.g. `C:\PulseEngine-Tier3\` and double-click `START-PULSE-TIER3.bat` (requires free Node.js 18+).
3. Copy your `PW-T3-...` secret token from the terminal window and paste it once into the Tier 3 Install Page OR click **🖥️** (`/tier3`) in Website or Extension.

### Copy-Paste Tier 3 FlashCUA Examples (or speak with 🗣️ Voice!)
- `/tier3` *(opens connection, pairing, live screenshot test, folder test & Emergency Kill-Switch panel)*
- `/desktop open notepad` *(Voice: "desktop open notepad")*
- `/desktop open calculator` *(Voice: "computer open calculator")*
- `/desktop take a screenshot` *(Voice: "desktop take a screenshot")*
- `/desktop list my files` *(reads ONLY your allowlisted `Documents\PulseWorld` folder!)*

### Unleashing Your Full 32GB AMD GPU Outside Chrome (14B–32B+ Models!)
1. Install free **Ollama** (`https://ollama.com`) or **LM Studio** (`https://lmstudio.ai`) on Windows (native AMD ROCm/Vulkan acceleration, zero CUDA!).
2. Pull a model like `ollama pull qwen3:14b` or `ollama pull qwen3:32b`.
3. Keep `START-PULSE-TIER3.bat` running — click **⚡ Standalone 32GB (Tier 3)** in Website Higher AI, OR type `/nativeai <question>` (or say **"native AI explain..."**) in either Website or Extension!

---

## 7. Handy Diagnostic & Utility Commands

| Command | Spoken Voice Equivalent | What It Does |
|---|---|---|
| `/help` | — | Prints quick cheat sheet right inside chat |
| `/mem` | *"check memory"* | Live breakdown of JS Heap, Video Decoders, Iframes, DOM Nodes, Buffers & Cache |
| `/mem trim` | *"trim memory"* | Immediately pauses decorative videos and compacts buffers to lower RAM |
| `/transformers` | — | Live Transformers.js v4 runtime, WebNN/WebGPU backend & cached models status |
| `/camera` | *"open camera"* / *"snap a cartoon"* | Opens Live Vision & ReVision Camera modal |
| `/act <goal>` | *"browser <goal>"* | Starts Tier 2 In-Browser Action Agent |
| `/desktop <goal>` | *"desktop <goal>"* | Starts Tier 3 Windows FlashCUA Desktop Control |
| `/nativeai <prompt>` | *"native AI <prompt>"* | Sends prompt directly to Standalone 32GB Ollama / LM Studio outside Chrome |
| `/stop` | *"emergency stop"* | Immediately halts ALL active browser & desktop agents and locks Tier 3 Bridge |
