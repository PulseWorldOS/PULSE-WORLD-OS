import { initZeroGpuOffscreen } from "./vendor/zerogpu/zerogpu-offscreen.js";

// The offscreen document is where the SDK runs (it needs window/DOM + workers).
// It registers the device and starts automatically as soon as this document loads.
initZeroGpuOffscreen({
  edgeOperatorKey: "REPLACE_WITH_YOUR_OPERATOR_KEY",
  enableConsoleLogs: true
});
