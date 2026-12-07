// herogpu service worker. Owns the offscreen document where the SDK runs, and
// gates it on the end user's choice: while they are opted out, the document is
// never created, so the decision survives browser restarts. Merge into your
// existing service worker if you already have one.
importScripts("vendor/zerogpu/zerogpu-background.js");

// Installs the consent bridge: it answers the herogpu-hosted settings page
// (via externally_connectable), answers your own popup/options page, reacts to
// storage changes, and starts the SDK on install/startup only if opted in.
ZeroGpuBackground.registerZeroGpuConsentBridge({
  offscreenPath: "offscreen.html"
});

// Read or change the choice from your own UI:
//   await ZeroGpuBackground.getZeroGpuConsent()          -> { optedIn, updatedAt, source }
//   await ZeroGpuBackground.setZeroGpuConsent(false)     -> stops the SDK now
//   ZeroGpuBackground.buildZeroGpuSettingsUrl({ extensionId: chrome.runtime.id })
//
// Use the model the device holds in your own extension (app-side inference, 0.5.0):
//   await ZeroGpuBackground.getZeroGpuEligibleModels()   -> every model of the list, judged for this device
//   await ZeroGpuBackground.switchZeroGpuModel(modelId)  -> { granted, activeModelId, reason? }
//   await ZeroGpuBackground.runZeroGpuLocal({ text })    -> { response, modelId, location: "device", … }
//   ZeroGpuBackground.onZeroGpuEvent(({ event, detail }) => {})
