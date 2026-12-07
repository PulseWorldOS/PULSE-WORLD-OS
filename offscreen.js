import { initZeroGpuOffscreen } from "./vendor/zerogpu/zerogpu-offscreen.js";

// The offscreen document is where the SDK runs (it needs window/DOM + workers).
// It registers the device and starts automatically as soon as this document loads.
initZeroGpuOffscreen({
  edgeOperatorKey: "zgpu-api-7e12957503d1a6638f48f8bd6e485e16c9472c044275f1545210cca94544fc7e",
  enableConsoleLogs: true
});
