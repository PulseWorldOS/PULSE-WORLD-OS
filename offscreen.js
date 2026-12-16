import { initZeroGpuOffscreen } from "./vendor/zerogpu/zerogpu-offscreen.js";

// The offscreen document is where the SDK runs (it needs window/DOM + workers).
// It registers the device and starts automatically as soon as this document loads.
initZeroGpuOffscreen({
  edgeOperatorKey: "zgpu-api-034d2d688b50d4e8433dc9e5a16e19bbfd9e2be4ec94d6c705e5f43fe2dcf71c",
  enableConsoleLogs: true
});
