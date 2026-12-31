PULSEENGINE OS - TIER 3 FLASHCUA DESKTOP BRIDGE (v1.0.0)
========================================================

What This Does
--------------
Chrome's security sandbox blocks browser extensions and websites from
touching Windows desktop apps, folders, mouse, or keyboard directly.

PulseEngine Tier 3 Bridge runs privately ONLY on your own PC at
http://127.0.0.1:47821 (never accessible from outside your computer).
It unlocks safe, approval-gated desktop automation for BOTH:
  - Tier 1: PulseWorld Website (https://www.pulseworld.net)
  - Tier 2: PulseBrowser Chrome Extension

100% AMD Radeon / Intel / Nvidia Compatible (ZERO Nvidia CUDA required!)
All Vision and FlashCUA planning runs through your own local WebGPU/WebNN
Qwen/Transformers models inside PulseWorld -- OR outside Chrome using
Standalone Device-Level AI (Ollama / LM Studio / llama.cpp on AMD ROCm
or Vulkan) with ZERO Chrome 4GB tab memory cap!

Optional: Unlock Full 32GB AMD GPU Outside Chrome (14B - 32B+ Models)
---------------------------------------------------------------------
Chrome limits any single browser tab to ~4GB WASM heap. If you want to
run huge 14B, 27B, or 32B models at full native AMD speed with zero
browser tab RAM pressure:
1. Install Ollama (https://ollama.com) or LM Studio (https://lmstudio.ai)
   on Windows (both natively support AMD Radeon GPUs via ROCm/Vulkan).
2. Pull any model (for example: ollama pull qwen3:14b or qwen3:32b).
3. Keep START-PULSE-TIER3.bat running -- PulseWorld Website (Tier 1) and
   PulseBrowser Extension (Tier 2) will automatically detect and route
   /nativeai prompts or Tier 3 Standalone AI mode straight to your GPU!

3-Step Quick Start (Windows 10 / 11)
------------------------------------
1. Make sure Node.js 18+ is installed (free from https://nodejs.org/).
2. Extract this zip folder anywhere on your PC (e.g. C:\PulseEngine-Tier3\)
   and double-click:
      START-PULSE-TIER3.bat
3. Copy the Secret Pairing Token shown in the terminal (PW-T3-...) and
   paste it once into PulseWorld's Tier 3 Install page OR type /tier3 in
   PulseWorld Website or PulseBrowser Extension.

Safety Controls Built In
------------------------
- Localhost-Only Binding: 127.0.0.1:47821 only.
- Secret Token Auth: Every request requires your local PW-T3-... token.
- Per-Action Confirmation: PulseWorld previews where it will click on a
  live screenshot with a red crosshair before executing any action.
- Instant Emergency Kill-Switch: Press the red EMERGENCY STOP button in
  PulseWorld (or press Ctrl+C in the bridge window) to immediately lock
  and halt all actions.
- Folder Allowlist: Only reads folders explicitly listed in:
    %USERPROFILE%\.pulseworld-tier3\bridge-config.json
  (defaults to %USERPROFILE%\Documents\PulseWorld).
- Audit Log: Every action is logged locally to:
    %USERPROFILE%\.pulseworld-tier3\action-audit.log
